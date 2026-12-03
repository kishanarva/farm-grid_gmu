import React from 'react';
import { INDIAN_LANGUAGES, LangCode } from '../i18n/translations';
import { useLanguage } from '../i18n/LanguageContext';

export const LanguageSwitcher: React.FC = () => {
  const { lang, setLang } = useLanguage();

  return (
    <div
      data-no-translate="true"
      className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5EAE5] px-3 py-1.5"
    >
      <span className="material-symbols-outlined text-[16px] text-[#075C35]" aria-hidden="true">
        language
      </span>
      <select
        aria-label="Select Indian language"
        value={lang}
        onChange={(e) => setLang(e.target.value as LangCode)}
        className="bg-transparent border-0 text-[12px] font-semibold text-[#17251C] focus:outline-none pr-1 cursor-pointer"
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

