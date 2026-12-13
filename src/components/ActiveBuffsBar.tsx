import React, { useState, useEffect } from 'react';
import { ActiveBuff } from '../types';
import { cleanExpiredBuffs } from '../data/powerUpsData';
import { Sparkles, Clock, Zap, ShieldAlert } from 'lucide-react';
import { playClayClick } from '../utils/audio';

interface ActiveBuffsBarProps {
  activeBuffs: ActiveBuff[];
  onOpenInventory: () => void;
}

export const ActiveBuffsBar: React.FC<ActiveBuffsBarProps> = ({
  activeBuffs,
  onOpenInventory,
}) => {
  const [validBuffs, setValidBuffs] = useState<ActiveBuff[]>(() => cleanExpiredBuffs(activeBuffs));
  const [now, setNow] = useState(Date.now());
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const currentNow = Date.now();
      setNow(currentNow);
      setValidBuffs(cleanExpiredBuffs(activeBuffs));
    }, 1000);

    return () => clearInterval(timer);
  }, [activeBuffs]);

  if (validBuffs.length === 0 || !isScrolled) return null;

  const formatRemaining = (expiresAt: number) => {
    const diffSec = Math.max(0, Math.floor((expiresAt - now) / 1000));
    const hours = Math.floor(diffSec / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;

    return `${hours.toString().padStart(2, '0')}:${mins
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-40 flex flex-col items-end gap-1.5 pointer-events-auto animate-fade-in">
      {validBuffs.map((buff) => {
        const remainingStr = formatRemaining(buff.expiresAt);
        const isExpander = buff.powerUpType === 'time_expander';
        const isUltimate = buff.powerUpType === 'ultimate_booster';
        const isXp = buff.powerUpType === 'xp_booster';
        const isCoin = buff.powerUpType === 'coin_booster';

        const colorClasses = isUltimate
          ? 'bg-gradient-to-r from-purple-900/90 via-pink-900/90 to-amber-900/90 border-amber-400/80 text-amber-200 shadow-purple-500/20'
          : isXp
          ? 'bg-gradient-to-r from-slate-900/90 to-indigo-950/90 border-blue-400/80 text-blue-200 shadow-blue-500/20'
          : isCoin
          ? 'bg-gradient-to-r from-slate-900/90 to-amber-950/90 border-amber-400/80 text-amber-200 shadow-amber-500/20'
          : 'bg-gradient-to-r from-slate-900/90 to-orange-950/90 border-orange-400/80 text-orange-200 shadow-orange-500/20';

        return (
          <div
            key={buff.id || buff.powerUpType}
            onClick={() => {
              playClayClick();
              onOpenInventory();
            }}
            className={`group cursor-pointer flex items-center gap-2.5 px-3 py-1.5 rounded-full border shadow-lg backdrop-blur-md transition-all hover:scale-105 active:scale-95 animate-subtle-pulse ${colorClasses}`}
            title={`${buff.name} is ACTIVE! Remaining: ${remainingStr}. Click to manage inventory.`}
          >
            {/* Animated pulsating emoji badge */}
            <span className="text-base select-none animate-pulse">{buff.emoji}</span>

            {/* Buff Label & Multiplier */}
            <div className="flex items-center gap-1.5 text-xs font-bold leading-none">
              <span className="text-white font-black tracking-wide">
                {isUltimate
                  ? '2x XP & Coins'
                  : isXp
                  ? '2x XP'
                  : isCoin
                  ? '2x Coins'
                  : '+45m Time'}
              </span>
              <span className="opacity-50 text-[10px]">•</span>
              {/* Countdown Timer with subtle timer pulse */}
              <span className="font-mono font-extrabold tracking-wider text-[11px] text-white/95 animate-timer-pulse">
                {remainingStr}
              </span>
            </div>

            {/* Glowing dot indicator */}
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
        );
      })}
    </div>
  );
};
