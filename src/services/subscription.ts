import { AuthUser, QuestTier, SubscriptionTier } from '../types';
import { getSupabaseClient } from './supabaseClient';

export const SUBSCRIPTION_STORAGE_PREFIX = 'sq_subscription_tier_v1';

export interface SubscriptionPlanInfo {
  id: SubscriptionTier;
  name: string;
  badgeLabel: string;
  priceDisplay: string;
  billingCycle: string;
  tagline: string;
  unlockedQuestTiers: QuestTier[];
  highlights: string[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlanInfo[] = [
  {
    id: 'free',
    name: 'Explorer',
    badgeLabel: 'Free Plan',
    priceDisplay: '$0',
    billingCycle: '/month',
    tagline: 'Essential spontaneous adventures across Georgia.',
    unlockedQuestTiers: ['standard'],
    highlights: [
      'Access to Standard Quests across all 6 Georgian cities',
      '1v1 & 2v2 Multiplayer Duels + 30-Day Season Leaderboard',
      'Rare Tasks & Very Niche Quests remain locked',
    ],
  },
  {
    id: 'explorer_plus',
    name: 'Explorer +',
    badgeLabel: 'Most Popular',
    priceDisplay: '$4.99',
    billingCycle: '/month',
    tagline: 'Unlocks higher-reward Rare Tasks across every district.',
    unlockedQuestTiers: ['standard', 'rare'],
    highlights: [
      'Unlocks Rare Tasks quest generator & challenges',
      'All Standard Quests included',
      '+25% Bonus XP & Coin payouts on Rare Tasks',
    ],
  },
  {
    id: 'explorer_pro',
    name: 'Explorer PRO',
    badgeLabel: 'Full Access',
    priceDisplay: '$7.99',
    billingCycle: '/month',
    tagline: 'Unlocks Very Niche Quests plus all Rare Tasks.',
    unlockedQuestTiers: ['standard', 'rare', 'very_niche'],
    highlights: [
      'Unlocks Very Niche Quests (ultra-specific hidden gems)',
      'Includes full Rare Tasks access from Explorer +',
      '+55% Bonus XP & Coin payouts on Very Niche Quests',
    ],
  },
];

export interface QuestTierMeta {
  id: QuestTier;
  label: string;
  shortLabel: string;
  requiredPlan: SubscriptionTier;
  requiredPlanName: string;
  requiredPrice: string;
  description: string;
}

export const QUEST_TIER_META: Record<QuestTier, QuestTierMeta> = {
  standard: {
    id: 'standard',
    label: 'Standard Quests',
    shortLabel: 'Standard',
    requiredPlan: 'free',
    requiredPlanName: 'Explorer',
    requiredPrice: '$0',
    description: 'Classic neighborhood hunts, oddities, and Georgian tavern stops.',
  },
  rare: {
    id: 'rare',
    label: 'Rare Tasks',
    shortLabel: 'Rare Tasks',
    requiredPlan: 'explorer_plus',
    requiredPlanName: 'Explorer +',
    requiredPrice: '$4.99/mo',
    description: 'Uncommon high-reward city expeditions & subterranean district trails.',
  },
  very_niche: {
    id: 'very_niche',
    label: 'Very Niche Quests',
    shortLabel: 'Very Niche',
    requiredPlan: 'explorer_pro',
    requiredPlanName: 'Explorer PRO',
    requiredPrice: '$7.99/mo',
    description: 'Ultra-specific local folklore, forgotten craft marks & hidden courtyard secrets.',
  },
};

export function canAccessQuestTier(
  subscriptionTier: SubscriptionTier | undefined,
  questTier: QuestTier
): boolean {
  const tier = subscriptionTier || 'free';
  if (questTier === 'standard') return true;
  if (questTier === 'rare') return tier === 'explorer_plus' || tier === 'explorer_pro';
  if (questTier === 'very_niche') return tier === 'explorer_pro';
  return false;
}

export function getPlanInfo(tier: SubscriptionTier): SubscriptionPlanInfo {
  return SUBSCRIPTION_PLANS.find((p) => p.id === tier) || SUBSCRIPTION_PLANS[0];
}

function getStorageKey(user?: AuthUser | null): string {
  const scope = user?.emailHash?.slice(0, 16) || user?.id || 'local';
  return `${SUBSCRIPTION_STORAGE_PREFIX}_${scope}`;
}

export function loadSubscriptionTier(user?: AuthUser | null): SubscriptionTier {
  try {
    const scoped = localStorage.getItem(getStorageKey(user));
    if (scoped === 'free' || scoped === 'explorer_plus' || scoped === 'explorer_pro') {
      return scoped;
    }
    const fallback = localStorage.getItem(SUBSCRIPTION_STORAGE_PREFIX);
    if (fallback === 'free' || fallback === 'explorer_plus' || fallback === 'explorer_pro') {
      return fallback;
    }
  } catch {
    // Ignore storage read errors
  }
  return user?.subscriptionTier || 'free';
}

export function saveSubscriptionTier(
  tier: SubscriptionTier,
  user?: AuthUser | null
): void {
  try {
    localStorage.setItem(getStorageKey(user), tier);
    localStorage.setItem(SUBSCRIPTION_STORAGE_PREFIX, tier);
  } catch {
    // Ignore storage quota errors
  }

  if (user && !user.isDemo) {
    const client = getSupabaseClient();
    if (client) {
      void client.auth
        .updateUser({
          data: {
            subscription_tier: tier,
          },
        })
        .catch(() => {
          // Best-effort sync only
        });
    }
  }
}
