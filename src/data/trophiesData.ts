import { Trophy, PlayerStats, Quest } from '../types';

export const TROPHY_DEFINITIONS: Omit<Trophy, 'unlocked' | 'unlockedAt'>[] = [
  // --- LEVEL MILESTONE TROPHIES (Scaling Rewards) ---
  {
    id: 'lvl_1_kvevri',
    title: 'Terracotta Kvevri Pebble',
    titleGe: 'თიხის ქვევრის ნატეხი',
    description: 'The ancient earthenware talisman given to every aspiring wanderer entering the city gates.',
    lore: 'Georgia has made wine in underground terracotta kvevri vessels for over 8,000 years. This pebble grounds you in the earth of the South Caucasus.',
    tier: 'bronze',
    category: 'level',
    clayShape: 'kvevri',
    colorGradient: 'from-[#D48C70] to-[#A8583B]',
    unlockRequirement: 'Reach Player Level 1',
    requiredLevel: 1,
    isSpecialAchievement: false,
  },
  {
    id: 'lvl_2_balcony',
    title: 'Carved Balcony Medallion',
    titleGe: 'მოჩუქურთმებული აივნის მედალიონი',
    description: 'Forged from weathered cedar and turquoise lacquer, representing the watchful gaze over communal courtyards.',
    lore: 'Tbilisi’s wooden fretwork balconies served as the stage for city life—where toasts were shouted across narrow alleys.',
    tier: 'bronze',
    category: 'level',
    clayShape: 'shield',
    colorGradient: 'from-[#81B29A] to-[#406855]',
    unlockRequirement: 'Reach Player Level 2 (250+ XP)',
    requiredLevel: 2,
    isSpecialAchievement: false,
  },
  {
    id: 'lvl_3_dagger',
    title: 'Silver Dagger of Saarbrücken',
    titleGe: 'ზაარბრიუკენის ვერცხლის ხანჯალი',
    description: 'A miniature antiquarian dagger inlaid with niello silver, discovered beneath a Dry Bridge tapestry.',
    lore: 'Dry Bridge merchants preserve tsarist silver, Soviet dials, and mountain daggers passed down through families.',
    tier: 'silver',
    category: 'level',
    clayShape: 'dagger',
    colorGradient: 'from-[#B0C4DE] to-[#708090]',
    unlockRequirement: 'Reach Player Level 3 (500+ XP)',
    requiredLevel: 3,
    isSpecialAchievement: false,
  },
  {
    id: 'lvl_4_khinkali',
    title: 'Golden Khinkali Scepter',
    titleGe: 'ოქროს ხინკლის კვერთხი',
    description: 'Cast in heavy molten gold with precisely nineteen master dough folds, sealing the sacred broth.',
    lore: 'Master cooks in the mountain highlands fold dough with 19 to 24 pleated ridges. Eating one with cutlery is forbidden by ancient tavern law.',
    tier: 'gold',
    category: 'level',
    clayShape: 'khinkali',
    colorGradient: 'from-[#F4A261] to-[#E76F51]',
    unlockRequirement: 'Reach Player Level 4 (750+ XP)',
    requiredLevel: 4,
    isSpecialAchievement: false,
  },
  {
    id: 'lvl_5_chacha',
    title: 'Obsidian Chacha Decanter',
    titleGe: 'ობსიდიანის ჭაჭის ჭურჭელი',
    description: 'Carved from deep volcanic obsidian glass that glows with an inner violet flame in the moonlight.',
    lore: 'Pure pomace brandy made in Georgian backyards that can warm a traveller caught in an unexpected Caucasus mountain blizzard.',
    tier: 'obsidian',
    category: 'level',
    clayShape: 'chalice',
    colorGradient: 'from-[#4A4E69] to-[#22223B]',
    unlockRequirement: 'Reach Player Level 5 (1,000+ XP)',
    requiredLevel: 5,
    isSpecialAchievement: false,
  },
  {
    id: 'lvl_6_kansi',
    title: 'Grand Tamada Drinking Horn',
    titleGe: 'დიდებული ყანწი',
    description: 'A mammoth mountain goat horn encased in chased silver filigree, fit only for the supreme toastmaster of the realm.',
    lore: 'A Georgian Kansi cannot be set down on the table while it holds wine—the adventurer must drink the entire toast before resting!',
    tier: 'gold',
    category: 'level',
    clayShape: 'horn',
    colorGradient: 'from-[#E9C46A] to-[#D4A373]',
    unlockRequirement: 'Reach Player Level 6 (1,250+ XP)',
    requiredLevel: 6,
    isSpecialAchievement: false,
  },
  {
    id: 'lvl_7_crown',
    title: 'Celestial Svetitskhoveli Crown',
    titleGe: 'სვეტიცხოვლის ციური გვირგვინი',
    description: 'The supreme mythic relic awarded only to grandmasters who have traversed every cobblestone of Georgia.',
    lore: 'Named after the Living Pillar Cathedral of Mtskheta, where royalty was anointed at the confluence of the two sacred rivers.',
    tier: 'celestial',
    category: 'level',
    clayShape: 'crown',
    colorGradient: 'from-[#9B5DE5] to-[#F15BB5]',
    unlockRequirement: 'Reach Player Level 7 (1,500+ XP)',
    requiredLevel: 7,
    isSpecialAchievement: false,
  },

  // --- SPECIAL RARE ACHIEVEMENTS ---
  {
    id: 'rare_cat_monarch',
    title: 'The Cat Monarch Whisperer',
    titleGe: 'ქალაქის კატების მბრძანებელი',
    description: 'Captured photographic tribute to a resident feline resting atop historical balustrades.',
    lore: 'Street cats in Tbilisi hold sovereign diplomatic immunity. Local neighborhood grandmothers ensure their water bowls are filled with fresh mountain water.',
    tier: 'silver',
    category: 'rare',
    clayShape: 'cat',
    colorGradient: 'from-[#F2CC8F] to-[#E07A5F]',
    unlockRequirement: 'Attach photo proof to any street cat objective',
    isSpecialAchievement: true,
  },
  {
    id: 'rare_speed_blitz',
    title: 'Lightning Wanderer of Sololaki',
    titleGe: 'ელვისებური მოხეტიალე',
    description: 'Conquered all quest objectives in under 30 minutes with the maximum 2.0x Blitz Speed multiplier!',
    lore: 'You sprinted through the cobblestones like a mountain courier carrying urgent royal missives.',
    tier: 'gold',
    category: 'speed',
    clayShape: 'shield',
    colorGradient: 'from-[#FFB703] to-[#FB8500]',
    unlockRequirement: 'Complete a full quest in under 30 minutes',
    isSpecialAchievement: true,
  },
  {
    id: 'rare_pirosmani_tableau',
    title: 'Pirosmani Living Masterpiece',
    titleGe: 'ფიროსმანის ცოცხალი ტილო',
    description: 'Struck an authentic deadpan pose replicating Niko Pirosmani’s noble primitivist banquets.',
    lore: 'Pirosmani painted on plain black oilcloth in tavern cellars for wine and food, now celebrated in the world’s greatest museums.',
    tier: 'silver',
    category: 'culture',
    clayShape: 'scroll',
    colorGradient: 'from-[#81B29A] to-[#3D5A4C]',
    unlockRequirement: 'Attach photo proof to a Pirosmani freeze-frame challenge',
    isSpecialAchievement: true,
  },
  {
    id: 'rare_night_owl',
    title: 'Tbilisi Nocturne',
    titleGe: 'თბილისური ნოქტიურნი',
    description: 'Embarked upon and finished a campaign under the shadow of the Night Owls mood.',
    lore: 'When midnight bells ring at Anchiskhati Basilica, Tbilisi’s verandas light up with warm fairy bulbs and nocturnal acoustic guitars.',
    tier: 'obsidian',
    category: 'rare',
    clayShape: 'chalice',
    colorGradient: 'from-[#3A0CA3] to-[#7209B7]',
    unlockRequirement: 'Complete a quest with "Night Owls" mood selected',
    isSpecialAchievement: true,
  },
  {
    id: 'rare_citadel_climber',
    title: 'The Citadel Ascendant',
    titleGe: 'ციტადელის დამპყრობელი',
    description: 'Mastered the steep vertical ascents of Mtatsminda or the Narikala fortress ridge.',
    lore: 'Generations of defenders looked down from Narikala fortress to protect the Silk Road crossing beneath.',
    tier: 'gold',
    category: 'explorer',
    clayShape: 'shield',
    colorGradient: 'from-[#E07A5F] to-[#9E2A2B]',
    unlockRequirement: 'Complete an adventure in Mtatsminda or Betlemi',
    isSpecialAchievement: true,
  },
  {
    id: 'rare_tone_initiate',
    title: 'Subterranean Tone Initiate',
    titleGe: 'თონის მცხობელის შეგირდი',
    description: 'Followed the scent of wood smoke down stone steps to find a clay Tone oven.',
    lore: 'The intense heat of a Georgian tone bakes canoe-shaped shoti bread in under five minutes flat.',
    tier: 'bronze',
    category: 'culture',
    clayShape: 'kvevri',
    colorGradient: 'from-[#DDA15E] to-[#BC6C25]',
    unlockRequirement: 'Check off a Tone oven or Shoti bread objective',
    isSpecialAchievement: true,
  },
  {
    id: 'rare_daredevil_scribe',
    title: 'Daredevil Scribe',
    titleGe: 'ავანტიურისტი მემატიანე',
    description: 'Formulated a custom squad dare, added it to the parchment, and conquered it with friends.',
    lore: 'True adventurers do not merely follow maps; they ink their own wild chapters into the city archives.',
    tier: 'silver',
    category: 'rare',
    clayShape: 'scroll',
    colorGradient: 'from-[#48CAE4] to-[#0077B6]',
    unlockRequirement: 'Add and complete a Custom Squad Dare',
    isSpecialAchievement: true,
  },
  {
    id: 'rare_grand_cartographer',
    title: 'Pan-Tbilisi Cartographer',
    titleGe: 'თბილისის დიდი კარტოგრაფი',
    description: 'Completed expeditions across 4 or more distinct historical neighborhoods.',
    lore: 'From the bathhouses of Abanotubani to the Soviet mosaics of Plekhanov, no alleyway remains uncharted.',
    tier: 'celestial',
    category: 'explorer',
    clayShape: 'crown',
    colorGradient: 'from-[#F72585] to-[#7209B7]',
    unlockRequirement: 'Complete quests in at least 4 distinct districts',
    isSpecialAchievement: true,
  }
];

export function getTrophiesWithStatus(stats: PlayerStats, questHistory: Quest[]): Trophy[] {
  const unlockedSet = new Set(stats.unlockedTrophyIds || []);

  return TROPHY_DEFINITIONS.map(def => {
    let unlocked = unlockedSet.has(def.id);

    // Auto-check level milestones
    if (def.requiredLevel && stats.level >= def.requiredLevel) {
      unlocked = true;
    }

    return {
      ...def,
      unlocked,
    };
  });
}

// Check newly unlocked trophies
export function evaluateTrophyUnlocks(
  stats: PlayerStats,
  questHistory: Quest[],
  justFinishedQuest?: Quest,
  elapsedMinutes?: number
): { updatedTrophyIds: string[]; newlyUnlocked: Trophy[] } {
  const currentSet = new Set(stats.unlockedTrophyIds || []);
  const newlyUnlocked: Trophy[] = [];

  TROPHY_DEFINITIONS.forEach(def => {
    if (currentSet.has(def.id)) return;

    let shouldUnlock = false;

    // 1. Level based
    if (def.requiredLevel && stats.level >= def.requiredLevel) {
      shouldUnlock = true;
    }

    // 2. Speed blitz (< 30 min)
    if (def.id === 'rare_speed_blitz' && elapsedMinutes !== undefined && elapsedMinutes < 30 && justFinishedQuest) {
      shouldUnlock = true;
    }

    // 3. Cat monarch (any cat photo)
    if (def.id === 'rare_cat_monarch') {
      const hasCatPhoto = questHistory.some(q =>
        q.steps.some(s => s.photoUrl && (s.iconName === 'Cat' || s.title.toLowerCase().includes('cat')))
      ) || (justFinishedQuest?.steps.some(s => s.photoUrl && (s.iconName === 'Cat' || s.title.toLowerCase().includes('cat'))));
      if (hasCatPhoto) shouldUnlock = true;
    }

    // 4. Pirosmani tableau
    if (def.id === 'rare_pirosmani_tableau') {
      const hasPirosmani = questHistory.some(q =>
        q.steps.some(s => s.photoUrl && s.title.toLowerCase().includes('pirosmani'))
      ) || (justFinishedQuest?.steps.some(s => s.photoUrl && s.title.toLowerCase().includes('pirosmani')));
      if (hasPirosmani) shouldUnlock = true;
    }

    // 5. Night owl
    if (def.id === 'rare_night_owl') {
      const hasNight = questHistory.some(q => q.mood === 'night') || (justFinishedQuest?.mood === 'night');
      if (hasNight) shouldUnlock = true;
    }

    // 6. Citadel climber
    if (def.id === 'rare_citadel_climber') {
      const citadelDistricts = ['Mtatsminda (Holy Mountain)', 'Betlemi & Kala District'];
      const hasCitadel = questHistory.some(q => citadelDistricts.includes(q.district)) ||
        (justFinishedQuest && citadelDistricts.includes(justFinishedQuest.district));
      if (hasCitadel) shouldUnlock = true;
    }

    // 7. Tone initiate
    if (def.id === 'rare_tone_initiate') {
      const hasTone = questHistory.some(q =>
        q.steps.some(s => s.completed && (s.title.toLowerCase().includes('tone') || s.title.toLowerCase().includes('shoti')))
      ) || (justFinishedQuest?.steps.some(s => s.completed && (s.title.toLowerCase().includes('tone') || s.title.toLowerCase().includes('shoti'))));
      if (hasTone) shouldUnlock = true;
    }

    // 8. Custom daredevil
    if (def.id === 'rare_daredevil_scribe') {
      const hasCustom = questHistory.some(q =>
        q.steps.some(s => s.completed && s.category === 'bonus')
      ) || (justFinishedQuest?.steps.some(s => s.completed && s.category === 'bonus'));
      if (hasCustom) shouldUnlock = true;
    }

    // 9. Pan-Tbilisi cartographer (4+ districts)
    if (def.id === 'rare_grand_cartographer') {
      const allDistricts = new Set(questHistory.map(q => q.district));
      if (justFinishedQuest) allDistricts.add(justFinishedQuest.district);
      if (allDistricts.size >= 4) shouldUnlock = true;
    }

    if (shouldUnlock) {
      currentSet.add(def.id);
      newlyUnlocked.push({
        ...def,
        unlocked: true,
        unlockedAt: new Date().toLocaleDateString(),
      });
    }
  });

  return {
    updatedTrophyIds: Array.from(currentSet),
    newlyUnlocked,
  };
}
