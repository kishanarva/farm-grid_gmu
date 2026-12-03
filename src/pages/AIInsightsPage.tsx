import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { EQUIPMENT_LIST } from '../data/mockData';
import { getLatestRequestXAI, getSyncedWeather } from '../utils/session';
import { ensureFreshLiveWeather } from '../utils/weather';

export const AIInsightsPage: React.FC = () => {
  const [weather, setWeather] = useState(() => getSyncedWeather());
  const [latestRequest] = useState(() => getLatestRequestXAI());

  useEffect(() => {
    void ensureFreshLiveWeather().then((fresh) => setWeather(fresh));
    const handleSync = () => setWeather(getSyncedWeather());
    window.addEventListener('farmgrid:data-updated', handleSync);
    return () => window.removeEventListener('farmgrid:data-updated', handleSync);
  }, []);

  const chosenEquipment = latestRequest?.machinery || 'Tractor';
  const keyword = chosenEquipment.toLowerCase().split(' ')[0];
  const matchingAvailable = EQUIPMENT_LIST.filter(
    (eq) =>
      eq.status === 'Available' &&
      (eq.categoryLabel.toLowerCase().includes(keyword) ||
        eq.name.toLowerCase().includes(keyword))
  ).length;

  const forecastDays =
    weather.dailyForecast && weather.dailyForecast.length > 0
      ? weather.dailyForecast.map((d) => ({
          day: d.dayLabel,
          weather: `${d.tempMinC}°–${d.tempMaxC}°C · ${d.condition} (${d.rainProb}% rain)`,
          demand: d.rainProb >= 60 ? 'Critical' : d.rainProb >= 30 ? 'High' : 'Optimal',
          pct: Math.min(98, Math.max(45, d.rainProb >= 60 ? 92 : 60 + Math.round(d.rainProb * 0.5))),
        }))
      : [
          {
            day: 'Today',
            weather: `${weather.tempC}°C · ${weather.condition}`,
            demand: weather.rainProb >= 60 ? 'Critical' : 'Optimal',
            pct: weather.rainProb >= 60 ? 95 : 70,
          },
        ];

  return (
    <DashboardLayout
      title="AI Insights & Weather Intelligence"
      headerRight={
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-block px-3 py-1.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
            {weather.cityLabel}
          </span>
          <Link
            to="/priority-queue"
            className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
          >
            View Priority Queue
          </Link>
        </div>
      }
    >
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col gap-2">
          <span className="w-10 h-10 rounded-lg bg-accent-container text-on-accent-container flex items-center justify-center">
            <span className="material-symbols-outlined icon-filled">rainy</span>
          </span>
          <h2 className="font-title text-title-md text-light-on-surface">
            48-Hour Rain Alert — {weather.cityLabel}
          </h2>
          <p className="text-body-md text-light-on-surface-variant">
            {weather.rainProb}% probability of rain in {weather.cityLabel} ({weather.tempC}°C,{' '}
            {weather.condition}). {weather.decision}
          </p>
        </article>

        <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col gap-2">
          <span className="w-10 h-10 rounded-lg bg-success-container text-on-success-container flex items-center justify-center">
            <span className="material-symbols-outlined icon-filled">bolt</span>
          </span>
          <h2 className="font-title text-title-md text-light-on-surface">
            {latestRequest
              ? `Priority Score: ${latestRequest.score}/100 (Rank #${latestRequest.rank})`
              : 'Fleet Utilization: 88%'}
          </h2>
          <p className="text-body-md text-light-on-surface-variant">
            {latestRequest
              ? `Active request for ${latestRequest.farmer}: ${latestRequest.machinery} (${latestRequest.cropStage}).`
              : `Submit a request in Request Resource to see live AI insights for your chosen equipment.`}
          </p>
        </article>

        <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col gap-2">
          <span className="w-10 h-10 rounded-lg bg-success-container text-on-success-container flex items-center justify-center">
            <span className="material-symbols-outlined icon-filled">shield</span>
          </span>
          <h2 className="font-title text-title-md text-light-on-surface">
            Standby Readiness ({chosenEquipment})
          </h2>
          <p className="text-body-md text-light-on-surface-variant">
            {matchingAvailable} matching {chosenEquipment} units available nearby for{' '}
            {weather.cityLabel}, with instant schedule healing enabled.
          </p>
        </article>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-title-lg text-light-on-surface">
            Regional Demand Forecast (Next 5 Days) — {weather.cityLabel}
          </h2>
          <Link
            to="/request-resource"
            className="text-label-md font-label text-light-primary hover:underline"
          >
            Update in Request Resource →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {forecastDays.map((d) => (
            <div
              key={d.day}
              className="p-4 rounded-xl bg-light-surface-container-low flex flex-col gap-2"
            >
              <div className="font-title text-title-md text-light-primary">{d.day}</div>
              <div className="text-body-md text-light-on-surface-variant">{d.weather}</div>
              <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden mt-1">
                <div className="h-full bg-light-primary" style={{ width: `${d.pct}%` }} />
              </div>
              <div className="text-label-sm font-label text-light-on-surface">
                Demand: {d.demand}
              </div>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
};
