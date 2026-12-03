import React, { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { INITIAL_CONFLICTS, ConflictItem } from '../data/mockData';

export const ConflictDetectionPage: React.FC = () => {
  const [conflicts, setConflicts] = useState<ConflictItem[]>(INITIAL_CONFLICTS);

  const resolveConflict = (id: string) => {
    setConflicts((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'Resolved' } : c)));
  };

  const unresolvedCount = conflicts.filter((c) => c.status === 'Unresolved').length;

  return (
    <DashboardLayout
      title="Conflict Detection & Auto-Resolution"
      headerRight={
        <span
          className={`px-3.5 py-1.5 rounded-full font-label text-label-md ${
            unresolvedCount === 0
              ? 'bg-success-container text-on-success-container'
              : 'bg-light-error-container text-light-on-error-container'
          }`}
        >
          {unresolvedCount === 0 ? 'All Conflicts Resolved' : `${unresolvedCount} Active Conflicts`}
        </span>
      }
    >
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Detected Overlaps</div>
          <div className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
            {conflicts.length}
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Unresolved</div>
          <div className="font-headline text-headline-md text-light-error tabular-nums mt-1">
            {unresolvedCount}
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Auto-Resolved Today</div>
          <div className="font-headline text-headline-md text-light-primary tabular-nums mt-1">
            {5 + (conflicts.length - unresolvedCount)}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        {conflicts.map((c) => (
          <article
            key={c.id}
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                      c.status === 'Resolved'
                        ? 'bg-success-container text-on-success-container'
                        : c.severity === 'High'
                        ? 'bg-light-error-container text-light-on-error-container'
                        : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {c.status === 'Resolved' ? 'Resolved' : `${c.severity} Severity`}
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {c.timeWindow}
                  </span>
                </div>
                <h2 className="font-title text-title-lg text-light-on-surface mt-1">
                  {c.equipment}
                </h2>
              </div>

              {c.status === 'Unresolved' && (
                <button
                  type="button"
                  onClick={() => resolveConflict(c.id)}
                  className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                >
                  Apply AI Resolution
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-body-md">
              <div className="p-3 rounded-lg bg-light-surface-container-low">
                <span className="text-label-sm text-light-on-surface-variant block">
                  Primary Booking
                </span>
                <span className="font-label text-label-lg text-light-on-surface">{c.farmerA}</span>
              </div>
              <div className="p-3 rounded-lg bg-light-surface-container-low">
                <span className="text-label-sm text-light-on-surface-variant block">
                  Conflicting Request
                </span>
                <span className="font-label text-label-lg text-light-on-surface">{c.farmerB}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-success-container/30 border border-success/20 flex items-center gap-2.5 text-body-md">
              <span className="material-symbols-outlined text-[20px] text-light-primary">
                auto_awesome
              </span>
              <span>
                <strong>AI Recommendation:</strong> {c.recommendedAction}
              </span>
            </div>
          </article>
        ))}
      </section>
    </DashboardLayout>
  );
};

