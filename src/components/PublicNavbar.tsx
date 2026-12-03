import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export const PublicNavbar: React.FC<{ transparent?: boolean }> = ({ transparent = false }) => {
  const location = useLocation();
  const [lang, setLang] = useState<'EN' | 'KN' | 'HI' | 'TE'>('EN');

  const cycleLang = () => {
    const order: Array<'EN' | 'KN' | 'HI' | 'TE'> = ['EN', 'KN', 'HI', 'TE'];
    setLang(order[(order.indexOf(lang) + 1) % order.length]);
  };

  return (
    <header
      className={`sticky top-0 z-30 transition-colors ${
        transparent
          ? 'bg-[#F2F3ED]/90 backdrop-blur-md border-b border-[#E5EAE5]/60'
          : 'glass-topbar'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-6 h-18 py-3.5 flex items-center justify-between gap-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#075C35] rounded-md"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#E9F5EA] text-[#075C35]">
            <span className="material-symbols-outlined icon-filled text-[18px]" aria-hidden="true">
              grid_view
            </span>
          </span>
          <span className="font-headline text-[20px] font-bold tracking-[-0.025em] text-[#17251C]">
            FarmGrid
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          <Link
            to="/"
            className={`py-1 font-label text-[0.86rem] font-semibold transition-colors ${
              location.pathname === '/'
                ? 'text-[#075C35]'
                : 'text-[#718078] hover:text-[#075C35]'
            }`}
          >
            Home
          </Link>
          <Link
            to="/equipment"
            className={`py-1 font-label text-[0.86rem] font-semibold transition-colors ${
              location.pathname === '/equipment'
                ? 'text-[#075C35]'
                : 'text-[#718078] hover:text-[#075C35]'
            }`}
          >
            Equipment
          </Link>
          <Link
            to="/farmer-dashboard"
            className="py-1 text-[#718078] hover:text-[#075C35] font-label text-[0.86rem] font-semibold transition-colors"
          >
            Farmer Portal
          </Link>
          <Link
            to="/priority-queue"
            className="py-1 text-[#718078] hover:text-[#075C35] font-label text-[0.86rem] font-semibold transition-colors"
          >
            Priority Queue
          </Link>
          <Link
            to="/voice-assistant"
            className="py-1 text-[#718078] hover:text-[#075C35] font-label text-[0.86rem] font-semibold transition-colors"
          >
            Voice AI
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={cycleLang}
            aria-label="Select language"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[#718078] hover:bg-[#E9F5EA] hover:text-[#075C35] font-label text-[0.82rem] font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              language
            </span>
            <span>{lang}</span>
          </button>

          <Link
            to="/auth"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#FFFFFF] text-[#17251C] border border-[#E5EAE5] font-label text-[0.84rem] font-semibold hover:border-[#16834B] hover:text-[#075C35] hover:-translate-y-[1px] transition-all duration-state-change"
          >
            Login
          </Link>

          <Link
            to="/farmer-dashboard"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#121413] text-[#FFFFFF] font-label text-[0.84rem] font-semibold hover:bg-[#075C35] hover:-translate-y-[1px] transition-all duration-state-change"
          >
            <span>Get Started</span>
          </Link>
        </div>
      </div>
    </header>
  );
};
