import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { getBookingsForFarmer, getLoggedInFarmer } from '../utils/session';

export const BookingStatusPage: React.FC = () => {
  const [farmerName, setFarmerName] = useState(() => getLoggedInFarmer());
  const [, setRefreshTick] = useState(0);
  const bookings = getBookingsForFarmer(farmerName);

  useEffect(() => {
    const handleSync = () => {
      setFarmerName(getLoggedInFarmer());
      setRefreshTick((n) => n + 1);
    };
    window.addEventListener('farmgrid:data-updated', handleSync);
    return () => window.removeEventListener('farmgrid:data-updated', handleSync);
  }, []);

  return (
    <DashboardLayout
      title="Booking Status"
      headerRight={
        <Link
          to="/priority-queue"
          className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] sm:text-label-md whitespace-nowrap"
        >
          View Priority Queue
        </Link>
      }
    >
      <section className="flex flex-col gap-4">
        {bookings.length === 0 ? (
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-8 text-center">
            <p className="text-body-md text-light-on-surface-variant">
              No active bookings to track for {farmerName}.
            </p>
          </div>
        ) : (
          bookings.map((bk) => {
            const stepCount = bk.status === 'Confirmed' ? 3 : bk.status === 'Completed' ? 4 : 2;
            const steps = ['Request Logged', 'AI Priority Ranked', 'Operator Assigned', 'Dispatched'];
            return (
              <article
                key={bk.id}
                className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-label-sm text-light-on-surface-variant">
                      {bk.farmerName} · {bk.dateLabel}
                    </div>
                    <h2 className="font-title text-title-lg text-light-on-surface">
                      {bk.equipmentName}
                    </h2>
                  </div>
                  <span
                    className={`px-3.5 py-1.5 rounded-full font-label text-label-md ${
                      bk.status === 'Pending'
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-success-container text-on-success-container'
                    }`}
                  >
                    {bk.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {steps.map((label, idx) => {
                    const done = idx < stepCount;
                    return (
                      <div
                        key={label}
                        className={`p-3 rounded-lg border flex items-center gap-2 ${
                          done
                            ? 'bg-success-container/40 border-success/40 text-light-on-surface'
                            : 'bg-light-surface-container-low border-light-outline-variant/40 text-light-on-surface-variant opacity-60'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px] text-light-primary">
                          {done ? 'check_circle' : 'radio_button_unchecked'}
                        </span>
                        <span className="font-label text-label-sm">{label}</span>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })
        )}
      </section>
    </DashboardLayout>
  );
};

