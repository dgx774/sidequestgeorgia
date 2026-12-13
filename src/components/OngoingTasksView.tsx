import React, { useState, useEffect, useRef } from 'react';
import { Quest, QuestStep, DuelConfig, ActiveBuff } from '../types';
import { calculateQuestCoins } from '../data/shopData';
import { getActiveBuffEffects } from '../data/powerUpsData';
import { InteractiveMap } from './InteractiveMap';
import { QuestStepItem } from './QuestStepItem';
import {
  Clock,
  Flame,
  Zap,
  MapPin,
  Trophy,
  Share2,
  PlusCircle,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Swords,
  ShieldAlert,
  Lock,
  Unlock,
  Users,
  Package
} from 'lucide-react';
import { playClayClick, playVictoryFanfare, playDiceShake } from '../utils/audio';

interface OngoingTasksViewProps {
  quest: Quest;
  activeBuffs?: ActiveBuff[];
  onOpenInventory?: () => void;
  onToggleStep: (stepId: string) => void;
  onAttachPhoto: (stepId: string, photoUrl: string | undefined) => void;
  onOpenAddCustomStep: () => void;
  onCompleteQuest: (earnedMultiplier: number, finalXp: number, duelWon?: boolean, earnedCoins?: number) => void;
  onRerollQuest: () => void;
  onGiveUpQuest: () => void;
  onShare: () => void;
}

export const OngoingTasksView: React.FC<OngoingTasksViewProps> = ({
  quest,
  activeBuffs = [],
  onOpenInventory,
  onToggleStep,
  onAttachPhoto,
  onOpenAddCustomStep,
  onCompleteQuest,
  onRerollQuest,
  onGiveUpQuest,
  onShare,
}) => {
  // STABLE TIMER: Anchor strictly to quest.acceptedAt timestamp
  const acceptedAt = quest.acceptedAt || Date.now();
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() => {
    return Math.max(0, Math.floor((Date.now() - acceptedAt) / 1000));
  });

  const [selectedStepId, setSelectedStepId] = useState<string>(quest.steps[0]?.id || '');
  const [showMap, setShowMap] = useState<boolean>(true);
  const [showGiveUpConfirm, setShowGiveUpConfirm] = useState(false);

  // Simulated rival progress for duels
  const [rivalProgress, setRivalProgress] = useState<number>(() => {
    return quest.duel ? Math.min(quest.steps.length, Math.floor(elapsedSeconds / 360)) : 0;
  });

  // ROBUST TIMER STABILIZATION:
  // Re-synchronize from real system clock on tick AND on visibility/focus
  useEffect(() => {
    const syncTime = () => {
      const now = Date.now();
      const trueDiff = Math.max(0, Math.floor((now - acceptedAt) / 1000));
      setElapsedSeconds(trueDiff);

      // In duel mode, update rival pace realistically
      if (quest.duel) {
        // Rival completes steps approximately every 5-7 minutes
        const rivalSteps = Math.min(quest.steps.length, Math.floor(trueDiff / 320));
        setRivalProgress(rivalSteps);
      }
    };

    syncTime();
    const interval = setInterval(syncTime, 1000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncTime();
      }
    };

    const handleFocus = () => {
      syncTime();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, [acceptedAt, quest.duel, quest.steps.length]);

  // Active Buff Effects (Time Expander, 2x XP, 2x Coins, Ultimate)
  const buffEffects = getActiveBuffEffects(activeBuffs);
  const bonusSec = buffEffects.hasTimeBuff ? buffEffects.timeBonusMinutes * 60 : 0; // +45 min = 2700s

  const blitzThreshold = 1800 + bonusSec;
  const briskThreshold = 3600 + bonusSec;
  const steadyThreshold = 5400 + bonusSec;

  // Speed Multiplier Calculation
  let currentMultiplier = 2.0;
  let multiplierLabel = buffEffects.hasTimeBuff ? '2.0x Blitz (+45m Buff) 🔥' : '2.0x Blitz Speed 🔥';
  let tierColor = 'text-[#D46247] bg-[#E07A5F]/20';
  let secondsUntilNextTier = 0;
  let nextTierLabel = '';

  if (elapsedSeconds < blitzThreshold) {
    currentMultiplier = 2.0;
    multiplierLabel = buffEffects.hasTimeBuff ? '2.0x Blitz (+45m Buff) 🔥' : '2.0x Blitz Speed 🔥';
    tierColor = 'text-[#D46247] dark:text-[#F4A261] bg-[#E07A5F]/20';
    secondsUntilNextTier = blitzThreshold - elapsedSeconds;
    nextTierLabel = '1.5x Brisk Pace';
  } else if (elapsedSeconds < briskThreshold) {
    currentMultiplier = 1.5;
    multiplierLabel = '1.5x Brisk Pace ⚡';
    tierColor = 'text-[#B47C1C] dark:text-amber-300 bg-[#F2CC8F]/30 dark:bg-amber-500/20';
    secondsUntilNextTier = briskThreshold - elapsedSeconds;
    nextTierLabel = '1.0x Steady Walk';
  } else if (elapsedSeconds < steadyThreshold) {
    currentMultiplier = 1.0;
    multiplierLabel = '1.0x Steady Walk 🚶';
    tierColor = 'text-[#406855] dark:text-[#99C5B0] bg-[#81B29A]/20';
    secondsUntilNextTier = steadyThreshold - elapsedSeconds;
    nextTierLabel = '0.8x Bohemian Stroll';
  } else {
    currentMultiplier = 0.8;
    multiplierLabel = '0.8x Bohemian Stroll ☕';
    tierColor = 'text-[#6C757D] dark:text-slate-300 bg-gray-200 dark:bg-slate-700';
    secondsUntilNextTier = 0;
    nextTierLabel = 'Minimum Tier';
  }

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    const hrs = Math.floor(mins / 60);
    if (hrs > 0) {
      const remMins = mins % 60;
      return `${hrs}h ${remMins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatCountdown = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}m ${s}s`;
  };

  const completedSteps = quest.steps.filter((s) => s.completed).length;
  const totalSteps = quest.steps.length;
  const isFullyCompleted = completedSteps === totalSteps && totalSteps > 0;
  const progressPercent = Math.round((completedSteps / totalSteps) * 100);

  // In multiplayer duels, check if your squad beat the rival
  const isDuel = !!quest.duel;
  const didWinDuel = isDuel ? completedSteps === totalSteps && completedSteps > rivalProgress : true;

  const rawProjectedXp = Math.round(
    quest.totalXp * currentMultiplier * (isDuel && didWinDuel ? 1.3 : 1)
  );
  const projectedFinalXp = Math.round(rawProjectedXp * buffEffects.xpMultiplier);

  const tierCoinBonus =
    quest.questTier === 'very_niche' ? 1.55 : quest.questTier === 'rare' ? 1.25 : 1.0;
  const baseProjectedCoins = calculateQuestCoins(
    quest.difficulty,
    currentMultiplier,
    isDuel && didWinDuel
  );
  const projectedCoins = Math.round(baseProjectedCoins * buffEffects.coinMultiplier * tierCoinBonus);

  // Reroll Rule: Reroll allowed once (1 limit). Once 1 reroll used, Give Up unlocks!
  const rerollsLeft = Math.max(0, (quest.maxRerolls || 1) - (quest.rerollsUsed || 0));
  const canReroll = rerollsLeft > 0;
  const canGiveUp = !canReroll; // Only available after user used their 1 reroll allowance

  const handleFinish = () => {
    onCompleteQuest(currentMultiplier, projectedFinalXp, isDuel ? didWinDuel : undefined, projectedCoins);
  };

  return (
    <div id="ongoing-tasks" className="w-full max-w-4xl mx-auto px-4 my-6 space-y-6 animate-fade-in scroll-mt-6">
      {/* Sticky Active Quest Header & Timer Mini-Widget with Subtle Pulse */}
      <div className="sticky top-2 z-20 clay-card px-3.5 sm:px-4 py-2 sm:py-2.5 bg-white/95 dark:bg-[#161E32]/95 backdrop-blur-md border border-[#E07A5F]/35 shadow-lg flex items-center justify-between gap-3 animate-subtle-pulse">
        <div className="flex items-center gap-2 min-w-0">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E07A5F] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#E07A5F]"></span>
          </span>
          <span className="font-display font-black text-xs sm:text-sm text-[#2B2D42] dark:text-white truncate">
            {quest.title}
          </span>
          {quest.questTier === 'rare' && (
            <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-[#E07A5F]/20 text-[#D46247] dark:text-[#F4A261] shrink-0 hidden sm:inline">
              Rare
            </span>
          )}
          {quest.questTier === 'very_niche' && (
            <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-amber-400/25 text-amber-900 dark:text-amber-300 shrink-0 hidden sm:inline">
              Very Niche
            </span>
          )}
          <span className="text-[10px] font-bold text-[#8C92AC] dark:text-slate-400 hidden md:inline">
            • {quest.district} ({quest.city})
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Pulsing Timer Widget */}
          <div className="flex items-center gap-1.5 bg-[#FAF6F0] dark:bg-[#0D1324] px-2.5 py-1 rounded-xl border border-[#EFE8DC] dark:border-white/10 shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-[#E07A5F] animate-spin-slow shrink-0" />
            <span className="font-mono font-black text-xs sm:text-sm text-[#2B2D42] dark:text-white animate-timer-pulse">
              {formatTimer(elapsedSeconds)}
            </span>
          </div>
          <span className="text-[11px] font-black text-[#D46247] dark:text-[#F4A261] bg-[#E07A5F]/15 px-2 py-0.5 rounded-lg hidden sm:inline">
            {currentMultiplier}x
          </span>
          <span className="text-[11px] font-extrabold text-[#406855] dark:text-[#99C5B0] bg-[#81B29A]/20 px-2 py-0.5 rounded-lg">
            {completedSteps}/{totalSteps}
          </span>
        </div>
      </div>

      {/* MULTIPLAYER DUEL STATUS BANNER (If Active) */}
      {isDuel && quest.duel && (
        <div className="clay-card p-4 sm:p-5 bg-gradient-to-r from-[#FFF5EE] via-[#FDF0E6] to-[#FFEBE0] dark:from-[#29191E] dark:via-[#221726] dark:to-[#281A1F] border-2 border-[#E07A5F] shadow-xl space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-2xl bg-[#E07A5F] text-white flex items-center justify-center clay-badge shadow">
                <Swords className="w-5 h-5 stroke-[2.2]" />
              </span>
              <div>
                <span className="text-[10px] font-black uppercase text-[#D46247] dark:text-[#F4A261] tracking-wider bg-[#E07A5F]/15 px-2 py-0.5 rounded-full">
                  MULTIPLAYER DUEL ({quest.duel.duelMode})
                </span>
                <h3 className="font-display font-black text-lg text-[#2B2D42] dark:text-white">
                  {quest.duel.teamName} <span className="text-[#E07A5F]">VS</span>{' '}
                  {quest.duel.rivalTeamName}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold bg-white dark:bg-[#161E32] text-[#2B2D42] dark:text-slate-100 px-3 py-1.5 rounded-xl clay-badge">
              <Users className="w-4 h-4 text-[#81B29A]" />
              <span>Room #{quest.duel.duelRoomId}</span>
            </div>
          </div>

          {/* Real-time Duel Race Progress Tracker */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-white dark:bg-[#161E32] p-3 rounded-2xl clay-badge border border-[#81B29A]/40">
              <div className="text-[10px] uppercase font-bold text-[#81B29A] dark:text-[#99C5B0] flex items-center justify-between">
                <span>Your Squad ({quest.duel.teamName})</span>
                <span className="font-black">{completedSteps}/{totalSteps}</span>
              </div>
              <div className="w-full bg-[#EFE8DC] dark:bg-slate-800 h-2.5 rounded-full overflow-hidden mt-1.5">
                <div
                  className="h-full bg-[#81B29A] rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="bg-white dark:bg-[#161E32] p-3 rounded-2xl clay-badge border border-[#E07A5F]/40">
              <div className="text-[10px] uppercase font-bold text-[#E07A5F] dark:text-[#F4A261] flex items-center justify-between">
                <span>Rival ({quest.duel.rivalTeamName})</span>
                <span className="font-black">{rivalProgress}/{totalSteps}</span>
              </div>
              <div className="w-full bg-[#EFE8DC] dark:bg-slate-800 h-2.5 rounded-full overflow-hidden mt-1.5">
                <div
                  className="h-full bg-[#E07A5F] rounded-full transition-all duration-500"
                  style={{ width: `${Math.round((rivalProgress / totalSteps) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ONGOING MISSION HUD / SPEED MULTIPLIER CARD */}
      <div className="clay-card-warm p-5 sm:p-6 space-y-4 border-2 border-[#81B29A]/40 shadow-xl transition-all">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-2 bg-[#E07A5F]/15 text-[#D46247] dark:text-[#F4A261] px-3.5 py-1.5 rounded-full font-black text-xs uppercase tracking-wider clay-badge border border-[#E07A5F]/20 animate-subtle-pulse">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E07A5F] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#E07A5F]"></span>
              </span>
              <span>Active Expedition</span>
            </span>

            <span className="font-bold text-xs bg-white dark:bg-[#1B243B] text-[#2B2D42] dark:text-slate-100 px-3 py-1 rounded-full clay-badge">
              {quest.district} ({quest.districtGe})
            </span>
          </div>

          {/* Action Row: Reroll (1 limit) / Give Up (Unlocked after 1 reroll) */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Reroll Button (Allowed 1 time) */}
            {canReroll ? (
              <button
                onClick={() => {
                  playDiceShake();
                  onRerollQuest();
                }}
                className="clay-btn-secondary px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 text-[#3D405B] dark:text-slate-100"
                title="Use your 1 reroll allowance on this quest"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#E07A5F]" />
                <span>Reroll Quest (1 Left)</span>
              </button>
            ) : (
              <span className="text-[11px] font-bold text-[#8C92AC] dark:text-slate-400 bg-white dark:bg-[#1B243B] px-2.5 py-1 rounded-xl clay-badge">
                Reroll Used (0/1)
              </span>
            )}

            {/* Give Up Button: ONLY unlocked after reroll allowance spent */}
            {canGiveUp ? (
              <button
                onClick={() => {
                  playClayClick();
                  setShowGiveUpConfirm(true);
                }}
                className="clay-btn-secondary px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 text-[#E07A5F] dark:text-[#F4A261] border border-[#E07A5F]/40"
                title="Surrender quest (triggers strict 3-hour cooldown penalty)"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-[#E07A5F]" />
                <span>Give Up</span>
              </button>
            ) : (
              <button
                disabled
                className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 text-[#A0A4B8] dark:text-slate-500 bg-gray-100 dark:bg-slate-800/70 cursor-not-allowed opacity-60"
                title="The Give Up option only unlocks after using your 1 reroll allowance on this session"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Give Up Locked</span>
              </button>
            )}

            <button
              onClick={() => {
                playClayClick();
                onShare();
              }}
              className="clay-btn-secondary px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 text-[#3D405B] dark:text-slate-100"
              title="Share live mission details"
            >
              <Share2 className="w-3.5 h-3.5 text-[#F4A261]" />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>

        {/* Title & Archetype */}
        <div>
          <h2 className="font-display font-black text-2xl sm:text-3xl text-[#2B2D42] dark:text-white">
            {quest.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#6C757D] dark:text-slate-300 font-medium mt-0.5">
            Role: <strong className="text-[#3D405B] dark:text-slate-100">{quest.rpgArchetype}</strong> • {quest.subtitle}
          </p>
        </div>

        {/* TIME, XP & COIN REWARDS DASHBOARD */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Active Live Timer with Subtle Pulse Animation */}
          <div className="bg-white dark:bg-[#141B2E] p-3.5 rounded-2xl clay-badge flex items-center gap-3 border border-[#E07A5F]/25 shadow-md animate-subtle-pulse transition-all">
            <div className="w-10 h-10 rounded-2xl bg-[#E07A5F]/15 text-[#E07A5F] flex items-center justify-center shrink-0 animate-glow-ring">
              <Clock className="w-5 h-5 animate-pulse text-[#E07A5F]" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-[#8C92AC] dark:text-slate-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                <span>True Mission Timer</span>
                {buffEffects.hasTimeBuff && (
                  <span className="text-[9px] font-black uppercase text-orange-700 dark:text-orange-300 bg-orange-100 dark:bg-orange-500/20 px-1.5 py-0.2 rounded-full">
                    ⏳ +45m
                  </span>
                )}
              </div>
              <div className="font-display font-black text-xl sm:text-2xl text-[#2B2D42] dark:text-white tracking-tight animate-timer-pulse">
                {formatTimer(elapsedSeconds)}
              </div>
            </div>
          </div>

          {/* Current Speed Multiplier */}
          <div className="bg-white dark:bg-[#141B2E] p-3.5 rounded-2xl clay-badge flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F4A261]/20 text-[#D46247] dark:text-[#F4A261] flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase font-bold text-[#8C92AC] dark:text-slate-400">
                Speed Multiplier
              </div>
              <div className="font-display font-black text-base sm:text-lg text-[#D46247] dark:text-[#F4A261] truncate">
                {multiplierLabel}
              </div>
              {secondsUntilNextTier > 0 && (
                <div className="text-[10px] text-[#A0A4B8] dark:text-slate-400 font-semibold truncate">
                  {formatCountdown(secondsUntilNextTier)} to {nextTierLabel}
                </div>
              )}
            </div>
          </div>

          {/* Dynamic XP Reward */}
          <div className="bg-white dark:bg-[#141B2E] p-3.5 rounded-2xl clay-badge flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#81B29A]/20 text-[#406855] dark:text-[#99C5B0] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-[#8C92AC] dark:text-slate-400 flex items-center gap-1">
                <span>Victory XP</span>
                {buffEffects.hasXpBuff && (
                  <span className="text-[9px] font-black uppercase text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-500/20 px-1.5 py-0.2 rounded-full">
                    ⚡ 2x Active
                  </span>
                )}
              </div>
              <div className="font-display font-black text-xl sm:text-2xl text-[#81B29A] dark:text-[#99C5B0]">
                +{projectedFinalXp} XP
              </div>
              <div className="text-[10px] text-[#A0A4B8] dark:text-slate-400 font-semibold">
                {quest.totalXp} XP × {currentMultiplier}x
                {buffEffects.hasXpBuff && ' × 2x Buff'}
                {isDuel && ' (+30% Duel)'}
              </div>
            </div>
          </div>

          {/* Dynamic Coins Reward */}
          <div className="bg-gradient-to-br from-[#FFFDF0] to-[#FEF3C7] dark:from-[#2B2313] dark:to-[#221B0F] p-3.5 rounded-2xl border border-amber-200 dark:border-amber-500/30 clay-badge flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 text-xl">
              🪙
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1">
                <span>Victory Coins</span>
                {buffEffects.hasCoinBuff && (
                  <span className="text-[9px] font-black uppercase text-amber-900 dark:text-amber-200 bg-amber-200 dark:bg-amber-500/30 px-1.5 py-0.2 rounded-full">
                    🪙 2x Active
                  </span>
                )}
              </div>
              <div className="font-display font-black text-xl sm:text-2xl text-amber-950 dark:text-amber-100">
                +{projectedCoins}
              </div>
              <div className="text-[10px] text-amber-700/80 dark:text-amber-300/80 font-semibold">
                {quest.difficulty} Tier
                {buffEffects.hasCoinBuff && ' × 2x Buff'}
              </div>
            </div>
          </div>
        </div>

        {/* Speed Tiers Progress Bar */}
        <div className="bg-[#FAF6F0] dark:bg-[#111829] p-3 rounded-2xl border border-[#EFE8DC] dark:border-white/10 space-y-1.5 text-xs">
          <div className="flex items-center justify-between font-bold text-[#555B6E] dark:text-slate-300 text-[11px]">
            <span>⚡ Hustle Multipliers:</span>
            <span>Current: {currentMultiplier}x</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-bold">
            <div
              className={`p-1.5 rounded-xl ${
                elapsedSeconds < 1800 ? 'bg-[#E07A5F] text-white shadow' : 'bg-white/70 dark:bg-[#1B243B] text-[#8C92AC] dark:text-slate-400'
              }`}
            >
              &lt; 30m: 2.0x Blitz
            </div>
            <div
              className={`p-1.5 rounded-xl ${
                elapsedSeconds >= 1800 && elapsedSeconds < 3600
                  ? 'bg-[#F4A261] text-white shadow'
                  : 'bg-white/70 dark:bg-[#1B243B] text-[#8C92AC] dark:text-slate-400'
              }`}
            >
              30-60m: 1.5x Brisk
            </div>
            <div
              className={`p-1.5 rounded-xl ${
                elapsedSeconds >= 3600 && elapsedSeconds < 5400
                  ? 'bg-[#81B29A] text-white shadow'
                  : 'bg-white/70 dark:bg-[#1B243B] text-[#8C92AC] dark:text-slate-400'
              }`}
            >
              60-90m: 1.0x Steady
            </div>
            <div
              className={`p-1.5 rounded-xl ${
                elapsedSeconds >= 5400 ? 'bg-[#555B6E] text-white shadow' : 'bg-white/70 dark:bg-[#1B243B] text-[#8C92AC] dark:text-slate-400'
              }`}
            >
              90m+: 0.8x Stroll
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs font-bold text-[#2B2D42] dark:text-slate-100">
            <span className="flex items-center gap-1.5">
              <CheckCircle2
                className={`w-4 h-4 ${isFullyCompleted ? 'text-[#81B29A]' : 'text-[#E07A5F]'}`}
              />
              <span>Objectives Completed: {completedSteps} / {totalSteps}</span>
            </span>
            <span className="font-black text-[#E07A5F]">{progressPercent}%</span>
          </div>

          <div className="w-full bg-[#EFE8DC] dark:bg-slate-800 h-3 rounded-full overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isFullyCompleted
                  ? 'bg-gradient-to-r from-[#81B29A] to-[#406855]'
                  : 'bg-gradient-to-r from-[#F4A261] to-[#E07A5F]'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* REAL LEAFLET STREET MAP INTEGRATION */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-display font-bold text-lg text-[#2B2D42] dark:text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#E07A5F]" />
            <span>Tactical Street Map & Zones</span>
          </h3>

          <button
            onClick={() => setShowMap(!showMap)}
            className="text-xs font-bold text-[#8C92AC] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white"
          >
            {showMap ? 'Collapse Map' : 'Expand Map'}
          </button>
        </div>

        {showMap && (
          <InteractiveMap
            quest={quest}
            selectedStepId={selectedStepId}
            onSelectStep={(id) => setSelectedStepId(id)}
            onToggleCompleteStep={onToggleStep}
          />
        )}
      </div>

      {/* OBJECTIVES CHECKLIST */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-display font-bold text-lg text-[#2B2D42] dark:text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#81B29A]" />
            <span>Mission Objectives</span>
          </h3>

          <button
            onClick={() => {
              playClayClick();
              onOpenAddCustomStep();
            }}
            className="clay-btn-secondary px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 text-[#3D405B] dark:text-slate-100"
          >
            <PlusCircle className="w-4 h-4 text-[#81B29A]" />
            <span>Add Custom Dare</span>
          </button>
        </div>

        <div className="space-y-3">
          {quest.steps.map((step, idx) => (
            <div
              key={step.id}
              onClick={() => setSelectedStepId(step.id)}
              className={selectedStepId === step.id ? 'ring-2 ring-[#E07A5F] rounded-3xl' : ''}
            >
              <QuestStepItem
                step={step}
                index={idx}
                onToggleComplete={onToggleStep}
                onAttachPhoto={onAttachPhoto}
              />
            </div>
          ))}
        </div>
      </div>

      {/* BOTTOM FINISH BAR */}
      <div className="clay-card p-5 bg-white/95 dark:bg-[#161E32]/95 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="font-display font-bold text-base text-[#2B2D42] dark:text-white">
            Ready to seal the expedition?
          </div>
          <div className="text-xs text-[#6C757D] dark:text-slate-300 font-medium">
            {isFullyCompleted
              ? 'All objectives checked off! Claim your scaled XP and Trophy Passport stamp!'
              : `${totalSteps - completedSteps} objectives still pending. You can still seal early if the squad is done.`}
          </div>
        </div>

        <button
          onClick={handleFinish}
          className={`px-8 py-3.5 rounded-2xl font-black text-sm flex items-center gap-2 cursor-pointer transition-all ${
            isFullyCompleted ? 'clay-btn-sage animate-bounce scale-105' : 'clay-btn-massive'
          }`}
        >
          <Trophy className="w-5 h-5" />
          <span>{isFullyCompleted ? 'Claim Victory & Scale XP!' : 'Finish & Claim XP'}</span>
        </button>
      </div>

      {/* GIVE UP CONFIRMATION MODAL WITH 3-HOUR PENALTY WARNING */}
      {showGiveUpConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md clay-card-warm p-6 space-y-4 relative border-2 border-[#E07A5F] shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#E07A5F] text-white flex items-center justify-center clay-badge shrink-0">
                <ShieldAlert className="w-7 h-7 stroke-[2.2]" />
              </div>
              <div>
                <div className="text-[10px] font-black uppercase text-[#D46247] dark:text-[#F4A261] tracking-wider">
                  Guild Surrender Warning
                </div>
                <h3 className="font-display font-black text-xl text-[#2B2D42] dark:text-white">
                  Give Up Active Quest?
                </h3>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#555B6E] dark:text-slate-300 font-medium leading-relaxed">
              You have used your 1 reroll allowance for this session. If you surrender now, the Tbilisi Adventurer's Guild will enforce a strict <strong>3-hour cooldown penalty</strong> during which you cannot start any new quests.
            </p>

            <div className="p-3 rounded-2xl bg-[#FFF5F2] dark:bg-[#2B181C] border border-[#E07A5F]/30 text-xs text-[#D46247] dark:text-[#F4A261] font-bold">
              ⏱️ Strict Penalty: 3 hours lock-out timer starting immediately.
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  playClayClick();
                  setShowGiveUpConfirm(false);
                }}
                className="clay-btn-secondary px-4 py-2.5 rounded-xl text-xs font-bold text-[#6C757D] dark:text-slate-200"
              >
                Keep Exploring!
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowGiveUpConfirm(false);
                  onGiveUpQuest();
                }}
                className="clay-btn-secondary px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#D46247] hover:bg-[#B84E36]"
              >
                Confirm Give Up & Accept Penalty
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
