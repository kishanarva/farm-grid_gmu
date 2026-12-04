import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { getSyncedWeather } from '../utils/session';
import { ensureFreshLiveWeather, fetchExactLiveWeather } from '../utils/weather';

export const WeatherAnalysisPage: React.FC = () => {
  const [weather, setWeather] = useState(() => getSyncedWeather());
  const [cityQuery, setCityQuery] = useState(() => getSyncedWeather().cityLabel.split(',')[0]);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');

  useEffect(() => {
    void ensureFreshLiveWeather().then((fresh) => {
      setWeather(fresh);
    });
    const handleSync = () => {
      const latest = getSyncedWeather();
      setWeather(latest);
    };
    window.addEventListener('farmgrid:data-updated', handleSync);
    return () => window.removeEventListener('farmgrid:data-updated', handleSync);
  }, []);

  const handleCitySync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityQuery.trim()) return;
    setSyncing(true);
    setSyncError('');
    try {
      const fresh = await fetchExactLiveWeather(cityQuery.trim());
      setWeather(fresh);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to fetch live forecast.');
    } finally {
      setSyncing(false);
    }
  };

  const forecastDays = weather.dailyForecast || [];

  return (
    <DashboardLayout
      title="Weather Analysis"
      headerRight={
        <span className="hidden sm:inline-block px-3.5 py-1.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">
          Live: {weather.cityLabel}
        </span>
      }
    >
      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-body-md text-light-on-surface-variant">
          Real-time Open-Meteo telemetry{weather.fetchedAt ? ` · Updated ${new Date(weather.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
        </div>
        <form onSubmit={handleCitySync} className="flex items-center gap-2 w-full sm:w-auto">
          <input
            type="text"
            value={cityQuery}
            onChange={(e) => setCityQuery(e.target.value)}
            placeholder="Enter city or district..."
            className="flex-1 sm:w-52 min-w-0 rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-1.5 text-body-md focus:outline-none focus:border-light-primary"
          />
          <button
            type="submit"
            disabled={syncing}
            className="px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-60 shrink-0"
          >
            {syncing ? 'Syncing...' : 'Sync Live'}
          </button>
        </form>
        {syncError && <span className="w-full text-label-sm text-light-error">{syncError}</span>}
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <div className="text-label-sm text-light-on-surface-variant">Temperature</div>
          <div className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            {weather.tempC}°C
          </div>
          <div className="text-body-md text-light-on-surface-variant">
            {weather.condition}
            {typeof weather.apparentTempC === 'number' ? ` · Feels ${weather.apparentTempC}°C` : ''}
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <div className="text-label-sm text-light-on-surface-variant">48h Rain Probability</div>
          <div
            className={`font-headline text-headline-lg tabular-nums mt-1 ${
              weather.rainProb >= 60 ? 'text-light-error' : 'text-light-primary'
            }`}
          >
            {weather.rainProb}%
          </div>
          <div className="text-body-md text-light-on-surface-variant">
            {weather.status}
            {typeof weather.currentRainProb === 'number' ? ` · Now ${weather.currentRainProb}%` : ''}
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <div className="text-label-sm text-light-on-surface-variant">Humidity</div>
          <div className="font-headline text-headline-lg text-light-primary tabular-nums mt-1">
            {weather.humidity}%
          </div>
          <div className="text-body-md text-light-on-surface-variant">Relative moisture</div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <div className="text-label-sm text-light-on-surface-variant">Wind Speed</div>
          <div className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            {weather.windKmh} km/h
          </div>
          <div className="text-body-md text-light-on-surface-variant">Surface breeze</div>
        </div>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 max-w-3xl">
          <span className="w-11 h-11 rounded-xl bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined icon-filled text-[24px]">
              partly_cloudy_day
            </span>
          </span>
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              AI Weather Criticality Advisory — {weather.cityLabel}
            </h2>
            <p className="text-body-md text-light-on-surface-variant mt-1">{weather.decision}</p>
          </div>
        </div>
        <Link
          to="/request-resource"
          className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
        >
          Apply in Request Resource
        </Link>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-light-on-surface">
          5-Day Live Field Forecast — {weather.cityLabel}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {forecastDays.length === 0 ? (
            <div className="col-span-5 p-4 text-body-md text-light-on-surface-variant">
              Fetching live 5-day forecast from Open-Meteo...
            </div>
          ) : (
            forecastDays.map((d) => (
              <div
                key={d.date}
                className="p-4 rounded-xl bg-light-surface-container-low flex flex-col gap-1.5"
              >
                <div className="font-title text-title-md text-light-primary">{d.dayLabel}</div>
                <div className="text-label-sm text-light-on-surface-variant tabular-nums">
                  {d.tempMinC}° – {d.tempMaxC}°C
                </div>
                <div className="text-body-md text-light-on-surface">{d.condition}</div>
                <div className="text-label-sm text-light-on-surface-variant tabular-nums">
                  Rain: {d.rainProb}% · Wind: {d.windMaxKmh} km/h
                </div>
                <span
                  className={`mt-1 w-fit px-2.5 py-0.5 rounded-full text-label-sm font-label ${
                    d.rainProb >= 60
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-success-container text-on-success-container'
                  }`}
                >
                  {d.window}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </DashboardLayout>
  );
};
