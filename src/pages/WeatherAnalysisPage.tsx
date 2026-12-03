import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { getSyncedWeather } from '../utils/session';

export const WeatherAnalysisPage: React.FC = () => {
  const [weather, setWeather] = useState(() => getSyncedWeather());

  useEffect(() => {
    const handleSync = () => setWeather(getSyncedWeather());
    window.addEventListener('farmgrid:data-updated', handleSync);
    return () => window.removeEventListener('farmgrid:data-updated', handleSync);
  }, []);

  return (
    <DashboardLayout
      title="Weather Analysis"
      headerRight={
        <span className="px-4 py-2 rounded-full bg-success-container text-on-success-container font-label text-label-md">
          Synced: {weather.cityLabel}
        </span>
      }
    >
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <div className="text-label-sm text-light-on-surface-variant">Temperature</div>
          <div className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            {weather.tempC}°C
          </div>
          <div className="text-body-md text-light-on-surface-variant">{weather.condition}</div>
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
          <div className="text-body-md text-light-on-surface-variant">{weather.status}</div>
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
          Change Location / Sync
        </Link>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-light-on-surface">
          5-Day Field Window Forecast — {weather.cityLabel}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {[
            {
              day: 'Today',
              cond: weather.condition,
              rain: `${weather.rainProb}%`,
              window: weather.rainProb >= 60 ? 'Urgent' : 'Optimal',
            },
            {
              day: 'Tomorrow',
              cond: weather.rainProb >= 50 ? 'Cloudy' : 'Clear',
              rain: `${Math.min(95, weather.rainProb + 5)}%`,
              window: weather.rainProb >= 50 ? 'Urgent' : 'Open',
            },
            {
              day: 'Day 3',
              cond: weather.rainProb >= 60 ? 'Heavy Rain' : 'Sunny',
              rain: `${weather.rainProb}%`,
              window: weather.rainProb >= 60 ? 'Paused' : 'Open',
            },
            { day: 'Day 4', cond: 'Partly Cloudy', rain: '15%', window: 'Open' },
            { day: 'Day 5', cond: 'Sunny', rain: '5%', window: 'Optimal' },
          ].map((d) => (
            <div
              key={d.day}
              className="p-4 rounded-xl bg-light-surface-container-low flex flex-col gap-1.5"
            >
              <div className="font-title text-title-md text-light-primary">{d.day}</div>
              <div className="text-body-md text-light-on-surface">{d.cond}</div>
              <div className="text-label-sm text-light-on-surface-variant tabular-nums">
                Rain: {d.rain}
              </div>
              <span className="mt-1 w-fit px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-label-sm font-label">
                {d.window}
              </span>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
};
