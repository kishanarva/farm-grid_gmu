import {
  DailyWeatherForecast,
  getSyncedWeather,
  setSyncedWeather,
  WeatherTelemetry,
} from './session';

const WEATHER_TTL_MS = 10 * 60 * 1000;

export function decodeWmoWeatherCode(code?: number | null): string {
  if (code === null || code === undefined || Number.isNaN(Number(code))) return 'Clear Sky';
  const c = Number(code);
  if (c === 0) return 'Clear Sky';
  if (c === 1) return 'Mainly Clear';
  if (c === 2) return 'Partly Cloudy';
  if (c === 3) return 'Overcast';
  if (c === 45 || c === 48) return 'Foggy';
  if (c >= 51 && c <= 55) return 'Drizzle';
  if (c === 56 || c === 57) return 'Freezing Drizzle';
  if (c === 61) return 'Light Rain';
  if (c === 63) return 'Moderate Rain';
  if (c === 65) return 'Heavy Rain';
  if (c === 66 || c === 67) return 'Freezing Rain';
  if (c >= 71 && c <= 77) return 'Snow';
  if (c >= 80 && c <= 82) return 'Rain Showers';
  if (c === 95 || c === 96 || c === 99) return 'Thunderstorm';
  return 'Partly Cloudy';
}

function formatForecastDayLabel(dateIso: string, index: number): string {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const parsed = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return `Day ${index + 1}`;
  return parsed.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export async function fetchExactLiveWeather(cityOrQuery: string): Promise<WeatherTelemetry> {
  const cleanQuery = cityOrQuery.trim() || 'Mandya';

  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      cleanQuery
    )}&count=1&language=en&format=json`
  );
  if (!geoRes.ok) {
    throw new Error('Geocoding lookup failed');
  }
  const geoData = await geoRes.json();
  const place = geoData?.results?.[0];
  if (!place) {
    throw new Error(`Location "${cleanQuery}" not found`);
  }

  const wxRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m` +
      `&hourly=precipitation_probability` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max` +
      `&forecast_days=5&timezone=auto`
  );
  if (!wxRes.ok) {
    throw new Error('Forecast lookup failed');
  }
  const wxData = await wxRes.json();

  const tempC = Math.round(Number(wxData?.current?.temperature_2m ?? 26));
  const apparentTempC = Math.round(Number(wxData?.current?.apparent_temperature ?? tempC));
  const humidity = Math.round(Number(wxData?.current?.relative_humidity_2m ?? 50));
  const windKmh = Number(Number(wxData?.current?.wind_speed_10m ?? 0).toFixed(1));
  const currentCode = wxData?.current?.weather_code;
  const condition = decodeWmoWeatherCode(currentCode);

  const hourlyTimes: string[] = Array.isArray(wxData?.hourly?.time) ? wxData.hourly.time : [];
  const hourlyProbs: number[] = Array.isArray(wxData?.hourly?.precipitation_probability)
    ? wxData.hourly.precipitation_probability
    : [0];
  const currentHourKey = String(wxData?.current?.time || '').slice(0, 13);
  const startIdx = Math.max(
    0,
    hourlyTimes.findIndex((t) => t.startsWith(currentHourKey))
  );
  const currentRainProb = Math.round(Number(hourlyProbs[startIdx] ?? 0));
  const window48h = hourlyProbs.slice(startIdx, startIdx + 48).map((v) => Number(v ?? 0));
  const maxRain48h = window48h.length > 0 ? Math.max(...window48h) : currentRainProb;

  const dailyTimes: string[] = Array.isArray(wxData?.daily?.time) ? wxData.daily.time : [];
  const dailyMaxT: number[] = Array.isArray(wxData?.daily?.temperature_2m_max)
    ? wxData.daily.temperature_2m_max
    : [];
  const dailyMinT: number[] = Array.isArray(wxData?.daily?.temperature_2m_min)
    ? wxData.daily.temperature_2m_min
    : [];
  const dailyRainMax: number[] = Array.isArray(wxData?.daily?.precipitation_probability_max)
    ? wxData.daily.precipitation_probability_max
    : [];
  const dailyWindMax: number[] = Array.isArray(wxData?.daily?.wind_speed_10m_max)
    ? wxData.daily.wind_speed_10m_max
    : [];
  const dailyCodes: number[] = Array.isArray(wxData?.daily?.weather_code)
    ? wxData.daily.weather_code
    : [];

  const dailyForecast: DailyWeatherForecast[] = dailyTimes.slice(0, 5).map((dateIso, idx) => {
    const dayRain = Math.round(Number(dailyRainMax[idx] ?? maxRain48h));
    return {
      date: dateIso,
      dayLabel: formatForecastDayLabel(dateIso, idx),
      tempMinC: Math.round(Number(dailyMinT[idx] ?? tempC - 3)),
      tempMaxC: Math.round(Number(dailyMaxT[idx] ?? tempC)),
      rainProb: dayRain,
      windMaxKmh: Number(Number(dailyWindMax[idx] ?? windKmh).toFixed(1)),
      condition: decodeWmoWeatherCode(dailyCodes[idx]),
      window: dayRain >= 60 ? 'Urgent / Paused' : dayRain >= 30 ? 'Morning Slot' : 'Optimal',
    };
  });

  const isHigh = maxRain48h >= 65;
  const isMod = maxRain48h >= 30 && maxRain48h < 65;
  const cityLabel = `${place.name}${place.admin1 ? ', ' + place.admin1 : ''}`.toUpperCase();

  let decision = `Live Open-Meteo reading: ${condition}, ${tempC}°C with ${windKmh} km/h wind and dry 48h window (${maxRain48h}% max rain).`;
  if (isHigh) {
    decision = `High rain risk (${maxRain48h}% within 48h, ${condition}). Prioritize harvest dispatch and cover grain immediately.`;
  } else if (isMod) {
    decision = `Moderate rain probability (${maxRain48h}% within 48h, ${condition}). Morning field operations advised.`;
  } else if (windKmh > 18) {
    decision = `Dry sky (${maxRain48h}% rain), but ${windKmh} km/h wind — avoid boom spraying to prevent drift.`;
  }

  const telemetry: WeatherTelemetry = {
    cityLabel,
    tempC,
    apparentTempC,
    condition,
    rainProb: Math.round(maxRain48h),
    currentRainProb,
    humidity,
    windKmh,
    status: isHigh ? 'HIGH RISK' : isMod ? 'MODERATE' : 'OPTIMAL',
    criticality: isHigh ? 'CRITICAL' : 'MANAGEABLE',
    decision,
    rainWindow: maxRain48h >= 30 ? `Within 48h (${Math.round(maxRain48h)}% max prob)` : 'N/A (Dry 48h)',
    weatherBonus: isHigh ? 25 : isMod ? 12 : 0,
    fetchedAt: new Date().toISOString(),
    dailyForecast,
  };

  setSyncedWeather(telemetry);
  return telemetry;
}

export async function ensureFreshLiveWeather(cityOverride?: string): Promise<WeatherTelemetry> {
  const current = getSyncedWeather();
  const isStale =
    !current.fetchedAt ||
    !Array.isArray(current.dailyForecast) ||
    current.dailyForecast.length < 5 ||
    Date.now() - new Date(current.fetchedAt).getTime() > WEATHER_TTL_MS;

  if (!isStale && !cityOverride) {
    return current;
  }

  const city = (cityOverride || current.cityLabel.split(',')[0] || 'Mandya').trim();
  try {
    return await fetchExactLiveWeather(city);
  } catch {
    return current;
  }
}
