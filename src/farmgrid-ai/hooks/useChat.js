import { useCallback, useEffect, useRef, useState } from 'react';
import { deleteConversationRemote, streamChat } from '../services/api.js';
import { createId } from '../utils/dateGroups.js';

function readJsonFromStorage(key, fallback = null) {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function buildFarmGridLocalFallbackReply(rawQuery) {
  const q = String(rawQuery || '').toLowerCase();
  const weather = readJsonFromStorage('farmgrid_synced_weather_v1', null);
  const equipment = readJsonFromStorage('farmgrid_shared_equipment_v1', []);
  const bookings = readJsonFromStorage('farmgrid_bookings_v1', []);

  if (/\b(weather|rain|temperature|temp|forecast|humidity|wind|climate)\b/.test(q)) {
    if (weather?.cityLabel) {
      return `**Live Weather for ${weather.cityLabel}:** ${weather.tempC}°C (${weather.condition}), **${weather.rainProb}%** 48h rain probability (${weather.status}), Humidity ${weather.humidity}%, Wind ${weather.windKmh} km/h.\n\n**AI Advisory:** ${weather.decision || 'Conditions look manageable for field operations.'}`;
    }
    return 'Check the **Weather Analysis** tab or **Request Resource** page to sync real-time Open-Meteo telemetry for your city.';
  }

  if (/\b(booking|bookings|schedule|status|reserved)\b/.test(q)) {
    if (Array.isArray(bookings) && bookings.length > 0) {
      const list = bookings
        .slice(0, 4)
        .map((b) => `- **${b.equipmentName}** (${b.dateLabel}) — *${b.status}*`)
        .join('\n');
      return `Here are your recent FarmGrid bookings:\n\n${list}\n\nOpen **Booking Status** to track live dispatch progress.`;
    }
    return 'You currently have no active machinery bookings. Visit **Request Resource** or ask the **FarmGrid AI Voice** assistant in the sidebar to book a tractor or harvester.';
  }

  if (/\b(tractor|harvester|rotavator|tiller|sprayer|equipment|machinery|available|rent|book|price|rate)\b/.test(q)) {
    const list = Array.isArray(equipment) ? equipment.filter((e) => e.status === 'Available').slice(0, 4) : [];
    if (list.length > 0) {
      const bullets = list
        .map((e) => `- **${e.name}** — ₹${e.pricePerHour}/hr (${e.distanceKm} km away · Owner: ${e.owner})`)
        .join('\n');
      return `Available machinery near your hub right now:\n\n${bullets}\n\nTo schedule one, click **Browse Equipment** or use **Request Resource** for AI priority ranking.`;
    }
    return 'Machinery available on FarmGrid includes **Mahindra 575 DI Tractor** (₹850/hr), **Swaraj 744 FE Tractor** (₹800/hr), **Combine Harvester X9** (₹2,500/hr), and **Shaktiman 6ft Rotavator** (₹550/hr). Visit **Browse Equipment** or **Request Resource** to book.';
  }

  if (/\b(priority|rank|score|xai|explain|queue)\b/.test(q)) {
    return 'FarmGrid ranks machinery requests out of **100 points** using live **48h weather/rain risk**, **crop growth stage** (Harvest Ready gets highest urgency), **crop readiness**, and **queue waiting time**. Check **Explainable AI** to inspect the exact step-by-step score breakdown.';
  }

  return 'I am **FarmGrid AI**, here to help with **tractors & harvesters**, **live weather risk**, **smart priority scoring**, and **bookings**.\n\nTry asking:\n- "What is today\'s weather advisory?"\n- "Which tractors are available?"\n- "Show my current bookings"\n- "How does priority ranking work?"';
}

export function useChat({
  apiBaseUrl,
  conversationsState,
}) {
  const {
    activeConversation,
    createNewChat,
    selectConversation,
    deleteConversation,
    clearAllConversations,
    updateConversationMessages,
    setMessageFeedback,
  } = conversationsState;

  const [isStreaming, setIsStreaming] = useState(false);
  const [waitingForFirstToken, setWaitingForFirstToken] = useState(false);
  const [error, setError] = useState(null);
  const [retryPayload, setRetryPayload] = useState(null);

  const abortControllerRef = useRef(null);
  const isStreamingRef = useRef(false);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const stopGenerating = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    isStreamingRef.current = false;
    setIsStreaming(false);
    setWaitingForFirstToken(false);
  }, []);

  const dismissError = useCallback(() => {
    setError(null);
    setRetryPayload(null);
  }, []);

  const runStream = useCallback(
    async ({
      conversationId,
      historyForApi,
      assistantMessageId,
      attachments = [],
      voiceMode = false,
    }) => {
      if (isStreamingRef.current) return;

      setError(null);
      setRetryPayload(null);
      isStreamingRef.current = true;
      setIsStreaming(true);
      setWaitingForFirstToken(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      let receivedAnyToken = false;

      try {
        await streamChat({
          apiBaseUrl,
          conversationId,
          voiceMode,
          messages: historyForApi,
          attachments,
          signal: controller.signal,
          onToken(chunkText) {
            if (!receivedAnyToken) {
              receivedAnyToken = true;
              setWaitingForFirstToken(false);
            }
            updateConversationMessages(conversationId, (prevMsgs) =>
              prevMsgs.map((msg) =>
                msg.id === assistantMessageId
                  ? { ...msg, content: (msg.content || '') + chunkText }
                  : msg
              )
            );
          },
        });
      } catch (err) {
        if (err?.code === 'ABORTED') {
          // Keep whatever partial response was streamed so far; remove placeholder if still completely empty
          if (!receivedAnyToken) {
            updateConversationMessages(conversationId, (prevMsgs) =>
              prevMsgs.filter((msg) => msg.id !== assistantMessageId)
            );
          }
        } else {
          if (!receivedAnyToken) {
            const latestUserText =
              [...historyForApi].reverse().find((m) => m.role === 'user')?.content || '';
            const fallbackReply = buildFarmGridLocalFallbackReply(latestUserText);
            setWaitingForFirstToken(false);
            updateConversationMessages(conversationId, (prevMsgs) =>
              prevMsgs.map((msg) =>
                msg.id === assistantMessageId
                  ? { ...msg, content: fallbackReply }
                  : msg
              )
            );
          } else {
            setError(
              err?.message ||
                'Failed to generate response. Please try again.'
            );
            setRetryPayload({
              conversationId,
              historyForApi,
              attachments,
            });
          }
        }
      } finally {
        isStreamingRef.current = false;
        setIsStreaming(false);
        setWaitingForFirstToken(false);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
    },
    [apiBaseUrl, updateConversationMessages]
  );

  const sendMessage = useCallback(
    async (rawText, attachments = [], options = {}) => {
      const trimmed = (rawText || '').trim();
      if ((!trimmed && attachments.length === 0) || isStreamingRef.current) {
        return;
      }
      if (!activeConversation) return;

      const convId = activeConversation.id;
      const nowIso = new Date().toISOString();

      // Store lightweight attachment metadata in localStorage to avoid exceeding storage quota
      const storedAttachments = attachments.map((a) => ({
        id: a.id,
        name: a.name,
        mimeType: a.mimeType,
        size: a.size,
      }));

      const userMessage = {
        id: createId('msg'),
        role: 'user',
        content: trimmed || 'Please analyze the attached file(s).',
        attachments: storedAttachments,
        timestamp: nowIso,
      };

      const assistantMessageId = createId('msg');
      const assistantPlaceholder = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        timestamp: nowIso,
        feedback: null,
      };

      const historyForApi = [...activeConversation.messages, userMessage];

      updateConversationMessages(
        convId,
        (prevMsgs) => [...prevMsgs, userMessage, assistantPlaceholder],
        { firstUserText: userMessage.content }
      );

      await runStream({
        conversationId: convId,
        historyForApi,
        assistantMessageId,
        attachments,
        voiceMode: Boolean(options?.voiceMode),
      });
    },
    [activeConversation, runStream, updateConversationMessages]
  );

  const regenerateLast = useCallback(async () => {
    if (isStreamingRef.current || !activeConversation) return;
    const msgs = activeConversation.messages;
    if (msgs.length === 0) return;

    // Find last user message and drop trailing assistant response(s) after it
    let lastUserIdx = -1;
    for (let i = msgs.length - 1; i >= 0; i -= 1) {
      if (msgs[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx === -1) return;

    const baseHistory = msgs.slice(0, lastUserIdx + 1);
    const assistantMessageId = createId('msg');
    const assistantPlaceholder = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      feedback: null,
    };

    updateConversationMessages(activeConversation.id, [
      ...baseHistory,
      assistantPlaceholder,
    ]);

    await runStream({
      conversationId: activeConversation.id,
      historyForApi: baseHistory,
      assistantMessageId,
    });
  }, [activeConversation, runStream, updateConversationMessages]);

  const editAndResend = useCallback(
    async (messageId, newContent) => {
      const trimmed = (newContent || '').trim();
      if (!trimmed || isStreamingRef.current || !activeConversation) return;

      const idx = activeConversation.messages.findIndex(
        (m) => m.id === messageId
      );
      if (idx === -1) return;

      const editedUserMessage = {
        ...activeConversation.messages[idx],
        content: trimmed,
        timestamp: new Date().toISOString(),
      };

      const baseHistory = [
        ...activeConversation.messages.slice(0, idx),
        editedUserMessage,
      ];

      const assistantMessageId = createId('msg');
      const assistantPlaceholder = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toISOString(),
        feedback: null,
      };

      updateConversationMessages(activeConversation.id, [
        ...baseHistory,
        assistantPlaceholder,
      ]);

      await runStream({
        conversationId: activeConversation.id,
        historyForApi: baseHistory,
        assistantMessageId,
      });
    },
    [activeConversation, runStream, updateConversationMessages]
  );

  const retryLast = useCallback(async () => {
    if (!retryPayload || isStreamingRef.current) return;
    const { conversationId, historyForApi, attachments } = retryPayload;

    const assistantMessageId = createId('msg');
    const assistantPlaceholder = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      feedback: null,
    };

    updateConversationMessages(conversationId, (prevMsgs) => [
      ...prevMsgs,
      assistantPlaceholder,
    ]);

    await runStream({
      conversationId,
      historyForApi,
      assistantMessageId,
      attachments,
    });
  }, [retryPayload, runStream, updateConversationMessages]);

  const handleNewChat = useCallback(() => {
    stopGenerating();
    setError(null);
    setRetryPayload(null);
    return createNewChat();
  }, [createNewChat, stopGenerating]);

  const handleSelectConversation = useCallback(
    (id) => {
      stopGenerating();
      setError(null);
      setRetryPayload(null);
      selectConversation(id);
    },
    [selectConversation, stopGenerating]
  );

  const handleDeleteConversation = useCallback(
    async (id) => {
      if (activeConversation?.id === id) {
        stopGenerating();
        setError(null);
        setRetryPayload(null);
      }
      deleteConversation(id);
      await deleteConversationRemote(apiBaseUrl, id);
    },
    [activeConversation?.id, apiBaseUrl, deleteConversation, stopGenerating]
  );

  const handleClearAll = useCallback(async () => {
    stopGenerating();
    setError(null);
    setRetryPayload(null);
    clearAllConversations();
  }, [clearAllConversations, stopGenerating]);

  return {
    activeConversation,
    messages: activeConversation?.messages || [],
    isStreaming,
    waitingForFirstToken,
    error,
    canRetry:
      Boolean(retryPayload) &&
      retryPayload?.conversationId === activeConversation?.id,
    sendMessage,
    stopGenerating,
    regenerateLast,
    editAndResend,
    retryLast,
    dismissError,
    handleNewChat,
    handleSelectConversation,
    handleDeleteConversation,
    handleClearAll,
    setMessageFeedback,
  };
}

