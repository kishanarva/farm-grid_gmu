import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AI_AVATAR_IMAGE } from '../data/mockData';

interface DashboardLayoutProps {
  title: string;
  headerRight?: React.ReactNode;
  backTo?: { label: string; to: string };
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/farmer-dashboard', icon: 'home', label: 'Overview' },
  { to: '/request-resource', icon: 'add_circle', label: 'Request Resource' },
  { to: '/owner-dashboard', icon: 'handyman', label: 'Owner Fleet' },
  { to: '/admin-dashboard', icon: 'admin_panel_settings', label: 'Admin Control' },
  { to: '/priority-queue', icon: 'format_list_numbered', label: 'Priority Queue' },
  { to: '/explainable-ai', icon: 'psychology', label: 'Explainable AI' },
  { to: '/conflict-detection', icon: 'warning', label: 'Conflict Detection' },
  { to: '/schedule-healing', icon: 'healing', label: 'Schedule Healing' },
  { to: '/master-schedule', icon: 'view_timeline', label: 'Master Schedule' },
  { to: '/ai-insights', icon: 'auto_awesome', label: 'AI Insights' },
  { to: '/equipment', icon: 'agriculture', label: 'Browse Equipment' },
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  title,
  headerRight,
  backTo,
  children,
}) => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-6">
        <Link to="/" className="flex items-center gap-2.5 px-2">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-light-surface-container-lowest text-light-primary">
            <span className="material-symbols-outlined icon-filled text-[18px]" aria-hidden="true">
              eco
            </span>
          </span>
          <span className="font-headline text-headline-sm text-light-on-primary">FarmGrid</span>
        </Link>

        <nav aria-label="Dashboard navigation" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-label text-label-md transition-colors duration-state-change ${
                  active
                    ? 'bg-light-surface-container-lowest text-light-primary'
                    : 'text-light-on-primary/85 hover:bg-light-primary-container'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <Link
        to="/voice-assistant"
        onClick={() => setMobileMenuOpen(false)}
        className="mt-6 rounded-xl bg-light-primary-container p-4 flex flex-col items-center text-center gap-2 hover:opacity-95 transition-opacity"
      >
        <img
          src={AI_AVATAR_IMAGE}
          alt="FarmGrid AI"
          className="w-12 h-12 rounded-full object-cover"
        />
        <span className="font-label text-label-md text-light-on-primary">FarmGrid AI Voice</span>
        <span className="text-label-sm text-light-on-primary/80">Tap to speak</span>
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      <aside className="hidden lg:flex w-64 bg-light-primary text-light-on-primary min-h-screen flex-col p-5 shrink-0 sticky top-0 h-screen overflow-y-auto">
        {navContent}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 w-64 bg-light-primary text-light-on-primary h-full p-5 overflow-y-auto">
            {navContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-light-surface-container-lowest border-b border-light-outline-variant/50 px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>

            {backTo && (
              <Link
                to={backTo.to}
                aria-label={backTo.label}
                className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
              </Link>
            )}

            <h1 className="font-headline text-headline-sm text-light-on-surface truncate">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">{headerRight}</div>
        </header>

        <main className="flex-1 p-6 flex flex-col gap-6 w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

