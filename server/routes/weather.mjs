import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.mjs';

const router = Router();
const weatherCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

function buildAdvisory(tempC, rainProb, windKmh) {
  const recommendations = [];
  if (rainProb >= 65) {
    recommendations.push('High rain risk within 48h — prioritize combine harvesting and grain covering immediately.');
    recommendations.push('Avoid spraying agrochemicals during rain windows to prevent runoff.');
  } else if (rainProb >= 30) {
    recommendations.push('Scattered showers likely — schedule tractor tillage or sowing in early morning dry slots.');
  } else {
    recommendations.push('Dry conditions ideal for harvesting, threshing, rotavation, and seed drilling.');
  }

  if (windKmh > 18) {
    recommendations.push(`Wind speed is ${windKmh} km/h — postpone 400L boom spraying to minimize spray drift.`);
  }
  if (tempC >= 35) {
    recommendations.push('High daytime heat — prefer early morning (06:00–10:00) or late afternoon operator shifts.');
  }

  return {
    status: rainProb >= 65 ? 'HIGH RISK' : rainProb >= 30 ? 'MODERATE' : 'OPTIMAL',
    criticality: rainProb >= 65 ? 'CRITICAL' : 'MANAGEABLE',
    weatherBonus: rainProb >= 65 ? 28 : rainProb >= 30 ? 15 : 0,
    decision: recommendations[0],
    recommendations,
    equipmentImpact: {
      tractor: rainProb >= 75 ? 'Caution on waterlogged clay soils' : 'Optimal field traction',
      harvester: rainProb >= 65 ? 'Urgent harvest window before moisture rises' : 'Clear dry harvesting window',
      sprayer: windKmh > 18 || rainProb >= 50 ? 'Not recommended (drift/wash-off risk)' : 'Safe spraying window',
    },
  };
}

function decodeWmoCode(code) {
  if (code === null || code === undefined || Number.isNaN(Number(code))) return 'Clear Sky';
  const c = Number(code);
  if (c === 0) return 'Clear Sky';
  if (c === 1) return 'Mainly Clear';
  if (c === 2) return 'Partly Cloudy';
  if (c === 3) return 'Overcast';
  if (c === 45 || c === 48) return 'Foggy';
  if (c >= 51 && c <= 55) return 'Drizzle';
  if (c === 61) return 'Light Rain';
  if (c === 63) return 'Moderate Rain';
  if (c === 65) return 'Heavy Rain';
  if (c >= 80 && c <= 82) return 'Rain Showers';
  if (c >= 95) return 'Thunderstorm';
  return 'Partly Cloudy';
}

router.get('/analyze', optionalAuth, async (req, res) => {
  const location = String(req.query.location || 'Mandya').trim();
  const cacheKey = location.toLowerCase();
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return res.json(cached.payload);
  }

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`
    );
    const geoJson = await geoRes.json();
    const place = geoJson?.results?.[0];

    const lat = place?.latitude ?? 12.5218;
    const lon = place?.longitude ?? 76.8951;
    const cityLabel = place
      ? `${place.name}${place.admin1 ? ', ' + place.admin1 : ''}`.toUpperCase()
      : location.toUpperCase();

    const wxRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&forecast_days=5&timezone=auto`
    );
    const wxJson = await wxRes.json();

    const tempC = Math.round(wxJson?.current?.temperature_2m ?? 27);
    const humidity = Math.round(wxJson?.current?.relative_humidity_2m ?? 52);
    const windKmh = Number((wxJson?.current?.wind_speed_10m ?? 7.5).toFixed(1));
    const hourlyTimes = wxJson?.hourly?.time ?? [];
    const hourlyProbs = wxJson?.hourly?.precipitation_probability ?? [0];
    const currentHourKey = String(wxJson?.current?.time || '').slice(0, 13);
    const startIdx = Math.max(0, hourlyTimes.findIndex((t) => t.startsWith(currentHourKey)));
    const rainProb = Math.max(...hourlyProbs.slice(startIdx, startIdx + 48), 0);
    const condition = decodeWmoCode(wxJson?.current?.weather_code);

    const dailyDates = wxJson?.daily?.time ?? [];
    const dailyMaxT = wxJson?.daily?.temperature_2m_max ?? [];
    const dailyMinT = wxJson?.daily?.temperature_2m_min ?? [];
    const dailyRain = wxJson?.daily?.precipitation_probability_max ?? [];
    const dailyCodes = wxJson?.daily?.weather_code ?? [];
    const dailyWind = wxJson?.daily?.wind_speed_10m_max ?? [];
    const forecast = dailyDates.map((d, i) => ({
      date: d,
      tempMinC: Math.round(dailyMinT[i] ?? tempC - 3),
      tempMaxC: Math.round(dailyMaxT[i] ?? tempC),
      rainProb: Math.round(dailyRain[i] ?? rainProb),
      windMaxKmh: Number((dailyWind[i] ?? windKmh).toFixed(1)),
      condition: decodeWmoCode(dailyCodes[i]),
      window: (dailyRain[i] ?? 0) >= 60 ? 'Urgent / Paused' : (dailyRain[i] ?? 0) >= 30 ? 'Morning Slot' : 'Optimal',
    }));

    const adv = buildAdvisory(tempC, rainProb, windKmh);

    const payload = {
      cityLabel,
      latitude: lat,
      longitude: lon,
      tempC,
      humidity,
      windKmh,
      rainProb,
      condition,
      ...adv,
      forecast,
      rainWindow: rainProb >= 30 ? `Within 48h (${rainProb}% prob)` : 'N/A',
    };

    weatherCache.set(cacheKey, { ts: Date.now(), payload });

    // Persist snapshot in Supabase when user is authenticated
    if (req.user) {
      void req.supabase.from('weather_snapshots').upsert(
        {
          city_label: cityLabel,
          latitude: lat,
          longitude: lon,
          temp_c: tempC,
          humidity,
          rain_prob: rainProb,
          wind_kmh: windKmh,
          condition,
          risk_status: adv.status,
          criticality: adv.criticality,
          advisory: adv.decision,
          forecast,
        },
        { onConflict: 'city_label' }
      );
    }

    return res.json(payload);
  } catch (err) {
    return res.status(502).json({
      error: 'Weather service temporarily unavailable',
      details: err instanceof Error ? err.message : 'Unknown error',
    });
  }
});

export default router;

