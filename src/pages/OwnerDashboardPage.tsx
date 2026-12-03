import React, { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { EQUIPMENT_LIST } from '../data/mockData';

export const OwnerDashboardPage: React.FC = () => {
  const [fleet, setFleet] = useState(EQUIPMENT_LIST.slice(0, 5));

  const toggleStatus = (id: string) => {
    setFleet((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'Available' ? 'Maintenance' : 'Available',
            }
          : item
      )
    );
  };

  return (
    <DashboardLayout
      title="Equipment Owner Dashboard"
      headerRight={
        <span className="px-3.5 py-1.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">
          ₹48,500 Earned This Month
        </span>
      }
    >
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Fleet Units</div>
          <div className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
            {fleet.length}
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Utilization Rate</div>
          <div className="font-headline text-headline-md text-light-primary tabular-nums mt-1">
            86%
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Active Hours</div>
          <div className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
            64 hrs
          </div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4">
          <div className="text-label-sm text-light-on-surface-variant">Avg Rating</div>
          <div className="font-headline text-headline-md text-accent tabular-nums mt-1">4.8 ★</div>
        </div>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 overflow-x-auto">
        <div className="p-5 border-b border-light-outline-variant/40 flex items-center justify-between">
          <h2 className="font-title text-title-lg text-light-on-surface">My Registered Fleet</h2>
          <span className="text-body-md text-light-on-surface-variant">
            Toggle availability for instant standby dispatch
          </span>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant/60 bg-light-surface-container-low text-label-md font-label text-light-on-surface-variant">
              <th className="py-3 px-4">Machinery</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Rate</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/40 text-body-md">
            {fleet.map((item) => (
              <tr key={item.id}>
                <td className="py-3 px-4 font-label text-label-lg">{item.name}</td>
                <td className="py-3 px-4">{item.categoryLabel}</td>
                <td className="py-3 px-4 tabular-nums">₹{item.pricePerHour}/hr</td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                      item.status === 'Available'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => toggleStatus(item.id)}
                    className="px-3.5 py-1.5 rounded-full border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low"
                  >
                    {item.status === 'Available' ? 'Set Maintenance' : 'Mark Available'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </DashboardLayout>
  );
};

