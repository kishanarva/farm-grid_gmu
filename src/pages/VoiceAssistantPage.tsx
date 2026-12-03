import React, { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { AI_AVATAR_IMAGE } from '../data/mockData';

type LangCode = 'en' | 'kn' | 'hi' | 'te';

const LANG_OPTIONS: { code: LangCode; label: string; greeting: string; prompts: string[] }[] = [
  {
    code: 'en',
    label: 'English',
    greeting:
      'Hello Ramesh! Heavy rain is expected in 48 hours. Would you like me to confirm Combine Harvester X9 for your 12.5-acre paddy plot?',
    prompts: [
      'Book a harvester for tomorrow morning',
      'Why is my priority score 92?',
      'Check nearby tractors under ₹900/hr',
    ],
  },
  {
    code: 'kn',
    label: 'ಕನ್ನಡ (Kannada)',
    greeting:
      'ನಮಸ್ಕಾರ ರಮೇಶ್! ಮುಂದಿನ 48 ಗಂಟೆಗಳಲ್ಲಿ ಮಳೆ ಬರುವ ಸಾಧ್ಯತೆ ಇದೆ. ನಿಮ್ಮ 12.5 ಎಕರೆ ಭತ್ತದ ಗದ್ದೆಗೆ ಕಂಬೈನ್ ಹಾರ್ವೆಸ್ಟರ್ ಬುಕ್ ಮಾಡಲೇ?',
    prompts: [
      'ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಹಾರ್ವೆಸ್ಟರ್ ಬುಕ್ ಮಾಡಿ',
      'ನನ್ನ ಆದ್ಯತಾ ಸ್ಕೋರ್ 92 ಏಕೆ?',
      'ಹತ್ತಿರದ ಟ್ರ್ಯಾಕ್ಟರ್ ದರ ತಿಳಿಸಿ',
    ],
  },
  {
    code: 'hi',
    label: 'हिन्दी (Hindi)',
    greeting:
      'नमस्ते रमेश! अगले 48 घंटों में भारी बारिश की संभावना है। क्या मैं आपकी 12.5 एकड़ धान की फसल के लिए कंबाइन हार्वेस्टर बुक करूँ?',
    prompts: [
      'कल सुबह के लिए हार्वेस्टर बुक करें',
      'मेरा प्राथमिकता स्कोर 92 क्यों है?',
      '₹900/घंटा से कम के ट्रैक्टर दिखाएं',
    ],
  },
  {
    code: 'te',
    label: 'తెలుగు (Telugu)',
    greeting:
      'నమస్కారం రమేష్! రాబోయే 48 గంటల్లో భారీ వర్షం కురిసే అవకాశం ఉంది. మీ 12.5 ఎకరాల వరి పొలానికి కంబైన్ హార్వెస్టర్ బుక్ చేయమంటారా?',
    prompts: [
      'రేపు ఉదయం హార్వెస్టర్ బుక్ చేయండి',
      'నా ప్రాధాన్యత స్కోర్ 92 ఎందుకు?',
      'దగ్గరలోని ట్రాక్టర్లు చూపించు',
    ],
  },
];

export const VoiceAssistantPage: React.FC = () => {
  const [lang, setLang] = useState<LangCode>('en');
  const [listening, setListening] = useState(false);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<{ from: 'ai' | 'user'; text: string }[]>([
    { from: 'ai', text: LANG_OPTIONS[0].greeting },
  ]);

  const currentLang = LANG_OPTIONS.find((l) => l.code === lang) || LANG_OPTIONS[0];

  const switchLang = (code: LangCode) => {
    setLang(code);
    const found = LANG_OPTIONS.find((l) => l.code === code)!;
    setMessages([{ from: 'ai', text: found.greeting }]);
  };

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    setMessages((prev) => [
      ...prev,
      { from: 'user', text },
      {
        from: 'ai',
        text: `Confirmed! I've checked live availability near Mandya. Combine Harvester X9 (₹2,500/hr) and Mahindra 575 DI (₹850/hr) are ready for dispatch with Priority Rank #1.`,
      },
    ]);
    setInputText('');
  };

  return (
    <DashboardLayout
      title="Multilingual Voice AI Assistant"
      headerRight={
        <div className="flex flex-wrap items-center gap-1.5">
          {LANG_OPTIONS.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => switchLang(l.code)}
              className={`px-3 py-1.5 rounded-full font-label text-label-sm transition-colors ${
                lang === l.code
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-light-on-surface-variant'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col items-center text-center gap-4">
          <img
            src={AI_AVATAR_IMAGE}
            alt="FarmGrid AI"
            className={`w-24 h-24 rounded-full object-cover border-4 ${
              listening ? 'border-light-primary animate-pulse' : 'border-success-container'
            }`}
          />
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">FarmGrid Voice AI</h2>
            <p className="text-body-md text-light-on-surface-variant">
              {listening ? `Listening in ${currentLang.label}...` : 'Tap microphone to speak'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setListening((v) => !v)}
            className={`w-16 h-16 rounded-full flex items-center justify-center shadow-md transition-colors ${
              listening
                ? 'bg-light-error text-light-on-error'
                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
            }`}
          >
            <span className="material-symbols-outlined text-[28px]">
              {listening ? 'stop' : 'mic'}
            </span>
          </button>

          <div className="w-full pt-2 flex flex-col gap-2 text-left">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Quick Voice Prompts
            </span>
            {currentLang.prompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => sendMessage(p)}
                className="text-left p-2.5 rounded-lg bg-light-surface-container-low hover:bg-light-surface-container text-body-md text-light-on-surface"
              >
                “{p}”
              </button>
            ))}
          </div>
        </section>

        <section className="lg:col-span-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col justify-between min-h-[460px] gap-4">
          <div className="flex flex-col gap-3 overflow-y-auto max-h-[360px]">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] p-4 rounded-2xl text-body-md ${
                  m.from === 'ai'
                    ? 'self-start bg-light-surface-container-low text-light-on-surface'
                    : 'self-end bg-light-primary text-light-on-primary'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(inputText);
            }}
            className="flex items-center gap-2 pt-3 border-t border-light-outline-variant/40"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type or speak a command in your language..."
              className="flex-1 rounded-full bg-light-surface-container-low border border-light-outline-variant px-4 py-2.5 text-body-md"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              Send
            </button>
          </form>
        </section>
      </div>
    </DashboardLayout>
  );
};

