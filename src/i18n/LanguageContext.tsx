import React, { createContext, useContext, useEffect, useState } from 'react';
import { INDIAN_LANGUAGES, LangCode, TRANSLATIONS } from './translations';
import { UI_PHRASES } from './uiPhrases';
import { translateSegment } from './dynamicTranslator';

interface LanguageContextValue {
  lang: LangCode;
  setLang: (code: LangCode) => void;
  t: (key: string) => string;
}

const LANG_STORAGE_KEY = 'farmgrid_language';
const REMOTE_CACHE_PREFIX = 'farmgrid_i18n_v1_';
const MAX_LOCAL_CACHE_ENTRIES = 600;

// Persisted across language switches so switching hi -> kn -> en always
// translates from the original English text without losing state.
const origTextMap = new WeakMap<Text, string>();
const lastAppliedMap = new WeakMap<Text, string>();

const remoteCacheByLang = new Map<LangCode, Map<string, string>>();
const inFlightByLang = new Map<LangCode, Set<string>>();
const failedByLang = new Map<LangCode, Set<string>>();

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: (k) => TRANSLATIONS.en[k] || k,
});

function getRemoteCache(lang: LangCode): Map<string, string> {
  const existing = remoteCacheByLang.get(lang);
  if (existing) return existing;

  const map = new Map<string, string>();
  try {
    const raw = localStorage.getItem(`${REMOTE_CACHE_PREFIX}${lang}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string' && v.trim()) {
          map.set(k, v);
        }
      }
    }
  } catch {
    // Ignore malformed cache entries
  }
  remoteCacheByLang.set(lang, map);
  return map;
}

function persistRemoteCache(lang: LangCode, map: Map<string, string>): void {
  try {
    const entries = Array.from(map.entries()).slice(-MAX_LOCAL_CACHE_ENTRIES);
    const obj: Record<string, string> = {};
    for (const [k, v] of entries) {
      obj[k] = v;
    }
    localStorage.setItem(`${REMOTE_CACHE_PREFIX}${lang}`, JSON.stringify(obj));
  } catch {
    // Ignore storage quota errors
  }
}

function buildPhraseLookups(lang: LangCode): {
  exact: Map<string, string>;
  lower: Map<string, string>;
} {
  const exact = new Map<string, string>();
  const lower = new Map<string, string>();
  if (lang === 'en') return { exact, lower };

  const setPair = (enStr: string, translated: string) => {
    const clean = enStr.trim();
    if (!clean || !translated) return;
    exact.set(clean, translated);
    const low = clean.toLowerCase();
    if (!lower.has(low)) {
      lower.set(low, translated);
    }
  };

  const langDict = TRANSLATIONS[lang] || {};
  for (const [key, enVal] of Object.entries(TRANSLATIONS.en)) {
    const translated = langDict[key];
    if (translated && enVal) {
      setPair(enVal, translated);
    }
  }

  for (const [enPhrase, translations] of Object.entries(UI_PHRASES)) {
    const translated = translations[lang];
    if (translated) {
      setPair(enPhrase, translated);
    }
  }

  return { exact, lower };
}

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  if (
    el.closest(
      '[data-no-translate="true"], .notranslate, .material-symbols-outlined, script, style, code, pre, svg'
    )
  ) {
    return true;
  }
  return false;
}

function shouldFetchRemoteTranslation(orig: string, afterSync: string): boolean {
  const trimmedOrig = orig.trim();
  const trimmedNext = afterSync.trim();
  if (!trimmedNext || trimmedNext.length < 4 || trimmedNext.length > 480) return false;

  // Must contain English letters
  if (!/[a-zA-Z]{2,}/.test(trimmedNext)) return false;

  // Skip emails, URLs, pure booking/invoice IDs, pure dates/times, brand token
  if (trimmedOrig === 'FarmGrid' || trimmedOrig === 'Open-Meteo' || trimmedOrig === 'UPI') {
    return false;
  }
  if (/\S+@\S+\.\S+/.test(trimmedOrig) || /https?:\/\//i.test(trimmedOrig)) {
    return false;
  }
  if (/^(?:BK|INV|TR|HV|PQ|KA)-?[A-Z0-9-]+$/i.test(trimmedOrig)) {
    return false;
  }
  if (/^[\d\s.,:/\-–—°C%₹+()#*]+$/i.test(trimmedOrig)) {
    return false;
  }
  if (/^(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},\s+\d{4}/i.test(trimmedOrig)) {
    return false;
  }
  if (/^\d{4}-\d{2}-\d{2}(?:\s*[·•]\s*\d{2}:\d{2}(?:\s*(?:AM|PM))?)?$/i.test(trimmedOrig)) {
    return false;
  }

  // If synchronous translator already translated part of a composite string (like "Showing bookings for Kishan Ar"
  // or "Live: JAIPUR, RAJASTHAN"), only send to AI if there is still an untranslated English sentence (>= 3 words).
  if (trimmedNext !== trimmedOrig) {
    const remainingAsciiWords = trimmedNext.match(/\b[a-zA-Z]{3,}\b/g) || [];
    const meaningfulWords = remainingAsciiWords.filter(
      (w) => !/^(?:km|hrs|hr|pts|ac|AI|XAI|UPI|Open|Meteo|HP|PTO|AM|PM)$/i.test(w)
    );
    return meaningfulWords.length >= 4;
  }

  // Standalone English text that wasn't translated at all:
  // Skip pure ALL-CAPS short city labels like "JAIPUR, RAJASTHAN" or "MANDYA"
  if (/^[A-Z0-9\s,.\-—/]+$/.test(trimmedOrig) && trimmedOrig.split(/\s+/).length <= 4) {
    return false;
  }

  // Include multi-word English sentences/phrases, labels, descriptions, or capitalized UI phrases
  const words = trimmedOrig.match(/\b[a-zA-Z]{2,}\b/g) || [];
  if (words.length >= 2) return true;
  // Single lowercase/capitalized word >= 4 chars if not a pure acronym
  return /[a-z]{3,}/.test(trimmedOrig);
}

function translateString(
  raw: string,
  lang: LangCode,
  exact: Map<string, string>,
  lower: Map<string, string>,
  remoteCache: Map<string, string>
): { value: string; needsRemote: boolean } {
  const trimmed = raw.trim();
  if (!trimmed || lang === 'en') return { value: raw, needsRemote: false };

  // 1. Check cached remote translation first if exact phrase was AI-translated
  const cached = remoteCache.get(trimmed);
  if (cached) {
    return { value: raw.replace(trimmed, cached), needsRemote: false };
  }

  // 2. Run instant Tier 1 + Tier 2 synchronous phrase & dynamic pattern translation
  const syncTranslated = translateSegment(raw, lang, exact, lower);
  const needsRemote = shouldFetchRemoteTranslation(raw, syncTranslated);
  return { value: syncTranslated, needsRemote };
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
    const { exact, lower } = buildPhraseLookups(lang);
    const remoteCache = getRemoteCache(lang);
    const inFlight = inFlightByLang.get(lang) || new Set<string>();
    inFlightByLang.set(lang, inFlight);
    const failed = failedByLang.get(lang) || new Set<string>();
    failedByLang.set(lang, failed);

    let isApplying = false;
    let isDisposed = false;
    let rafId = 0;
    let remoteTimerId = 0;
    const pendingRemoteQueue = new Set<string>();

    const queueRemoteCandidate = (text: string) => {
      const clean = text.trim();
      if (!clean || lang === 'en') return;
      if (remoteCache.has(clean) || inFlight.has(clean) || failed.has(clean)) return;
      pendingRemoteQueue.add(clean);
    };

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
      const { value: nextVal, needsRemote } =
        lang === 'en'
          ? { value: orig, needsRemote: false }
          : translateString(orig, lang, exact, lower, remoteCache);

      if (current !== nextVal) {
        node.nodeValue = nextVal;
      }
      lastAppliedMap.set(node, nextVal);

      if (needsRemote) {
        queueRemoteCandidate(orig);
      }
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
        const { value: nextPh, needsRemote } =
          lang === 'en'
            ? { value: orig, needsRemote: false }
            : translateString(orig, lang, exact, lower, remoteCache);
        if (input.placeholder !== nextPh) {
          input.placeholder = nextPh;
        }
        if (needsRemote) {
          queueRemoteCandidate(orig);
        }
      });
    };

    const flushRemoteQueue = async () => {
      if (isDisposed || lang === 'en' || pendingRemoteQueue.size === 0) return;

      const batch = Array.from(pendingRemoteQueue).slice(0, 50);
      batch.forEach((s) => {
        pendingRemoteQueue.delete(s);
        inFlight.add(s);
      });

      const langMeta = INDIAN_LANGUAGES.find((l) => l.code === lang);
      const targetLangName = langMeta ? `${langMeta.label} (${langMeta.native})` : lang;

      try {
        const res = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetLang: lang,
            targetLangName,
            texts: batch,
          }),
        });
        if (!res.ok) {
          throw new Error(`Translate failed (${res.status})`);
        }
        const data = (await res.json()) as { translations?: string[] };
        const translated = Array.isArray(data.translations) ? data.translations : [];

        let updatedCount = 0;
        batch.forEach((src, idx) => {
          inFlight.delete(src);
          const tr = translated[idx];
          if (typeof tr === 'string' && tr.trim()) {
            remoteCache.set(src, tr.trim());
            updatedCount += 1;
          } else {
            failed.add(src);
          }
        });

        if (updatedCount > 0) {
          persistRemoteCache(lang, remoteCache);
          if (!isDisposed) {
            scheduleApply();
          }
        }
      } catch {
        batch.forEach((src) => {
          inFlight.delete(src);
          failed.add(src);
        });
      }

      if (!isDisposed && pendingRemoteQueue.size > 0) {
        remoteTimerId = window.setTimeout(() => {
          void flushRemoteQueue();
        }, 180);
      }
    };

    const scheduleRemoteFlush = () => {
      if (lang === 'en' || pendingRemoteQueue.size === 0) return;
      if (remoteTimerId) window.clearTimeout(remoteTimerId);
      remoteTimerId = window.setTimeout(() => {
        remoteTimerId = 0;
        void flushRemoteQueue();
      }, 120);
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
      scheduleRemoteFlush();
    };

    const scheduleApply = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (isDisposed) return;
        observer.disconnect();
        applyTree(document.body);
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true,
        });
      });
    };

    applyTree(document.body);

    const observer = new MutationObserver(() => {
      if (isApplying || isDisposed) return;
      scheduleApply();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      isDisposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (remoteTimerId) window.clearTimeout(remoteTimerId);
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
