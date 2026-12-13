import React, { useEffect, useMemo, useState } from 'react';
import {
  AuthUser,
  PlayerStats,
  PowerUpType,
  RankedSeasonEntry,
  SeasonArchiveRecord,
  SeasonRewardPackage,
  SeasonState,
} from '../types';
import {
  SEASON_REWARD_TIERS,
  buildRankedLeaderboard,
  getSeasonCountdownParts,
  getTotalPowerUpCount,
} from '../services/seasonLeaderboard';
import { getPowerUpById } from '../data/powerUpsData';
import { AvatarWithFrame } from './AvatarWithFrame';
import { playClayClick, playPurchaseSuccess } from '../utils/audio';
import {
  Award,
  CheckCircle2,
  Clock,
  Coins,
  Crown,
  Flame,
  Gift,
  History,
  Medal,
  Search,
  Sparkles,
  Trophy,
  X,
  Zap,
} from 'lucide-react';

interface SeasonLeaderboardModalProps {
  seasonState: SeasonState;
  stats: PlayerStats;
  currentUser: AuthUser | null;
  onClaimReward: (archiveId: string) => void;
  onSimulateSeasonEnd: () => void;
  onSeasonTickCheck: () => void;
  onClose: () => void;
}

type LeaderboardTab = 'standings' | 'rewards' | 'history';
type RankFilter = 'all' | 'top10' | 'top50';

const POWER_UP_ORDER: PowerUpType[] = [
  'ultimate_booster',
  'xp_booster',
  'coin_booster',
  'time_expander',
];

export const SeasonLeaderboardModal: React.FC<SeasonLeaderboardModalProps> = ({
  seasonState,
  stats,
  currentUser,
  onClaimReward,
  onSimulateSeasonEnd,
  onSeasonTickCheck,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('standings');
  const [rankFilter, setRankFilter] = useState<RankFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const [confirmSimulate, setConfirmSimulate] = useState(false);

  // Live 1-second timer for the 30-day season countdown + automatic rollover trigger
  useEffect(() => {
    const interval = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= seasonState.endsAt) {
        onSeasonTickCheck();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [seasonState.endsAt, onSeasonTickCheck]);

  const countdown = useMemo(
    () => getSeasonCountdownParts(seasonState.endsAt, seasonState.startedAt, now),
    [seasonState.endsAt, seasonState.startedAt, now]
  );

  const rankedEntries = useMemo(
    () => buildRankedLeaderboard(seasonState, stats, currentUser),
    [seasonState, stats, currentUser]
  );

  const currentUserEntry = useMemo(
    () => rankedEntries.find((e) => e.isCurrentUser) || rankedEntries[rankedEntries.length - 1],
    [rankedEntries]
  );

  const topThree = useMemo(() => rankedEntries.slice(0, 3), [rankedEntries]);
  const remainingEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const base = rankedEntries.filter((entry) => {
      if (rankFilter === 'top10') return entry.rank >= 4 && entry.rank <= 10;
      if (rankFilter === 'top50') return entry.rank >= 4 && entry.rank <= 50;
      return entry.rank >= 4;
    });
    if (!query) return base;
    return rankedEntries.filter(
      (entry) =>
        entry.displayName.toLowerCase().includes(query) ||
        entry.handle.toLowerCase().includes(query) ||
        (entry.city || '').toLowerCase().includes(query)
    );
  }, [rankedEntries, rankFilter, searchQuery]);

  const unclaimedArchives = useMemo(
    () => (seasonState.archives || []).filter((a) => !a.rewardClaimed && a.reward),
    [seasonState.archives]
  );

  const formatDateShort = (ts: number) =>
    new Date(ts).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

  const renderRewardInlineSummary = (reward: SeasonRewardPackage | null) => {
    if (!reward) return <span className="text-[#8C92AC] dark:text-slate-500">Top 50 Required</span>;
    const totalBoosts = getTotalPowerUpCount(reward.powerUps);
    return (
      <span className="text-[#555B6E] dark:text-slate-300 tabular-nums">
        +{reward.xp.toLocaleString()} EXP · +{reward.coins.toLocaleString()} Coins · {totalBoosts}{' '}
        Boosts
      </span>
    );
  };

  const renderPowerUpBadges = (powerUps: Partial<Record<PowerUpType, number>>) => (
    <div className="flex flex-wrap gap-1.5">
      {POWER_UP_ORDER.map((type) => {
        const qty = powerUps[type] || 0;
        if (qty <= 0) return null;
        const meta = getPowerUpById(type);
        return (
          <div
            key={type}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FAF6EE] dark:bg-[#0D1324] border border-[#EFE8DC] dark:border-white/10 text-xs font-bold text-[#2B2D42] dark:text-slate-100 shadow-inner"
            title={meta.description}
          >
            <span>{meta.iconEmoji}</span>
            <span>
              {qty}× {meta.name}
            </span>
          </div>
        );
      })}
    </div>
  );

  const getPodiumStyles = (rank: number) => {
    if (rank === 1) {
      return {
        cardBg:
          'bg-gradient-to-br from-[#FFF9E6] via-[#FEF3C7] to-[#FDE68A]/70 border-amber-400 shadow-[0_12px_28px_-6px_rgba(245,158,11,0.24),inset_2px_2px_5px_rgba(255,255,255,0.9)] dark:from-[#2B2113] dark:via-[#1C1829] dark:to-[#141B2E] dark:border-amber-400/65 dark:shadow-[0_14px_34px_-6px_rgba(245,158,11,0.32),inset_1px_2px_4px_rgba(255,255,255,0.12)]',
        rankBadge: 'bg-gradient-to-br from-amber-300 via-amber-400 to-yellow-600 text-amber-950',
        accentText: 'text-amber-800 dark:text-amber-300',
        label: '1st Place · Champion',
        icon: <Crown className="w-5 h-5 text-amber-600 dark:text-amber-300 shrink-0" />,
      };
    }
    if (rank === 2) {
      return {
        cardBg:
          'bg-gradient-to-br from-[#FFFFFF] via-[#F1F5F9] to-[#E2E8F0] border-slate-300 shadow-[0_10px_24px_-6px_rgba(100,116,139,0.2),inset_2px_2px_5px_rgba(255,255,255,0.95)] dark:from-[#20273B] dark:via-[#181F33] dark:to-[#121829] dark:border-slate-300/45 dark:shadow-[0_12px_28px_-6px_rgba(148,163,184,0.22),inset_1px_2px_4px_rgba(255,255,255,0.1)]',
        rankBadge: 'bg-gradient-to-br from-slate-100 via-slate-300 to-slate-500 text-slate-950',
        accentText: 'text-slate-700 dark:text-slate-200',
        label: '2nd Place · Silver',
        icon: <Medal className="w-5 h-5 text-slate-600 dark:text-slate-200 shrink-0" />,
      };
    }
    return {
      cardBg:
        'bg-gradient-to-br from-[#FFF6EE] via-[#FFEDD5] to-[#FED7AA]/75 border-orange-300 shadow-[0_10px_24px_-6px_rgba(234,88,12,0.18),inset_2px_2px_5px_rgba(255,255,255,0.9)] dark:from-[#281C18] dark:via-[#1B1A2A] dark:to-[#121829] dark:border-orange-400/45 dark:shadow-[0_12px_28px_-6px_rgba(234,88,12,0.22),inset_1px_2px_4px_rgba(255,255,255,0.08)]',
      rankBadge: 'bg-gradient-to-br from-orange-300 via-amber-600 to-orange-800 text-orange-50',
      accentText: 'text-orange-800 dark:text-orange-300',
      label: '3rd Place · Bronze',
      icon: <Award className="w-5 h-5 text-orange-600 dark:text-orange-300 shrink-0" />,
    };
  };

  const handleClaim = (archive: SeasonArchiveRecord) => {
    playPurchaseSuccess();
    onClaimReward(archive.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="30-Day Season Leaderboard"
    >
      {/* Claymorphic Adaptive Shell */}
      <div
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden rounded-[28px] bg-[#FAF6EE] dark:bg-[#0F1526] text-[#2B2D42] dark:text-slate-100 border border-[#EFE8DC] dark:border-white/12 shadow-[0_24px_54px_-12px_rgba(60,40,30,0.32),inset_2px_3px_6px_rgba(255,255,255,0.95),inset_-3px_-4px_8px_rgba(175,155,135,0.22)] dark:shadow-[0_28px_60px_-12px_rgba(0,0,0,0.75),inset_2px_3px_8px_rgba(255,255,255,0.08),inset_-3px_-4px_10px_rgba(0,0,0,0.5)]"
      >
        {/* Top Season Header & Live 30-Day Countdown */}
        <div className="p-4 sm:p-6 border-b border-[#EFE8DC] dark:border-white/10 bg-gradient-to-br from-[#FFFDF9] via-[#FAF2E6] to-[#F5EBD9] dark:from-[#172038] dark:via-[#131A2E] dark:to-[#0F1526] shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F4A261] to-[#E07A5F] flex items-center justify-center text-white shrink-0"
                  style={{
                    boxShadow:
                      '0 8px 18px rgba(224,122,95,0.4), inset 2px 2px 4px rgba(255,255,255,0.45)',
                  }}
                >
                  <Trophy className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-black text-xl sm:text-2xl text-[#2B2D42] dark:text-white tracking-tight truncate">
                    {seasonState.seasonLabel}
                  </h2>
                  <p className="text-xs text-[#6C757D] dark:text-slate-400 font-medium">
                    30-Day Competitive Cycle · {formatDateShort(seasonState.startedAt)} –{' '}
                    {formatDateShort(seasonState.endsAt)} · Top 50 Win Rewards
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                playClayClick();
                onClose();
              }}
              className="p-2.5 rounded-2xl bg-white dark:bg-[#1C2540] hover:bg-[#F5EFE6] dark:hover:bg-[#263254] text-[#555B6E] dark:text-slate-300 hover:text-[#2B2D42] dark:hover:text-white border border-[#EFE8DC] dark:border-white/10 transition-colors cursor-pointer shrink-0 clay-badge"
              aria-label="Close leaderboard"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Countdown + Scoring Rules Bar */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
            {/* Live 30-Day Countdown */}
            <div className="md:col-span-7 rounded-2xl bg-white dark:bg-[#0B101D] border border-[#EFE8DC] dark:border-white/10 p-3 sm:p-3.5 shadow-inner flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-300">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Season Ends In</span>
                </span>
                <span className="text-[#6C757D] dark:text-slate-400 font-semibold tabular-nums">
                  {countdown.elapsedPct}% of 30-day cycle
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { label: 'Days', val: countdown.days },
                  { label: 'Hours', val: countdown.hours },
                  { label: 'Mins', val: countdown.minutes },
                  { label: 'Secs', val: countdown.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl bg-[#FAF5EB] dark:bg-[#161F36] border border-[#EFE8DC] dark:border-white/8 py-1.5 px-2"
                  >
                    <div className="font-mono font-black text-base sm:text-lg text-[#2B2D42] dark:text-white tabular-nums leading-tight">
                      {String(unit.val).padStart(2, '0')}
                    </div>
                    <div className="text-[10px] text-[#6C757D] dark:text-slate-400 font-semibold">{unit.label}</div>
                  </div>
                ))}
              </div>

              <div className="w-full h-1.5 rounded-full bg-[#EFE8DC] dark:bg-[#19233D] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#F4A261] via-[#E07A5F] to-amber-400 transition-all duration-500"
                  style={{ width: `${Math.max(2, countdown.elapsedPct)}%` }}
                />
              </div>
            </div>

            {/* Quest Difficulty Points Legend */}
            <div className="md:col-span-5 rounded-2xl bg-white dark:bg-[#0B101D] border border-[#EFE8DC] dark:border-white/10 p-3 sm:p-3.5 shadow-inner flex flex-col justify-between">
              <div className="text-xs font-bold text-[#3D405B] dark:text-slate-300 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#E07A5F]" />
                <span>Points Per Completed Quest</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2">
                <div className="rounded-xl bg-rose-50 dark:bg-[#1D1623] border border-rose-200 dark:border-rose-500/30 p-2 text-center">
                  <div className="text-[11px] font-bold text-rose-700 dark:text-rose-300">Hard</div>
                  <div className="font-mono font-black text-sm text-[#2B2D42] dark:text-white tabular-nums">+70 pts</div>
                </div>
                <div className="rounded-xl bg-amber-50 dark:bg-[#1F1B16] border border-amber-200 dark:border-amber-400/30 p-2 text-center">
                  <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300">Medium</div>
                  <div className="font-mono font-black text-sm text-[#2B2D42] dark:text-white tabular-nums">+30 pts</div>
                </div>
                <div className="rounded-xl bg-emerald-50 dark:bg-[#12221D] border border-emerald-200 dark:border-emerald-400/30 p-2 text-center">
                  <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">Easy</div>
                  <div className="font-mono font-black text-sm text-[#2B2D42] dark:text-white tabular-nums">+10 pts</div>
                </div>
              </div>
              <p className="text-[11px] text-[#6C757D] dark:text-slate-400 mt-1.5">
                Ties break by higher XP, then earliest point timestamp.
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-4 flex items-center gap-1.5 p-1 rounded-2xl bg-[#EFE8DC]/75 dark:bg-[#0B101D] border border-[#E5DCCD] dark:border-white/10">
            <button
              onClick={() => {
                playClayClick();
                setActiveTab('standings');
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'standings'
                  ? 'bg-gradient-to-r from-[#F4A261] to-[#E07A5F] text-white shadow-md'
                  : 'text-[#555B6E] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white'
              }`}
            >
              <Trophy className="w-4 h-4 shrink-0" />
              <span>Standings (1–{rankedEntries.length})</span>
            </button>

            <button
              onClick={() => {
                playClayClick();
                setActiveTab('rewards');
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'rewards'
                  ? 'bg-gradient-to-r from-[#F4A261] to-[#E07A5F] text-white shadow-md'
                  : 'text-[#555B6E] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white'
              }`}
            >
              <Gift className="w-4 h-4 shrink-0" />
              <span>Prize Tiers</span>
            </button>

            <button
              onClick={() => {
                playClayClick();
                setActiveTab('history');
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'history'
                  ? 'bg-gradient-to-r from-[#F4A261] to-[#E07A5F] text-white shadow-md'
                  : 'text-[#555B6E] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white'
              }`}
            >
              <History className="w-4 h-4 shrink-0" />
              <span>Claim & History</span>
              {unclaimedArchives.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-amber-950">
                  {unclaimedArchives.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-[#F6F2EA] dark:bg-[#0D1322]">
          {/* Unclaimed Season Rewards Claim Banner */}
          {unclaimedArchives.length > 0 && (
            <div className="rounded-3xl bg-gradient-to-r from-[#FFF7DF] via-[#FEF1D6] to-[#FCEBE2] dark:from-[#2D2111] dark:via-[#221A2B] dark:to-[#172137] border border-amber-400/70 dark:border-amber-400/50 p-4 sm:p-5 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-black text-sm">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>
                      Season Complete · {unclaimedArchives[0].seasonLabel} Rewards Ready!
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#3D405B] dark:text-slate-200">
                    You finished{' '}
                    <span className="font-black text-amber-800 dark:text-amber-300">
                      Rank #{unclaimedArchives[0].finalRank}
                    </span>{' '}
                    with{' '}
                    <span className="font-mono font-bold tabular-nums">
                      {unclaimedArchives[0].finalPoints} pts
                    </span>
                    . Claim{' '}
                    <span className="font-bold text-[#2B2D42] dark:text-white">
                      +{unclaimedArchives[0].reward?.xp.toLocaleString()} EXP
                    </span>
                    ,{' '}
                    <span className="font-bold text-amber-800 dark:text-amber-300">
                      +{unclaimedArchives[0].reward?.coins.toLocaleString()} Coins
                    </span>
                    , and{' '}
                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                      {unclaimedArchives[0].reward
                        ? getTotalPowerUpCount(unclaimedArchives[0].reward.powerUps)
                        : 0}{' '}
                      Power-Up Boosts
                    </span>
                    .
                  </p>
                  {unclaimedArchives[0].reward &&
                    renderPowerUpBadges(unclaimedArchives[0].reward.powerUps)}
                </div>

                <button
                  onClick={() => handleClaim(unclaimedArchives[0])}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 text-slate-950 font-black text-xs sm:text-sm shadow-lg hover:scale-[1.02] active:scale-95 transition-transform cursor-pointer whitespace-nowrap shrink-0"
                >
                  Claim Season Rewards
                </button>
              </div>
            </div>
          )}

          {/* TAB 1: RANKINGS 1-50+ */}
          {activeTab === 'standings' && (
            <>
              {/* Top 3 Highlighted Podium Cards */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-sm sm:text-base text-[#2B2D42] dark:text-slate-200">
                    Season Podium · Top 3 Adventurers
                  </h3>
                  <span className="text-xs text-[#6C757D] dark:text-slate-400 font-medium">
                    Gold · Silver · Bronze Tiers
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 items-stretch">
                  {topThree.map((entry: RankedSeasonEntry) => {
                    const style = getPodiumStyles(entry.rank);
                    return (
                      <div
                        key={entry.id}
                        className={`rounded-3xl p-4 border transition-transform hover:-translate-y-0.5 flex flex-col justify-between gap-3 ${
                          style.cardBg
                        } ${entry.isCurrentUser ? 'ring-2 ring-[#E07A5F]' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-7 h-7 rounded-xl font-display font-black text-xs flex items-center justify-center shadow ${style.rankBadge}`}
                            >
                              #{entry.rank}
                            </span>
                            <span className={`text-xs font-bold ${style.accentText}`}>
                              {style.label}
                            </span>
                          </div>
                          {style.icon}
                        </div>

                        <div className="flex items-center gap-3">
                          <AvatarWithFrame
                            avatarId={entry.avatarId}
                            customAvatarUrl={entry.customAvatarUrl}
                            frameId={entry.equippedFrameId}
                            size="md"
                          />
                          <div className="min-w-0">
                            <div className="font-display font-black text-base text-[#2B2D42] dark:text-white truncate flex items-center gap-1.5">
                              <span className="truncate">{entry.displayName}</span>
                              {entry.isCurrentUser && (
                                <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-[#E07A5F] text-white shrink-0">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#6C757D] dark:text-slate-400 truncate">
                              {entry.handle} · {entry.city || 'Georgia'}
                            </div>
                            <div className="text-[11px] text-[#3D405B] dark:text-slate-300 font-semibold truncate mt-0.5">
                              {entry.title}
                            </div>
                          </div>
                        </div>

                        <div className="rounded-2xl bg-white/75 dark:bg-black/25 border border-[#EFE8DC] dark:border-white/8 p-2.5 space-y-1.5">
                          <div className="flex items-baseline justify-between">
                            <span className="text-[11px] text-[#6C757D] dark:text-slate-400 font-semibold">
                              Season Score
                            </span>
                            <span
                              className={`font-mono font-black text-lg tabular-nums ${style.accentText}`}
                            >
                              {entry.points.toLocaleString()} pts
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-[#555B6E] dark:text-slate-300 tabular-nums">
                            <span>Hard: {entry.breakdown.hard}</span>
                            <span>Med: {entry.breakdown.medium}</span>
                            <span>Easy: {entry.breakdown.easy}</span>
                          </div>
                          <div className="pt-1 border-t border-[#EFE8DC] dark:border-white/10 text-[11px] font-semibold">
                            {renderRewardInlineSummary(entry.rewardTier)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Filter & Search Bar for Ranks 4-50+ */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#141C31] border border-[#EFE8DC] dark:border-white/10 self-start clay-badge">
                  {[
                    { id: 'all', label: `Ranks 4–${rankedEntries.length}` },
                    { id: 'top10', label: 'Ranks 4–10' },
                    { id: 'top50', label: 'Ranks 4–50' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => {
                        playClayClick();
                        setRankFilter(f.id as RankFilter);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        rankFilter === f.id
                          ? 'bg-[#E07A5F] text-white dark:bg-[#263254] dark:text-white shadow-sm'
                          : 'text-[#6C757D] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#8C92AC] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search player, @handle, city..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#141C31] border border-[#EFE8DC] dark:border-white/10 text-xs text-[#2B2D42] dark:text-white placeholder-[#8C92AC] dark:placeholder-slate-500 focus:outline-none focus:border-[#E07A5F] dark:focus:border-[#F4A261]"
                  />
                </div>
              </div>

              {/* Ranks 4-50+ List */}
              <div className="space-y-2">
                {remainingEntries.length === 0 ? (
                  <div className="rounded-2xl bg-white dark:bg-[#141C31] border border-[#EFE8DC] dark:border-white/8 p-8 text-center text-xs text-[#6C757D] dark:text-slate-400">
                    No adventurers match "{searchQuery}".
                  </div>
                ) : (
                  remainingEntries.map((entry) => {
                    const isTop50 = entry.rank <= 50;
                    return (
                      <div
                        key={entry.id}
                        className={`rounded-2xl px-3.5 py-3 border transition-colors flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 clay-badge ${
                          entry.isCurrentUser
                            ? 'bg-gradient-to-r from-[#FFF4ED] via-[#FFFBF5] to-white dark:from-[#2A1D24] dark:via-[#1B2138] dark:to-[#151D33] border-[#E07A5F]/70 shadow-md'
                            : 'bg-white dark:bg-[#151D33] border-[#EFE8DC] dark:border-white/8 hover:border-[#E07A5F]/40 dark:hover:border-white/15'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono font-black text-xs tabular-nums shrink-0 ${
                              isTop50
                                ? 'bg-[#FAF5EB] dark:bg-[#1E2947] text-[#2B2D42] dark:text-slate-200 border border-[#EFE8DC] dark:border-white/10'
                                : 'bg-[#F3EEE5] dark:bg-[#121728] text-[#8C92AC] dark:text-slate-500 border border-[#E5DCCD] dark:border-white/5'
                            }`}
                          >
                            #{entry.rank}
                          </div>

                          <AvatarWithFrame
                            avatarId={entry.avatarId}
                            customAvatarUrl={entry.customAvatarUrl}
                            frameId={entry.equippedFrameId}
                            size="sm"
                          />

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-display font-bold text-sm text-[#2B2D42] dark:text-white truncate">
                                {entry.displayName}
                              </span>
                              {entry.isCurrentUser && (
                                <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-[#E07A5F] text-white shrink-0">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#6C757D] dark:text-slate-400 truncate">
                              {entry.handle} · {entry.title} · {entry.city || 'Georgia'}
                            </div>
                          </div>
                        </div>

                        {/* Task Breakdown + Reward Preview + Score */}
                        <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pl-12 sm:pl-0">
                          <div className="text-left sm:text-right space-y-0.5">
                            <div className="text-[11px] font-semibold text-[#555B6E] dark:text-slate-300 tabular-nums">
                              Hard {entry.breakdown.hard} · Med {entry.breakdown.medium} · Easy{' '}
                              {entry.breakdown.easy}
                            </div>
                            <div className="text-[11px]">
                              {entry.rewardTier ? (
                                <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                                  +{entry.rewardTier.xp} EXP · +{entry.rewardTier.coins} Coins ·{' '}
                                  {getTotalPowerUpCount(entry.rewardTier.powerUps)} Boosts
                                </span>
                              ) : (
                                <span className="text-[#8C92AC] dark:text-slate-500">Outside Top 50</span>
                              )}
                            </div>
                          </div>

                          <div className="text-right min-w-[74px] shrink-0">
                            <div className="font-mono font-black text-sm sm:text-base text-[#D46247] dark:text-[#F4A261] tabular-nums">
                              {entry.points.toLocaleString()} pts
                            </div>
                            <div className="text-[10px] text-[#8C92AC] dark:text-slate-400 tabular-nums">
                              {entry.xp.toLocaleString()} XP
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}

          {/* TAB 2: PRIZE TIERS */}
          {activeTab === 'rewards' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-white dark:bg-[#141C31] border border-[#EFE8DC] dark:border-white/10 p-4 clay-badge">
                <h3 className="font-display font-bold text-base text-[#2B2D42] dark:text-white">
                  End-of-Season Prize Tiers (EXP, Coins & Power-Up Boosts)
                </h3>
                <p className="text-xs text-[#6C757D] dark:text-slate-400 mt-1">
                  At the end of every 30-day season, all players ranked #1 through #50 qualify for
                  seasonal rewards automatically distributed via the Claim Season Rewards banner.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SEASON_REWARD_TIERS.map((tier) => {
                  const isRank1 = tier.tierId === 'rank_1';
                  const isRank2 = tier.tierId === 'rank_2';
                  const isRank3 = tier.tierId === 'rank_3';
                  const borderAccent = isRank1
                    ? 'border-amber-400 bg-gradient-to-br from-[#FFF9E6] to-[#FEF3C7]/70 dark:border-amber-400/60 dark:from-[#271F14] dark:to-[#141B2E]'
                    : isRank2
                    ? 'border-slate-300 bg-gradient-to-br from-[#FFFFFF] to-[#EEF2F6] dark:border-slate-300/45 dark:from-[#1E2538] dark:to-[#141B2E]'
                    : isRank3
                    ? 'border-orange-300 bg-gradient-to-br from-[#FFF5EC] to-[#FFEDD5]/70 dark:border-orange-400/45 dark:from-[#251A16] dark:to-[#141B2E]'
                    : 'border-[#EFE8DC] bg-white dark:border-white/12 dark:bg-[#151D33]';

                  const isCurrentTier = currentUserEntry?.rewardTier?.tierId === tier.tierId;

                  return (
                    <div
                      key={tier.tierId}
                      className={`rounded-3xl p-5 border space-y-4 clay-badge ${borderAccent} ${
                        isCurrentTier ? 'ring-2 ring-[#E07A5F]' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-black text-amber-700 dark:text-amber-300">
                            {tier.rankRangeLabel}
                          </div>
                          <h4 className="font-display font-black text-lg text-[#2B2D42] dark:text-white mt-0.5">
                            {tier.label}
                          </h4>
                        </div>
                        {isCurrentTier && (
                          <span className="px-2.5 py-1 rounded-xl bg-[#E07A5F] text-white text-[10px] font-black uppercase">
                            Your Current Tier
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-white/80 dark:bg-black/25 border border-[#EFE8DC] dark:border-white/10 p-3">
                          <div className="text-[11px] text-[#6C757D] dark:text-slate-400 font-semibold flex items-center gap-1">
                            <Zap className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                            <span>Season EXP</span>
                          </div>
                          <div className="font-mono font-black text-xl text-sky-700 dark:text-sky-300 tabular-nums mt-1">
                            +{tier.xp.toLocaleString()}
                          </div>
                        </div>

                        <div className="rounded-2xl bg-white/80 dark:bg-black/25 border border-[#EFE8DC] dark:border-white/10 p-3">
                          <div className="text-[11px] text-[#6C757D] dark:text-slate-400 font-semibold flex items-center gap-1">
                            <Coins className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            <span>Gold Coins</span>
                          </div>
                          <div className="font-mono font-black text-xl text-amber-700 dark:text-amber-300 tabular-nums mt-1">
                            +{tier.coins.toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-bold text-[#3D405B] dark:text-slate-300">
                          Power-Up Boosts ({getTotalPowerUpCount(tier.powerUps)} Total)
                        </div>
                        {renderPowerUpBadges(tier.powerUps)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: ARCHIVED SEASONS & REWARD CLAIMS */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-white dark:bg-[#141C31] border border-[#EFE8DC] dark:border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 clay-badge">
                <div>
                  <h3 className="font-display font-bold text-base text-[#2B2D42] dark:text-white">
                    Season Archive & Reward Claims
                  </h3>
                  <p className="text-xs text-[#6C757D] dark:text-slate-400 mt-0.5">
                    Concluded 30-day cycles are archived here automatically when each timer reaches
                    zero.
                  </p>
                </div>

                {!confirmSimulate ? (
                  <button
                    onClick={() => {
                      playClayClick();
                      setConfirmSimulate(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#FAF5EB] dark:bg-[#1E2947] hover:bg-[#F1E8D9] dark:hover:bg-[#2A385E] text-xs font-bold text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-400/30 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
                  >
                    Preview Season End & Rollover
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        playClayClick();
                        setConfirmSimulate(false);
                        onSimulateSeasonEnd();
                      }}
                      className="px-3 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-black cursor-pointer whitespace-nowrap"
                    >
                      Confirm End Cycle
                    </button>
                    <button
                      onClick={() => setConfirmSimulate(false)}
                      className="px-3 py-2 rounded-xl bg-[#EFE8DC] dark:bg-[#1E2947] text-[#3D405B] dark:text-slate-300 text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {(seasonState.archives || []).length === 0 ? (
                <div className="rounded-3xl bg-white dark:bg-[#141C31] border border-[#EFE8DC] dark:border-white/8 p-8 text-center space-y-2 clay-badge">
                  <History className="w-8 h-8 text-[#8C92AC] dark:text-slate-500 mx-auto" />
                  <div className="font-display font-bold text-sm text-[#2B2D42] dark:text-slate-200">
                    No Concluded Seasons Yet
                  </div>
                  <p className="text-xs text-[#6C757D] dark:text-slate-400 max-w-md mx-auto">
                    {seasonState.seasonLabel} is currently in progress. When the 30-day countdown
                    finishes (or if you use Preview Season End), your final rank and claimable
                    rewards will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {seasonState.archives.map((arch) => (
                    <div
                      key={arch.id}
                      className="rounded-3xl bg-white dark:bg-[#151D33] border border-[#EFE8DC] dark:border-white/10 p-4 sm:p-5 space-y-3 clay-badge"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="font-display font-black text-base text-[#2B2D42] dark:text-white">
                            {arch.seasonLabel}
                          </div>
                          <div className="text-xs text-[#6C757D] dark:text-slate-400">
                            {formatDateShort(arch.startedAt)} – {formatDateShort(arch.endedAt)} ·
                            Final Rank <span className="text-amber-700 dark:text-amber-300 font-bold">#{arch.finalRank}</span>{' '}
                            of {arch.totalParticipants} ·{' '}
                            <span className="font-mono tabular-nums text-[#2B2D42] dark:text-slate-200">
                              {arch.finalPoints} pts
                            </span>
                          </div>
                        </div>

                        {arch.reward ? (
                          arch.rewardClaimed ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold self-start">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Rewards Claimed</span>
                            </span>
                          ) : (
                            <button
                              onClick={() => handleClaim(arch)}
                              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs hover:scale-105 active:scale-95 transition-transform cursor-pointer self-start"
                            >
                              Claim Season Rewards
                            </button>
                          )
                        ) : (
                          <span className="text-xs text-[#8C92AC] dark:text-slate-500 font-semibold">
                            Outside Top 50 Prize Zone
                          </span>
                        )}
                      </div>

                      {arch.reward && (
                        <div className="pt-2 border-t border-[#EFE8DC] dark:border-white/10 space-y-2">
                          <div className="text-xs text-[#3D405B] dark:text-slate-300 font-semibold">
                            Prize Bundle: +{arch.reward.xp.toLocaleString()} EXP · +
                            {arch.reward.coins.toLocaleString()} Coins
                          </div>
                          {renderPowerUpBadges(arch.reward.powerUps)}
                        </div>
                      )}

                      <div className="pt-2 border-t border-[#EFE8DC] dark:border-white/8 flex flex-wrap items-center gap-3 text-[11px] text-[#6C757D] dark:text-slate-400">
                        <span className="font-bold text-[#3D405B] dark:text-slate-300">Podium:</span>
                        {arch.topThree.map((p) => (
                          <span key={p.rank} className="tabular-nums">
                            #{p.rank} {p.displayName} ({p.points} pts)
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Always-Visible Pinned "Your Current Rank" Bar */}
        {currentUserEntry && (
          <div className="p-3.5 sm:px-6 sm:py-4 border-t border-[#EFE8DC] dark:border-white/12 bg-gradient-to-r from-[#FFFDF9] via-[#FAF3E8] to-[#FFFDF9] dark:from-[#1A2138] dark:via-[#212540] dark:to-[#1A2138] shrink-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="px-2.5 py-1.5 rounded-xl bg-[#E07A5F] text-white font-mono font-black text-sm tabular-nums shadow shrink-0">
                  #{currentUserEntry.rank}
                </div>
                <AvatarWithFrame
                  avatarId={currentUserEntry.avatarId}
                  customAvatarUrl={currentUserEntry.customAvatarUrl}
                  frameId={currentUserEntry.equippedFrameId}
                  size="xs"
                />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-black text-[#2B2D42] dark:text-white truncate">
                    Your Standing · {currentUserEntry.displayName}
                  </div>
                  <div className="text-[11px] text-[#555B6E] dark:text-slate-300 tabular-nums truncate">
                    Hard: {currentUserEntry.breakdown.hard} (+70) · Med:{' '}
                    {currentUserEntry.breakdown.medium} (+30) · Easy:{' '}
                    {currentUserEntry.breakdown.easy} (+10)
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                <div className="text-left sm:text-right">
                  <div className="text-[10px] font-bold text-[#6C757D] dark:text-slate-400">
                    {currentUserEntry.rewardTier
                      ? `Projected: ${currentUserEntry.rewardTier.rankRangeLabel}`
                      : 'Complete 1 quest to enter Top 50'}
                  </div>
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {renderRewardInlineSummary(currentUserEntry.rewardTier)}
                  </div>
                </div>

                <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#0B101D] border border-[#E07A5F]/40 dark:border-[#F4A261]/40 text-right">
                  <div className="font-mono font-black text-sm sm:text-base text-[#D46247] dark:text-[#F4A261] tabular-nums">
                    {currentUserEntry.points.toLocaleString()} pts
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
