export type StepCategory = 'location' | 'hunt' | 'oddity' | 'encounter' | 'tavern' | 'bonus';

export type GeorgiaCity = 'tbilisi' | 'batumi' | 'kutaisi' | 'rustavi' | 'zugdidi' | 'telavi';

export interface MapCoordinate {
  lat: number;
  lng: number;
  zoneName?: string;
  approxAddress?: string;
  radiusMeters?: number;
  label?: string;
}

export interface QuestStep {
  id: string;
  category: StepCategory;
  title: string;
  description: string;
  tag: string;
  iconName: string;
  completed: boolean;
  completedAt?: string;
  photoUrl?: string;
  hint?: string;
  loreFact?: string;
  xp: number;
  location?: MapCoordinate;
}

export type SquadMood = 'all' | 'chill' | 'chaos' | 'foodie' | 'history' | 'night';

export type RegionFilter = string;

export type QuestStatus = 'proposed' | 'active' | 'completed' | 'abandoned';

export type SubscriptionTier = 'free' | 'explorer_plus' | 'explorer_pro';

export type QuestTier = 'standard' | 'rare' | 'very_niche';

export type DuelMode = '1v1' | '2v2';

export interface DuelConfig {
  isDuel: boolean;
  duelRoomId: string;
  duelMode: DuelMode;
  teamName: string;
  rivalTeamName: string;
  seed: number;
  rivalStartedAt?: number;
  rivalProgressStep?: number;
  rivalFinishedTimeSec?: number;
}

export interface Quest {
  id: string;
  city: GeorgiaCity;
  title: string;
  district: string;
  districtGe: string; // Georgian script
  subtitle: string;
  rpgArchetype: string;
  difficulty: 'Easy Breeze' | 'Adventurous' | 'Legendary Dare';
  questTier?: QuestTier;
  estimatedTime: string;
  estimatedBudget: string;
  mood: SquadMood;
  steps: QuestStep[];
  status: QuestStatus;
  startedAt: string;
  acceptedAt?: number; // timestamp in ms from Date.now()
  completedAt?: string;
  totalXp: number;
  coinReward?: number;
  earnedMultiplier?: number;
  earnedXp?: number;
  earnedCoins?: number;
  rerollsUsed: number;
  maxRerolls: number; // 1 reroll allowance
  duel?: DuelConfig;
}

export type FrameRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface AvatarFrame {
  id: string;
  name: string;
  nameGe: string;
  description: string;
  rarity: FrameRarity;
  price: number; // in Coins
  badgeEmoji: string;
  culturalLore: string;
  borderStyle: string; // Tailored clay/neon/glow styling
  glowColor?: string;
  sparkleEffect?: boolean;
  animatedRing?: boolean;
}

export interface PresetAvatar {
  id: string;
  name: string;
  title: string;
  emoji: string;
  bgGradient: string;
  description: string;
}

export type TrophyTier = 'bronze' | 'silver' | 'gold' | 'obsidian' | 'celestial';
export type TrophyCategory = 'level' | 'speed' | 'culture' | 'explorer' | 'rare' | 'duel';

export interface Trophy {
  id: string;
  title: string;
  titleGe?: string;
  description: string;
  lore: string;
  tier: TrophyTier;
  category: TrophyCategory;
  clayShape: 'kvevri' | 'chalice' | 'dagger' | 'horn' | 'cat' | 'crown' | 'shield' | 'khinkali' | 'scroll';
  colorGradient: string;
  unlockRequirement: string;
  requiredLevel?: number;
  isSpecialAchievement?: boolean;
  unlocked: boolean;
  unlockedAt?: string;
}

export type PowerUpType = 'time_expander' | 'xp_booster' | 'coin_booster' | 'ultimate_booster';

export interface PowerUpItem {
  id: PowerUpType;
  name: string;
  nameGe: string;
  tagline: string;
  description: string;
  iconEmoji: string;
  colorGradient: string;
  price: number; // in Coins
  durationHours: number; // 6, 12, or 24 hours
  multiplierType: 'time' | 'xp' | 'coin' | 'both';
  multiplierValue: number;
  culturalLore: string;
}

export interface ActiveBuff {
  id: string;
  powerUpType: PowerUpType;
  name: string;
  emoji: string;
  activatedAt: number;
  expiresAt: number;
  durationHours: number;
}

export interface PlayerStats {
  level: number;
  xp: number;
  coins: number;
  displayName: string;
  avatarId: string;
  customAvatarUrl?: string;
  equippedFrameId: string;
  unlockedFrameIds: string[];
  title: string;
  unlockedTitles: string[];
  inventory: Record<PowerUpType, number>;
  activeBuffs: ActiveBuff[];
  claimedMilestoneLevels?: number[];
  questsCompleted: number;
  stepsFinished: number;
  placesExplored: string[];
  fastestCompletionMinutes?: number;
  unlockedTrophyIds: string[];
  cooldownUntil?: number; // timestamp ms for 3-hour Give Up penalty
  cooldownReason?: string;
  abandonedQuestCount?: number;
  duelsWon: number;
  duelsPlayed: number;
  citiesVisited: string[];
  subscriptionTier?: SubscriptionTier;
}

export interface CookieConsentPreferences {
  necessary: true;
  preferences: boolean;
  analytics: boolean;
  decisionMade: 'accepted_all' | 'essential_only' | 'custom';
  updatedAt: string;
  version: string;
}

export interface AuthUser {
  id: string;
  email: string;
  emailHash?: string;
  maskedEmail?: string;
  username: string;
  avatarId?: string;
  customAvatarUrl?: string;
  isDemo?: boolean;
  provider?: string;
  createdAt?: string;
  cookieConsent?: CookieConsentPreferences;
  subscriptionTier?: SubscriptionTier;
}

export interface AuthSession {
  user: AuthUser | null;
  mode: 'live' | 'demo';
  isConfigured: boolean;
}

export interface SeasonTaskBreakdown {
  easy: number;
  medium: number;
  hard: number;
}

export type SeasonRewardTierId = 'rank_1' | 'rank_2' | 'rank_3' | 'rank_4_50';

export interface SeasonRewardPackage {
  tierId: SeasonRewardTierId;
  label: string;
  rankRangeLabel: string;
  xp: number;
  coins: number;
  powerUps: Partial<Record<PowerUpType, number>>;
}

export interface SeasonParticipant {
  id: string;
  displayName: string;
  handle: string;
  avatarId: string;
  customAvatarUrl?: string;
  equippedFrameId: string;
  title: string;
  xp: number;
  points: number;
  breakdown: SeasonTaskBreakdown;
  lastPointAt: number;
  isCurrentUser?: boolean;
  city?: string;
}

export interface RankedSeasonEntry extends SeasonParticipant {
  rank: number;
  rewardTier: SeasonRewardPackage | null;
}

export interface SeasonArchiveRecord {
  id: string;
  seasonNumber: number;
  seasonLabel: string;
  startedAt: number;
  endedAt: number;
  finalRank: number;
  finalPoints: number;
  totalParticipants: number;
  breakdown: SeasonTaskBreakdown;
  reward: SeasonRewardPackage | null;
  rewardClaimed: boolean;
  claimedAt?: number;
  topThree: Array<{
    rank: number;
    displayName: string;
    handle: string;
    points: number;
  }>;
}

export interface SeasonState {
  seasonNumber: number;
  seasonLabel: string;
  startedAt: number;
  endsAt: number;
  userPoints: number;
  userBreakdown: SeasonTaskBreakdown;
  userLastPointAt: number;
  archives: SeasonArchiveRecord[];
}

