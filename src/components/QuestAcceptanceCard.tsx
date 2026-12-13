import React from 'react';
import { Quest } from '../types';
import { calculateQuestCoins } from '../data/shopData';
import {
  Sparkles,
  MapPin,
  Clock,
  Coins,
  CheckCircle2,
  RotateCcw,
  Sword,
  ShieldAlert,
  Flame,
  Crown,
  Gem
} from 'lucide-react';
import { playClayClick, playQuestAccepted } from '../utils/audio';

interface QuestAcceptanceCardProps {
  quest: Quest;
  onAccept: () => void;
  onReroll: () => void;
}

export const QuestAcceptanceCard: React.FC<QuestAcceptanceCardProps> = ({
  quest,
  onAccept,
  onReroll,
}) => {
  const baseCoins = calculateQuestCoins(quest.difficulty, 1.0);
  const maxBlitzCoins = calculateQuestCoins(quest.difficulty, 2.0);

  const handleAccept = () => {
    playQuestAccepted();
    onAccept();
  };

  const handleReroll = () => {
    playClayClick();
    onReroll();
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 my-6 animate-fade-in">
      <div className="clay-card-warm p-6 sm:p-8 space-y-6 relative border-2 border-[#E07A5F]/40 shadow-2xl">
        {/* Banner */}
        <div className="flex items-center justify-between gap-3 flex-wrap border-b border-[#EFE8DC] dark:border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="bg-[#E07A5F]/15 text-[#D46247] dark:text-[#F4A261] px-3.5 py-1 rounded-full font-black text-xs uppercase tracking-wider flex items-center gap-1.5 clay-badge">
              <Sparkles className="w-4 h-4" />
              <span>Quest Rolled & Awaiting Squad Decision</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-[#4F7D67] dark:text-[#99C5B0] bg-[#81B29A]/15 px-3 py-1 rounded-full">
            <Flame className="w-3.5 h-3.5" />
            <span>2.0x Blitz Rewards if Completed under 30 mins!</span>
          </div>
        </div>

        {/* Title, District, Subtitle */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1 bg-[#E07A5F]/15 text-[#D46247] dark:text-[#F4A261] px-3 py-0.5 rounded-full font-extrabold text-sm">
              <MapPin className="w-4 h-4" />
              <span>{quest.district}</span>
              <span className="opacity-80 font-normal">({quest.districtGe})</span>
            </span>

            <span className="bg-[#81B29A]/20 text-[#406855] dark:text-[#A8D5C0] px-2.5 py-0.5 rounded-full font-bold text-xs">
              {quest.difficulty}
            </span>

            {quest.questTier === 'rare' && (
              <span className="bg-[#E07A5F]/20 text-[#D46247] dark:text-[#F4A261] border border-[#E07A5F]/35 px-2.5 py-0.5 rounded-full font-black text-xs flex items-center gap-1">
                <Gem className="w-3 h-3" />
                <span>Rare Task · Explorer +</span>
              </span>
            )}

            {quest.questTier === 'very_niche' && (
              <span className="bg-amber-400/25 text-amber-900 dark:text-amber-300 border border-amber-400/45 px-2.5 py-0.5 rounded-full font-black text-xs flex items-center gap-1">
                <Crown className="w-3 h-3" />
                <span>Very Niche Quest · PRO</span>
              </span>
            )}

            <span className="bg-[#FAF6F0] dark:bg-[#1E2942] text-[#555B6E] dark:text-slate-200 px-2.5 py-0.5 rounded-full font-bold text-xs clay-badge">
              Role: {quest.rpgArchetype}
            </span>
          </div>

          <h2 className="font-display font-black text-2xl sm:text-4xl text-[#2B2D42] dark:text-white tracking-tight leading-snug">
            {quest.title}
          </h2>
          <p className="text-sm text-[#6C757D] dark:text-slate-300 font-medium leading-relaxed">
            {quest.subtitle}
          </p>

          <div className="flex items-center gap-2 sm:gap-3 pt-1 text-xs font-bold text-[#555B6E] dark:text-slate-200 flex-wrap">
            <span className="flex items-center gap-1 bg-white dark:bg-[#1B243B] px-2.5 py-1 rounded-xl clay-badge">
              <Clock className="w-3.5 h-3.5 text-[#81B29A]" />
              <span>Est. {quest.estimatedTime}</span>
            </span>
            <span className="flex items-center gap-1 bg-white dark:bg-[#1B243B] px-2.5 py-1 rounded-xl clay-badge text-[#E07A5F] dark:text-[#F4A261]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>+{quest.totalXp} XP (Blitz up to {quest.totalXp * 2})</span>
            </span>
            <span className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 rounded-xl clay-badge text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
              <span>🪙</span>
              <span>+{baseCoins} Coins (Blitz up to {maxBlitzCoins})</span>
            </span>
          </div>
        </div>

        {/* Step Preview List */}
        <div className="space-y-2 bg-white/70 dark:bg-[#111829]/80 p-4 rounded-3xl clay-badge">
          <div className="text-xs font-black uppercase text-[#8C92AC] dark:text-slate-400 tracking-wider mb-2 flex items-center justify-between">
            <span>5 Planned Objectives</span>
            <span className="text-[11px] text-[#555B6E] dark:text-slate-300 font-medium">Review before accepting</span>
          </div>

          <div className="space-y-2">
            {quest.steps.map((step, idx) => (
              <div
                key={step.id}
                className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FFFDF9] dark:bg-[#182138] border border-[#F0EAE1] dark:border-white/10 text-xs font-medium text-[#2B2D42] dark:text-slate-100"
              >
                <div className="w-6 h-6 rounded-xl bg-[#E07A5F]/15 text-[#D46247] dark:text-[#F4A261] font-black text-xs flex items-center justify-center shrink-0">
                  {idx + 1}
                </div>
                <div className="flex-1 truncate">
                  <span className="font-bold text-[#2B2D42] dark:text-white">{step.tag}:</span>{' '}
                  <span className="text-[#555B6E] dark:text-slate-300">{step.title}</span>
                </div>
                <span className="text-[11px] font-bold text-[#81B29A] dark:text-[#99C5B0] shrink-0">
                  +{step.xp} XP
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* TWO PROMINENT CHOICES: ACCEPT OR REROLL */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={handleAccept}
            className="w-full sm:w-auto flex-1 clay-btn-massive py-4 px-8 flex items-center justify-center gap-3 text-base sm:text-lg font-black tracking-wide uppercase pulse-glow"
          >
            <Sword className="w-6 h-6 stroke-[2.5]" />
            <span>Accept Quest & Start Timer!</span>
          </button>

          <button
            onClick={handleReroll}
            className="w-full sm:w-auto clay-btn-secondary py-4 px-7 flex items-center justify-center gap-2 text-sm sm:text-base font-bold text-[#3D405B] dark:text-slate-100"
          >
            <RotateCcw className="w-5 h-5 text-[#E07A5F]" />
            <span>Reroll Adventure</span>
          </button>
        </div>

        <p className="text-center text-xs text-[#8C92AC] dark:text-slate-400 font-medium">
          Accepting starts the mission timer for speed multipliers and opens the interactive tactical zone map.
        </p>
      </div>
    </div>
  );
};
