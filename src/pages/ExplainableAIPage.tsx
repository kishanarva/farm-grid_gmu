import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { PRIORITY_QUEUE } from '../data/mockData';

export const ExplainableAIPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeId = searchParams.get('id') || 'pq-1';
  const item = PRIORITY_QUEUE.find((p) => p.id === activeId) || PRIORITY_QUEUE[0];

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (item.score / 100) * circumference;

  return (
    <DashboardLayout
      title="Explainable AI (XAI) — Priority Breakdown"
      backTo={{ label: 'Back to Priority Queue', to: '/priority-queue' }}
      headerRight={
        <select
          aria-label="Select queued request"
          value={item.id}
          onChange={(e) => setSearchParams({ id: e.target.value })}
          className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-1.5 font-label text-label-md"
        >
          {PRIORITY_QUEUE.map((q) => (
            <option key={q.id} value={q.id}>
              Rank #{q.rank} · {q.farmer} ({q.score})
            </option>
          ))}
        </select>
      }
    >
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <article className="lg:col-span-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col items-center justify-center text-center gap-4">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle cx="60" cy="60" r={radius} fill="none" stroke="#E0E4DD" strokeWidth="10" />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#1D6C3B"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-display-md text-light-primary tabular-nums">
                {item.score}
                <span className="text-title-lg text-light-on-surface-variant">/100</span>
              </span>
              <span className="font-label text-label-md text-light-on-surface-variant">
                Priority Score
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-md tabular-nums">
              Rank #{item.rank} of 18
            </span>
            <span
              className={`px-3 py-1 rounded-full font-label text-label-md ${
                item.urgency === 'Critical'
                  ? 'bg-light-error-container text-light-on-error-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {item.urgency}
            </span>
          </div>
        </article>

        <article className="lg:col-span-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-success-container text-on-success-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">
              AI-Generated Ranking Explanation
            </h2>
          </div>
          <p className="text-body-lg text-light-on-surface bg-light-surface-container-low p-4 rounded-xl border border-light-outline-variant/40 text-pretty">
            “{item.aiSummary}”
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 rounded-lg bg-light-surface-container-low">
              <div className="text-label-sm text-light-on-surface-variant">Farmer</div>
              <div className="font-title text-title-md text-light-on-surface mt-0.5">
                {item.farmer}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low">
              <div className="text-label-sm text-light-on-surface-variant">Machinery</div>
              <div className="font-title text-title-md text-light-on-surface mt-0.5 truncate">
                {item.machinery}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low">
              <div className="text-label-sm text-light-on-surface-variant">Crop Stage</div>
              <div className="font-title text-title-md text-light-on-surface mt-0.5">
                {item.cropStage}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low">
              <div className="text-label-sm text-light-on-surface-variant">Plot Area</div>
              <div className="font-title text-title-md text-light-on-surface tabular-nums mt-0.5">
                {item.areaAcres} Acres
              </div>
            </div>
          </div>
        </article>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-5">
        <h2 className="font-title text-title-lg text-light-on-surface">
          Weighted Factor Contributions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface">
                Weather Risk Contribution
              </span>
              <span className="font-label text-label-lg text-light-primary tabular-nums">
                +{item.factors.weather.pct}% ({item.factors.weather.pts} pts)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
              <div
                className="h-full rounded-full bg-light-error transition-all duration-300"
                style={{ width: `${Math.min(100, item.factors.weather.pct * 2.5)}%` }}
              />
            </div>
            <span className="text-body-md text-light-on-surface-variant">
              {item.factors.weather.note}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface">
                Crop Vulnerability Contribution
              </span>
              <span className="font-label text-label-lg text-light-primary tabular-nums">
                +{item.factors.crop.pct}% ({item.factors.crop.pts} pts)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
              <div
                className="h-full rounded-full bg-light-primary transition-all duration-300"
                style={{ width: `${Math.min(100, item.factors.crop.pct * 2.5)}%` }}
              />
            </div>
            <span className="text-body-md text-light-on-surface-variant">
              {item.factors.crop.note}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface">
                Plot Area Contribution
              </span>
              <span className="font-label text-label-lg text-light-primary tabular-nums">
                +{item.factors.area.pct}% ({item.factors.area.pts} pts)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
              <div
                className="h-full rounded-full bg-success transition-all duration-300"
                style={{ width: `${Math.min(100, item.factors.area.pct * 2.8)}%` }}
              />
            </div>
            <span className="text-body-md text-light-on-surface-variant">
              {item.factors.area.note}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface">
                Farmer Urgency &amp; Wait Time
              </span>
              <span className="font-label text-label-lg text-light-primary tabular-nums">
                +{item.factors.wait.pct}% ({item.factors.wait.pts} pts)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${Math.min(100, item.factors.wait.pct * 2.8)}%` }}
              />
            </div>
            <span className="text-body-md text-light-on-surface-variant">
              {item.factors.wait.note}
            </span>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-3">
          <h3 className="font-title text-title-md text-light-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">trending_up</span>
            <span>Factors Increasing Priority</span>
          </h3>
          <ul className="flex flex-col gap-2 text-body-md text-light-on-surface">
            {item.increasingFactors.map((f) => (
              <li
                key={f.label}
                className="flex items-center justify-between p-2.5 rounded-lg bg-success-container/40"
              >
                <span>{f.label}</span>
                <span className="font-label text-label-md text-light-primary tabular-nums">
                  {f.pts}
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-3">
          <h3 className="font-title text-title-md text-light-on-surface-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">trending_down</span>
            <span>Factors Decreasing Priority</span>
          </h3>
          <ul className="flex flex-col gap-2 text-body-md text-light-on-surface">
            {item.decreasingFactors.map((f) => (
              <li
                key={f.label}
                className="flex items-center justify-between p-2.5 rounded-lg bg-light-surface-container-low"
              >
                <span>{f.label}</span>
                <span className="font-label text-label-md text-light-error tabular-nums">
                  {f.pts}
                </span>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </DashboardLayout>
  );
};

