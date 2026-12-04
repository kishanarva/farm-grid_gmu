import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { MASTER_SCHEDULE_LANES } from '../data/mockData';

const DATES = ['Mon, Jun 16, 2026', 'Tue, Jun 17, 2026', 'Wed, Jun 18, 2026', 'Thu, Jun 19, 2026'];

export const MasterSchedulePage: React.FC = () => {
  const [viewMode, setViewMode] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  const [dateIdx, setDateIdx] = useState(1);
  const [filterText, setFilterText] = useState('');

  const lanes = useMemo(() => {
    if (!filterText.trim()) return MASTER_SCHEDULE_LANES;
    const q = filterText.toLowerCase();
    return MASTER_SCHEDULE_LANES.filter(
      (lane) =>
        lane.equipmentName.toLowerCase().includes(q) ||
        lane.bookings.some((b) => b.label.toLowerCase().includes(q))
    );
  }, [filterText]);

  const categories: Array<'Tractors' | 'Harvesters' | 'Rotavators'> = [
    'Tractors',
    'Harvesters',
    'Rotavators',
  ];

  const badgeClass = (variant: 'primary' | 'success' | 'accent' | 'conflict') => {
    switch (variant) {
      case 'primary':
        return 'bg-light-primary text-light-on-primary';
      case 'conflict':
        return 'bg-light-error text-light-on-error';
      case 'success':
        return 'bg-success-container text-on-success-container';
      case 'accent':
        return 'bg-accent-container text-on-accent-container';
    }
  };

  return (
    <DashboardLayout
      title="Interactive Master Schedule"
      headerRight={
        <div className="flex items-center gap-1 sm:gap-2 p-1 rounded-full bg-light-surface-container-low">
          {(['Daily', 'Weekly', 'Monthly'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setViewMode(m)}
              className={`px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full font-label text-[11px] sm:text-label-md transition-colors ${
                viewMode === m
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      }
    >
      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDateIdx((i) => Math.max(0, i - 1))}
            aria-label="Previous day"
            className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[18px]">chevron_left</span>
          </button>
          <span className="font-title text-title-md tabular-nums">
            {viewMode === 'Daily' ? DATES[dateIdx] : `${viewMode} View · Jun 2026`}
          </span>
          <button
            type="button"
            onClick={() => setDateIdx((i) => Math.min(DATES.length - 1, i + 1))}
            aria-label="Next day"
            className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter by farmer or equipment..."
            className="w-full sm:w-auto rounded-full bg-light-surface-container-low border border-light-outline-variant/60 px-4 py-2 text-body-md"
          />
          <Link
            to="/conflict-detection"
            className="px-3 py-1.5 rounded-full bg-light-error-container text-light-on-error-container text-label-sm font-label hover:opacity-90"
          >
            1 Conflict Warning →
          </Link>
        </div>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 overflow-x-auto">
        <div className="min-w-[820px]">
          <div className="grid grid-cols-12 border-b border-light-outline-variant/60 bg-light-surface-container-low text-label-sm font-label text-light-on-surface-variant">
            <div className="col-span-3 p-3.5 border-r border-light-outline-variant/40">
              Equipment Lane
            </div>
            <div className="col-span-9 grid grid-cols-6 text-center tabular-nums">
              <div className="p-3.5 border-r border-light-outline-variant/30">06:00</div>
              <div className="p-3.5 border-r border-light-outline-variant/30">08:00</div>
              <div className="p-3.5 border-r border-light-outline-variant/30 text-light-primary font-bold">
                10:00 (Now)
              </div>
              <div className="p-3.5 border-r border-light-outline-variant/30">12:00</div>
              <div className="p-3.5 border-r border-light-outline-variant/30">14:00</div>
              <div className="p-3.5">16:00</div>
            </div>
          </div>

          {categories.map((cat) => {
            const catLanes = lanes.filter((l) => l.category === cat);
            if (catLanes.length === 0) return null;
            return (
              <React.Fragment key={cat}>
                <div className="px-3.5 py-2 bg-light-surface-container text-label-sm font-label text-light-primary">
                  {cat}
                </div>
                {catLanes.map((lane) => (
                  <div
                    key={lane.id}
                    className="grid grid-cols-12 border-b border-light-outline-variant/40 items-center"
                  >
                    <div className="col-span-3 p-3.5 border-r border-light-outline-variant/40">
                      <Link
                        to={`/equipment/${lane.equipmentId}`}
                        className="font-label text-label-md hover:underline"
                      >
                        {lane.equipmentName}
                      </Link>
                      <div className="text-label-sm text-success">{lane.equipmentStatus}</div>
                    </div>
                    <div className="col-span-9 p-2 grid grid-cols-6 gap-1">
                      {lane.bookings.map((b) => (
                        <div
                          key={b.id}
                          style={{
                            gridColumn: `${b.startCol} / span ${b.spanCols}`,
                          }}
                          className={`rounded-lg p-2 text-label-sm font-label ${badgeClass(
                            b.variant
                          )}`}
                        >
                          {b.label}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </React.Fragment>
            );
          })}
        </div>
      </section>
    </DashboardLayout>
  );
};

