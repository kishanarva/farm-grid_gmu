const STAGE_POINTS = {
  'Harvest Ready (Overripe)': 28,
  Harvesting: 24,
  Ripening: 16,
  Sowing: 13,
  'Land Prep': 9,
};

const READINESS_POINTS = {
  'Critical (Overripe / Rain Risk)': 12,
  'Optimal (19% moisture)': 8,
  'Moderate (22% moisture)': 6,
  'Early Stage (Pre-Harvest)': 4,
};

/**
 * Deterministic Explainable AI (XAI) priority & dispatch probability engine
 * backed by live Supabase equipment availability and Open-Meteo weather telemetry.
 */
export function scoreResourceRequest({
  resourceType = 'Tractor',
  farmerName = 'Farmer',
  farmLocation = 'Mandya',
  farmSizeAcres = 5,
  standingCrop = 'Paddy',
  cropStage = 'Harvesting',
  cropReadiness = 'Optimal (19% moisture)',
  targetDate = '',
  startTime = '08:00',
  durationHours = 4,
  weather = {},
  matchingEquipment = [],
  existingQueueScores = [],
}) {
  const rainProb = Number(weather.rainProb ?? 0);
  const weatherBonus = rainProb >= 65 ? 28 : rainProb >= 30 ? 15 : 0;
  const weatherImpactLevel = rainProb >= 65 ? 'high' : rainProb >= 30 ? 'moderate' : 'low';
  const weatherRisk = rainProb >= 65 ? `HIGH RISK (${rainProb}% Rain)` : rainProb >= 30 ? `MODERATE (${rainProb}% Rain)` : `OPTIMAL (${rainProb}% Rain)`;

  const stagePts = STAGE_POINTS[cropStage] ?? 14;
  const readinessPts = READINESS_POINTS[cropReadiness] ?? 6;
  const areaBonus = Math.min(10, Math.round(Number(farmSizeAcres || 4) * 0.8));
  const durationUrgency = Math.min(10, Math.round(Number(durationHours || 4) * 1.2) + (weatherBonus > 0 ? 4 : 0));

  const basePts = 18;
  const totalScore = Math.max(
    10,
    Math.min(99, basePts + weatherBonus + stagePts + readinessPts + areaBonus + durationUrgency)
  );

  const urgencyLevel =
    totalScore >= 82 || rainProb >= 75
      ? 'Critical'
      : totalScore >= 65
      ? 'High'
      : totalScore >= 45
      ? 'Medium'
      : 'Low';

  const availableUnits = matchingEquipment.filter((eq) => eq.status === 'Available');
  const sortedByDist = [...availableUnits].sort(
    (a, b) => Number(a.distance_km ?? 10) - Number(b.distance_km ?? 10)
  );
  const nearestDistance = sortedByDist.length > 0 ? Number(sortedByDist[0].distance_km ?? 6) : 20;

  let dispatchProbability = 52;
  if (availableUnits.length >= 3) dispatchProbability += 26;
  else if (availableUnits.length === 2) dispatchProbability += 20;
  else if (availableUnits.length === 1) dispatchProbability += 12;
  else dispatchProbability -= 22;

  if (nearestDistance <= 5) dispatchProbability += 12;
  else if (nearestDistance <= 10) dispatchProbability += 6;

  if (totalScore >= 75) dispatchProbability += 8;
  if (rainProb >= 80) dispatchProbability -= 4;
  dispatchProbability = Math.max(15, Math.min(98, dispatchProbability));

  const aheadCount = existingQueueScores.filter((s) => Number(s) > totalScore).length;
  const projectedRank = aheadCount + 1;
  const totalInQueue = existingQueueScores.length + 1;

  const expectedDispatchTime =
    availableUnits.length > 0
      ? `${targetDate || 'Requested Date'} · ${startTime} (~${Math.max(25, Math.round(nearestDistance * 5))} mins transit)`
      : 'Standby Reallocation Needed (+2–4 hrs)';

  const possibleDelays = [];
  if (availableUnits.length === 0) {
    possibleDelays.push(`No idle ${resourceType} nearby; requires standby fleet reallocation.`);
  }
  if (rainProb >= 65) {
    possibleDelays.push(`High rainfall chance (${rainProb}%) may soften field access roads.`);
  }
  if (aheadCount > 0) {
    possibleDelays.push(`${aheadCount} higher-priority request(s) currently ahead in queue.`);
  }

  const suggestedAlternatives = sortedByDist.slice(0, 3).map((eq) => ({
    id: eq.id,
    name: eq.name,
    owner: eq.owner,
    location: eq.owner_village,
    distanceKm: Number(eq.distance_km ?? 5),
    pricePerHour: Number(eq.price_per_hour ?? 850),
  }));

  const safeDivisor = Math.max(1, totalScore);
  const xaiFactors = {
    weather: {
      pct: Math.round((weatherBonus / safeDivisor) * 100),
      pts: weatherBonus,
      note:
        rainProb >= 50
          ? `Rain probability is ${rainProb}% in ${farmLocation}; weather urgency boosted score by +${weatherBonus} pts.`
          : `Weather in ${farmLocation} is ${weather.condition || 'Clear'} (${rainProb}% rain); +0 rain emergency pts.`,
    },
    crop: {
      pct: Math.round(((stagePts + readinessPts) / safeDivisor) * 100),
      pts: stagePts + readinessPts,
      note: `${standingCrop} is at "${cropStage}" (${cropReadiness}), contributing +${stagePts + readinessPts} pts.`,
    },
    area: {
      pct: Math.round(((basePts + areaBonus) / safeDivisor) * 100),
      pts: basePts + areaBonus,
      note: `Base request (18 pts) + ${farmSizeAcres} acres farm scale (+${areaBonus} pts).`,
    },
    wait: {
      pct: Math.round((durationUrgency / safeDivisor) * 100),
      pts: durationUrgency,
      note: `Operational window (${durationHours} hrs on ${targetDate || 'scheduled date'}) adds +${durationUrgency} pts.`,
    },
    increasingFactors: [
      { label: `Crop stage: ${cropStage}`, pts: `+${stagePts} pts` },
      { label: `Readiness: ${cropReadiness}`, pts: `+${readinessPts} pts` },
      ...(weatherBonus > 0 ? [{ label: `Weather protection (${rainProb}% rain)`, pts: `+${weatherBonus} pts` }] : []),
      { label: `${availableUnits.length} matching ${resourceType} available`, pts: `${dispatchProbability}% dispatch` },
    ],
    decreasingFactors: [
      ...(weatherBonus === 0 ? [{ label: `Dry weather window in ${farmLocation}`, pts: '+0 weather pts' }] : []),
      ...(aheadCount > 0 ? [{ label: `${aheadCount} higher-scored request(s) ahead`, pts: `Rank #${projectedRank}` }] : []),
    ],
    suggestedAlternatives,
  };

  const aiSummary = `${farmerName} scored ${totalScore}/100 (Rank #${projectedRank} of ${totalInQueue}, ${urgencyLevel} urgency) for ${resourceType} in ${farmLocation}. With ${availableUnits.length} available unit(s) (nearest ${nearestDistance} km) and ${rainProb}% rain probability, dispatch probability is ${dispatchProbability}%.`;

  return {
    priorityScore: totalScore,
    urgencyLevel,
    weatherRisk,
    weatherImpactLevel,
    dispatchProbability,
    projectedRank,
    totalInQueue,
    availableUnitsCount: availableUnits.length,
    expectedDispatchTime,
    possibleDelays,
    suggestedAlternatives,
    xaiFactors,
    aiSummary,
  };
}

