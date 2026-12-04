import React from 'react';
import { INDIAN_LANGUAGES, LangCode } from '../i18n/translations';
import { useLanguage } from '../i18n/LanguageContext';

export const LanguageSwitcher: React.FC = () => {
  const { lang, setLang } = useLanguage();

  return (
    <div
      data-no-translate="true"
      className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-white border border-[#E5EAE5] px-2 sm:px-3 py-1 sm:py-1.5 max-w-[138px] sm:max-w-none shrink-0"
    >
      <span className="material-symbols-outlined text-[15px] sm:text-[16px] text-[#075C35] shrink-0" aria-hidden="true">
        language
      </span>
      <select
        aria-label="Select Indian language"
        value={lang}
        onChange={(e) => setLang(e.target.value as LangCode)}
        className="bg-transparent border-0 text-[11px] sm:text-[12px] font-semibold text-[#17251C] focus:outline-none pr-0.5 sm:pr-1 cursor-pointer w-full truncate"
      >
        {INDIAN_LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.native} ({l.label})
          </option>
        ))}
      </select>
    </div>
  );
};

