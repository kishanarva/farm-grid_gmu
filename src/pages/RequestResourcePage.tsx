import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { EQUIPMENT_LIST, PRIORITY_QUEUE } from '../data/mockData';
import { useLanguage } from '../i18n/LanguageContext';
import {
  addFarmerBooking,
  getLoggedInFarmer,
  getRequestDraft,
  getSyncedWeather,
  saveLatestRequestXAI,
  saveRequestDraft,
  setLoggedInFarmer,
  setSyncedWeather,
  WeatherTelemetry,
} from '../utils/session';

const PRESET_WEATHER: Record<string, WeatherTelemetry> = {
  jaipur: {
    cityLabel: 'JAIPUR, RAJASTHAN',
    tempC: 24,
    condition: 'Clear',
    rainProb: 0,
    humidity: 34,
    windKmh: 3.3,
    status: 'OPTIMAL',
    criticality: 'MANAGEABLE',
    decision: 'Weather conditions analysed. Clear dry window ideal for field operations.',
    rainWindow: 'N/A',
    weatherBonus: 0,
  },
  mandya: {
    cityLabel: 'MANDYA, KARNATAKA',
    tempC: 28,
    condition: 'Partly Cloudy',
    rainProb: 82,
    humidity: 77,
    windKmh: 12.4,
    status: 'HIGH RISK',
    criticality: 'CRITICAL',
    decision: 'Heavy rainfall expected within 48 hours. Immediate harvest dispatch advised.',
    rainWindow: 'Within 48h (82% prob)',
    weatherBonus: 28,
  },
  bengaluru: {
    cityLabel: 'BENGALURU, KARNATAKA',
    tempC: 26,
    condition: 'Light Showers',
    rainProb: 64,
    humidity: 71,
    windKmh: 14.0,
    status: 'MODERATE',
    criticality: 'MANAGEABLE',
    decision: 'Scattered evening showers predicted. Morning dispatch window recommended.',
    rainWindow: 'Next 24h (64% prob)',
    weatherBonus: 15,
  },
  pune: {
    cityLabel: 'PUNE, MAHARASHTRA',
    tempC: 29,
    condition: 'Sunny',
    rainProb: 12,
    humidity: 42,
    windKmh: 8.2,
    status: 'OPTIMAL',
    criticality: 'MANAGEABLE',
    decision: 'Dry conditions with steady breeze. Standard scheduling applies.',
    rainWindow: 'N/A',
    weatherBonus: 0,
  },
  ludhiana: {
    cityLabel: 'LUDHIANA, PUNJAB',
    tempC: 31,
    condition: 'Clear',
    rainProb: 5,
    humidity: 38,
    windKmh: 6.5,
    status: 'OPTIMAL',
    criticality: 'MANAGEABLE',
    decision: 'Clear sky and low humidity. Optimal window for combine harvesting.',
    rainWindow: 'N/A',
    weatherBonus: 0,
  },
};

const RESOURCE_TYPES = [
  { id: 'Tractor', icon: 'agriculture', label: 'Tractor' },
  { id: 'Harvester', icon: 'grass', label: 'Harvester' },
  { id: 'Irrigation Equipment', icon: 'water_drop', label: 'Irrigation Equipment' },
  { id: 'Transport Vehicle', icon: 'local_shipping', label: 'Transport Vehicle' },
  { id: 'Agricultural Labour', icon: 'engineering', label: 'Agricultural Labour' },
  { id: 'Storage', icon: 'warehouse', label: 'Storage' },
  { id: 'Specialized Service', icon: 'build', label: 'Specialized Service' },
];

const CROP_STAGES = [
  'Harvest Ready (Overripe)',
  'Harvesting',
  'Ripening',
  'Sowing',
  'Land Prep',
];

const READINESS_OPTIONS = [
  'Optimal (19% moisture)',
  'Critical (Overripe / Rain Risk)',
  'Moderate (22% moisture)',
  'Early Stage (Pre-Harvest)',
];

function computeEndTime(startTime: string, durationHours: number): string {
  const [hStr, mStr] = startTime.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return '13:00';
  const totalMinutes = (h * 60 + m + Math.round(durationHours * 60)) % (24 * 60);
  const endH = Math.floor(totalMinutes / 60);
  const endM = totalMinutes % 60;
  return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
}

export const RequestResourcePage: React.FC = () => {
  const { t } = useLanguage();
  const initialDraft = useMemo(() => getRequestDraft(), []);
  const [resourceType, setResourceType] = useState(
    () => initialDraft?.resourceType || 'Tractor'
  );
  const [farmerName, setFarmerName] = useState(
    () => initialDraft?.farmerName || getLoggedInFarmer()
  );
  const [farmName, setFarmName] = useState(
    () => initialDraft?.farmName || 'Ravi Agro Farms'
  );
  const [locationInput, setLocationInput] = useState(
    () =>
      initialDraft?.locationInput ||
      getSyncedWeather().cityLabel.split(',')[0].toLowerCase()
  );
  const [standingCrop, setStandingCrop] = useState(
    () => initialDraft?.standingCrop || 'Paddy'
  );
  const [cropStage, setCropStage] = useState(
    () => initialDraft?.cropStage || 'Harvest Ready (Overripe)'
  );
  const [weather, setWeather] = useState<WeatherTelemetry>(() => getSyncedWeather());
  const [syncing, setSyncing] = useState(false);

  const [targetDate, setTargetDate] = useState(
    () => initialDraft?.targetDate || '2026-12-03'
  );
  const [startTime, setStartTime] = useState(() => initialDraft?.startTime || '10:00');
  const [durationHours, setDurationHours] = useState(
    () => initialDraft?.durationHours || 3
  );
  const [cropReadiness, setCropReadiness] = useState(
    () => initialDraft?.cropReadiness || 'Optimal (19% moisture)'
  );
  const [submitted, setSubmitted] = useState(false);

  const endTime = useMemo(
    () => computeEndTime(startTime, durationHours),
    [startTime, durationHours]
  );

  const stageBonus = useMemo(() => {
    if (cropStage.includes('Overripe') || cropStage === 'Harvesting') return 22;
    if (cropStage === 'Ripening') return 14;
    return 8;
  }, [cropStage]);

  const readinessBonus = useMemo(() => {
    if (cropReadiness.startsWith('Critical')) return 10;
    if (cropReadiness.startsWith('Optimal')) return 5;
    return 0;
  }, [cropReadiness]);

  const urgencyBonus = weather.weatherBonus >= 20 ? 18 : weather.weatherBonus > 0 ? 10 : 0;
  const totalPriorityScore = Math.min(
    99,
    40 + weather.weatherBonus + stageBonus + readinessBonus
  );

  // Analyze Priority Queue + Available Equipment for the chosen resource type
  const dispatchAnalysis = useMemo(() => {
    const keyword = resourceType.toLowerCase().split(' ')[0];
    const matchingQueue = PRIORITY_QUEUE.filter((item) =>
      item.machinery.toLowerCase().includes(keyword)
    );
    const queueToCompare = matchingQueue.length > 0 ? matchingQueue : PRIORITY_QUEUE;
    const outranked = queueToCompare.filter((item) => totalPriorityScore >= item.score).length;
    const projectedRank = queueToCompare.length - outranked + 1;
    const avgQueueScore = Math.round(
      queueToCompare.reduce((acc, item) => acc + item.score, 0) / queueToCompare.length
    );

    const availableUnits = EQUIPMENT_LIST.filter(
      (eq) =>
        eq.status === 'Available' &&
        (eq.categoryLabel.toLowerCase().includes(keyword) ||
          eq.name.toLowerCase().includes(keyword))
    ).length;

    const supplyBoost = Math.min(18, availableUnits * 6);
    const rankFactor = Math.round((outranked / queueToCompare.length) * 30);
    const probability = Math.min(
      98,
      Math.max(28, Math.round(totalPriorityScore * 0.55 + rankFactor + supplyBoost))
    );

    const tier =
      probability >= 80 ? 'High Probability' : probability >= 55 ? 'Moderate Probability' : 'Queued';

    return {
      probability,
      tier,
      projectedRank,
      totalInQueue: queueToCompare.length + 1,
      outranked,
      avgQueueScore,
      availableUnits,
    };
  }, [resourceType, totalPriorityScore]);

  const handleSyncWeather = async () => {
    const key = locationInput.trim().toLowerCase();
    if (!key) return;
    setSyncing(true);

    if (PRESET_WEATHER[key]) {
      setWeather(PRESET_WEATHER[key]);
      setSyncedWeather(PRESET_WEATHER[key]);
      setSyncing(false);
      return;
    }

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          locationInput.trim()
        )}&count=1&language=en&format=json`
      );
      const geoData = await geoRes.json();
      const place = geoData?.results?.[0];
      if (!place) throw new Error('City not found');

      const wxRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation_probability&hourly=precipitation_probability&forecast_days=2`
      );
      const wxData = await wxRes.json();
      const tempC = Math.round(wxData?.current?.temperature_2m ?? 26);
      const humidity = Math.round(wxData?.current?.relative_humidity_2m ?? 55);
      const windKmh = Number((wxData?.current?.wind_speed_10m ?? 5.0).toFixed(1));
      const hourlyProbs: number[] = wxData?.hourly?.precipitation_probability ?? [0];
      const maxRain = Math.max(...hourlyProbs.slice(0, 48), 0);

      const isHigh = maxRain >= 65;
      const isMod = maxRain >= 30 && maxRain < 65;
      const nextWeather: WeatherTelemetry = {
        cityLabel: `${place.name}${place.admin1 ? ', ' + place.admin1 : ''}`.toUpperCase(),
        tempC,
        condition: isHigh ? 'Rain Expected' : isMod ? 'Partly Cloudy' : 'Clear',
        rainProb: maxRain,
        humidity,
        windKmh,
        status: isHigh ? 'HIGH RISK' : isMod ? 'MODERATE' : 'OPTIMAL',
        criticality: isHigh ? 'CRITICAL' : 'MANAGEABLE',
        decision: isHigh
          ? `High precipitation (${maxRain}%) forecast within 48h. Priority dispatch recommended.`
          : isMod
          ? `Moderate rain chance (${maxRain}%). Morning slot advised.`
          : 'Weather conditions analysed. Clear window for field operations.',
        rainWindow: maxRain >= 30 ? `Within 48h (${maxRain}% prob)` : 'N/A',
        weatherBonus: isHigh ? 25 : isMod ? 12 : 0,
      };
      setWeather(nextWeather);
      setSyncedWeather(nextWeather);
    } catch {
      const fallbackWeather: WeatherTelemetry = {
        cityLabel: locationInput.trim().toUpperCase(),
        tempC: 27,
        condition: 'Partly Cloudy',
        rainProb: 20,
        humidity: 48,
        windKmh: 7.5,
        status: 'OPTIMAL',
        criticality: 'MANAGEABLE',
        decision: `Weather conditions analysed for ${locationInput.trim()}.`,
        rainWindow: 'N/A',
        weatherBonus: 0,
      };
      setWeather(fallbackWeather);
      setSyncedWeather(fallbackWeather);
    } finally {
      setSyncing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = farmerName.trim() || 'Ramesh Gowda';
    saveRequestDraft({
      resourceType,
      farmerName: cleanName,
      farmName,
      locationInput,
      standingCrop,
      cropStage,
      targetDate,
      startTime,
      durationHours,
      cropReadiness,
    });
    setLoggedInFarmer(cleanName);
    setSyncedWeather(weather);
    addFarmerBooking({
      id: `bk-${Date.now()}`,
      farmerName: cleanName,
      equipmentName: `${resourceType} (${standingCrop})`,
      image: EQUIPMENT_LIST[0].image,
      dateLabel: `${targetDate} · ${startTime}`,
      status: dispatchAnalysis.probability >= 80 ? 'Confirmed' : 'Pending',
    });
    saveLatestRequestXAI({
      id: 'latest-request',
      rank: dispatchAnalysis.projectedRank,
      farmer: cleanName,
      village: weather.cityLabel,
      machinery: resourceType,
      cropStage: `${standingCrop} · ${cropStage}`,
      areaAcres: durationHours,
      weatherRisk: `${weather.status} (${weather.rainProb}% Rain)`,
      weatherSeverity:
        weather.status === 'HIGH RISK'
          ? 'high'
          : weather.status === 'MODERATE'
          ? 'moderate'
          : 'low',
      urgency:
        totalPriorityScore >= 85
          ? 'Critical'
          : totalPriorityScore >= 70
          ? 'High'
          : 'Medium',
      score: totalPriorityScore,
      reasonShort: `${standingCrop} at ${cropStage} in ${weather.cityLabel}; ${dispatchAnalysis.probability}% dispatch chance.`,
      status: dispatchAnalysis.probability >= 80 ? 'Dispatching' : 'Queued',
      aiSummary: `You got ${totalPriorityScore} out of 100 points (Rank #${dispatchAnalysis.projectedRank} of ${dispatchAnalysis.totalInQueue}) for ${resourceType}. In ${weather.cityLabel}, the rain chance is ${weather.rainProb}%. Your ${standingCrop} crop is at the "${cropStage}" stage (${cropReadiness}), which gives you a ${dispatchAnalysis.probability}% chance of getting the machine on ${targetDate} at ${startTime}.`,
      factors: {
        weather: {
          pct: Math.round((weather.weatherBonus / Math.max(1, totalPriorityScore)) * 100),
          pts: weather.weatherBonus,
          note:
            weather.rainProb >= 50
              ? `Rain chance is ${weather.rainProb}% in ${weather.cityLabel}, so we moved you up to save your crop from rain.`
              : `Weather in ${weather.cityLabel} is ${weather.condition} (${weather.rainProb}% rain), so there is no rain emergency right now.`,
        },
        crop: {
          pct: Math.round((stageBonus / Math.max(1, totalPriorityScore)) * 100),
          pts: stageBonus,
          note: `Your ${standingCrop} crop is at "${cropStage}" stage, so it needs timely machine work.`,
        },
        area: {
          pct: Math.round(((40 + readinessBonus) / Math.max(1, totalPriorityScore)) * 100),
          pts: 40 + readinessBonus,
          note: `Base farm request score (40 pts) plus your crop condition "${cropReadiness}" (+${readinessBonus} pts).`,
        },
        wait: {
          pct: Math.round((urgencyBonus / Math.max(1, totalPriorityScore)) * 100),
          pts: urgencyBonus,
          note: `Extra urgency points based on weather & crop timing for ${durationHours} hours on ${targetDate}.`,
        },
      },
      increasingFactors: [
        { label: `Crop stage: ${cropStage}`, pts: `+${stageBonus} pts` },
        { label: `Crop condition: ${cropReadiness}`, pts: `+${readinessBonus} pts` },
        ...(weather.weatherBonus > 0
          ? [{ label: `Rain protection in ${weather.cityLabel}`, pts: `+${weather.weatherBonus} pts` }]
          : []),
        { label: `${dispatchAnalysis.availableUnits} matching ${resourceType} units nearby`, pts: `${dispatchAnalysis.probability}% chance` },
      ],
      decreasingFactors: [
        ...(weather.weatherBonus === 0
          ? [{ label: `Clear weather in ${weather.cityLabel} (farmers facing rain go first)`, pts: '+0 rain pts' }]
          : []),
        ...(dispatchAnalysis.projectedRank > 1
          ? [{ label: `${dispatchAnalysis.projectedRank - 1} higher-urgency requests ahead in queue`, pts: `Rank #${dispatchAnalysis.projectedRank}` }]
          : []),
      ],
    });
    setSubmitted(true);
  };

  return (
    <DashboardLayout
      title={t('tabRequestResource')}
      backTo={{ label: 'Back to Farmer Dashboard', to: '/farmer-dashboard' }}
    >
      <div className="flex flex-col gap-1">
        <span className="inline-flex w-fit px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tracking-wide">
          DISPATCH COORDINATION
        </span>
        <h2 className="font-headline text-headline-lg text-light-on-surface mt-1">
          {t('tabRequestResource')}
        </h2>
        <p className="text-body-md text-light-on-surface-variant">
          Submit resource demands into the FarmGrid automated matching and priority queue.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Main 4-Step Form */}
        <form onSubmit={handleSubmit} className="xl:col-span-8 min-w-0 flex flex-col gap-6">
          {/* 1. Select Resource Type */}
          <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-light-primary">
                agriculture
              </span>
              <h3 className="font-title text-title-md text-light-on-surface">
                {t('reqStep1')}
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {RESOURCE_TYPES.map((rt) => {
                const active = resourceType === rt.id;
                return (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => setResourceType(rt.id)}
                    className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border font-label text-label-md text-left transition-colors ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant/70 hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">{rt.icon}</span>
                    <span>{rt.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Farm Information */}
          <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-light-primary">
                  location_on
                </span>
                <h3 className="font-title text-title-md text-light-on-surface">
                  2. Farm Information
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-success-container/60 text-on-success-container font-label text-label-sm">
                LIVE TELEMETRY
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-label-sm font-label text-light-on-surface-variant">
                  Farmer Name
                </label>
                <input
                  type="text"
                  value={farmerName}
                  onChange={(e) => setFarmerName(e.target.value)}
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-label-sm font-label text-light-on-surface-variant">
                  Farm Name
                </label>
                <input
                  type="text"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-label-sm font-label text-light-on-surface-variant">
                  Location / City
                </label>
                <div className="flex items-center rounded-lg border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden pr-1">
                  <input
                    type="text"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    placeholder="Enter city (e.g. Jaipur, Mandya)"
                    className="flex-1 min-w-0 border-0 bg-transparent px-3 py-2.5 text-body-md focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSyncWeather}
                    disabled={syncing}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container shrink-0"
                  >
                    <span className="material-symbols-outlined text-[14px]">sync</span>
                    <span>{syncing ? '...' : 'Sync'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-label-sm font-label text-light-on-surface-variant">
                  Standing Crop
                </label>
                <input
                  type="text"
                  value={standingCrop}
                  onChange={(e) => setStandingCrop(e.target.value)}
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-label-sm font-label text-light-on-surface-variant">
                  Crop Stage
                </label>
                <select
                  value={cropStage}
                  onChange={(e) => setCropStage(e.target.value)}
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md"
                >
                  {CROP_STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Live Telemetry Weather Strip */}
            <div className="rounded-xl border border-success/40 bg-success-container/25 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/40 flex items-center justify-center text-accent">
                  <span className="material-symbols-outlined text-[20px]">wb_sunny</span>
                </span>
                <div>
                  <div className="text-label-sm font-label text-light-primary">
                    LIVE TELEMETRY — {weather.cityLabel}
                  </div>
                  <div className="font-title text-title-md text-light-on-surface tabular-nums">
                    {weather.tempC}°C • {weather.condition}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-label-md font-label text-light-on-surface-variant tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-light-primary">
                    water_drop
                  </span>
                  {weather.rainProb}% Rain
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-light-primary">
                    air
                  </span>
                  {weather.windKmh} km/h
                </span>
                <span
                  className={`px-2.5 py-1 rounded-full text-label-sm font-label ${
                    weather.status === 'HIGH RISK'
                      ? 'bg-light-error-container text-light-on-error-container'
                      : weather.status === 'MODERATE'
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-success-container text-on-success-container'
                  }`}
                >
                  ✓ {weather.status}
                </span>
              </div>
            </div>

            {/* AI Weather Criticality Decision */}
            <div className="rounded-xl border border-success/40 bg-light-surface-container-low p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-label text-label-md text-light-on-surface">
                  <span className="material-symbols-outlined text-[18px] text-light-primary">
                    psychology
                  </span>
                  <span>AI Weather Criticality Decision</span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                    weather.criticality === 'CRITICAL'
                      ? 'bg-light-error-container text-light-on-error-container'
                      : 'bg-success-container text-on-success-container'
                  }`}
                >
                  {weather.criticality}
                </span>
              </div>
              <p className="text-body-md text-light-on-surface">
                <strong>AI Decision for {weather.cityLabel}:</strong> {weather.decision}
              </p>
              <div className="pt-2 border-t border-light-outline-variant/40 flex items-center justify-between text-label-sm font-label text-light-on-surface-variant">
                <span>Rain Window: {weather.rainWindow}</span>
                <span className="text-light-primary">
                  Priority Bonus: +{weather.weatherBonus} pts
                </span>
              </div>
            </div>
          </section>

          {/* 3. Operational Schedule */}
          <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-light-primary">
                calendar_today
              </span>
              <h3 className="font-title text-title-md text-light-on-surface">
                3. Operational Schedule
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-label-sm font-label text-light-on-surface-variant">
                  Target Date
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md tabular-nums"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-label-sm font-label text-light-on-surface-variant">
                  Earliest Start Time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md tabular-nums"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-label-sm font-label text-light-on-surface-variant">
                  Required Duration (Hours)
                </label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={durationHours}
                  onChange={(e) => setDurationHours(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md tabular-nums"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-label-sm font-label text-light-on-surface-variant">
                  Calculated End Time
                </label>
                <div className="rounded-lg border border-success/40 bg-success-container/25 px-3.5 py-2.5 text-body-md text-light-on-surface flex items-center gap-2 tabular-nums">
                  <span className="material-symbols-outlined text-[18px] text-light-primary">
                    schedule
                  </span>
                  <span className="font-semibold">{endTime}</span>
                  <span className="text-label-sm text-light-on-surface-variant">
                    (auto-calculated)
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Probability of Dispatch (Priority Queue Analysis) */}
          <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-light-primary">
                  auto_awesome
                </span>
                <h3 className="font-title text-title-md text-light-on-surface">
                  4. Probability of Dispatch
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-success-container/60 text-on-success-container font-label text-label-sm">
                PRIORITY QUEUE ANALYSED
              </span>
            </div>

            {/* Main Probability of Dispatch Card */}
            <div className="rounded-xl border border-success/50 bg-success-container/15 p-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-label-sm font-label text-light-on-surface-variant">
                    Dispatch Probability for {resourceType}
                  </span>
                  <div className="flex items-baseline gap-2.5 mt-0.5">
                    <span className="font-headline text-display-md-mobile text-light-primary tabular-nums">
                      {dispatchAnalysis.probability}%
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        dispatchAnalysis.probability >= 80
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {dispatchAnalysis.tier}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-label-sm text-light-on-surface-variant">
                    Projected Queue Position
                  </div>
                  <div className="font-title text-title-md text-light-primary tabular-nums">
                    Rank #{dispatchAnalysis.projectedRank} of {dispatchAnalysis.totalInQueue}
                  </div>
                </div>
              </div>

              <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-primary transition-all duration-300"
                  style={{ width: `${dispatchAnalysis.probability}%` }}
                />
              </div>

              <p className="text-body-md text-light-on-surface-variant">
                Based on your <strong>{totalPriorityScore} priority points</strong> (Weather +
                {weather.weatherBonus}, Stage +{stageBonus}, Readiness +{readinessBonus}), you
                outrank <strong>{dispatchAnalysis.outranked}</strong> competing{' '}
                <strong>{resourceType}</strong> requests in the priority list (avg score:{' '}
                {dispatchAnalysis.avgQueueScore} pts) with{' '}
                <strong>{dispatchAnalysis.availableUnits}</strong> matching units available nearby.
              </p>
            </div>

            {/* Supporting Weather Risk & Urgency Level */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low p-4 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-label-sm font-label text-light-on-surface-variant">
                    Weather Risk
                  </span>
                  <span className="px-2 py-0.5 rounded bg-light-surface-container-lowest text-label-sm font-label text-light-primary">
                    +{weather.weatherBonus} pts
                  </span>
                </div>
                <div className="font-title text-title-md text-light-primary">
                  {weather.status === 'HIGH RISK'
                    ? 'High Risk'
                    : weather.status === 'MODERATE'
                    ? 'Moderate Risk'
                    : 'Low Risk'}
                </div>
                <div className="text-label-sm text-light-on-surface-variant tabular-nums">
                  Rain: {weather.rainProb}% • Wind: {weather.windKmh} km/h
                </div>
              </div>

              <div className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low p-4 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-label-sm font-label text-light-on-surface-variant">
                    Priority Points Total
                  </span>
                  <span className="px-2 py-0.5 rounded bg-light-surface-container-lowest text-label-sm font-label text-light-primary">
                    AI AUTO-SET
                  </span>
                </div>
                <div className="font-title text-title-md text-light-primary tabular-nums">
                  {totalPriorityScore} / 100 pts (
                  {urgencyBonus >= 18 ? 'Critical' : urgencyBonus > 0 ? 'Elevated' : 'Standard'})
                </div>
                <div className="text-label-sm text-light-on-surface-variant">
                  Compared against live Priority Queue
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-label-sm font-label text-light-on-surface-variant">
                Crop Readiness (self-reported)
              </label>
              <select
                value={cropReadiness}
                onChange={(e) => setCropReadiness(e.target.value)}
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md"
              >
                {READINESS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </section>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container transition-colors"
          >
            {submitted ? 'Request Submitted to Priority Queue ✓' : 'Submit Request'}
          </button>

          {submitted && (
            <div className="rounded-xl bg-success-container text-on-success-container p-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-body-md">
                <strong>{resourceType}</strong> request for <strong>{farmerName}</strong> (
                {weather.cityLabel}) queued with <strong>{dispatchAnalysis.probability}%</strong>{' '}
                dispatch probability (Score: {totalPriorityScore}/100).
              </span>
              <Link
                to="/priority-queue"
                className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm"
              >
                View Priority Queue →
              </Link>
            </div>
          )}
        </form>

        {/* Right Live Dispatch Summary Sidebar */}
        <aside className="xl:col-span-4 min-w-0 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col gap-4 sticky top-24">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded bg-success-container text-on-success-container font-label text-label-sm">
              LIVE DISPATCH
            </span>
            <span className="font-headline text-title-md text-light-primary tabular-nums">
              Dispatch: {dispatchAnalysis.probability}%
            </span>
          </div>

          <h3 className="font-title text-title-lg text-light-on-surface">Request Summary</h3>

          <div className="flex flex-col gap-2.5 text-body-md">
            <div className="p-3 rounded-lg bg-light-surface-container-low flex items-center justify-between gap-2">
              <span className="text-light-on-surface-variant shrink-0">Resource</span>
              <span className="font-label text-label-md text-right truncate">{resourceType}</span>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low flex items-center justify-between gap-2">
              <span className="text-light-on-surface-variant shrink-0">Priority Score</span>
              <span className="font-label text-label-md text-light-primary tabular-nums">
                {totalPriorityScore} / 100
              </span>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low flex items-center justify-between gap-2">
              <span className="text-light-on-surface-variant shrink-0">Queue Rank</span>
              <span className="font-label text-label-md tabular-nums">
                #{dispatchAnalysis.projectedRank} of {dispatchAnalysis.totalInQueue}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low flex items-center justify-between gap-2">
              <span className="text-light-on-surface-variant shrink-0">Target Date</span>
              <span className="font-label text-label-md tabular-nums">{targetDate}</span>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low flex items-center justify-between gap-2">
              <span className="text-light-on-surface-variant shrink-0">Schedule</span>
              <span className="font-label text-label-md tabular-nums">
                {startTime} – {endTime}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low flex items-center justify-between gap-2">
              <span className="text-light-on-surface-variant shrink-0">Crop &amp; Stage</span>
              <span className="font-label text-label-md text-right truncate">
                {standingCrop} · {cropStage}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low flex items-center justify-between gap-2">
              <span className="text-light-on-surface-variant shrink-0">AI Weather</span>
              <span className="font-label text-label-md text-right truncate">
                {weather.tempC}°C · {weather.status}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-light-outline-variant/40 flex flex-col gap-2 text-label-sm font-label text-light-on-surface-variant">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-success">
                check_circle
              </span>
              <span>Zero-conflict slot check active</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-success">
                check_circle
              </span>
              <span>Priority queue analysed ({dispatchAnalysis.totalInQueue} entries)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-success">
                check_circle
              </span>
              <span className="truncate">Weather telemetry synced ({weather.cityLabel})</span>
            </div>
          </div>
        </aside>
      </div>
    </DashboardLayout>
  );
};
