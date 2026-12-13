import { PowerUpItem, PowerUpType, ActiveBuff } from '../types';

export type { PowerUpItem, PowerUpType };

/**
 * Catalog of 4 distinct power-ups with specific durations and coin costs.
 */
export const POWER_UP_CATALOG: PowerUpItem[] = [
  {
    id: 'time_expander',
    name: 'Time Expander',
    nameGe: 'დროის გამაფართოებელი',
    tagline: 'Extends mission timers & prolongs top blitz speed tiers',
    description: 'Extends active quest timers by +45 minutes and grants a 6-hour active buff that prevents speed penalties and expands the 2.0x Blitz completion window.',
    iconEmoji: '⏳',
    colorGradient: 'from-amber-400 via-orange-400 to-amber-600',
    price: 150, // Coins
    durationHours: 6,
    multiplierType: 'time',
    multiplierValue: 45, // minutes
    culturalLore: 'Inspired by the unhurried spirit of old Tbilisi verandas, where true adventurers take time to savor the cobblestones.'
  },
  {
    id: 'xp_booster',
    name: '2x XP Booster',
    nameGe: '2x გამოცდილების ბუსტერი',
    tagline: 'Doubles all XP earned across every quest for 12 hours',
    description: 'Surges your squad experience gain! Multiplies all base and bonus XP earned from quests, dares, and challenges by 2.0x for 12 continuous hours.',
    iconEmoji: '⚡',
    colorGradient: 'from-blue-500 via-indigo-500 to-cyan-500',
    price: 250, // Coins
    durationHours: 12,
    multiplierType: 'xp',
    multiplierValue: 2.0,
    culturalLore: 'A mystical brew of wild Kazbegi mountain herbs and Tushetian honeysuckle that accelerates adventurer wisdom.'
  },
  {
    id: 'coin_booster',
    name: '2x Coin Booster',
    nameGe: '2x მონეტების ბუსტერი',
    tagline: 'Doubles all Coins earned from quest completions for 12 hours',
    description: 'Fills your purse twice as fast! Multiplies all coin payouts from completed quests, difficulty tiers, and duels by 2.0x for 12 continuous hours.',
    iconEmoji: '🪙',
    colorGradient: 'from-amber-500 via-yellow-400 to-amber-600',
    price: 250, // Coins
    durationHours: 12,
    multiplierType: 'coin',
    multiplierValue: 2.0,
    culturalLore: 'Echoing the ancient prosperity of Colchis, where rivers ran with shimmering gold and hospitable merchants shared abundance.'
  },
  {
    id: 'ultimate_booster',
    name: 'Ultimate Booster',
    nameGe: 'სამეფო ულტიმატ ბუსტერი',
    tagline: 'Both 2x XP and 2x Coins simultaneously for a massive 24 hours!',
    description: 'The supreme imperial artifact. Simultaneously activates both 2.0x XP and 2.0x Coins for an entire 24 hours of legendary exploration.',
    iconEmoji: '👑',
    colorGradient: 'from-purple-600 via-pink-500 to-amber-500',
    price: 500, // Coins
    durationHours: 24,
    multiplierType: 'both',
    multiplierValue: 2.0,
    culturalLore: 'Conferred only to supreme navigators in honor of King Erekle II and the ancient royal wanderers of Georgia.'
  }
];

export function getPowerUpById(id: PowerUpType): PowerUpItem {
  return POWER_UP_CATALOG.find((p) => p.id === id) || POWER_UP_CATALOG[0];
}

/**
 * Filter out expired buffs from active buffs list.
 */
export function cleanExpiredBuffs(activeBuffs: ActiveBuff[]): ActiveBuff[] {
  const now = Date.now();
  return (activeBuffs || []).filter((b) => b.expiresAt > now);
}

/**
 * Calculate active multipliers from all currently active buffs.
 */
export function getActiveBuffEffects(activeBuffs: ActiveBuff[]): {
  hasXpBuff: boolean;
  hasCoinBuff: boolean;
  hasTimeBuff: boolean;
  xpMultiplier: number;
  coinMultiplier: number;
  timeBonusMinutes: number;
} {
  const validBuffs = cleanExpiredBuffs(activeBuffs);

  let hasXpBuff = false;
  let hasCoinBuff = false;
  let hasTimeBuff = false;
  let xpMultiplier = 1.0;
  let coinMultiplier = 1.0;
  let timeBonusMinutes = 0;

  for (const b of validBuffs) {
    if (b.powerUpType === 'xp_booster') {
      hasXpBuff = true;
      xpMultiplier = Math.max(xpMultiplier, 2.0);
    } else if (b.powerUpType === 'coin_booster') {
      hasCoinBuff = true;
      coinMultiplier = Math.max(coinMultiplier, 2.0);
    } else if (b.powerUpType === 'ultimate_booster') {
      hasXpBuff = true;
      hasCoinBuff = true;
      xpMultiplier = Math.max(xpMultiplier, 2.0);
      coinMultiplier = Math.max(coinMultiplier, 2.0);
    } else if (b.powerUpType === 'time_expander') {
      hasTimeBuff = true;
      timeBonusMinutes = 45;
    }
  }

  return {
    hasXpBuff,
    hasCoinBuff,
    hasTimeBuff,
    xpMultiplier,
    coinMultiplier,
    timeBonusMinutes,
  };
}

/**
 * Check if the player has reached an unclaimed level milestone.
 * - Every 5 levels (5, 15, 25...): Randomized support power-up (Time Expander, 2x XP, 2x Coin)
 * - Every 10 levels (10, 20, 30...): Guaranteed Ultimate Booster!
 */
export function checkLevelMilestoneReward(
  currentLevel: number,
  claimedMilestones: number[] = []
): {
  hasUnclaimed: boolean;
  milestoneLevel?: number;
  rewardPowerUp?: PowerUpItem;
  milestoneType?: 'support' | 'ultimate';
} {
  const claimedSet = new Set(claimedMilestones);

  // Check multiples of 5 and 10 up to current level
  for (let lvl = 5; lvl <= currentLevel; lvl += 5) {
    if (!claimedSet.has(lvl)) {
      if (lvl % 10 === 0) {
        // Guaranteed Ultimate Booster
        return {
          hasUnclaimed: true,
          milestoneLevel: lvl,
          rewardPowerUp: getPowerUpById('ultimate_booster'),
          milestoneType: 'ultimate',
        };
      } else {
        // Randomized Support Power-up
        const supportOptions: PowerUpType[] = ['time_expander', 'xp_booster', 'coin_booster'];
        const randomType = supportOptions[Math.floor(Math.random() * supportOptions.length)];
        return {
          hasUnclaimed: true,
          milestoneLevel: lvl,
          rewardPowerUp: getPowerUpById(randomType),
          milestoneType: 'support',
        };
      }
    }
  }

  return { hasUnclaimed: false };
}
