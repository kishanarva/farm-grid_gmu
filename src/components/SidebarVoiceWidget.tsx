import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  addFarmerBooking,
  getBookingsForFarmer,
  getLoggedInFarmer,
  getSharedEquipment,
  getSyncedWeather,
  setEquipmentStatus,
} from '../utils/session';

interface VoiceTurn {
  role: 'user' | 'assistant';
  content: string;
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

function getSpeechCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function stripMarkdown(raw: string): string {
  return raw
    .replace(/\[\[BOOK_EQUIPMENT:[^\]]*\]\]?/g, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_~#>]+/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanDisplayReply(raw: string): string {
  return raw
    .replace(/\[\[BOOK_EQUIPMENT:[^\]]*\]\]/g, '')
    .replace(/\[\[BOOK_EQUIPMENT:[^\]]*$/g, '')
    .trim();
}

function formatVoiceBookingDate(dateStr: string, timeStr: string): string {
  const cleanDate = dateStr.trim();
  const cleanTime = timeStr.trim() || '09:00 AM';
  if (!cleanDate || /^tomorrow$/i.test(cleanDate)) {
    const d = new Date(Date.now() + 86400000);
    const formatted = d.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    return `${formatted} · ${cleanTime}`;
  }
  const parsed = new Date(cleanDate);
  if (!Number.isNaN(parsed.getTime())) {
    const formatted = parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    return `${formatted} · ${cleanTime}`;
  }
  return `${cleanDate} · ${cleanTime}`;
}

function executeVoiceBookingTag(replyText: string): string | null {
  const match = replyText.match(/\[\[BOOK_EQUIPMENT:([^|\]]+)\|?([^|\]]*)\|?([^\]]*)\]\]/);
  if (!match) return null;

  const targetId = match[1].trim();
  const datePart = match[2] || 'Tomorrow';
  const timePart = match[3] || '09:00 AM';

  const equipment = getSharedEquipment();
  const chosen =
    equipment.find((e) => e.id === targetId && e.status === 'Available') ||
    equipment.find((e) => e.id === targetId) ||
    equipment.find((e) => e.category === 'tractor' && e.status === 'Available');

  if (!chosen) return null;

  const farmerName = getLoggedInFarmer();
  const dateLabel = formatVoiceBookingDate(datePart, timePart);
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

function parseSseFrame(rawFrame: string): { event: string; data: { text?: string; message?: string } } | null {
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

export const SidebarVoiceWidget: React.FC = () => {
  const { lang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [bookedBadge, setBookedBadge] = useState('');
  const [error, setError] = useState('');

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const convIdRef = useRef<string>(`voice-${Date.now()}`);
  const cancelledRef = useRef(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const turnsRef = useRef<VoiceTurn[]>(turns);

  useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);

  const speechCode = LANG_TO_SPEECH_CODE[lang] || 'en-IN';

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback(
    (text: string) => {
      if (!autoSpeak || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const clean = stripMarkdown(text);
      if (!clean) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = speechCode;
      utterance.rate = 1;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [autoSpeak, speechCode]
  );

  const sendQuery = useCallback(
    async (rawQuery: string) => {
      const text = rawQuery.trim();
      if (!text || isLoading) return;

      setError('');
      setBookedBadge('');
      setInputValue('');
      stopSpeaking();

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
      const weather = getSyncedWeather();

      const nextHistory: VoiceTurn[] = [...turnsRef.current, { role: 'user', content: text }];
      setTurns([...nextHistory, { role: 'assistant', content: '' }]);
      setIsLoading(true);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      let fullReply = '';

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
          },
          body: JSON.stringify({
            conversationId: convIdRef.current,
            voiceMode: true,
            messages: nextHistory,
            farmContext: {
              farmerName,
              equipmentList,
              myBookings,
              weather,
            },
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          let errMsg = `Server error (${res.status})`;
          try {
            const payload = await res.json();
            if (payload?.error?.message) errMsg = payload.error.message;
          } catch {
            // ignore non-JSON body
          }
          throw new Error(errMsg);
        }

        const reader = res.body.getReader();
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

        if (fullReply.trim()) {
          const bookedLabel = executeVoiceBookingTag(fullReply);
          if (bookedLabel) {
            setBookedBadge(`Booked: ${bookedLabel}`);
          }
          const visibleReply = cleanDisplayReply(fullReply);
          setTurns([...nextHistory, { role: 'assistant', content: visibleReply }]);
          speakText(visibleReply);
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
    [isLoading, speakText, stopSpeaking]
  );

  const stopMediaTracks = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    recorderRef.current = null;
  }, []);

  const stopListening = useCallback(() => {
    cancelledRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore already stopped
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
      setError('Microphone not available. Type your question below.');
      inputRef.current?.focus();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      const startedAt = Date.now();

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = async () => {
        setIsListening(false);
        stopMediaTracks();
        if (cancelledRef.current || chunks.length === 0) return;

        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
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

          const res = await fetch('/api/voice/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: blob.type || 'audio/webm',
              durationSeconds,
              language: speechCode,
            }),
          });
          const payload = await res.json().catch(() => null);
          if (!res.ok) {
            throw new Error(payload?.error?.message || 'Voice transcription failed.');
          }
          const transcript = String(payload?.text || '').trim();
          if (transcript) {
            void sendQuery(transcript);
          } else {
            setError('No speech detected. Tap mic or type below.');
          }
        } catch (err) {
          setError((err as Error)?.message || 'Voice input failed. Type below.');
          inputRef.current?.focus();
        } finally {
          setIsTranscribing(false);
        }
      };

      setError('');
      setIsListening(true);
      recorder.start();
    } catch {
      stopMediaTracks();
      setIsListening(false);
      setError('Allow microphone access or type your question below.');
      inputRef.current?.focus();
    }
  }, [sendQuery, speechCode, stopMediaTracks]);

  const startListening = useCallback(() => {
    if (isListening || isTranscribing || isLoading) return;
    stopSpeaking();
    setError('');
    cancelledRef.current = false;

    const SpeechCtor = getSpeechCtor();
    if (!SpeechCtor) {
      void startServerRecording();
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = speechCode;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      let committed = '';
      let interim = '';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (ev) => {
        interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
          const r = ev.results[i];
          const text = r[0]?.transcript || '';
          if (r.isFinal) {
            committed = `${committed} ${text}`.trim();
          } else {
            interim = `${interim} ${text}`.trim();
          }
        }
        setInputValue(`${committed} ${interim}`.trim());
      };

      recognition.onerror = (ev) => {
        setIsListening(false);
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setError('Microphone permission denied. Type your question below.');
          inputRef.current?.focus();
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
        const output = (committed || interim).trim();
        if (output) {
          void sendQuery(output);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setError('Microphone unavailable. Type your question below.');
      inputRef.current?.focus();
    }
  }, [isListening, isLoading, isTranscribing, sendQuery, speechCode, startServerRecording, stopSpeaking]);

  const handleClose = () => {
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
  };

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
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stopMediaTracks]);

  const handleTriggerClick = () => {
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
  };

  const latestUser = [...turns].reverse().find((m) => m.role === 'user');
  const latestAi = [...turns].reverse().find((m) => m.role === 'assistant');

  const statusText = isListening
    ? 'Listening...'
    : isTranscribing
    ? 'Transcribing...'
    : isLoading
    ? 'Thinking...'
    : isSpeaking
    ? 'Speaking...'
    : t('tapToSpeak');

  if (!open) {
    return (
      <button
        type="button"
        onClick={handleTriggerClick}
        className="mt-6 w-full text-left rounded-2xl bg-[#E9F5EA]/90 border border-[#16834B]/20 p-3.5 flex items-center gap-3 hover:bg-[#D7ECD9] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#075C35]"
      >
        <span className="w-9 h-9 rounded-xl bg-[#075C35] text-white flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[18px]">mic</span>
        </span>
        <div className="min-w-0">
          <div className="font-label text-[0.82rem] font-semibold text-[#075C35]">
            {t('voiceTitle')}
          </div>
          <div className="text-[0.72rem] text-[#718078]">{t('tapToSpeak')}</div>
        </div>
      </button>
    );
  }

  return (
    <div
      data-no-translate="true"
      className="mt-6 rounded-2xl bg-[#FFFFFF]/95 border border-[#16834B]/30 p-3 flex flex-col gap-2.5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleTriggerClick}
          className="flex items-center gap-2.5 min-w-0 text-left group"
          title={isListening ? 'Stop listening' : 'Tap to speak'}
        >
          <span
            className={`w-8 h-8 rounded-xl text-white flex items-center justify-center shrink-0 transition-colors ${
              isListening
                ? 'bg-[#D93025] animate-pulse'
                : 'bg-[#075C35] group-hover:bg-[#16834B]'
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">
              {isListening ? 'graphic_eq' : 'mic'}
            </span>
          </span>
          <div className="min-w-0">
            <div className="font-label text-[0.78rem] font-bold text-[#075C35] truncate">
              {t('voiceTitle')}
            </div>
            <div className="text-[0.68rem] font-medium text-[#526058] truncate">{statusText}</div>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (isSpeaking) stopSpeaking();
              setAutoSpeak((v) => !v);
            }}
            aria-label={autoSpeak ? 'Mute voice reply' : 'Enable voice reply'}
            title={autoSpeak ? 'Voice output on' : 'Voice output muted'}
            className="w-7 h-7 rounded-lg hover:bg-[#F2F3ED] text-[#526058] flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[16px]">
              {autoSpeak ? 'volume_up' : 'volume_off'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close voice assistant"
            className="w-7 h-7 rounded-lg hover:bg-[#F2F3ED] text-[#526058] flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      </div>

      {(latestUser || latestAi) && (
        <div className="max-h-36 overflow-y-auto rounded-xl bg-[#F7F9F4] border border-[#E5EAE5] p-2.5 flex flex-col gap-1.5 text-[11.5px] leading-[1.45]">
          {latestUser && (
            <div className="text-[#075C35] font-semibold">
              You: <span className="font-normal text-[#17251C]">{latestUser.content}</span>
            </div>
          )}
          {latestAi && (
            <div className="text-[#526058]">
              {latestAi.content ? stripMarkdown(cleanDisplayReply(latestAi.content)) : 'Thinking...'}
            </div>
          )}
          {bookedBadge && (
            <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#E9F5EA] px-2 py-0.5 text-[10.5px] font-semibold text-[#075C35]">
              <span className="material-symbols-outlined text-[13px]">check_circle</span>
              <span>{bookedBadge}</span>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="text-[11px] text-[#B3261E] bg-[#FCE8E6] rounded-lg px-2.5 py-1.5 leading-snug">
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (isListening) stopListening();
          void sendQuery(inputValue);
        }}
        className="flex items-center gap-1.5"
      >
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={isListening ? 'Speak now...' : 'Speak or type here...'}
          className="min-w-0 flex-1 rounded-xl border border-[#DCE4DC] bg-[#F7F9F4] px-2.5 py-1.5 text-[12px] text-[#17251C] placeholder:text-[#718078] focus:border-[#075C35] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || isLoading}
          aria-label="Send voice query"
          className="w-7 h-7 rounded-xl bg-[#075C35] text-white flex items-center justify-center shrink-0 disabled:opacity-40 hover:bg-[#16834B] transition-colors"
        >
          <span className="material-symbols-outlined text-[15px]">arrow_upward</span>
        </button>
      </form>
    </div>
  );
};

