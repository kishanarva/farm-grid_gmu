import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ProfileEditModal } from '../components/ProfileEditModal';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import { INITIAL_CONFLICTS, PRIORITY_QUEUE, ConflictItem } from '../data/mockData';
import { supabase } from '../lib/supabase';
import {
  getAllBookings,
  getLatestRequestXAI,
  getRoleProfile,
  getSharedEquipment,
  getSyncedWeather,
  RoleProfile,
  setEquipmentStatus,
} from '../utils/session';

type AdminTab =
  | 'overview'
  | 'mapping'
  | 'equipment'
  | 'farmers'
  | 'owners'
  | 'bookings'
  | 'conflicts'
  | 'reviews'
  | 'healing'
  | 'notifications'
  | 'settings';

const ADMIN_TABS: { id: AdminTab; icon: string; key: string; badge?: string }[] = [
  { id: 'overview', icon: 'dashboard', key: 'adminOverview' },
  { id: 'mapping', icon: 'map', key: 'adminRegionalMapping' },
  { id: 'equipment', icon: 'agriculture', key: 'adminEquipmentMgmt' },
  { id: 'farmers', icon: 'groups', key: 'adminFarmerMgmt' },
  { id: 'owners', icon: 'handyman', key: 'adminOwnerMgmt' },
  { id: 'bookings', icon: 'event_note', key: 'adminBookingMgmt' },
  { id: 'conflicts', icon: 'warning', key: 'adminConflictResolve' },
  { id: 'reviews', icon: 'star', key: 'adminFeedbackReview' },
  { id: 'healing', icon: 'healing', key: 'adminAutomationHealing' },
  { id: 'notifications', icon: 'notifications', key: 'adminNotifications' },
  { id: 'settings', icon: 'settings', key: 'adminSystemSettings' },
];

const REGIONAL_ZONES = [
  { zone: 'Mandya North', tractors: 14, harvesters: 5, activeBookings: 6, weather: '82% Rain Risk' },
  { zone: 'Srirangapatna', tractors: 11, harvesters: 4, activeBookings: 4, weather: 'Moderate' },
  { zone: 'Maddur', tractors: 9, harvesters: 4, activeBookings: 5, weather: 'Optimal' },
  { zone: 'Pandavapura', tractors: 8, harvesters: 3, activeBookings: 3, weather: 'Optimal' },
  { zone: 'Mysuru Valley', tractors: 12, harvesters: 6, activeBookings: 4, weather: 'Clear' },
];

const HEALING_STEPS = [
  'Breakdown Detected',
  'Booking Identified',
  'Standby Located',
  '60m Transit Buffer',
  'Farmer Notified',
  'Schedule Updated',
];

export const AdminDashboardPage: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [adminProfile, setAdminProfile] = useState<RoleProfile>(() => getRoleProfile('admin'));
  const [farmerProfile, setFarmerProfile] = useState<RoleProfile>(() => getRoleProfile('farmer'));
  const [ownerProfile, setOwnerProfile] = useState<RoleProfile>(() => getRoleProfile('owner'));
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  const [equipment, setEquipment] = useState(() => getSharedEquipment());
  const [bookings, setBookings] = useState(() => getAllBookings());
  const [latestRequest, setLatestRequest] = useState(() => getLatestRequestXAI());
  const [weather, setWeather] = useState(() => getSyncedWeather());
  const [conflicts, setConflicts] = useState<ConflictItem[]>(INITIAL_CONFLICTS);

  useEffect(() => {
    let mounted = true;
    const checkRole = async () => {
      const { data } = await supabase.auth.getUser();
      if (!mounted || !data.user) return;
      const { data: prof } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();
      const role = String(prof?.role || data.user.user_metadata?.role || 'farmer')
        .trim()
        .toLowerCase();
      if (role !== 'admin') {
        navigate(role === 'owner' ? '/owner-dashboard' : '/farmer-dashboard', { replace: true });
      }
    };
    void checkRole();

    const handleSync = () => {
      setAdminProfile(getRoleProfile('admin'));
      setFarmerProfile(getRoleProfile('farmer'));
      setOwnerProfile(getRoleProfile('owner'));
      setEquipment(getSharedEquipment());
      setBookings(getAllBookings());
      setLatestRequest(getLatestRequestXAI());
      setWeather(getSyncedWeather());
    };
    window.addEventListener('farmgrid:data-updated', handleSync);
    return () => {
      mounted = false;
      window.removeEventListener('farmgrid:data-updated', handleSync);
    };
  }, [navigate]);

  // Automation Healing simulation state
  const [healingStep, setHealingStep] = useState(6);
  const [isHealing, setIsHealing] = useState(false);

  // Notifications state
  const [notifications, setNotifications] = useState([
    {
      id: 'n-1',
      title: 'Weather Alert Synced',
      detail: `${weather.cityLabel}: ${weather.tempC}°C (${weather.condition}), ${weather.rainProb}% rain probability.`,
      time: 'Just now',
      read: false,
    },
    {
      id: 'n-2',
      title: 'Schedule Overlap Detected',
      detail: 'Mahindra 575 DI (#TR-104) has a 2h overlap between Ramesh Gowda & Suresh Kulkarni.',
      time: '12 mins ago',
      read: false,
    },
    {
      id: 'n-3',
      title: 'Autonomous Healing Completed',
      detail: 'Standby Swaraj 744 FE dispatched with 60-min transit buffer.',
      time: '1 hr ago',
      read: true,
    },
  ]);

  // System Settings state
  const [transitBufferMin, setTransitBufferMin] = useState(60);
  const [weatherWeightPct, setWeatherWeightPct] = useState(34);
  const [autoHealEnabled, setAutoHealEnabled] = useState(true);
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    if (!isHealing) return;
    if (healingStep >= 6) {
      setIsHealing(false);
      return;
    }
    const t = setTimeout(() => setHealingStep((s) => s + 1), 450);
    return () => clearTimeout(t);
  }, [isHealing, healingStep]);

  const queueItems = latestRequest ? [latestRequest, ...PRIORITY_QUEUE] : PRIORITY_QUEUE;
  const unresolvedConflicts = conflicts.filter((c) => c.status === 'Unresolved').length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const toggleEquipMaintenance = (id: string) => {
    setEquipment((prev) =>
      prev.map((eq) => {
        if (eq.id !== id) return eq;
        const nextStatus = eq.status === 'Maintenance' ? 'Available' : 'Maintenance';
        setEquipmentStatus(id, nextStatus);
        return { ...eq, status: nextStatus };
      })
    );
  };

  const resolveConflict = (id: string) => {
    setConflicts((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'Resolved' } : c)));
  };

  const navContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-5">
        <Link to="/" className="flex items-center gap-2.5 px-2 py-1">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#E9F5EA] text-[#075C35]">
            <span className="material-symbols-outlined icon-filled text-[18px]">grid_view</span>
          </span>
          <span className="font-headline text-[20px] font-bold tracking-[-0.025em] text-[#17251C]">
            {t('brand')}
          </span>
        </Link>

        <div className="flex flex-col gap-1.5">
          <div className="px-3 pb-1 text-[0.71rem] font-bold uppercase tracking-[0.05em] text-[#718078]">
            {t('adminControlLabel')}
          </div>
          <nav aria-label="Admin navigation" className="sidebar-nav-3d flex flex-col gap-1">
            {ADMIN_TABS.map((tab) => {
              const active = activeTab === tab.id;
              const badgeCount =
                tab.id === 'conflicts'
                  ? unresolvedConflicts
                  : tab.id === 'notifications'
                  ? unreadNotifs
                  : 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileMenuOpen(false);
                    window.scrollTo(0, 0);
                  }}
                  className={`w-full text-left flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl font-label text-[0.84rem] ${
                    active ? 'sidebar-item-active' : 'sidebar-item text-[#17251C]/80'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className={`material-symbols-outlined text-[18px] shrink-0 ${
                        active ? 'text-[#075C35]' : 'text-[#718078]'
                      }`}
                    >
                      {tab.icon}
                    </span>
                    <span className="truncate">{t(tab.key)}</span>
                  </span>
                  {badgeCount > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums shrink-0 ${
                        tab.id === 'conflicts'
                          ? 'bg-[#B91C1C] text-white'
                          : 'bg-[#075C35] text-white'
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom-left clickable Admin Profile card */}
      <button
        type="button"
        onClick={() => {
          setEditProfileOpen(true);
          setMobileMenuOpen(false);
        }}
        className="mt-6 w-full text-left rounded-2xl bg-[#E9F5EA]/90 border border-[#16834B]/20 p-3.5 flex items-center justify-between gap-2.5 hover:bg-[#D7ECD9] transition-colors"
        title="Edit Admin Profile"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-full bg-[#075C35] text-white font-bold text-[12px] flex items-center justify-center overflow-hidden shrink-0">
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
          <div className="min-w-0">
            <div className="font-label text-[0.82rem] font-semibold text-[#075C35] truncate">
              {adminProfile.name}
            </div>
            <div className="text-[0.72rem] text-[#718078] truncate">{adminProfile.location}</div>
          </div>
        </div>
        <span className="material-symbols-outlined text-[16px] text-[#075C35] shrink-0">
          edit
        </span>
      </button>
    </div>
  );

  return (
    <div className="app-scenic-bg min-h-screen overflow-x-clip lg:grid lg:grid-cols-[262px_1fr] flex flex-col text-[#17251C]">
      <aside className="hidden lg:flex glass-sidebar flex-col p-4 sticky top-0 h-screen overflow-y-auto">
        {navContent}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[270px] max-w-[82vw] glass-sidebar h-full p-4 overflow-y-auto">
            {navContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="min-h-16 py-2 sm:py-0 glass-topbar px-3 sm:px-5 md:px-6 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden w-9 h-9 rounded-full bg-[#F7F9F4] border border-[#E5EAE5] flex items-center justify-center shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <h1 className="font-headline text-[1rem] sm:text-[1.1rem] font-bold tracking-[-0.02em] text-[#17251C] truncate">
              {t(ADMIN_TABS.find((tab) => tab.id === activeTab)?.key || 'adminOverview')}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <LanguageSwitcher />
            <span className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[12px] font-semibold">
              {weather.cityLabel} · {weather.tempC}°C
            </span>
          </div>
        </header>

        <main className="flex-1 p-3.5 sm:p-5 md:p-7 flex flex-col gap-4 sm:gap-6 w-full min-w-0">
          {/* 1. Overview */}
          {activeTab === 'overview' && (
            <>
              <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">Total Machines</div>
                  <div className="font-headline text-[26px] font-bold text-[#075C35] tabular-nums mt-1">
                    {equipment.length}
                  </div>
                </div>
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">Queue Requests</div>
                  <div className="font-headline text-[26px] font-bold text-[#17251C] tabular-nums mt-1">
                    {queueItems.length}
                  </div>
                </div>
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">Farmer Bookings</div>
                  <div className="font-headline text-[26px] font-bold text-[#075C35] tabular-nums mt-1">
                    {bookings.length}
                  </div>
                </div>
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">Open Conflicts</div>
                  <div className="font-headline text-[26px] font-bold text-[#B91C1C] tabular-nums mt-1">
                    {unresolvedConflicts}
                  </div>
                </div>
              </section>

              <section className="glass-card overflow-x-auto">
                <div className="p-5 border-b border-[#E5EAE5] flex items-center justify-between">
                  <h2 className="font-title text-[17px] font-bold text-[#17251C]">
                    Live Farmer Requests (Shared with Farmer Portal)
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('bookings')}
                    className="text-[13px] font-semibold text-[#075C35] hover:underline"
                  >
                    Manage Bookings →
                  </button>
                </div>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                      <th className="py-3 px-4">Rank</th>
                      <th className="py-3 px-4">Farmer</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Machinery</th>
                      <th className="py-3 px-4">Crop &amp; Stage</th>
                      <th className="py-3 px-4">Score</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                    {queueItems.slice(0, 5).map((q) => (
                      <tr key={q.id}>
                        <td className="py-3.5 px-4 font-bold text-[#075C35] tabular-nums">
                          #{q.rank}
                        </td>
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
            </>
          )}

          {/* 2. Regional Mapping */}
          {activeTab === 'mapping' && (
            <section className="glass-card p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-title text-[18px] font-bold text-[#17251C]">
                    Regional Mapping &amp; Hub Coverage
                  </h2>
                  <p className="text-[13px] text-[#718078]">
                    Synced weather zone: <strong>{weather.cityLabel}</strong> ({weather.tempC}°C ·{' '}
                    {weather.status})
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#E9F5EA] text-[#075C35] text-[12px] font-semibold">
                  5 Active Hubs
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {REGIONAL_ZONES.map((z) => (
                  <article key={z.zone} className="p-4 rounded-xl bg-[#F7F9F4] border border-[#E5EAE5]">
                    <div className="flex items-center justify-between">
                      <h3 className="font-title text-[16px] font-bold text-[#17251C]">{z.zone}</h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E9F5EA] text-[#075C35] text-[11px] font-semibold">
                        {z.weather}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[12px]">
                      <div className="p-2 rounded-lg bg-white">
                        <div className="font-bold text-[#075C35] tabular-nums">{z.tractors}</div>
                        <div className="text-[#718078]">Tractors</div>
                      </div>
                      <div className="p-2 rounded-lg bg-white">
                        <div className="font-bold text-[#075C35] tabular-nums">{z.harvesters}</div>
                        <div className="text-[#718078]">Harvesters</div>
                      </div>
                      <div className="p-2 rounded-lg bg-white">
                        <div className="font-bold text-[#17251C] tabular-nums">
                          {z.activeBookings}
                        </div>
                        <div className="text-[#718078]">Bookings</div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 3. Equipment Management */}
          {activeTab === 'equipment' && (
            <section className="glass-card overflow-x-auto">
              <div className="p-5 border-b border-[#E5EAE5]">
                <h2 className="font-title text-[17px] font-bold text-[#17251C]">
                  Equipment Management ({equipment.length} Vehicles)
                </h2>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                    <th className="py-3 px-4">Equipment</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Owner &amp; Village</th>
                    <th className="py-3 px-4">Rate</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                  {equipment.map((eq) => (
                    <tr key={eq.id}>
                      <td className="py-3 px-4 font-semibold">{eq.name}</td>
                      <td className="py-3 px-4">{eq.categoryLabel}</td>
                      <td className="py-3 px-4">
                        {eq.owner} · {eq.ownerVillage}
                      </td>
                      <td className="py-3 px-4 tabular-nums">₹{eq.pricePerHour}/hr</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[12px] font-semibold ${
                            eq.status === 'Maintenance'
                              ? 'bg-[#FEF2F2] text-[#B91C1C]'
                              : 'bg-[#E9F5EA] text-[#075C35]'
                          }`}
                        >
                          {eq.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => toggleEquipMaintenance(eq.id)}
                          className="px-3.5 py-1.5 rounded-full border border-[#E5EAE5] bg-white text-[12px] font-semibold hover:border-[#075C35]"
                        >
                          {eq.status === 'Maintenance' ? 'Mark Available' : 'Set Maintenance'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* 4. Farmer Management */}
          {activeTab === 'farmers' && (
            <section className="glass-card overflow-x-auto">
              <div className="p-5 border-b border-[#E5EAE5]">
                <h2 className="font-title text-[17px] font-bold text-[#17251C]">
                  Farmer Management
                </h2>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                    <th className="py-3 px-4">Farmer Name</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Primary Crop / Area</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                  {[
                    {
                      name: farmerProfile.name,
                      location: farmerProfile.location,
                      extra: farmerProfile.extra,
                      phone: farmerProfile.phone,
                      email: farmerProfile.email,
                    },
                    {
                      name: 'Lakshmi Devi',
                      location: 'Mysuru Valley, Karnataka',
                      extra: 'Wheat · 9 Acres',
                      phone: '+91 97412 33445',
                      email: 'lakshmi.devi@farmgrid.coop',
                    },
                    {
                      name: 'Suresh Kulkarni',
                      location: 'Mandya Canal, Karnataka',
                      extra: 'Sugarcane · 18 Acres',
                      phone: '+91 99001 55667',
                      email: 'suresh.k@farmgrid.coop',
                    },
                    {
                      name: 'Anitha Reddy',
                      location: 'Hassan Ridge, Karnataka',
                      extra: 'Maize · 6.5 Acres',
                      phone: '+91 98801 44556',
                      email: 'anitha.reddy@farmgrid.coop',
                    },
                  ].map((f) => (
                    <tr key={f.email}>
                      <td className="py-3.5 px-4 font-semibold">{f.name}</td>
                      <td className="py-3.5 px-4">{f.location}</td>
                      <td className="py-3.5 px-4">{f.extra}</td>
                      <td className="py-3.5 px-4 tabular-nums">{f.phone}</td>
                      <td className="py-3.5 px-4 text-[#718078]">{f.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* 5. Owner Management */}
          {activeTab === 'owners' && (
            <section className="glass-card overflow-x-auto">
              <div className="p-5 border-b border-[#E5EAE5]">
                <h2 className="font-title text-[17px] font-bold text-[#17251C]">
                  Owner Management
                </h2>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                    <th className="py-3 px-4">Owner Name</th>
                    <th className="py-3 px-4">Service Locations</th>
                    <th className="py-3 px-4">Fleet</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                  {[
                    {
                      name: ownerProfile.name,
                      location: ownerProfile.location,
                      fleet: `${equipment.length} Vehicles`,
                      phone: ownerProfile.phone,
                    },
                    {
                      name: 'Mahesh Gowda',
                      location: 'Srirangapatna',
                      fleet: '2 Vehicles',
                      phone: '+91 98451 22334',
                    },
                    {
                      name: 'Vikram Rao',
                      location: 'Maddur',
                      fleet: '3 Vehicles',
                      phone: '+91 98452 33445',
                    },
                    {
                      name: 'Kiran Reddy',
                      location: 'Pandavapura',
                      fleet: '2 Vehicles',
                      phone: '+91 98453 44556',
                    },
                  ].map((o) => (
                    <tr key={o.name}>
                      <td className="py-3.5 px-4 font-semibold">{o.name}</td>
                      <td className="py-3.5 px-4">{o.location}</td>
                      <td className="py-3.5 px-4">{o.fleet}</td>
                      <td className="py-3.5 px-4 tabular-nums">{o.phone}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-3 py-1 rounded-full bg-[#E9F5EA] text-[#075C35] text-[12px] font-semibold">
                          Verified
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* 6. Booking Management */}
          {activeTab === 'bookings' && (
            <section className="glass-card overflow-x-auto">
              <div className="p-5 border-b border-[#E5EAE5]">
                <h2 className="font-title text-[17px] font-bold text-[#17251C]">
                  Booking Management ({bookings.length} Farmer Bookings)
                </h2>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                    <th className="py-3 px-4">Booking ID</th>
                    <th className="py-3 px-4">Farmer</th>
                    <th className="py-3 px-4">Equipment</th>
                    <th className="py-3 px-4">Date &amp; Slot</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td className="py-3.5 px-4 font-mono text-[12px]">{b.id}</td>
                      <td className="py-3.5 px-4 font-semibold">{b.farmerName}</td>
                      <td className="py-3.5 px-4">{b.equipmentName}</td>
                      <td className="py-3.5 px-4 tabular-nums">{b.dateLabel}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-3 py-1 rounded-full bg-[#E9F5EA] text-[#075C35] text-[12px] font-semibold">
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* 7. Conflict Resolve */}
          {activeTab === 'conflicts' && (
            <section className="flex flex-col gap-4">
              {conflicts.map((c) => (
                <article key={c.id} className="glass-card p-6 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          c.status === 'Resolved'
                            ? 'bg-[#E9F5EA] text-[#075C35]'
                            : 'bg-[#FEF2F2] text-[#B91C1C]'
                        }`}
                      >
                        {c.status === 'Resolved' ? 'Resolved' : `${c.severity} Severity`}
                      </span>
                      <h3 className="font-title text-[17px] font-bold text-[#17251C] mt-1">
                        {c.equipment} · {c.timeWindow}
                      </h3>
                    </div>
                    {c.status === 'Unresolved' && (
                      <button
                        type="button"
                        onClick={() => resolveConflict(c.id)}
                        className="px-4 py-2 rounded-full bg-[#075C35] text-white font-label text-[13px] font-semibold hover:bg-[#16834B]"
                      >
                        Apply AI Resolution
                      </button>
                    )}
                  </div>
                  <p className="text-[14px] text-[#718078]">
                    {c.farmerA} vs {c.farmerB} — {c.recommendedAction}
                  </p>
                </article>
              ))}
            </section>
          )}

          {/* 8. Feedback and Review */}
          {activeTab === 'reviews' && (
            <section className="flex flex-col gap-4">
              {[
                {
                  farmer: 'Ramesh Gowda',
                  machine: 'Combine Harvester X9',
                  rating: 5,
                  text: 'Dispatched on time before rainfall; smooth operator coordination.',
                },
                {
                  farmer: 'Lakshmi Devi',
                  machine: 'Mahindra 575 DI Tractor',
                  rating: 5,
                  text: 'Clear pricing and quick confirmation through FarmGrid.',
                },
                {
                  farmer: 'Venkatesh Naidu',
                  machine: 'Shaktiman 6ft Rotavator',
                  rating: 4,
                  text: 'Good availability and reliable equipment condition.',
                },
              ].map((r) => (
                <article key={r.farmer} className="glass-card p-5 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-[16px] font-bold text-[#17251C]">
                      {r.farmer} · <span className="text-[#075C35]">{r.machine}</span>
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#FFFBEB] text-[#B45309] text-[12px] font-semibold">
                      {'★'.repeat(r.rating)} ({r.rating}.0)
                    </span>
                  </div>
                  <p className="text-[14px] text-[#718078]">{r.text}</p>
                </article>
              ))}
            </section>
          )}

          {/* 9. Automation Healing */}
          {activeTab === 'healing' && (
            <section className="glass-card p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-title text-[18px] font-bold text-[#17251C]">
                    Autonomous Schedule Healing
                  </h2>
                  <p className="text-[13px] text-[#718078]">
                    Automatically reallocates standby machinery with a {transitBufferMin}-min
                    transit buffer.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHealingStep(1);
                    setIsHealing(true);
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#B91C1C] text-white font-label text-[13px] font-semibold"
                >
                  {isHealing ? 'Healing...' : 'Simulate Breakdown'}
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                {HEALING_STEPS.map((s, idx) => (
                  <div
                    key={s}
                    className={`p-3 rounded-xl border ${
                      idx < healingStep
                        ? 'bg-[#E9F5EA] border-[#16834B]/30 text-[#075C35]'
                        : 'bg-[#F7F9F4] border-[#E5EAE5] opacity-60'
                    }`}
                  >
                    <div className="text-[11px] font-bold">Step {idx + 1}</div>
                    <div className="text-[13px] font-semibold mt-0.5">{s}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 10. Notifications */}
          {activeTab === 'notifications' && (
            <section className="flex flex-col gap-3">
              {notifications.map((n) => (
                <article
                  key={n.id}
                  className="glass-card p-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-[#2FB344]" />}
                      <h3 className="font-title text-[16px] font-bold text-[#17251C]">{n.title}</h3>
                      <span className="text-[12px] text-[#718078]">{n.time}</span>
                    </div>
                    <p className="text-[14px] text-[#718078] mt-1">{n.detail}</p>
                  </div>
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() =>
                        setNotifications((prev) =>
                          prev.map((x) => (x.id === n.id ? { ...x, read: true } : x))
                        )
                      }
                      className="px-4 py-1.5 rounded-full border border-[#E5EAE5] bg-white text-[12px] font-semibold hover:border-[#075C35] shrink-0"
                    >
                      Mark Read
                    </button>
                  )}
                </article>
              ))}
            </section>
          )}

          {/* 11. System Settings */}
          {activeTab === 'settings' && (
            <section className="glass-card p-6 max-w-2xl flex flex-col gap-5">
              <h2 className="font-title text-[18px] font-bold text-[#17251C]">System Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Auto-Healing Transit Buffer (Minutes)
                  </label>
                  <input
                    type="number"
                    value={transitBufferMin}
                    onChange={(e) => setTransitBufferMin(Number(e.target.value) || 60)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px] tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Weather Risk Weight (%)
                  </label>
                  <input
                    type="number"
                    value={weatherWeightPct}
                    onChange={(e) => setWeatherWeightPct(Number(e.target.value) || 34)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px] tabular-nums"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2.5 text-[14px] font-medium">
                <input
                  type="checkbox"
                  checked={autoHealEnabled}
                  onChange={(e) => setAutoHealEnabled(e.target.checked)}
                  className="rounded border-[#E5EAE5] text-[#075C35]"
                />
                <span>Enable Autonomous Schedule Healing &amp; Conflict Auto-Resolution</span>
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSettingsSaved(true)}
                  className="px-6 py-2.5 rounded-full bg-[#075C35] text-white font-label text-[13px] font-semibold hover:bg-[#16834B]"
                >
                  Save Settings
                </button>
                {settingsSaved && (
                  <span className="text-[13px] font-semibold text-[#075C35]">
                    ✓ Settings saved
                  </span>
                )}
              </div>
            </section>
          )}
        </main>
      </div>

      {editProfileOpen && (
        <ProfileEditModal
          role="admin"
          onClose={() => setEditProfileOpen(false)}
          onSaved={(updated) => setAdminProfile(updated)}
        />
      )}
    </div>
  );
};
