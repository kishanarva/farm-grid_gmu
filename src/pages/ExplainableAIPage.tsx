import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { PRIORITY_QUEUE } from '../data/mockData';
import { getLatestRequestXAI } from '../utils/session';

export const ExplainableAIPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const latestRequest = getLatestRequestXAI();
  const allItems = latestRequest ? [latestRequest, ...PRIORITY_QUEUE] : PRIORITY_QUEUE;

  const activeId = searchParams.get('id') || allItems[0].id;
  const item = allItems.find((p) => p.id === activeId) || allItems[0];

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (item.score / 100) * circumference;

  const isFromRequestResource = item.id === 'latest-request';

  return (
    <DashboardLayout
      title="Explainable AI (XAI) — Your Ranking Explained Simply"
      backTo={{ label: 'Back to Priority Queue', to: '/priority-queue' }}
      headerRight={
        <select
          aria-label="Select queued request"
          value={item.id}
          onChange={(e) => setSearchParams({ id: e.target.value })}
          className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-3 py-1.5 font-label text-label-md"
        >
          {allItems.map((q) => (
            <option key={q.id} value={q.id}>
              {q.id === 'latest-request' ? 'Your Request · ' : `Rank #${q.rank} · `}
              {q.farmer} ({q.score})
            </option>
          ))}
        </select>
      }
    >
      {!latestRequest && (
        <div className="rounded-xl bg-accent-container/60 border border-accent/40 p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-body-md text-on-accent-container">
            Submit a request in <strong>Request Resource</strong> to see your own farm&apos;s live
            ranking explanation here.
          </p>
          <Link
            to="/request-resource"
            className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm"
          >
            Go to Request Resource →
          </Link>
        </div>
      )}

      {/* Top Score Gauge & Simple-Words Summary */}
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
                Your Priority Score
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-md tabular-nums">
              Rank #{item.rank}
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
            {isFromRequestResource && (
              <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                From Your Request Resource
              </span>
            )}
          </div>
        </article>

        <article className="lg:col-span-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-success-container text-on-success-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">
              Why You Got This Rank (In Simple Words)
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
              <div className="text-label-sm text-light-on-surface-variant">Chosen Equipment</div>
              <div className="font-title text-title-md text-light-on-surface mt-0.5 truncate">
                {item.machinery}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low">
              <div className="text-label-sm text-light-on-surface-variant">Crop &amp; Stage</div>
              <div className="font-title text-title-md text-light-on-surface mt-0.5">
                {item.cropStage}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-light-surface-container-low">
              <div className="text-label-sm text-light-on-surface-variant">Location</div>
              <div className="font-title text-title-md text-light-on-surface mt-0.5 truncate">
                {item.village}
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* Simple Breakdown Bars */}
      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-5">
        <h2 className="font-title text-title-lg text-light-on-surface">
          How Your Score Was Calculated (Step by Step)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface">
                1. Weather &amp; Rain Check
              </span>
              <span className="font-label text-label-lg text-light-primary tabular-nums">
                +{item.factors.weather.pts} points
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
              <div
                className="h-full rounded-full bg-light-error transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(8, item.factors.weather.pts * 3))}%` }}
              />
            </div>
            <span className="text-body-md text-light-on-surface-variant">
              {item.factors.weather.note}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface">
                2. Your Crop &amp; Growth Stage
              </span>
              <span className="font-label text-label-lg text-light-primary tabular-nums">
                +{item.factors.crop.pts} points
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
              <div
                className="h-full rounded-full bg-light-primary transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(12, item.factors.crop.pts * 3))}%` }}
              />
            </div>
            <span className="text-body-md text-light-on-surface-variant">
              {item.factors.crop.note}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface">
                3. Base Request &amp; Crop Condition
              </span>
              <span className="font-label text-label-lg text-light-primary tabular-nums">
                +{item.factors.area.pts} points
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
              <div
                className="h-full rounded-full bg-success transition-all duration-300"
                style={{ width: `${Math.min(100, item.factors.area.pts * 1.8)}%` }}
              />
            </div>
            <span className="text-body-md text-light-on-surface-variant">
              {item.factors.area.note}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface">
                4. Urgency &amp; Timing
              </span>
              <span className="font-label text-label-lg text-light-primary tabular-nums">
                +{item.factors.wait.pts} points
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(10, item.factors.wait.pts * 3.5))}%` }}
              />
            </div>
            <span className="text-body-md text-light-on-surface-variant">
              {item.factors.wait.note}
            </span>
          </div>
        </div>
      </section>

      {/* What Helped vs What Held Back */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-3">
          <h3 className="font-title text-title-md text-light-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">trending_up</span>
            <span>What Helped Your Rank Go Up</span>
          </h3>
          <ul className="flex flex-col gap-2 text-body-md text-light-on-surface">
            {item.increasingFactors.map((f) => (
              <li
                key={f.label}
                className="flex items-center justify-between p-3 rounded-lg bg-success-container/40"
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
            <span>What Held Your Rank Back</span>
          </h3>
          <ul className="flex flex-col gap-2 text-body-md text-light-on-surface">
            {item.decreasingFactors.length === 0 ? (
              <li className="p-3 rounded-lg bg-light-surface-container-low text-light-on-surface-variant">
                Nothing held your score back — you are at top priority!
              </li>
            ) : (
              item.decreasingFactors.map((f) => (
                <li
                  key={f.label}
                  className="flex items-center justify-between p-3 rounded-lg bg-light-surface-container-low"
                >
                  <span>{f.label}</span>
                  <span className="font-label text-label-md text-light-error tabular-nums">
                    {f.pts}
                  </span>
                </li>
              ))
            )}
          </ul>
        </article>
      </section>
    </DashboardLayout>
  );
};
