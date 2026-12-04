import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { SidebarVoiceFloatingPanel, SidebarVoiceTrigger } from './SidebarVoiceWidget';

interface DashboardLayoutProps {
  title: string;
  headerRight?: React.ReactNode;
  backTo?: { label: string; to: string };
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/farmer-dashboard', icon: 'home', key: 'tabDashboard' },
  { to: '/request-resource', icon: 'add_circle', key: 'tabRequestResource' },
  { to: '/weather-analysis', icon: 'partly_cloudy_day', key: 'tabWeatherAnalysis' },
  { to: '/bookings', icon: 'event_note', key: 'tabBooking' },
  { to: '/booking-status', icon: 'local_shipping', key: 'tabBookingStatus' },
  { to: '/payments', icon: 'payments', key: 'tabPayment' },
  { to: '/priority-queue', icon: 'format_list_numbered', key: 'tabPriorityQueue' },
  { to: '/explainable-ai', icon: 'psychology', key: 'tabExplainableAI' },
  { to: '/farmer-equipment', icon: 'agriculture', key: 'tabBrowseEquipment' },
  { to: '/ai-insights', icon: 'auto_awesome', key: 'tabAIInsights' },
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  title,
  headerRight,
  backTo,
  children,
}) => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const navContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-2 px-2 py-1">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#E9F5EA] text-[#075C35]">
              <span className="material-symbols-outlined icon-filled text-[18px]" aria-hidden="true">
                grid_view
              </span>
            </span>
            <span className="font-headline text-[20px] font-bold tracking-[-0.025em] text-[#17251C]">
              {t('brand')}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden w-8 h-8 rounded-full bg-[#F7F9F4] border border-[#E5EAE5] flex items-center justify-center text-[#526058]"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="px-3 pb-1 text-[0.71rem] font-bold uppercase tracking-[0.05em] text-[#718078]">
            {t('farmerPortalLabel')}
          </div>
          <nav aria-label="Dashboard navigation" className="sidebar-nav-3d flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                location.pathname === item.to ||
                (item.to === '/farmer-equipment' &&
                  location.pathname.startsWith('/farmer-equipment'));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label text-[0.86rem] ${
                    active ? 'sidebar-item-active' : 'sidebar-item text-[#17251C]/80'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      active ? 'text-[#075C35]' : 'text-[#718078]'
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{t(item.key)}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <SidebarVoiceTrigger onActivate={() => setMobileMenuOpen(false)} />
    </div>
  );

  return (
    <div className="app-scenic-bg min-h-screen overflow-x-clip lg:grid lg:grid-cols-[262px_1fr] flex flex-col text-[#17251C]">
      {/* Desktop Frosted Glass Sidebar */}
      <aside className="hidden lg:flex glass-sidebar flex-col p-4 sticky top-0 h-screen overflow-y-auto">
        {navContent}
      </aside>

      {/* Mobile Slide-In Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 w-[270px] max-w-[82vw] glass-sidebar h-full p-4 overflow-y-auto">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="min-h-16 py-2 sm:py-0 glass-topbar px-3 sm:px-5 md:px-6 flex flex-wrap items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-9 h-9 rounded-full bg-[#F7F9F4] border border-[#E5EAE5] flex items-center justify-center text-[#17251C] shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>

            {backTo && (
              <Link
                to={backTo.to}
                aria-label={backTo.label}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FFFFFF] border border-[#E5EAE5] flex items-center justify-center text-[#17251C] hover:border-[#16834B] hover:text-[#075C35] transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
              </Link>
            )}

            <h1 className="font-headline text-[1rem] sm:text-[1.1rem] font-bold tracking-[-0.02em] text-[#17251C] truncate">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 max-w-full">
            <LanguageSwitcher />
            {headerRight}
          </div>
        </header>

        <main className="flex-1 p-3.5 sm:p-5 md:p-7 flex flex-col gap-4 sm:gap-6 w-full min-w-0">{children}</main>
      </div>

      <SidebarVoiceFloatingPanel />
    </div>
  );
};
