import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { EQUIPMENT_LIST, FARMER_AVATAR_IMAGE, PADDY_BANNER_IMAGE } from '../data/mockData';

const FARMER_PROFILES = {
  ramesh: {
    id: 'FG-F1042',
    contact: '+91 98450 11223',
    location: 'Mandya East, Karnataka',
    area: '12.5',
    crop: 'Paddy',
    stage: 'Harvesting',
  },
  lakshmi: {
    id: 'FG-F1088',
    contact: '+91 97412 33445',
    location: 'Maddur, Karnataka',
    area: '8.0',
    crop: 'Sugarcane',
    stage: 'Ripening',
  },
  suresh: {
    id: 'FG-F1105',
    contact: '+91 99001 55667',
    location: 'Pandavapura, Karnataka',
    area: '6.2',
    crop: 'Maize',
    stage: 'Sowing',
  },
} as const;

export const FarmerDashboardPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFarmer, setSelectedFarmer] = useState<keyof typeof FARMER_PROFILES>('ramesh');

  const profile = FARMER_PROFILES[selectedFarmer];

  return (
    <DashboardLayout
      title="Farmer Dashboard"
      headerRight={
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low">
            <Link
              to="/farmer-dashboard"
              className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary text-label-md font-label"
            >
              Farmer
            </Link>
            <Link
              to="/owner-dashboard"
              className="px-3 py-1 rounded-full text-light-on-surface-variant hover:text-light-on-surface text-label-md font-label"
            >
              Owner
            </Link>
            <Link
              to="/admin-dashboard"
              className="px-3 py-1 rounded-full text-light-on-surface-variant hover:text-light-on-surface text-label-md font-label"
            >
              Admin
            </Link>
          </div>
          <div className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-light-surface-container-low">
            <img
              src={FARMER_AVATAR_IMAGE}
              alt="Ramesh"
              className="w-8 h-8 rounded-full object-cover"
            />
            <span className="font-label text-label-md text-light-on-surface">Ramesh</span>
          </div>
        </div>
      }
    >
      {/* Welcome Banner & 4 KPI Cards */}
      <section className="relative rounded-xl overflow-hidden bg-light-surface-container-low border border-light-outline-variant/50 p-6">
        <img
          src={PADDY_BANNER_IMAGE}
          alt="Ramesh's paddy field"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative z-10 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Good Morning, Ramesh!
              </h2>
              <p className="text-body-md text-light-on-surface-variant">
                Here&apos;s what&apos;s happening with your farm today.
              </p>
            </div>
            <Link
              to="/request-resource"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add_circle
              </span>
              <span>Request Resource</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-light-surface-container-lowest p-4 shadow-sm border border-light-outline-variant/40 flex items-center gap-3">
              <span className="w-11 h-11 rounded-lg bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">agriculture</span>
              </span>
              <div>
                <div className="text-label-sm text-light-on-surface-variant">Active Bookings</div>
                <div className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  03
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-light-surface-container-lowest p-4 shadow-sm border border-light-outline-variant/40 flex items-center gap-3">
              <span className="w-11 h-11 rounded-lg bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">history</span>
              </span>
              <div>
                <div className="text-label-sm text-light-on-surface-variant">Previous Bookings</div>
                <div className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  02
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-light-surface-container-lowest p-4 shadow-sm border border-light-outline-variant/40 flex items-center gap-3">
              <span className="w-11 h-11 rounded-lg bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">task_alt</span>
              </span>
              <div>
                <div className="text-label-sm text-light-on-surface-variant">Completed Bookings</div>
                <div className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  12
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-light-surface-container-lowest p-4 shadow-sm border border-light-outline-variant/40 flex items-center gap-3">
              <span className="w-11 h-11 rounded-lg bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">
                  account_balance_wallet
                </span>
              </span>
              <div>
                <div className="text-label-sm text-light-on-surface-variant">Total Spent</div>
                <div className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  ₹15,000
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Middle Row: Booking Activity, Weather Overview, AI Recommendation */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <article className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">Booking Activity</h2>
            <Link to="/master-schedule" className="text-label-md font-label text-light-primary hover:underline">
              View All →
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {EQUIPMENT_LIST.slice(0, 3).map((eq, idx) => (
              <div
                key={eq.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-light-surface-container-low"
              >
                <div className="flex items-center gap-3">
                  <img src={eq.image} alt={eq.name} className="w-12 h-9 rounded object-cover" />
                  <div>
                    <div className="font-label text-label-lg text-light-on-surface">{eq.name}</div>
                    <div className="text-label-sm text-light-on-surface-variant tabular-nums">
                      Jun {16 + idx}, 2026 · {idx === 1 ? '6:00 AM' : '9:00 AM'}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                    idx === 1
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-success-container text-on-success-container'
                  }`}
                >
                  {idx === 1 ? 'Pending' : 'Confirmed'}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="lg:col-span-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col justify-between gap-4">
          <h2 className="font-title text-title-md text-light-on-surface">Weather Overview</h2>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 rounded-lg bg-accent-container text-on-accent-container flex items-center justify-center">
                <span className="material-symbols-outlined icon-filled text-[28px]">
                  partly_cloudy_day
                </span>
              </span>
              <div>
                <div className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  28°C
                </div>
                <div className="text-body-md text-light-on-surface-variant">Partly Cloudy</div>
              </div>
            </div>
            <div className="flex flex-col gap-1 text-right">
              <span className="font-label text-label-md text-light-on-surface tabular-nums">
                77% Humidity
              </span>
              <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                12 km/h Wind
              </span>
            </div>
          </div>
          <div className="rounded-lg bg-warning-container text-on-warning-container p-3 flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[20px] shrink-0">warning</span>
            <span className="font-label text-label-md">Heavy rainfall expected in 2 days</span>
          </div>
        </article>

        <article className="lg:col-span-3 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-light-primary">
              auto_awesome
            </span>
            <h2 className="font-title text-title-md text-light-on-surface">AI Recommendation</h2>
          </div>
          <div>
            <div className="font-title text-title-md text-light-on-surface">
              Book a harvester soon!
            </div>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              High demand expected in your region this week before rainfall.
            </p>
          </div>
          <Link
            to="/ai-insights"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
          >
            <span>View Options</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </article>
      </section>

      {/* Bottom Row: Nearby Equipment & Upcoming Schedule */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <article className="lg:col-span-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">Nearby Equipment</h2>
            <Link to="/equipment" className="text-label-md font-label text-light-primary hover:underline">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {EQUIPMENT_LIST.slice(0, 3).map((eq) => (
              <Link
                key={eq.id}
                to={`/equipment/${eq.id}`}
                className="rounded-lg border border-light-outline-variant/60 p-3 flex flex-col gap-2 hover:border-light-primary"
              >
                <img src={eq.image} alt={eq.name} className="w-full h-24 rounded object-cover" />
                <div className="font-label text-label-lg text-light-on-surface truncate">
                  {eq.name}
                </div>
                <div className="font-label text-label-md text-light-primary tabular-nums">
                  ₹{eq.pricePerHour.toLocaleString('en-IN')} / hour
                </div>
                <div className="flex items-center justify-between text-label-sm text-light-on-surface-variant">
                  <span className="tabular-nums">
                    {eq.rating} · {eq.distanceKm} km
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container">
                    {eq.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </article>

        <article className="lg:col-span-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">Upcoming Schedule</h2>
            <Link
              to="/master-schedule"
              className="text-label-md font-label text-light-primary hover:underline"
            >
              View Calendar →
            </Link>
          </div>
          <div className="grid grid-cols-5 gap-2 text-center">
            {[
              { day: 'Mon', num: 16, active: false },
              { day: 'Tue', num: 17, active: true },
              { day: 'Wed', num: 18, active: false },
              { day: 'Thu', num: 19, active: false },
              { day: 'Fri', num: 20, active: false },
            ].map((d) => (
              <div
                key={d.day}
                className={`p-2 rounded-lg ${
                  d.active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                <div className="text-label-sm">{d.day}</div>
                <div className="font-title text-title-md tabular-nums">{d.num}</div>
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-light-surface-container-low p-3.5 flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">agriculture</span>
            </span>
            <div>
              <div className="font-label text-label-lg text-light-on-surface">Tractor Booking</div>
              <div className="text-label-sm text-light-on-surface-variant tabular-nums">
                9:00 AM – 1:00 PM
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* Resource Request Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-xl p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-light-outline-variant/50 pb-3">
              <div>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  New Resource Request
                </h2>
                <p className="text-body-md text-light-on-surface-variant">
                  Select an existing farmer to auto-populate farm details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-3">
                <label className="block text-label-sm font-label text-light-on-surface-variant mb-1">
                  Farmer Selection
                </label>
                <select
                  value={selectedFarmer}
                  onChange={(e) =>
                    setSelectedFarmer(e.target.value as keyof typeof FARMER_PROFILES)
                  }
                  className="w-full rounded-lg border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-body-md"
                >
                  <option value="ramesh">Ramesh Gowda (FG-F1042)</option>
                  <option value="lakshmi">Lakshmi Devi (FG-F1088)</option>
                  <option value="suresh">Suresh Kulkarni (FG-F1105)</option>
                </select>
              </div>

              <div>
                <label className="block text-label-sm font-label text-light-on-surface-variant mb-1">
                  Farmer ID
                </label>
                <input
                  type="text"
                  value={profile.id}
                  readOnly
                  className="w-full rounded-lg border-light-outline-variant bg-light-surface-container px-3 py-2 text-body-md tabular-nums"
                />
              </div>
              <div>
                <label className="block text-label-sm font-label text-light-on-surface-variant mb-1">
                  Contact Details
                </label>
                <input
                  type="text"
                  value={profile.contact}
                  readOnly
                  className="w-full rounded-lg border-light-outline-variant bg-light-surface-container px-3 py-2 text-body-md tabular-nums"
                />
              </div>
              <div>
                <label className="block text-label-sm font-label text-light-on-surface-variant mb-1">
                  Farm Location
                </label>
                <input
                  type="text"
                  value={profile.location}
                  readOnly
                  className="w-full rounded-lg border-light-outline-variant bg-light-surface-container px-3 py-2 text-body-md"
                />
              </div>

              <div>
                <label className="block text-label-sm font-label text-light-on-surface-variant mb-1">
                  Land Area (Acres)
                </label>
                <input
                  type="text"
                  value={profile.area}
                  readOnly
                  className="w-full rounded-lg border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md tabular-nums"
                />
              </div>
              <div>
                <label className="block text-label-sm font-label text-light-on-surface-variant mb-1">
                  Crop Type
                </label>
                <input
                  type="text"
                  value={profile.crop}
                  readOnly
                  className="w-full rounded-lg border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                />
              </div>
              <div>
                <label className="block text-label-sm font-label text-light-on-surface-variant mb-1">
                  Crop Growth Stage
                </label>
                <input
                  type="text"
                  value={profile.stage}
                  readOnly
                  className="w-full rounded-lg border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md"
                />
              </div>

              <div className="sm:col-span-3 flex items-center justify-end gap-3 pt-2 border-t border-light-outline-variant/50">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                >
                  Cancel
                </button>
                <Link
                  to="/priority-queue"
                  onClick={() => setModalOpen(false)}
                  className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                >
                  Submit Request
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

