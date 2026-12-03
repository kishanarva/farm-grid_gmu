import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.mjs';
import { scoreResourceRequest } from '../services/aiEngine.mjs';

const router = Router();

router.post('/score-request', optionalAuth, async (req, res) => {
  try {
    const body = req.body || {};
    const resourceType = String(body.resourceType || 'Tractor').trim();

    const [eqRes, queueRes] = await Promise.all([
      req.supabase
        .from('equipment')
        .select('id, name, category, category_label, owner, owner_village, distance_km, price_per_hour, status')
        .eq('approval_status', 'approved'),
      req.supabase.rpc('get_anonymized_priority_queue'),
    ]);

    const keyword = resourceType.toLowerCase().split(' ')[0];
    const matchingEquipment = (eqRes.data || []).filter(
      (eq) =>
        eq.category_label?.toLowerCase().includes(keyword) ||
        eq.category?.toLowerCase().includes(keyword) ||
        eq.name?.toLowerCase().includes(keyword)
    );

    const existingScores = (queueRes.data || []).map((q) => q.priority_score);

    const scored = scoreResourceRequest({
      resourceType,
      farmerName: body.farmerName || req.userProfile?.full_name || 'Farmer',
      farmLocation: body.farmLocation || 'Mandya',
      farmSizeAcres: Number(body.farmSizeAcres || 5),
      standingCrop: body.standingCrop || 'Paddy',
      cropStage: body.cropStage || 'Harvesting',
      cropReadiness: body.cropReadiness || 'Optimal (19% moisture)',
      targetDate: body.targetDate || new Date().toISOString().slice(0, 10),
      startTime: body.startTime || '08:00',
      durationHours: Number(body.durationHours || 4),
      weather: body.weather || {},
      matchingEquipment,
      existingQueueScores: existingScores,
    });

    let savedRecord = null;
    if (body.persist && req.user) {
      const insertPayload = {
        farmer_id: req.user.id,
        farmer_name: body.farmerName || req.userProfile?.full_name || 'Farmer',
        farm_name: body.farmName || '',
        farm_location: body.farmLocation || 'Mandya',
        farm_size_acres: Number(body.farmSizeAcres || 5),
        land_type: body.landType || '',
        crop_type: body.standingCrop || 'Paddy',
        crop_stage: body.cropStage || 'Harvesting',
        crop_readiness: body.cropReadiness || 'Optimal (19% moisture)',
        resource_type: resourceType,
        requested_equipment_id: body.requestedEquipmentId || scored.suggestedAlternatives[0]?.id || null,
        target_date: body.targetDate || new Date().toISOString().slice(0, 10),
        start_time: body.startTime || '08:00',
        duration_hours: Number(body.durationHours || 4),
        preferred_delivery_location: body.preferredDeliveryLocation || body.farmLocation || '',
        additional_requirements: body.additionalRequirements || '',
        weather_risk: scored.weatherRisk,
        weather_rain_prob: Number(body.weather?.rainProb ?? 0),
        weather_impact_level: scored.weatherImpactLevel,
        urgency_level: scored.urgencyLevel,
        priority_score: scored.priorityScore,
        dispatch_probability: scored.dispatchProbability,
        expected_dispatch_time: scored.expectedDispatchTime,
        possible_delays: scored.possibleDelays.join(' '),
        xai_factors: scored.xaiFactors,
        ai_summary: scored.aiSummary,
        queue_status: scored.dispatchProbability >= 80 ? 'Dispatching' : 'Queued',
      };

      const { data, error } = await req.supabase
        .from('resource_requests')
        .insert(insertPayload)
        .select('*')
        .single();

      if (error) {
        return res.status(400).json({ error: error.message, scored });
      }
      savedRecord = data;

      void req.supabase.from('activity_logs').insert({
        actor_id: req.user.id,
        actor_role: req.userProfile?.role || 'farmer',
        actor_name: insertPayload.farmer_name,
        action: 'RESOURCE_REQUEST_SUBMITTED',
        entity_type: 'resource_requests',
        entity_id: data.id,
        details: { resourceType, priorityScore: scored.priorityScore },
      });
    }

    return res.json({ scored, savedRecord });
  } catch (err) {
    return res.status(500).json({
      error: 'Failed to score resource request',
      details: err instanceof Error ? err.message : 'Unknown error',
    });
  }
});

router.get('/priority-queue', optionalAuth, async (req, res) => {
  const { data, error } = await req.supabase.rpc('get_anonymized_priority_queue');
  if (error) {
    return res.status(400).json({ error: error.message });
  }
  return res.json({ queue: data || [] });
});

router.post('/insights', optionalAuth, async (req, res) => {
  const { role = 'farmer', location = 'Mandya', rainProb = 0 } = req.body || {};

  const { data: eqList } = await req.supabase
    .from('equipment')
    .select('id, name, category_label, price_per_hour, status, owner_village')
    .eq('approval_status', 'approved');

  const allEq = eqList || [];
  const availableEq = allEq.filter((e) => e.status === 'Available');
  const avgHourly =
    availableEq.length > 0
      ? Math.round(
          availableEq.reduce((s, e) => s + Number(e.price_per_hour || 0), 0) / availableEq.length
        )
      : 850;

  if (role === 'owner') {
    const myEq = req.user ? allEq : allEq;
    return res.json({
      insights: [
        {
          title: 'Pricing Benchmark',
          detail: `Average active hourly rate in ${location} is ₹${avgHourly}/hr across ${availableEq.length} available machines.`,
          impact: 'Pricing',
        },
        {
          title: 'Weather-Driven Demand',
          detail:
            Number(rainProb) >= 50
              ? `Rain risk (${rainProb}%) is driving urgent harvester & tractor demand in the next 48 hours.`
              : `Steady dry conditions support routine tillage and sowing bookings this week.`,
          impact: 'Demand Forecast',
        },
        {
          title: 'Fleet Utilization Tip',
          detail: `${myEq.filter((e) => e.status === 'Under Maintenance' || e.status === 'Maintenance').length} machine(s) flagged for maintenance; keeping hydraulic & PTO checks updated increases repeat farmer bookings.`,
          impact: 'Maintenance',
        },
      ],
    });
  }

  return res.json({
    insights: [
      {
        title: 'Best Booking Window',
        detail:
          Number(rainProb) >= 50
            ? `Rain chance is ${rainProb}% — submit Priority Queue requests early morning to lock in available harvesters.`
            : `${availableEq.length} approved machines currently available with low rain disruption.`,
        impact: 'Timing',
      },
      {
        title: 'Cost-Saving Alternative',
        detail:
          availableEq.length > 0
            ? `Lowest hourly rate currently available: ${availableEq.sort((a, b) => a.price_per_hour - b.price_per_hour)[0]?.name} at ₹${availableEq[0]?.price_per_hour}/hr.`
            : 'Check nearby implements like rotavators and power tillers for small plots.',
        impact: 'Savings',
      },
    ],
  });
});

export const voiceRouter = Router();

voiceRouter.post('/interpret', (req, res) => {
  const transcript = String(req.body?.transcript || '').toLowerCase().trim();
  let route = '/farmer-dashboard';
  let intent = 'overview';
  let reply = 'Opening your FarmGrid overview.';

  if (transcript.includes('tractor') || transcript.includes('harvester') || transcript.includes('equipment') || transcript.includes('rent')) {
    route = '/farmer-equipment';
    intent = 'browse_equipment';
    reply = 'Showing available tractors, harvesters, and implements near your location.';
  } else if (transcript.includes('request') || transcript.includes('book') || transcript.includes('need')) {
    route = '/request-resource';
    intent = 'request_resource';
    reply = 'Opening the 4-step Resource Request & AI Dispatch Priority form.';
  } else if (transcript.includes('weather') || transcript.includes('rain')) {
    route = '/weather-analysis';
    intent = 'weather_analysis';
    reply = 'Opening live Weather Analysis and 5-day field advisories.';
  } else if (transcript.includes('priority') || transcript.includes('queue') || transcript.includes('score')) {
    route = '/priority-queue';
    intent = 'priority_queue';
    reply = 'Opening the Smart Dynamic Priority Queue with live AI rankings.';
  } else if (transcript.includes('pay') || transcript.includes('invoice')) {
    route = '/payments';
    intent = 'payments';
    reply = 'Opening your FarmGrid Payments and receipts.';
  } else if (transcript.includes('status') || transcript.includes('track')) {
    route = '/booking-status';
    intent = 'booking_status';
    reply = 'Opening your 10-stage Booking Status tracker.';
  }

  res.json({ intent, route, reply, transcript });
});

export default router;
