import React from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';

export const AIInsightsPage: React.FC = () => {
  return (
    <DashboardLayout
      title="AI Insights & Weather Intelligence"
      headerRight={
        <Link
          to="/priority-queue"
          className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
        >
          View Priority Queue
        </Link>
      }
    >
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col gap-2">
          <span className="w-10 h-10 rounded-lg bg-accent-container text-on-accent-container flex items-center justify-center">
            <span className="material-symbols-outlined icon-filled">rainy</span>
          </span>
          <h2 className="font-title text-title-md text-light-on-surface">48-Hour Rain Alert</h2>
          <p className="text-body-md text-light-on-surface-variant">
            82% probability of heavy showers in Mandya North. Combine harvesters have been
            prioritized for mature paddy plots.
          </p>
        </article>

        <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col gap-2">
          <span className="w-10 h-10 rounded-lg bg-success-container text-on-success-container flex items-center justify-center">
            <span className="material-symbols-outlined icon-filled">bolt</span>
          </span>
          <h2 className="font-title text-title-md text-light-on-surface">Fleet Utilization: 88%</h2>
          <p className="text-body-md text-light-on-surface-variant">
            Smart batching reduced deadhead tractor transit distance by 23% across 14 villages this
            week.
          </p>
        </article>

        <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col gap-2">
          <span className="w-10 h-10 rounded-lg bg-success-container text-on-success-container flex items-center justify-center">
            <span className="material-symbols-outlined icon-filled">shield</span>
          </span>
          <h2 className="font-title text-title-md text-light-on-surface">Standby Readiness</h2>
          <p className="text-body-md text-light-on-surface-variant">
            3 standby tractors are positioned within 7 km of high-demand clusters for instant
            schedule healing.
          </p>
        </article>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-light-on-surface">
          Regional Demand Forecast (Next 5 Days)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {[
            { day: 'Tue', weather: '28°C · Cloudy', demand: 'High', pct: 85 },
            { day: 'Wed', weather: '25°C · Light Rain', demand: 'Critical', pct: 95 },
            { day: 'Thu', weather: '23°C · Heavy Rain', demand: 'Paused', pct: 40 },
            { day: 'Fri', weather: '27°C · Clear', demand: 'Peak', pct: 92 },
            { day: 'Sat', weather: '29°C · Sunny', demand: 'High', pct: 78 },
          ].map((d) => (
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

