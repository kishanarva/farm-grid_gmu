import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PublicNavbar } from '../components/PublicNavbar';
import { useLanguage } from '../i18n/LanguageContext';

const KEY_FEATURES = [
  {
    icon: 'format_list_numbered',
    title: 'AI Priority Queue & Explainable AI',
    desc: 'Scores every farmer request by weather risk, crop stage urgency, farm size, and machine proximity with transparent point breakdowns.',
    link: '/priority-queue',
    cta: 'View Priority Queue',
  },
  {
    icon: 'partly_cloudy_day',
    title: 'Live Weather Criticality Sync',
    desc: 'Pulls real-time 5-day Open-Meteo rainfall and wind telemetry to prioritize urgent harvests and advise safe spraying windows.',
    link: '/weather-analysis',
    cta: 'Weather Analysis',
  },
  {
    icon: 'agriculture',
    title: 'Verified Equipment & Owner Fleet',
    desc: 'Browse real tractors, harvesters, rotavators, seed drills, and sprayers with live 5-state availability and transparent hourly/daily rates.',
    link: '/equipment',
    cta: 'Browse Equipment',
  },
  {
    icon: 'mic',
    title: 'Multilingual AI & Voice Assistant',
    desc: 'Streaming Gemini AI agricultural assistant with voice input/output plus full website translation across 13 major Indian languages.',
    link: '/voice-assistant',
    cta: 'Open Voice AI',
  },
  {
    icon: 'healing',
    title: 'Autonomous Schedule Healing',
    desc: 'Detects booking overlaps and maintenance disruptions automatically, reallocating standby machinery with a 60-minute transit buffer.',
    link: '/schedule-healing',
    cta: 'Explore Healing',
  },
  {
    icon: 'verified_user',
    title: 'Role-Based Portals & Live Sync',
    desc: 'Dedicated dashboards for Farmers, Equipment Owners, and Admins backed by Supabase Auth, Row Level Security, and Realtime updates.',
    link: '/auth',
    cta: 'Select Role & Sign In',
  },
];

export const LandingPage: React.FC = () => {
  const [showDemoModal, setShowDemoModal] = useState(false);
  const { t } = useLanguage();
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#key-features') {
      setTimeout(() => {
        document.getElementById('key-features')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F3ED] text-[#17251C]">
      <PublicNavbar transparent />

      <main className="flex-1 flex flex-col p-0">
        {/* Full-Screen Edge-to-Edge Scenic Hero */}
        <section className="hero-scenic-bg w-full min-h-[calc(100vh-64px)] flex flex-col items-center justify-between pt-8 md:pt-12 pb-6 px-5 text-center">
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-4 pop-in-3d">
            <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#FFFFFF]/90 text-[#17251C] border border-[#E5EAE5] font-label text-[0.76rem] font-semibold shadow-sm">
              {t('heroBadge')}
            </span>

            <h1 className="font-display text-[34px] md:text-[52px] font-bold leading-[1.1] tracking-[-0.03em] text-[#17251C] text-balance">
              {t('heroTitle1')}
              <span className="text-[#34BD4B] block">{t('heroTitle2')}</span>
            </h1>

            <p className="font-body text-[14px] md:text-[16px] text-[#526058] max-w-xl leading-[1.55] text-pretty">
              {t('heroSubtitle')}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                to="/auth"
                className="inline-flex items-center justify-center gap-2.5 pl-6 pr-3 py-2.5 rounded-full bg-[#121413] text-[#FFFFFF] font-label text-[0.86rem] font-semibold shadow-md hover:bg-[#075C35] hover:-translate-y-[1px] transition-all duration-state-change"
              >
                <span>{t('getStarted')}</span>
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
                <span>{t('seeHowItWorks')}</span>
              </button>
            </div>
          </div>

          <a
            href="#key-features"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('key-features')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="mt-8 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FFFFFF]/85 border border-[#E5EAE5] text-[#075C35] font-label text-[12px] font-semibold shadow-sm hover:bg-white transition-colors"
          >
            <span>Key Features</span>
            <span className="material-symbols-outlined text-[16px]">keyboard_arrow_down</span>
          </a>
        </section>

        {/* Key Features Section (Shown When Scrolling Down) */}
        <section
          id="key-features"
          className="w-full py-16 md:py-20 px-6 md:px-12 bg-[#F7F9F4] border-t border-[#E5EAE5]"
        >
          <div className="max-w-6xl mx-auto flex flex-col gap-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[12px] font-semibold">
                  PLATFORM CAPABILITIES
                </span>
                <h2 className="font-display text-[28px] md:text-[38px] font-bold tracking-[-0.025em] text-[#17251C] mt-2">
                  Key Features Built for Fair Farm Coordination
                </h2>
                <p className="text-[15px] text-[#526058] mt-2">
                  Connecting Farmers, Equipment Owners, and Regional Administrators on one
                  intelligent, transparent agricultural resource network.
                </p>
              </div>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#075C35] text-white font-label text-[13px] font-semibold hover:bg-[#16834B] transition-colors w-fit shrink-0"
              >
                <span>{t('getStarted')}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {KEY_FEATURES.map((feat) => (
                <article
                  key={feat.title}
                  className="glass-card p-6 flex flex-col justify-between gap-4 border border-[#E5EAE5]"
                >
                  <div className="flex flex-col gap-3">
                    <span className="w-11 h-11 rounded-xl bg-[#E9F5EA] text-[#075C35] flex items-center justify-center">
                      <span className="material-symbols-outlined icon-filled text-[22px]">
                        {feat.icon}
                      </span>
                    </span>
                    <h3 className="font-title text-[18px] font-bold text-[#17251C]">
                      {feat.title}
                    </h3>
                    <p className="text-[14px] text-[#526058] leading-[1.55]">{feat.desc}</p>
                  </div>
                  <Link
                    to={feat.link}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#075C35] hover:underline w-fit"
                  >
                    <span>{feat.cta}</span>
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </Link>
                </article>
              ))}
            </div>

            {/* Role Portals Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
              <div className="rounded-2xl bg-white border border-[#E5EAE5] p-5 flex flex-col gap-2">
                <div className="text-[12px] font-bold uppercase tracking-wide text-[#075C35]">
                  For Farmers
                </div>
                <div className="font-title text-[16px] font-bold text-[#17251C]">
                  Request, Track &amp; Pay Transparently
                </div>
                <p className="text-[13px] text-[#718078]">
                  Submit 4-step machinery requests, check dispatch probability, monitor 10-stage
                  booking status, and ask FarmGrid AI in 13 Indian languages.
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E5EAE5] p-5 flex flex-col gap-2">
                <div className="text-[12px] font-bold uppercase tracking-wide text-[#075C35]">
                  For Equipment Owners
                </div>
                <div className="font-title text-[16px] font-bold text-[#17251C]">
                  Register Fleet &amp; Track Net Revenue
                </div>
                <p className="text-[13px] text-[#718078]">
                  List tractors &amp; harvesters with photos, manage 5-state availability, view
                  usage history, and reply to verified farmer reviews.
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E5EAE5] p-5 flex flex-col gap-2">
                <div className="text-[12px] font-bold uppercase tracking-wide text-[#075C35]">
                  For Administrators
                </div>
                <div className="font-title text-[16px] font-bold text-[#17251C]">
                  Regional Governance &amp; Auto-Healing
                </div>
                <p className="text-[13px] text-[#718078]">
                  Verify owners, approve machinery, resolve schedule conflicts, monitor weather
                  risks, and download live platform CSV reports.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#FFFFFF] border-t border-[#E5EAE5] py-6 px-6 md:px-12">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#718078]">
          <div className="flex items-center gap-2 font-headline font-bold text-[#16834B]">
            <span className="material-symbols-outlined icon-filled text-[18px]">grid_view</span>
            <span>{t('brand')}</span>
          </div>
          <span>AI-Powered Agricultural Equipment &amp; Resource Coordination Platform</span>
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
