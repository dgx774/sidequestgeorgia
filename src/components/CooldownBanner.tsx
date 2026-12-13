import React, { useState, useEffect } from 'react';
import { ShieldAlert, Clock, Sparkles, AlertTriangle, RotateCcw } from 'lucide-react';
import { playClayClick } from '../utils/audio';

interface CooldownBannerProps {
  cooldownUntil: number;
  reason?: string;
  onPardonCooldown: () => void;
}

export const CooldownBanner: React.FC<CooldownBannerProps> = ({
  cooldownUntil,
  reason = 'Quest Surrendered Early',
  onPardonCooldown,
}) => {
  const [timeLeft, setTimeLeft] = useState<number>(() => {
    return Math.max(0, Math.floor((cooldownUntil - Date.now()) / 1000));
  });

  useEffect(() => {
    const updateTimer = () => {
      const remaining = Math.max(0, Math.floor((cooldownUntil - Date.now()) / 1000));
      setTimeLeft(remaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        updateTimer();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [cooldownUntil]);

  if (timeLeft <= 0) return null;

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 my-4 animate-fade-in">
      <div className="clay-card p-5 sm:p-6 bg-gradient-to-br from-[#FFF5F2] to-[#FCEAE5] dark:from-[#29171B] dark:to-[#1C1421] border-2 border-[#E07A5F]/50 shadow-xl space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-[#E07A5F] text-white flex items-center justify-center clay-badge shadow-md shadow-[#E07A5F]/30">
              <ShieldAlert className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="text-[11px] font-black uppercase text-[#D46247] dark:text-[#F4A261] tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Guild Penalty: 3-Hour Quest Lockout Active</span>
              </div>
              <h3 className="font-display font-black text-xl sm:text-2xl text-[#2B2D42] dark:text-white">
                Your Squad Surrendered the Expedition
              </h3>
            </div>
          </div>

          {/* Big countdown clock */}
          <div className="bg-white/95 dark:bg-[#131929] px-4 py-2.5 rounded-2xl clay-badge border border-[#E07A5F]/30 text-center">
            <div className="text-[10px] uppercase font-bold text-[#8C92AC] dark:text-slate-400">
              Cooldown Remaining
            </div>
            <div className="font-display font-black text-2xl text-[#E07A5F] tracking-tight">
              {formattedTime}
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#555B6E] dark:text-slate-300 font-medium leading-relaxed">
          Under the laws of the Georgian Adventurer's Guild, giving up a commission locks you out of the quest board for <strong>3 hours</strong>. Rest your feet, drink some cold Borjomi mineral water, and reflect on the quest!
        </p>

        {/* Demo / Guild Pardon option */}
        <div className="pt-2 flex items-center justify-between border-t border-[#F0EAE1] dark:border-white/10 flex-wrap gap-2 text-xs">
          <span className="text-[#8C92AC] dark:text-slate-400 font-semibold">
            Tired of waiting? Request an emergency Guild Pardon for demonstration.
          </span>
          <button
            onClick={() => {
              playClayClick();
              onPardonCooldown();
            }}
            className="clay-btn-secondary px-3 py-1.5 rounded-xl font-bold text-[#E07A5F] dark:text-[#F4A261] text-xs flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Pardon Penalty (Reset Lockout)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
