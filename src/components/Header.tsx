import React, { useState, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Sparkles,
  Trophy,
  BookOpen,
  Compass,
  ShoppingBag,
  Coins,
  User,
  Package,
  Clock,
  Flame,
  CheckCircle2,
  LogIn,
  LogOut,
  ShieldCheck,
  Cloud,
  Crown,
  Sun,
  Moon
} from 'lucide-react';
import { PlayerStats, Quest, AuthUser } from '../types';
import { AppTheme } from '../services/theme';
import { cleanExpiredBuffs } from '../data/powerUpsData';
import { playClayClick } from '../utils/audio';
import { AvatarWithFrame } from './AvatarWithFrame';
import { maskEmail } from '../services/cryptoSecurity';

interface HeaderProps {
  stats: PlayerStats;
  activeQuest?: Quest | null;
  soundEnabled: boolean;
  currentUser?: AuthUser | null;
  onToggleSound: () => void;
  onOpenScrapbook: () => void;
  onOpenHowItWorks: () => void;
  onOpenTrophyCabinet: () => void;
  onOpenProfile: (initialTab?: 'profile' | 'inventory' | 'shop' | 'frames' | 'avatar') => void;
  onOpenShop: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onAdminTrigger?: () => void;
  onOpenLeaderboard?: () => void;
  seasonRank?: number;
  hasUnclaimedSeasonReward?: boolean;
  theme?: AppTheme;
  onToggleTheme?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  stats,
  activeQuest,
  soundEnabled,
  currentUser,
  onToggleSound,
  onOpenScrapbook,
  onOpenHowItWorks,
  onOpenTrophyCabinet,
  onOpenProfile,
  onOpenShop,
  onOpenAuth,
  onLogout,
  onAdminTrigger,
  onOpenLeaderboard,
  seasonRank,
  hasUnclaimedSeasonReward,
  theme = 'dark',
  onToggleTheme,
}) => {
  const trophyCount = (stats.unlockedTrophyIds || []).length;
  const userCoins = stats.coins || 0;
  const totalInventoryCount = stats.inventory
    ? Object.values(stats.inventory).reduce((sum, count) => sum + (count || 0), 0)
    : 0;

  // Active Power-Up Buffs Countdown State
  const [buffNow, setBuffNow] = useState(Date.now());
  const validBuffs = cleanExpiredBuffs(stats.activeBuffs || []);

  useEffect(() => {
    if (validBuffs.length === 0) return;
    const interval = setInterval(() => {
      setBuffNow(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [validBuffs.length]);

  const formatBuffRemaining = (expiresAt: number) => {
    const diffSec = Math.max(0, Math.floor((expiresAt - buffNow) / 1000));
    const hours = Math.floor(diffSec / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;
    return `${hours.toString().padStart(2, '0')}:${mins
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Live timer for persistent active quest in header
  const [headerElapsedSec, setHeaderElapsedSec] = useState<number>(() => {
    if (!activeQuest?.acceptedAt) return 0;
    return Math.max(0, Math.floor((Date.now() - activeQuest.acceptedAt) / 1000));
  });

  useEffect(() => {
    if (!activeQuest?.acceptedAt) return;
    const tick = () => {
      const diff = Math.max(0, Math.floor((Date.now() - (activeQuest.acceptedAt || Date.now())) / 1000));
      setHeaderElapsedSec(diff);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeQuest?.acceptedAt]);

  const formatHeaderTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    const hrs = Math.floor(mins / 60);
    if (hrs > 0) {
      return `${hrs}h ${mins % 60}m ${s.toString().padStart(2, '0')}s`;
    }
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const logoClicksRef = React.useRef<{ count: number; timer: any }>({
    count: 0,
    timer: null,
  });

  const handleLogoClick = () => {
    if (!onAdminTrigger) return;
    logoClicksRef.current.count += 1;
    if (logoClicksRef.current.timer) {
      clearTimeout(logoClicksRef.current.timer);
    }
    if (logoClicksRef.current.count >= 5) {
      logoClicksRef.current.count = 0;
      playClayClick();
      onAdminTrigger();
    } else {
      logoClicksRef.current.timer = setTimeout(() => {
        logoClicksRef.current.count = 0;
      }, 2500);
    }
  };

  return (
    <header className="w-full max-w-4xl mx-auto pt-6 pb-4 px-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        {/* Brand Logo & Name (5 rapid clicks triggers hidden Admin Panel) */}
        <div
          onClick={handleLogoClick}
          className="flex items-center gap-3 select-none cursor-pointer group active:scale-95 transition-transform"
          title="SideQuest Georgia"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F4A261] to-[#E07A5F] flex items-center justify-center text-white clay-badge shadow-md shadow-[#E07A5F]/20 animate-clay-float group-hover:scale-105 transition-transform">
            <Compass className="w-7 h-7 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-2xl sm:text-3xl text-[#2B2D42] dark:text-white tracking-tight group-hover:text-[#E07A5F] transition-colors">
                SideQuest
              </span>
              <span className="bg-[#E07A5F]/15 dark:bg-[#E07A5F]/20 text-[#D46247] dark:text-[#F4A261] font-bold text-xs px-2.5 py-0.5 rounded-full border border-[#E07A5F]/25 dark:border-[#E07A5F]/40 uppercase tracking-wider">
                Georgia 🇬🇪
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#6C757D] dark:text-slate-400 font-medium hidden sm:block">
              Anti-search-engine for spontaneous Georgian adventures
            </p>
          </div>
        </div>

        {/* Right utility buttons: Active Power-Ups, Coins, Avatar/Profile, Trophies, Passport, Sound */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          {/* Top-Right Active Power-Up Countdown Widget */}
          {validBuffs.map((buff) => {
            const remaining = formatBuffRemaining(buff.expiresAt);
            const isExpander = buff.powerUpType === 'time_expander';
            const isUltimate = buff.powerUpType === 'ultimate_booster';
            const isXp = buff.powerUpType === 'xp_booster';
            const isCoin = buff.powerUpType === 'coin_booster';

            const colorClasses = isUltimate
              ? 'bg-gradient-to-r from-purple-950 via-pink-950 to-amber-950 border-amber-400 text-amber-200 shadow-purple-500/25 ring-1 ring-amber-400/40'
              : isXp
              ? 'bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 border-blue-400 text-blue-200 shadow-blue-500/25 ring-1 ring-blue-400/40'
              : isCoin
              ? 'bg-gradient-to-r from-slate-950 via-amber-950 to-slate-950 border-amber-400 text-amber-200 shadow-amber-500/25 ring-1 ring-amber-400/40'
              : 'bg-gradient-to-r from-slate-950 via-orange-950 to-slate-950 border-orange-400 text-orange-200 shadow-orange-500/25 ring-1 ring-orange-400/40';

            const buffLabel = isUltimate
              ? '2x XP & Coins'
              : isXp
              ? '2x XP'
              : isCoin
              ? '2x Coins'
              : '+45m Time';

            return (
              <button
                key={buff.id || buff.powerUpType}
                onClick={() => {
                  playClayClick();
                  onOpenProfile('inventory');
                }}
                className={`cursor-pointer px-3 py-1.5 rounded-2xl flex items-center gap-2 border shadow-md hover:scale-105 active:scale-95 transition-all animate-subtle-pulse select-none ${colorClasses}`}
                title={`${buff.name} is ACTIVE! Remaining: ${remaining}. Click to open Power-Up Backpack.`}
              >
                {/* Animated pulsating emoji */}
                <span className="text-base select-none animate-pulse shrink-0">{buff.emoji}</span>

                {/* Multiplier tag & live countdown */}
                <div className="flex flex-col text-left leading-tight">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-white">
                      {buffLabel}
                    </span>
                    <span className="relative flex h-1.5 w-1.5 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                    </span>
                  </div>
                  <span className="font-mono font-black text-xs text-white/95 tracking-wider animate-timer-pulse">
                    {remaining}
                  </span>
                </div>
              </button>
            );
          })}

          {/* Dedicated In-Game Game Store Button */}
          <button
            onClick={() => {
              playClayClick();
              onOpenShop();
            }}
            className="clay-btn-warm px-3 sm:px-3.5 py-1.5 rounded-2xl flex items-center gap-1.5 text-xs sm:text-sm font-black text-amber-950 bg-gradient-to-r from-amber-200 via-amber-300 to-amber-200 border-2 border-amber-400 shadow-md hover:scale-105 active:scale-95 transition-transform cursor-pointer"
            title="Open Grand Bazaar & Game Store"
          >
            <ShoppingBag className="w-4 h-4 text-amber-900" />
            <span>Shop</span>
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping hidden sm:inline" />
          </button>

          {/* Interactive Coin Wallet -> Opens Game Shop */}
          <button
            onClick={() => {
              playClayClick();
              onOpenShop();
            }}
            className="clay-btn-secondary px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-xs sm:text-sm font-black text-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-400/35 shadow-xs hover:scale-105 active:scale-95 transition-transform cursor-pointer"
            title="Open Coin Treasury & Shop"
          >
            <span className="text-sm">🪙</span>
            <span>{userCoins}</span>
            <span className="text-[10px] uppercase font-bold text-amber-800 dark:text-amber-300 hidden xs:inline">Coins</span>
          </button>

          {/* User Profile & Auth Button */}
          {currentUser ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  playClayClick();
                  onOpenProfile('profile');
                }}
                className="clay-btn-secondary p-1 pr-2.5 rounded-2xl flex items-center gap-2 text-xs sm:text-sm font-bold text-[#3D405B] dark:text-slate-100 border border-emerald-400/50 hover:scale-105 active:scale-95 transition-transform"
                title={`Logged in as ${currentUser.username} (${currentUser.maskedEmail || maskEmail(currentUser.email)}). Click to view Profile.`}
              >
                <div className="relative">
                  <AvatarWithFrame
                    avatarId={stats.avatarId}
                    customAvatarUrl={stats.customAvatarUrl}
                    frameId={stats.equippedFrameId}
                    size="xs"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-[#161E32]" title="Connected & Synced" />
                </div>
                <div className="flex flex-col text-left leading-tight">
                  <span className="max-w-[70px] sm:max-w-[95px] truncate font-bold text-xs text-[#2B2D42] dark:text-white">
                    {stats.displayName || currentUser.username}
                  </span>
                  <span className="text-[9px] text-emerald-700 dark:text-emerald-300 font-bold hidden xs:inline flex items-center gap-0.5">
                    <Cloud className="w-2.5 h-2.5 inline" />
                    <span>Cloud Sync</span>
                  </span>
                </div>
              </button>

              <button
                onClick={() => {
                  playClayClick();
                  onLogout();
                }}
                className="clay-btn-secondary p-2 rounded-2xl flex items-center justify-center text-[#6C757D] dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-gray-200 dark:border-white/10 transition-colors cursor-pointer"
                title={`Log Out (${currentUser.maskedEmail || maskEmail(currentUser.email)})`}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  playClayClick();
                  onOpenAuth();
                }}
                className="clay-btn-secondary p-1 pr-2 rounded-2xl flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#3D405B] border border-[#E07A5F]/40 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                title="Guest Mode - Click to Log In or Sign Up (/login)"
              >
                <AvatarWithFrame
                  avatarId={stats.avatarId}
                  customAvatarUrl={stats.customAvatarUrl}
                  frameId={stats.equippedFrameId}
                  size="xs"
                />
                <span className="text-[11px] text-[#6C757D] hidden xs:inline font-bold">
                  Guest
                </span>
              </button>

              <button
                onClick={() => {
                  playClayClick();
                  onOpenAuth();
                }}
                className="clay-btn-warm px-2.5 sm:px-3 py-1.5 rounded-2xl flex items-center gap-1 text-xs font-black text-amber-950 bg-gradient-to-r from-amber-200 via-amber-300 to-amber-200 border border-amber-400 shadow-xs hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                title="Log In or Create Adventurer Account (/login)"
              >
                <LogIn className="w-3.5 h-3.5 text-amber-900" />
                <span>Log In</span>
              </button>
            </div>
          )}

          {/* Power-Up Backpack / Inventory Button */}
          <button
            onClick={() => {
              playClayClick();
              onOpenProfile('inventory');
            }}
            className="clay-btn-secondary px-2.5 sm:px-3 py-2 rounded-2xl flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#3D405B] dark:text-slate-100 border border-emerald-400/40 hover:scale-105 active:scale-95 transition-transform"
            title="Open Power-Up Inventory & Stash"
          >
            <Package className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden md:inline">Backpack</span>
            {totalInventoryCount > 0 && (
              <span className="bg-emerald-600 text-white text-[11px] font-black px-1.5 py-0.2 rounded-full">
                {totalInventoryCount}
              </span>
            )}
          </button>

          {/* 30-Day Season Leaderboard Button */}
          {onOpenLeaderboard && (
            <button
              onClick={() => {
                playClayClick();
                onOpenLeaderboard();
              }}
              className="clay-btn-secondary px-2.5 sm:px-3 py-2 rounded-2xl flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#2B2D42] dark:text-slate-100 border border-amber-400/50 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
              title="Open 30-Day Season Leaderboard & Rewards"
            >
              <Crown className="w-4 h-4 text-amber-500 dark:text-amber-400" />
              <span className="hidden md:inline">Season</span>
              <span className="bg-slate-900 dark:bg-amber-400/20 text-amber-300 text-[11px] font-black px-1.5 py-0.5 rounded-full tabular-nums">
                {seasonRank ? `#${seasonRank}` : 'Top 50'}
              </span>
              {hasUnclaimedSeasonReward && (
                <span className="bg-amber-400 text-amber-950 text-[10px] font-black px-1.5 py-0.5 rounded-full">
                  Claim
                </span>
              )}
            </button>
          )}

          {/* Trophy Cabinet Button */}
          <button
            onClick={() => {
              playClayClick();
              onOpenTrophyCabinet();
            }}
            className="clay-btn-secondary px-2.5 sm:px-3 py-2 rounded-2xl flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#3D405B] dark:text-slate-100 border border-[#F4A261]/40"
            title="Open Grand Trophy Cabinet"
          >
            <Trophy className="w-4 h-4 text-[#F4A261]" />
            <span className="hidden md:inline">Trophies</span>
            <span className="bg-[#E07A5F] text-white text-[11px] font-black px-1.5 py-0.5 rounded-full">
              {trophyCount}
            </span>
          </button>

          {/* Scrapbook / Achievements */}
          <button
            onClick={() => {
              playClayClick();
              onOpenScrapbook();
            }}
            className="clay-btn-secondary px-2.5 sm:px-3 py-2 rounded-2xl flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#3D405B] dark:text-slate-100"
            title="View Completed Quests & Passport"
          >
            <span className="hidden md:inline">Passport</span>
            <span className="bg-[#81B29A] text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full">
              {stats.questsCompleted}
            </span>
          </button>

          {/* Guide / How to play */}
          <button
            onClick={() => {
              playClayClick();
              onOpenHowItWorks();
            }}
            className="clay-btn-secondary p-2.5 rounded-2xl text-[#3D405B] dark:text-slate-100"
            title="How to play"
          >
            <BookOpen className="w-4 h-4 text-[#81B29A]" />
          </button>

          {/* Dark / Light Mode Theme Switcher */}
          {onToggleTheme && (
            <button
              type="button"
              onClick={() => {
                playClayClick();
                onToggleTheme();
              }}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-pressed={theme === 'dark'}
              title={theme === 'dark' ? 'Dark Mode active · Click for Light Mode' : 'Light Mode active · Click for Dark Mode'}
              className="clay-btn-secondary px-2.5 py-2 rounded-2xl flex items-center gap-1.5 text-xs font-bold text-[#3D405B] dark:text-slate-100 border border-[#E07A5F]/25 dark:border-amber-400/30 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Moon className="w-4 h-4 text-amber-300" />
                  <span className="hidden lg:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span className="hidden lg:inline">Light</span>
                </>
              )}
            </button>
          )}

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            className="clay-btn-secondary p-2.5 rounded-2xl text-[#3D405B] dark:text-slate-100"
            title={soundEnabled ? 'Mute sound effects' : 'Enable tactile sounds'}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#E07A5F]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#A0A4B8]" />
            )}
          </button>
        </div>
      </div>

      {/* RPG Rank Strip - Clickable to open Profile & Trophy Cabinet */}
      <div
        onClick={() => {
          playClayClick();
          onOpenProfile('profile');
        }}
        className="mt-4 clay-card p-3 px-4 flex items-center justify-between gap-3 text-xs sm:text-sm cursor-pointer hover:brightness-[1.02] transition-all"
        title="Click to view Profile, Achievements & Milestone Titles"
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          <AvatarWithFrame
            avatarId={stats.avatarId}
            customAvatarUrl={stats.customAvatarUrl}
            frameId={stats.equippedFrameId}
            size="xs"
          />
          <div className="flex items-center gap-1.5 truncate">
            <span className="font-display font-black text-[#2B2D42] dark:text-white truncate">
              {stats.displayName || 'Ilia Wanderer'}
            </span>
            <span className="text-[#A0A4B8] dark:text-slate-500 hidden sm:inline">•</span>
            <span className="font-bold text-[#E07A5F] dark:text-[#F4A261] truncate">{stats.title}</span>
          </div>
          <span className="text-[10px] text-[#81B29A] dark:text-emerald-300 font-extrabold uppercase bg-[#81B29A]/15 dark:bg-emerald-500/15 px-2 py-0.5 rounded-full hidden md:inline">
            Tap for Profile & Frame Shop 🎨
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 px-2 py-0.5 rounded-lg border border-amber-200/60 dark:border-amber-400/25">
            <span>🪙</span>
            <span>{userCoins}</span>
          </div>
          <div className="flex items-center gap-1.5 font-bold text-[#E07A5F] dark:text-[#F4A261]">
            <span>{stats.xp}</span>
            <span className="text-[10px] text-[#A0A4B8] dark:text-slate-400">XP</span>
          </div>
          <div className="w-16 sm:w-24 bg-[#EFE8DC] dark:bg-[#0D1324] h-2.5 rounded-full overflow-hidden p-0.5 clay-badge hidden xs:block">
            <div
              className="bg-gradient-to-r from-[#F4A261] to-[#E07A5F] h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (stats.xp % 250) / 2.5)}%` }}
            />
          </div>
          <span className="text-[11px] font-bold text-[#3D405B] dark:text-slate-200">Lvl {stats.level}</span>
        </div>
      </div>

      {/* Persistent Active Quest Header & Timer Widget with Subtle Pulse Animation */}
      {activeQuest && (
        <div
          onClick={() => {
            playClayClick();
            const el = document.getElementById('ongoing-tasks');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className="mt-3 clay-card p-3 sm:p-3.5 bg-gradient-to-r from-[#FFFDF9] via-[#FFF4ED] to-[#FFFDF9] dark:from-[#1B2237] dark:via-[#232238] dark:to-[#1B2237] border-2 border-[#E07A5F]/40 shadow-lg cursor-pointer hover:border-[#E07A5F] hover:shadow-xl transition-all animate-subtle-pulse flex items-center justify-between gap-3 flex-wrap"
          title="Active Quest in Progress - Click to jump down to live tasks"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Live pulsating radar ring */}
            <div className="relative flex h-3 w-3 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E07A5F] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#E07A5F]"></span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase text-[#D46247] tracking-wider bg-[#E07A5F]/15 px-2.5 py-0.5 rounded-full border border-[#E07A5F]/20 animate-quest-pulse">
                  Active Mission
                </span>
                <span className="font-display font-black text-xs sm:text-sm text-[#2B2D42] dark:text-white truncate">
                  {activeQuest.title}
                </span>
              </div>
              <p className="text-[11px] text-[#6C757D] dark:text-slate-400 font-medium truncate mt-0.5">
                📍 {activeQuest.district} ({activeQuest.districtGe}) • {activeQuest.steps.filter((s) => s.completed).length}/{activeQuest.steps.length} completed
              </p>
            </div>
          </div>

          {/* Persistent Live Timer Widget */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 ml-auto">
            <div className="flex items-center gap-2 bg-white/95 dark:bg-[#111728] px-3 py-1.5 rounded-2xl border border-[#E07A5F]/30 shadow-xs animate-subtle-pulse">
              <Clock className="w-4 h-4 text-[#E07A5F] animate-spin-slow shrink-0" />
              <div className="text-right">
                <div className="text-[9px] font-black uppercase text-[#8C92AC] dark:text-slate-400 tracking-wider leading-none">
                  Mission Timer
                </div>
                <div className="font-mono font-black text-xs sm:text-sm text-[#2B2D42] dark:text-white leading-tight animate-timer-pulse">
                  {formatHeaderTime(headerElapsedSec)}
                </div>
              </div>
            </div>

            {/* Quick Completion Badge */}
            <div className="bg-[#81B29A]/15 dark:bg-emerald-500/20 text-[#406855] dark:text-emerald-300 text-xs font-black px-2.5 py-1.5 rounded-xl border border-[#81B29A]/30 hidden xs:flex items-center gap-1">
              <span>{Math.round((activeQuest.steps.filter((s) => s.completed).length / Math.max(1, activeQuest.steps.length)) * 100)}%</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
