import React, { useState } from 'react';
import { Cookie, ShieldCheck, SlidersHorizontal, Sparkles } from 'lucide-react';
import { playClayClick, playCoinClink } from '../utils/audio';

interface CookieConsentBannerProps {
  onAcceptAll: () => void;
  onEssentialOnly: () => void;
  onOpenPolicy: () => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onAcceptAll,
  onEssentialOnly,
  onOpenPolicy,
}) => {
  const [isClosing, setIsClosing] = useState(false);

  const handleDismissWithAnimation = (callback: () => void, sound: 'clink' | 'click') => {
    if (sound === 'clink') {
      playCoinClink();
    } else {
      playClayClick();
    }
    setIsClosing(true);
    setTimeout(() => {
      callback();
    }, 300);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie and Local Storage Consent"
      className={`fixed bottom-3 left-3 right-3 sm:bottom-5 sm:left-1/2 sm:-translate-x-1/2 sm:w-[calc(100%-2rem)] sm:max-w-3xl z-60 ${
        isClosing ? 'animate-cookie-slide-down pointer-events-none' : 'animate-cookie-slide-up'
      }`}
    >
      <div className="relative overflow-hidden rounded-[26px] bg-[#161A26]/92 backdrop-blur-xl border border-white/15 shadow-[0_24px_54px_-8px_rgba(10,12,20,0.65)] p-4 sm:p-5 text-slate-100">
        {/* Subtle warm ambient glow accent */}
        <div className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-gradient-to-br from-[#F4A261]/20 to-[#E07A5F]/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 w-40 h-40 rounded-full bg-[#81B29A]/15 blur-2xl" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Icon + Playful RPG Copy */}
          <div className="flex items-start gap-3.5 flex-1">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#F4A261] to-[#E07A5F] flex items-center justify-center text-white shrink-0 shadow-lg shadow-[#E07A5F]/25 border border-white/25">
              <Cookie className="w-5 h-5" />
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-bold text-sm sm:text-base text-white tracking-tight">
                  Adventurer Ration & Storage Notice
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                  <ShieldCheck className="w-3 h-3" />
                  <span>GDPR Ready</span>
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                We use digital cookies &amp; local storage to save your Quest progress, XP, and session state. Choose which camp supplies you want to keep packed.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 pt-1 md:pt-0">
            <button
              type="button"
              onClick={() => {
                playClayClick();
                onOpenPolicy();
              }}
              className="px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#F4A261]" />
              <span>Customize / Read Policy</span>
            </button>

            <button
              type="button"
              onClick={() => handleDismissWithAnimation(onEssentialOnly, 'click')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-200 hover:text-white bg-slate-800/90 hover:bg-slate-700/90 border border-slate-600/70 transition-all cursor-pointer active:scale-95"
            >
              Essential Only
            </button>

            <button
              type="button"
              onClick={() => handleDismissWithAnimation(onAcceptAll, 'clink')}
              className="px-4 py-2 rounded-xl text-xs font-black text-white bg-gradient-to-r from-[#F4A261] via-[#E07A5F] to-[#D46247] hover:brightness-110 border border-white/25 shadow-lg shadow-[#E07A5F]/30 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Accept All</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
