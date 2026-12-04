import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { PRIORITY_QUEUE } from '../data/mockData';
import { getLatestRequestXAI } from '../utils/session';

export const SmartPriorityQueuePage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'score' | 'weather' | 'area'>('score');

  const rows = useMemo(() => {
    const latest = getLatestRequestXAI();
    const combined = latest ? [latest, ...PRIORITY_QUEUE] : PRIORITY_QUEUE;
    const filtered = combined.filter((row) => {
      if (urgencyFilter !== 'All' && row.urgency !== urgencyFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${row.farmer} ${row.machinery} ${row.cropStage} ${row.village}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'area') return b.areaAcres - a.areaAcres;
      if (sortBy === 'weather') {
        const weight = { high: 3, moderate: 2, low: 1 };
        return weight[b.weatherSeverity] - weight[a.weatherSeverity];
      }
      return b.score - a.score;
    });
  }, [search, urgencyFilter, sortBy]);

  return (
    <DashboardLayout
      title="Smart Dynamic Priority Queue"
      headerRight={
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden md:inline-block px-3 py-1.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">
            Live Queue Active
          </span>
          <Link
            to="/explainable-ai"
            className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] sm:text-label-md hover:bg-light-primary-container whitespace-nowrap"
          >
            Explain Top Score
          </Link>
        </div>
      }
    >
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Queued Requests</div>
          <div className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
            18
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Critical Urgency</div>
          <div className="font-headline text-headline-md text-light-error tabular-nums mt-1">
            04
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Weather-Impacted</div>
          <div className="font-headline text-headline-md text-warning tabular-nums mt-1">07</div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Top Priority Score</div>
          <div className="font-headline text-headline-md text-light-primary tabular-nums mt-1">
            92 / 100
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <span
            className="material-symbols-outlined text-[18px] text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search farmer, crop, or machinery..."
            className="w-full pl-10 pr-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 text-body-md"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          <select
            aria-label="Filter urgency"
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
            className="flex-1 sm:flex-none rounded-full bg-light-surface-container-low border border-light-outline-variant px-3.5 sm:px-4 py-2 text-label-md font-label"
          >
            <option value="All">All Urgency Levels</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select
            aria-label="Sort queue"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'score' | 'weather' | 'area')}
            className="flex-1 sm:flex-none rounded-full bg-light-surface-container-low border border-light-outline-variant px-3.5 sm:px-4 py-2 text-label-md font-label"
          >
            <option value="score">Sort: Priority Score (High-Low)</option>
            <option value="weather">Sort: Weather Risk</option>
            <option value="area">Sort: Farm Area</option>
          </select>
        </div>
      </section>

      <section className="rounded-xl bg-success-container/50 border border-success/30 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-[22px] text-light-primary">
            auto_awesome
          </span>
          <p className="text-body-md text-light-on-surface">
            <strong className="font-label">AI Recommendation:</strong> Dispatch Combine Harvester
            X9 to Ramesh Gowda (#1) immediately before 48h rainfall window, then route to Maddur
            hub.
          </p>
        </div>
        <Link
          to="/master-schedule"
          className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm"
        >
          Apply AI Dispatch
        </Link>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant/60 bg-light-surface-container-low text-label-md font-label text-light-on-surface-variant">
              <th className="py-3.5 px-4">Rank</th>
              <th className="py-3.5 px-4">Farmer</th>
              <th className="py-3.5 px-4">Requested Machinery</th>
              <th className="py-3.5 px-4">Crop &amp; Stage</th>
              <th className="py-3.5 px-4">Area</th>
              <th className="py-3.5 px-4">Weather Risk</th>
              <th className="py-3.5 px-4">Urgency</th>
              <th className="py-3.5 px-4">Priority Score</th>
              <th className="py-3.5 px-4">Score Reason &amp; AI Recommendation</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/40 text-body-md">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-light-surface-container-low/50">
                <td
                  className={`py-3.5 px-4 font-title text-title-md tabular-nums ${
                    row.rank === 1 ? 'text-light-primary' : 'text-light-on-surface'
                  }`}
                >
                  #{row.rank}
                </td>
                <td className="py-3.5 px-4 font-label text-label-lg text-light-on-surface">
                  {row.farmer}
                </td>
                <td className="py-3.5 px-4">{row.machinery}</td>
                <td className="py-3.5 px-4">{row.cropStage}</td>
                <td className="py-3.5 px-4 tabular-nums">{row.areaAcres} ac</td>
                <td
                  className={`py-3.5 px-4 font-label text-label-md ${
                    row.weatherSeverity === 'high'
                      ? row.rank === 1
                        ? 'text-light-error'
                        : 'text-warning'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  {row.weatherRisk}
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                      row.urgency === 'Critical'
                        ? 'bg-light-error-container text-light-on-error-container'
                        : row.urgency === 'High'
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-light-surface-container text-light-on-surface'
                    }`}
                  >
                    {row.urgency}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <Link
                    to={`/explainable-ai?id=${row.id}`}
                    className="font-headline text-title-md text-light-primary underline tabular-nums"
                  >
                    {row.score}/100
                  </Link>
                </td>
                <td className="py-3.5 px-4 text-label-sm text-light-on-surface-variant max-w-xs">
                  {row.reasonShort}
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                      row.status === 'Dispatching'
                        ? 'bg-success-container text-on-success-container'
                        : row.status === 'Queued'
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-light-surface-container text-light-on-surface'
                    }`}
                  >
                    {row.status}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2">
                    <Link
                      to="/farmer-dashboard"
                      className="px-3 py-1 rounded-full border border-light-outline-variant text-label-sm font-label hover:bg-light-surface-container-low"
                    >
                      Farmer
                    </Link>
                    <Link
                      to={`/explainable-ai?id=${row.id}`}
                      className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary text-label-sm font-label hover:bg-light-primary-container"
                    >
                      Explain AI
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </DashboardLayout>
  );
};

