import React, { useState, useEffect } from 'react';
import { Sparkles, Dices, RotateCcw, Swords, ShieldAlert } from 'lucide-react';
import { playClayClick, playDiceShake } from '../utils/audio';
import { ROLLING_STATUS_MESSAGES } from '../data/questsData';
import { QuestTier } from '../types';
import { QUEST_TIER_META } from '../services/subscription';

interface HeroQuestButtonProps {
  onGenerate: () => void;
  isRolling: boolean;
  hasActiveQuest: boolean;
  isCooldown?: boolean;
  currentQuestTier?: QuestTier;
  onOpenDuelModal: () => void;
}

export const HeroQuestButton: React.FC<HeroQuestButtonProps> = ({
  onGenerate,
  isRolling,
  hasActiveQuest,
  isCooldown = false,
  currentQuestTier = 'standard',
  onOpenDuelModal,
}) => {
  const [statusIndex, setStatusIndex] = useState(0);

  useEffect(() => {
    if (!isRolling) return;
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % ROLLING_STATUS_MESSAGES.length);
    }, 280);
    return () => clearInterval(interval);
  }, [isRolling]);

  const handleClick = () => {
    if (isRolling || isCooldown) return;
    playClayClick();
    playDiceShake();
    onGenerate();
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 my-4 text-center">
      {/* Title & Tagline if no active quest or banner */}
      {!hasActiveQuest && (
        <div className="mb-5 space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E07A5F]/10 dark:bg-[#E07A5F]/15 text-[#E07A5F] dark:text-[#F4A261] text-xs sm:text-sm font-bold clay-badge">
            <Sparkles className="w-4 h-4" />
            <span>Anti-Search-Engine for Spontaneity across Georgia 🇬🇪</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-[#2B2D42] dark:text-white tracking-tight">
            Turn your hangout into an{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F4A261] to-[#E07A5F]">
              RPG Campaign
            </span>
          </h1>
          <p className="text-sm sm:text-base text-[#6C757D] dark:text-slate-300 max-w-lg mx-auto font-medium">
            Forget "top 10 trip blogs." Roll the dice, get quirky local
            challenges, and conquer secret courtyards with your friends.
          </p>
        </div>
      )}

      {/* The Central Massive Claymorphic Button */}
      <div className="relative inline-block my-2">
        {/* Soft background ambient clay glow */}
        {!isCooldown && <div className="absolute inset-0 rounded-[40px] bg-[#E07A5F]/20 blur-xl scale-95" />}

        <button
          onClick={handleClick}
          disabled={isRolling || isCooldown}
          className={`relative px-8 sm:px-14 py-5 sm:py-7 flex flex-col items-center justify-center gap-1 sm:gap-2 group transition-all ${
            isCooldown
              ? 'bg-[#E5DED4] dark:bg-[#1B2235] text-[#8C92AC] dark:text-slate-400 rounded-[36px] cursor-not-allowed opacity-85 shadow-inner border border-transparent dark:border-white/10'
              : isRolling
              ? 'clay-btn-massive opacity-90 scale-98 pointer-events-none'
              : 'clay-btn-massive pulse-glow'
          }`}
          style={{ minWidth: '280px' }}
        >
          {isRolling ? (
            <div className="flex flex-col items-center py-1">
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center animate-spin">
                <Dices className="w-8 h-8 text-white" />
              </div>
              <span className="font-display font-bold text-lg sm:text-xl text-white mt-2 drop-shadow">
                {ROLLING_STATUS_MESSAGES[statusIndex]}
              </span>
              <span className="text-xs text-white/80 font-medium">
                Generating localized adventure...
              </span>
            </div>
          ) : isCooldown ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#D6CDC2] dark:bg-[#26314D] flex items-center justify-center text-[#6C757D] dark:text-slate-300">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="text-left">
                <div className="font-display font-black text-lg sm:text-xl text-[#555B6E] dark:text-slate-200 tracking-wide uppercase">
                  Guild Penalty Lockout
                </div>
                <div className="text-[#8C92AC] dark:text-slate-400 text-xs font-semibold">
                  Rest your squad until the 3-hour timer expires
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-white/25 flex items-center justify-center text-white clay-badge group-hover:rotate-12 transition-transform duration-300">
                {hasActiveQuest ? (
                  <RotateCcw className="w-6 h-6 stroke-[2.5]" />
                ) : (
                  <Dices className="w-6 h-6 stroke-[2.5]" />
                )}
              </div>
              <div className="text-left">
                <div className="font-display font-black text-xl sm:text-3xl text-white tracking-wide drop-shadow-sm uppercase">
                  {hasActiveQuest ? 'ROLL A NEW QUEST' : 'GIVE ME A SIDE QUEST'}
                </div>
                <div className="text-white/85 text-xs sm:text-sm font-semibold tracking-normal flex items-center gap-2">
                  <span>🇬🇪 ახალი თავგადასავალი</span>
                  <span className="opacity-60">•</span>
                  <span>{QUEST_TIER_META[currentQuestTier].label}</span>
                </div>
              </div>
            </div>
          )}
        </button>
      </div>

      {/* Multiplayer Duel CTA & Under-button Hints */}
      {!hasActiveQuest && (
        <div className="mt-3 flex flex-col items-center gap-3">
          {/* Challenge a Friend Button */}
          {!isCooldown && (
            <button
              onClick={() => {
                playClayClick();
                onOpenDuelModal();
              }}
              className="clay-btn-secondary px-5 py-2.5 rounded-2xl font-black text-xs sm:text-sm text-[#D46247] dark:text-[#F4A261] flex items-center gap-2 hover:scale-[1.02] border border-[#E07A5F]/40 shadow-sm"
            >
              <Swords className="w-4 h-4 text-[#E07A5F]" />
              <span>Challenge a Friend / Squad (1v1 or 2v2 Duel)</span>
            </button>
          )}

          <div className="flex items-center justify-center gap-4 text-xs font-semibold text-[#8C92AC] dark:text-slate-400 flex-wrap">
            <span className="flex items-center gap-1">🎲 D20 Engine</span>
            <span>•</span>
            <span className="flex items-center gap-1">🥟 Feasts Under 15 GEL</span>
            <span>•</span>
            <span className="flex items-center gap-1">🗺️ Real Street Maps</span>
            <span>•</span>
            <span className="flex items-center gap-1">⚔️ Multiplayer Duels</span>
          </div>
        </div>
      )}
    </div>
  );
};
