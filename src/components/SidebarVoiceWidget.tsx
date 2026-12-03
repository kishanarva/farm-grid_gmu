import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useSidebarVoice } from '../context/SidebarVoiceContext';

export const SidebarVoiceWidget: React.FC = () => {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const {
    open,
    isListening,
    isTranscribing,
    isLoading,
    isSpeaking,
    autoSpeak,
    inputValue,
    turns,
    bookedBadge,
    error,
    setInputValue,
    toggleAutoSpeak,
    handleTriggerClick,
    stopListening,
    handleClose,
    sendQuery,
    speakText,
    cleanDisplayReply,
    stripMarkdown,
  } = useSidebarVoice();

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
            onClick={toggleAutoSpeak}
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
        <div className="max-h-40 overflow-y-auto rounded-xl bg-[#F7F9F4] border border-[#E5EAE5] p-2.5 flex flex-col gap-1.5 text-[11.5px] leading-[1.45]">
          {latestUser && (
            <div className="text-[#075C35] font-semibold">
              You: <span className="font-normal text-[#17251C]">{latestUser.content}</span>
            </div>
          )}
          {latestAi && (
            <div className="flex items-start justify-between gap-2 text-[#526058]">
              <span>
                {latestAi.content ? stripMarkdown(cleanDisplayReply(latestAi.content)) : 'Thinking...'}
              </span>
              {latestAi.content && (
                <button
                  type="button"
                  onClick={() => speakText(latestAi.content)}
                  aria-label="Read reply aloud"
                  title="Read reply aloud"
                  className="w-6 h-6 rounded-md bg-[#E9F5EA] text-[#075C35] hover:bg-[#D7ECD9] flex items-center justify-center shrink-0"
                >
                  <span className="material-symbols-outlined text-[14px]">volume_up</span>
                </button>
              )}
            </div>
          )}
          {bookedBadge && (
            <Link
              to="/bookings"
              className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#E9F5EA] px-2 py-0.5 text-[10.5px] font-semibold text-[#075C35] hover:bg-[#D7ECD9] w-fit"
            >
              <span className="material-symbols-outlined text-[13px]">check_circle</span>
              <span>{bookedBadge}</span>
            </Link>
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
