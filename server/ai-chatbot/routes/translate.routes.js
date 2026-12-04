import { Router } from 'express';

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

export function createTranslateRouter({ provider }) {
  const router = Router();

  router.post('/', async (req, res, next) => {
    try {
      const targetLang = typeof req.body?.targetLang === 'string' ? req.body.targetLang.trim() : '';
      const rawTexts = Array.isArray(req.body?.texts) ? req.body.texts : [];

      if (!targetLang || targetLang === 'en' || rawTexts.length === 0) {
        return res.json({ translations: rawTexts });
      }

      const texts = rawTexts
        .filter((item) => typeof item === 'string' && item.trim().length > 0)
        .slice(0, 60);

      if (texts.length === 0) {
        return res.json({ translations: [] });
      }

      const controller = new AbortController();
      res.on('close', () => {
        if (!res.writableEnded) controller.abort('client_disconnected');
      });

      const targetLangName =
        (typeof req.body?.targetLangName === 'string' && req.body.targetLangName.trim()) ||
        LANG_NAMES[targetLang] ||
        targetLang;

      const translations = await provider.translateBatch({
        texts,
        targetLang,
        targetLangName,
        signal: controller.signal,
      });

      return res.json({ translations });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

