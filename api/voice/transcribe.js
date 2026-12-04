import 'dotenv/config';
import { createAIProvider } from '../../server/ai-chatbot/services/ai/index.js';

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
  const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64 : '';
  const rawMime = typeof body.mimeType === 'string' ? body.mimeType : 'audio/webm';
  const cleanMimeType = rawMime.split(';')[0].trim().toLowerCase();
  const durationSeconds = typeof body.durationSeconds === 'number' ? body.durationSeconds : undefined;
  const languageHint = typeof body.language === 'string' ? body.language : 'auto';
  const contextHint = typeof body.contextHint === 'string' ? body.contextHint : '';

  if (audioBase64.length < 16) {
    return res.status(400).json({
      error: { code: 'VOICE_VALIDATION_ERROR', message: 'Recorded audio is too short.' },
    });
  }

  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) controller.abort('client_disconnected');
  });

  try {
    const result = await aiProvider.transcribe({
      audioBase64,
      mimeType: cleanMimeType,
      durationSeconds,
      languageHint,
      contextHint,
      signal: controller.signal,
    });
    return res.status(200).json({
      success: true,
      text: result.text,
      detectedLanguage: result.detectedLanguage,
    });
  } catch (err) {
    const status = err?.status || 502;
    return res.status(status).json({
      error: {
        code: err?.code || 'TRANSCRIBE_ERROR',
        message: err?.message || 'Unable to transcribe voice recording.',
      },
    });
  }
}

