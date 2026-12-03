import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/PublicNavbar';
import { EQUIPMENT_LIST } from '../data/mockData';

export const LandingPage: React.FC = () => {
  const [showDemoModal, setShowDemoModal] = useState(false);
  const featuredEquipment = EQUIPMENT_LIST.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F4] text-[#17251C]">
      <PublicNavbar transparent />

      <main className="flex-1 p-0">
        {/* Full-Screen Edge-to-Edge Scenic Hero */}
        <section className="hero-scenic-bg w-full min-h-[calc(100vh-68px)] flex flex-col items-center justify-start pt-16 md:pt-24 pb-12 px-5 text-center">
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-5 pop-in-3d">
            <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#E9F5EA] text-[#075C35] border border-[#16834B]/15 font-label text-[0.76rem] font-semibold">
              Smart Resource Coordination
            </span>

            <h1 className="font-display text-[36px] md:text-[54px] font-bold leading-[1.1] tracking-[-0.03em] text-[#17251C] text-balance">
              Every Farm Gets the{' '}
              <span className="text-[#34BD4B] block sm:inline">Right Resource, On Time</span>
            </h1>

            <p className="font-body text-[15px] md:text-[17px] text-[#718078] max-w-2xl leading-[1.6] text-pretty">
              FarmGrid intelligently matches farmers with tractors, harvesters, irrigation
              equipment, transport, storage, and skilled labour—fairly and transparently.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/farmer-dashboard"
                className="inline-flex items-center justify-center gap-2.5 pl-6 pr-3 py-3 rounded-full bg-[#121413] text-[#FFFFFF] font-label text-[0.88rem] font-semibold shadow-md hover:bg-[#075C35] hover:-translate-y-[1px] transition-all duration-state-change"
              >
                <span>Get Started</span>
                <span className="w-6 h-6 rounded-full bg-[#FFFFFF] text-[#121413] inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setShowDemoModal(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#FFFFFF]/95 text-[#17251C] border border-[#E5EAE5] font-label text-[0.88rem] font-semibold hover:border-[#16834B] hover:text-[#075C35] hover:-translate-y-[1px] transition-all duration-state-change"
              >
                <span>See How It Works</span>
              </button>
            </div>
          </div>
        </section>

        {/* Nearby Equipment Section */}
        <section id="equipment" className="max-w-[1280px] mx-auto px-5 md:px-6 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="flex flex-col gap-1">
              <span className="inline-flex w-fit px-3 py-1 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[0.76rem] font-semibold">
                Verified Fleet
              </span>
              <h2 className="font-headline text-[28px] md:text-[32px] font-bold text-[#17251C]">
                Nearby Equipment Ready to Book
              </h2>
              <p className="font-body text-[15px] text-[#718078]">
                Verified machinery from trusted local owners with transparent hourly pricing.
              </p>
            </div>
            <Link
              to="/equipment"
              className="inline-flex items-center gap-1.5 text-[#075C35] font-label text-[0.88rem] font-semibold hover:underline"
            >
              <span>View All Equipment</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {featuredEquipment.map((item) => (
              <article
                key={item.id}
                className="glass-card h-full overflow-hidden flex flex-col"
              >
                <div className="p-4 pb-0">
                  <div className="w-full h-44 rounded-xl bg-[#E9F5EA]/50 overflow-hidden flex items-center justify-center">
                    <img
                      src={item.image}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-title text-[17px] font-bold text-[#17251C]">
                        {item.name}
                      </h3>
                      <p className="text-[13px] text-[#718078] tabular-nums">{item.specs}</p>
                    </div>
                    <span className="font-title text-[15px] font-bold text-[#075C35] tabular-nums shrink-0">
                      ₹{item.pricePerHour.toLocaleString('en-IN')}/hr
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#718078]">
                    <span
                      className="material-symbols-outlined icon-filled text-[18px] text-[#2FB344]"
                      aria-hidden="true"
                    >
                      star
                    </span>
                    <span className="font-label text-[13px] font-semibold text-[#17251C] tabular-nums">
                      {item.rating}
                    </span>
                    <span className="text-[13px] tabular-nums">({item.reviews} reviews)</span>
                  </div>
                </div>
                <footer className="px-5 pb-5 pt-3 flex items-center justify-between gap-3 border-t border-[#E5EAE5]">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[12px] font-semibold">
                    {item.status}
                  </span>
                  <Link
                    to={`/equipment/${item.id}`}
                    className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-[#075C35] text-[#FFFFFF] font-label text-[13px] font-semibold hover:bg-[#16834B] transition-colors"
                  >
                    Book Now
                  </Link>
                </footer>
              </article>
            ))}
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="bg-[#F2F3ED]/70 border-t border-[#E5EAE5]">
          <div className="max-w-[1280px] mx-auto px-5 md:px-6 py-14">
            <div className="max-w-2xl mb-10 flex flex-col gap-2">
              <h2 className="font-headline text-[28px] md:text-[32px] font-bold text-[#17251C]">
                Built for Modern Farm Scheduling
              </h2>
              <p className="font-body text-[15px] text-[#718078]">
                Reserve shared machinery around local weather windows and keep every field operation
                on track.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              <article className="glass-card h-full p-6 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-[12px] bg-[#E9F5EA] text-[#075C35]">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    search
                  </span>
                </span>
                <h3 className="font-title text-[17px] font-bold text-[#17251C]">
                  Find Nearby Machinery
                </h3>
                <p className="font-body text-[14px] text-[#718078]">
                  Filter verified tractors, harvesters, and rotavators by distance, horsepower, and
                  hourly rate.
                </p>
              </article>

              <article className="glass-card h-full p-6 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-[12px] bg-[#FFFBEB] text-[#B45309]">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    wb_sunny
                  </span>
                </span>
                <h3 className="font-title text-[17px] font-bold text-[#17251C]">
                  Weather-Smart Windows
                </h3>
                <p className="font-body text-[14px] text-[#718078]">
                  Spot upcoming rainfall alerts and lock in harvester slots before peak regional
                  demand hits.
                </p>
              </article>

              <article className="glass-card h-full p-6 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-[12px] bg-[#E9F5EA] text-[#075C35]">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    event_available
                  </span>
                </span>
                <h3 className="font-title text-[17px] font-bold text-[#17251C]">
                  Instant Confirmed Booking
                </h3>
                <p className="font-body text-[14px] text-[#718078]">
                  Coordinate operator arrival times, track active hours, and settle transparent
                  digital payments.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer id="about" className="bg-[#FFFFFF] border-t border-[#E5EAE5]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-6 py-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#E9F5EA] text-[#075C35]">
              <span className="material-symbols-outlined icon-filled text-[18px]" aria-hidden="true">
                grid_view
              </span>
            </span>
            <span className="font-headline text-[17px] font-bold text-[#17251C]">FarmGrid</span>
          </div>
          <p className="text-[14px] text-[#718078]">
            © 2026 FarmGrid. Shared agricultural equipment &amp; smart scheduling.
          </p>
        </div>
      </footer>

      {showDemoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg glass-card p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-[18px] font-bold text-[#17251C]">
                FarmGrid Smart Scheduling Demo
              </h3>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="w-8 h-8 rounded-full hover:bg-[#F7F9F4] flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <p className="text-[14px] text-[#718078]">
              Explore how FarmGrid combines weather-risk AI scoring, priority queue analysis, and
              resource dispatch in real time.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/request-resource"
                onClick={() => setShowDemoModal(false)}
                className="p-3 rounded-xl bg-[#E9F5EA] hover:bg-[#D7ECD9] flex items-center gap-2 font-label text-[13px] font-semibold text-[#075C35]"
              >
                <span className="material-symbols-outlined text-[18px]">add_circle</span>
                <span>Request Resource</span>
              </Link>
              <Link
                to="/priority-queue"
                onClick={() => setShowDemoModal(false)}
                className="p-3 rounded-xl bg-[#E9F5EA] hover:bg-[#D7ECD9] flex items-center gap-2 font-label text-[13px] font-semibold text-[#075C35]"
              >
                <span className="material-symbols-outlined text-[18px]">format_list_numbered</span>
                <span>Priority Queue</span>
              </Link>
              <Link
                to="/explainable-ai"
                onClick={() => setShowDemoModal(false)}
                className="p-3 rounded-xl bg-[#E9F5EA] hover:bg-[#D7ECD9] flex items-center gap-2 font-label text-[13px] font-semibold text-[#075C35]"
              >
                <span className="material-symbols-outlined text-[18px]">psychology</span>
                <span>Explainable AI</span>
              </Link>
              <Link
                to="/weather-analysis"
                onClick={() => setShowDemoModal(false)}
                className="p-3 rounded-xl bg-[#E9F5EA] hover:bg-[#D7ECD9] flex items-center gap-2 font-label text-[13px] font-semibold text-[#075C35]"
              >
                <span className="material-symbols-outlined text-[18px]">partly_cloudy_day</span>
                <span>Weather Analysis</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
