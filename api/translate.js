import 'dotenv/config';
import { createAIProvider } from '../server/ai-chatbot/services/ai/index.js';

const LANG_NAMES = {
  hi: 'Hindi (हिन्दी)',
  kn: 'Kannada (ಕನ್ನಡ)',
  te: 'Telugu (తెలుగు)',
  ta: 'Tamil (தமிழ்)',
  ml: 'Malayalam (മലയാളം)',
  mr: 'Marathi (मराठी)',
  gu: 'Gujarati (ગુજરાતી)',
  bn: 'Bengali (বাংলা)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
  or: 'Odia (ଓଡ଼ିଆ)',
  as: 'Assamese (অসমীয়া)',
  ur: 'Urdu (اردو)',
};

function parseBody(raw) {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }
  return raw;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST.' } });
  }

  const aiProvider = createAIProvider(process.env);
  const body = parseBody(req.body);
  const targetLang = typeof body.targetLang === 'string' ? body.targetLang.trim() : '';
  const rawTexts = Array.isArray(body.texts) ? body.texts : [];

  if (!targetLang || targetLang === 'en' || rawTexts.length === 0) {
    return res.status(200).json({ translations: rawTexts });
  }

  const texts = rawTexts
    .filter((item) => typeof item === 'string' && item.trim().length > 0)
    .slice(0, 60);

  if (texts.length === 0) {
    return res.status(200).json({ translations: [] });
  }

  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) controller.abort('client_disconnected');
  });

  try {
    const targetLangName =
      (typeof body.targetLangName === 'string' && body.targetLangName.trim()) ||
      LANG_NAMES[targetLang] ||
      targetLang;

    const translations = await aiProvider.translateBatch({
      texts,
      targetLang,
      targetLangName,
      signal: controller.signal,
    });
    return res.status(200).json({ translations });
  } catch (err) {
    const status = err?.status || 502;
    return res.status(status).json({
      error: {
        code: err?.code || 'TRANSLATE_ERROR',
        message: err?.message || 'Unable to translate UI content.',
      },
      translations: texts,
    });
  }
}

