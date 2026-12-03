import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export const PublicNavbar: React.FC = () => {
  const location = useLocation();
  const [lang, setLang] = useState<'EN' | 'KN' | 'HI' | 'TE'>('EN');

  const cycleLang = () => {
    const order: Array<'EN' | 'KN' | 'HI' | 'TE'> = ['EN', 'KN', 'HI', 'TE'];
    setLang(order[(order.indexOf(lang) + 1) % order.length]);
  };

  return (
    <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant/40">
      <div className="max-w-[1280px] mx-auto px-page-margin h-20 flex items-center justify-between gap-gutter-lg">
        <Link
          to="/"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary text-light-on-primary">
            <span className="material-symbols-outlined icon-filled text-[20px]" aria-hidden="true">
              eco
            </span>
          </span>
          <span className="font-headline text-headline-sm text-light-primary">FarmGrid</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-gutter-xl">
          <Link
            to="/"
            className={`py-1 font-label text-label-lg transition-colors duration-state-change ${
              location.pathname === '/'
                ? 'border-b-2 border-light-primary text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            Home
          </Link>
          <Link
            to="/equipment"
            className={`py-1 font-label text-label-lg transition-colors duration-state-change ${
              location.pathname === '/equipment'
                ? 'border-b-2 border-light-primary text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            Equipment
          </Link>
          <Link
            to="/farmer-dashboard"
            className="py-1 text-light-on-surface-variant hover:text-light-primary font-label text-label-lg transition-colors duration-state-change"
          >
            Dashboard
          </Link>
          <Link
            to="/priority-queue"
            className="py-1 text-light-on-surface-variant hover:text-light-primary font-label text-label-lg transition-colors duration-state-change"
          >
            Priority Queue
          </Link>
          <Link
            to="/voice-assistant"
            className="py-1 text-light-on-surface-variant hover:text-light-primary font-label text-label-lg transition-colors duration-state-change"
          >
            Voice AI
          </Link>
        </nav>

        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={cycleLang}
            aria-label="Select language"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              language
            </span>
            <span>{lang}</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              expand_more
            </span>
          </button>

          <Link
            to="/auth"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            Login
          </Link>

          <Link
            to="/farmer-dashboard"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container transition-colors duration-state-change"
          >
            <span>Get Started</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
};

