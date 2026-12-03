import React from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';

export const AdminDashboardPage: React.FC = () => {
  return (
    <DashboardLayout
      title="Regional Administrator Control Center"
      headerRight={
        <Link
          to="/conflict-detection"
          className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
        >
          Resolve Conflicts
        </Link>
      }
    >
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Active Farmers</div>
          <div className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
            10,420
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Verified Machines</div>
          <div className="font-headline text-headline-md text-light-primary tabular-nums mt-1">
            184
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Auto-Healed Today</div>
          <div className="font-headline text-headline-md text-success tabular-nums mt-1">03</div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Open Conflicts</div>
          <div className="font-headline text-headline-md text-light-error tabular-nums mt-1">
            02
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/priority-queue"
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 hover:border-light-primary transition-colors flex flex-col gap-2"
        >
          <span className="material-symbols-outlined text-light-primary text-[28px]">
            format_list_numbered
          </span>
          <h2 className="font-title text-title-lg text-light-on-surface">
            Dynamic Priority Queue
          </h2>
          <p className="text-body-md text-light-on-surface-variant">
            Monitor 18 live farmer requests ranked by weather risk and crop stage.
          </p>
        </Link>

        <Link
          to="/schedule-healing"
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 hover:border-light-primary transition-colors flex flex-col gap-2"
        >
          <span className="material-symbols-outlined text-light-primary text-[28px]">
            healing
          </span>
          <h2 className="font-title text-title-lg text-light-on-surface">
            Autonomous Schedule Healing
          </h2>
          <p className="text-body-md text-light-on-surface-variant">
            Simulate equipment breakdowns and verify 60-minute standby reallocation.
          </p>
        </Link>

        <Link
          to="/master-schedule"
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 hover:border-light-primary transition-colors flex flex-col gap-2"
        >
          <span className="material-symbols-outlined text-light-primary text-[28px]">
            view_timeline
          </span>
          <h2 className="font-title text-title-lg text-light-on-surface">Master Schedule</h2>
          <p className="text-body-md text-light-on-surface-variant">
            Inspect Gantt timelines across tractors, harvesters, and rotavators.
          </p>
        </Link>
      </section>
    </DashboardLayout>
  );
};

