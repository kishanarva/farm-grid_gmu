import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { getBookingsForFarmer, getLoggedInFarmer } from '../utils/session';

export const BookingsPage: React.FC = () => {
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
      title="Booking"
      headerRight={
        <Link
          to="/request-resource"
          className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] sm:text-label-md hover:bg-light-primary-container whitespace-nowrap"
        >
          + New Booking Request
        </Link>
      }
    >
      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              Bookings for {farmerName}
            </h2>
            <p className="text-body-md text-light-on-surface-variant">
              Manage your active, pending, and completed machinery reservations.
            </p>
          </div>
          <Link
            to="/booking-status"
            className="text-label-md font-label text-light-primary hover:underline"
          >
            Track Live Status →
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="p-8 rounded-xl bg-light-surface-container-low text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[36px] text-light-outline">
              event_busy
            </span>
            <p className="text-body-md text-light-on-surface-variant">
              No bookings found for {farmerName}.
            </p>
            <Link
              to="/request-resource"
              className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Request Resource
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant/60 bg-light-surface-container-low text-label-md font-label text-light-on-surface-variant">
                  <th className="py-3 px-4">Booking ID</th>
                  <th className="py-3 px-4">Equipment</th>
                  <th className="py-3 px-4">Farmer</th>
                  <th className="py-3 px-4">Scheduled Slot</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40 text-body-md">
                {bookings.map((bk) => (
                  <tr key={bk.id} className="hover:bg-light-surface-container-low/50">
                    <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface-variant">
                      {bk.id.toUpperCase()}
                    </td>
                    <td className="py-3.5 px-4 font-label text-label-lg text-light-on-surface">
                      {bk.equipmentName}
                    </td>
                    <td className="py-3.5 px-4">{bk.farmerName}</td>
                    <td className="py-3.5 px-4 tabular-nums">{bk.dateLabel}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-3 py-1 rounded-full font-label text-label-sm ${bk.status === 'Pending'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-success-container text-on-success-container'
                          }`}
                      >
                        {bk.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <Link
                        to="/booking-status"
                        className="px-3.5 py-1.5 rounded-full border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
                      >
                        View Status
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </DashboardLayout>
  );
};

