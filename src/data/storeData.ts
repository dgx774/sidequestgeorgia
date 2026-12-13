import { AvatarFrame, PowerUpItem, FrameRarity, PowerUpType } from '../types';
import { AVATAR_FRAMES } from './shopData';
import { POWER_UP_CATALOG, getPowerUpById } from './powerUpsData';

export interface DailyDealItem {
  id: string;
  type: 'frame' | 'power_up' | 'free_coins';
  itemId?: string;
  title: string;
  titleGe: string;
  description: string;
  badge: 'Free' | 'Popular' | 'Limited' | 'Hot Deal' | '-25% Off' | 'Special' | 'Best Value';
  badgeColor: string;
  originalPrice: number;
  price: number;
  quantity: number;
  rarity: FrameRarity;
  visualEmoji: string;
  powerUpData?: PowerUpItem;
  frameData?: AvatarFrame;
}

export interface CoinBundle {
  id: string;
  title: string;
  coins: number;
  bonusPercent: number;
  priceUsd: string;
  iconEmoji: string;
  badge?: string;
  isPopular?: boolean;
  isBestValue?: boolean;
  colorGradient: string;
}

/**
 * Standard base pricing for mystery packs.
 */
export interface ShopPricingConfig {
  cosmetics: number;
  mega_cosmetics: number;
  power_up: number;
}

export interface GachaDropRates {
  cosmetics: { common: number; rare: number; epic: number; legendary: number };
  mega_cosmetics: { common: number; rare: number; epic: number; legendary: number };
  power_up: { time_expander: number; xp_booster: number; coin_booster: number; ultimate_booster: number };
}

export const DEFAULT_SHOP_PRICING: ShopPricingConfig = {
  cosmetics: 320,
  mega_cosmetics: 760,
  power_up: 220,
};

export const DEFAULT_GACHA_RATES: GachaDropRates = {
  cosmetics: { common: 70, rare: 22, epic: 7, legendary: 1 },
  mega_cosmetics: { common: 40, rare: 38, epic: 18, legendary: 4 },
  power_up: { time_expander: 45, xp_booster: 30, coin_booster: 20, ultimate_booster: 5 },
};

const SHOP_PRICING_KEY = 'sidequest_admin_shop_pricing';
const GACHA_RATES_KEY = 'sidequest_admin_gacha_rates';
const DAILY_DEALS_OVERRIDE_KEY = 'sidequest_admin_daily_deals_override';

export function getShopPricingConfig(): ShopPricingConfig {
  try {
    const saved = localStorage.getItem(SHOP_PRICING_KEY);
    if (saved) return { ...DEFAULT_SHOP_PRICING, ...JSON.parse(saved) };
  } catch {}
  return { ...DEFAULT_SHOP_PRICING };
}

export function saveShopPricingConfig(pricing: ShopPricingConfig) {
  try {
    localStorage.setItem(SHOP_PRICING_KEY, JSON.stringify(pricing));
  } catch {}
}

export function getGachaDropRates(): GachaDropRates {
  try {
    const saved = localStorage.getItem(GACHA_RATES_KEY);
    if (saved) return { ...DEFAULT_GACHA_RATES, ...JSON.parse(saved) };
  } catch {}
  return { ...DEFAULT_GACHA_RATES };
}

export function saveGachaDropRates(rates: GachaDropRates) {
  try {
    localStorage.setItem(GACHA_RATES_KEY, JSON.stringify(rates));
  } catch {}
}

export function resetShopPricingAndDropRates() {
  try {
    localStorage.removeItem(SHOP_PRICING_KEY);
    localStorage.removeItem(GACHA_RATES_KEY);
  } catch {}
}

export function forceRefreshDailyDeals() {
  try {
    const uniqueKey = 'forced_' + Date.now().toString(36);
    localStorage.setItem(DAILY_DEALS_OVERRIDE_KEY, uniqueKey);
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('sidequest_deals_sold_')) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
    return uniqueKey;
  } catch {
    return 'forced_' + Date.now();
  }
}

export const MYSTERY_PACK_PRICES = DEFAULT_SHOP_PRICING;

export const COIN_BUNDLES: CoinBundle[] = [
  {
    id: 'bundle_tier_1',
    title: 'Handful of Tetri',
    coins: 250,
    bonusPercent: 0,
    priceUsd: '$1.99',
    iconEmoji: '👛',
    badge: 'Starter',
    colorGradient: 'from-amber-200 to-amber-300',
  },
  {
    id: 'bundle_tier_2',
    title: "Traveler's Purse",
    coins: 650,
    bonusPercent: 10,
    priceUsd: '$4.99',
    iconEmoji: '💼',
    badge: '+10% Bonus',
    colorGradient: 'from-amber-300 to-amber-400',
  },
  {
    id: 'bundle_tier_3',
    title: "Merchant's Strongbox",
    coins: 1400,
    bonusPercent: 20,
    priceUsd: '$9.99',
    iconEmoji: '🧰',
    badge: '+20% Bonus',
    colorGradient: 'from-amber-400 to-orange-400',
  },
  {
    id: 'bundle_tier_4',
    title: "Tamada's Golden Vault",
    coins: 3000,
    bonusPercent: 30,
    priceUsd: '$19.99',
    iconEmoji: '🏺',
    badge: '🔥 Most Popular',
    isPopular: true,
    colorGradient: 'from-orange-400 via-amber-400 to-yellow-500',
  },
  {
    id: 'bundle_tier_5',
    title: 'Royal Kvevri Treasury',
    coins: 6800,
    bonusPercent: 45,
    priceUsd: '$39.99',
    iconEmoji: '👑',
    badge: '+45% Extra',
    colorGradient: 'from-purple-300 via-pink-300 to-amber-300',
  },
  {
    id: 'bundle_tier_6',
    title: 'King Vakhtang Horde',
    coins: 15000,
    bonusPercent: 60,
    priceUsd: '$79.99',
    iconEmoji: '🏰',
    badge: '⭐ Best Value',
    isBestValue: true,
    colorGradient: 'from-rose-400 via-amber-300 to-emerald-300',
  },
];

/**
 * Returns daily deals for the current date.
 * Deterministic for 24 hours based on YYYY-MM-DD.
 */
export function getDailyDealsForDate(dateStr: string): DailyDealItem[] {
  let effectiveDate = dateStr;
  try {
    const override = localStorage.getItem(DAILY_DEALS_OVERRIDE_KEY);
    if (override) effectiveDate = `${dateStr}_${override}`;
  } catch {}

  // Simple seed from date string
  let seed = 0;
  for (let i = 0; i < effectiveDate.length; i++) {
    seed = (seed * 31 + effectiveDate.charCodeAt(i)) & 0xffffff;
  }

  const pseudoRandom = (offset: number) => {
    const x = Math.sin(seed + offset) * 10000;
    return x - Math.floor(x);
  };

  const framesCommon = AVATAR_FRAMES.filter((f) => f.rarity === 'common');
  const framesRare = AVATAR_FRAMES.filter((f) => f.rarity === 'rare');
  const framesEpic = AVATAR_FRAMES.filter((f) => f.rarity === 'epic');

  const frame1 = framesCommon[Math.floor(pseudoRandom(1) * framesCommon.length)] || framesCommon[0];
  const frame2 = framesRare[Math.floor(pseudoRandom(2) * framesRare.length)] || framesRare[0];
  const frame3 = framesEpic[Math.floor(pseudoRandom(3) * framesEpic.length)] || framesEpic[0];

  const pTime = getPowerUpById('time_expander') || POWER_UP_CATALOG[0];
  const pXp = getPowerUpById('xp_booster') || POWER_UP_CATALOG[1];
  const pCoin = getPowerUpById('coin_booster') || POWER_UP_CATALOG[2];
  const pUlt = getPowerUpById('ultimate_booster') || POWER_UP_CATALOG[3];

  return [
    // 1. Daily Free Gift
    {
      id: `${dateStr}_free_gift`,
      type: 'free_coins',
      title: 'Daily Traveler Gift',
      titleGe: 'ყოველდღიური საჩუქარი',
      description: 'Spontaneous squad bonus! Claim 60 free coins once every 24 hours.',
      badge: 'Free',
      badgeColor: 'bg-emerald-500 text-white',
      originalPrice: 60,
      price: 0,
      quantity: 60,
      rarity: 'common',
      visualEmoji: '🎁',
    },
    // 2. Power-Up Deal
    {
      id: `${dateStr}_deal_time`,
      type: 'power_up',
      itemId: pTime.id,
      title: 'Time Expander Blitz',
      titleGe: pTime.nameGe,
      description: '+45 minutes buffer and prevents haste penalties on all quests.',
      badge: '-25% Off',
      badgeColor: 'bg-rose-500 text-white',
      originalPrice: pTime.price,
      price: Math.round(pTime.price * 0.75),
      quantity: 1,
      rarity: 'common',
      visualEmoji: pTime.iconEmoji,
      powerUpData: pTime,
    },
    // 3. Featured Common/Rare Frame
    {
      id: `${dateStr}_deal_frame1`,
      type: 'frame',
      itemId: frame1.id,
      title: frame1.name,
      titleGe: frame1.nameGe,
      description: frame1.description,
      badge: 'Popular',
      badgeColor: 'bg-amber-500 text-white',
      originalPrice: frame1.price,
      price: Math.round(frame1.price * 0.8),
      quantity: 1,
      rarity: frame1.rarity,
      visualEmoji: frame1.badgeEmoji,
      frameData: frame1,
    },
    // 4. Double XP Booster
    {
      id: `${dateStr}_deal_xp`,
      type: 'power_up',
      itemId: pXp.id,
      title: '2x XP Surge Booster',
      titleGe: pXp.nameGe,
      description: 'Double XP reward for 12 hours on all finished quests and dares.',
      badge: 'Hot Deal',
      badgeColor: 'bg-orange-500 text-white',
      originalPrice: pXp.price,
      price: Math.round(pXp.price * 0.85),
      quantity: 1,
      rarity: 'rare',
      visualEmoji: pXp.iconEmoji,
      powerUpData: pXp,
    },
    // 5. Rare Frame Deal
    {
      id: `${dateStr}_deal_frame2`,
      type: 'frame',
      itemId: frame2.id,
      title: frame2.name,
      titleGe: frame2.nameGe,
      description: frame2.description,
      badge: 'Limited',
      badgeColor: 'bg-purple-600 text-white',
      originalPrice: frame2.price,
      price: Math.round(frame2.price * 0.85),
      quantity: 1,
      rarity: frame2.rarity,
      visualEmoji: frame2.badgeEmoji,
      frameData: frame2,
    },
    // 6. Epic Deal (Ultimate Booster or Epic Frame)
    {
      id: `${dateStr}_deal_epic`,
      type: 'power_up',
      itemId: pUlt.id,
      title: 'Ultimate Booster Cache',
      titleGe: pUlt.nameGe,
      description: '24-hour quadruple aura: +45m blitz grace, 2x XP, and 2x Coins!',
      badge: 'Special',
      badgeColor: 'bg-gradient-to-r from-purple-600 to-rose-600 text-white',
      originalPrice: pUlt.price,
      price: Math.round(pUlt.price * 0.8),
      quantity: 1,
      rarity: 'epic',
      visualEmoji: pUlt.iconEmoji,
      powerUpData: pUlt,
    },
  ];
}

/**
 * Mystery Pack Drops calculation.
 */
export function rollCosmeticsPack(): AvatarFrame {
  const rates = getGachaDropRates().cosmetics;
  const roll = Math.random() * 100;
  let targetRarity: FrameRarity = 'common';

  const commonLimit = rates.common;
  const rareLimit = commonLimit + rates.rare;
  const epicLimit = rareLimit + rates.epic;

  if (roll < commonLimit) targetRarity = 'common';
  else if (roll < rareLimit) targetRarity = 'rare';
  else if (roll < epicLimit) targetRarity = 'epic';
  else targetRarity = 'legendary';

  const pool = AVATAR_FRAMES.filter((f) => f.rarity === targetRarity);
  return pool[Math.floor(Math.random() * pool.length)] || AVATAR_FRAMES[0];
}

export function rollMegaCosmeticsPack(): AvatarFrame {
  const rates = getGachaDropRates().mega_cosmetics;
  const roll = Math.random() * 100;
  let targetRarity: FrameRarity = 'common';

  const commonLimit = rates.common;
  const rareLimit = commonLimit + rates.rare;
  const epicLimit = rareLimit + rates.epic;

  if (roll < commonLimit) targetRarity = 'common';
  else if (roll < rareLimit) targetRarity = 'rare';
  else if (roll < epicLimit) targetRarity = 'epic';
  else targetRarity = 'legendary';

  const pool = AVATAR_FRAMES.filter((f) => f.rarity === targetRarity);
  return pool[Math.floor(Math.random() * pool.length)] || AVATAR_FRAMES[0];
}

export function rollPowerUpPack(): PowerUpItem {
  const rates = getGachaDropRates().power_up;
  const roll = Math.random() * 100;

  const timeLimit = rates.time_expander;
  const xpLimit = timeLimit + rates.xp_booster;
  const coinLimit = xpLimit + rates.coin_booster;

  if (roll < timeLimit) return getPowerUpById('time_expander') || POWER_UP_CATALOG[0];
  if (roll < xpLimit) return getPowerUpById('xp_booster') || POWER_UP_CATALOG[1];
  if (roll < coinLimit) return getPowerUpById('coin_booster') || POWER_UP_CATALOG[2];
  return getPowerUpById('ultimate_booster') || POWER_UP_CATALOG[3];
}

/**
 * Rolls multiple power-ups simultaneously for the multi-item booster pack.
 */
export function rollPowerUpPackMulti(count: number = 3): PowerUpItem[] {
  const results: PowerUpItem[] = [];
  for (let i = 0; i < count; i++) {
    results.push(rollPowerUpPack());
  }
  return results;
}

/**
 * Rolls multiple cosmetic frames simultaneously for the Mega Cosmetics booster pack.
 */
export function rollMegaCosmeticsPackMulti(count: number = 3): AvatarFrame[] {
  const results: AvatarFrame[] = [];
  for (let i = 0; i < count; i++) {
    results.push(rollMegaCosmeticsPack());
  }
  return results;
}
