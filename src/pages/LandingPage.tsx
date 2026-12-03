import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PublicNavbar } from '../components/PublicNavbar';
import { useLanguage } from '../i18n/LanguageContext';

type FeatureTabId =
  | 'key-features'
  | 'equipment'
  | 'farmer-portal'
  | 'priority-queue'
  | 'voice-ai';

interface FeatureDetail {
  id: FeatureTabId;
  tabLabel: string;
  badge: string;
  icon: string;
  headline: string;
  summary: string;
  howItWorks: string[];
  highlights: { title: string; detail: string; icon: string }[];
}

const FEATURE_TABS: FeatureDetail[] = [
  {
    id: 'key-features',
    tabLabel: 'Key Features',
    badge: 'PLATFORM OVERVIEW',
    icon: 'grid_view',
    headline: 'One Intelligent Network for Farmers, Owners & Admins',
    summary:
      'FarmGrid coordinates agricultural machinery rentals with AI-driven urgency scoring, real-time weather risk analysis, transparent pricing, and automatic conflict healing.',
    howItWorks: [
      'Farmers submit crop & machinery needs in 4 guided steps with live weather sync.',
      'AI Priority Queue ranks requests fairly by rain risk, crop stage, and machine distance.',
      'Verified Equipment Owners manage fleet availability, bookings, and net revenue.',
      'Admins oversee regional hubs, approvals, disputes, and autonomous schedule healing.',
    ],
    highlights: [
      {
        icon: 'format_list_numbered',
        title: 'AI Priority Queue & XAI',
        detail: 'Transparent point-by-point scoring explains why every request ranks where it does.',
      },
      {
        icon: 'partly_cloudy_day',
        title: 'Live Weather Criticality',
        detail: 'Open-Meteo 5-day rain and wind forecasts trigger urgent harvest prioritization.',
      },
      {
        icon: 'agriculture',
        title: '5-State Fleet Availability',
        detail: 'Available, Booked, In Use, Under Maintenance, and Unavailable states prevent double bookings.',
      },
      {
        icon: 'mic',
        title: 'Multilingual Voice AI',
        detail: 'Built-in FarmGrid AI Assistant & full UI translation across 13 major Indian languages.',
      },
      {
        icon: 'healing',
        title: 'Autonomous Schedule Healing',
        detail: 'Automatically reassigns standby equipment with a 60-minute transit buffer during breakdowns.',
      },
      {
        icon: 'verified_user',
        title: 'Role-Based Supabase Security',
        detail: 'Separate Farmer, Owner, and Admin workspaces protected by PostgreSQL Row Level Security.',
      },
    ],
  },
  {
    id: 'equipment',
    tabLabel: 'Equipment',
    badge: 'MACHINERY CATALOG & FLEET',
    icon: 'agriculture',
    headline: 'Verified Tractors, Harvesters & Field Implements',
    summary:
      'Discover nearby agricultural machinery with real photos, horsepower specifications, hourly/daily rental rates, owner verification, and live status protection.',
    howItWorks: [
      'Filter machinery by category (Tractors, Harvesters, Rotavators, Tillers, Seed Drills, Sprayers), price, and distance.',
      'Inspect complete specs, operator inclusion, condition rating, and verified owner village details.',
      'Equipment marked Under Maintenance, Booked, In Use, or Unavailable is automatically protected from double booking.',
    ],
    highlights: [
      {
        icon: 'speed',
        title: 'Multi-Category Machinery',
        detail: 'Mahindra & Swaraj tractors, combine harvesters, rotavators, power tillers, and boom sprayers.',
      },
      {
        icon: 'payments',
        title: 'Transparent Hourly & Daily Rates',
        detail: 'Clear per-hour and full-day pricing with upfront security deposit & operator details.',
      },
      {
        icon: 'build_circle',
        title: 'Live Status Sync',
        detail: 'Owner status updates reflect immediately across Farmer browsing and Admin controls.',
      },
    ],
  },
  {
    id: 'farmer-portal',
    tabLabel: 'Farmer Portal',
    badge: 'FARMER WORKSPACE',
    icon: 'eco',
    headline: 'Guided Booking, Live Tracking & Transparent Payments',
    summary:
      'Designed specifically for farmers to request the right machine before weather damages crops, monitor a 10-stage dispatch timeline, and settle invoices cleanly.',
    howItWorks: [
      'Use the 4-Step Request Resource workflow to enter crop stage, farm acres, schedule, and location.',
      'Monitor every booking through 10 transparent stages from Request Submitted to Dispatched & Completed.',
      'Review UPI/escrow invoices, transaction IDs, and download receipts after payment.',
    ],
    highlights: [
      {
        icon: 'add_circle',
        title: '4-Step Request Workflow',
        detail: 'Resource Type, Farm Information, Operational Schedule, and live Dispatch Probability.',
      },
      {
        icon: 'local_shipping',
        title: '10-Stage Status Timeline',
        detail: 'Track approval, payment confirmation, owner dispatch, field work, and completion.',
      },
      {
        icon: 'receipt_long',
        title: 'Receipts & Cancellation Rules',
        detail: 'Download payment receipts and safely cancel eligible bookings before dispatch.',
      },
    ],
  },
  {
    id: 'priority-queue',
    tabLabel: 'Priority Queue',
    badge: 'EXPLAINABLE AI SCORING',
    icon: 'psychology',
    headline: 'Fair, Weather-Aware & Explainable Resource Dispatch',
    summary:
      'No hidden rules—FarmGrid calculates priority scores using crop urgency, rainfall probability, farm scale, and equipment proximity, showing every point openly.',
    howItWorks: [
      'Weather engine checks 48-hour rainfall risk in the farmer’s district and adds emergency protection points.',
      'Crop stage (e.g., Harvest Ready vs. Land Prep) and readiness moisture combine with availability checks.',
      'Explainable AI displays both factors that boosted rank and factors holding rank back, plus standby alternatives.',
    ],
    highlights: [
      {
        icon: 'rainy',
        title: 'Rain-Risk Protection',
        detail: 'Farms facing imminent rainfall automatically receive higher harvester dispatch priority.',
      },
      {
        icon: 'analytics',
        title: 'Dispatch Probability Estimate',
        detail: 'Computes estimated arrival window, competing requests ahead, and possible delay alerts.',
      },
      {
        icon: 'auto_fix_high',
        title: 'Conflict & Standby Healing',
        detail: 'Reassigns nearby available units within a 60-minute buffer if a machine breaks down.',
      },
    ],
  },
  {
    id: 'voice-ai',
    tabLabel: 'Voice AI',
    badge: 'MULTILINGUAL VOICE & CHAT ASSISTANT',
    icon: 'mic',
    headline: 'Hands-Free AI Farming Assistant in Indian Languages',
    summary:
      'Speak or type naturally in regional Indian languages to ask about nearby tractors, weather advisories, priority rankings, and booking guidance.',
    howItWorks: [
      'Tap the microphone or type a question in English, Hindi, Kannada, Tamil, Telugu, and more.',
      'FarmGrid AI streams clear, domain-specific farming & equipment answers powered by Gemini AI.',
      'Switch the entire website UI simultaneously across 13 major Indian languages from any page.',
    ],
    highlights: [
      {
        icon: 'record_voice_over',
        title: 'Voice Input & Read-Aloud',
        detail: 'Hands-free speech recognition and voice playback designed for field use.',
      },
      {
        icon: 'translate',
        title: '13 Major Indian Languages',
        detail: 'Hindi, Kannada, Telugu, Tamil, Malayalam, Marathi, Gujarati, Bengali, Punjabi, Odia, Assamese, Urdu & English.',
      },
      {
        icon: 'smart_toy',
        title: 'Context-Aware Recommendations',
        detail: 'Guides crop timing, machinery selection, and booking steps without technical jargon.',
      },
    ],
  },
];

const HASH_TO_TAB: Record<string, FeatureTabId> = {
  '#key-features': 'key-features',
  '#equipment': 'equipment',
  '#farmer-portal': 'farmer-portal',
  '#priority-queue': 'priority-queue',
  '#voice-ai': 'voice-ai',
};

export const LandingPage: React.FC = () => {
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [activeFeatureTab, setActiveFeatureTab] = useState<FeatureTabId>('key-features');
  const { t } = useLanguage();
  const location = useLocation();

  useEffect(() => {
    const mapped = HASH_TO_TAB[location.hash];
    if (mapped) {
      setActiveFeatureTab(mapped);
      setTimeout(() => {
        document.getElementById('key-features')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, [location.hash]);

  const activeFeature =
    FEATURE_TABS.find((f) => f.id === activeFeatureTab) || FEATURE_TABS[0];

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
              setActiveFeatureTab('key-features');
              document.getElementById('key-features')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="mt-8 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FFFFFF]/85 border border-[#E5EAE5] text-[#075C35] font-label text-[12px] font-semibold shadow-sm hover:bg-white transition-colors"
          >
            <span>Key Features</span>
            <span className="material-symbols-outlined text-[16px]">keyboard_arrow_down</span>
          </a>
        </section>

        {/* Scrollable How It Works & Feature Explorer (No Direct Portal Opening) */}
        <section
          id="key-features"
          className="w-full py-16 md:py-20 px-6 md:px-12 bg-[#F7F9F4] border-t border-[#E5EAE5]"
        >
          <div className="max-w-6xl mx-auto flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[12px] font-semibold">
                  HOW IT WORKS &amp; KEY FEATURES
                </span>
                <h2 className="font-display text-[28px] md:text-[36px] font-bold tracking-[-0.025em] text-[#17251C] mt-2">
                  Explore FarmGrid Modules Before You Sign In
                </h2>
                <p className="text-[15px] text-[#526058] mt-1.5">
                  Select any tab below to see how each part of FarmGrid works and what features it
                  includes.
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

            {/* Interactive Feature Module Switcher */}
            <div className="flex flex-wrap gap-2">
              {FEATURE_TABS.map((tab) => {
                const active = tab.id === activeFeatureTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFeatureTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-label text-[13px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#075C35] text-white shadow-sm'
                        : 'bg-white text-[#526058] border border-[#E5EAE5] hover:border-[#16834B] hover:text-[#075C35]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]">{tab.icon}</span>
                    <span>{tab.tabLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Selected Module Walkthrough Card */}
            <div className="glass-card p-6 md:p-8 border border-[#E5EAE5] flex flex-col gap-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 flex flex-col gap-3">
                  <span className="inline-flex w-fit px-3 py-1 rounded-full bg-[#E9F5EA] text-[#075C35] font-label text-[11px] font-bold">
                    {activeFeature.badge}
                  </span>
                  <h3 className="font-headline text-[22px] md:text-[26px] font-bold text-[#17251C]">
                    {activeFeature.headline}
                  </h3>
                  <p className="text-[14px] text-[#526058] leading-[1.6]">
                    {activeFeature.summary}
                  </p>
                </div>

                <div className="lg:col-span-7 rounded-2xl bg-[#F7F9F4] border border-[#E5EAE5] p-5 flex flex-col gap-3">
                  <div className="font-label text-[12px] font-bold uppercase tracking-wide text-[#075C35]">
                    How It Works
                  </div>
                  <ol className="flex flex-col gap-2.5">
                    {activeFeature.howItWorks.map((step, idx) => (
                      <li key={step} className="flex items-start gap-3 text-[14px] text-[#17251C]">
                        <span className="w-6 h-6 rounded-full bg-[#075C35] text-white text-[12px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-[#E5EAE5]">
                {activeFeature.highlights.map((item) => (
                  <article
                    key={item.title}
                    className="rounded-xl bg-white border border-[#E5EAE5] p-5 flex flex-col gap-2.5"
                  >
                    <span className="w-10 h-10 rounded-xl bg-[#E9F5EA] text-[#075C35] flex items-center justify-center">
                      <span className="material-symbols-outlined icon-filled text-[20px]">
                        {item.icon}
                      </span>
                    </span>
                    <h4 className="font-title text-[16px] font-bold text-[#17251C]">
                      {item.title}
                    </h4>
                    <p className="text-[13px] text-[#526058] leading-[1.5]">{item.detail}</p>
                  </article>
                ))}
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
                How FarmGrid Works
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
              Select any feature module to preview how FarmGrid coordinates weather-risk AI scoring,
              priority queues, verified equipment, and multilingual voice assistance.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {FEATURE_TABS.filter((f) => f.id !== 'key-features').map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveFeatureTab(tab.id);
                    setShowDemoModal(false);
                    document.getElementById('key-features')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="p-3 rounded-xl bg-[#E9F5EA] hover:bg-[#D7ECD9] flex items-center gap-2 font-label text-[13px] font-semibold text-[#075C35] text-left"
                >
                  <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
                  <span>{tab.tabLabel}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
