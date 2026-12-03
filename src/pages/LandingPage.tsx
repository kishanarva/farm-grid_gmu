import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/PublicNavbar';

export const LandingPage: React.FC = () => {
  const [showDemoModal, setShowDemoModal] = useState(false);

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#F2F3ED] text-[#17251C]">
      <PublicNavbar transparent />

      <main className="flex-1 flex flex-col p-0 min-h-0">
        {/* Full-Screen Edge-to-Edge Scenic Hero */}
        <section className="hero-scenic-bg w-full flex-1 flex flex-col items-center justify-start pt-8 md:pt-12 pb-8 px-5 text-center">
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-4 pop-in-3d">
            <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#FFFFFF]/90 text-[#17251C] border border-[#E5EAE5] font-label text-[0.76rem] font-semibold shadow-sm">
              Smart Resource Coordination
            </span>

            <h1 className="font-display text-[34px] md:text-[52px] font-bold leading-[1.1] tracking-[-0.03em] text-[#17251C] text-balance">
              Every Farm Gets the
              <span className="text-[#34BD4B] block">Right Resource, On Time</span>
            </h1>

            <p className="font-body text-[14px] md:text-[16px] text-[#526058] max-w-xl leading-[1.55] text-pretty">
              FarmGrid intelligently matches farmers with tractors, harvesters, irrigation
              equipment, transport, storage, and skilled labour—fairly and transparently.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                to="/farmer-dashboard"
                className="inline-flex items-center justify-center gap-2.5 pl-6 pr-3 py-2.5 rounded-full bg-[#121413] text-[#FFFFFF] font-label text-[0.86rem] font-semibold shadow-md hover:bg-[#075C35] hover:-translate-y-[1px] transition-all duration-state-change"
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
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#FFFFFF]/95 text-[#17251C] border border-[#E5EAE5] font-label text-[0.86rem] font-semibold hover:border-[#16834B] hover:text-[#075C35] hover:-translate-y-[1px] transition-all duration-state-change"
              >
                <span>See How It Works</span>
              </button>
            </div>
          </div>
        </section>
      </main>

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
