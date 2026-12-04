import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';

const PUBLIC_NAV_ITEMS = [
  { id: 'home', hash: '', key: 'navHome' },
  { id: 'key-features', hash: '#key-features', label: 'Key Features' },
  { id: 'equipment', hash: '#equipment', key: 'navEquipment' },
  { id: 'farmer-portal', hash: '#farmer-portal', key: 'navFarmerPortal' },
  { id: 'priority-queue', hash: '#priority-queue', key: 'navPriorityQueue' },
  { id: 'voice-ai', hash: '#voice-ai', key: 'navVoiceAI' },
];

export const PublicNavbar: React.FC<{ transparent?: boolean }> = ({ transparent = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    if (location.pathname !== '/') return;

    const hashId = location.hash.replace(/^#/, '');
    if (hashId && PUBLIC_NAV_ITEMS.some((item) => item.id === hashId)) {
      setActiveSection(hashId);
    } else if (!location.hash) {
      setActiveSection('home');
    }

    const updateActiveFromScroll = () => {
      const scrollMarker = window.scrollY + 140;
      let current = 'home';
      for (const item of PUBLIC_NAV_ITEMS) {
        if (item.id === 'home') continue;
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollMarker) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', updateActiveFromScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveFromScroll);
  }, [location.pathname, location.hash]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string, hash: string) => {
    e.preventDefault();
    setActiveSection(id);
    if (!hash) {
      if (location.pathname === '/') {
        navigate('/');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        navigate('/');
      }
      return;
    }

    if (location.pathname === '/') {
      navigate(`/${hash}`);
      const targetId = hash.replace(/^#/, '');
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/${hash}`);
    }
  };

  return (
    <header
      className={`sticky top-0 z-30 border-b border-[#E5EAE5]/80 transition-colors ${
        transparent ? 'bg-[#F2F3ED]/95 backdrop-blur-md' : 'glass-topbar'
      }`}
    >
      <div className="w-full px-3 sm:px-4 md:px-10 h-14 sm:h-16 flex items-center justify-between gap-2 lg:gap-6">
        <Link
          to="/"
          onClick={(e) => {
            if (location.pathname === '/') {
              e.preventDefault();
              setActiveSection('home');
              navigate('/');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="flex items-center gap-1.5 sm:gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#075C35] rounded-md shrink-0"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#2FB344]">
            <span className="material-symbols-outlined icon-filled text-[20px] sm:text-[22px]" aria-hidden="true">
              grid_view
            </span>
          </span>
          <span className="font-headline text-[17px] sm:text-[19px] font-bold tracking-[-0.025em] text-[#16834B]">
            {t('brand')}
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-2 lg:gap-4"
        >
          {PUBLIC_NAV_ITEMS.map((item) => {
            const isActive = location.pathname === '/' && activeSection === item.id;
            const label = item.key ? t(item.key) : item.label || '';
            return (
              <a
                key={item.id}
                href={`/${item.hash}`}
                onClick={(e) => handleNavClick(e, item.id, item.hash)}
                className={`px-3 py-1.5 rounded-full font-label text-[0.82rem] lg:text-[0.84rem] font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#E9F5EA] text-[#075C35] border border-[#C9E4CC] shadow-sm'
                    : 'text-[#718078] hover:text-[#075C35] hover:bg-[#FFFFFF]/70 border border-transparent'
                }`}
              >
                {label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <LanguageSwitcher />

          <Link
            to="/auth"
            className="inline-flex items-center justify-center px-3 sm:px-5 py-1.5 sm:py-2 rounded-full bg-[#FFFFFF] text-[#17251C] border border-[#E5EAE5] font-label text-[0.76rem] sm:text-[0.84rem] font-semibold hover:border-[#16834B] hover:text-[#075C35] hover:-translate-y-[1px] transition-all duration-state-change whitespace-nowrap"
          >
            {t('login')}
          </Link>

          <Link
            to="/auth"
            className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-[#121413] text-[#FFFFFF] font-label text-[0.84rem] font-semibold hover:bg-[#075C35] hover:-translate-y-[1px] transition-all duration-state-change whitespace-nowrap"
          >
            <span>{t('getStarted')}</span>
          </Link>
        </div>
      </div>

      {/* Responsive tab bar on narrow viewports so upside feature tabs stay visible */}
      <nav
        aria-label="Mobile section navigation"
        className="no-scrollbar flex md:hidden items-center gap-1.5 px-3 pb-2.5 overflow-x-auto"
      >
        {PUBLIC_NAV_ITEMS.map((item) => {
          const isActive = location.pathname === '/' && activeSection === item.id;
          const label = item.key ? t(item.key) : item.label || '';
          return (
            <a
              key={item.id}
              href={`/${item.hash}`}
              onClick={(e) => handleNavClick(e, item.id, item.hash)}
              className={`px-3 py-1 rounded-full font-label text-[0.78rem] font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#E9F5EA] text-[#075C35] border border-[#C9E4CC]'
                  : 'text-[#718078] bg-[#FFFFFF]/60 border border-[#E5EAE5]'
              }`}
            >
              {label}
            </a>
          );
        })}
      </nav>
    </header>
  );
};
