import { Router } from 'express';
import { buildSystemPrompt } from '../services/systemPrompt.js';
import { createChatValidator } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';
import { supabasePublic } from '../../lib/supabase.mjs';

function writeSseEvent(res, event, data) {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

export function createChatRouter({
  provider,
  rateLimiter,
  maxMessageLength = 4000,
  maxHistoryMessages = 24,
  activeGenerations = new Map(),
} = {}) {
  const router = Router();
  const validateChatRequest = createChatValidator({
    maxMessageLength,
    maxHistoryMessages,
  });

  const middlewares = [];
  if (rateLimiter) {
    middlewares.push(rateLimiter);
  }
  middlewares.push(validateChatRequest);

  router.post('/', ...middlewares, async (req, res, next) => {
    const { conversationId, voiceMode, messages, attachments, farmContext } = req.validatedChat;
    const providerInfo = provider.getInfo();

    // Check configuration before opening SSE stream if unconfigured
    if (!provider.isConfigured() && !provider.client) {
      return next(
        new AppError(
          'AI provider is not configured. Add GEMINI_API_KEY in backend/.env and restart the server.',
          { status: 503, code: 'AI_NOT_CONFIGURED' }
        )
      );
    }

    const abortController = new AbortController();

    if (conversationId) {
      // Abort any stale in-flight generation for the same conversation
      const previous = activeGenerations.get(conversationId);
      if (previous) {
        previous.abort('superseded');
      }
      activeGenerations.set(conversationId, abortController);
    }

    // Abort upstream Gemini request if the client disconnects before completion
    const handleClientClose = () => {
      if (!res.writableEnded) {
        abortController.abort('client_disconnected');
      }
    };
    res.on('close', handleClientClose);

    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof res.flushHeaders === 'function') {
      res.flushHeaders();
    }

    let resolvedFarmContext = farmContext;
    if (!resolvedFarmContext || !Array.isArray(resolvedFarmContext.equipmentList)) {
      try {
        const [{ data: eqRows }, { data: bkRows }] = await Promise.all([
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
        resolvedFarmContext = {
          ...(resolvedFarmContext || {}),
          equipmentList: (eqRows || []).map((row) => ({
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
      } catch {
        // Proceed with client context or empty fallback
      }
    }

    const latestUserMessage = messages[messages.length - 1]?.content || '';
    const systemPrompt = buildSystemPrompt(latestUserMessage, {
      voiceMode,
      farmContext: resolvedFarmContext,
    });

    try {
      for await (const event of provider.streamChat({
        messages,
        attachments,
        systemPrompt,
        signal: abortController.signal,
      })) {
        if (abortController.signal.aborted) {
          break;
        }
        if (event.type === 'token' && event.text) {
          writeSseEvent(res, 'token', { text: event.text });
        }
      }

      if (!abortController.signal.aborted) {
        writeSseEvent(res, 'done', {
          provider: providerInfo.provider,
          model: providerInfo.model,
        });
      }
    } catch (error) {
      if (!abortController.signal.aborted) {
        const code = error?.code || 'STREAM_ERROR';
        const message =
          error?.message || 'Unable to generate a response right now.';
        writeSseEvent(res, 'error', { code, message });
      }
    } finally {
      res.off('close', handleClientClose);
      if (
        conversationId &&
        activeGenerations.get(conversationId) === abortController
      ) {
        activeGenerations.delete(conversationId);
      }
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  // Backend is stateless by default (conversation history lives in client localStorage);
  // DELETE aborts any in-flight generation for :id and acknowledges cleanup cleanly.
  router.delete('/:id', (req, res) => {
    const conversationId = req.params.id;
    const active = activeGenerations.get(conversationId);
    let aborted = false;

    if (active) {
      active.abort('conversation_deleted');
      activeGenerations.delete(conversationId);
      aborted = true;
    }

    res.status(200).json({
      success: true,
      conversationId,
      aborted,
      message: 'Conversation state cleared.',
    });
  });

  return router;
}

