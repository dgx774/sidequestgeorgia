/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Quest,
  QuestStep,
  PlayerStats,
  RegionFilter,
  SquadMood,
  GeorgiaCity,
  DuelConfig,
  AuthUser,
  CookieConsentPreferences,
  SeasonState,
  QuestTier,
  SubscriptionTier
} from './types';
import { generateQuest } from './data/questsData';
import { evaluateTrophyUnlocks } from './data/trophiesData';
import { calculateQuestCoins } from './data/shopData';
import { Header } from './components/Header';
import { CitySelector } from './components/CitySelector';
import { CooldownBanner } from './components/CooldownBanner';
import { FiltersBar } from './components/FiltersBar';
import { HeroQuestButton } from './components/HeroQuestButton';
import { QuestAcceptanceCard } from './components/QuestAcceptanceCard';
import { OngoingTasksView } from './components/OngoingTasksView';
import { CelebrationModal } from './components/CelebrationModal';
import { TrophyCabinetModal } from './components/TrophyCabinetModal';
import { ScrapbookModal } from './components/ScrapbookModal';
import { CustomStepModal } from './components/CustomStepModal';
import { HowItWorksModal } from './components/HowItWorksModal';
import { DuelModal } from './components/DuelModal';
import { ProfileModal } from './components/ProfileModal';
import { ShopModal } from './components/ShopModal';
import { ActiveBuffsBar } from './components/ActiveBuffsBar';
import { MilestoneRewardModal } from './components/MilestoneRewardModal';
import { ClaymorphicStartupSplash, isIntroAlreadyPlayed } from './components/ClaymorphicStartupSplash';
import { AdminPanelModal } from './components/AdminPanelModal';
import { AuthModal } from './components/AuthModal';
import { AuthGatewayView } from './components/AuthGatewayView';
import { DatabaseInspectorModal } from './components/DatabaseInspectorModal';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { CookiePolicyModal } from './components/CookiePolicyModal';
import { SeasonLeaderboardModal } from './components/SeasonLeaderboardModal';
import { UpgradeMembershipModal } from './components/UpgradeMembershipModal';
import {
  canAccessQuestTier,
  getPlanInfo,
  loadSubscriptionTier,
  QUEST_TIER_META,
  saveSubscriptionTier
} from './services/subscription';
import {
  loadSeasonState,
  ensureCurrentSeasonActive,
  recordQuestSeasonPoints,
  claimSeasonArchiveReward,
  concludeSeasonNowForPreview,
  saveSeasonState,
  buildRankedLeaderboard
} from './services/seasonLeaderboard';
import {
  getCurrentAuthUser,
  subscribeToAuthChanges,
  signOutUser,
  fetchUserProgress,
  syncUserProgress,
  syncCookieConsentToSupabase
} from './services/supabaseClient';
import {
  getSavedCookieConsent,
  getVerifiedCookieConsent,
  saveCookieConsent,
  clearCookieConsent
} from './services/cookieConsent';
import {
  cleanExpiredBuffs,
  getActiveBuffEffects,
  checkLevelMilestoneReward,
  PowerUpItem
} from './data/powerUpsData';
import {
  getInitialTheme,
  applyThemeToDocument,
  saveThemePreference,
  AppTheme
} from './services/theme';
import {
  setSoundEnabled,
  isSoundEnabled,
  playClayClick,
  playQuestAccepted,
  playTrophyUnlock,
  playVictoryFanfare,
  playDiceShake
} from './utils/audio';
import { Sparkles, Compass, Heart, Share2, Check, ArrowRight, Swords, ShieldCheck, Database, Cookie, Crown, Sun, Moon } from 'lucide-react';

const STATS_STORAGE_KEY = 'sidequest_georgia_stats';
const ACTIVE_QUEST_STORAGE_KEY = 'sidequest_georgia_active_quest';
const PROPOSED_QUEST_STORAGE_KEY = 'sidequest_georgia_proposed_quest';
const HISTORY_STORAGE_KEY = 'sidequest_georgia_history';
const CITY_STORAGE_KEY = 'sidequest_georgia_city';

const DEFAULT_STATS: PlayerStats = {
  level: 1,
  xp: 75,
  coins: 200, // Starting adventurer purse
  displayName: 'Ilia Wanderer',
  avatarId: 'scout',
  equippedFrameId: 'frame_terracotta',
  unlockedFrameIds: ['frame_terracotta'],
  title: 'Novice Tbilisi Wanderer',
  unlockedTitles: ['Novice Tbilisi Wanderer'],
  inventory: {
    time_expander: 2,
    xp_booster: 1,
    coin_booster: 1,
    ultimate_booster: 0,
  },
  activeBuffs: [
    {
      id: 'starter_time_expander',
      powerUpType: 'time_expander',
      name: 'Time Expander',
      emoji: '⏳',
      activatedAt: Date.now() - 15 * 60 * 1000,
      expiresAt: Date.now() + 5 * 3600 * 1000 + 45 * 60 * 1000,
      durationHours: 6,
    },
  ],
  claimedMilestoneLevels: [],
  questsCompleted: 0,
  stepsFinished: 0,
  placesExplored: ['Sololaki'],
  unlockedTrophyIds: ['lvl_1_kvevri'],
  duelsWon: 0,
  duelsPlayed: 0,
  citiesVisited: ['Tbilisi'],
  subscriptionTier: 'free',
};

// Routing utility: Check if direct URL or hash points to /adminpanel
export const checkIsAdminRoute = (): boolean => {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();
  return (
    path.endsWith('/adminpanel') ||
    path === '/adminpanel' ||
    hash === '#adminpanel' ||
    hash === '#/adminpanel' ||
    hash.includes('adminpanel') ||
    search.includes('adminpanel')
  );
};

// Routing utility: Check if direct URL or hash points to /login
export const checkIsLoginRoute = (): boolean => {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();
  return (
    path.endsWith('/login') ||
    path === '/login' ||
    hash === '#login' ||
    hash === '#/login' ||
    hash.includes('login') ||
    search.includes('login')
  );
};

// Routing utility: Check if direct URL or hash points to /base
export const checkIsBaseRoute = (): boolean => {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();
  return (
    path.endsWith('/base') ||
    path === '/base' ||
    hash === '#base' ||
    hash === '#/base' ||
    hash.includes('base') ||
    search.includes('base')
  );
};

// Routing utility: Check if direct URL or hash points to /cookies
export const checkIsCookiesRoute = (): boolean => {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();
  return (
    path.endsWith('/cookies') ||
    path === '/cookies' ||
    hash === '#cookies' ||
    hash === '#/cookies' ||
    hash.includes('cookies') ||
    search.includes('cookies')
  );
};

export default function App() {
  // Application State
  const [city, setCity] = useState<GeorgiaCity>(() => {
    try {
      const saved = localStorage.getItem(CITY_STORAGE_KEY) as GeorgiaCity;
      return saved || 'tbilisi';
    } catch {
      return 'tbilisi';
    }
  });

  const [activeQuest, setActiveQuest] = useState<Quest | null>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_QUEST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [proposedQuest, setProposedQuest] = useState<Quest | null>(() => {
    try {
      const saved = localStorage.getItem(PROPOSED_QUEST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [stats, setStats] = useState<PlayerStats>(() => {
    try {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.unlockedTrophyIds) {
          parsed.unlockedTrophyIds = ['lvl_1_kvevri'];
        }
        if (parsed.coins === undefined) parsed.coins = 200;
        if (parsed.xp === undefined) parsed.xp = 0;
        if (parsed.level === undefined) parsed.level = 1;
        if (!parsed.displayName) parsed.displayName = 'Ilia Wanderer';
        if (!parsed.avatarId) parsed.avatarId = 'scout';
        if (!parsed.equippedFrameId) parsed.equippedFrameId = 'frame_terracotta';
        if (!parsed.unlockedFrameIds) parsed.unlockedFrameIds = ['frame_terracotta'];
        if (!parsed.unlockedTitles) parsed.unlockedTitles = ['Novice Tbilisi Wanderer'];
        if (parsed.duelsWon === undefined) parsed.duelsWon = 0;
        if (parsed.duelsPlayed === undefined) parsed.duelsPlayed = 0;
        if (!parsed.citiesVisited) parsed.citiesVisited = ['Tbilisi'];
        if (!parsed.inventory) {
          parsed.inventory = {
            time_expander: 1,
            xp_booster: 0,
            coin_booster: 0,
            ultimate_booster: 0,
          };
        }
        if (!parsed.activeBuffs || parsed.activeBuffs.length === 0) {
          parsed.activeBuffs = [
            {
              id: 'starter_time_expander',
              powerUpType: 'time_expander',
              name: 'Time Expander',
              emoji: '⏳',
              activatedAt: Date.now() - 15 * 60 * 1000,
              expiresAt: Date.now() + 5 * 3600 * 1000 + 45 * 60 * 1000,
              durationHours: 6,
            },
          ];
        }
        if (!parsed.claimedMilestoneLevels) parsed.claimedMilestoneLevels = [];
        return parsed;
      }
      return DEFAULT_STATS;
    } catch {
      return DEFAULT_STATS;
    }
  });

  const [questHistory, setQuestHistory] = useState<Quest[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [region, setRegion] = useState<RegionFilter>('tbilisi-all');
  const [mood, setMood] = useState<SquadMood>('all');
  const [questTier, setQuestTier] = useState<QuestTier>('standard');
  const [isRolling, setIsRolling] = useState(false);
  const [soundActive, setSoundActive] = useState(true);

  // Modals & Navigation
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationDetails, setCelebrationDetails] = useState<{
    quest: Quest;
    multiplier: number;
    finalXp: number;
    earnedCoins: number;
    newlyUnlockedTrophies: string[];
    isDuelWon?: boolean;
  } | null>(null);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileModalTab, setProfileModalTab] = useState<'profile' | 'inventory' | 'shop' | 'frames' | 'avatar'>('profile');
  const [showTrophyCabinet, setShowTrophyCabinet] = useState(false);
  const [showScrapbook, setShowScrapbook] = useState(false);
  const [showCustomStep, setShowCustomStep] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showDuelModal, setShowDuelModal] = useState(false);
  const [showShopModal, setShowShopModal] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradePromptTier, setUpgradePromptTier] = useState<QuestTier | null>(null);
  const [showAdminModal, setShowAdminModal] = useState<boolean>(() => checkIsAdminRoute());
  const [showAuthModal, setShowAuthModal] = useState<boolean>(() => checkIsLoginRoute());
  const [showBaseModal, setShowBaseModal] = useState<boolean>(() => checkIsBaseRoute());
  const [showCookiesModal, setShowCookiesModal] = useState<boolean>(() => checkIsCookiesRoute());
  const [cookieConsent, setCookieConsent] = useState<CookieConsentPreferences | null>(() => getSavedCookieConsent());
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [theme, setTheme] = useState<AppTheme>(() => getInitialTheme());
  const [seasonState, setSeasonState] = useState<SeasonState>(() => loadSeasonState(stats, null));
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>(
    () => stats.subscriptionTier || loadSubscriptionTier(null)
  );

  // Sync theme to document root whenever it changes
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const handleToggleTheme = () => {
    const nextTheme: AppTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    saveThemePreference(nextTheme, currentUser);
    showToast(nextTheme === 'dark' ? '🌙 Switched to Claymorphic Dark Mode' : '☀️ Switched to Claymorphic Light Mode');
  };

  // Seamless client-side route sync for /adminpanel
  const openAdminModal = () => {
    setShowAdminModal(true);
    try {
      const currentPath = window.location.pathname;
      const currentHash = window.location.hash;
      if (!currentPath.endsWith('/adminpanel') && !currentHash.includes('adminpanel')) {
        window.history.pushState({ route: 'adminpanel' }, '', '/adminpanel');
      }
    } catch {
      try {
        window.location.hash = '#adminpanel';
      } catch {}
    }
  };

  const closeAdminModal = () => {
    setShowAdminModal(false);
    try {
      const currentPath = window.location.pathname;
      const currentHash = window.location.hash;
      const currentSearch = window.location.search;
      if (currentPath.endsWith('/adminpanel') || currentHash.includes('adminpanel') || currentSearch.includes('adminpanel')) {
        let cleanPath = currentPath.replace(/\/adminpanel\/?$/, '');
        if (!cleanPath) cleanPath = '/';
        window.history.pushState(null, '', cleanPath);
      }
    } catch {
      try {
        if (window.location.hash.includes('adminpanel')) {
          window.location.hash = '';
        }
      } catch {}
    }
  };

  // Seamless client-side route sync for /login
  const openLoginModal = () => {
    setShowAuthModal(true);
    try {
      const currentPath = window.location.pathname;
      const currentHash = window.location.hash;
      if (!currentPath.endsWith('/login') && !currentHash.includes('login')) {
        window.history.pushState({ route: 'login' }, '', '/login');
      }
    } catch {
      try {
        window.location.hash = '#login';
      } catch {}
    }
  };

  const closeLoginModal = () => {
    setShowAuthModal(false);
    try {
      const currentPath = window.location.pathname;
      const currentHash = window.location.hash;
      const currentSearch = window.location.search;
      if (currentPath.endsWith('/login') || currentHash.includes('login') || currentSearch.includes('login')) {
        let cleanPath = currentPath.replace(/\/login\/?$/, '');
        if (!cleanPath) cleanPath = '/';
        window.history.pushState(null, '', cleanPath);
      }
    } catch {
      try {
        if (window.location.hash.includes('login')) {
          window.location.hash = '';
        }
      } catch {}
    }
  };

  // Seamless client-side route sync for /base (Database & State Inspector)
  const openBaseModal = () => {
    setShowBaseModal(true);
    try {
      const currentPath = window.location.pathname;
      const currentHash = window.location.hash;
      if (!currentPath.endsWith('/base') && !currentHash.includes('base')) {
        window.history.pushState({ route: 'base' }, '', '/base');
      }
    } catch {
      try {
        window.location.hash = '#base';
      } catch {}
    }
  };

  const closeBaseModal = () => {
    setShowBaseModal(false);
    try {
      const currentPath = window.location.pathname;
      const currentHash = window.location.hash;
      const currentSearch = window.location.search;
      if (currentPath.endsWith('/base') || currentHash.includes('base') || currentSearch.includes('base')) {
        let cleanPath = currentPath.replace(/\/base\/?$/, '');
        if (!cleanPath) cleanPath = '/';
        window.history.pushState(null, '', cleanPath);
      }
    } catch {
      try {
        if (window.location.hash.includes('base')) {
          window.location.hash = '';
        }
      } catch {}
    }
  };

  // Seamless client-side route sync for /cookies
  const openCookiesModal = () => {
    setShowCookiesModal(true);
    try {
      const currentPath = window.location.pathname;
      const currentHash = window.location.hash;
      if (!currentPath.endsWith('/cookies') && !currentHash.includes('cookies')) {
        window.history.pushState({ route: 'cookies' }, '', '/cookies');
      }
    } catch {
      try {
        window.location.hash = '#cookies';
      } catch {}
    }
  };

  const closeCookiesModal = () => {
    setShowCookiesModal(false);
    try {
      const currentPath = window.location.pathname;
      const currentHash = window.location.hash;
      const currentSearch = window.location.search;
      if (currentPath.endsWith('/cookies') || currentHash.includes('cookies') || currentSearch.includes('cookies')) {
        let cleanPath = currentPath.replace(/\/cookies\/?$/, '');
        if (!cleanPath) cleanPath = '/';
        window.history.pushState(null, '', cleanPath);
      }
    } catch {
      try {
        if (window.location.hash.includes('cookies')) {
          window.location.hash = '';
        }
      } catch {}
    }
  };

  // Cookie Consent Handlers (HMAC-SHA256 Signed Local + Optional Supabase User Metadata Sync)
  const applyCookieConsent = async (prefs: {
    preferences: boolean;
    analytics: boolean;
    decisionMade: 'accepted_all' | 'essential_only' | 'custom';
  }) => {
    const saved = await saveCookieConsent(prefs);
    setCookieConsent(saved);
    if (currentUser) {
      syncCookieConsentToSupabase(currentUser, saved);
    }
    const label =
      prefs.decisionMade === 'accepted_all'
        ? 'All cookies & adventure preferences saved!'
        : prefs.decisionMade === 'essential_only'
        ? 'Essential-only storage preferences saved.'
        : 'Custom cookie preferences saved!';
    showToast(`🍪 ${label}`);
  };

  const handleAcceptAllCookies = () => {
    applyCookieConsent({
      preferences: true,
      analytics: true,
      decisionMade: 'accepted_all',
    });
  };

  const handleEssentialOnlyCookies = () => {
    applyCookieConsent({
      preferences: false,
      analytics: false,
      decisionMade: 'essential_only',
    });
  };

  const handleRevokeCookieConsent = () => {
    clearCookieConsent();
    setCookieConsent(null);
    if (currentUser) {
      syncCookieConsentToSupabase(currentUser, null);
    }
    closeCookiesModal();
    showToast('🍪 Cookie consent cleared. You can choose your preferences again below.');
  };

  // Browser navigation (popstate & hashchange) sync for /adminpanel, /login, /base, and /cookies
  useEffect(() => {
    const handleLocationChange = () => {
      const isAdmin = checkIsAdminRoute();
      setShowAdminModal(isAdmin);
      const isLogin = checkIsLoginRoute();
      setShowAuthModal(isLogin);
      const isBase = checkIsBaseRoute();
      setShowBaseModal(isBase);
      const isCookies = checkIsCookiesRoute();
      setShowCookiesModal(isCookies);
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Helper to reconcile cookie consent between localStorage and Supabase user metadata
  const reconcileUserCookieConsent = async (user: AuthUser) => {
    const { consent: localConsent } = await getVerifiedCookieConsent();
    const cloudConsent = user.cookieConsent;

    if (cloudConsent && (!localConsent || new Date(cloudConsent.updatedAt) > new Date(localConsent.updatedAt))) {
      const synced = await saveCookieConsent({
        preferences: cloudConsent.preferences,
        analytics: cloudConsent.analytics,
        decisionMade: cloudConsent.decisionMade,
      });
      setCookieConsent(synced);
    } else if (localConsent && !cloudConsent) {
      syncCookieConsentToSupabase(user, localConsent);
    }
  };

  // Verify HMAC-SHA256 signature on sq_cookie_consent and listen for session tampering
  useEffect(() => {
    getVerifiedCookieConsent().then(({ consent, tampered }) => {
      if (tampered) {
        setCookieConsent(null);
        showToast('🔒 Cookie integrity check failed — consent preferences cleared.');
      } else if (consent) {
        setCookieConsent(consent);
      }
    });

    const handleSessionTampered = () => {
      setCurrentUser(null);
      showToast('🔒 Session signature invalid or tampered — please re-authenticate.');
    };

    window.addEventListener('sidequest_session_tampered', handleSessionTampered);
    return () => {
      window.removeEventListener('sidequest_session_tampered', handleSessionTampered);
    };
  }, []);

  const mergeCloudStats = (prev: PlayerStats, cloudData: Partial<PlayerStats>): PlayerStats => {
    const cleanEntries = Object.entries(cloudData).filter(
      ([, value]) => value !== undefined && value !== null
    );
    const cleaned = Object.fromEntries(cleanEntries) as Partial<PlayerStats>;
    return {
      ...prev,
      ...cleaned,
      displayName: cleaned.displayName || prev.displayName,
    };
  };

  // Supabase Auth Session listener & cloud data initialization
  useEffect(() => {
    getCurrentAuthUser()
      .then(async (user) => {
        setCurrentUser(user);
        if (user) {
          await reconcileUserCookieConsent(user);
          const cloudData = await fetchUserProgress(user);
          if (cloudData) {
            setStats((prev) => mergeCloudStats(prev, cloudData));
          }
        }
      })
      .finally(() => {
        setAuthChecked(true);
      });

    const unsubscribe = subscribeToAuthChanges(async (user) => {
      setCurrentUser(user);
      setAuthChecked(true);
      if (user) {
        await reconcileUserCookieConsent(user);
        const cloudData = await fetchUserProgress(user);
        if (cloudData) {
          setStats((prev) => mergeCloudStats(prev, cloudData));
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Debounced cloud sync when stats change (offline-first sync back to Supabase)
  const statsRef = React.useRef(stats);
  statsRef.current = stats;

  useEffect(() => {
    if (!currentUser) return;
    const timer = setTimeout(() => {
      syncUserProgress(currentUser, statsRef.current);
    }, 1500);
    return () => clearTimeout(timer);
  }, [stats, currentUser]);

  // Keep Season Leaderboard & Subscription tier synchronized with authenticated user
  useEffect(() => {
    setSeasonState(loadSeasonState(statsRef.current, currentUser));
    const savedTier = loadSubscriptionTier(currentUser);
    setSubscriptionTier(savedTier);
    setQuestTier((prev) => (canAccessQuestTier(savedTier, prev) ? prev : 'standard'));
  }, [currentUser]);

  const currentSeasonRank = useMemo(() => {
    const board = buildRankedLeaderboard(seasonState, stats, currentUser);
    return board.find((e) => e.isCurrentUser)?.rank;
  }, [seasonState, stats, currentUser]);

  const hasUnclaimedSeasonReward = useMemo(
    () => (seasonState.archives || []).some((a) => !a.rewardClaimed && Boolean(a.reward)),
    [seasonState.archives]
  );

  const handleLogout = async () => {
    playClayClick();
    await signOutUser();
    setCurrentUser(null);
    setShowProfileModal(false);
    setShowShopModal(false);
    setShowLeaderboard(false);
    setShowUpgradeModal(false);
    setShowTrophyCabinet(false);
    setShowScrapbook(false);
    setShowCustomStep(false);
    setShowDuelModal(false);
    setShowHowItWorks(false);
    setShowCelebration(false);
    showToast('👋 Logged out. Sign in to continue your expedition.');
  };

  const handleAuthSuccess = async (user: AuthUser, welcomeMsg?: string) => {
    setCurrentUser(user);
    setAuthChecked(true);
    setShowStartupSplash(false);
    closeLoginModal();
    await reconcileUserCookieConsent(user);
    const cloudData = await fetchUserProgress(user);
    if (cloudData) {
      setStats((prev) => mergeCloudStats(prev, cloudData));
    }
    showToast(welcomeMsg || `Welcome, ${user.username}!`);
  };

  // Global hotkey: Ctrl+Shift+A / Alt+Shift+A / Cmd+Shift+A to toggle Admin Panel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.altKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setShowAdminModal((prev) => {
          if (!prev) {
            openAdminModal();
            return true;
          } else {
            closeAdminModal();
            return false;
          }
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // High-End Claymorphic Startup Splash Animation (Direct /adminpanel, /login, /base, or /cookies route bypasses splash)
  const [showStartupSplash, setShowStartupSplash] = useState(() => {
    if (checkIsAdminRoute() || checkIsLoginRoute() || checkIsBaseRoute() || checkIsCookiesRoute()) return false;
    return !isIntroAlreadyPlayed();
  });

  // Level Milestone Reward Modal State
  const [unclaimedMilestone, setUnclaimedMilestone] = useState<{
    level: number;
    rewardPowerUp: PowerUpItem;
    milestoneType: 'support' | 'ultimate';
  } | null>(null);

  // Check for Level Milestone Rewards (every 5 & 10 levels)
  useEffect(() => {
    const check = checkLevelMilestoneReward(stats.level, stats.claimedMilestoneLevels || []);
    if (check.hasUnclaimed && check.rewardPowerUp && check.milestoneLevel) {
      setUnclaimedMilestone({
        level: check.milestoneLevel,
        rewardPowerUp: check.rewardPowerUp,
        milestoneType: check.milestoneType || 'support',
      });
    }
  }, [stats.level, stats.claimedMilestoneLevels]);

  const handleClaimMilestoneReward = () => {
    if (!unclaimedMilestone) return;
    const { level, rewardPowerUp } = unclaimedMilestone;

    const currentCount = stats.inventory?.[rewardPowerUp.id] || 0;
    const updatedInventory = {
      ...(stats.inventory || {
        time_expander: 1,
        xp_booster: 0,
        coin_booster: 0,
        ultimate_booster: 0,
      }),
      [rewardPowerUp.id]: currentCount + 1,
    };

    const updatedClaimed = Array.from(
      new Set([...(stats.claimedMilestoneLevels || []), level])
    );

    setStats((prev) => ({
      ...prev,
      inventory: updatedInventory,
      claimedMilestoneLevels: updatedClaimed,
    }));

    setUnclaimedMilestone(null);
    showToast(`🎁 Claimed Level ${level} Milestone: 1x ${rewardPowerUp.name}! Added to Backpack.`);
  };

  // Check if player is under strict 3-hour Give Up cooldown lockout
  const isUnderCooldown = Boolean(stats.cooldownUntil && stats.cooldownUntil > Date.now());

  // Check for incoming duel invitation links in URL query
  useEffect(() => {
    try {
      const search = window.location.search;
      if (!search) return;
      const params = new URLSearchParams(search);
      if (params.get('duel') === '1') {
        const roomId = params.get('room') || 'DUEL1';
        const duelMode = (params.get('mode') as any) === '2v2' ? '2v2' : '1v1';
        const cityParam = (params.get('city') as GeorgiaCity) || 'tbilisi';
        const seedParam = parseInt(params.get('seed') || '123456', 10);
        const rivalName = params.get('team') || 'Challenger Squad';

        setCity(cityParam);
        setRegion(`${cityParam}-all`);

        const duelConfig: DuelConfig = {
          isDuel: true,
          duelRoomId: roomId,
          duelMode,
          teamName: 'Our Squad',
          rivalTeamName: decodeURIComponent(rivalName),
          seed: seedParam,
          rivalStartedAt: Date.now(),
          rivalProgressStep: 0,
        };

        const duelQuest = generateQuest({
          city: cityParam,
          duelSeed: seedParam,
          duelConfig,
        });

        setProposedQuest(duelQuest);
        showToast(`⚔️ DUEL INVITE LOADED! Room #${roomId} against ${rivalName}`);
      }
    } catch {
      // Ignore URL parsing errors
    }
  }, []);

  // Sync state to LocalStorage
  useEffect(() => {
    try {
      if (cookieConsent && !cookieConsent.preferences) {
        localStorage.removeItem(CITY_STORAGE_KEY);
      } else {
        localStorage.setItem(CITY_STORAGE_KEY, city);
      }
    } catch {
      // Ignore quota errors
    }
  }, [city, cookieConsent]);

  useEffect(() => {
    try {
      if (activeQuest) {
        localStorage.setItem(ACTIVE_QUEST_STORAGE_KEY, JSON.stringify(activeQuest));
      } else {
        localStorage.removeItem(ACTIVE_QUEST_STORAGE_KEY);
      }
    } catch {
      // Ignore quota errors
    }
  }, [activeQuest]);

  useEffect(() => {
    try {
      if (proposedQuest) {
        localStorage.setItem(PROPOSED_QUEST_STORAGE_KEY, JSON.stringify(proposedQuest));
      } else {
        localStorage.removeItem(PROPOSED_QUEST_STORAGE_KEY);
      }
    } catch {
      // Ignore quota errors
    }
  }, [proposedQuest]);

  useEffect(() => {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Ignore quota errors
    }
  }, [stats]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(questHistory));
    } catch {
      // Ignore quota errors
    }
  }, [questHistory]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleToggleSound = () => {
    const nextState = !soundActive;
    setSoundActive(nextState);
    setSoundEnabled(nextState);
    if (nextState) {
      playClayClick();
      showToast('Sound effects turned ON 🔊');
    } else {
      showToast('Sound effects muted 🔇');
    }
  };

  const handleRequestUpgrade = (lockedTier: QuestTier) => {
    setUpgradePromptTier(lockedTier);
    setShowUpgradeModal(true);
  };

  const handleUpgradeSubscription = (targetPlan: SubscriptionTier, autoSelectTier?: QuestTier) => {
    setSubscriptionTier(targetPlan);
    saveSubscriptionTier(targetPlan, currentUser);
    setStats((prev) => ({
      ...prev,
      subscriptionTier: targetPlan,
    }));

    if (autoSelectTier && canAccessQuestTier(targetPlan, autoSelectTier)) {
      setQuestTier(autoSelectTier);
    } else if (!canAccessQuestTier(targetPlan, questTier)) {
      setQuestTier('standard');
    }

    setShowUpgradeModal(false);
    setUpgradePromptTier(null);

    const planInfo = getPlanInfo(targetPlan);
    if (targetPlan === 'explorer_pro') {
      showToast(`👑 ${planInfo.name} (${planInfo.priceDisplay}) activated! Rare Tasks & Very Niche Quests unlocked!`);
    } else if (targetPlan === 'explorer_plus') {
      showToast(`✨ ${planInfo.name} (${planInfo.priceDisplay}) activated! Rare Tasks unlocked!`);
    } else {
      showToast(`Switched to ${planInfo.name} (${planInfo.priceDisplay}) plan.`);
    }
  };

  // 1. Roll / Generate Quest -> goes to Proposed state
  const handleGenerateQuest = () => {
    if (isUnderCooldown) {
      showToast('⚠️ Cannot roll quests while Guild Penalty Lockout is active!');
      return;
    }

    const effectiveTier: QuestTier = canAccessQuestTier(subscriptionTier, questTier)
      ? questTier
      : 'standard';

    setIsRolling(true);

    setTimeout(() => {
      const newQuest = generateQuest({
        city,
        districtId: region !== `${city}-all` ? region : undefined,
        mood,
        questTier: effectiveTier,
      });
      setProposedQuest(newQuest);
      setIsRolling(false);
      showToast(
        `🎲 ${QUEST_TIER_META[effectiveTier].label} Proposed: ${newQuest.district} in ${newQuest.city.toUpperCase()}!`
      );
    }, 1100);
  };

  // 2. Accept Quest -> transitions user to "Ongoing Tasks" page with active timer
  const handleAcceptQuest = () => {
    if (!proposedQuest) return;

    const accepted: Quest = {
      ...proposedQuest,
      status: 'active',
      acceptedAt: Date.now(), // Anchored to exact Date.now()
      startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      rerollsUsed: proposedQuest.rerollsUsed || 0,
      maxRerolls: 1,
    };

    setActiveQuest(accepted);
    setProposedQuest(null);

    playQuestAccepted();
    showToast(`⚔️ Quest Accepted! Tactical timer started. Go for 2.0x Blitz!`);
  };

  // 3. Reroll Proposed Quest
  const handleRerollProposed = () => {
    handleGenerateQuest();
  };

  // 4. Reroll ACTIVE quest (Allowance of 1 reroll)
  const handleRerollActiveQuest = () => {
    if (!activeQuest) return;
    const currentRerolls = activeQuest.rerollsUsed || 0;
    const maxRerolls = activeQuest.maxRerolls || 1;

    if (currentRerolls >= maxRerolls) {
      showToast('No rerolls left on this expedition!');
      return;
    }

    playDiceShake();
    const rerolled = generateQuest({
      city: activeQuest.city || city,
      mood: activeQuest.mood,
      questTier: activeQuest.questTier || 'standard',
      duelConfig: activeQuest.duel,
    });

    const updated: Quest = {
      ...rerolled,
      status: 'active',
      acceptedAt: Date.now(), // Reset timer for fresh reroll
      rerollsUsed: currentRerolls + 1,
      maxRerolls,
    };

    setActiveQuest(updated);
    showToast('🎲 Quest rerolled (1/1 used)! "Give Up" button is now UNLOCKED.');
  };

  // 5. Give Up Active Quest -> 3-Hour Cooldown Penalty
  const handleGiveUpQuest = () => {
    if (!activeQuest) return;

    // Strict 3-hour lockout
    const penaltyUntil = Date.now() + 3 * 60 * 60 * 1000;
    setStats((prev) => ({
      ...prev,
      cooldownUntil: penaltyUntil,
      cooldownReason: 'Squad Surrendered Expedition Early',
    }));

    setActiveQuest(null);
    showToast('⚠️ Quest surrendered. Strict 3-hour lockout penalty enforced.');
  };

  const handlePardonCooldown = () => {
    setStats((prev) => ({
      ...prev,
      cooldownUntil: undefined,
      cooldownReason: undefined,
    }));
    showToast('✨ Guild Pardon granted! Lockout timer reset.');
  };

  // 6. Launch a Multiplayer Duel (1v1 or 2v2)
  const handleStartDuel = (duelConfig: DuelConfig, duelCity: GeorgiaCity) => {
    setCity(duelCity);
    setRegion(`${duelCity}-all`);

    const duelQuest = generateQuest({
      city: duelCity,
      duelSeed: duelConfig.seed,
      duelConfig,
    });

    setProposedQuest(duelQuest);
    showToast(`⚔️ DUEL CREATED: Room #${duelConfig.duelRoomId}! Review and Accept!`);
  };

  // 7. Toggle step completion in active quest
  const handleToggleStep = (stepId: string) => {
    if (!activeQuest) return;

    let newlyCompleted = false;

    const updatedSteps = activeQuest.steps.map((step) => {
      if (step.id === stepId) {
        newlyCompleted = !step.completed;
        return {
          ...step,
          completed: newlyCompleted,
          completedAt: newlyCompleted ? new Date().toISOString() : undefined,
        };
      }
      return step;
    });

    const updatedQuest = {
      ...activeQuest,
      steps: updatedSteps,
    };

    setActiveQuest(updatedQuest);

    // Instant milestone check
    setStats((prev) => ({
      ...prev,
      stepsFinished: Math.max(0, prev.stepsFinished + (newlyCompleted ? 1 : -1)),
    }));
  };

  // 8. Attach photo proof
  const handleAttachPhoto = (stepId: string, photoUrl: string | undefined) => {
    if (!activeQuest) return;

    const updatedSteps = activeQuest.steps.map((step) => {
      if (step.id === stepId) {
        return {
          ...step,
          photoUrl,
        };
      }
      return step;
    });

    const updatedQuest = {
      ...activeQuest,
      steps: updatedSteps,
    };

    setActiveQuest(updatedQuest);

    if (photoUrl) {
      showToast('📸 Photo proof logged in your quest album!');

      // Check if photo unlocks any rare achievements immediately
      const trophyEval = evaluateTrophyUnlocks(stats, questHistory, updatedQuest);
      if (trophyEval.newlyUnlocked.length > 0) {
        playTrophyUnlock();
        setStats((prev) => ({
          ...prev,
          unlockedTrophyIds: trophyEval.updatedTrophyIds,
        }));
        showToast(`🏆 Trophy Unlocked: ${trophyEval.newlyUnlocked[0].title}!`);
      }
    }
  };

  // 9. Complete and Seal Quest with Speed Multiplier & Coins Payout
  const handleCompleteQuest = (
    earnedMultiplier: number,
    finalXp: number,
    duelWon?: boolean,
    earnedCoins?: number
  ) => {
    if (!activeQuest) return;

    const elapsedSeconds = activeQuest.acceptedAt
      ? Math.max(0, Math.floor((Date.now() - activeQuest.acceptedAt) / 1000))
      : 1800;
    const elapsedMinutes = Math.round(elapsedSeconds / 60);

    const tierCoinBonus =
      activeQuest.questTier === 'very_niche' ? 1.55 : activeQuest.questTier === 'rare' ? 1.25 : 1.0;
    const calculatedCoins =
      earnedCoins ??
      Math.round(calculateQuestCoins(activeQuest.difficulty, earnedMultiplier, duelWon) * tierCoinBonus);

    const completedQuest: Quest = {
      ...activeQuest,
      status: 'completed',
      completedAt: new Date().toISOString(),
      earnedMultiplier,
      earnedXp: finalXp,
      earnedCoins: calculatedCoins,
    };

    // Update stats with XP, Level, Duels, Cities & Coins
    const newTotalXp = stats.xp + finalXp;
    const newLevel = Math.floor(newTotalXp / 250) + 1;
    const newCoins = (stats.coins || 0) + calculatedCoins;

    let newTitle = stats.title;
    if (newLevel >= 7) newTitle = 'Grandmaster Wanderer of Georgia';
    else if (newLevel >= 6) newTitle = 'Supreme Tamada of the Realm';
    else if (newLevel >= 5) newTitle = 'Lord of the Old City Alleys';
    else if (newLevel >= 4) newTitle = 'Master Khinkali Navigator';
    else if (newLevel >= 3) newTitle = 'Dry Bridge Antique Raider';
    else if (newLevel >= 2) newTitle = 'Courtyard Balcony Scout';

    const newUnlockedTitles = Array.from(
      new Set([...(stats.unlockedTitles || [stats.title]), newTitle])
    );

    const cityName = activeQuest.city.charAt(0).toUpperCase() + activeQuest.city.slice(1);
    const updatedCities = Array.from(new Set([...(stats.citiesVisited || []), cityName]));

    const updatedStats: PlayerStats = {
      ...stats,
      xp: newTotalXp,
      level: newLevel,
      coins: newCoins,
      title: newTitle,
      unlockedTitles: newUnlockedTitles,
      questsCompleted: stats.questsCompleted + 1,
      duelsPlayed: activeQuest.duel ? (stats.duelsPlayed || 0) + 1 : stats.duelsPlayed || 0,
      duelsWon: activeQuest.duel && duelWon ? (stats.duelsWon || 0) + 1 : stats.duelsWon || 0,
      citiesVisited: updatedCities,
      fastestCompletionMinutes: stats.fastestCompletionMinutes
        ? Math.min(stats.fastestCompletionMinutes, elapsedMinutes)
        : elapsedMinutes,
    };

    // Evaluate trophy unlocks including speed bonuses & level milestones
    const trophyEval = evaluateTrophyUnlocks(
      updatedStats,
      questHistory,
      completedQuest,
      elapsedMinutes
    );

    if (trophyEval.newlyUnlocked.length > 0) {
      playTrophyUnlock();
      updatedStats.unlockedTrophyIds = trophyEval.updatedTrophyIds;
    }

    setStats(updatedStats);
    setQuestHistory((prev) => [completedQuest, ...prev]);
    setActiveQuest(null);

    // Award 30-Day Season Leaderboard Points (+70 Hard, +30 Medium, +10 Easy)
    const seasonResult = recordQuestSeasonPoints(
      seasonState,
      completedQuest,
      updatedStats,
      currentUser
    );
    setSeasonState(seasonResult.updatedState);

    // Set celebration details with earned coins
    setCelebrationDetails({
      quest: completedQuest,
      multiplier: earnedMultiplier,
      finalXp,
      earnedCoins: calculatedCoins,
      newlyUnlockedTrophies: trophyEval.newlyUnlocked.map((t) => t.title),
      isDuelWon: duelWon,
    });

    setShowCelebration(true);
    showToast(
      `🏆 +${seasonResult.pointsEarned} Season Pts (${completedQuest.difficulty}) · Leaderboard Rank #${seasonResult.newRank}`
    );
  };

  const handleSeasonTickCheck = useCallback(() => {
    setSeasonState((prev) => {
      const { state: checked, rolledOver } = ensureCurrentSeasonActive(
        prev,
        statsRef.current,
        currentUser
      );
      if (rolledOver) {
        saveSeasonState(checked, currentUser);
      }
      return rolledOver ? checked : prev;
    });
  }, [currentUser]);

  const handleClaimSeasonReward = (archiveId: string) => {
    const { updatedState, claimedReward } = claimSeasonArchiveReward(
      seasonState,
      archiveId,
      currentUser
    );
    if (!claimedReward) return;

    setSeasonState(updatedState);

    setStats((prev) => {
      const newXp = (prev.xp || 0) + claimedReward.xp;
      const newLevel = Math.floor(newXp / 250) + 1;

      let newTitle = prev.title;
      if (newLevel >= 7) newTitle = 'Grandmaster Wanderer of Georgia';
      else if (newLevel >= 6) newTitle = 'Supreme Tamada of the Realm';
      else if (newLevel >= 5) newTitle = 'Lord of the Old City Alleys';
      else if (newLevel >= 4) newTitle = 'Master Khinkali Navigator';
      else if (newLevel >= 3) newTitle = 'Dry Bridge Antique Raider';
      else if (newLevel >= 2) newTitle = 'Courtyard Balcony Scout';

      const newUnlockedTitles = Array.from(
        new Set([...(prev.unlockedTitles || [prev.title]), newTitle])
      );

      const baseInv = prev.inventory || {
        time_expander: 0,
        xp_booster: 0,
        coin_booster: 0,
        ultimate_booster: 0,
      };
      const updatedInventory = {
        time_expander: (baseInv.time_expander || 0) + (claimedReward.powerUps.time_expander || 0),
        xp_booster: (baseInv.xp_booster || 0) + (claimedReward.powerUps.xp_booster || 0),
        coin_booster: (baseInv.coin_booster || 0) + (claimedReward.powerUps.coin_booster || 0),
        ultimate_booster:
          (baseInv.ultimate_booster || 0) + (claimedReward.powerUps.ultimate_booster || 0),
      };

      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        coins: (prev.coins || 0) + claimedReward.coins,
        title: newTitle,
        unlockedTitles: newUnlockedTitles,
        inventory: updatedInventory,
      };
    });

    playVictoryFanfare();
    showToast(
      `🎁 Claimed ${claimedReward.label}: +${claimedReward.xp} EXP, +${claimedReward.coins} Coins & Power-Up Boosts!`
    );
  };

  const handleSimulateSeasonEnd = () => {
    const rolled = concludeSeasonNowForPreview(seasonState, stats, currentUser);
    setSeasonState(rolled);
    showToast(
      `🏁 Season archived! ${rolled.seasonLabel} started — claim your end-of-season rewards above.`
    );
  };

  const handleUpdateStats = (newPartial: Partial<PlayerStats>) => {
    setStats((prev) => ({
      ...prev,
      ...newPartial,
    }));
  };

  const handleForceCompleteActiveQuest = () => {
    if (!activeQuest) {
      showToast('⚠️ No active quest to complete!');
      return;
    }
    // Complete with 1.25x speed multiplier and earned coins
    handleCompleteQuest(1.25, activeQuest.totalXp, false, activeQuest.coinReward || 150);
  };

  // 10. Add custom dare
  const handleAddCustomStep = (newStep: QuestStep) => {
    if (!activeQuest) return;

    setActiveQuest({
      ...activeQuest,
      steps: [...activeQuest.steps, newStep],
      totalXp: activeQuest.totalXp + newStep.xp,
    });

    showToast('✨ Custom dare added to your active quest list!');
  };

  // 11. Share Quest
  const handleShareQuest = async () => {
    const targetQuest = activeQuest || proposedQuest;
    if (!targetQuest) return;

    const shareData = {
      title: `SideQuest Georgia: ${targetQuest.title}`,
      text:
        `🇬🇪 SideQuest Georgia Challenge in ${targetQuest.district}, ${targetQuest.city.toUpperCase()}!\n` +
        `Our squad quest: "${targetQuest.title}"\n` +
        `Objectives:\n` +
        targetQuest.steps.map((s, i) => `${i + 1}. ${s.title}`).join('\n') +
        `\nBudget: ${targetQuest.estimatedBudget} | Multiplier: 2.0x Blitz!`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        showToast('Shared successfully!');
        return;
      } catch {
        // User cancelled
      }
    }

    navigator.clipboard.writeText(shareData.text).then(() => {
      showToast('Quest instructions copied to clipboard! Paste in group chat.');
    });
  };

  const handleClearHistory = () => {
    setQuestHistory([]);
    setStats(DEFAULT_STATS);
    showToast('Adventure history and trophy cabinet reset.');
  };

  // Strict Protected Route Guard: Wait for cryptographic session verification before rendering UI
  if (!authChecked) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFFFFF] text-[#1F2937] p-6">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F4A261] to-[#E07A5F] flex items-center justify-center text-white shadow-lg shadow-[#E07A5F]/25 animate-pulse">
            <Compass className="w-8 h-8 stroke-[2.1]" />
          </div>
          <p className="text-xs font-semibold text-[#6B7280] tracking-wide">
            Verifying encrypted session...
          </p>
        </div>
      </div>
    );
  }

  // Unauthenticated Behavior: Block entire main game UI and render ONLY the Authentication Gateway View
  // Public Route Exceptions: /cookies, /adminpanel, and /base (guarded by their own passcode gates)
  if (!currentUser) {
    return (
      <>
        <AuthGatewayView
          onAuthSuccess={handleAuthSuccess}
          onShowToast={showToast}
          onOpenCookies={openCookiesModal}
        />

        {showAdminModal && (
          <AdminPanelModal
            stats={stats}
            activeQuest={activeQuest}
            proposedQuest={proposedQuest}
            currentCity={city}
            onUpdateStats={handleUpdateStats}
            onSetActiveQuest={setActiveQuest}
            onSetProposedQuest={setProposedQuest}
            onForceCompleteQuest={handleForceCompleteActiveQuest}
            onClose={closeAdminModal}
            onShowToast={showToast}
            onSwitchCity={(newCity) => {
              setCity(newCity);
              setRegion(`${newCity}-all`);
            }}
          />
        )}

        {showBaseModal && (
          <DatabaseInspectorModal
            stats={stats}
            activeQuest={activeQuest}
            proposedQuest={proposedQuest}
            currentUser={null}
            onUpdateStats={handleUpdateStats}
            onClose={closeBaseModal}
            onShowToast={showToast}
          />
        )}

        {showCookiesModal && (
          <CookiePolicyModal
            currentConsent={cookieConsent}
            currentUser={null}
            onSavePreferences={applyCookieConsent}
            onRevokeConsent={handleRevokeCookieConsent}
            onClose={closeCookiesModal}
            onShowToast={showToast}
          />
        )}

        {!cookieConsent && !showAdminModal && !showBaseModal && !showCookiesModal && (
          <CookieConsentBanner
            onAcceptAll={handleAcceptAllCookies}
            onEssentialOnly={handleEssentialOnlyCookies}
            onOpenPolicy={openCookiesModal}
          />
        )}

        {toastMessage && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-90 animate-bounce">
            <div className="clay-card py-2.5 px-5 flex items-center gap-2 bg-[#2B2D42] text-white text-xs sm:text-sm font-bold shadow-xl border-none">
              <Sparkles className="w-4 h-4 text-[#F4A261] shrink-0" />
              <span>{toastMessage}</span>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2EA] dark:bg-[#0D111D] text-[#2D3142] dark:text-slate-100 selection:bg-[#F4A261] selection:text-white transition-colors duration-200">
      {/* High-End Claymorphic Startup Logo Animation (Deliberate 4.5s Unfolding Sequence) */}
      {showStartupSplash && (
        <ClaymorphicStartupSplash
          onComplete={() => {
            try {
              sessionStorage.setItem('sidequest_splash_played', 'true');
            } catch {
              // ignore
            }
            setShowStartupSplash(false);
          }}
          durationMs={4500}
        />
      )}

      {/* Top-Right Persistent Active Power-Up Countdown Widget */}
      <ActiveBuffsBar
        activeBuffs={stats.activeBuffs || []}
        onOpenInventory={() => {
          setProfileModalTab('inventory');
          setShowProfileModal(true);
        }}
      />

      {/* Top Header */}
      <Header
        stats={stats}
        activeQuest={activeQuest}
        soundEnabled={soundActive}
        currentUser={currentUser}
        onToggleSound={handleToggleSound}
        onOpenScrapbook={() => setShowScrapbook(true)}
        onOpenHowItWorks={() => setShowHowItWorks(true)}
        onOpenTrophyCabinet={() => setShowTrophyCabinet(true)}
        onOpenProfile={(tab = 'profile') => {
          setProfileModalTab(tab);
          setShowProfileModal(true);
        }}
        onOpenShop={() => setShowShopModal(true)}
        onOpenAuth={openLoginModal}
        onLogout={handleLogout}
        onAdminTrigger={openAdminModal}
        onOpenLeaderboard={() => setShowLeaderboard(true)}
        seasonRank={currentSeasonRank}
        hasUnclaimedSeasonReward={hasUnclaimedSeasonReward}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-4xl mx-auto pb-16">
        {/* City Selector, Cooldown Banner & District / Mood Filter Bar (active when not in an ongoing mission) */}
        {!activeQuest && (
          <>
            {/* 1. Georgia City Selector */}
            <CitySelector
              currentCity={city}
              onSelectCity={(newCity) => {
                setCity(newCity);
                setRegion(`${newCity}-all`);
                showToast(`City selected: ${newCity.toUpperCase()} 🇬🇪`);
              }}
              disabled={isUnderCooldown}
            />

            {/* 2. Cooldown Lockout Banner (When user gave up) */}
            {isUnderCooldown && stats.cooldownUntil && (
              <CooldownBanner
                cooldownUntil={stats.cooldownUntil}
                reason={stats.cooldownReason}
                onPardonCooldown={handlePardonCooldown}
              />
            )}

            {/* 3. District, Mood & Quest Tier Filters */}
            <FiltersBar
              currentCity={city}
              currentRegion={region}
              currentMood={mood}
              currentQuestTier={questTier}
              subscriptionTier={subscriptionTier}
              onSelectRegion={(reg) => {
                setRegion(reg);
                showToast(`District set to: ${reg}`);
              }}
              onSelectMood={(m) => {
                setMood(m);
                showToast(`Squad mood set to: ${m}`);
              }}
              onSelectQuestTier={(tier) => {
                setQuestTier(tier);
                showToast(`🎯 Quest Tier set to: ${QUEST_TIER_META[tier].label}`);
              }}
              onRequestUpgrade={handleRequestUpgrade}
            />
          </>
        )}

        {/* Central Prominent Claymorphic Generator Button (shown when no active quest) */}
        {!activeQuest && (
          <HeroQuestButton
            onGenerate={handleGenerateQuest}
            isRolling={isRolling}
            hasActiveQuest={false}
            isCooldown={isUnderCooldown}
            currentQuestTier={questTier}
            onOpenDuelModal={() => setShowDuelModal(true)}
          />
        )}

        {/* 1. PROPOSAL VIEW: Accept or Reroll Quest Card */}
        {proposedQuest && !activeQuest && (
          <QuestAcceptanceCard
            quest={proposedQuest}
            onAccept={handleAcceptQuest}
            onReroll={handleRerollProposed}
          />
        )}

        {/* 2. ONGOING TASKS VIEW: Dedicated view with live timer, speed multiplier, interactive map, give up rule */}
        {activeQuest && (
          <OngoingTasksView
            quest={activeQuest}
            activeBuffs={stats.activeBuffs || []}
            onOpenInventory={() => {
              setProfileModalTab('inventory');
              setShowProfileModal(true);
            }}
            onToggleStep={handleToggleStep}
            onAttachPhoto={handleAttachPhoto}
            onOpenAddCustomStep={() => setShowCustomStep(true)}
            onCompleteQuest={handleCompleteQuest}
            onRerollQuest={handleRerollActiveQuest}
            onGiveUpQuest={handleGiveUpQuest}
            onShare={handleShareQuest}
          />
        )}

        {/* Empty State Showcase when no active or proposed quest */}
        {!activeQuest && !proposedQuest && !isRolling && !isUnderCooldown && (
          <div className="w-full max-w-4xl mx-auto px-4 mt-6">
            <div className="clay-card p-6 sm:p-8 text-center space-y-4">
              <div className="w-14 h-14 rounded-3xl bg-[#E07A5F]/15 text-[#E07A5F] flex items-center justify-center mx-auto clay-badge">
                <Compass className="w-7 h-7 stroke-[2.2]" />
              </div>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#2B2D42] dark:text-white">
                Ready for a Real Adventure in Georgia?
              </h3>
              <p className="text-xs sm:text-sm text-[#6C757D] dark:text-slate-300 max-w-md mx-auto font-medium">
                Select your city (Tbilisi, Batumi, Kutaisi, Rustavi, Zugdidi, or Telavi) and tap the big terracotta button to roll a spontaneous 5-step quest chain. Accept the quest to launch the live timer, unlock speed-based 2.0x bonus XP, or challenge rivals in a multiplayer duel!
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 text-left">
                <div className="p-3.5 rounded-2xl bg-[#FFFDF9] dark:bg-[#11182B] border border-[#F0EAE1] dark:border-white/10">
                  <div className="font-bold text-xs text-[#E07A5F] dark:text-[#F4A261]">1. Accept or Reroll (1x)</div>
                  <div className="text-xs text-[#555B6E] dark:text-slate-300 font-medium mt-1">
                    Review your randomized adventure. Accept to launch live GPS zones and countdown timer. 1 reroll allowed per quest.
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FFFDF9] dark:bg-[#11182B] border border-[#F0EAE1] dark:border-white/10">
                  <div className="font-bold text-xs text-[#81B29A] dark:text-emerald-400">2. Speed Multiplier (2.0x)</div>
                  <div className="text-xs text-[#555B6E] dark:text-slate-300 font-medium mt-1">
                    Hustle through objectives under 30 mins for maximum double XP bonus!
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FFFDF9] dark:bg-[#11182B] border border-[#F0EAE1] dark:border-white/10">
                  <div className="font-bold text-xs text-[#F4A261]">3. Duels & Trophies</div>
                  <div className="text-xs text-[#555B6E] dark:text-slate-300 font-medium mt-1">
                    Race friends 1v1 or 2v2 with synchronized quests, and collect 3D clay trophies in your cabinet.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[#EFE8DC] dark:border-white/10 py-6 px-4 text-center text-xs text-[#8C92AC] dark:text-slate-400">
        <div className="max-w-4xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-1.5 font-bold text-[#555B6E] dark:text-slate-300">
            <span>SideQuest Georgia</span>
            <span>•</span>
            <span className="text-[#E07A5F] dark:text-[#F4A261]">საქართველოს ქვესტები</span>
            <span>•</span>
            <span className="capitalize">{city}</span>
          </div>
          <div className="flex items-center gap-4 font-semibold flex-wrap">
            <button
              onClick={() => {
                playClayClick();
                setShowShopModal(true);
              }}
              className="hover:text-[#2B2D42] dark:hover:text-white text-amber-900 dark:text-amber-200 transition-colors cursor-pointer flex items-center gap-1 font-black bg-amber-100/80 dark:bg-amber-500/15 px-2.5 py-1 rounded-xl border border-amber-300 dark:border-amber-400/35 shadow-2xs hover:scale-105 active:scale-95"
            >
              <span>🛍️</span>
              <span>Game Shop</span>
            </button>
            <button
              onClick={() => {
                playClayClick();
                setProfileModalTab('profile');
                setShowProfileModal(true);
              }}
              className="hover:text-[#2B2D42] dark:hover:text-white text-[#555B6E] dark:text-slate-300 transition-colors cursor-pointer flex items-center gap-1 font-bold"
            >
              <span>👤</span>
              <span>Profile</span>
            </button>
            <button
              onClick={() => {
                playClayClick();
                setShowLeaderboard(true);
              }}
              className="hover:text-[#2B2D42] dark:hover:text-white text-amber-800 dark:text-amber-300 transition-colors cursor-pointer flex items-center gap-1 font-bold"
            >
              <Crown className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Season Leaderboard</span>
            </button>
            <button
              onClick={() => setShowTrophyCabinet(true)}
              className="hover:text-[#2B2D42] dark:hover:text-white text-[#E07A5F] dark:text-[#F4A261] transition-colors cursor-pointer"
            >
              Trophy Cabinet 🏆
            </button>
            <button
              onClick={() => setShowDuelModal(true)}
              className="hover:text-[#2B2D42] dark:hover:text-white text-[#D46247] dark:text-[#F4A261] transition-colors cursor-pointer flex items-center gap-1"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Multiplayer Duel</span>
            </button>
            <button
              onClick={() => setShowHowItWorks(true)}
              className="hover:text-[#2B2D42] dark:hover:text-white transition-colors cursor-pointer"
            >
              How to Play
            </button>
            <button
              onClick={() => setShowScrapbook(true)}
              className="hover:text-[#2B2D42] dark:hover:text-white transition-colors cursor-pointer"
            >
              Passport Log
            </button>
            <button
              onClick={currentUser ? () => { setProfileModalTab('profile'); setShowProfileModal(true); } : openLoginModal}
              className="hover:text-[#2B2D42] dark:hover:text-white text-[#555B6E] dark:text-slate-300 transition-colors cursor-pointer flex items-center gap-1 font-bold"
              title={currentUser ? `Account: ${currentUser.maskedEmail || currentUser.email}` : 'Log In or Sign Up (/login)'}
            >
              <span>{currentUser ? '👤 My Account' : '🔑 Log In / Sign Up'}</span>
            </button>
            <button
              onClick={openAdminModal}
              className="hover:text-[#2B2D42] dark:hover:text-white text-[#A0A4B8]/80 dark:text-slate-400 hover:text-[#6C757D] transition-colors cursor-pointer flex items-center gap-1 text-[11px]"
              title="Admin & CMS Panel (/adminpanel, Ctrl+Shift+A, or click logo 5x)"
            >
              <ShieldCheck className="w-3 h-3 opacity-60" />
              <span>Dev CMS</span>
            </button>
            <button
              onClick={() => {
                playClayClick();
                openCookiesModal();
              }}
              className="hover:text-[#2B2D42] dark:hover:text-white text-[#6C757D] dark:text-slate-300 transition-colors cursor-pointer flex items-center gap-1 font-semibold"
              title="Cookie Policy & Storage Preferences (/cookies)"
            >
              <Cookie className="w-3.5 h-3.5 text-[#E07A5F]" />
              <span>Cookie Policy</span>
            </button>
            <button
              onClick={openBaseModal}
              className="hover:text-[#2B2D42] dark:hover:text-white text-indigo-700 dark:text-cyan-300 hover:text-indigo-900 transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-bold bg-indigo-50 dark:bg-cyan-500/15 px-2.5 py-1 rounded-xl border border-indigo-200 dark:border-cyan-400/30 shadow-2xs hover:scale-105 active:scale-95"
              title="Database & State Inspector (/base endpoint)"
            >
              <Database className="w-3 h-3 text-indigo-600 dark:text-cyan-300" />
              <span>DB /base</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClayClick();
                handleToggleTheme();
              }}
              className="hover:text-[#2B2D42] dark:hover:text-white text-[#555B6E] dark:text-slate-300 transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-bold"
              title="Switch Dark / Light Mode"
            >
              {theme === 'dark' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-amber-300" />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>Light Mode</span>
                </>
              )}
            </button>
            <span className="text-[#A0A4B8] dark:text-slate-500">
              Crafted for spontaneous squads in Georgia 🇬🇪
            </span>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {/* 0. Profile & Avatar Frame Shop Modal */}
      {showProfileModal && (
        <ProfileModal
          stats={stats}
          questHistory={questHistory}
          currentUser={currentUser}
          initialTab={profileModalTab}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onUpdateStats={handleUpdateStats}
          onOpenTrophyCabinet={() => {
            setShowProfileModal(false);
            setShowTrophyCabinet(true);
          }}
          onClose={() => setShowProfileModal(false)}
          onShowToast={showToast}
          onOpenAuth={openLoginModal}
          onLogout={handleLogout}
        />
      )}

      {/* 0.5 Grand Game Store & Gacha Mystery Vault Modal */}
      {showShopModal && (
        <ShopModal
          stats={stats}
          subscriptionTier={subscriptionTier}
          onSelectSubscription={(plan) => handleUpgradeSubscription(plan)}
          onUpdateStats={handleUpdateStats}
          onClose={() => setShowShopModal(false)}
          onShowToast={showToast}
        />
      )}

      {/* 0.6 Want to Upgrade? Membership Modal */}
      {showUpgradeModal && (
        <UpgradeMembershipModal
          currentPlan={subscriptionTier}
          requestedQuestTier={upgradePromptTier}
          onUpgrade={handleUpgradeSubscription}
          onClose={() => {
            setShowUpgradeModal(false);
            setUpgradePromptTier(null);
          }}
        />
      )}

      {/* 1. Celebration Modal */}
      {showCelebration && celebrationDetails && (
        <CelebrationModal
          quest={celebrationDetails.quest}
          stats={stats}
          earnedMultiplier={celebrationDetails.multiplier}
          finalXp={celebrationDetails.finalXp}
          earnedCoins={celebrationDetails.earnedCoins}
          newlyUnlockedTrophies={celebrationDetails.newlyUnlockedTrophies}
          onClose={() => setShowCelebration(false)}
          onRollNew={() => {
            setShowCelebration(false);
            handleGenerateQuest();
          }}
          onOpenTrophyCabinet={() => setShowTrophyCabinet(true)}
          onOpenShop={() => {
            setShowCelebration(false);
            setShowShopModal(true);
          }}
          onShowToast={showToast}
        />
      )}

      {/* 2. Grand Trophy Cabinet Modal */}
      {showTrophyCabinet && (
        <TrophyCabinetModal
          stats={stats}
          questHistory={questHistory}
          onClose={() => setShowTrophyCabinet(false)}
        />
      )}

      {/* 2.5 30-Day Season Leaderboard Modal */}
      {showLeaderboard && (
        <SeasonLeaderboardModal
          seasonState={seasonState}
          stats={stats}
          currentUser={currentUser}
          onClaimReward={handleClaimSeasonReward}
          onSimulateSeasonEnd={handleSimulateSeasonEnd}
          onSeasonTickCheck={handleSeasonTickCheck}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {/* 3. Passport & Scrapbook Modal */}
      {showScrapbook && (
        <ScrapbookModal
          stats={stats}
          questHistory={questHistory}
          onClose={() => setShowScrapbook(false)}
          onClearHistory={handleClearHistory}
        />
      )}

      {/* 4. Add Custom Step Modal */}
      {showCustomStep && (
        <CustomStepModal
          onClose={() => setShowCustomStep(false)}
          onAddStep={handleAddCustomStep}
        />
      )}

      {/* 5. Multiplayer Duel Modal */}
      {showDuelModal && (
        <DuelModal
          currentCity={city}
          onClose={() => setShowDuelModal(false)}
          onStartDuel={handleStartDuel}
          onShowToast={showToast}
        />
      )}

      {/* 6. How It Works Modal */}
      {showHowItWorks && (
        <HowItWorksModal onClose={() => setShowHowItWorks(false)} />
      )}

      {/* 7. Hidden Admin & CMS Panel Modal */}
      {showAdminModal && (
        <AdminPanelModal
          stats={stats}
          activeQuest={activeQuest}
          proposedQuest={proposedQuest}
          currentCity={city}
          onUpdateStats={handleUpdateStats}
          onSetActiveQuest={setActiveQuest}
          onSetProposedQuest={setProposedQuest}
          onForceCompleteQuest={handleForceCompleteActiveQuest}
          onClose={closeAdminModal}
          onShowToast={showToast}
          onSwitchCity={(newCity) => {
            setCity(newCity);
            setRegion(`${newCity}-all`);
          }}
        />
      )}

      {/* 8. Supabase User Authentication (/login) Modal */}
      {showAuthModal && (
        <AuthModal
          currentUser={currentUser}
          onAuthSuccess={handleAuthSuccess}
          onClose={closeLoginModal}
          onShowToast={showToast}
        />
      )}

      {/* 9. Dedicated Database & State Inspector (/base) Modal */}
      {showBaseModal && (
        <DatabaseInspectorModal
          stats={stats}
          activeQuest={activeQuest}
          proposedQuest={proposedQuest}
          currentUser={currentUser}
          onUpdateStats={handleUpdateStats}
          onClose={closeBaseModal}
          onShowToast={showToast}
        />
      )}

      {/* 10. Cookie Policy & Preferences (/cookies) Modal */}
      {showCookiesModal && (
        <CookiePolicyModal
          currentConsent={cookieConsent}
          currentUser={currentUser}
          onSavePreferences={applyCookieConsent}
          onRevokeConsent={handleRevokeCookieConsent}
          onClose={closeCookiesModal}
          onShowToast={showToast}
        />
      )}

      {/* First-Time Visitor Floating Cookie Consent Banner */}
      {!cookieConsent && !showStartupSplash && !showAdminModal && !showBaseModal && !showCookiesModal && (
        <CookieConsentBanner
          onAcceptAll={handleAcceptAllCookies}
          onEssentialOnly={handleEssentialOnlyCookies}
          onOpenPolicy={openCookiesModal}
        />
      )}

      {/* Tactile Clay Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div className="clay-card py-2.5 px-5 flex items-center gap-2 bg-[#2B2D42] text-white text-xs sm:text-sm font-bold shadow-xl border-none">
            <Sparkles className="w-4 h-4 text-[#F4A261] shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}
