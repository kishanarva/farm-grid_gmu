import React, { createContext, useContext, useEffect, useState } from 'react';
import { LangCode, TRANSLATIONS } from './translations';
import { UI_PHRASES } from './uiPhrases';

interface LanguageContextValue {
  lang: LangCode;
  setLang: (code: LangCode) => void;
  t: (key: string) => string;
}

const LANG_STORAGE_KEY = 'farmgrid_language';

// Persisted across language switches so switching hi -> kn -> en always
// translates from the original English text without losing state.
const origTextMap = new WeakMap<Text, string>();
const lastAppliedMap = new WeakMap<Text, string>();

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: (k) => TRANSLATIONS.en[k] || k,
});

function buildPhraseLookup(lang: LangCode): Map<string, string> {
  const map = new Map<string, string>();
  if (lang === 'en') return map;

  const langDict = TRANSLATIONS[lang] || {};
  for (const [key, enVal] of Object.entries(TRANSLATIONS.en)) {
    const translated = langDict[key];
    if (translated && enVal) {
      map.set(enVal.trim(), translated);
    }
  }

  for (const [enPhrase, translations] of Object.entries(UI_PHRASES)) {
    const translated = translations[lang];
    if (translated) {
      map.set(enPhrase.trim(), translated);
    }
  }

  return map;
}

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  if (
    el.closest(
      '[data-no-translate="true"], .notranslate, .material-symbols-outlined, script, style, code, pre'
    )
  ) {
    return true;
  }
  return false;
}

function translateString(raw: string, lookup: Map<string, string>): string {
  const trimmed = raw.trim();
  if (!trimmed) return raw;

  const direct = lookup.get(trimmed);
  if (direct) {
    return raw.replace(trimmed, direct);
  }

  // Handle colon-separated label prefixes like "Total Revenue: ₹85,000" or "Age: 42"
  const colonIdx = trimmed.indexOf(':');
  if (colonIdx > 1 && colonIdx < 38) {
    const prefix = trimmed.slice(0, colonIdx).trim();
    const rest = trimmed.slice(colonIdx + 1);
    const tPrefix = lookup.get(prefix);
    if (tPrefix) {
      return raw.replace(trimmed, `${tPrefix}:${rest}`);
    }
  }

  // Handle "← Back to ..." or "View All →"
  if (trimmed.endsWith('→')) {
    const base = trimmed.slice(0, -1).trim();
    const tBase = lookup.get(base);
    if (tBase) return raw.replace(trimmed, `${tBase} →`);
  }
  if (trimmed.startsWith('←')) {
    const base = trimmed.slice(1).trim();
    const tBase = lookup.get(base);
    if (tBase) return raw.replace(trimmed, `← ${tBase}`);
  }

  return raw;
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LangCode>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY) as LangCode | null;
    return saved && TRANSLATIONS[saved] ? saved : 'en';
  });

  const setLang = (code: LangCode) => {
    setLangState(code);
    localStorage.setItem(LANG_STORAGE_KEY, code);
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const lookup = buildPhraseLookup(lang);
    let isApplying = false;

    const processTextNode = (node: Text) => {
      if (shouldSkipElement(node.parentElement)) return;
      const current = node.nodeValue ?? '';
      if (!current.trim()) return;

      // If React updated this node externally, refresh its English original
      const lastApplied = lastAppliedMap.get(node);
      if (lastApplied === undefined || current !== lastApplied) {
        origTextMap.set(node, current);
      }

      const orig = origTextMap.get(node) ?? current;
      const nextVal = lang === 'en' ? orig : translateString(orig, lookup);
      if (current !== nextVal) {
        node.nodeValue = nextVal;
      }
      lastAppliedMap.set(node, nextVal);
    };

    const processElementPlaceholders = (root: ParentNode) => {
      const inputs = root.querySelectorAll('input[placeholder], textarea[placeholder]');
      inputs.forEach((el) => {
        if (shouldSkipElement(el)) return;
        const input = el as HTMLInputElement | HTMLTextAreaElement;
        if (!input.dataset.origPlaceholder) {
          input.dataset.origPlaceholder = input.placeholder;
        }
        const orig = input.dataset.origPlaceholder;
        input.placeholder = lang === 'en' ? orig : translateString(orig, lookup);
      });
    };

    const applyTree = (root: Node) => {
      if (isApplying) return;
      isApplying = true;
      try {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let n = walker.nextNode();
        while (n) {
          processTextNode(n as Text);
          n = walker.nextNode();
        }
        if (root instanceof Element || root === document.body) {
          processElementPlaceholders(root as ParentNode);
        }
      } finally {
        isApplying = false;
      }
    };

    applyTree(document.body);

    const observer = new MutationObserver((mutations) => {
      if (isApplying) return;
      for (const m of mutations) {
        if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
          isApplying = true;
          try {
            processTextNode(m.target as Text);
          } finally {
            isApplying = false;
          }
        } else if (m.type === 'childList') {
          m.addedNodes.forEach((added) => {
            if (added.nodeType === Node.TEXT_NODE) {
              isApplying = true;
              try {
                processTextNode(added as Text);
              } finally {
                isApplying = false;
              }
            } else if (added.nodeType === Node.ELEMENT_NODE) {
              applyTree(added);
            }
          });
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
    };
  }, [lang]);

  const t = (key: string): string => {
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
