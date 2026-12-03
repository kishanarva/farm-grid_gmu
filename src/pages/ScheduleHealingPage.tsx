import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EQUIPMENT_LIST } from '../data/mockData';

const STEPS = [
  'Breakdown Detected',
  'Booking Identified',
  'Standby Located',
  '60m Transit Buffer',
  'Farmer Notified',
  'Schedule Updated',
];

export const ScheduleHealingPage: React.FC = () => {
  const [selectedUnit, setSelectedUnit] = useState('Mahindra 575 DI (#TR-104)');
  const [completedSteps, setCompletedSteps] = useState(6);
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    if (!isSimulating) return;
    if (completedSteps >= 6) {
      setIsSimulating(false);
      return;
    }
    const timer = setTimeout(() => {
      setCompletedSteps((prev) => prev + 1);
    }, 450);
    return () => clearTimeout(timer);
  }, [isSimulating, completedSteps]);

  const handleSimulate = () => {
    setCompletedSteps(1);
    setIsSimulating(true);
  };

  return (
    <DashboardLayout
      title="Autonomous Schedule Healing"
      headerRight={
        <div className="flex items-center gap-3">
          <select
            aria-label="Select equipment to simulate breakdown"
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            className="hidden sm:block rounded-full bg-light-surface-container-low border border-light-outline-variant px-4 py-2 text-label-md font-label"
          >
            <option>Mahindra 575 DI (#TR-104)</option>
            <option>Combine Harvester X9 (#HV-02)</option>
            <option>Swaraj 744 FE (#TR-208)</option>
          </select>
          <button
            type="button"
            onClick={handleSimulate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-error text-light-on-error font-label text-label-md shadow-sm hover:opacity-95"
          >
            <span className="material-symbols-outlined text-[18px]">build_circle</span>
            <span>{isSimulating ? 'Healing...' : 'Simulate Breakdown'}</span>
          </button>
        </div>
      }
    >
      <section className="rounded-xl bg-light-error-container border border-light-error/40 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="w-12 h-12 rounded-full bg-light-error text-light-on-error flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[24px]">engineering</span>
          </span>
          <div>
            <h2 className="font-title text-title-lg text-light-on-error-container">
              Tractor Breakdown Detected: {selectedUnit}
            </h2>
            <p className="text-body-md text-light-on-error-container/90">
              Hydraulic fault reported at Plot B-4, Mandya · Affected Farmer: Ramesh Gowda (09:00 AM
              – 01:00 PM)
            </p>
          </div>
        </div>
        <span
          className={`px-3.5 py-1.5 rounded-full font-label text-label-md ${
            completedSteps === 6
              ? 'bg-success-container text-on-success-container'
              : 'bg-warning-container text-on-warning-container'
          }`}
        >
          {completedSteps === 6
            ? 'Auto-Healed · 60-min Transit Buffer Applied'
            : `Executing Step ${completedSteps} of 6...`}
        </span>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-light-on-surface">
          Autonomous Reallocation Workflow
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {STEPS.map((step, idx) => {
            const done = idx < completedSteps;
            return (
              <div
                key={step}
                className={`p-3 rounded-lg border flex flex-col gap-1 transition-colors ${
                  done
                    ? 'bg-success-container/50 border-success/30'
                    : 'bg-light-surface-container-low border-light-outline-variant/40 opacity-60'
                }`}
              >
                <span className="text-label-sm font-label text-light-primary">Step {idx + 1}</span>
                <span className="font-label text-label-md text-light-on-surface">{step}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-md text-light-error">
              Before Healing (Disrupted)
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container text-label-sm font-label">
              Halted
            </span>
          </div>
          <div className="p-4 rounded-lg bg-light-surface-container-low flex items-center gap-4">
            <img
              src={EQUIPMENT_LIST[0].image}
              alt="Broken Mahindra Tractor"
              className="w-20 h-16 rounded object-cover opacity-70"
            />
            <div>
              <div className="font-title text-title-md text-light-on-surface">{selectedUnit}</div>
              <div className="text-body-md text-light-on-surface-variant tabular-nums">
                09:00 AM – 01:00 PM · Fault at 09:42 AM
              </div>
            </div>
          </div>
        </article>

        <article
          className={`rounded-xl bg-light-surface-container-lowest p-6 flex flex-col gap-3 transition-all ${
            completedSteps === 6
              ? 'border-2 border-light-primary'
              : 'border border-light-outline-variant/60 opacity-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-md text-light-primary">
              After Healing (Standby Assigned)
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-label-sm font-label">
              60-min Buffer · 12 min ETA
            </span>
          </div>
          <div className="p-4 rounded-lg bg-success-container/40 flex items-center gap-4">
            <img
              src={EQUIPMENT_LIST[1].image}
              alt="Swaraj 744 FE Standby"
              className="w-20 h-16 rounded object-cover"
            />
            <div>
              <div className="font-title text-title-md text-light-on-surface">
                Swaraj 744 FE (#TR-208)
              </div>
              <div className="text-body-md text-light-on-surface-variant tabular-nums">
                10:42 AM – 02:42 PM · Includes 60m transit buffer
              </div>
            </div>
          </div>
        </article>
      </section>
    </DashboardLayout>
  );
};

