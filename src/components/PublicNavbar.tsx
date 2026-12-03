import React from 'react';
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

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault();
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
      className={`sticky top-0 z-30 transition-colors ${
        transparent ? 'bg-[#F2F3ED]' : 'glass-topbar'
      }`}
    >
      <div className="w-full px-6 md:px-10 h-16 flex items-center justify-between gap-6">
        <Link
          to="/"
          onClick={(e) => {
            if (location.pathname === '/') {
              e.preventDefault();
              navigate('/');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#075C35] rounded-md"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#2FB344]">
            <span className="material-symbols-outlined icon-filled text-[22px]" aria-hidden="true">
              grid_view
            </span>
          </span>
          <span className="font-headline text-[19px] font-bold tracking-[-0.025em] text-[#16834B]">
            {t('brand')}
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const isActive =
              location.pathname === '/' &&
              (item.hash ? location.hash === item.hash : !location.hash);
            const label = item.key ? t(item.key) : item.label || '';
            return (
              <a
                key={item.id}
                href={`/${item.hash}`}
                onClick={(e) => handleNavClick(e, item.hash)}
                className={`py-1 font-label text-[0.84rem] font-semibold transition-colors ${
                  isActive ? 'text-[#075C35]' : 'text-[#718078] hover:text-[#075C35]'
                }`}
              >
                {label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <LanguageSwitcher />

          <Link
            to="/auth"
            className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-[#FFFFFF] text-[#17251C] border border-[#E5EAE5] font-label text-[0.84rem] font-semibold hover:border-[#16834B] hover:text-[#075C35] hover:-translate-y-[1px] transition-all duration-state-change"
          >
            {t('login')}
          </Link>

          <Link
            to="/auth"
            className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-[#121413] text-[#FFFFFF] font-label text-[0.84rem] font-semibold hover:bg-[#075C35] hover:-translate-y-[1px] transition-all duration-state-change"
          >
            <span>{t('getStarted')}</span>
          </Link>
        </div>
      </div>
    </header>
  );
};
