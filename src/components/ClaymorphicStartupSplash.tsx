import React, { useState, useEffect, useRef } from 'react';
import { Compass } from 'lucide-react';
import { playClayMorph } from '../utils/audio';

// Strict Module-Level Session Singleton
// Guaranteed to persist across React lifecycle unmounts/remounts (e.g. StrictMode) and tab navigation
let sessionSplashAlreadyCompleted = false;
let sessionSplashStartTime: number | null = null;
let sessionSplashSoundPlayed = false;

try {
  if (typeof window !== 'undefined') {
    if (
      sessionStorage.getItem('sidequest_splash_completed') === 'true' ||
      (window as any).__SIDEQUEST_SPLASH_COMPLETED__
    ) {
      sessionSplashAlreadyCompleted = true;
    }
  }
} catch {
  // Ignore sessionStorage exceptions
}

export function isIntroAlreadyPlayed(): boolean {
  if (sessionSplashAlreadyCompleted) return true;
  try {
    if (typeof window !== 'undefined' && sessionStorage.getItem('sidequest_splash_completed') === 'true') {
      sessionSplashAlreadyCompleted = true;
      return true;
    }
  } catch {
    // Ignore
  }
  return false;
}

interface ClaymorphicStartupSplashProps {
  onComplete: () => void;
  durationMs?: number;
}

export const ClaymorphicStartupSplash: React.FC<ClaymorphicStartupSplashProps> = ({
  onComplete,
  durationMs = 4500,
}) => {
  // If already completed in this browser session, exit immediately with zero delay
  if (isIntroAlreadyPlayed()) {
    onComplete();
    return null;
  }

  const [isFading, setIsFading] = useState(false);
  const [hasExited, setHasExited] = useState(false);
  const [progress, setProgress] = useState(0);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const hasFinishedRef = useRef(false);

  useEffect(() => {
    // If already finished, bail immediately
    if (sessionSplashAlreadyCompleted || hasFinishedRef.current) {
      setHasExited(true);
      onCompleteRef.current();
      return;
    }

    // Initialize start time singleton so StrictMode or remounts do NOT reset elapsed time
    if (sessionSplashStartTime === null) {
      sessionSplashStartTime = Date.now();
    }

    // Play tactile squishy audio strictly once per session
    if (!sessionSplashSoundPlayed) {
      sessionSplashSoundPlayed = true;
      setTimeout(() => {
        playClayMorph();
      }, 400);
    }

    const elapsed = Date.now() - sessionSplashStartTime;
    const remainingMs = Math.max(0, durationMs - elapsed);

    // If total duration has already elapsed, complete immediately
    if (remainingMs <= 0) {
      sessionSplashAlreadyCompleted = true;
      try {
        sessionStorage.setItem('sidequest_splash_completed', 'true');
        if (typeof window !== 'undefined') {
          (window as any).__SIDEQUEST_SPLASH_COMPLETED__ = true;
        }
      } catch {
        // ignore
      }
      setHasExited(true);
      onCompleteRef.current();
      return;
    }

    // Smooth progress bar fill
    const fillDuration = Math.max(1000, durationMs - 500);
    const progressInterval = setInterval(() => {
      if (!sessionSplashStartTime) return;
      const currentElapsed = Date.now() - sessionSplashStartTime;
      const pct = Math.min(100, Math.round((currentElapsed / fillDuration) * 100));
      setProgress(pct);
    }, 25);

    // Dismissal timer for remaining duration
    const dismissTimer = setTimeout(() => {
      if (hasFinishedRef.current) return;
      hasFinishedRef.current = true;
      setIsFading(true);

      setTimeout(() => {
        sessionSplashAlreadyCompleted = true;
        try {
          sessionStorage.setItem('sidequest_splash_completed', 'true');
          if (typeof window !== 'undefined') {
            (window as any).__SIDEQUEST_SPLASH_COMPLETED__ = true;
          }
        } catch {
          // ignore
        }
        setHasExited(true);
        onCompleteRef.current();
      }, 500);
    }, remainingMs);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(dismissTimer);
    };
  }, [durationMs]);

  if (hasExited) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-[#F8F5EE] select-none transition-all duration-500 ease-out ${
        isFading ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      aria-label="SideQuest Georgia Loading Animation"
    >
      {/* Ambient warm radial background glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        <div className="w-[450px] h-[450px] sm:w-[650px] sm:h-[650px] rounded-full bg-gradient-to-tr from-[#E07A5F]/15 via-[#F4A261]/12 to-transparent blur-3xl animate-pulse" />
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-sm w-full text-center">
        {/* Constellation of Floating Clay Droplets & Centerpiece Emblem */}
        <div className="relative flex items-center justify-center my-6">
          {/* Floating Orb 1: Terracotta (Top Right) */}
          <div
            className="absolute -top-3 -right-5 w-8 h-8 rounded-2xl clay-pearl-terracotta animate-clay-orb animate-clay-float shadow-md"
            style={{ animationDelay: '0.4s' }}
          />

          {/* Floating Orb 2: Sage Green (Bottom Left) */}
          <div
            className="absolute -bottom-2 -left-6 w-9 h-9 rounded-full clay-pearl-sage animate-clay-orb animate-clay-float shadow-md"
            style={{ animationDelay: '0.7s' }}
          />

          {/* Floating Orb 3: Warm Amber (Top Left) */}
          <div
            className="absolute -top-5 -left-4 w-6 h-6 rounded-xl clay-pearl-amber animate-clay-orb animate-clay-float shadow-xs"
            style={{ animationDelay: '0.5s' }}
          />

          {/* Floating Orb 4: Cream Marshmallow (Bottom Right) */}
          <div
            className="absolute -bottom-4 right-1 w-7 h-7 rounded-full clay-pearl-cream animate-clay-orb animate-clay-float shadow-xs"
            style={{ animationDelay: '0.9s' }}
          />

          {/* Main Claymorphic Morphing Dough Badge */}
          <div className="relative w-32 h-32 sm:w-36 sm:h-36 clay-startup-emblem flex items-center justify-center animate-clay-morph">
            {/* Inner dimensional highlight gloss */}
            <div className="absolute top-2 left-3 right-3 h-9 rounded-full bg-gradient-to-b from-white/45 to-transparent pointer-events-none" />

            {/* Tactile Georgian Cross Corner Emblems */}
            <div className="absolute top-3 left-3 text-white/50 text-[11px] font-black select-none pointer-events-none leading-none">
              +
            </div>
            <div className="absolute top-3 right-3 text-white/50 text-[11px] font-black select-none pointer-events-none leading-none">
              +
            </div>
            <div className="absolute bottom-3 left-3 text-white/50 text-[11px] font-black select-none pointer-events-none leading-none">
              +
            </div>
            <div className="absolute bottom-3 right-3 text-white/50 text-[11px] font-black select-none pointer-events-none leading-none">
              +
            </div>

            {/* Central 3D Embossed Compass Icon */}
            <div className="relative animate-clay-emblem text-white drop-shadow-[0_4px_8px_rgba(180,40,20,0.45)]">
              <Compass className="w-16 h-16 sm:w-20 sm:h-20 stroke-[2.4]" />
              {/* Compass Needle Core Dot */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white shadow-xs border border-amber-300" />
            </div>
          </div>
        </div>

        {/* Brand Typography & Georgian Identity */}
        <div className="space-y-1.5 animate-clay-text">
          <div className="flex items-center justify-center gap-2">
            <h1 className="font-display font-black text-3xl sm:text-4xl text-[#2B2D42] tracking-tight drop-shadow-xs">
              SideQuest
            </h1>
            <span className="bg-gradient-to-r from-[#F4A261] to-[#E07A5F] text-white font-black text-xs px-2.5 py-1 rounded-xl shadow-xs uppercase tracking-wider clay-badge">
              Georgia 🇬🇪
            </span>
          </div>

          <p className="font-display font-bold text-xs sm:text-sm text-[#E07A5F] tracking-wide animate-clay-subtext">
            საქართველოს ქვესტები
          </p>

          <p className="text-xs text-[#6C757D] font-medium max-w-xs mx-auto animate-clay-subtext">
            Anti-search-engine for spontaneous adventures
          </p>
        </div>

        {/* Squishy Clay Loading Bar Indicator */}
        <div className="w-48 sm:w-60 mt-7 space-y-1.5 animate-clay-subtext">
          <div className="w-full bg-[#EFE8DC] h-3 rounded-full overflow-hidden p-0.5 clay-badge shadow-inner">
            <div
              className="bg-gradient-to-r from-[#F4A261] via-[#E07A5F] to-[#D46247] h-full rounded-full transition-all duration-75 shadow-xs"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-bold text-[#A0A4B8] px-1">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
              <span>Forging clay world...</span>
            </span>
            <span>{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
