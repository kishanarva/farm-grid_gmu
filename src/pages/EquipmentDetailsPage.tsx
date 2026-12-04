import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PublicNavbar } from '../components/PublicNavbar';
import { DashboardLayout } from '../components/DashboardLayout';
import {
  addFarmerBooking,
  getLoggedInFarmer,
  getSharedEquipment,
  setEquipmentStatus,
} from '../utils/session';

export const EquipmentDetailsPage: React.FC<{ inDashboard?: boolean }> = ({
  inDashboard = false,
}) => {
  const { id } = useParams<{ id: string }>();
  const [allEquipment, setAllEquipment] = useState(() => getSharedEquipment());
  const item = allEquipment.find((e) => e.id === id) || allEquipment[0];

  const [hours, setHours] = useState(4);
  const [date, setDate] = useState(() =>
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [slot, setSlot] = useState('08:00 AM – 12:00 PM');
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    const handleSync = () => setAllEquipment(getSharedEquipment());
    window.addEventListener('farmgrid:data-updated', handleSync);
    return () => window.removeEventListener('farmgrid:data-updated', handleSync);
  }, []);

  const totalCost = hours * item.pricePerHour;

  const handleConfirmBooking = () => {
    if (booked || item.status !== 'Available') return;
    const farmerName = getLoggedInFarmer();
    addFarmerBooking({
      id: `bk-${Date.now()}`,
      farmerName,
      equipmentName: item.name,
      image: item.image,
      dateLabel: `${date} · ${slot} (${hours} hrs · ₹${totalCost.toLocaleString('en-IN')})`,
      status: 'Confirmed',
    });
    setEquipmentStatus(item.id, 'Booked Today');
    setAllEquipment(getSharedEquipment());
    window.dispatchEvent(new CustomEvent('farmgrid:data-updated'));
    setBooked(true);
  };

  const backPath = inDashboard ? '/farmer-equipment' : '/equipment';

  const content = (
    <div className={inDashboard ? 'flex flex-col gap-6' : 'flex-1 max-w-[1280px] w-full mx-auto px-page-margin py-8 flex flex-col gap-6'}>
      {!inDashboard && (
        <Link
          to={backPath}
          className="inline-flex items-center gap-1.5 text-light-primary font-label text-label-md hover:underline w-fit"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>Back to Equipment Listing</span>
        </Link>
      )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="rounded-xl overflow-hidden bg-light-surface-container-low border border-light-outline-variant/60 h-80">
              <img
                src={item.image}
                alt={item.name}
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                    {item.categoryLabel} · {item.status}
                  </span>
                  <h1 className="font-headline text-headline-lg text-light-on-surface mt-2">
                    {item.name}
                  </h1>
                  <p className="text-body-md text-light-on-surface-variant">{item.specs}</p>
                </div>
                <div className="text-right">
                  <div className="font-headline text-headline-md text-light-primary tabular-nums">
                    ₹{item.pricePerHour.toLocaleString('en-IN')}/hr
                  </div>
                  <div className="text-label-md text-light-on-surface-variant">
                    ★ {item.rating} ({item.reviews} reviews)
                  </div>
                </div>
              </div>

              <p className="text-body-lg text-light-on-surface">{item.description}</p>

              <div className="flex flex-wrap gap-2 pt-2">
                {item.features.map((f) => (
                  <span
                    key={f}
                    className="px-3 py-1.5 rounded-full bg-light-surface-container-low text-label-md font-label text-light-on-surface"
                  >
                    {f}
                  </span>
                ))}
              </div>

              <div className="pt-4 border-t border-light-outline-variant/40 flex items-center justify-between">
                <div>
                  <div className="text-label-sm text-light-on-surface-variant">Verified Owner</div>
                  <div className="font-title text-title-md text-light-on-surface">
                    {item.owner} · {item.ownerVillage}
                  </div>
                </div>
                <Link
                  to="/master-schedule"
                  className="text-light-primary font-label text-label-md hover:underline"
                >
                  View Master Schedule →
                </Link>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm p-6 flex flex-col gap-5 sticky top-24">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Book This Equipment
            </h2>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md">Select Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-lg border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md">Time Window</label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="rounded-lg border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
              >
                <option>06:00 AM – 10:00 AM</option>
                <option>08:00 AM – 12:00 PM</option>
                <option>02:00 PM – 06:00 PM</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md">Duration (Hours): {hours} hrs</label>
              <input
                type="range"
                min={2}
                max={12}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="accent-light-primary"
              />
            </div>

            <div className="p-4 rounded-xl bg-light-surface-container-low flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface">Estimated Total</span>
              <span className="font-headline text-headline-md text-light-primary tabular-nums">
                ₹{totalCost.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="button"
              disabled={item.status !== 'Available' || booked}
              onClick={handleConfirmBooking}
              className="w-full py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {booked
                ? 'Booking Confirmed ✓'
                : item.status !== 'Available'
                ? `Unavailable (${item.status})`
                : 'Confirm Smart Booking'}
            </button>

            {booked && (
              <div className="p-4 rounded-xl bg-success-container text-on-success-container text-body-md flex flex-col gap-2">
                <span>
                  Booked <strong>{item.name}</strong> for {date} ({slot}).
                </span>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link to="/bookings" className="underline font-semibold">
                    View in Booking →
                  </Link>
                  <Link to="/booking-status" className="underline font-semibold">
                    Track Booking Status →
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>
    </div>
  );

  if (inDashboard) {
    return (
      <DashboardLayout
        title={item.name}
        backTo={{ label: 'Back to Browse Equipment', to: '/farmer-equipment' }}
      >
        {content}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <PublicNavbar />
      <main className="flex-1">{content}</main>
    </div>
  );
};

