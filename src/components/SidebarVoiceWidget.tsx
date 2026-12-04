import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { INDIAN_LANGUAGES, LangCode } from '../i18n/translations';
import { useSidebarVoice } from '../context/SidebarVoiceContext';

export const SidebarVoiceTrigger: React.FC<{ onActivate?: () => void }> = ({ onActivate }) => {
  const { t } = useLanguage();
  const { open, isListening, isLoading, isSpeaking, handleTriggerClick } = useSidebarVoice();

  const subtitle = open
    ? isListening
      ? 'Listening...'
      : isLoading
      ? 'Thinking...'
      : isSpeaking
      ? 'Speaking...'
      : 'Voice active'
    : t('tapToSpeak');

  return (
    <button
      type="button"
      onClick={() => {
        onActivate?.();
        handleTriggerClick();
      }}
      className={`mt-6 w-full text-left rounded-2xl border p-3.5 flex items-center gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#075C35] ${
        open
          ? 'bg-[#D7ECD9] border-[#075C35]/40 shadow-sm'
          : 'bg-[#E9F5EA]/90 border-[#16834B]/20 hover:bg-[#D7ECD9]'
      }`}
    >
      <span
        className={`w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 transition-colors ${
          isListening ? 'bg-[#D93025] animate-pulse' : 'bg-[#075C35]'
        }`}
      >
        <span className="material-symbols-outlined text-[18px]">
          {isListening ? 'graphic_eq' : 'mic'}
        </span>
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-label text-[0.82rem] font-semibold text-[#075C35] truncate">
          {t('voiceTitle')}
        </div>
        <div className="text-[0.72rem] text-[#526058] truncate">{subtitle}</div>
      </div>
    </button>
  );
};

export const SidebarVoiceFloatingPanel: React.FC<{ dock?: 'sidebar' | 'bottom-right' }> = ({
  dock = 'sidebar',
}) => {
  const { lang, setLang, t } = useLanguage();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const {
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
  } = useSidebarVoice();

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [open, turns, bookedBadge]);

  if (!open) return null;

  const statusText = isListening
    ? voiceEngine === 'gemini' && aiConnected
      ? 'Gemini Voice listening...'
      : 'Listening...'
    : isTranscribing
    ? 'Gemini transcribing...'
    : isLoading
    ? 'Gemini thinking...'
    : isSpeaking
    ? 'Speaking...'
    : t('tapToSpeak');

  const latestAi = [...turns].reverse().find((m) => m.role === 'assistant');
  const aiText = latestAi?.content || '';
  const isAskingEmail = Boolean(
    aiText &&
      !/say or type your password|enter your password|your password to sign in|signing you in|welcome back/i.test(
        aiText
      ) &&
      /\b(e-?mail(?:\s*id|\s*address)?)\b|ईमेल|ಇಮೇಲ್|மின்னஞ்சல்|ఇమెయిల్|ഇമെയിൽ/i.test(aiText)
  );
  const isAskingPassword = Boolean(
    aiText &&
      !/what is your registered email|registered email address/i.test(aiText) &&
      /say or type your password|enter your password|your password to sign in|पासवर्ड|ಪಾಸ್‌ವರ್ಡ್|ಪಾಸ್ವರ್ಡ್/i.test(
        aiText
      )
  );
  const isPublicHome = location.pathname === '/';
  const dockClasses =
    dock === 'bottom-right'
      ? 'sm:right-5 sm:left-auto'
      : 'sm:left-5 lg:left-[278px] sm:right-auto';

  return (
    <section
      data-no-translate="true"
      aria-label="FarmGrid AI Voice Assistant"
      className={`fixed z-50 bottom-2 inset-x-2 sm:inset-x-auto sm:bottom-5 ${dockClasses} sm:w-[400px] md:w-[430px] max-h-[82svh] rounded-3xl bg-[#FFFFFF]/95 backdrop-blur-xl border border-[#16834B]/25 shadow-2xl flex flex-col overflow-hidden`}
    >
      {/* Responsive Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#F7F9F4] border-b border-[#E5EAE5]">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={handleTriggerClick}
            title={isListening ? 'Stop listening' : 'Tap to speak'}
            style={
              isListening
                ? { transform: `scale(${1 + Math.min(0.24, audioLevel * 0.28)})` }
                : undefined
            }
            className={`w-9 h-9 rounded-full text-white flex items-center justify-center shrink-0 transition-all shadow-sm ${
              isListening
                ? 'bg-[#D93025] ring-4 ring-[#D93025]/20'
                : isSpeaking
                ? 'bg-[#16834B] ring-4 ring-[#2FB344]/25 animate-pulse'
                : 'bg-[#075C35] hover:bg-[#16834B]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {isListening ? 'graphic_eq' : isSpeaking ? 'volume_up' : 'mic'}
            </span>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-headline text-[0.9rem] font-bold text-[#17251C] truncate">
                {t('voiceTitle')}
              </span>
              <button
                type="button"
                onClick={toggleVoiceEngine}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 transition-colors ${
                  aiConnected
                    ? 'bg-[#E9F5EA] text-[#075C35] hover:bg-[#D7ECD9]'
                    : 'bg-[#F2F3ED] text-[#718078]'
                }`}
                title={
                  aiConnected
                    ? `Model: ${aiModel} · Click to switch mic engine (${voiceEngine === 'gemini' ? 'Gemini HD' : 'Fast Mic'})`
                    : 'Offline voice mode'
                }
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    aiConnected ? 'bg-[#2FB344]' : 'bg-[#718078]'
                  }`}
                />
                <span>
                  {aiConnected ? (voiceEngine === 'gemini' ? 'Gemini HD' : 'Fast Mic') : 'AI'}
                </span>
              </button>
            </div>
            <div className="flex items-center gap-2 text-[0.72rem] font-medium text-[#526058]">
              <span>{statusText}</span>
              {(isListening || isSpeaking) && (
                <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                  {[0.55, 0.9, 1, 0.75, 0.5].map((mult, i) => (
                    <span
                      key={i}
                      style={{
                        height: `${Math.max(
                          3,
                          Math.round(
                            (isListening ? Math.max(0.25, audioLevel) : 0.75) * 12 * mult
                          )
                        )}px`,
                      }}
                      className={`w-0.5 rounded-full transition-all duration-75 ${
                        isListening ? 'bg-[#D93025]' : 'bg-[#075C35]'
                      }`}
                    />
                  ))}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={toggleAutoListen}
            aria-label={autoListen ? 'Disable hands-free auto-listen' : 'Enable hands-free auto-listen'}
            title={autoListen ? 'Hands-free Auto-Listen ON' : 'Hands-free Auto-Listen OFF'}
            className={`px-2 h-7 rounded-full text-[10.5px] font-semibold border transition-colors ${
              autoListen
                ? 'bg-[#075C35] text-white border-[#075C35]'
                : 'bg-white text-[#526058] border-[#DCE4DC] hover:border-[#075C35]'
            }`}
          >
            Auto
          </button>
          <select
            aria-label="Select voice language"
            value={lang}
            onChange={(e) => {
              if (isListening) stopListening();
              setLang(e.target.value as LangCode);
            }}
            className="h-8 max-w-[92px] rounded-full border border-[#DCE4DC] bg-white px-2 text-[11px] font-semibold text-[#075C35] focus:border-[#075C35] focus:outline-none cursor-pointer"
          >
            {INDIAN_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={toggleAutoSpeak}
            aria-label={autoSpeak ? 'Mute voice reply' : 'Enable voice reply'}
            title={autoSpeak ? 'Voice output on' : 'Voice output muted'}
            className="w-8 h-8 rounded-full hover:bg-[#E9F5EA] text-[#526058] hover:text-[#075C35] flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">
              {autoSpeak ? 'volume_up' : 'volume_off'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close voice assistant"
            className="w-8 h-8 rounded-full hover:bg-[#E9F5EA] text-[#526058] hover:text-[#17251C] flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      </div>

      {/* Responsive Scrollable Conversation Area */}
      <div className="flex-1 min-h-[120px] max-h-[46vh] overflow-y-auto px-4 py-3 flex flex-col gap-2.5 bg-[#FFFFFF]">
        {turns.length === 0 ? (
          <div className="my-auto py-4 text-center flex flex-col items-center gap-1.5">
            <span className="material-symbols-outlined text-[28px] text-[#16834B]">
              {isListening ? 'graphic_eq' : 'record_voice_over'}
            </span>
            <p className="text-[13px] font-medium text-[#17251C]">
              {isListening ? 'Listening... speak now' : 'Ask FarmGrid AI anything'}
            </p>
            <p className="text-[11.5px] text-[#718078]">
              {isPublicHome
                ? 'Try saying "Login as farmer" or ask about FarmGrid features'
                : 'Try saying "Book me a tractor" or "What tractors are available?"'}
            </p>
          </div>
        ) : (
          turns.map((turn, idx) => {
            const isUser = turn.role === 'user';
            const cleaned = isUser
              ? turn.masked
                ? '••••••••'
                : turn.content
              : stripMarkdown(cleanDisplayReply(turn.content));
            return (
              <div
                key={`${turn.role}-${idx}`}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-[1.48] ${
                    isUser
                      ? 'bg-[#075C35] text-white rounded-br-sm'
                      : 'bg-[#F7F9F4] text-[#17251C] border border-[#E5EAE5] rounded-bl-sm flex items-start gap-2'
                  }`}
                >
                  <span className="break-words">{cleaned || 'Thinking...'}</span>
                  {!isUser && turn.content && (
                    <button
                      type="button"
                      onClick={() => speakText(turn.content)}
                      aria-label="Read reply aloud"
                      title="Read reply aloud"
                      className="w-6 h-6 rounded-full bg-[#E9F5EA] text-[#075C35] hover:bg-[#D7ECD9] flex items-center justify-center shrink-0 mt-0.5"
                    >
                      <span className="material-symbols-outlined text-[14px]">volume_up</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}

        {bookedBadge && (
          <Link
            to="/bookings"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E9F5EA] border border-[#16834B]/25 px-3 py-2 text-[12px] font-semibold text-[#075C35] hover:bg-[#D7ECD9] w-fit"
          >
            <span className="material-symbols-outlined text-[16px]">check_circle</span>
            <span>{bookedBadge}</span>
            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
          </Link>
        )}

        <div ref={bottomRef} />
      </div>

      {isAskingEmail && (
        <div className="mx-4 mb-1.5 flex flex-col gap-1.5">
          <div className="text-[11px] text-[#075C35] bg-[#E9F5EA] rounded-xl px-3 py-1.5 leading-snug">
            Tip: Say e.g. &ldquo;name at gmail dot com&rdquo; or use quick symbols below.
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {['@', '.', '@gmail.com', '@farmgrid.coop'].map((token) => (
              <button
                key={token}
                type="button"
                onClick={() => {
                  const cleanCurrent = inputValue.trim().replace(/@+$/, '');
                  const nextVal = token.startsWith('@') && token.length > 1
                    ? `${cleanCurrent.split('@')[0]}${token}`
                    : `${inputValue.trim()}${token}`;
                  setInputValue(nextVal);
                  inputRef.current?.focus();
                }}
                className="px-2.5 py-0.5 rounded-full bg-white border border-[#16834B]/30 text-[11px] font-semibold text-[#075C35] hover:bg-[#E9F5EA] transition-colors"
              >
                {token}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="mx-4 mb-2 text-[11.5px] text-[#B3261E] bg-[#FCE8E6] rounded-xl px-3 py-2 leading-snug">
          {error}
        </div>
      )}

      {/* Responsive Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (isListening) stopListening();
          void sendQuery(inputValue);
        }}
        className="p-3 bg-[#F7F9F4] border-t border-[#E5EAE5] flex items-center gap-2"
      >
        <button
          type="button"
          onClick={handleTriggerClick}
          aria-label={isListening ? 'Stop microphone' : 'Speak with microphone'}
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
            isListening
              ? 'bg-[#D93025] text-white animate-pulse'
              : 'bg-[#E9F5EA] text-[#075C35] hover:bg-[#D7ECD9]'
          }`}
        >
          <span className="material-symbols-outlined text-[19px]">
            {isListening ? 'stop' : 'mic'}
          </span>
        </button>

        <input
          ref={inputRef}
          type={isAskingPassword && !showPassword ? 'password' : isAskingEmail ? 'email' : 'text'}
          inputMode={isAskingEmail ? 'email' : 'text'}
          autoCapitalize={isAskingEmail || isAskingPassword ? 'none' : 'sentences'}
          autoCorrect={isAskingEmail || isAskingPassword ? 'off' : 'on'}
          spellCheck={!(isAskingEmail || isAskingPassword)}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={
            isListening
              ? isAskingEmail
                ? 'Say name at gmail dot com...'
                : 'Speak now...'
              : isAskingEmail
              ? 'Enter or say email (e.g. name@gmail.com)...'
              : isAskingPassword
              ? 'Enter or speak password...'
              : 'Speak or type here...'
          }
          className="min-w-0 flex-1 rounded-full border border-[#DCE4DC] bg-white px-3.5 py-2 text-[13px] text-[#17251C] placeholder:text-[#718078] focus:border-[#075C35] focus:outline-none"
        />

        {isAskingPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="w-9 h-9 rounded-full hover:bg-[#E9F5EA] text-[#526058] flex items-center justify-center shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">
              {showPassword ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        )}

        <button
          type="submit"
          disabled={!inputValue.trim() || isLoading}
          aria-label="Send voice query"
          className="w-10 h-10 rounded-full bg-[#075C35] text-white flex items-center justify-center shrink-0 disabled:opacity-40 hover:bg-[#16834B] transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
        </button>
      </form>
    </section>
  );
};

export const SidebarVoiceWidget = SidebarVoiceTrigger;
