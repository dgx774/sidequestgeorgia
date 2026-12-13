import { AvatarFrame, PresetAvatar, FrameRarity } from '../types';

/**
 * Curated Preset Avatars embodying iconic Georgian cultural wanderers.
 */
export const PRESET_AVATARS: PresetAvatar[] = [
  {
    id: 'scout',
    name: 'Tbilisi Balcony Scout',
    title: 'Sololaki Courier',
    emoji: '🏛️',
    bgGradient: 'from-[#F4A261] to-[#E07A5F]',
    description: 'Expert on 19th-century carved verandas, secret courtyards, and cat sanctums.'
  },
  {
    id: 'shepherd',
    name: 'Tushetian Mountain Nomad',
    title: 'Highland Shepherd',
    emoji: '🏔️',
    bgGradient: 'from-[#81B29A] to-[#3D405B]',
    description: 'Brave explorer traversing Caucasus crests with felt hat and sheep wool cloak.'
  },
  {
    id: 'artist',
    name: 'Bohemian Vera Painter',
    title: 'Pirosmani Apprentice',
    emoji: '🎨',
    bgGradient: 'from-[#E76F51] to-[#9B5DE5]',
    description: 'Carrying oilcloth and charcoal to sketch cobblestones and feasts.'
  },
  {
    id: 'cellar',
    name: 'Kakhetian Kvevri Master',
    title: 'Ancient Cellarer',
    emoji: '🍇',
    bgGradient: 'from-[#9B2226] to-[#AE2012]',
    description: 'Guardian of 8,000-year subterranean amber wine traditions.'
  },
  {
    id: 'sailor',
    name: 'Batumi Black Sea Seafarer',
    title: 'Port Navigator',
    emoji: '⚓',
    bgGradient: 'from-[#0077B6] to-[#0096C7]',
    description: 'Chasing dolphin pods and morning sea breeze along the Adjara coast.'
  },
  {
    id: 'argonaut',
    name: 'Colchis Golden Argonaut',
    title: 'Relic Hunter',
    emoji: '👑',
    bgGradient: 'from-[#F9BC60] to-[#E76F51]',
    description: 'Seeking ancient golden treasures across the Rioni river shallows.'
  },
  {
    id: 'whisperer',
    name: 'Old City Cat Whisperer',
    title: 'Guardian of Felines',
    emoji: '🐈',
    bgGradient: 'from-[#F4A261] to-[#F2CC8F]',
    description: 'Beloved by every courtyard queen and car-hood monarch in Georgia.'
  },
  {
    id: 'tamada',
    name: 'Supreme Tamada of the Feast',
    title: 'Toastmaster General',
    emoji: '🍷',
    bgGradient: 'from-[#6B2D5C] to-[#E07A5F]',
    description: 'Unmatched in eloquence, horn-lifting prowess, and hospitality.'
  }
];

/**
 * Avatar Frames available in the Coin Shop across 4 rarity tiers.
 * Each frame features tailored tactile clay styling, radiant glow, or animated rings.
 */
export const AVATAR_FRAMES: AvatarFrame[] = [
  // ----------------------------------------------------
  // COMMON RARITY (80 - 120 Coins) - Standard Clay Finishes
  // ----------------------------------------------------
  {
    id: 'frame_terracotta',
    name: 'Terracotta Clay Rim',
    nameGe: 'თიხის რგოლი',
    description: 'Warm baked clay with an authentic hand-smoothed rim.',
    rarity: 'common',
    price: 80,
    badgeEmoji: '🏺',
    culturalLore: 'Fired in traditional Georgian pottery kilns from the red earth of Shrosha.',
    borderStyle: 'border-[5px] border-[#D46247] shadow-[inset_0_2px_4px_rgba(0,0,0,0.25),0_3px_6px_rgba(212,98,71,0.35)]',
    glowColor: '#E07A5F'
  },
  {
    id: 'frame_mtkvari_stone',
    name: 'Mtkvari River Pebble',
    nameGe: 'მტკვრის კენჭი',
    description: 'Smooth, polished basalt river slate from the canyon gorges.',
    rarity: 'common',
    price: 100,
    badgeEmoji: '🪨',
    culturalLore: 'Tumbled smooth by centuries of rushing spring currents through the capital canyon.',
    borderStyle: 'border-[5px] border-[#6C757D] shadow-[inset_0_2px_4px_rgba(0,0,0,0.3),0_3px_6px_rgba(108,117,125,0.35)]',
    glowColor: '#6C757D'
  },
  {
    id: 'frame_kakheti_vine',
    name: 'Kakhetian Grapevine',
    nameGe: 'ვაზის რტო',
    description: 'Sage green earthy frame inspired by budding Alazani vines.',
    rarity: 'common',
    price: 120,
    badgeEmoji: '🌿',
    culturalLore: 'A tribute to the sacred grapevine, the eternal motif of Georgian resilience.',
    borderStyle: 'border-[5px] border-[#588157] shadow-[inset_0_2px_4px_rgba(0,0,0,0.25),0_3px_8px_rgba(88,129,87,0.35)]',
    glowColor: '#81B29A'
  },

  // ----------------------------------------------------
  // RARE RARITY (220 - 320 Coins) - Artisan Handcrafted
  // ----------------------------------------------------
  {
    id: 'frame_gilded_kvevri',
    name: 'Gilded Kvevri Relic',
    nameGe: 'მოოქროვილი ქვევრი',
    description: 'Earthenware coated with burnished gold leaf and beeswax luster.',
    rarity: 'rare',
    price: 240,
    badgeEmoji: '🍯',
    culturalLore: 'Used by royal winemakers to mature reserve vintages buried deep underground.',
    borderStyle: 'border-[6px] border-[#DDA15E] shadow-[inset_0_2px_5px_rgba(0,0,0,0.3),0_4px_12px_rgba(221,161,94,0.5)]',
    glowColor: '#DDA15E',
    sparkleEffect: true
  },
  {
    id: 'frame_sololaki_wood',
    name: 'Sololaki Carved Portal',
    nameGe: 'სოლოლაკის ჩუქურთმა',
    description: 'Deep walnut wood with hand-chiseled Art Nouveau ornamental spirals.',
    rarity: 'rare',
    price: 280,
    badgeEmoji: '🚪',
    culturalLore: 'Modeled after the preserved 1890s master portals along Lado Asatiani Street.',
    borderStyle: 'border-[6px] border-[#7F4F24] shadow-[inset_0_3px_6px_rgba(0,0,0,0.4),0_4px_10px_rgba(127,79,36,0.45)]',
    glowColor: '#A68A64'
  },
  {
    id: 'frame_adjarian_wave',
    name: 'Black Sea Azure Wave',
    nameGe: 'შავი ზღვის ტალღა',
    description: 'Deep oceanic turquoise with sea-foam ripples and nautical crests.',
    rarity: 'rare',
    price: 320,
    badgeEmoji: '🌊',
    culturalLore: 'Infused with the salt breeze and sunset reflections of the Batumi coast.',
    borderStyle: 'border-[6px] border-[#0077B6] shadow-[inset_0_2px_5px_rgba(0,0,0,0.3),0_4px_14px_rgba(0,119,182,0.45)]',
    glowColor: '#00B4D8'
  },

  // ----------------------------------------------------
  // EPIC RARITY (480 - 650 Coins) - Glowing & Shimmering
  // ----------------------------------------------------
  {
    id: 'frame_colchis_gold',
    name: 'Colchis Golden Fleece',
    nameGe: 'კოლხეთის ოქროს საწმისი',
    description: 'Shimmering radiant gold frame evoking the ancient Colchis treasures.',
    rarity: 'epic',
    price: 500,
    badgeEmoji: '✨',
    culturalLore: 'According to myth, King Aeëtes guarded this radiant treasure at the edge of the known world.',
    borderStyle: 'border-[6px] border-[#F4A261] shadow-[0_0_18px_rgba(244,162,97,0.7),inset_0_2px_6px_rgba(255,255,255,0.6)] animate-pulse',
    glowColor: '#E9C46A',
    sparkleEffect: true,
    animatedRing: true
  },
  {
    id: 'frame_sulfur_aurora',
    name: 'Sulfur Canyon Aurora',
    nameGe: 'გოგირდის ნათება',
    description: 'Mystical thermal mineral emerald and turquoise vapor glow.',
    rarity: 'epic',
    price: 580,
    badgeEmoji: '♨️',
    culturalLore: 'Inspired by the warm healing waters discovered by King Vakhtang Gorgasali.',
    borderStyle: 'border-[6px] border-[#2A9D8F] shadow-[0_0_20px_rgba(42,157,143,0.75),inset_0_2px_6px_rgba(255,255,255,0.5)]',
    glowColor: '#2A9D8F',
    animatedRing: true
  },
  {
    id: 'frame_kazbegi_frost',
    name: 'Kazbegi Glacial Frost',
    nameGe: 'ყაზბეგის მყინვარი',
    description: 'Crystalline arctic blue ice ring with sparkling frost needles.',
    rarity: 'epic',
    price: 650,
    badgeEmoji: '❄️',
    culturalLore: 'Forged from the perennial snowfields of Mount Kazbek (Mkinvartsveri).',
    borderStyle: 'border-[6px] border-[#90E0EF] shadow-[0_0_22px_rgba(144,224,239,0.8),inset_0_2px_6px_rgba(255,255,255,0.8)]',
    glowColor: '#CAF0F8',
    sparkleEffect: true
  },

  // ----------------------------------------------------
  // LEGENDARY RARITY (950 - 1200 Coins) - Animated Mythic
  // ----------------------------------------------------
  {
    id: 'frame_dragonfire',
    name: 'St. George Dragonfire',
    nameGe: 'წმინდა გიორგის ცეცხლი',
    description: 'Blazing dragonfire border with animated crimson and gold embers.',
    rarity: 'legendary',
    price: 950,
    badgeEmoji: '🐉',
    culturalLore: 'Symbol of the golden knight vanquishing the serpent atop Freedom Square.',
    borderStyle: 'border-[7px] border-[#E63946] shadow-[0_0_25px_rgba(230,57,70,0.85),inset_0_3px_8px_rgba(255,214,10,0.7)] animate-pulse',
    glowColor: '#FF4D6D',
    sparkleEffect: true,
    animatedRing: true
  },
  {
    id: 'frame_tbilisi_twilight',
    name: 'Tbilisi Twilight Neon',
    nameGe: 'თბილისური ბინდი',
    description: 'Luminous shifting neon violet-to-sunset gradient with celestial energy.',
    rarity: 'legendary',
    price: 1200,
    badgeEmoji: '🌌',
    culturalLore: 'Capturing the bohemian magic when the sulfur domes and funicular glow against the night sky.',
    borderStyle: 'border-[7px] border-[#9B5DE5] shadow-[0_0_28px_rgba(155,93,229,0.9),inset_0_3px_8px_rgba(241,91,181,0.7)]',
    glowColor: '#F15BB5',
    sparkleEffect: true,
    animatedRing: true
  }
];

/**
 * All milestone titles that can be earned and equipped.
 */
export const ALL_PLAYER_TITLES = [
  { id: 't_novice', title: 'Novice Tbilisi Wanderer', minLevel: 1, desc: 'Starting title for new wanderers' },
  { id: 't_scout', title: 'Courtyard Balcony Scout', minLevel: 2, desc: 'Mastered the hidden courtyards of Sololaki' },
  { id: 't_raider', title: 'Dry Bridge Antique Raider', minLevel: 3, desc: 'A skilled curio hunter on the flea market' },
  { id: 't_khinkali', title: 'Master Khinkali Navigator', minLevel: 4, desc: 'Can sip broth and fold dough without dropping a drop' },
  { id: 't_lord', title: 'Lord of the Old City Alleys', minLevel: 5, desc: 'Known by name across every bohemian veranda' },
  { id: 't_tamada', title: 'Supreme Tamada of the Realm', minLevel: 6, desc: 'Unmatched in eloquence and hospitality' },
  { id: 't_grandmaster', title: 'Grandmaster Wanderer of Georgia', minLevel: 7, desc: 'Legendary explorer of all six Georgian cities' }
];

/**
 * Scaled coin payout calculation based on difficulty, completion speed, and duels.
 */
export function calculateQuestCoins(
  difficulty: 'Easy Breeze' | 'Adventurous' | 'Legendary Dare',
  multiplier: number = 1.0,
  isDuelWon?: boolean
): number {
  let baseCoins = 75;
  if (difficulty === 'Adventurous') baseCoins = 140;
  if (difficulty === 'Legendary Dare') baseCoins = 240;

  // Scale with speed multiplier
  const speedCoins = Math.round(baseCoins * multiplier);

  // Bonus for winning duels
  const duelBonus = isDuelWon ? 80 : 0;

  return speedCoins + duelBonus;
}
