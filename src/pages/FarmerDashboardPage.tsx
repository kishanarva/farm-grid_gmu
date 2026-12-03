import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { ProfileEditModal } from '../components/ProfileEditModal';
import { PADDY_BANNER_IMAGE } from '../data/mockData';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getBookingsForFarmer,
  getLatestRequestXAI,
  getLoggedInFarmer,
  getRoleProfile,
  getSharedEquipment,
  getSyncedWeather,
  RoleProfile,
  setLoggedInFarmer,
} from '../utils/session';

const FARMER_PROFILES = {
  ramesh: {
    id: 'FG-F1042',
    name: 'Ramesh Gowda',
    contact: '+91 98450 11223',
    location: 'Mandya East, Karnataka',
    area: '12.5',
    crop: 'Paddy',
    stage: 'Harvesting',
  },
  lakshmi: {
    id: 'FG-F1088',
    name: 'Lakshmi Devi',
    contact: '+91 97412 33445',
    location: 'Maddur, Karnataka',
    area: '8.0',
    crop: 'Sugarcane',
    stage: 'Ripening',
  },
  suresh: {
    id: 'FG-F1105',
    name: 'Suresh Kulkarni',
    contact: '+91 99001 55667',
    location: 'Pandavapura, Karnataka',
    area: '6.2',
    crop: 'Maize',
    stage: 'Sowing',
  },
} as const;

export const FarmerDashboardPage: React.FC = () => {
  const { t } = useLanguage();
  const [loggedInName, setLoggedInName] = useState<string>(() => getLoggedInFarmer());
  const [farmerProfile, setFarmerProfile] = useState<RoleProfile>(() => getRoleProfile('farmer'));
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [weather] = useState(() => getSyncedWeather());
  const [latestRequest] = useState(() => getLatestRequestXAI());
  const [nearbyEquipment] = useState(() => getSharedEquipment().slice(0, 3));
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFarmer, setSelectedFarmer] = useState<keyof typeof FARMER_PROFILES>('ramesh');

  const firstName = loggedInName.split(' ')[0] || 'Farmer';
  const farmerBookings = getBookingsForFarmer(loggedInName);
  const activeCount = farmerBookings.filter((b) => b.status !== 'Completed').length;
  const profile = FARMER_PROFILES[selectedFarmer];

  const handleSwitchFarmer = (name: string) => {
    setLoggedInFarmer(name);
    setLoggedInName(name);
  };

  return (
    <DashboardLayout
      title={t('tabDashboard')}
      headerRight={
        <div className="flex items-center gap-3">
          <select
            aria-label="Logged-in farmer"
            value={loggedInName}
            onChange={(e) => handleSwitchFarmer(e.target.value)}
            className="rounded-full bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-1.5 font-label text-label-md text-light-on-surface"
          >
            <option value="Ramesh Gowda">Ramesh Gowda</option>
            <option value="Farmer Ravi">Farmer Ravi</option>
            <option value="Lakshmi Devi">Lakshmi Devi</option>
            <option value="Suresh Kulkarni">Suresh Kulkarni</option>
          </select>
          <button
            type="button"
            onClick={() => setEditProfileOpen(true)}
            className="flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full bg-light-surface-container-low border border-[#E5EAE5] hover:border-[#16834B] transition-colors"
            title="Edit Farmer Profile"
          >
            <span className="w-8 h-8 rounded-full bg-[#E9F5EA] text-[#075C35] font-bold text-[12px] flex items-center justify-center overflow-hidden shrink-0">
              {farmerProfile.avatar ? (
                <img
                  src={farmerProfile.avatar}
                  alt={firstName}
                  className="w-full h-full object-cover"
                />
              ) : (
                firstName.slice(0, 2).toUpperCase()
              )}
            </span>
            <span className="font-label text-label-md text-light-on-surface">{firstName}</span>
            <span className="material-symbols-outlined text-[15px] text-[#718078]">edit</span>
          </button>
        </div>
      }
    >
      {/* Welcome Banner & 4 KPI Cards */}
      <section className="relative rounded-2xl overflow-hidden bg-light-surface-container-low border border-light-outline-variant/50 p-8">
        <img
          src={PADDY_BANNER_IMAGE}
          alt=""
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-display-md-mobile md:text-headline-lg text-light-on-surface">
                {t('goodMorning')}, {firstName}!
              </h2>
              <p className="text-body-lg text-light-on-surface-variant mt-1">
                {t('farmTodaySub')}
              </p>
            </div>
            <Link
              to="/request-resource"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                add_circle
              </span>
              <span>{t('tabRequestResource')}</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="rounded-xl bg-light-surface-container-lowest p-5 shadow-sm border border-light-outline-variant/40 flex items-center gap-4">
              <span className="w-12 h-12 rounded-xl bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">agriculture</span>
              </span>
              <div>
                <div className="text-label-md text-light-on-surface-variant">{t('activeBookings')}</div>
                <div className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {String(activeCount).padStart(2, '0')}
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-light-surface-container-lowest p-5 shadow-sm border border-light-outline-variant/40 flex items-center gap-4">
              <span className="w-12 h-12 rounded-xl bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">history</span>
              </span>
              <div>
                <div className="text-label-md text-light-on-surface-variant">{t('previousBookings')}</div>
                <div className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  02
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-light-surface-container-lowest p-5 shadow-sm border border-light-outline-variant/40 flex items-center gap-4">
              <span className="w-12 h-12 rounded-xl bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">task_alt</span>
              </span>
              <div>
                <div className="text-label-md text-light-on-surface-variant">{t('completedBookings')}</div>
                <div className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  12
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-light-surface-container-lowest p-5 shadow-sm border border-light-outline-variant/40 flex items-center gap-4">
              <span className="w-12 h-12 rounded-xl bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">
                  account_balance_wallet
                </span>
              </span>
              <div>
                <div className="text-label-md text-light-on-surface-variant">{t('totalSpent')}</div>
                <div className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  ₹15,000
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Middle Row: Booking Activity, Weather Overview, AI Recommendation */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <article className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">{t('bookingActivity')}</h2>
              <p className="text-label-sm text-light-on-surface-variant">
                Showing bookings for {loggedInName}
              </p>
            </div>
            <Link
              to="/master-schedule"
              className="text-label-md font-label text-light-primary hover:underline"
            >
              {t('viewAll')} →
            </Link>
          </div>
          <div className="flex flex-col gap-3.5">
            {farmerBookings.length === 0 ? (
              <div className="p-6 rounded-xl bg-light-surface-container-low text-center flex flex-col items-center gap-2">
                <span className="material-symbols-outlined text-[28px] text-light-outline">
                  event_busy
                </span>
                <p className="text-body-md text-light-on-surface-variant">
                  No bookings yet for {loggedInName}.
                </p>
                <Link
                  to="/request-resource"
                  className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm"
                >
                  + Request Resource
                </Link>
              </div>
            ) : (
              farmerBookings.map((bk) => (
                <div
                  key={bk.id}
                  className="flex items-center justify-between gap-4 p-4 rounded-xl bg-light-surface-container-low"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-14 h-11 rounded-lg bg-success-container/60 flex items-center justify-center overflow-hidden shrink-0">
                      <img
                        src={bk.image}
                        alt={bk.equipmentName}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="w-full h-full object-cover"
                      />
                      <span className="material-symbols-outlined text-[22px] text-light-primary">
                        agriculture
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="font-title text-title-md text-light-on-surface truncate">
                        {bk.equipmentName}
                      </div>
                      <div className="text-body-md text-light-on-surface-variant tabular-nums">
                        {bk.dateLabel}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-3.5 py-1.5 rounded-full font-label text-label-md shrink-0 ${
                      bk.status === 'Pending'
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-success-container text-on-success-container'
                    }`}
                  >
                    {bk.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="lg:col-span-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface">{t('weatherOverview')}</h2>
            <span className="text-label-sm font-label text-light-primary truncate">
              {weather.cityLabel}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-14 h-14 rounded-xl bg-accent-container text-on-accent-container flex items-center justify-center">
                <span className="material-symbols-outlined icon-filled text-[30px]">
                  partly_cloudy_day
                </span>
              </span>
              <div>
                <div className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {weather.tempC}°C
                </div>
                <div className="text-body-md text-light-on-surface-variant">{weather.condition}</div>
              </div>
            </div>
            <div className="flex flex-col gap-1 text-right">
              <span className="font-label text-label-md text-light-on-surface tabular-nums">
                {weather.humidity}% Humidity
              </span>
              <span className="text-label-sm text-light-on-surface-variant tabular-nums">
                {weather.windKmh} km/h Wind
              </span>
            </div>
          </div>
          <div
            className={`rounded-lg p-3.5 flex items-center gap-2.5 ${
              weather.status === 'HIGH RISK'
                ? 'bg-warning-container text-on-warning-container'
                : 'bg-success-container text-on-success-container'
            }`}
          >
            <span className="material-symbols-outlined text-[20px] shrink-0">
              {weather.status === 'HIGH RISK' ? 'warning' : 'check_circle'}
            </span>
            <span className="font-label text-label-md">{weather.decision}</span>
          </div>
        </article>

        <article className="lg:col-span-3 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[22px] text-light-primary">
              auto_awesome
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">AI Recommendation</h2>
          </div>
          <div>
            <div className="font-title text-title-md text-light-on-surface">
              {latestRequest
                ? `${latestRequest.machinery} · Score ${latestRequest.score}/100`
                : 'Book a harvester soon!'}
            </div>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              {latestRequest
                ? `${latestRequest.cropStage} in ${latestRequest.village} — Rank #${latestRequest.rank}.`
                : `Weather in ${weather.cityLabel}: ${weather.tempC}°C (${weather.condition}).`}
            </p>
          </div>
          <Link
            to="/ai-insights"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
          >
            <span>View Options</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </article>
      </section>

      {/* Bottom Row: Nearby Equipment & Upcoming Schedule */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <article className="lg:col-span-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">Nearby Equipment</h2>
            <Link
              to="/farmer-equipment"
              className="text-label-md font-label text-light-primary hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {nearbyEquipment.map((eq) => (
              <Link
                key={eq.id}
                to={`/farmer-equipment/${eq.id}`}
                className="rounded-xl border border-light-outline-variant/60 p-3.5 flex flex-col gap-2.5 hover:border-light-primary"
              >
                <div className="w-full h-28 rounded-lg bg-light-surface-container-low overflow-hidden flex items-center justify-center">
                  <img
                    src={eq.image}
                    alt={eq.name}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="font-title text-title-md text-light-on-surface truncate">
                  {eq.name}
                </div>
                <div className="font-label text-label-md text-light-primary tabular-nums">
                  ₹{eq.pricePerHour.toLocaleString('en-IN')} / hour
                </div>
                <div className="flex items-center justify-between text-label-sm text-light-on-surface-variant">
                  <span className="tabular-nums">
                    {eq.rating} · {eq.distanceKm} km
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container">
                    {eq.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </article>

        <article className="lg:col-span-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">Upcoming Schedule</h2>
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
                className={`p-2.5 rounded-lg ${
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
          <div className="rounded-xl bg-light-surface-container-low p-4 flex items-center gap-3">
            <span className="w-11 h-11 rounded-lg bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">agriculture</span>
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

      {editProfileOpen && (
        <ProfileEditModal
          role="farmer"
          onClose={() => setEditProfileOpen(false)}
          onSaved={(updated) => {
            setFarmerProfile(updated);
            setLoggedInName(updated.name);
          }}
        />
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-xl p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-light-outline-variant/50 pb-3">
              <h2 className="font-title text-title-lg text-light-on-surface">
                Select Farmer Profile
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <select
              value={selectedFarmer}
              onChange={(e) => setSelectedFarmer(e.target.value as keyof typeof FARMER_PROFILES)}
              className="rounded-lg border-light-outline-variant bg-light-surface-container-low px-3.5 py-2 text-body-md"
            >
              <option value="ramesh">Ramesh Gowda</option>
              <option value="lakshmi">Lakshmi Devi</option>
              <option value="suresh">Suresh Kulkarni</option>
            </select>
            <div className="text-body-md text-light-on-surface-variant">
              Location: {profile.location} · Crop: {profile.crop} ({profile.stage})
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
