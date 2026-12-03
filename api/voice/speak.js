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
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const language = typeof body.language === 'string' ? body.language : 'en-IN';
  const voiceName = typeof body.voiceName === 'string' ? body.voiceName : undefined;

  if (!text) {
    return res.status(400).json({
      error: { code: 'VOICE_VALIDATION_ERROR', message: 'Text to speak cannot be empty.' },
    });
  }

  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) controller.abort('client_disconnected');
  });

  try {
    const result = await aiProvider.synthesize({
      text: text.slice(0, 3000),
      language,
      voiceName,
      signal: controller.signal,
    });
    res.setHeader('Content-Type', result.mimeType || 'audio/wav');
    res.setHeader('Content-Length', result.audioBuffer.length);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(result.audioBuffer);
  } catch (err) {
    const status = err?.status || 502;
    return res.status(status).json({
      error: {
        code: err?.code || 'TTS_ERROR',
        message: err?.message || 'Unable to synthesize speech.',
      },
    });
  }
}

