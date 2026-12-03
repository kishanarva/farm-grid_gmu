import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/PublicNavbar';
import { EQUIPMENT_LIST, HERO_TRACTOR_IMAGE } from '../data/mockData';

export const LandingPage: React.FC = () => {
  const [showDemoModal, setShowDemoModal] = useState(false);
  const featuredEquipment = EQUIPMENT_LIST.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <PublicNavbar />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-light-surface-container-low">
          <div className="absolute inset-0">
            <img
              src={HERO_TRACTOR_IMAGE}
              alt="Green agricultural tractor operating in a sunlit crop field"
              className="w-full h-full object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-light-surface via-light-surface/95 to-light-surface/10" />
          </div>

          <div className="relative z-10 max-w-[1280px] mx-auto px-page-margin py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-primary text-balance">
                Smarter Farming Starts With Shared Resources.
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                Connect with nearby agricultural equipment owners, book machinery effortlessly and
                manage your farming operations through intelligent scheduling.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-2">
                <Link
                  to="/equipment"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span>Get Started</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setShowDemoModal(true)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
                >
                  <span
                    className="material-symbols-outlined icon-filled text-[20px] text-light-primary"
                    aria-hidden="true"
                  >
                    play_circle
                  </span>
                  <span>Watch Demo</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-4">
                <div className="flex items-center gap-2 text-light-on-surface">
                  <span
                    className="material-symbols-outlined icon-filled text-[20px] text-light-primary"
                    aria-hidden="true"
                  >
                    groups
                  </span>
                  <span className="font-label text-label-md tabular-nums">10K+ Happy Farmers</span>
                </div>
                <div className="flex items-center gap-2 text-light-on-surface">
                  <span
                    className="material-symbols-outlined icon-filled text-[20px] text-light-primary"
                    aria-hidden="true"
                  >
                    verified_user
                  </span>
                  <span className="font-label text-label-md">Verified Equipment</span>
                </div>
                <div className="flex items-center gap-2 text-light-on-surface">
                  <span
                    className="material-symbols-outlined icon-filled text-[20px] text-light-primary"
                    aria-hidden="true"
                  >
                    shield
                  </span>
                  <span className="font-label text-label-md">Secure &amp; Trusted</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start xl:items-center justify-between gap-gutter-lg lg:min-h-[340px]">
              <Link
                to="/priority-queue"
                className="w-full sm:w-64 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-lg p-5 flex flex-col gap-3 lg:self-start hover:border-light-primary transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-accent-container text-on-accent-container">
                    <span
                      className="material-symbols-outlined icon-filled text-[26px]"
                      aria-hidden="true"
                    >
                      partly_cloudy_day
                    </span>
                  </span>
                  <div>
                    <div className="font-headline text-headline-md text-light-on-surface tabular-nums">
                      28°C
                    </div>
                    <div className="text-body-md text-light-on-surface-variant">Partly Cloudy</div>
                  </div>
                </div>
                <div className="pt-2 border-t border-light-outline-variant/40 flex items-center justify-between text-light-on-surface">
                  <span className="font-label text-label-md">Rain in 2 days</span>
                  <span
                    className="material-symbols-outlined text-[18px] text-light-primary"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </div>
              </Link>

              <Link
                to="/equipment"
                className="w-full sm:w-64 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-lg p-5 flex items-center gap-4 lg:self-end hover:border-light-primary transition-colors"
              >
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-success-container text-on-success-container shrink-0">
                  <span
                    className="material-symbols-outlined icon-filled text-[26px]"
                    aria-hidden="true"
                  >
                    agriculture
                  </span>
                </span>
                <div className="flex flex-col gap-1 min-w-0">
                  <h2 className="font-label text-label-md text-light-on-surface-variant">
                    Available Nearby
                  </h2>
                  <div className="font-title text-title-md text-light-on-surface tabular-nums">
                    42 Tractors
                  </div>
                  <div className="flex items-center justify-between gap-2 text-light-on-surface-variant">
                    <span className="text-body-md tabular-nums">18 Harvesters</span>
                    <span
                      className="material-symbols-outlined text-[16px] text-light-primary"
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section>

        <section id="equipment" className="max-w-[1280px] mx-auto px-page-margin py-section">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-8">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Nearby Equipment Ready to Book
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                Verified machinery from trusted local owners with transparent hourly pricing.
              </p>
            </div>
            <Link
              to="/equipment"
              className="inline-flex items-center gap-1.5 text-light-primary font-label text-label-lg hover:underline"
            >
              <span>View All Equipment</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {featuredEquipment.map((item) => (
              <article
                key={item.id}
                className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm overflow-hidden flex flex-col"
              >
                <div className="p-4 pb-0">
                  <div className="w-full h-48 rounded-lg bg-light-surface-container-low overflow-hidden">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-title text-title-lg text-light-on-surface">{item.name}</h3>
                      <p className="text-body-md text-light-on-surface-variant tabular-nums">
                        {item.specs}
                      </p>
                    </div>
                    <span className="font-title text-title-md text-light-primary tabular-nums shrink-0">
                      ₹{item.pricePerHour.toLocaleString('en-IN')}/hr
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-light-on-surface-variant">
                    <span
                      className="material-symbols-outlined icon-filled text-[18px] text-accent"
                      aria-hidden="true"
                    >
                      star
                    </span>
                    <span className="font-label text-label-md text-light-on-surface tabular-nums">
                      {item.rating}
                    </span>
                    <span className="text-body-md tabular-nums">({item.reviews} reviews)</span>
                  </div>
                </div>
                <footer className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-light-outline-variant/30">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container">
                    <span
                      className="material-symbols-outlined icon-filled text-[15px]"
                      aria-hidden="true"
                    >
                      verified
                    </span>
                    <span className="font-label text-label-md">{item.status}</span>
                  </span>
                  <Link
                    to={`/equipment/${item.id}`}
                    className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change"
                  >
                    Book Now
                  </Link>
                </footer>
              </article>
            ))}
          </div>
        </section>

        <section
          id="how-it-works"
          className="bg-light-surface-container-low border-t border-light-outline-variant/40"
        >
          <div className="max-w-[1280px] mx-auto px-page-margin py-section">
            <div className="max-w-2xl mb-10 flex flex-col gap-2">
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Built for Modern Farm Scheduling
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                Reserve shared machinery around local weather windows and keep every field operation
                on track.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <article className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-success-container text-on-success-container">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    search
                  </span>
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface">
                  Find Nearby Machinery
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Filter verified tractors, harvesters, and rotavators by distance, horsepower, and
                  hourly rate.
                </p>
              </article>

              <article className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-accent-container text-on-accent-container">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    wb_sunny
                  </span>
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface">
                  Weather-Smart Windows
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Spot upcoming rainfall alerts and lock in harvester slots before peak regional
                  demand hits.
                </p>
              </article>

              <article className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-success-container text-on-success-container">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    event_available
                  </span>
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface">
                  Instant Confirmed Booking
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Coordinate operator arrival times, track active hours, and settle transparent
                  digital payments.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer
        id="about"
        className="bg-light-surface-container-lowest border-t border-light-outline-variant/40"
      >
        <div className="max-w-[1280px] mx-auto px-page-margin py-8 flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined icon-filled text-[18px]" aria-hidden="true">
                eco
              </span>
            </span>
            <span className="font-headline text-title-md text-light-primary">FarmGrid</span>
          </div>
          <p className="text-body-md text-light-on-surface-variant">
            © 2026 FarmGrid. Shared agricultural equipment &amp; smart scheduling.
          </p>
        </div>
      </footer>

      {showDemoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-light-surface-container-lowest p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                FarmGrid Smart Scheduling Demo
              </h3>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="w-8 h-8 rounded-full hover:bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <p className="text-body-md text-light-on-surface-variant">
              Explore how FarmGrid combines weather-risk AI scoring, conflict detection, and
              autonomous schedule healing in real time.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/priority-queue"
                onClick={() => setShowDemoModal(false)}
                className="p-3 rounded-lg bg-light-surface-container-low hover:bg-light-surface-container flex items-center gap-2 font-label text-label-md text-light-primary"
              >
                <span className="material-symbols-outlined text-[18px]">format_list_numbered</span>
                <span>Priority Queue</span>
              </Link>
              <Link
                to="/schedule-healing"
                onClick={() => setShowDemoModal(false)}
                className="p-3 rounded-lg bg-light-surface-container-low hover:bg-light-surface-container flex items-center gap-2 font-label text-label-md text-light-primary"
              >
                <span className="material-symbols-outlined text-[18px]">healing</span>
                <span>Schedule Healing</span>
              </Link>
              <Link
                to="/master-schedule"
                onClick={() => setShowDemoModal(false)}
                className="p-3 rounded-lg bg-light-surface-container-low hover:bg-light-surface-container flex items-center gap-2 font-label text-label-md text-light-primary"
              >
                <span className="material-symbols-outlined text-[18px]">view_timeline</span>
                <span>Master Schedule</span>
              </Link>
              <Link
                to="/voice-assistant"
                onClick={() => setShowDemoModal(false)}
                className="p-3 rounded-lg bg-light-surface-container-low hover:bg-light-surface-container flex items-center gap-2 font-label text-label-md text-light-primary"
              >
                <span className="material-symbols-outlined text-[18px]">mic</span>
                <span>Voice AI</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

