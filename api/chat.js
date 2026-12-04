import 'dotenv/config';
import { createAIProvider } from '../server/ai-chatbot/services/ai/index.js';
import { buildSystemPrompt } from '../server/ai-chatbot/services/systemPrompt.js';
import { supabasePublic } from '../server/lib/supabase.mjs';

function writeSseEvent(res, event, data) {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST.' } });
  }

  const aiProvider = createAIProvider(process.env);
  if (!aiProvider.isConfigured() && !aiProvider.client) {
    return res.status(503).json({
      error: {
        code: 'AI_NOT_CONFIGURED',
        message: 'GEMINI_API_KEY is not configured in deployment environment variables.',
      },
    });
  }

  let body = {};
  if (typeof req.body === 'string') {
    try {
      body = JSON.parse(req.body || '{}');
    } catch {
      return res.status(400).json({
        error: { code: 'INVALID_JSON', message: 'Invalid JSON request body.' },
      });
    }
  } else {
    body = req.body || {};
  }
  const messages = Array.isArray(body.messages)
    ? body.messages
        .map((m) => ({
          role: m?.role === 'model' ? 'assistant' : m?.role === 'assistant' ? 'assistant' : 'user',
          content: String(m?.content || '').trim(),
        }))
        .filter((m) => m.content.length > 0)
        .slice(-24)
    : [];

  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'A non-empty user message is required.' },
    });
  }

  let resolvedFarmContext = body.farmContext || null;
  if (!resolvedFarmContext || !Array.isArray(resolvedFarmContext.equipmentList)) {
    try {
      const dbLookup = Promise.all([
        supabasePublic
          .from('equipment')
          .select('id, name, category, price_per_hour, distance_km, owner, status')
          .limit(20),
        supabasePublic
          .from('bookings')
          .select('equipment_name, date_label, status')
          .order('created_at', { ascending: false })
          .limit(10),
      ]);
      const timeoutPromise = new Promise((resolve) =>
        setTimeout(() => resolve([{ data: [] }, { data: [] }]), 2000)
      );
      const [{ data: eqRows }, { data: bkRows }] = await Promise.race([dbLookup, timeoutPromise]);
      if (Array.isArray(eqRows) && eqRows.length > 0) {
        resolvedFarmContext = {
          ...(resolvedFarmContext || {}),
          equipmentList: eqRows.map((row) => ({
            id: row.id,
            name: row.name,
            category: row.category,
            pricePerHour: row.price_per_hour,
            distanceKm: row.distance_km,
            owner: row.owner,
            status: row.status,
          })),
          myBookings: (bkRows || []).map((row) => ({
            equipmentName: row.equipment_name,
            dateLabel: row.date_label,
            status: row.status,
          })),
        };
      }
    } catch {
      // ignore fallback DB failure
    }
  }

  const latestUserMessage = messages[messages.length - 1]?.content || '';
  const systemPrompt = buildSystemPrompt(latestUserMessage, {
    voiceMode: Boolean(body.voiceMode),
    farmContext: resolvedFarmContext,
  });

  const abortController = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) abortController.abort('client_disconnected');
  });

  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  if (typeof res.flushHeaders === 'function') res.flushHeaders();

  try {
    for await (const event of aiProvider.streamChat({
      messages,
      attachments: Array.isArray(body.attachments) ? body.attachments : [],
      systemPrompt,
      signal: abortController.signal,
    })) {
      if (abortController.signal.aborted) break;
      if (event.type === 'token' && event.text) {
        writeSseEvent(res, 'token', { text: event.text });
      }
    }
    if (!abortController.signal.aborted) {
      const info = aiProvider.getInfo();
      writeSseEvent(res, 'done', { provider: info.provider, model: info.model });
    }
  } catch (err) {
    if (!abortController.signal.aborted) {
      writeSseEvent(res, 'error', {
        code: err?.code || 'STREAM_ERROR',
        message: err?.message || 'Unable to generate a response right now.',
      });
    }
  } finally {
    if (!res.writableEnded) res.end();
  }
}

