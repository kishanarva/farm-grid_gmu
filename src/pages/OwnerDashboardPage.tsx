import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { EQUIPMENT_LIST } from '../data/mockData';

type OwnerTab = 'fleet' | 'register' | 'revenue' | 'bookings' | 'reviews' | 'status';

interface OwnerVehicle {
  id: string;
  name: string;
  category: string;
  horsepower: string;
  ratePerHour: number;
  serviceLocation: string;
  status: 'Available' | 'On Field' | 'Maintenance';
  revenue: number;
  hoursWorked: number;
}

interface OwnerBooking {
  id: string;
  farmer: string;
  vehicle: string;
  location: string;
  dateSlot: string;
  amount: number;
  status: 'Confirmed' | 'Pending' | 'Completed';
}

const OWNER_TABS: { id: OwnerTab; icon: string; label: string }[] = [
  { id: 'fleet', icon: 'dashboard', label: 'Fleet Dashboard' },
  { id: 'register', icon: 'add_circle', label: 'Register Machinery' },
  { id: 'revenue', icon: 'payments', label: 'Total Revenue' },
  { id: 'bookings', icon: 'event_note', label: 'Booking' },
  { id: 'reviews', icon: 'star', label: 'Review and Feedback' },
  { id: 'status', icon: 'local_shipping', label: 'Status of Vehicle' },
];

const INITIAL_VEHICLES: OwnerVehicle[] = EQUIPMENT_LIST.slice(0, 5).map((eq, idx) => ({
  id: eq.id,
  name: eq.name,
  category: eq.categoryLabel,
  horsepower: eq.horsepower,
  ratePerHour: eq.pricePerHour,
  serviceLocation: eq.ownerVillage,
  status: eq.status === 'Booked Today' ? 'On Field' : 'Available',
  revenue: [18700, 12800, 32500, 6600, 14720][idx] ?? 8500,
  hoursWorked: [22, 16, 13, 12, 16][idx] ?? 10,
}));

const INITIAL_OWNER_BOOKINGS: OwnerBooking[] = [
  {
    id: 'OB-101',
    farmer: 'Ramesh Gowda',
    vehicle: 'Combine Harvester X9',
    location: 'Mandya North',
    dateSlot: 'Dec 03, 2026 · 10:00 AM',
    amount: 10000,
    status: 'Confirmed',
  },
  {
    id: 'OB-102',
    farmer: 'Lakshmi Devi',
    vehicle: 'Mahindra 575 DI Tractor',
    location: 'Srirangapatna',
    dateSlot: 'Dec 04, 2026 · 08:00 AM',
    amount: 3400,
    status: 'Pending',
  },
  {
    id: 'OB-103',
    farmer: 'Suresh Kulkarni',
    vehicle: 'Swaraj 744 FE Tractor',
    location: 'Maddur',
    dateSlot: 'Dec 01, 2026 · 02:00 PM',
    amount: 3200,
    status: 'Completed',
  },
];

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
  const [activeTab, setActiveTab] = useState<OwnerTab>('fleet');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [ownerProfile] = useState({
    name: 'Rajesh Patel',
    age: 42,
    serviceLocations: 'Mandya, Maddur, Srirangapatna, Pandavapura (25 km radius)',
    phone: '+91 98450 77889',
  });

  const [vehicles, setVehicles] = useState<OwnerVehicle[]>(INITIAL_VEHICLES);
  const [bookings, setBookings] = useState<OwnerBooking[]>(INITIAL_OWNER_BOOKINGS);

  // Register Machinery form state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Tractor');
  const [newHp, setNewHp] = useState('60 HP');
  const [newRate, setNewRate] = useState(900);
  const [newLocation, setNewLocation] = useState('Mandya North');
  const [registeredMsg, setRegisteredMsg] = useState('');

  const totalRevenue = vehicles.reduce((acc, v) => acc + v.revenue, 0);
  const totalHours = vehicles.reduce((acc, v) => acc + v.hoursWorked, 0);

  const cycleVehicleStatus = (id: string) => {
    const order: OwnerVehicle['status'][] = ['Available', 'On Field', 'Maintenance'];
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === id ? { ...v, status: order[(order.indexOf(v.status) + 1) % order.length] } : v
      )
    );
  };

  const handleRegisterMachinery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const item: OwnerVehicle = {
      id: `veh-${Date.now()}`,
      name: newName.trim(),
      category: newCategory,
      horsepower: newHp.trim() || '50 HP',
      ratePerHour: Number(newRate) || 850,
      serviceLocation: newLocation.trim() || 'Mandya',
      status: 'Available',
      revenue: 0,
      hoursWorked: 0,
    };
    setVehicles((prev) => [item, ...prev]);
    setRegisteredMsg(`${item.name} registered for ${item.serviceLocation}!`);
    setNewName('');
  };

  const updateBookingStatus = (id: string, status: OwnerBooking['status']) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  };

  const navContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-5">
        <Link to="/" className="flex items-center gap-2.5 px-2 py-1">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#E9F5EA] text-[#075C35]">
            <span className="material-symbols-outlined icon-filled text-[18px]">grid_view</span>
          </span>
          <span className="font-headline text-[20px] font-bold tracking-[-0.025em] text-[#17251C]">
            FarmGrid
          </span>
        </Link>

        <div className="flex flex-col gap-1.5">
          <div className="px-3 pb-1 text-[0.71rem] font-bold uppercase tracking-[0.05em] text-[#718078]">
            Owner Portal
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
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="mt-6 rounded-2xl bg-[#E9F5EA]/90 border border-[#16834B]/20 p-3.5">
        <div className="font-label text-[0.82rem] font-semibold text-[#075C35]">
          {ownerProfile.name}
        </div>
        <div className="text-[0.74rem] text-[#718078]">
          Age {ownerProfile.age} · {vehicles.length} Vehicles
        </div>
      </div>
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
              {OWNER_TABS.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>

          <span className="px-3.5 py-1.5 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[13px] font-semibold">
            Total Revenue: ₹{totalRevenue.toLocaleString('en-IN')}
          </span>
        </header>

        <main className="flex-1 p-5 md:p-7 flex flex-col gap-6 w-full">
          {/* Owner Profile Card (Shown on Fleet Dashboard) */}
          {activeTab === 'fleet' && (
            <>
              <section className="glass-card p-6 flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="w-14 h-14 rounded-2xl bg-[#E9F5EA] text-[#075C35] flex items-center justify-center font-headline text-[22px] font-bold">
                      {ownerProfile.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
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
                      {ownerProfile.serviceLocations}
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
                                : v.status === 'On Field'
                                ? 'bg-[#FFFBEB] text-[#B45309]'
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
            <section className="glass-card p-6 max-w-2xl flex flex-col gap-5">
              <div>
                <h2 className="font-headline text-[22px] font-bold text-[#17251C]">
                  Register New Machinery
                </h2>
                <p className="text-[14px] text-[#718078]">
                  Add a tractor, harvester, or implement and set the location where you can provide
                  it.
                </p>
              </div>

              <form onSubmit={handleRegisterMachinery} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-[#718078]">
                    Vehicle / Machinery Name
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
                  <label className="text-[12px] font-semibold text-[#718078]">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  >
                    <option>Tractor</option>
                    <option>Harvester</option>
                    <option>Rotavator</option>
                    <option>Sprayer</option>
                    <option>Thresher</option>
                  </select>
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
                    Service Location (Where You Provide Vehicle)
                  </label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="e.g. Mandya, Maddur"
                    className="rounded-xl border border-[#E5EAE5] bg-white px-4 py-2.5 text-[14px]"
                  />
                </div>
                <div className="sm:col-span-2 pt-2">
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

          {/* Booking Tab */}
          {activeTab === 'bookings' && (
            <section className="glass-card overflow-x-auto">
              <div className="p-5 border-b border-[#E5EAE5]">
                <h2 className="font-title text-[17px] font-bold text-[#17251C]">
                  Bookings for Your Vehicles
                </h2>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5EAE5] bg-[#F7F9F4] text-[12px] font-semibold text-[#718078]">
                    <th className="py-3.5 px-4">ID</th>
                    <th className="py-3.5 px-4">Farmer</th>
                    <th className="py-3.5 px-4">Vehicle</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4">Date &amp; Slot</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAE5] text-[14px]">
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td className="py-3.5 px-4 font-mono text-[12px]">{b.id}</td>
                      <td className="py-3.5 px-4 font-semibold">{b.farmer}</td>
                      <td className="py-3.5 px-4">{b.vehicle}</td>
                      <td className="py-3.5 px-4">{b.location}</td>
                      <td className="py-3.5 px-4 tabular-nums">{b.dateSlot}</td>
                      <td className="py-3.5 px-4 tabular-nums font-semibold">
                        ₹{b.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-[12px] font-semibold ${
                            b.status === 'Pending'
                              ? 'bg-[#FFFBEB] text-[#B45309]'
                              : 'bg-[#E9F5EA] text-[#075C35]'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {b.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(b.id, 'Confirmed')}
                            className="px-3.5 py-1.5 rounded-full bg-[#075C35] text-white text-[12px] font-semibold"
                          >
                            Accept
                          </button>
                        )}
                        {b.status === 'Confirmed' && (
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(b.id, 'Completed')}
                            className="px-3.5 py-1.5 rounded-full border border-[#E5EAE5] text-[12px] font-semibold hover:border-[#075C35]"
                          >
                            Mark Completed
                          </button>
                        )}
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

          {/* Status of Vehicle Tab */}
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
                          : v.status === 'On Field'
                          ? 'bg-[#FFFBEB] text-[#B45309]'
                          : 'bg-[#FEF2F2] text-[#B91C1C]'
                      }`}
                    >
                      {v.status}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => cycleVehicleStatus(v.id)}
                    className="px-4 py-2 rounded-full border border-[#E5EAE5] bg-white font-label text-[12px] font-semibold hover:border-[#16834B] hover:text-[#075C35] transition-colors shrink-0"
                  >
                    Switch Status
                  </button>
                </article>
              ))}
            </section>
          )}
        </main>
      </div>
    </div>
  );
};
