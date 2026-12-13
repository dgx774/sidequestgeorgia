import {
  AuthUser,
  PlayerStats,
  PowerUpType,
  Quest,
  RankedSeasonEntry,
  SeasonArchiveRecord,
  SeasonParticipant,
  SeasonRewardPackage,
  SeasonState,
  SeasonTaskBreakdown,
} from '../types';
import { getSupabaseClient } from './supabaseClient';

export const SEASON_DURATION_DAYS = 30;
export const SEASON_DURATION_MS = SEASON_DURATION_DAYS * 24 * 60 * 60 * 1000;
export const SEASON_STORAGE_PREFIX = 'sq_season_leaderboard_v1';

export const SEASON_POINTS_BY_DIFFICULTY: Record<Quest['difficulty'], number> = {
  'Easy Breeze': 10,
  Adventurous: 30,
  'Legendary Dare': 70,
};

export const SEASON_REWARD_TIERS: SeasonRewardPackage[] = [
  {
    tierId: 'rank_1',
    label: '1st Place · Season Champion',
    rankRangeLabel: '#1',
    xp: 2500,
    coins: 1500,
    powerUps: {
      ultimate_booster: 3,
      xp_booster: 2,
      coin_booster: 2,
      time_expander: 2,
    },
  },
  {
    tierId: 'rank_2',
    label: '2nd Place · Silver Vanguard',
    rankRangeLabel: '#2',
    xp: 1600,
    coins: 1000,
    powerUps: {
      ultimate_booster: 2,
      xp_booster: 2,
      coin_booster: 1,
      time_expander: 1,
    },
  },
  {
    tierId: 'rank_3',
    label: '3rd Place · Bronze Pathfinder',
    rankRangeLabel: '#3',
    xp: 1000,
    coins: 650,
    powerUps: {
      ultimate_booster: 1,
      xp_booster: 1,
      coin_booster: 1,
      time_expander: 1,
    },
  },
  {
    tierId: 'rank_4_50',
    label: 'Top 50 · Season Finisher',
    rankRangeLabel: '#4 – #50',
    xp: 350,
    coins: 200,
    powerUps: {
      xp_booster: 1,
      coin_booster: 1,
      time_expander: 1,
    },
  },
];

export function getSeasonPointsForDifficulty(difficulty: Quest['difficulty']): number {
  return SEASON_POINTS_BY_DIFFICULTY[difficulty] ?? 10;
}

export function getDifficultyBucketKey(
  difficulty: Quest['difficulty']
): keyof SeasonTaskBreakdown {
  if (difficulty === 'Legendary Dare') return 'hard';
  if (difficulty === 'Adventurous') return 'medium';
  return 'easy';
}

export function getRewardTierForRank(rank: number): SeasonRewardPackage | null {
  if (rank <= 0) return null;
  if (rank === 1) return SEASON_REWARD_TIERS[0];
  if (rank === 2) return SEASON_REWARD_TIERS[1];
  if (rank === 3) return SEASON_REWARD_TIERS[2];
  if (rank <= 50) return SEASON_REWARD_TIERS[3];
  return null;
}

export function getTotalPowerUpCount(powerUps: Partial<Record<PowerUpType, number>>): number {
  return Object.values(powerUps).reduce((sum, count) => sum + (count || 0), 0);
}

function getStorageKey(user?: AuthUser | null): string {
  const scope = user?.emailHash?.slice(0, 16) || user?.id || 'local';
  return `${SEASON_STORAGE_PREFIX}_${scope}`;
}

// 50 realistic Georgian rival explorers across Tbilisi, Batumi, Kutaisi, Telavi, Zugdidi & Rustavi.
// Every rival's points strictly equal (easy * 10 + medium * 30 + hard * 70).
interface RivalSeed {
  id: string;
  displayName: string;
  handle: string;
  avatarId: string;
  equippedFrameId: string;
  title: string;
  city: string;
  xp: number;
  breakdown: SeasonTaskBreakdown;
  hoursOffset: number;
}

const RIVAL_SEEDS: RivalSeed[] = [
  { id: 'rival_01', displayName: 'Nino Kvaratskhelia', handle: '@nino_tbilisi', avatarId: 'argonaut', equippedFrameId: 'frame_dragonfire', title: 'Grandmaster Wanderer of Georgia', city: 'Tbilisi', xp: 2480, breakdown: { easy: 8, medium: 9, hard: 7 }, hoursOffset: 18 },
  { id: 'rival_02', displayName: 'Giorgi Maisuradze', handle: '@gio_sololaki', avatarId: 'tamada', equippedFrameId: 'frame_tbilisi_twilight', title: 'Supreme Tamada of the Realm', city: 'Tbilisi', xp: 2140, breakdown: { easy: 6, medium: 8, hard: 6 }, hoursOffset: 24 },
  { id: 'rival_03', displayName: 'Mariam Beridze', handle: '@mariam_batumi', avatarId: 'sailor', equippedFrameId: 'frame_colchis_gold', title: 'Lord of the Old City Alleys', city: 'Batumi', xp: 1920, breakdown: { easy: 7, medium: 7, hard: 5 }, hoursOffset: 31 },
  { id: 'rival_04', displayName: 'Luka Gelashvili', handle: '@luka_kazbegi', avatarId: 'shepherd', equippedFrameId: 'frame_kazbegi_frost', title: 'Master Khinkali Navigator', city: 'Kutaisi', xp: 1740, breakdown: { easy: 6, medium: 7, hard: 4 }, hoursOffset: 38 },
  { id: 'rival_05', displayName: 'Ana Tsiklauri', handle: '@ana_vera', avatarId: 'artist', equippedFrameId: 'frame_sulfur_aurora', title: 'Lord of the Old City Alleys', city: 'Tbilisi', xp: 1620, breakdown: { easy: 5, medium: 6, hard: 4 }, hoursOffset: 44 },
  { id: 'rival_06', displayName: 'Davit Lomidze', handle: '@davit_kakheti', avatarId: 'cellar', equippedFrameId: 'frame_gilded_kvevri', title: 'Dry Bridge Antique Raider', city: 'Telavi', xp: 1510, breakdown: { easy: 7, medium: 7, hard: 3 }, hoursOffset: 49 },
  { id: 'rival_07', displayName: 'Elene Kiknadze', handle: '@elene_rioni', avatarId: 'whisperer', equippedFrameId: 'frame_adjarian_wave', title: 'Dry Bridge Antique Raider', city: 'Kutaisi', xp: 1410, breakdown: { easy: 6, medium: 6, hard: 3 }, hoursOffset: 55 },
  { id: 'rival_08', displayName: 'Sandro Chikovani', handle: '@sandro_mtkvari', avatarId: 'scout', equippedFrameId: 'frame_sololaki_wood', title: 'Dry Bridge Antique Raider', city: 'Tbilisi', xp: 1320, breakdown: { easy: 4, medium: 6, hard: 3 }, hoursOffset: 62 },
  { id: 'rival_09', displayName: 'Salome Abashidze', handle: '@salome_colchis', avatarId: 'argonaut', equippedFrameId: 'frame_colchis_gold', title: 'Dry Bridge Antique Raider', city: 'Batumi', xp: 1250, breakdown: { easy: 7, medium: 4, hard: 3 }, hoursOffset: 66 },
  { id: 'rival_10', displayName: 'Tornike Gagua', handle: '@tornike_samegrelo', avatarId: 'shepherd', equippedFrameId: 'frame_kakheti_vine', title: 'Courtyard Balcony Scout', city: 'Zugdidi', xp: 1180, breakdown: { easy: 5, medium: 4, hard: 3 }, hoursOffset: 71 },
  { id: 'rival_11', displayName: 'Tamari Shengelia', handle: '@tamari_avlabari', avatarId: 'artist', equippedFrameId: 'frame_terracotta', title: 'Courtyard Balcony Scout', city: 'Tbilisi', xp: 1110, breakdown: { easy: 6, medium: 6, hard: 2 }, hoursOffset: 79 },
  { id: 'rival_12', displayName: 'Irakli Nozadze', handle: '@irakli_rustavi', avatarId: 'scout', equippedFrameId: 'frame_mtkvari_stone', title: 'Courtyard Balcony Scout', city: 'Rustavi', xp: 1050, breakdown: { easy: 5, medium: 6, hard: 2 }, hoursOffset: 84 },
  { id: 'rival_13', displayName: 'Keti Kapanadze', handle: '@keti_alazani', avatarId: 'cellar', equippedFrameId: 'frame_gilded_kvevri', title: 'Courtyard Balcony Scout', city: 'Telavi', xp: 980, breakdown: { easy: 4, medium: 6, hard: 2 }, hoursOffset: 90 },
  { id: 'rival_14', displayName: 'Beka Todua', handle: '@beka_zugdidi', avatarId: 'tamada', equippedFrameId: 'frame_sololaki_wood', title: 'Courtyard Balcony Scout', city: 'Zugdidi', xp: 940, breakdown: { easy: 6, medium: 5, hard: 2 }, hoursOffset: 97 },
  { id: 'rival_15', displayName: 'Gvantsa Dadiani', handle: '@gvantsa_dadiani', avatarId: 'whisperer', equippedFrameId: 'frame_adjarian_wave', title: 'Courtyard Balcony Scout', city: 'Zugdidi', xp: 890, breakdown: { easy: 5, medium: 5, hard: 2 }, hoursOffset: 103 },
  { id: 'rival_16', displayName: 'Levan Machavariani', handle: '@levan_chugureti', avatarId: 'scout', equippedFrameId: 'frame_terracotta', title: 'Courtyard Balcony Scout', city: 'Tbilisi', xp: 840, breakdown: { easy: 4, medium: 5, hard: 2 }, hoursOffset: 110 },
  { id: 'rival_17', displayName: 'Nika Kipiani', handle: '@nika_vake', avatarId: 'shepherd', equippedFrameId: 'frame_kakheti_vine', title: 'Courtyard Balcony Scout', city: 'Tbilisi', xp: 790, breakdown: { easy: 3, medium: 5, hard: 2 }, hoursOffset: 116 },
  { id: 'rival_18', displayName: 'Sopho Japaridze', handle: '@sopho_boulevard', avatarId: 'sailor', equippedFrameId: 'frame_adjarian_wave', title: 'Courtyard Balcony Scout', city: 'Batumi', xp: 740, breakdown: { easy: 5, medium: 4, hard: 2 }, hoursOffset: 121 },
  { id: 'rival_19', displayName: 'ZurabChkheidze', handle: '@zurab_imereti', avatarId: 'tamada', equippedFrameId: 'frame_mtkvari_stone', title: 'Courtyard Balcony Scout', city: 'Kutaisi', xp: 700, breakdown: { easy: 4, medium: 4, hard: 2 }, hoursOffset: 127 },
  { id: 'rival_20', displayName: 'Maka Metreveli', handle: '@maka_abanotubani', avatarId: 'whisperer', equippedFrameId: 'frame_sulfur_aurora', title: 'Courtyard Balcony Scout', city: 'Tbilisi', xp: 660, breakdown: { easy: 6, medium: 3, hard: 2 }, hoursOffset: 133 },
  { id: 'rival_21', displayName: 'Giga Kakabadze', handle: '@giga_sioni', avatarId: 'scout', equippedFrameId: 'frame_terracotta', title: 'Courtyard Balcony Scout', city: 'Tbilisi', xp: 620, breakdown: { easy: 5, medium: 3, hard: 2 }, hoursOffset: 140 },
  { id: 'rival_22', displayName: 'Lela Tabidze', handle: '@lela_bagrati', avatarId: 'artist', equippedFrameId: 'frame_sololaki_wood', title: 'Courtyard Balcony Scout', city: 'Kutaisi', xp: 590, breakdown: { easy: 4, medium: 3, hard: 2 }, hoursOffset: 148 },
  { id: 'rival_23', displayName: 'Vano Mikeladze', handle: '@vano_adjaran', avatarId: 'sailor', equippedFrameId: 'frame_mtkvari_stone', title: 'Courtyard Balcony Scout', city: 'Batumi', xp: 560, breakdown: { easy: 6, medium: 5, hard: 1 }, hoursOffset: 155 },
  { id: 'rival_24', displayName: 'Natia Gogichaishvili', handle: '@natia_sighnaghi', avatarId: 'cellar', equippedFrameId: 'frame_kakheti_vine', title: 'Courtyard Balcony Scout', city: 'Telavi', xp: 520, breakdown: { easy: 5, medium: 5, hard: 1 }, hoursOffset: 162 },
  { id: 'rival_25', displayName: 'Temuri Khutsishvili', handle: '@temo_saburtalo', avatarId: 'scout', equippedFrameId: 'frame_terracotta', title: 'Courtyard Balcony Scout', city: 'Tbilisi', xp: 490, breakdown: { easy: 4, medium: 5, hard: 1 }, hoursOffset: 169 },
  { id: 'rival_26', displayName: 'Rusudan Ninidze', handle: '@rusu_fabrika', avatarId: 'artist', equippedFrameId: 'frame_terracotta', title: 'Novice Tbilisi Wanderer', city: 'Tbilisi', xp: 455, breakdown: { easy: 6, medium: 4, hard: 1 }, hoursOffset: 176 },
  { id: 'rival_27', displayName: 'Dato Chkonia', handle: '@dato_piazza', avatarId: 'sailor', equippedFrameId: 'frame_adjarian_wave', title: 'Novice Tbilisi Wanderer', city: 'Batumi', xp: 430, breakdown: { easy: 5, medium: 4, hard: 1 }, hoursOffset: 184 },
  { id: 'rival_28', displayName: 'Khatuna Beria', handle: '@khatuna_enguri', avatarId: 'whisperer', equippedFrameId: 'frame_mtkvari_stone', title: 'Novice Tbilisi Wanderer', city: 'Zugdidi', xp: 405, breakdown: { easy: 4, medium: 4, hard: 1 }, hoursOffset: 192 },
  { id: 'rival_29', displayName: 'Shota Gabunia', handle: '@shota_mtatsminda', avatarId: 'shepherd', equippedFrameId: 'frame_terracotta', title: 'Novice Tbilisi Wanderer', city: 'Tbilisi', xp: 380, breakdown: { easy: 3, medium: 4, hard: 1 }, hoursOffset: 201 },
  { id: 'rival_30', displayName: 'Eka Tsereteli', handle: '@eka_rustaveli', avatarId: 'argonaut', equippedFrameId: 'frame_gilded_kvevri', title: 'Novice Tbilisi Wanderer', city: 'Tbilisi', xp: 350, breakdown: { easy: 5, medium: 3, hard: 1 }, hoursOffset: 210 },
  { id: 'rival_31', displayName: 'Paata Kalandadze', handle: '@paata_guria', avatarId: 'tamada', equippedFrameId: 'frame_kakheti_vine', title: 'Novice Tbilisi Wanderer', city: 'Batumi', xp: 325, breakdown: { easy: 4, medium: 3, hard: 1 }, hoursOffset: 218 },
  { id: 'rival_32', displayName: 'Ia Giorgadze', handle: '@ia_marjanishvili', avatarId: 'artist', equippedFrameId: 'frame_terracotta', title: 'Novice Tbilisi Wanderer', city: 'Tbilisi', xp: 300, breakdown: { easy: 3, medium: 3, hard: 1 }, hoursOffset: 226 },
  { id: 'rival_33', displayName: 'Zaza Kakhidze', handle: '@zaza_garden', avatarId: 'scout', equippedFrameId: 'frame_mtkvari_stone', title: 'Novice Tbilisi Wanderer', city: 'Rustavi', xp: 275, breakdown: { easy: 5, medium: 2, hard: 1 }, hoursOffset: 235 },
  { id: 'rival_34', displayName: 'Nana Sulakvelidze', handle: '@nana_gelati', avatarId: 'whisperer', equippedFrameId: 'frame_terracotta', title: 'Novice Tbilisi Wanderer', city: 'Kutaisi', xp: 250, breakdown: { easy: 4, medium: 2, hard: 1 }, hoursOffset: 244 },
  { id: 'rival_35', displayName: 'Merab Kobakhidze', handle: '@merab_batonistsikhe', avatarId: 'cellar', equippedFrameId: 'frame_kakheti_vine', title: 'Novice Tbilisi Wanderer', city: 'Telavi', xp: 230, breakdown: { easy: 3, medium: 2, hard: 1 }, hoursOffset: 252 },
  { id: 'rival_36', displayName: 'Tea Sharashidze', handle: '@tea_seaport', avatarId: 'sailor', equippedFrameId: 'frame_mtkvari_stone', title: 'Novice Tbilisi Wanderer', city: 'Batumi', xp: 210, breakdown: { easy: 5, medium: 3, hard: 0 }, hoursOffset: 260 },
  { id: 'rival_37', displayName: 'Goga Javakhishvili', handle: '@goga_narikala', avatarId: 'scout', equippedFrameId: 'frame_terracotta', title: 'Novice Tbilisi Wanderer', city: 'Tbilisi', xp: 195, breakdown: { easy: 4, medium: 3, hard: 0 }, hoursOffset: 269 },
  { id: 'rival_38', displayName: 'Tiko Zhvania', handle: '@tiko_botanico', avatarId: 'whisperer', equippedFrameId: 'frame_kakheti_vine', title: 'Novice Tbilisi Wanderer', city: 'Zugdidi', xp: 180, breakdown: { easy: 3, medium: 3, hard: 0 }, hoursOffset: 278 },
  { id: 'rival_39', displayName: 'Mamuka Baramidze', handle: '@mamuka_rioni', avatarId: 'tamada', equippedFrameId: 'frame_terracotta', title: 'Novice Tbilisi Wanderer', city: 'Kutaisi', xp: 165, breakdown: { easy: 5, medium: 2, hard: 0 }, hoursOffset: 288 },
  { id: 'rival_40', displayName: 'Lika Khetsuriani', handle: '@lika_kura', avatarId: 'artist', equippedFrameId: 'frame_mtkvari_stone', title: 'Novice Tbilisi Wanderer', city: 'Rustavi', xp: 150, breakdown: { easy: 4, medium: 2, hard: 0 }, hoursOffset: 296 },
  { id: 'rival_41', displayName: 'Saba Melikidze', handle: '@saba_alazani', avatarId: 'cellar', equippedFrameId: 'frame_terracotta', title: 'Novice Tbilisi Wanderer', city: 'Telavi', xp: 135, breakdown: { easy: 3, medium: 2, hard: 0 }, hoursOffset: 305 },
  { id: 'rival_42', displayName: 'Dodo Kalandia', handle: '@dodo_colchis', avatarId: 'argonaut', equippedFrameId: 'frame_terracotta', title: 'Novice Tbilisi Wanderer', city: 'Zugdidi', xp: 120, breakdown: { easy: 2, medium: 2, hard: 0 }, hoursOffset: 314 },
  { id: 'rival_43', displayName: 'Rezo Akhvlediani', handle: '@rezo_sololaki', avatarId: 'scout', equippedFrameId: 'frame_mtkvari_stone', title: 'Novice Tbilisi Wanderer', city: 'Tbilisi', xp: 105, breakdown: { easy: 4, medium: 1, hard: 0 }, hoursOffset: 325 },
  { id: 'rival_44', displayName: 'Mindia Bakradze', handle: '@mindia_svaneti', avatarId: 'shepherd', equippedFrameId: 'frame_kakheti_vine', title: 'Novice Tbilisi Wanderer', city: 'Kutaisi', xp: 95, breakdown: { easy: 3, medium: 1, hard: 0 }, hoursOffset: 336 },
  { id: 'rival_45', displayName: 'Nino Toidze', handle: '@nino_t_art', avatarId: 'artist', equippedFrameId: 'frame_terracotta', title: 'Novice Tbilisi Wanderer', city: 'Tbilisi', xp: 85, breakdown: { easy: 2, medium: 1, hard: 0 }, hoursOffset: 348 },
  { id: 'rival_46', displayName: 'Tornike Kordzaia', handle: '@toko_rustavi', avatarId: 'scout', equippedFrameId: 'frame_terracotta', title: 'Novice Tbilisi Wanderer', city: 'Rustavi', xp: 75, breakdown: { easy: 4, medium: 0, hard: 0 }, hoursOffset: 360 },
  { id: 'rival_47', displayName: 'Ani Kvaratskhelia', handle: '@ani_coast', avatarId: 'sailor', equippedFrameId: 'frame_mtkvari_stone', title: 'Novice Tbilisi Wanderer', city: 'Batumi', xp: 65, breakdown: { easy: 3, medium: 0, hard: 0 }, hoursOffset: 374 },
  { id: 'rival_48', displayName: 'Vakho Gabriadze', handle: '@vakho_puppet', avatarId: 'whisperer', equippedFrameId: 'frame_terracotta', title: 'Novice Tbilisi Wanderer', city: 'Tbilisi', xp: 55, breakdown: { easy: 2, medium: 0, hard: 0 }, hoursOffset: 388 },
  { id: 'rival_49', displayName: 'Nuka Beroshvili', handle: '@nuka_vine', avatarId: 'cellar', equippedFrameId: 'frame_kakheti_vine', title: 'Novice Tbilisi Wanderer', city: 'Telavi', xp: 40, breakdown: { easy: 1, medium: 0, hard: 0 }, hoursOffset: 402 },
  { id: 'rival_50', displayName: 'Otar Mikelashvili', handle: '@otar_scout', avatarId: 'scout', equippedFrameId: 'frame_terracotta', title: 'Novice Tbilisi Wanderer', city: 'Tbilisi', xp: 25, breakdown: { easy: 1, medium: 0, hard: 0 }, hoursOffset: 420 },
];

export function computePointsFromBreakdown(breakdown: SeasonTaskBreakdown): number {
  return (breakdown.easy || 0) * 10 + (breakdown.medium || 0) * 30 + (breakdown.hard || 0) * 70;
}

function buildRivalParticipants(seasonNumber: number, startedAt: number): SeasonParticipant[] {
  // Slight deterministic variance per season so Season 2/3 rivalries feel fresh while keeping mathematical accuracy
  const seasonBoost = (seasonNumber - 1) % 3;
  return RIVAL_SEEDS.map((seed, idx) => {
    const extraMedium = seasonBoost === 1 && idx % 5 === 0 ? 1 : 0;
    const extraEasy = seasonBoost === 2 && idx % 4 === 0 ? 1 : 0;
    const breakdown: SeasonTaskBreakdown = {
      easy: seed.breakdown.easy + extraEasy,
      medium: seed.breakdown.medium + extraMedium,
      hard: seed.breakdown.hard,
    };
    const points = computePointsFromBreakdown(breakdown);
    return {
      id: seed.id,
      displayName: seed.displayName,
      handle: seed.handle,
      avatarId: seed.avatarId,
      equippedFrameId: seed.equippedFrameId,
      title: seed.title,
      city: seed.city,
      xp: seed.xp + (seasonNumber - 1) * 40,
      points,
      breakdown,
      lastPointAt: startedAt + seed.hoursOffset * 60 * 60 * 1000,
    };
  });
}

function createInitialSeasonState(now = Date.now()): SeasonState {
  // Start Season 1 with a realistic 30-day cycle anchored cleanly from now (full 30 days ahead or preserving initial start)
  const startedAt = now;
  return {
    seasonNumber: 1,
    seasonLabel: 'Season 1 · Golden Argonauts',
    startedAt,
    endsAt: startedAt + SEASON_DURATION_MS,
    userPoints: 0,
    userBreakdown: { easy: 0, medium: 0, hard: 0 },
    userLastPointAt: now,
    archives: [],
  };
}

const SEASON_THEMES = [
  'Golden Argonauts',
  'Sovereign Kvevri',
  'Kazbegi Summit',
  'Sololaki Lanterns',
  'Colchis Tide',
  'Kakheti Harvest',
];

function formatSeasonLabel(seasonNumber: number): string {
  const theme = SEASON_THEMES[(seasonNumber - 1) % SEASON_THEMES.length];
  return `Season ${seasonNumber} · ${theme}`;
}

export function buildRankedLeaderboard(
  state: SeasonState,
  stats: PlayerStats,
  currentUser?: AuthUser | null
): RankedSeasonEntry[] {
  const rivals = buildRivalParticipants(state.seasonNumber, state.startedAt);

  const userDisplayName = stats.displayName || currentUser?.username || 'Ilia Wanderer';
  const rawHandle = (currentUser?.username || userDisplayName)
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const userHandle = `@${rawHandle || 'wanderer'}`;

  const currentUserEntry: SeasonParticipant = {
    id: currentUser?.id || 'current_player',
    displayName: userDisplayName,
    handle: userHandle,
    avatarId: stats.avatarId || 'scout',
    customAvatarUrl: stats.customAvatarUrl,
    equippedFrameId: stats.equippedFrameId || 'frame_terracotta',
    title: stats.title || 'Novice Tbilisi Wanderer',
    xp: stats.xp || 0,
    points: state.userPoints || 0,
    breakdown: state.userBreakdown || { easy: 0, medium: 0, hard: 0 },
    lastPointAt: state.userLastPointAt || state.startedAt,
    isCurrentUser: true,
    city: stats.citiesVisited?.[0] || 'Tbilisi',
  };

  const combined = [...rivals, currentUserEntry].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.xp !== a.xp) return b.xp - a.xp;
    if (a.lastPointAt !== b.lastPointAt) return a.lastPointAt - b.lastPointAt;
    return a.id.localeCompare(b.id);
  });

  return combined.map((entry, idx) => {
    const rank = idx + 1;
    return {
      ...entry,
      rank,
      rewardTier: getRewardTierForRank(rank),
    };
  });
}

function archiveConcludedSeason(
  state: SeasonState,
  stats: PlayerStats,
  currentUser?: AuthUser | null,
  concludedAt = state.endsAt
): SeasonState {
  const ranked = buildRankedLeaderboard(state, stats, currentUser);
  const userEntry = ranked.find((e) => e.isCurrentUser) || ranked[ranked.length - 1];
  const finalRank = userEntry.rank;
  const reward = getRewardTierForRank(finalRank);

  const archiveRecord: SeasonArchiveRecord = {
    id: `season_${state.seasonNumber}_${concludedAt}`,
    seasonNumber: state.seasonNumber,
    seasonLabel: state.seasonLabel,
    startedAt: state.startedAt,
    endedAt: concludedAt,
    finalRank,
    finalPoints: userEntry.points,
    totalParticipants: ranked.length,
    breakdown: { ...state.userBreakdown },
    reward,
    rewardClaimed: !reward,
    topThree: ranked.slice(0, 3).map((r) => ({
      rank: r.rank,
      displayName: r.displayName,
      handle: r.handle,
      points: r.points,
    })),
  };

  const nextSeasonNumber = state.seasonNumber + 1;
  const nextStartedAt = concludedAt;
  return {
    seasonNumber: nextSeasonNumber,
    seasonLabel: formatSeasonLabel(nextSeasonNumber),
    startedAt: nextStartedAt,
    endsAt: nextStartedAt + SEASON_DURATION_MS,
    userPoints: 0,
    userBreakdown: { easy: 0, medium: 0, hard: 0 },
    userLastPointAt: nextStartedAt,
    archives: [archiveRecord, ...(state.archives || [])].slice(0, 12),
  };
}

export function ensureCurrentSeasonActive(
  rawState: SeasonState,
  stats: PlayerStats,
  currentUser?: AuthUser | null
): { state: SeasonState; rolledOver: boolean } {
  const now = Date.now();
  let state = rawState;
  let rolledOver = false;

  // Roll forward cleanly if 30-day cycle has ended (caps catch-up to avoid infinite loops on skewed clocks)
  let safetyCounter = 0;
  while (now >= state.endsAt && safetyCounter < 12) {
    state = archiveConcludedSeason(state, stats, currentUser, state.endsAt);
    rolledOver = true;
    safetyCounter += 1;
  }

  // If still expired (e.g. >1 year gap), snap current cycle cleanly to now
  if (now >= state.endsAt) {
    state = {
      ...state,
      startedAt: now,
      endsAt: now + SEASON_DURATION_MS,
    };
    rolledOver = true;
  }

  return { state, rolledOver };
}

export function saveSeasonState(state: SeasonState, currentUser?: AuthUser | null): void {
  try {
    localStorage.setItem(getStorageKey(currentUser), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export async function syncSeasonStateToSupabase(
  state: SeasonState,
  currentUser?: AuthUser | null
): Promise<boolean> {
  if (!currentUser || currentUser.isDemo) return false;
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const compactPayload = {
      seasonNumber: state.seasonNumber,
      seasonLabel: state.seasonLabel,
      startedAt: state.startedAt,
      endsAt: state.endsAt,
      userPoints: state.userPoints,
      userBreakdown: state.userBreakdown,
      userLastPointAt: state.userLastPointAt,
      archives: state.archives.slice(0, 6),
    };
    const { error } = await client.auth.updateUser({
      data: {
        season_leaderboard: compactPayload,
      },
    });
    return !error;
  } catch {
    return false;
  }
}

export function loadSeasonState(
  stats: PlayerStats,
  currentUser?: AuthUser | null
): SeasonState {
  const key = getStorageKey(currentUser);
  let parsed: SeasonState | null = null;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const candidate = JSON.parse(raw);
      if (
        candidate &&
        typeof candidate.seasonNumber === 'number' &&
        typeof candidate.startedAt === 'number' &&
        typeof candidate.endsAt === 'number'
      ) {
        parsed = {
          seasonNumber: candidate.seasonNumber,
          seasonLabel: candidate.seasonLabel || formatSeasonLabel(candidate.seasonNumber),
          startedAt: candidate.startedAt,
          endsAt: candidate.endsAt,
          userPoints: typeof candidate.userPoints === 'number' ? candidate.userPoints : 0,
          userBreakdown: candidate.userBreakdown || { easy: 0, medium: 0, hard: 0 },
          userLastPointAt: candidate.userLastPointAt || candidate.startedAt,
          archives: Array.isArray(candidate.archives) ? candidate.archives : [],
        };
      }
    }
  } catch {
    parsed = null;
  }

  if (!parsed) {
    parsed = createInitialSeasonState(Date.now());
  }

  const { state } = ensureCurrentSeasonActive(parsed, stats, currentUser);
  saveSeasonState(state, currentUser);
  return state;
}

export function recordQuestSeasonPoints(
  currentState: SeasonState,
  quest: Quest,
  stats: PlayerStats,
  currentUser?: AuthUser | null
): {
  updatedState: SeasonState;
  pointsEarned: number;
  previousRank: number;
  newRank: number;
} {
  const { state: activeState } = ensureCurrentSeasonActive(currentState, stats, currentUser);
  const prevBoard = buildRankedLeaderboard(activeState, stats, currentUser);
  const previousRank = prevBoard.find((e) => e.isCurrentUser)?.rank || prevBoard.length;

  const pointsEarned = getSeasonPointsForDifficulty(quest.difficulty);
  const bucket = getDifficultyBucketKey(quest.difficulty);
  const updatedBreakdown: SeasonTaskBreakdown = {
    easy: activeState.userBreakdown?.easy || 0,
    medium: activeState.userBreakdown?.medium || 0,
    hard: activeState.userBreakdown?.hard || 0,
    [bucket]: (activeState.userBreakdown?.[bucket] || 0) + 1,
  };

  const updatedState: SeasonState = {
    ...activeState,
    userPoints: (activeState.userPoints || 0) + pointsEarned,
    userBreakdown: updatedBreakdown,
    userLastPointAt: Date.now(),
  };

  saveSeasonState(updatedState, currentUser);
  void syncSeasonStateToSupabase(updatedState, currentUser);

  const nextBoard = buildRankedLeaderboard(updatedState, stats, currentUser);
  const newRank = nextBoard.find((e) => e.isCurrentUser)?.rank || nextBoard.length;

  return {
    updatedState,
    pointsEarned,
    previousRank,
    newRank,
  };
}

export function claimSeasonArchiveReward(
  currentState: SeasonState,
  archiveId: string,
  currentUser?: AuthUser | null
): {
  updatedState: SeasonState;
  claimedReward: SeasonRewardPackage | null;
  archive: SeasonArchiveRecord | null;
} {
  const target = (currentState.archives || []).find((a) => a.id === archiveId);
  if (!target || target.rewardClaimed || !target.reward) {
    return { updatedState: currentState, claimedReward: null, archive: null };
  }

  const updatedArchives = currentState.archives.map((a) =>
    a.id === archiveId ? { ...a, rewardClaimed: true, claimedAt: Date.now() } : a
  );

  const updatedState: SeasonState = {
    ...currentState,
    archives: updatedArchives,
  };

  saveSeasonState(updatedState, currentUser);
  void syncSeasonStateToSupabase(updatedState, currentUser);

  return {
    updatedState,
    claimedReward: target.reward,
    archive: target,
  };
}

export function concludeSeasonNowForPreview(
  currentState: SeasonState,
  stats: PlayerStats,
  currentUser?: AuthUser | null
): SeasonState {
  const rolled = archiveConcludedSeason(currentState, stats, currentUser, Date.now());
  saveSeasonState(rolled, currentUser);
  void syncSeasonStateToSupabase(rolled, currentUser);
  return rolled;
}

export function getSeasonCountdownParts(endsAt: number, startedAt: number, now = Date.now()): {
  remainingMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  elapsedPct: number;
  isExpired: boolean;
} {
  const remainingMs = Math.max(0, endsAt - now);
  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const span = Math.max(1, endsAt - startedAt);
  const elapsed = Math.min(span, Math.max(0, now - startedAt));
  const elapsedPct = Math.round((elapsed / span) * 100);

  return {
    remainingMs,
    days,
    hours,
    minutes,
    seconds,
    elapsedPct,
    isExpired: remainingMs <= 0,
  };
}
