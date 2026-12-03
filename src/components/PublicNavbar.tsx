import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';

export const PublicNavbar: React.FC<{ transparent?: boolean }> = ({ transparent = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleKeyFeaturesClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (location.pathname === '/') {
      document.getElementById('key-features')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#key-features');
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
          <Link
            to="/"
            className={`py-1 font-label text-[0.84rem] font-semibold transition-colors ${
              location.pathname === '/' && location.hash !== '#key-features'
                ? 'text-[#075C35]'
                : 'text-[#718078] hover:text-[#075C35]'
            }`}
          >
            {t('navHome')}
          </Link>
          <a
            href="/#key-features"
            onClick={handleKeyFeaturesClick}
            className={`py-1 font-label text-[0.84rem] font-semibold transition-colors ${
              location.hash === '#key-features'
                ? 'text-[#075C35]'
                : 'text-[#718078] hover:text-[#075C35]'
            }`}
          >
            Key Features
          </a>
          <Link
            to="/equipment"
            className={`py-1 font-label text-[0.84rem] font-semibold transition-colors ${
              location.pathname === '/equipment'
                ? 'text-[#075C35]'
                : 'text-[#718078] hover:text-[#075C35]'
            }`}
          >
            {t('navEquipment')}
          </Link>
          <Link
            to="/farmer-dashboard"
            className="py-1 text-[#718078] hover:text-[#075C35] font-label text-[0.84rem] font-semibold transition-colors"
          >
            {t('navFarmerPortal')}
          </Link>
          <Link
            to="/priority-queue"
            className="py-1 text-[#718078] hover:text-[#075C35] font-label text-[0.84rem] font-semibold transition-colors"
          >
            {t('navPriorityQueue')}
          </Link>
          <Link
            to="/voice-assistant"
            className="py-1 text-[#718078] hover:text-[#075C35] font-label text-[0.84rem] font-semibold transition-colors"
          >
            {t('navVoiceAI')}
          </Link>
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
