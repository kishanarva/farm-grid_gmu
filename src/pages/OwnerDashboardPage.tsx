import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { EQUIPMENT_LIST, EquipmentItem } from '../data/mockData';
import { ProfileEditModal } from '../components/ProfileEditModal';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import {
  addRegisteredEquipment,
  getAllBookings,
  getRoleProfile,
  getSharedEquipment,
  RoleProfile,
  setEquipmentStatus,
} from '../utils/session';

type OwnerTab = 'fleet' | 'register' | 'revenue' | 'history' | 'reviews' | 'status';

interface OwnerVehicle {
  id: string;
  name: string;
  category: string;
  horsepower: string;
  fuelType: string;
  registrationNo: string;
  modelYear: string;
  ratePerHour: number;
  dailyRate: number;
  deposit: number;
  operatorIncluded: boolean;
  serviceLocation: string;
  serviceRadiusKm: number;
  description: string;
  image: string;
  status: 'Available' | 'Maintenance';
  revenue: number;
  hoursWorked: number;
}

const OWNER_TABS: { id: OwnerTab; icon: string; key: string }[] = [
  { id: 'fleet', icon: 'dashboard', key: 'ownerFleetDashboard' },
  { id: 'register', icon: 'add_circle', key: 'ownerRegisterMachinery' },
  { id: 'revenue', icon: 'payments', key: 'ownerTotalRevenue' },
  { id: 'history', icon: 'history', key: 'ownerUsedHistory' },
  { id: 'reviews', icon: 'star', key: 'ownerReviews' },
  { id: 'status', icon: 'local_shipping', key: 'ownerVehicleStatus' },
];

interface VehicleUsageRecord {
  id: string;
  vehicleName: string;
  regNo: string;
  farmerName: string;
  location: string;
  cropWork: string;
  dateSlot: string;
  hoursUsed: number;
  amount: number;
  paymentStatus: 'Paid' | 'Pending';
  paymentRef: string;
}

const BASE_USAGE_HISTORY: VehicleUsageRecord[] = [
  {
    id: 'USE-901',
    vehicleName: 'Combine Harvester X9',
    regNo: 'KA-11-AG-1042',
    farmerName: 'Ramesh Gowda',
    location: 'Mandya North',
    cropWork: 'Paddy Harvesting (12.5 ac)',
    dateSlot: 'Dec 03, 2026 · 06:00 AM – 12:00 PM',
    hoursUsed: 6,
    amount: 15000,
    paymentStatus: 'Paid',
    paymentRef: 'UPI-FG884120',
  },
  {
    id: 'USE-902',
    vehicleName: 'Mahindra 575 DI Tractor',
    regNo: 'KA-11-AG-1040',
    farmerName: 'Lakshmi Devi',
    location: 'Srirangapatna',
    cropWork: 'Sugarcane Haulage (8.0 ac)',
    dateSlot: 'Dec 01, 2026 · 09:00 AM – 01:00 PM',
    hoursUsed: 4,
    amount: 3400,
    paymentStatus: 'Paid',
    paymentRef: 'UPI-FG883905',
  },
  {
    id: 'USE-903',
    vehicleName: 'Swaraj 744 FE Tractor',
    regNo: 'KA-11-AG-1041',
    farmerName: 'Suresh Kulkarni',
    location: 'Maddur',
    cropWork: 'Maize Sowing (6.2 ac)',
    dateSlot: 'Nov 29, 2026 · 02:00 PM – 06:00 PM',
    hoursUsed: 4,
    amount: 3200,
    paymentStatus: 'Pending',
    paymentRef: 'Escrow Pending',
  },
  {
    id: 'USE-904',
    vehicleName: 'Shaktiman 6ft Rotavator',
    regNo: 'KA-11-AG-1043',
    farmerName: 'Venkatesh Naidu',
    location: 'Pandavapura',
    cropWork: 'Ragi Land Prep (4.5 ac)',
    dateSlot: 'Nov 26, 2026 · 10:00 AM – 01:00 PM',
    hoursUsed: 3,
    amount: 1650,
    paymentStatus: 'Paid',
    paymentRef: 'UPI-FG882114',
  },
];

function loadOwnerVehicles(): OwnerVehicle[] {
  return getSharedEquipment()
    .slice(0, 8)
    .map((eq, idx) => ({
      id: eq.id,
      name: eq.name,
      category: eq.categoryLabel,
      horsepower: eq.horsepower,
      fuelType: eq.fuelOrDrive,
      registrationNo: `KA-11-AG-${1040 + idx}`,
      modelYear: String(2022 + (idx % 3)),
      ratePerHour: eq.pricePerHour,
      dailyRate: eq.pricePerHour * 7,
      deposit: 2000,
      operatorIncluded: true,
      serviceLocation: eq.ownerVillage,
      serviceRadiusKm: 25,
      description: eq.description,
      image: eq.image,
      status: eq.status === 'Maintenance' ? 'Maintenance' : 'Available',
      revenue: [18700, 12800, 32500, 6600, 14720][idx] ?? 0,
      hoursWorked: [22, 16, 13, 12, 16][idx] ?? 0,
    }));
}

const OWNER_REVIEWS = [
  {
    id: 'rev-1',
    farmer: 'Ramesh Gowda',
    vehicle: 'Combine Harvester X9',
    rating: 5,
    date: '2 days ago',
    comment:
      'Arrived on time before the rain started. Harvested 12.5 acres cleanly with very low grain loss.',
  },
  {
    id: 'rev-2',
    farmer: 'Lakshmi Devi',
    vehicle: 'Mahindra 575 DI Tractor',
    rating: 5,
    date: '5 days ago',
    comment: 'Strong tractor and experienced operator. Transparent hourly billing.',
  },
  {
    id: 'rev-3',
    farmer: 'Venkatesh Naidu',
    vehicle: 'Shaktiman 6ft Rotavator',
    rating: 4,
    date: '1 week ago',
    comment: 'Great soil finish for ragi land prep. Would book again.',
  },
];

export const OwnerDashboardPage: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<OwnerTab>('fleet');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [ownerProfile, setOwnerProfile] = useState<RoleProfile>(() => getRoleProfile('owner'));
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  const [vehicles, setVehicles] = useState<OwnerVehicle[]>(() => loadOwnerVehicles());
  const [historyFilter, setHistoryFilter] = useState<'All' | 'Paid' | 'Pending'>('All');

  const usageHistory: VehicleUsageRecord[] = [
    ...getAllBookings().map((bk, idx) => ({
      id: bk.id.toUpperCase(),
      vehicleName: bk.equipmentName,
      regNo: `KA-11-AG-${1050 + idx}`,
      farmerName: bk.farmerName,
      location: 'Mandya Region',
      cropWork: 'Field Operation',
      dateSlot: bk.dateLabel,
      hoursUsed: 4,
      amount: bk.equipmentName.toLowerCase().includes('harvester') ? 10000 : 3400,
      paymentStatus: (bk.status === 'Completed' || bk.status === 'Confirmed' ? 'Paid' : 'Pending') as
        | 'Paid'
        | 'Pending',
      paymentRef:
        bk.status === 'Completed' || bk.status === 'Confirmed'
          ? `UPI-FG${9000 + idx}`
          : 'Escrow Pending',
    })),
    ...BASE_USAGE_HISTORY,
  ].filter((rec) => historyFilter === 'All' || rec.paymentStatus === historyFilter);

  // Register Machinery form state
  const [newName, setNewName] = useState('');
  const [newRegNo, setNewRegNo] = useState('KA-11-AG-4820');
  const [newCategory, setNewCategory] = useState('Tractor');
  const [newModelYear, setNewModelYear] = useState('2024');
  const [newHp, setNewHp] = useState('60 HP');
  const [newFuel, setNewFuel] = useState('Diesel');
  const [newRate, setNewRate] = useState(900);
  const [newDailyRate, setNewDailyRate] = useState(6300);
  const [newDeposit, setNewDeposit] = useState(2000);
  const [newOperator, setNewOperator] = useState('Yes');
  const [newLocation, setNewLocation] = useState('Mandya North');
  const [newRadius, setNewRadius] = useState(25);
  const [newDescription, setNewDescription] = useState(
    'Well-maintained machinery with GPS tracking, dual clutch PTO, and trained operator.'
  );
  const [newImage, setNewImage] = useState<string>(EQUIPMENT_LIST[0].image);
  const [rcVerified, setRcVerified] = useState(true);
  const [registeredMsg, setRegisteredMsg] = useState('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setNewImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const totalRevenue = vehicles.reduce((acc, v) => acc + v.revenue, 0);
  const totalHours = vehicles.reduce((acc, v) => acc + v.hoursWorked, 0);

  const toggleMaintenanceStatus = (id: string) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v;
        const nextStatus: OwnerVehicle['status'] =
          v.status === 'Maintenance' ? 'Available' : 'Maintenance';
        setEquipmentStatus(id, nextStatus);
        return { ...v, status: nextStatus };
      })
    );
  };

  const handleRegisterMachinery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const newId = `veh-${Date.now()}`;
    const catSlug = newCategory.toLowerCase().replace(/\s+/g, '-') as EquipmentItem['category'];
    const validCategories: EquipmentItem['category'][] = [
      'tractor',
      'harvester',
      'rotavator',
      'power-tiller',
      'seed-drill',
      'cultivator',
      'sprayer',
      'thresher',
    ];
    const safeCategory = validCategories.includes(catSlug) ? catSlug : 'tractor';

    const sharedItem: EquipmentItem = {
      id: newId,
      name: newName.trim(),
      category: safeCategory,
      categoryLabel: newCategory,
      specs: `${newHp.trim() || '50 HP'} · ${newFuel} · ${newLocation.trim() || 'Mandya'}`,
      horsepower: newHp.trim() || '50 HP',
      fuelOrDrive: newFuel,
      distanceKm: 4.0,
      pricePerHour: Number(newRate) || 850,
      rating: 5.0,
      reviews: 1,
      owner: ownerProfile.name,
      ownerVillage: newLocation.trim() || 'Mandya',
      status: 'Available',
      image: newImage,
      description: newDescription.trim(),
      features: [
        newOperator === 'Yes' ? 'Operator Included' : 'Self-Drive',
        `Model ${newModelYear}`,
        `Reg: ${newRegNo}`,
      ],
    };

    addRegisteredEquipment(sharedItem);

    const item: OwnerVehicle = {
      id: newId,
      name: sharedItem.name,
      category: newCategory,
      horsepower: sharedItem.horsepower,
      fuelType: newFuel,
      registrationNo: newRegNo.trim() || 'KA-11-AG-0001',
      modelYear: newModelYear.trim() || '2024',
      ratePerHour: sharedItem.pricePerHour,
      dailyRate: Number(newDailyRate) || 6000,
      deposit: Number(newDeposit) || 2000,
      operatorIncluded: newOperator === 'Yes',
      serviceLocation: sharedItem.ownerVillage,
      serviceRadiusKm: Number(newRadius) || 25,
      description: sharedItem.description,
      image: newImage,
      status: 'Available',
      revenue: 0,
      hoursWorked: 0,
    };
    setVehicles((prev) => [item, ...prev]);
    setRegisteredMsg(
      `${item.name} (${item.registrationNo}) registered and now live in Browse Equipment!`
    );
    setNewName('');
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
            {t('ownerPortalLabel')}
          </div>
          <nav aria-label="Owner navigation" className="sidebar-nav-3d flex flex-col gap-1">
            {OWNER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileMenuOpen(false);
                    window.scrollTo(0, 0);
                  }}
                  className={`w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label text-[0.86rem] ${
                    active ? 'sidebar-item-active' : 'sidebar-item text-[#17251C]/80'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      active ? 'text-[#075C35]' : 'text-[#718078]'
                    }`}
                  >
                    {tab.icon}
                  </span>
                  <span>{t(tab.key)}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setEditProfileOpen(true);
          setMobileMenuOpen(false);
        }}
        className="mt-6 w-full text-left rounded-2xl bg-[#E9F5EA]/90 border border-[#16834B]/20 p-3.5 flex items-center justify-between gap-2.5 hover:bg-[#D7ECD9] transition-colors"
        title="Edit Owner Profile"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-full bg-[#075C35] text-white font-bold text-[12px] flex items-center justify-center overflow-hidden shrink-0">
            {ownerProfile.avatar ? (
              <img
                src={ownerProfile.avatar}
                alt={ownerProfile.name}
                className="w-full h-full object-cover"
              />
            ) : (
              ownerProfile.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
            )}
          </span>
          <div className="min-w-0">
            <div className="font-label text-[0.82rem] font-semibold text-[#075C35] truncate">
              {ownerProfile.name}
            </div>
            <div className="text-[0.74rem] text-[#718078]">
              Age {ownerProfile.age} · {vehicles.length} Vehicles
            </div>
          </div>
        </div>
        <span className="material-symbols-outlined text-[16px] text-[#075C35] shrink-0">
          edit
        </span>
      </button>
    </div>
  );

  return (
    <div className="app-scenic-bg min-h-screen lg:grid lg:grid-cols-[262px_1fr] flex flex-col text-[#17251C]">
      <aside className="hidden lg:flex glass-sidebar flex-col p-4 sticky top-0 h-screen overflow-y-auto">
        {navContent}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[262px] glass-sidebar h-full p-4 overflow-y-auto">
            {navContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 glass-topbar px-5 md:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open owner menu"
              className="lg:hidden w-9 h-9 rounded-full bg-[#F7F9F4] border border-[#E5EAE5] flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>
            <h1 className="font-headline text-[1.1rem] font-bold tracking-[-0.02em] text-[#17251C] truncate">
              {t(OWNER_TABS.find((tab) => tab.id === activeTab)?.key || 'ownerFleetDashboard')}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <LanguageSwitcher />
            <span className="px-3.5 py-1.5 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[13px] font-semibold">
              {t('ownerTotalRevenue')}: ₹{totalRevenue.toLocaleString('en-IN')}
            </span>
          </div>
        </header>

        <main className="flex-1 p-5 md:p-7 flex flex-col gap-6 w-full">
          {/* Owner Profile Card (Shown on Fleet Dashboard) */}
          {activeTab === 'fleet' && (
            <>
              <section className="glass-card p-6 flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="w-14 h-14 rounded-2xl bg-[#E9F5EA] text-[#075C35] flex items-center justify-center font-headline text-[22px] font-bold overflow-hidden shrink-0">
                      {ownerProfile.avatar ? (
                        <img
                          src={ownerProfile.avatar}
                          alt={ownerProfile.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        ownerProfile.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                      )}
                    </span>
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E9F5EA] text-[#075C35] text-[11px] font-semibold">
                        Verified Equipment Owner
                      </span>
                      <h2 className="font-headline text-[22px] font-bold text-[#17251C] mt-1">
                        {ownerProfile.name}
                      </h2>
                      <p className="text-[14px] text-[#718078]">
                        Age: <strong>{ownerProfile.age} yrs</strong> · Contact: {ownerProfile.phone}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('register')}
                    className="px-5 py-2.5 rounded-full bg-[#075C35] text-white font-label text-[13px] font-semibold hover:bg-[#16834B] transition-colors"
                  >
                    + Register Machinery
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E5EAE5]">
                  <div className="p-4 rounded-xl bg-[#F7F9F4]">
                    <div className="text-[12px] font-semibold text-[#718078]">
                      Total Vehicles Owned
                    </div>
                    <div className="font-headline text-[24px] font-bold text-[#075C35] tabular-nums mt-1">
                      {vehicles.length} Vehicles
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F7F9F4]">
                    <div className="text-[12px] font-semibold text-[#718078]">
                      Service Locations Provided
                    </div>
                    <div className="font-title text-[14px] font-semibold text-[#17251C] mt-1">
                      {ownerProfile.location}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F7F9F4]">
                    <div className="text-[12px] font-semibold text-[#718078]">Total Revenue</div>
                    <div className="font-headline text-[24px] font-bold text-[#075C35] tabular-nums mt-1">
                      ₹{totalRevenue.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </section>

              <section className="glass-card overflow-x-auto">
                <div className="p-5 border-b border-[#E5EAE5] flex items-center justify-between">
                  <h3 className="font-title text-[17px] font-bold text-[#17251C]">
                    Registered Fleet ({vehicles.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('status')}
                    className="text-[13px] font-semibold text-[#075C35] hover:underline"
                  >
                    Manage Vehicle Status →
                  </button>
                </div>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                      <th className="py-3 px-4">Vehicle Name</th>
                      <th className="py-3 px-4">Category &amp; Power</th>
                      <th className="py-3 px-4">Service Location</th>
                      <th className="py-3 px-4">Rate</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                    {vehicles.map((v) => (
                      <tr key={v.id}>
                        <td className="py-3.5 px-4 font-semibold text-[#17251C]">{v.name}</td>
                        <td className="py-3.5 px-4 text-[#718078]">
                          {v.category} · {v.horsepower}
                        </td>
                        <td className="py-3.5 px-4">{v.serviceLocation}</td>
                        <td className="py-3.5 px-4 tabular-nums">₹{v.ratePerHour}/hr</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-3 py-1 rounded-full text-[12px] font-semibold ${
                              v.status === 'Available'
                                ? 'bg-[#E9F5EA] text-[#075C35]'
                                : 'bg-[#FEF2F2] text-[#B91C1C]'
                            }`}
                          >
                            {v.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          )}

          {/* Register Machinery Tab */}
          {activeTab === 'register' && (
            <section className="glass-card p-6 max-w-4xl flex flex-col gap-5">
              <div>
                <h2 className="font-headline text-[22px] font-bold text-[#17251C]">
                  Register New Machinery
                </h2>
                <p className="text-[14px] text-[#718078]">
                  Provide complete rental details, service location, pricing, and a vehicle photo.
                </p>
              </div>

              <form
                onSubmit={handleRegisterMachinery}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {/* Vehicle Photo Upload & Preview */}
                <div className="sm:col-span-2 lg:col-span-3 p-4 rounded-xl bg-[#F7F9F4] border border-[#E5EAE5] flex flex-wrap items-center gap-4">
                  <div className="w-32 h-24 rounded-xl bg-[#E9F5EA] border border-[#16834B]/20 overflow-hidden flex items-center justify-center shrink-0">
                    {newImage ? (
                      <img
                        src={newImage}
                        alt="Vehicle preview"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-[32px] text-[#075C35]">
                        agriculture
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-[220px] flex flex-col gap-2">
                    <label className="text-[12px] font-semibold text-[#17251C]">
                      Vehicle Picture (Upload Photo or Paste Image URL)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="cursor-pointer px-4 py-2 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[12px] font-semibold hover:bg-[#D7ECD9]">
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="url"
                        value={newImage}
                        onChange={(e) => setNewImage(e.target.value)}
                        placeholder="Or paste image URL..."
                        className="flex-1 min-w-[180px] rounded-xl border border-[#E5EAE5] bg-white px-3 py-1.5 text-[13px]"
                      />
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Vehicle / Machinery Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Kubota MU5501 Tractor"
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Registration / Plate No.
                  </label>
                  <input
                    type="text"
                    value={newRegNo}
                    onChange={(e) => setNewRegNo(e.target.value)}
                    placeholder="KA-11-AG-4820"
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  >
                    <option>Tractor</option>
                    <option>Harvester</option>
                    <option>Rotavator</option>
                    <option>Power Tiller</option>
                    <option>Seed Drill</option>
                    <option>Cultivator</option>
                    <option>Sprayer</option>
                    <option>Thresher</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">Model Year</label>
                  <input
                    type="text"
                    value={newModelYear}
                    onChange={(e) => setNewModelYear(e.target.value)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px] tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Horsepower / Capacity
                  </label>
                  <input
                    type="text"
                    value={newHp}
                    onChange={(e) => setNewHp(e.target.value)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Fuel / Drive Type
                  </label>
                  <select
                    value={newFuel}
                    onChange={(e) => setNewFuel(e.target.value)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  >
                    <option>Diesel</option>
                    <option>PTO</option>
                    <option>Electric / Battery</option>
                    <option>3-Point Hitch</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Hourly Rate (₹/hr)
                  </label>
                  <input
                    type="number"
                    min={200}
                    value={newRate}
                    onChange={(e) => setNewRate(Number(e.target.value))}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px] tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Full-Day Rate (₹/day)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    value={newDailyRate}
                    onChange={(e) => setNewDailyRate(Number(e.target.value))}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px] tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Security Deposit (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newDeposit}
                    onChange={(e) => setNewDeposit(Number(e.target.value))}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px] tabular-nums"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Operator Included
                  </label>
                  <select
                    value={newOperator}
                    onChange={(e) => setNewOperator(e.target.value)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  >
                    <option value="Yes">Yes — Trained Operator Included</option>
                    <option value="No">No — Self-Drive Only</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Service Location (Where Provided)
                  </label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Mandya, Maddur"
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Service Radius (km)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={newRadius}
                    onChange={(e) => setNewRadius(Number(e.target.value))}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px] tabular-nums"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3 flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Equipment Description &amp; Features
                  </label>
                  <textarea
                    rows={2}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>

                <label className="sm:col-span-2 lg:col-span-3 flex items-center gap-2.5 text-[13px] font-medium text-[#17251C]">
                  <input
                    type="checkbox"
                    checked={rcVerified}
                    onChange={(e) => setRcVerified(e.target.checked)}
                    className="rounded border-[#E5EAE5] text-[#075C35] focus:ring-[#16834B]"
                  />
                  <span>RC Book, Insurance &amp; Safety Inspection Valid for Rental</span>
                </label>

                <div className="sm:col-span-2 lg:col-span-3 pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-[#075C35] text-white font-label text-[14px] font-semibold hover:bg-[#16834B] transition-colors"
                  >
                    Register Machinery
                  </button>
                </div>
              </form>

              {registeredMsg && (
                <div className="p-4 rounded-xl bg-[#E9F5EA] text-[#075C35] text-[14px] font-semibold">
                  ✓ {registeredMsg}
                </div>
              )}
            </section>
          )}

          {/* Total Revenue Tab */}
          {activeTab === 'revenue' && (
            <>
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">Total Revenue</div>
                  <div className="font-headline text-[28px] font-bold text-[#075C35] tabular-nums mt-1">
                    ₹{totalRevenue.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">Total Hours Billed</div>
                  <div className="font-headline text-[28px] font-bold text-[#17251C] tabular-nums mt-1">
                    {totalHours} hrs
                  </div>
                </div>
                <div className="glass-card p-5">
                  <div className="text-[12px] font-semibold text-[#718078]">Active Fleet Units</div>
                  <div className="font-headline text-[28px] font-bold text-[#17251C] tabular-nums mt-1">
                    {vehicles.length}
                  </div>
                </div>
              </section>

              <section className="glass-card overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                      <th className="py-3.5 px-4">Vehicle</th>
                      <th className="py-3.5 px-4">Location</th>
                      <th className="py-3.5 px-4">Hours Worked</th>
                      <th className="py-3.5 px-4">Rate</th>
                      <th className="py-3.5 px-4">Revenue Earned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                    {vehicles.map((v) => (
                      <tr key={v.id}>
                        <td className="py-3.5 px-4 font-semibold">{v.name}</td>
                        <td className="py-3.5 px-4">{v.serviceLocation}</td>
                        <td className="py-3.5 px-4 tabular-nums">{v.hoursWorked} hrs</td>
                        <td className="py-3.5 px-4 tabular-nums">₹{v.ratePerHour}/hr</td>
                        <td className="py-3.5 px-4 font-bold text-[#075C35] tabular-nums">
                          ₹{v.revenue.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          )}

          {/* Vehicle Used History Tab */}
          {activeTab === 'history' && (
            <section className="glass-card overflow-x-auto">
              <div className="p-5 border-b border-[#E5EAE5] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-title text-[17px] font-bold text-[#17251C]">
                    Vehicle Used History &amp; Payment Records
                  </h2>
                  <p className="text-[13px] text-[#718078]">
                    Complete log of who used each vehicle, field work done, hours, and payment
                    status.
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-full bg-[#F7F9F4] border border-[#E5EAE5]">
                  {(['All', 'Paid', 'Pending'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setHistoryFilter(f)}
                      className={`px-3.5 py-1 rounded-full font-label text-[12px] font-semibold transition-colors ${
                        historyFilter === f
                          ? 'bg-[#075C35] text-white'
                          : 'text-[#718078] hover:text-[#17251C]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                    <th className="py-3.5 px-4">Usage ID</th>
                    <th className="py-3.5 px-4">Vehicle &amp; Reg No.</th>
                    <th className="py-3.5 px-4">Used By (Farmer)</th>
                    <th className="py-3.5 px-4">Location &amp; Crop Work</th>
                    <th className="py-3.5 px-4">Date &amp; Slot</th>
                    <th className="py-3.5 px-4">Hours</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                  {usageHistory.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3.5 px-4 font-mono text-[12px] text-[#718078]">{u.id}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#17251C]">{u.vehicleName}</div>
                        <div className="text-[12px] text-[#718078]">{u.regNo}</div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#17251C]">{u.farmerName}</td>
                      <td className="py-3.5 px-4">
                        <div>{u.location}</div>
                        <div className="text-[12px] text-[#718078]">{u.cropWork}</div>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-[13px]">{u.dateSlot}</td>
                      <td className="py-3.5 px-4 tabular-nums">{u.hoursUsed} hrs</td>
                      <td className="py-3.5 px-4 font-bold text-[#075C35] tabular-nums">
                        ₹{u.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-[12px] font-semibold ${
                            u.paymentStatus === 'Paid'
                              ? 'bg-[#E9F5EA] text-[#075C35]'
                              : 'bg-[#FFFBEB] text-[#B45309]'
                          }`}
                        >
                          {u.paymentStatus}
                        </span>
                        <div className="text-[11px] text-[#718078] mt-0.5">{u.paymentRef}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* Review and Feedback Tab */}
          {activeTab === 'reviews' && (
            <section className="flex flex-col gap-4">
              {OWNER_REVIEWS.map((r) => (
                <article key={r.id} className="glass-card p-6 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-title text-[16px] font-bold text-[#17251C]">
                        {r.farmer} · <span className="text-[#075C35]">{r.vehicle}</span>
                      </div>
                      <div className="text-[12px] text-[#718078]">{r.date}</div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#FFFBEB] text-[#B45309] font-semibold text-[13px]">
                      {'★'.repeat(r.rating)} ({r.rating}.0)
                    </span>
                  </div>
                  <p className="text-[14px] text-[#17251C]/90">{r.comment}</p>
                </article>
              ))}
            </section>
          )}

          {/* Status of Vehicle Tab (Maintenance Toggle Only) */}
          {activeTab === 'status' && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vehicles.map((v) => (
                <article
                  key={v.id}
                  className="glass-card p-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-title text-[16px] font-bold text-[#17251C]">{v.name}</h3>
                    <p className="text-[13px] text-[#718078]">
                      Location: {v.serviceLocation} · ₹{v.ratePerHour}/hr
                    </p>
                    <span
                      className={`mt-2 inline-block px-3 py-1 rounded-full text-[12px] font-semibold ${
                        v.status === 'Available'
                          ? 'bg-[#E9F5EA] text-[#075C35]'
                          : 'bg-[#FEF2F2] text-[#B91C1C]'
                      }`}
                    >
                      {v.status}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleMaintenanceStatus(v.id)}
                    className={`px-4 py-2 rounded-full font-label text-[12px] font-semibold transition-colors shrink-0 ${
                      v.status === 'Maintenance'
                        ? 'bg-[#E9F5EA] text-[#075C35] hover:bg-[#D7ECD9]'
                        : 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] hover:opacity-90'
                    }`}
                  >
                    {v.status === 'Maintenance' ? 'Mark Available' : 'Set Maintenance'}
                  </button>
                </article>
              ))}
            </section>
          )}
        </main>
      </div>

      {editProfileOpen && (
        <ProfileEditModal
          role="owner"
          onClose={() => setEditProfileOpen(false)}
          onSaved={(updated) => setOwnerProfile(updated)}
        />
      )}
    </div>
  );
};
