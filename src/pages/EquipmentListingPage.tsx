import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/PublicNavbar';
import { DashboardLayout } from '../components/DashboardLayout';
import { getSharedEquipment } from '../utils/session';

const CATEGORIES = [
  { id: 'all', label: 'All Equipment (11)' },
  { id: 'tractor', label: 'Tractors' },
  { id: 'harvester', label: 'Harvesters' },
  { id: 'rotavator', label: 'Rotavators' },
  { id: 'power-tiller', label: 'Power Tillers' },
  { id: 'seed-drill', label: 'Seed Drills' },
  { id: 'cultivator', label: 'Cultivators' },
  { id: 'sprayer', label: 'Sprayers' },
  { id: 'thresher', label: 'Threshers' },
];

export const EquipmentListingPage: React.FC<{ inDashboard?: boolean }> = ({
  inDashboard = false,
}) => {
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [maxDistance, setMaxDistance] = useState<string>('15');
  const [priceFilter, setPriceFilter] = useState<string>('any');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');

  const [equipmentList, setEquipmentList] = useState(() => getSharedEquipment());

  useEffect(() => {
    const handleSync = () => setEquipmentList(getSharedEquipment());
    window.addEventListener('farmgrid:data-updated', handleSync);
    return () => window.removeEventListener('farmgrid:data-updated', handleSync);
  }, []);

  const filtered = useMemo(() => {
    return equipmentList.filter((item) => {
      if (selectedCat !== 'all' && item.category !== selectedCat) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${item.name} ${item.categoryLabel} ${item.owner} ${item.specs}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (item.distanceKm > Number(maxDistance)) return false;
      if (priceFilter === 'under900' && item.pricePerHour >= 900) return false;
      if (priceFilter === '900to2500' && (item.pricePerHour < 900 || item.pricePerHour > 2500))
        return false;
      if (availabilityFilter === 'available' && item.status !== 'Available') return false;
      return true;
    });
  }, [equipmentList, selectedCat, search, maxDistance, priceFilter, availabilityFilter]);

  const detailBase = inDashboard ? '/farmer-equipment' : '/equipment';

  const content = (
    <div className={inDashboard ? 'flex flex-col gap-gutter-xl' : 'flex-1 max-w-[1280px] w-full mx-auto px-page-margin py-8 flex flex-col gap-gutter-xl'}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Find Agricultural Equipment
            </h1>
            <p className="text-body-lg text-light-on-surface-variant">
              Browse verified tractors, combine harvesters, and rotavators near Mandya, Karnataka.
            </p>
          </div>

          <div className="relative w-full md:w-96">
            <span
              className="material-symbols-outlined text-[20px] text-light-outline absolute left-4 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Mahindra, Harvester, Rotavator..."
              className="w-full pl-11 pr-4 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:ring-2 focus:ring-light-primary focus:border-light-primary"
            />
          </div>
        </div>

        <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCat === cat.id;
              const label =
                cat.id === 'all' ? `All Equipment (${equipmentList.length})` : cat.label;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCat(cat.id)}
                  className={`px-4 py-2 rounded-full font-label text-label-md transition-colors duration-state-change ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by location"
              value={maxDistance}
              onChange={(e) => setMaxDistance(e.target.value)}
              className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-4 py-2 text-label-md font-label text-light-on-surface"
            >
              <option value="15">Within 15 km</option>
              <option value="5">Within 5 km</option>
              <option value="30">Within 30 km</option>
            </select>

            <select
              aria-label="Filter by hourly price"
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-4 py-2 text-label-md font-label text-light-on-surface"
            >
              <option value="any">Any Price</option>
              <option value="under900">Under ₹900/hr</option>
              <option value="900to2500">₹900 – ₹2,500/hr</option>
            </select>

            <select
              aria-label="Filter by availability"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-4 py-2 text-label-md font-label text-light-on-surface"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available Now</option>
            </select>
          </div>
        </section>

        {filtered.length === 0 ? (
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-12 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[40px] text-light-outline">
              search_off
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">
              No equipment matches your filters
            </h2>
            <button
              type="button"
              onClick={() => {
                setSelectedCat('all');
                setSearch('');
                setMaxDistance('30');
                setPriceFilter('any');
                setAvailabilityFilter('all');
              }}
              className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm overflow-hidden flex flex-col"
              >
                <div className="p-4 pb-0">
                  <div className="w-full h-48 rounded-lg bg-light-surface-container-low overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-title text-title-lg text-light-on-surface">{item.name}</h2>
                      <p className="text-body-md text-light-on-surface-variant tabular-nums">
                        {item.specs}
                      </p>
                    </div>
                    <span className="font-title text-title-md text-light-primary tabular-nums shrink-0">
                      ₹{item.pricePerHour.toLocaleString('en-IN')}/hr
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-body-md text-light-on-surface-variant">
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="material-symbols-outlined icon-filled text-[18px] text-accent"
                        aria-hidden="true"
                      >
                        star
                      </span>
                      <span className="font-label text-label-md text-light-on-surface tabular-nums">
                        {item.rating}
                      </span>
                      <span className="tabular-nums">({item.reviews})</span>
                    </span>
                    <span>Owner: {item.owner}</span>
                  </div>
                </div>
                <footer className="px-5 pb-5 pt-3 border-t border-light-outline-variant/30 flex items-center justify-between gap-2">
                  <span
                    className={`px-3 py-1 rounded-full font-label text-label-md ${
                      item.status === 'Available'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {item.status}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`${detailBase}/${item.id}`}
                      className="px-4 py-2 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                    >
                      View Details
                    </Link>
                    <Link
                      to={`${detailBase}/${item.id}`}
                      className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                    >
                      Book Now
                    </Link>
                  </div>
                </footer>
              </article>
            ))}
          </section>
        )}
    </div>
  );

  if (inDashboard) {
    return <DashboardLayout title="Browse Equipment">{content}</DashboardLayout>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <PublicNavbar />
      <main className="flex-1">{content}</main>
    </div>
  );
};

