import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PRIORITY_QUEUE } from '../data/mockData';
import { useLanguage } from '../i18n/LanguageContext';
import { supabase } from '../lib/supabase';
import {
  addFarmerBooking,
  getBookingsForFarmer,
  getLoggedInFarmer,
  getSharedEquipment,
  getSyncedWeather,
  hydrateAuthenticatedUserProfile,
  saveLatestRequestXAI,
  saveRequestDraft,
  setEquipmentStatus,
  setLoggedInFarmer,
  WeatherTelemetry,
} from '../utils/session';
import { ensureFreshLiveWeather, fetchExactLiveWeather } from '../utils/weather';

export interface VoiceTurn {
  role: 'user' | 'assistant';
  content: string;
  masked?: boolean;
}

interface SpeechRecognitionAlt {
  transcript: string;
}

interface SpeechRecognitionResultItem {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlt;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultItem;
  };
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SidebarVoiceContextValue {
  open: boolean;
  isListening: boolean;
  isTranscribing: boolean;
  isLoading: boolean;
  isSpeaking: boolean;
  autoSpeak: boolean;
  autoListen: boolean;
  voiceEngine: 'gemini' | 'browser';
  audioLevel: number;
  aiConnected: boolean;
  aiModel: string;
  inputValue: string;
  turns: VoiceTurn[];
  bookedBadge: string;
  error: string;
  setInputValue: (val: string) => void;
  toggleAutoSpeak: () => void;
  toggleAutoListen: () => void;
  toggleVoiceEngine: () => void;
  handleTriggerClick: () => void;
  stopListening: () => void;
  handleClose: () => void;
  sendQuery: (query: string) => Promise<void>;
  speakText: (text: string) => void;
  cleanDisplayReply: (raw: string) => string;
  stripMarkdown: (raw: string) => string;
}

const API_BASE = String(import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

const SidebarVoiceContext = createContext<SidebarVoiceContextValue | null>(null);

const LANG_TO_SPEECH_CODE: Record<string, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  gu: 'gu-IN',
  pa: 'pa-IN',
  or: 'or-IN',
  as: 'as-IN',
  ur: 'ur-IN',
};

function detectSpeechLangFromText(text: string, fallbackCode: string, uiLang: string): string {
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn-IN';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te-IN';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'ml-IN';
  if (/[\u0B00-\u0B7F]/.test(text)) return 'or-IN';
  if (/[\u0980-\u09FF]/.test(text)) return uiLang === 'as' ? 'as-IN' : 'bn-IN';
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu-IN';
  if (/[\u0A00-\u0A7F]/.test(text)) return 'pa-IN';
  if (/[\u0600-\u06FF]/.test(text)) return 'ur-IN';
  if (/[\u0900-\u097F]/.test(text)) return uiLang === 'mr' ? 'mr-IN' : 'hi-IN';
  return fallbackCode;
}

function getSpeechCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function cleanDisplayReply(raw: string): string {
  return raw
    .replace(/\[\[REQUEST_AND_BOOK:[\s\S]*?\]\]/g, '')
    .replace(/\[\[REQUEST_AND_BOOK:[\s\S]*$/g, '')
    .replace(/\[\[VOICE_LOGIN:[\s\S]*?\]\]/g, '')
    .replace(/\[\[VOICE_LOGIN:[\s\S]*$/g, '')
    .replace(/\[\[NAVIGATE:[^\]]*\]\]/g, '')
    .replace(/\[\[NAVIGATE:[^\]]*$/g, '')
    .replace(/\[\[BOOK_EQUIPMENT:[^\]]*\]\]/g, '')
    .replace(/\[\[BOOK_EQUIPMENT:[^\]]*$/g, '')
    .trim();
}

function stripMarkdown(raw: string): string {
  return cleanDisplayReply(raw)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_~#>]+/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseSseFrame(
  rawFrame: string
): { event: string; data: { text?: string; message?: string } } | null {
  let eventName = 'message';
  const dataLines: string[] = [];

  for (const line of rawFrame.split(/\r?\n/)) {
    if (!line || line.startsWith(':')) continue;
    if (line.startsWith('event:')) {
      eventName = line.slice(6).trim();
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trimStart());
    }
  }

  if (dataLines.length === 0) return null;
  const dataStr = dataLines.join('\n');
  try {
    return { event: eventName, data: JSON.parse(dataStr) };
  } catch {
    return { event: eventName, data: { text: dataStr } };
  }
}

function resolveWeatherForLocation(locationStr: string): WeatherTelemetry {
  const current = getSyncedWeather();
  const clean = locationStr.trim();
  if (!clean) return current;
  return {
    ...current,
    cityLabel: clean.toUpperCase(),
  };
}

interface RequestAndBookPayload {
  equipmentId?: string;
  resourceType?: string;
  farmerName?: string;
  farmName?: string;
  location?: string;
  standingCrop?: string;
  cropStage?: string;
  targetDate?: string;
  startTime?: string;
  durationHours?: number;
  cropReadiness?: string;
}

function executeVoiceBooking(replyText: string): string | null {
  const reqMatch = replyText.match(/\[\[REQUEST_AND_BOOK:(\{[\s\S]*?\})\]\]/);
  if (reqMatch) {
    try {
      const payload = JSON.parse(reqMatch[1]) as RequestAndBookPayload;
      const equipment = getSharedEquipment();
      const resourceType = payload.resourceType || 'Tractor';
      const keyword = resourceType.toLowerCase().split(' ')[0];

      const chosen =
        equipment.find((e) => e.id === payload.equipmentId && e.status === 'Available') ||
        equipment.find(
          (e) =>
            e.status === 'Available' &&
            (e.category.toLowerCase().includes(keyword) ||
              e.name.toLowerCase().includes(keyword))
        ) ||
        equipment.find((e) => e.id === payload.equipmentId) ||
        equipment.find((e) => e.status === 'Available') ||
        equipment[0];

      if (!chosen) return null;

      const cleanFarmer = payload.farmerName?.trim() || getLoggedInFarmer();
      const farmName = payload.farmName?.trim() || `${cleanFarmer}'s Farm`;
      const locationInput = payload.location?.trim() || 'mandya';
      const standingCrop = payload.standingCrop?.trim() || 'Paddy';
      const cropStage = payload.cropStage?.trim() || 'Harvesting';
      const targetDate =
        payload.targetDate?.trim() || new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      const startTime = payload.startTime?.trim() || '09:00';
      const durationHours = Math.max(1, Number(payload.durationHours || 4));
      const cropReadiness = payload.cropReadiness?.trim() || 'Optimal (19% moisture)';

      const weather = resolveWeatherForLocation(locationInput);
      void fetchExactLiveWeather(locationInput).catch(() => {});
      setLoggedInFarmer(cleanFarmer);

      saveRequestDraft({
        resourceType,
        farmerName: cleanFarmer,
        farmName,
        locationInput,
        standingCrop,
        cropStage,
        targetDate,
        startTime,
        durationHours,
        cropReadiness,
      });

      const stageBonus =
        cropStage.includes('Overripe') || cropStage === 'Harvesting'
          ? 22
          : cropStage === 'Ripening'
          ? 14
          : 8;
      const readinessBonus = cropReadiness.startsWith('Critical')
        ? 10
        : cropReadiness.startsWith('Optimal')
        ? 5
        : 0;
      const totalPriorityScore = Math.min(99, 40 + weather.weatherBonus + stageBonus + readinessBonus);
      const matchingQueue = PRIORITY_QUEUE.filter((item) =>
        item.machinery.toLowerCase().includes(keyword)
      );
      const queueToCompare = matchingQueue.length > 0 ? matchingQueue : PRIORITY_QUEUE;
      const outranked = queueToCompare.filter((item) => totalPriorityScore >= item.score).length;
      const projectedRank = queueToCompare.length - outranked + 1;
      const availableUnits = equipment.filter(
        (eq) =>
          eq.status === 'Available' &&
          (eq.categoryLabel.toLowerCase().includes(keyword) || eq.name.toLowerCase().includes(keyword))
      ).length;
      const probability = Math.min(
        98,
        Math.max(
          28,
          Math.round(
            totalPriorityScore * 0.55 +
              Math.round((outranked / queueToCompare.length) * 30) +
              Math.min(18, availableUnits * 6)
          )
        )
      );

      const dateLabel = `${targetDate} · ${startTime} (${durationHours} hrs)`;
      addFarmerBooking({
        id: `bk-${Date.now()}`,
        farmerName: cleanFarmer,
        equipmentName: `${chosen.name} (${standingCrop})`,
        image: chosen.image,
        dateLabel,
        status: probability >= 80 ? 'Confirmed' : 'Pending',
      });
      setEquipmentStatus(chosen.id, 'Booked Today');

      saveLatestRequestXAI({
        id: 'latest-request',
        rank: projectedRank,
        farmer: cleanFarmer,
        village: weather.cityLabel,
        machinery: resourceType,
        cropStage: `${standingCrop} · ${cropStage}`,
        areaAcres: durationHours,
        weatherRisk: `${weather.status} (${weather.rainProb}% Rain)`,
        weatherSeverity:
          weather.status === 'HIGH RISK'
            ? 'high'
            : weather.status === 'MODERATE'
            ? 'moderate'
            : 'low',
        urgency:
          totalPriorityScore >= 85
            ? 'Critical'
            : totalPriorityScore >= 70
            ? 'High'
            : 'Medium',
        score: totalPriorityScore,
        reasonShort: `${standingCrop} at ${cropStage} in ${weather.cityLabel}; ${probability}% dispatch chance.`,
        status: probability >= 80 ? 'Dispatching' : 'Queued',
        aiSummary: `You got ${totalPriorityScore} out of 100 points (Rank #${projectedRank} of ${queueToCompare.length + 1}) for ${chosen.name}. In ${weather.cityLabel}, the rain chance is ${weather.rainProb}%. Your ${standingCrop} crop is at "${cropStage}" (${cropReadiness}) for ${targetDate} at ${startTime}.`,
        factors: {
          weather: {
            pct: Math.round((weather.weatherBonus / Math.max(1, totalPriorityScore)) * 100),
            pts: weather.weatherBonus,
            note: `Weather in ${weather.cityLabel} is ${weather.condition} (${weather.rainProb}% rain).`,
          },
          crop: {
            pct: Math.round((stageBonus / Math.max(1, totalPriorityScore)) * 100),
            pts: stageBonus,
            note: `${standingCrop} crop is at "${cropStage}" stage.`,
          },
          area: {
            pct: Math.round(((40 + readinessBonus) / Math.max(1, totalPriorityScore)) * 100),
            pts: 40 + readinessBonus,
            note: `Base score (40 pts) plus crop condition "${cropReadiness}".`,
          },
          wait: {
            pct: 10,
            pts: weather.weatherBonus > 0 ? 10 : 0,
            note: `Scheduled for ${durationHours} hours on ${targetDate}.`,
          },
        },
        increasingFactors: [
          { label: `Crop stage: ${cropStage}`, pts: `+${stageBonus} pts` },
          { label: `Crop condition: ${cropReadiness}`, pts: `+${readinessBonus} pts` },
        ],
        decreasingFactors: [],
      });

      window.dispatchEvent(new CustomEvent('farmgrid:data-updated'));
      return `${chosen.name} (${dateLabel})`;
    } catch {
      return null;
    }
  }

  const legacyMatch = replyText.match(/\[\[BOOK_EQUIPMENT:([^|\]]+)\|?([^|\]]*)\|?([^\]]*)\]\]/);
  if (legacyMatch) {
    const targetId = legacyMatch[1].trim();
    const datePart = (legacyMatch[2] || 'Tomorrow').trim();
    const timePart = (legacyMatch[3] || '09:00 AM').trim();
    const equipment = getSharedEquipment();
    const chosen =
      equipment.find((e) => e.id === targetId && e.status === 'Available') ||
      equipment.find((e) => e.id === targetId) ||
      equipment.find((e) => e.category === 'tractor' && e.status === 'Available');
    if (!chosen) return null;

    const farmerName = getLoggedInFarmer();
    const dateLabel = `${datePart} · ${timePart}`;
    addFarmerBooking({
      id: `bk-${Date.now()}`,
      farmerName,
      equipmentName: chosen.name,
      image: chosen.image,
      dateLabel,
      status: 'Confirmed',
    });
    setEquipmentStatus(chosen.id, 'Booked Today');
    window.dispatchEvent(new CustomEvent('farmgrid:data-updated'));
    return `${chosen.name} (${dateLabel})`;
  }

  return null;
}

interface VoiceLoginPayload {
  role?: 'farmer' | 'owner' | 'admin';
  email?: string;
  password?: string;
}

function isEmailPromptText(text = ''): boolean {
  if (!text) return false;
  if (/say or type your password|enter your password|your password to sign in|signing you in|welcome back/i.test(text)) {
    return false;
  }
  return /\b(e-?mail(?:\s*id|\s*address)?)\b|ईमेल|ಇಮೇಲ್|மின்னஞ்சல்|ఇమెయిల్|ഇമെയിൽ/i.test(
    text
  );
}

function isPasswordPromptText(text = ''): boolean {
  if (/what is your registered email|registered email address/i.test(text)) return false;
  return /say or type your password|enter your password|your password to sign in|पासवर्ड|ಪಾಸ್‌ವರ್ಡ್|ಪಾಸ್ವರ್ಡ್/i.test(
    text
  );
}

const VALID_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

function normalizeSpokenEmail(raw: string): string {
  let cleaned = raw
    .trim()
    .replace(
      /^(?:my\s+)?(?:registered\s+)?(?:e-?mail(?:\s+id|\s+address)?\s*(?:is|:)|it\s+is|its|it's|use|enter)\s+/i,
      ''
    )
    .replace(/[,;!?]+$/g, '')
    .trim();

  if (VALID_EMAIL_REGEX.test(cleaned)) {
    return cleaned.toLowerCase();
  }

  cleaned = cleaned
    // Normalize @ variants (with or without surrounding spaces, including common STT mishearings like "add" before domains)
    .replace(/\s*(?:at\s+the\s+rate\s+(?:of\s+)?|@\s*the\s*rate(?:\s+of)?|at\s+rate|attherate|at\s+sign|ऐट|ಅಟ್)\s*/gi, '@')
    .replace(/\s+(?:at|add)\s+/gi, '@')
    .replace(/(?:at|add)(?=(?:g\s*mail|yahoo|outlook|hotmail|icloud|proton|ymail|farm\s*grid|rediff|live|msn))/gi, '@')
    // Normalize dot/period variants (including glued "dotcom", "dotin", "dotcoop")
    .replace(/\s*(?:dot|point|period|डॉट|ಡಾಟ್)\s*/gi, '.')
    .replace(/dot(?=(?:com|in|co|org|net|coop|edu|gov)\b)/gi, '.')
    // Common STT mishearing "not com" / "that com" -> ".com"
    .replace(/\s+(?:not|that)\s+(?=(?:com|in|co|org|net|coop)\b)/gi, '.')
    // Other email symbols
    .replace(/\s*(?:underscore|under\s+score)\s*/gi, '_')
    .replace(/\s*(?:hyphen|dash|minus)\s*/gi, '-')
    // Spaced provider names
    .replace(/\b(?:g\s+mail|gee\s+mail|jee\s+mail|g-mail)\b/gi, 'gmail')
    .replace(/\bfarm\s+grid\b/gi, 'farmgrid')
    .replace(/\bhot\s+mail\b/gi, 'hotmail')
    .replace(/\by\s+mail\b/gi, 'ymail')
    // Normalize spaces around @ and .
    .replace(/\s*@\s*/g, '@')
    .replace(/\s*\.\s*/g, '.')
    // Insert missing dot before common TLDs after domain (e.g. "@gmail com" or "@gmailcom" -> "@gmail.com")
    .replace(/@([a-z0-9-]+?)\s*(co)\s*\.?\s*(in|uk)\b/gi, '@$1.$2.$3')
    .replace(/@([a-z0-9-]+?)\s*(com|in|org|net|coop|edu|gov)\b/gi, '@$1.$2')
    // Collapse multiple dots (e.g. ".." -> ".") and remove spaces
    .replace(/\s+/g, '')
    .replace(/\.{2,}/g, '.')
    .replace(/@\.+/g, '@')
    .replace(/^[.,;]+|[.,;]+$/g, '')
    .toLowerCase();

  return cleaned;
}

function extractVoiceLogin(replyText: string): VoiceLoginPayload | null {
  const match = replyText.match(/\[\[VOICE_LOGIN:(\{[\s\S]*?\})\]\]/);
  if (!match) return null;
  try {
    return JSON.parse(match[1]) as VoiceLoginPayload;
  } catch {
    return null;
  }
}

function getCandidateApiBases(): string[] {
  const bases = [API_BASE];
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
    window.location.port !== '4000'
  ) {
    bases.push('http://localhost:4000');
  }
  return Array.from(new Set(bases));
}

function extractNavigateRoute(replyText: string): string | null {
  const match = replyText.match(/\[\[NAVIGATE:([^\]]+)\]\]/);
  return match ? match[1].trim() : null;
}

function normalizeCropAnswer(raw: string): string {
  const s = raw.trim();
  const low = s.toLowerCase();
  if (/^(daddy|padi|paddi|peddy|badi|rice|paddy)$/.test(low) || /\b(daddy|paddy|padi)\b/.test(low)) {
    return 'Paddy';
  }
  if (/\b(sugarcane|sugar cane|ganna|kabbu)\b/.test(low)) return 'Sugarcane';
  if (/\b(maize|mays|maze|corn)\b/.test(low)) return 'Maize';
  if (/\b(wheat|gehu|gehun)\b/.test(low)) return 'Wheat';
  if (/\b(cotton|kapas)\b/.test(low)) return 'Cotton';
  if (/\b(ragi|millet|jowar|bajra)\b/.test(low)) return s;
  return s;
}

function normalizeCropStageAnswer(raw: string): string {
  const low = raw.trim().toLowerCase();
  if (/overripe|harvest ready|ready/.test(low)) return 'Harvest Ready (Overripe)';
  if (/harvest/.test(low)) return 'Harvesting';
  if (/ripen|grow|matur|flowering/.test(low)) return 'Ripening';
  if (/sow|plant|seed/.test(low)) return 'Sowing';
  if (/prep|plough|plow|till/.test(low)) return 'Land Prep';
  return raw.trim();
}

function normalizeSpokenDate(raw: string): string {
  const low = raw.trim().toLowerCase();
  if (/^\d{4}-\d{2}-\d{2}$/.test(low)) return low;
  const isoMatch = low.match(/\d{4}-\d{2}-\d{2}/);
  if (isoMatch) return isoMatch[0];
  if (low.includes('day after tomorrow')) {
    return new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  }
  if (low.includes('tomorrow')) {
    return new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  }
  if (low.includes('today')) {
    return new Date().toISOString().slice(0, 10);
  }
  const parsed = new Date(raw.trim());
  if (!Number.isNaN(parsed.getTime()) && parsed.getFullYear() >= 2024) {
    return parsed.toISOString().slice(0, 10);
  }
  return new Date(Date.now() + 86400000).toISOString().slice(0, 10);
}

function parseSpokenHours(raw: string): number {
  const numMatch = raw.match(/\d+/);
  if (numMatch) return Math.max(1, Math.min(48, Number(numMatch[0])));
  const words: Record<string, number> = {
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    twelve: 12,
  };
  const low = raw.toLowerCase();
  for (const [w, val] of Object.entries(words)) {
    if (new RegExp(`\\b${w}\\b`).test(low)) return val;
  }
  return 4;
}

function normalizeVoiceCommandText(raw: string): string {
  return raw.replace(
    /\b(book|rent|need|hire|want)\s+(?:a\s+|an\s+|the\s+|me\s+a\s+)?(?:factor|tracter|trackter|traktor|tracker)\b/gi,
    '$1 a tractor'
  );
}

function isWeatherQueryText(raw: string): boolean {
  return /\b(weather|temperature|temp|rain|raining|forecast|humidity|wind|climate)\b/i.test(raw);
}

function extractWeatherCity(raw: string): string {
  const m1 = raw.match(/\b(?:weather|temperature|forecast|climate|rain)\s+(?:in|at|for|of|near)\s+([a-zA-Z\s]{2,32})/i);
  if (m1?.[1]) {
    return m1[1].replace(/\b(today|tomorrow|now|right now|please)\b/gi, '').trim();
  }
  const m2 = raw.match(/^([a-zA-Z\s]{2,24})\s+(?:weather|temperature|forecast)\b/i);
  if (m2?.[1] && !/^(what|whats|what's|how|hows|how's|tell|check|current|today|todays)$/i.test(m2[1].trim())) {
    return m2[1].trim();
  }
  return '';
}

async function fetchLiveWeatherForVoice(
  cityHint: string,
  currentWeather: WeatherTelemetry
): Promise<WeatherTelemetry> {
  if (!cityHint) {
    return ensureFreshLiveWeather();
  }
  try {
    return await fetchExactLiveWeather(cityHint);
  } catch {
    return currentWeather;
  }
}

function formatWeatherVoiceReply(w: WeatherTelemetry): string {
  return `Weather in ${w.cityLabel}: ${w.tempC}°C, ${w.condition}, ${w.rainProb}% rain probability (${w.status}), humidity ${w.humidity}%, wind ${w.windKmh} km/h. ${w.decision}`;
}

function isSideQuestionOrCommand(msg: string): boolean {
  return (
    isWeatherQueryText(msg) ||
    /\b(cancel|abort|stop booking|stop login|exit|quit|reset|start over|never mind|forget it|open bookings|show bookings|what tractors)\b/i.test(
      msg
    )
  );
}

function generateLocalVoiceReply(
  history: VoiceTurn[],
  ctx: {
    isPublicHome: boolean;
    farmerName: string;
    weather: WeatherTelemetry;
    equipmentList: { id: string; name: string; category: string; pricePerHour: number; owner: string; status: string }[];
    myBookings: { equipmentName: string; dateLabel: string; status: string }[];
  }
): string {
  const userMsgs = history.filter((m) => m.role === 'user').map((m) => m.content.trim());
  const latestRaw = userMsgs[userMsgs.length - 1] || '';
  const latest = normalizeVoiceCommandText(latestRaw);
  const lower = latest.toLowerCase();

  // 0. Global Cancel / Reset / Exit commands ALWAYS take top priority
  if (
    /\b(cancel|abort|stop booking|stop login|exit|quit|reset|start over|never mind|forget it)\b/i.test(
      lower
    )
  ) {
    return 'Cancelled. How can I help you next? You can say "Book me a tractor", "Login", or "Show my bookings".';
  }

  // 0b. Explicit navigation commands
  if (/\b(open|show|go to|view)\b/i.test(lower)) {
    if (/\bbookings?\b/i.test(lower)) {
      return `Opening your Bookings page now.\n[[NAVIGATE:/bookings]]`;
    }
    if (/\b(equipment|tractors?|harvesters?|machines?)\b/i.test(lower)) {
      const dest = ctx.isPublicHome ? '/equipment' : '/farmer-equipment';
      return `Opening the Equipment catalog now.\n[[NAVIGATE:${dest}]]`;
    }
    if (/\bweather\b/i.test(lower) && !ctx.isPublicHome) {
      return `Opening Weather Analysis now.\n[[NAVIGATE:/weather-analysis]]`;
    }
    if (/\bpriority\s*queue\b/i.test(lower) && !ctx.isPublicHome) {
      return `Opening Smart Priority Queue now.\n[[NAVIGATE:/priority-queue]]`;
    }
    if (/\bpayments?\b/i.test(lower) && !ctx.isPublicHome) {
      return `Opening Payments now.\n[[NAVIGATE:/payments]]`;
    }
    if (/\bdashboard\b/i.test(lower) && !ctx.isPublicHome) {
      return `Opening your Farmer Dashboard now.\n[[NAVIGATE:/farmer-dashboard]]`;
    }
  }

  // 0c. Live Weather Query (works anytime, even mid-booking!)
  if (isWeatherQueryText(latestRaw)) {
    const weatherReply = formatWeatherVoiceReply(ctx.weather);
    const prevAssistant = [...history]
      .reverse()
      .find((m) => m.role === 'assistant')?.content;
    if (
      prevAssistant &&
      /what is your farm name|village or city|which crop|crop stage|which date|start time|how many hours|crop readiness|registered email address/i.test(
        prevAssistant
      )
    ) {
      const qMatch = prevAssistant.match(/[^.!?\n]*\?$/);
      if (qMatch?.[0]) {
        return `${weatherReply} Now, ${qMatch[0].trim()}`;
      }
    }
    return weatherReply;
  }

  // Slice history only after the last completed, failed, or cancelled workflow
  let flowSliceStart = 0;
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const m = history[i];
    if (
      m.role === 'assistant' &&
      (/^(?:cancelled\.|booked\b|opening your\b)/i.test(m.content) ||
        /login failed:|signing you in now|welcome back/i.test(m.content) ||
        /\[\[(?:VOICE_LOGIN|REQUEST_AND_BOOK|NAVIGATE):/.test(m.content))
    ) {
      flowSliceStart = i + 1;
      break;
    }
  }
  const activeSlice = history.slice(flowSliceStart);
  const activeUserMsgs = activeSlice
    .filter((m) => m.role === 'user')
    .map((m) => normalizeVoiceCommandText(m.content.trim()));
  const activeCombined = activeUserMsgs.join(' \n ');

  const switchedToBooking = /\b(book|tractor|harvester|rent)\b/i.test(lower);
  const switchedToLogin = /\b(login|log in|sign in|signin)\b/i.test(lower);

  // 1. Voice Login flow
  const inLoginFlow =
    !switchedToBooking &&
    (/\b(login|log in|sign in|signin)\b/i.test(activeCombined) ||
      activeSlice.some(
        (m) =>
          m.role === 'assistant' &&
          /signing in as a farmer|registered email address|your password to sign in/i.test(
            m.content
          )
      ));

  if (inLoginFlow) {
    let role: 'farmer' | 'owner' | 'admin' | '' = '';
    for (const msg of activeUserMsgs) {
      if (/\bowner\b/i.test(msg)) role = 'owner';
      else if (/\badmin\b/i.test(msg)) role = 'admin';
      else if (/\bfarmer\b/i.test(msg)) role = 'farmer';
    }
    if (!role) {
      return 'Welcome to FarmGrid! Are you signing in as a Farmer, Equipment Owner, or Admin?';
    }

    let email = '';
    for (const msg of activeUserMsgs) {
      const candidate = normalizeSpokenEmail(msg);
      if (VALID_EMAIL_REGEX.test(candidate)) email = candidate;
    }
    if (!email) {
      return `Got it, signing in as ${role}. What is your registered email address? You can say it like name at gmail dot com or type it below.`;
    }

    const emailTurnIdx = activeSlice.findIndex(
      (m) => m.role === 'assistant' && isEmailPromptText(m.content)
    );
    const pwdCandidate =
      emailTurnIdx >= 0
        ? activeSlice
            .slice(emailTurnIdx + 1)
            .reverse()
            .find((m) => m.role === 'user' && !VALID_EMAIL_REGEX.test(normalizeSpokenEmail(m.content)))
            ?.content
        : '';

    if (!pwdCandidate) {
      return 'Please say or type your password to sign in.';
    }

    return `Signing you in now.\n[[VOICE_LOGIN:${JSON.stringify({ role, email, password: pwdCandidate })}]]`;
  }

  // 2. Guided 1-by-1 Request Resource Booking flow (only within activeSlice!)
  const inBookingFlow =
    !switchedToLogin &&
    (/\b(book|rent|hire)\b/i.test(activeCombined) ||
      activeSlice.some(
        (m) =>
          m.role === 'assistant' &&
          /farm name|village or city|which crop|crop stage|which date|start time|how many hours|crop readiness/i.test(
            m.content
          )
      ));

  if (inBookingFlow) {
    const resourceType = /\bharvester\b/i.test(activeCombined) ? 'Harvester' : 'Tractor';
    const keyword = resourceType.toLowerCase();
    const avail =
      ctx.equipmentList.find(
        (e) => e.status === 'Available' && (e.category.includes(keyword) || e.name.toLowerCase().includes(keyword))
      ) || ctx.equipmentList.find((e) => e.status === 'Available');

    if (!avail) {
      return `Sorry, no ${resourceType} units are available right now.`;
    }

    const answerForPrompt = (re: RegExp): string => {
      for (let i = activeSlice.length - 1; i >= 1; i -= 1) {
        if (
          activeSlice[i].role === 'user' &&
          activeSlice[i - 1].role === 'assistant' &&
          re.test(activeSlice[i - 1].content) &&
          !isSideQuestionOrCommand(activeSlice[i].content)
        ) {
          return activeSlice[i].content.trim();
        }
      }
      return '';
    };

    const farmName = answerForPrompt(/what is your farm name/i);
    if (!farmName) {
      return `We have ${avail.name} available at ₹${avail.pricePerHour}/hr. What is your farm name?`;
    }
    const location = answerForPrompt(/village or city/i);
    if (!location) return 'Which village or city is your farm located in?';
    const standingCropRaw = answerForPrompt(/which crop|standing crop/i);
    if (!standingCropRaw) {
      return 'Which crop is currently growing on your farm, like Paddy, Sugarcane, or Maize?';
    }
    const standingCrop = normalizeCropAnswer(standingCropRaw);

    const cropStageRaw = answerForPrompt(/crop stage/i);
    if (!cropStageRaw) {
      return 'What is your crop stage — Harvest Ready, Harvesting, Ripening, Sowing, or Land Prep?';
    }
    const cropStage = normalizeCropStageAnswer(cropStageRaw);

    const targetDateRaw = answerForPrompt(/which date/i);
    if (!targetDateRaw) return 'Which date would you like to schedule it for?';
    const isoDate = normalizeSpokenDate(targetDateRaw);

    const startTime = answerForPrompt(/start time/i);
    if (!startTime) return 'What start time works best?';

    const durationRaw = answerForPrompt(/how many hours/i);
    if (!durationRaw) return 'For how many hours do you need it?';
    const durationHours = parseSpokenHours(durationRaw);

    const cropReadiness = answerForPrompt(/crop readiness/i);
    if (!cropReadiness) {
      return 'And what is your crop readiness — Optimal, Critical, Moderate, or Early Stage?';
    }

    return `Booked ${avail.name} (${standingCrop}) at ₹${avail.pricePerHour}/hr for ${isoDate} at ${startTime}. Opening Bookings now.\n[[REQUEST_AND_BOOK:${JSON.stringify({
      equipmentId: avail.id,
      resourceType,
      farmerName: ctx.farmerName,
      farmName,
      location,
      standingCrop,
      cropStage,
      targetDate: isoDate,
      startTime,
      durationHours,
      cropReadiness,
    })}]]`;
  }

  // 3. Quick Availability / Bookings query
  if (/available|tractor|equipment|machinery/i.test(lower)) {
    const availList = ctx.equipmentList.filter((e) => e.status === 'Available').slice(0, 3);
    if (availList.length === 0) return 'No machinery is currently marked Available.';
    return `Available right now: ${availList.map((e) => `${e.name} at ₹${e.pricePerHour}/hr`).join(', ')}. Say "book me a tractor" anytime to schedule one.`;
  }

  if (/booking/i.test(lower)) {
    if (ctx.myBookings.length === 0) return 'You do not have any bookings yet. Say "book me a tractor" to create one.';
    return `Your latest booking is ${ctx.myBookings[0].equipmentName} (${ctx.myBookings[0].dateLabel}) — ${ctx.myBookings[0].status}.`;
  }

  return ctx.isPublicHome
    ? 'I can log you in by voice or explain FarmGrid features. Say "Login as farmer" to start.'
    : 'I can help check available equipment, open pages, or book a tractor step by step. Try saying "Book me a tractor" or "Show my bookings"!';
}

export const SidebarVoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [autoListen, setAutoListen] = useState(false);
  const [voiceEngine, setVoiceEngine] = useState<'gemini' | 'browser'>('gemini');
  const [audioLevel, setAudioLevel] = useState(0);
  const [aiConnected, setAiConnected] = useState(false);
  const [aiModel, setAiModel] = useState('gemini-3.5-flash-lite');
  const [inputValue, setInputValue] = useState('');
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [bookedBadge, setBookedBadge] = useState('');
  const [error, setError] = useState('');

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const vadRafRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const convIdRef = useRef<string>(`voice-${Date.now()}`);
  const cancelledRef = useRef(false);
  const turnsRef = useRef<VoiceTurn[]>(turns);
  const autoListenRef = useRef(autoListen);
  const startListeningRef = useRef<() => void>(() => {});
  const speakSessionRef = useRef(0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speakTimerRef = useRef<number | null>(null);
  const watchdogTimerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const resolvedApiBaseRef = useRef<string>(API_BASE);

  useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);

  useEffect(() => {
    autoListenRef.current = autoListen;
  }, [autoListen]);

  useEffect(() => {
    let active = true;
    (async () => {
      for (const base of getCandidateApiBases()) {
        try {
          const r = await fetch(`${base}/api/health`);
          if (!r.ok) continue;
          const data = await r.json();
          if (!active || !data) return;
          resolvedApiBaseRef.current = base;
          setAiConnected(Boolean(data.aiConfigured));
          if (data.model) setAiModel(String(data.model));
          return;
        } catch {
          // try next candidate
        }
      }
      if (active) setAiConnected(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.getVoices();
    const handleVoices = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', handleVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', handleVoices);
    };
  }, []);

  const speechCode = LANG_TO_SPEECH_CODE[lang] || 'en-IN';

  const primeSpeech = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.getVoices();
      if (!window.speechSynthesis.speaking) {
        const primer = new SpeechSynthesisUtterance('');
        primer.volume = 0;
        primer.lang = speechCode;
        window.speechSynthesis.speak(primer);
      }
    } catch {
      // ignore primer failure
    }
  }, [speechCode]);

  const stopSpeaking = useCallback(() => {
    speakSessionRef.current += 1;
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (watchdogTimerRef.current !== null) {
      window.clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
    utteranceRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  const speakViaServer = useCallback(
    async (clean: string, sessionId: number, ttsLang = speechCode) => {
      try {
        const res = await fetch(`${resolvedApiBaseRef.current}/api/voice/speak`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: clean.slice(0, 2900),
            language: ttsLang,
          }),
        });
        if (!res.ok || speakSessionRef.current !== sessionId) return;
        const blob = await res.blob();
        if (speakSessionRef.current !== sessionId) return;
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onplay = () => {
          if (speakSessionRef.current === sessionId) setIsSpeaking(true);
        };
        audio.onended = () => {
          if (speakSessionRef.current === sessionId) stopSpeaking();
        };
        audio.onerror = () => {
          if (speakSessionRef.current === sessionId) stopSpeaking();
        };
        await audio.play();
      } catch {
        if (speakSessionRef.current === sessionId) setIsSpeaking(false);
      }
    },
    [speechCode, stopSpeaking]
  );

  const speakText = useCallback(
    (text: string, allowAutoContinue = false) => {
      if (!autoSpeak || typeof window === 'undefined') return;
      const clean = stripMarkdown(text);
      if (!clean) return;

      stopSpeaking();
      const sessionId = speakSessionRef.current;
      const targetTtsLang = detectSpeechLangFromText(clean, speechCode, lang);

      const maybeAutoContinue = () => {
        if (allowAutoContinue && autoListenRef.current && !cancelledRef.current) {
          window.setTimeout(() => {
            if (autoListenRef.current && !cancelledRef.current) {
              startListeningRef.current();
            }
          }, 260);
        }
      };

      const hasNative = 'speechSynthesis' in window;
      if (!hasNative) {
        void speakViaServer(clean, sessionId, targetTtsLang);
        return;
      }

      const startBrowserSpeech = () => {
        if (speakSessionRef.current !== sessionId) return;

        const voices = window.speechSynthesis.getVoices();
        const langPrefix = targetTtsLang.split('-')[0].toLowerCase();
        const exactVoice =
          voices.find((v) => v.lang.toLowerCase() === targetTtsLang.toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ||
          voices.find((v) => v.default) ||
          voices[0];

        // Split long replies into <= 165-char chunks so Chrome never hangs mid-utterance
        const sentences = clean.match(/[^.!?\n।॥]+[.!?\n।॥]*/g) || [clean];
        const chunks: string[] = [];
        let current = '';
        for (const s of sentences) {
          if ((current + ' ' + s).trim().length <= 165) {
            current = (current + ' ' + s).trim();
          } else {
            if (current) chunks.push(current);
            current = s.trim();
          }
        }
        if (current) chunks.push(current);

        let started = false;
        setIsSpeaking(true);

        watchdogTimerRef.current = window.setTimeout(() => {
          if (
            !started &&
            speakSessionRef.current === sessionId &&
            !window.speechSynthesis.speaking &&
            !window.speechSynthesis.pending
          ) {
            void speakViaServer(clean, sessionId, targetTtsLang);
          }
        }, 3000);

        const speakChunk = (idx: number) => {
          if (speakSessionRef.current !== sessionId) return;
          if (idx >= chunks.length) {
            utteranceRef.current = null;
            setIsSpeaking(false);
            maybeAutoContinue();
            return;
          }
          const utterance = new SpeechSynthesisUtterance(chunks[idx]);
          utterance.lang = exactVoice?.lang || targetTtsLang;
          if (exactVoice) utterance.voice = exactVoice;
          utterance.rate = 1.03;
          utterance.volume = 1;

          utterance.onstart = () => {
            started = true;
            if (watchdogTimerRef.current !== null) {
              window.clearTimeout(watchdogTimerRef.current);
              watchdogTimerRef.current = null;
            }
            if (speakSessionRef.current === sessionId) setIsSpeaking(true);
          };
          utterance.onend = () => {
            if (speakSessionRef.current === sessionId) {
              speakChunk(idx + 1);
            }
          };
          utterance.onerror = (ev) => {
            if (speakSessionRef.current !== sessionId) return;
            if (ev.error === 'interrupted' || ev.error === 'canceled') return;
            if (!started) {
              void speakViaServer(clean, sessionId, targetTtsLang);
            } else {
              setIsSpeaking(false);
            }
          };

          utteranceRef.current = utterance;
          window.speechSynthesis.speak(utterance);
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
        };

        speakChunk(0);
      };

      // Chrome silently drops utterances queued synchronously after cancel()
      speakTimerRef.current = window.setTimeout(startBrowserSpeech, 60);
    },
    [autoSpeak, lang, speakViaServer, speechCode, stopSpeaking]
  );

  const sendQuery = useCallback(
    async (rawQuery: string) => {
      const trimmed = rawQuery.trim();
      if (!trimmed || isLoading) return;

      const lastAssistantText = [...turnsRef.current]
        .reverse()
        .find((m) => m.role === 'assistant')?.content;
      const isEmailAnswer = isEmailPromptText(lastAssistantText);
      const isPasswordAnswer = isPasswordPromptText(lastAssistantText);
      const text = isEmailAnswer
        ? normalizeSpokenEmail(trimmed)
        : isPasswordAnswer
        ? trimmed
        : normalizeVoiceCommandText(trimmed);

      setError('');
      setBookedBadge('');
      setInputValue('');
      stopSpeaking();
      primeSpeech();

      const isPublicHome = location.pathname === '/';
      const farmerName = getLoggedInFarmer();
      const equipmentList = getSharedEquipment().map((e) => ({
        id: e.id,
        name: e.name,
        category: e.category,
        pricePerHour: e.pricePerHour,
        distanceKm: e.distanceKm,
        owner: e.owner,
        status: e.status,
      }));
      const myBookings = getBookingsForFarmer(farmerName).map((b) => ({
        equipmentName: b.equipmentName,
        dateLabel: b.dateLabel,
        status: b.status,
      }));
      let weather = getSyncedWeather();
      if (isWeatherQueryText(text)) {
        const cityHint = extractWeatherCity(text);
        weather = await fetchLiveWeatherForVoice(cityHint, weather);
      }

      const nextHistory: VoiceTurn[] = [
        ...turnsRef.current,
        { role: 'user', content: text, masked: isPasswordAnswer },
      ];
      setTurns([...nextHistory, { role: 'assistant', content: '' }]);
      setIsLoading(true);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      let fullReply = '';

      try {
        let res: Response | null = null;

        for (const base of getCandidateApiBases()) {
          try {
            const candidateRes = await fetch(`${base}/api/chat`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'text/event-stream',
              },
              body: JSON.stringify({
                conversationId: convIdRef.current,
                voiceMode: true,
                messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
                farmContext: {
                  isPublicHome,
                  farmerName,
                  preferredLanguage: lang,
                  equipmentList,
                  myBookings,
                  weather,
                },
              }),
              signal: controller.signal,
            });
            if (candidateRes.ok && candidateRes.body) {
              resolvedApiBaseRef.current = base;
              setAiConnected(true);
              res = candidateRes;
              break;
            }
          } catch (fetchErr) {
            if ((fetchErr as Error)?.name === 'AbortError') throw fetchErr;
          }
        }

        if (!res) {
          // Seamless fallback when backend /api/chat fails (e.g. 404, 503 missing key, 500, 502, 429, or unreachable)
          setAiConnected(false);
          fullReply = generateLocalVoiceReply(nextHistory, {
            isPublicHome,
            farmerName,
            weather,
            equipmentList,
            myBookings,
          });
        } else {
          try {
            const reader = res.body!.getReader();
            const decoder = new TextDecoder('utf-8');
            let buffer = '';

            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });
              const frames = buffer.split(/\r?\n\r?\n/);
              buffer = frames.pop() || '';

              for (const frame of frames) {
                const parsed = parseSseFrame(frame);
                if (!parsed) continue;
                if (parsed.event === 'token' && typeof parsed.data?.text === 'string') {
                  fullReply += parsed.data.text;
                  setTurns([...nextHistory, { role: 'assistant', content: fullReply }]);
                } else if (parsed.event === 'error') {
                  throw new Error(parsed.data?.message || 'Unable to stream reply.');
                }
              }
            }

            if (buffer.trim()) {
              const parsed = parseSseFrame(buffer);
              if (parsed?.event === 'token' && typeof parsed.data?.text === 'string') {
                fullReply += parsed.data.text;
                setTurns([...nextHistory, { role: 'assistant', content: fullReply }]);
              }
            }
          } catch (streamErr) {
            if ((streamErr as Error)?.name === 'AbortError') throw streamErr;
            if (!fullReply.trim()) {
              setAiConnected(false);
              fullReply = generateLocalVoiceReply(nextHistory, {
                isPublicHome,
                farmerName,
                weather,
                equipmentList,
                myBookings,
              });
            }
          }

          if (!fullReply.trim()) {
            fullReply = generateLocalVoiceReply(nextHistory, {
              isPublicHome,
              farmerName,
              weather,
              equipmentList,
              myBookings,
            });
          }
        }

        if (fullReply.trim()) {
          const loginPayload = extractVoiceLogin(fullReply);
          const bookedLabel = executeVoiceBooking(fullReply);
          const navRoute = extractNavigateRoute(fullReply);
          const visibleReply = cleanDisplayReply(fullReply);

          if (loginPayload && loginPayload.email && loginPayload.password) {
            const cleanEmail = normalizeSpokenEmail(loginPayload.email);
            const fallbackRole =
              loginPayload.role === 'owner' || loginPayload.role === 'admin'
                ? loginPayload.role
                : 'farmer';

            const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
              email: cleanEmail,
              password: loginPayload.password,
            });

            if (authErr || !authData.user) {
              const failMsg = `Login failed: ${authErr?.message || 'Invalid login credentials'}. Let's try again — what is your registered email address?`;
              setError(failMsg);
              setTurns([...nextHistory, { role: 'assistant', content: failMsg }]);
              speakText(failMsg);
              return;
            }

            const hydrated = await hydrateAuthenticatedUserProfile(fallbackRole, true);
            if (hydrated.blocked) {
              const blockedMsg = 'This account has been suspended. Please contact an Administrator.';
              setError(blockedMsg);
              setTurns([...nextHistory, { role: 'assistant', content: blockedMsg }]);
              speakText(blockedMsg);
              return;
            }
            if (hydrated.roleMismatch) {
              const mismatchMsg = `Login failed: This account is registered as a ${hydrated.role}, not ${fallbackRole}. Let's try again — what is your ${fallbackRole} registered email address?`;
              setError(mismatchMsg);
              setTurns([...nextHistory, { role: 'assistant', content: mismatchMsg }]);
              speakText(mismatchMsg);
              return;
            }

            const roleDest = {
              farmer: '/farmer-dashboard',
              owner: '/owner-dashboard',
              admin: '/admin-dashboard',
            } as const;

            const successMsg =
              visibleReply ||
              `Welcome back${hydrated.fullName ? `, ${hydrated.fullName}` : ''}! Opening your ${hydrated.role} dashboard now.`;
            setTurns([...nextHistory, { role: 'assistant', content: successMsg }]);
            speakText(successMsg);
            navigate(roleDest[hydrated.role]);
            return;
          }

          setTurns([...nextHistory, { role: 'assistant', content: visibleReply }]);
          speakText(visibleReply, true);

          if (bookedLabel) {
            setBookedBadge(`Booked: ${bookedLabel}`);
            navigate('/bookings');
          } else if (navRoute && navRoute.startsWith('/')) {
            navigate(navRoute);
          }
        }
      } catch (err) {
        if ((err as Error)?.name !== 'AbortError') {
          setError((err as Error)?.message || 'Unable to reach FarmGrid AI.');
          setTurns(nextHistory);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, lang, location.pathname, navigate, primeSpeech, speakText, stopSpeaking]
  );

  const stopMediaTracks = useCallback(() => {
    if (vadRafRef.current !== null) {
      cancelAnimationFrame(vadRafRef.current);
      vadRafRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    recorderRef.current = null;
    setAudioLevel(0);
  }, []);

  const stopListening = useCallback(() => {
    cancelledRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      try {
        recorderRef.current.stop();
      } catch {
        stopMediaTracks();
      }
    }
  }, [stopMediaTracks]);

  const startServerRecording = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof window === 'undefined' ||
      typeof window.MediaRecorder === 'undefined'
    ) {
      setError('Microphone not available. Type your response below.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
      } catch {
        recorder = new MediaRecorder(stream);
      }
      recorderRef.current = recorder;
      const startedAt = Date.now();

      const lastAssistantText = [...turnsRef.current]
        .reverse()
        .find((m) => m.role === 'assistant')?.content;
      const isAskingEmail = isEmailPromptText(lastAssistantText);
      const isAskingPassword = isPasswordPromptText(lastAssistantText);
      const contextHint = isAskingEmail ? 'email' : isAskingPassword ? 'password' : 'farm_booking';
      const sttLang = isAskingEmail || isAskingPassword ? 'en-IN' : speechCode;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = async () => {
        setIsListening(false);
        stopMediaTracks();
        if (cancelledRef.current || chunks.length === 0) return;

        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 350) {
          setError('Speak clearly for at least 1 second, or type below.');
          return;
        }
        const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
        setIsTranscribing(true);

        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const s = String(reader.result || '');
              const idx = s.indexOf(',');
              resolve(idx >= 0 ? s.slice(idx + 1) : '');
            };
            reader.onerror = () => reject(new Error('Failed to read audio.'));
            reader.readAsDataURL(blob);
          });

          const res = await fetch(`${resolvedApiBaseRef.current}/api/voice/transcribe`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: blob.type || 'audio/webm',
              durationSeconds,
              language: sttLang,
              contextHint,
            }),
          });
          const payload = await res.json().catch(() => null);
          if (!res.ok) {
            throw new Error(payload?.error?.message || 'Voice transcription failed.');
          }
          const rawTranscript = String(payload?.text || '').trim();
          if (!rawTranscript) {
            setError('No speech detected. Tap mic or type below.');
            return;
          }

          if (isAskingEmail) {
            const normalized = normalizeSpokenEmail(rawTranscript);
            if (VALID_EMAIL_REGEX.test(normalized)) {
              void sendQuery(normalized);
            } else {
              setInputValue(normalized);
              setError(
                'Check your email address below (tap @ or . if needed) and press Send, or tap mic to say it again.'
              );
            }
            return;
          }

          void sendQuery(rawTranscript);
        } catch (err) {
          setIsTranscribing(false);
          // Seamless fallback to Fast Mic (browser Web Speech) if server STT is unavailable on Vercel
          if (getSpeechCtor()) {
            setVoiceEngine('browser');
            setAiConnected(false);
            setError('Switched to Fast Mic (browser voice). Tap mic to speak, or type below.');
          } else {
            setError((err as Error)?.message || 'Voice input failed. Type below.');
          }
          return;
        } finally {
          setIsTranscribing(false);
        }
      };

      setError('');
      setIsListening(true);
      recorder.start(250);

      // Web Audio VAD: track live mic amplitude and auto-submit after 1.35s of silence
      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxCtor) {
        const ctx = new AudioCtxCtor();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);
        const data = new Uint8Array(analyser.fftSize);
        let hasSpoken = false;
        let lastSpokeAt = Date.now();

        const tickVad = () => {
          if (!recorderRef.current || recorderRef.current.state !== 'recording') return;
          analyser.getByteTimeDomainData(data);
          let sumSq = 0;
          for (let i = 0; i < data.length; i += 1) {
            const norm = (data[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / data.length);
          const scaled = Math.min(1, rms * 6);
          setAudioLevel(scaled);

          const now = Date.now();
          if (rms > 0.025) {
            hasSpoken = true;
            lastSpokeAt = now;
          }

          if ((hasSpoken && now - lastSpokeAt > 1350) || now - startedAt > 20000) {
            stopListening();
            return;
          }
          vadRafRef.current = requestAnimationFrame(tickVad);
        };
        vadRafRef.current = requestAnimationFrame(tickVad);
      }
    } catch {
      stopMediaTracks();
      setIsListening(false);
      setError('Allow microphone access or type your response below.');
    }
  }, [sendQuery, speechCode, stopListening, stopMediaTracks]);

  const startListening = useCallback(() => {
    if (isListening || isTranscribing || isLoading) return;
    stopSpeaking();
    setError('');
    cancelledRef.current = false;

    const hasMediaRecorder =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof window !== 'undefined' &&
      typeof window.MediaRecorder !== 'undefined';

    if (voiceEngine === 'gemini' && aiConnected && hasMediaRecorder) {
      void startServerRecording();
      return;
    }

    const SpeechCtor = getSpeechCtor();
    if (!SpeechCtor) {
      void startServerRecording();
      return;
    }

    try {
      const lastAssistantText = [...turnsRef.current]
        .reverse()
        .find((m) => m.role === 'assistant')?.content;
      const isAskingEmail = isEmailPromptText(lastAssistantText);
      const isAskingPassword = isPasswordPromptText(lastAssistantText);

      const recognition = new SpeechCtor();
      recognition.lang = isAskingEmail || isAskingPassword ? 'en-IN' : speechCode;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = isAskingEmail ? 3 : 1;

      let committed = '';
      let interim = '';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (ev) => {
        interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
          const r = ev.results[i];
          let chosenAlt = r[0]?.transcript || '';
          if (isAskingEmail && r.length > 1) {
            for (let a = 0; a < r.length; a += 1) {
              const cand = r[a]?.transcript || '';
              if (VALID_EMAIL_REGEX.test(normalizeSpokenEmail(cand))) {
                chosenAlt = cand;
                break;
              }
            }
          }
          if (r.isFinal) {
            committed = `${committed} ${chosenAlt}`.trim();
          } else {
            interim = `${interim} ${chosenAlt}`.trim();
          }
        }
        const combined = `${committed} ${interim}`.trim();
        setInputValue(isAskingEmail ? normalizeSpokenEmail(combined) : combined);
      };

      recognition.onerror = (ev) => {
        setIsListening(false);
        recognitionRef.current = null;
        if (
          (ev.error === 'network' ||
            ev.error === 'service-not-allowed' ||
            ev.error === 'language-not-supported') &&
          aiConnected
        ) {
          void startServerRecording();
          return;
        }
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setError('Microphone permission denied. Type your response below.');
        } else if (ev.error === 'no-speech') {
          setError('No speech detected. Tap mic to try again.');
        } else {
          setError('Could not capture voice. Tap mic or type below.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
        if (cancelledRef.current) return;
        const output = `${committed} ${interim}`.trim();
        if (!output) return;

        if (isAskingEmail) {
          const normalized = normalizeSpokenEmail(output);
          if (VALID_EMAIL_REGEX.test(normalized)) {
            void sendQuery(normalized);
          } else {
            setInputValue(normalized);
            setError(
              'Check your email address below (tap @ or . if needed) and press Send, or tap mic to say it again.'
            );
          }
          return;
        }

        void sendQuery(output);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setError('Microphone unavailable. Type your response below.');
    }
  }, [aiConnected, isListening, isLoading, isTranscribing, sendQuery, speechCode, startServerRecording, stopSpeaking, voiceEngine]);

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  const handleClose = useCallback(() => {
    cancelledRef.current = true;
    try {
      recognitionRef.current?.abort();
    } catch {
      // ignore
    }
    recognitionRef.current = null;
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      try {
        recorderRef.current.stop();
      } catch {
        stopMediaTracks();
      }
    }
    abortRef.current?.abort();
    stopSpeaking();
    setIsListening(false);
    setIsTranscribing(false);
    setIsLoading(false);
    setError('');
    setOpen(false);
  }, [stopMediaTracks, stopSpeaking]);

  const handleTriggerClick = useCallback(() => {
    primeSpeech();
    if (!open) {
      setOpen(true);
      startListening();
      return;
    }
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, open, primeSpeech, startListening, stopListening]);

  const toggleAutoSpeak = useCallback(() => {
    if (isSpeaking) stopSpeaking();
    setAutoSpeak((v) => !v);
  }, [isSpeaking, stopSpeaking]);

  const toggleAutoListen = useCallback(() => {
    setAutoListen((v) => !v);
  }, []);

  const toggleVoiceEngine = useCallback(() => {
    setVoiceEngine((v) => (v === 'gemini' ? 'browser' : 'gemini'));
  }, []);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
      stopMediaTracks();
      abortRef.current?.abort();
      stopSpeaking();
    };
  }, [stopMediaTracks, stopSpeaking]);

  return (
    <SidebarVoiceContext.Provider
      value={{
        open,
        isListening,
        isTranscribing,
        isLoading,
        isSpeaking,
        autoSpeak,
        autoListen,
        voiceEngine,
        audioLevel,
        aiConnected,
        aiModel,
        inputValue,
        turns,
        bookedBadge,
        error,
        setInputValue,
        toggleAutoSpeak,
        toggleAutoListen,
        toggleVoiceEngine,
        handleTriggerClick,
        stopListening,
        handleClose,
        sendQuery,
        speakText,
        cleanDisplayReply,
        stripMarkdown,
      }}
    >
      {children}
    </SidebarVoiceContext.Provider>
  );
};

export function useSidebarVoice(): SidebarVoiceContextValue {
  const ctx = useContext(SidebarVoiceContext);
  if (!ctx) {
    throw new Error('useSidebarVoice must be used inside SidebarVoiceProvider');
  }
  return ctx;
}

