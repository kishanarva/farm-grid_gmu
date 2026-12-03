import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { ProfileEditModal } from '../components/ProfileEditModal';
import { PRIORITY_QUEUE } from '../data/mockData';
import {
  getAllBookings,
  getLatestRequestXAI,
  getRoleProfile,
  getSharedEquipment,
  getSyncedWeather,
  RoleProfile,
} from '../utils/session';

export const AdminDashboardPage: React.FC = () => {
  const [equipment] = useState(() => getSharedEquipment());
  const [bookings] = useState(() => getAllBookings());
  const [latestRequest] = useState(() => getLatestRequestXAI());
  const [weather] = useState(() => getSyncedWeather());
  const [adminProfile, setAdminProfile] = useState<RoleProfile>(() => getRoleProfile('admin'));
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  const queueItems = latestRequest ? [latestRequest, ...PRIORITY_QUEUE] : PRIORITY_QUEUE;
  const availableCount = equipment.filter((e) => e.status === 'Available').length;
  const maintenanceCount = equipment.filter((e) => e.status === 'Maintenance').length;

  return (
    <DashboardLayout
      title="Regional Administrator Control Center"
      headerRight={
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-block px-3 py-1.5 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[12px] font-semibold">
            {weather.cityLabel} · {weather.tempC}°C
          </span>
          <button
            type="button"
            onClick={() => setEditProfileOpen(true)}
            className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#F7F9F4] border border-[#E5EAE5] hover:border-[#16834B] transition-colors"
          >
            <span className="w-7 h-7 rounded-full bg-[#E9F5EA] text-[#075C35] font-bold text-[11px] flex items-center justify-center overflow-hidden">
              {adminProfile.avatar ? (
                <img
                  src={adminProfile.avatar}
                  alt={adminProfile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                adminProfile.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
              )}
            </span>
            <span className="font-label text-[12px] font-semibold text-[#17251C]">
              {adminProfile.name}
            </span>
            <span className="material-symbols-outlined text-[14px] text-[#718078]">edit</span>
          </button>
          <Link
            to="/priority-queue"
            className="px-4 py-2 rounded-full bg-[#075C35] text-white font-label text-[13px] font-semibold hover:bg-[#16834B]"
          >
            View Priority Queue
          </Link>
        </div>
      }
    >
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-5">
          <div className="text-[12px] font-semibold text-[#718078]">Total Machines</div>
          <div className="font-headline text-[26px] font-bold text-[#075C35] tabular-nums mt-1">
            {equipment.length}
          </div>
          <div className="text-[12px] text-[#718078]">
            {availableCount} available · {maintenanceCount} maintenance
          </div>
        </div>
        <div className="glass-card p-5">
          <div className="text-[12px] font-semibold text-[#718078]">Active Queue Requests</div>
          <div className="font-headline text-[26px] font-bold text-[#17251C] tabular-nums mt-1">
            {queueItems.length}
          </div>
          <div className="text-[12px] text-[#718078]">
            {latestRequest ? `Latest: ${latestRequest.farmer}` : 'Live priority queue'}
          </div>
        </div>
        <div className="glass-card p-5">
          <div className="text-[12px] font-semibold text-[#718078]">Farmer Bookings</div>
          <div className="font-headline text-[26px] font-bold text-[#075C35] tabular-nums mt-1">
            {bookings.length}
          </div>
          <div className="text-[12px] text-[#718078]">Synced from Farmer Portal</div>
        </div>
        <div className="glass-card p-5">
          <div className="text-[12px] font-semibold text-[#718078]">Regional Weather</div>
          <div className="font-headline text-[22px] font-bold text-[#17251C] mt-1">
            {weather.tempC}°C · {weather.status}
          </div>
          <div className="text-[12px] text-[#718078] truncate">{weather.cityLabel}</div>
        </div>
      </section>

      {/* Shared Farmer Requests & Priority Queue */}
      <section className="glass-card overflow-x-auto">
        <div className="p-5 border-b border-[#E5EAE5] flex items-center justify-between">
          <div>
            <h2 className="font-title text-[17px] font-bold text-[#17251C]">
              Live Farmer Resource Requests &amp; Priority Queue
            </h2>
            <p className="text-[13px] text-[#718078]">
              Shared directly from Farmer Request Resource &amp; Browse Equipment bookings.
            </p>
          </div>
          <Link
            to="/explainable-ai"
            className="text-[13px] font-semibold text-[#075C35] hover:underline"
          >
            Explain Rankings →
          </Link>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
              <th className="py-3 px-4">Rank</th>
              <th className="py-3 px-4">Farmer</th>
              <th className="py-3 px-4">Location</th>
              <th className="py-3 px-4">Requested Machine</th>
              <th className="py-3 px-4">Crop &amp; Stage</th>
              <th className="py-3 px-4">Score</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
            {queueItems.slice(0, 5).map((q) => (
              <tr key={q.id}>
                <td className="py-3.5 px-4 font-bold text-[#075C35] tabular-nums">#{q.rank}</td>
                <td className="py-3.5 px-4 font-semibold">{q.farmer}</td>
                <td className="py-3.5 px-4">{q.village}</td>
                <td className="py-3.5 px-4">{q.machinery}</td>
                <td className="py-3.5 px-4">{q.cropStage}</td>
                <td className="py-3.5 px-4 font-bold text-[#075C35] tabular-nums">
                  {q.score}/100
                </td>
                <td className="py-3.5 px-4">
                  <span className="px-3 py-1 rounded-full bg-[#E9F5EA] text-[#075C35] text-[12px] font-semibold">
                    {q.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Shared Farmer Bookings & Owner Fleet Status */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <article className="glass-card p-5 flex flex-col gap-3">
          <h3 className="font-title text-[16px] font-bold text-[#17251C]">
            Recent Farmer Bookings ({bookings.length})
          </h3>
          <div className="flex flex-col gap-2.5">
            {bookings.slice(0, 4).map((b) => (
              <div
                key={b.id}
                className="p-3 rounded-xl bg-[#F7F9F4] flex items-center justify-between gap-2 text-[13px]"
              >
                <div>
                  <div className="font-semibold text-[#17251C]">
                    {b.farmerName} — {b.equipmentName}
                  </div>
                  <div className="text-[#718078] tabular-nums">{b.dateLabel}</div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E9F5EA] text-[#075C35] font-semibold text-[11px]">
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="glass-card p-5 flex flex-col gap-3">
          <h3 className="font-title text-[16px] font-bold text-[#17251C]">
            Owner Fleet Status ({equipment.length} Vehicles)
          </h3>
          <div className="flex flex-col gap-2.5">
            {equipment.slice(0, 4).map((eq) => (
              <div
                key={eq.id}
                className="p-3 rounded-xl bg-[#F7F9F4] flex items-center justify-between gap-2 text-[13px]"
              >
                <div>
                  <div className="font-semibold text-[#17251C]">{eq.name}</div>
                  <div className="text-[#718078]">
                    Owner: {eq.owner} · {eq.ownerVillage}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-semibold text-[11px] ${
                    eq.status === 'Maintenance'
                      ? 'bg-[#FEF2F2] text-[#B91C1C]'
                      : 'bg-[#E9F5EA] text-[#075C35]'
                  }`}
                >
                  {eq.status}
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {editProfileOpen && (
        <ProfileEditModal
          role="admin"
          onClose={() => setEditProfileOpen(false)}
          onSaved={(updated) => setAdminProfile(updated)}
        />
      )}
    </DashboardLayout>
  );
};
