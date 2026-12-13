import { Quest, QuestStep, SquadMood, GeorgiaCity, DuelConfig, StepCategory, QuestTier } from '../types';
import { CITIES_DATA, CityDistrict } from './citiesData';
import { getPreciseQuestCoordinate } from './mapData';
import { getPremiumPool } from './premiumQuestsData';

export const RPG_ARCHETYPES = [
  'Courtyard Cartographer',
  'Balcony Paladin',
  'Bazaar Relic Hunter',
  'Master of the Sacred Broth',
  'Cat Whisperer',
  'Funicular Nomad',
  'Tone Baker Apprentice',
  'Sulfur Alchemist',
  'Black Sea Seafarer',
  'Colchis Golden Argonaut',
  'Kakhetian Wine Knight',
  'Megrelian Elarji Sage'
];

export const ROLLING_STATUS_MESSAGES = [
  'Rolling D20 for City Charisma...',
  'Checking street cat approval ratings...',
  'Calibrating Sulguni radar...',
  'Surveying historical cobblestone courtyards...',
  'Translating ancient Georgian inscriptions...',
  'Consulting with bazaar curio merchants...',
  'Measuring tavern broth steam levels...',
  'Drafting the party adventure parchment...'
];

export const CUSTOM_QUESTS_KEY = 'sidequest_custom_quests';

export function getCustomQuests(): Quest[] {
  try {
    const saved = localStorage.getItem(CUSTOM_QUESTS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function saveCustomQuest(quest: Quest): void {
  try {
    const list = getCustomQuests();
    const existingIndex = list.findIndex((q) => q.id === quest.id);
    if (existingIndex >= 0) {
      list[existingIndex] = quest;
    } else {
      list.unshift(quest);
    }
    localStorage.setItem(CUSTOM_QUESTS_KEY, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to save custom quest:', err);
  }
}

export function deleteCustomQuest(questId: string): void {
  try {
    const list = getCustomQuests().filter((q) => q.id !== questId);
    localStorage.setItem(CUSTOM_QUESTS_KEY, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to delete custom quest:', err);
  }
}

// Sample pre-curated showcase quests across all Georgian cities for CMS inspection
export function getSampleShowcaseQuests(): Quest[] {
  return [
    {
      id: 'showcase_sololaki_relics',
      city: 'tbilisi',
      title: 'The Sololaki Veranda Relics',
      district: 'Sololaki',
      districtGe: 'სოლოლაკი',
      subtitle: 'Art Nouveau portals, wooden fretwork, and hidden cat sanctums',
      rpgArchetype: 'Courtyard Cartographer',
      difficulty: 'Adventurous',
      estimatedTime: '60 mins',
      estimatedBudget: '< 15 GEL / person',
      mood: 'all',
      totalXp: 180,
      rerollsUsed: 0,
      maxRerolls: 1,
      status: 'proposed',
      startedAt: '12:00',
      steps: [
        {
          id: 'step_sol_1',
          category: 'location',
          title: 'Drop In: Gudiashvili Square',
          description: 'Meet beneath the shade trees of Lado Gudiashvili Square.',
          tag: 'Location Drop',
          iconName: 'MapPin',
          completed: false,
          hint: 'Look for the restored 19th-century blue balconies.',
          loreFact: 'One of the oldest squares in Sololaki, favored by poets and painters.',
          xp: 35,
          location: { lat: 41.6922, lng: 44.8016, label: 'Lado Gudiashvili Square' }
        },
        {
          id: 'step_sol_2',
          category: 'hunt',
          title: 'Seek the St. George Fretwork',
          description: 'Find the carved wooden balcony depicting a miniature equestrian relief.',
          tag: 'The Hunt',
          iconName: 'Search',
          completed: false,
          hint: 'Walk toward Asatiani Street.',
          loreFact: 'Sololaki craftsmen carved protective motifs into front entryways.',
          xp: 40,
          location: { lat: 41.6914, lng: 44.8005, label: 'Asatiani Carved Portal' }
        },
        {
          id: 'step_sol_3',
          category: 'oddity',
          title: 'Decode the Russian Imperial Doorplate',
          description: 'Spot an intact pre-1917 Cyrillic brass apartment nameplate on Machabeli.',
          tag: 'The Oddity',
          iconName: 'Eye',
          completed: false,
          hint: 'Near the Writers House of Georgia.',
          loreFact: 'Machabeli was home to prominent 19th-century merchants and nobles.',
          xp: 35,
          location: { lat: 41.6931, lng: 44.7998, label: 'Writers House of Georgia' }
        },
        {
          id: 'step_sol_4',
          category: 'encounter',
          title: 'Courtyard Cat Diplomat',
          description: 'Offer greetings and photograph a resident courtyard feline guardian.',
          tag: 'Squad Dare',
          iconName: 'Compass',
          completed: false,
          hint: 'Peer into open Italian courtyards.',
          loreFact: 'Courtyard cats are revered community members in Old Tbilisi.',
          xp: 35,
          location: { lat: 41.6918, lng: 44.8025, label: 'Sololaki Courtyards' }
        },
        {
          id: 'step_sol_5',
          category: 'tavern',
          title: 'Lagidze Soda & Khachapuri Savor',
          description: 'Order Tarragon (Tarkhuna) and Chocolate craft soda with flaky bread.',
          tag: 'Tavern Reward',
          iconName: 'Utensils',
          completed: false,
          hint: 'Sip slowly and toast the squad.',
          loreFact: 'Mitrofan Lagidze invented natural herbal carbonated water syrups in 1887.',
          xp: 35,
          location: { lat: 41.6938, lng: 44.8012, label: 'Old City Soda Cellar' }
        }
      ]
    },
    {
      id: 'showcase_batumi_breeze',
      city: 'batumi',
      title: 'Black Sea Argonaut Odyssey',
      district: 'Old Batumi',
      districtGe: 'ძველი ბათუმი',
      subtitle: 'Seaside boulevards, copper coffee, and maritime lanterns',
      rpgArchetype: 'Black Sea Seafarer',
      difficulty: 'Easy Breeze',
      estimatedTime: '45 mins',
      estimatedBudget: '< 12 GEL / person',
      mood: 'all',
      totalXp: 160,
      rerollsUsed: 0,
      maxRerolls: 1,
      status: 'proposed',
      startedAt: '12:00',
      steps: [
        {
          id: 'step_bat_1',
          category: 'location',
          title: 'Piazza Square Rally',
          description: 'Gather your adventurers on the mosaic floor of Batumi Piazza.',
          tag: 'Location Drop',
          iconName: 'MapPin',
          completed: false,
          hint: 'Check the central stone stained glass clock tower.',
          loreFact: 'One of the most vibrant open-air public squares on the Adjara coast.',
          xp: 30,
          location: { lat: 41.6496, lng: 41.6433, label: 'Batumi Piazza' }
        },
        {
          id: 'step_bat_2',
          category: 'hunt',
          title: 'Ali & Nino Kinetic Sculpture',
          description: 'Witness the metallic lovers moving into unison by the harbor pier.',
          tag: 'The Hunt',
          iconName: 'Search',
          completed: false,
          hint: 'At the tip of Miracle Park.',
          loreFact: 'Designed by sculptor Tamara Kvesitadze based on Kurban Said’s romance.',
          xp: 35,
          location: { lat: 41.6558, lng: 41.6431, label: 'Ali & Nino Monument' }
        },
        {
          id: 'step_bat_3',
          category: 'tavern',
          title: 'Sand-Brewed Ottoman Coffee',
          description: 'Sip hot Turkish coffee brewed slowly in fiery red sand overlooking the harbor.',
          tag: 'Tavern Reward',
          iconName: 'Utensils',
          completed: false,
          hint: 'Near the port promenade.',
          loreFact: 'Adjara’s port history created a unique sea-coastal coffee culture.',
          xp: 35,
          location: { lat: 41.6512, lng: 41.6445, label: 'Batumi Port Harbor' }
        }
      ]
    }
  ];
}

// Linear Congruential Generator for reproducible duel generation
function createPrng(seed: number) {
  let s = Math.abs(seed) || 12345;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function sample<T>(array: T[], randFn: () => number): T {
  return array[Math.floor(randFn() * array.length)];
}

export function generateQuest(options?: {
  city?: GeorgiaCity;
  districtId?: string;
  mood?: SquadMood;
  duelSeed?: number;
  duelConfig?: DuelConfig;
  difficulty?: 'Easy Breeze' | 'Adventurous' | 'Legendary Dare';
  questTier?: QuestTier;
  stepsCount?: number;
  customQuestTemplate?: Quest;
}): Quest {
  const activeTier: QuestTier = options?.questTier || 'standard';

  if (options?.customQuestTemplate) {
    const freshId = 'quest_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    const stepsCount = options.stepsCount ? Math.min(5, Math.max(1, options.stepsCount)) : options.customQuestTemplate.steps.length;
    const slicedSteps = options.customQuestTemplate.steps.slice(0, stepsCount).map((s, idx) => ({
      ...s,
      id: `${freshId}_step_${idx + 1}`,
      completed: false,
    }));
    return {
      ...options.customQuestTemplate,
      id: freshId,
      questTier: activeTier,
      difficulty: options.difficulty || options.customQuestTemplate.difficulty,
      status: 'proposed',
      startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      steps: slicedSteps,
      totalXp: slicedSteps.reduce((sum, s) => sum + s.xp, 0),
    };
  }

  const cityKey = options?.city || 'tbilisi';
  const city = CITIES_DATA[cityKey] || CITIES_DATA.tbilisi;
  const mood = options?.mood || 'all';

  const randFn = options?.duelSeed !== undefined ? createPrng(options.duelSeed) : Math.random;

  // Select district
  let district: CityDistrict;
  if (options?.districtId) {
    const found = city.districts.find(d => d.id === options.districtId);
    district = found || sample(city.districts, randFn);
  } else {
    district = sample(city.districts, randFn);
  }

  // Select steps from either Rare/Very Niche premium pool or standard city pool
  const premiumPool = getPremiumPool(activeTier, city.id);
  const huntStep = premiumPool ? sample(premiumPool.hunts, randFn) : sample(city.hunts, randFn);
  const oddityStep = premiumPool ? sample(premiumPool.oddities, randFn) : sample(city.oddities, randFn);
  const challengeStep = premiumPool ? sample(premiumPool.challenges, randFn) : sample(city.challenges, randFn);
  const tavernStep = premiumPool ? sample(premiumPool.taverns, randFn) : sample(city.taverns, randFn);

  const questId = options?.duelConfig?.duelRoomId
    ? `duel_${options.duelConfig.duelRoomId}`
    : 'quest_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);

  // Precise GPS coordinate mapper pulling directly from the Real-World Coordinate Dictionary
  const getStepCoord = (category: StepCategory, stepIndex: number, title?: string) => {
    return getPreciseQuestCoordinate(city.id, district.id, category, stepIndex, title);
  };

  const steps: QuestStep[] = [
    {
      id: `${questId}_step_1`,
      category: 'location',
      title: `Drop In: Explore ${district.name}`,
      description: `Rally your squad and enter ${district.name} (${district.nameGe}), ${city.name}. Vibe: ${district.vibe}`,
      tag: 'Location Drop',
      iconName: 'MapPin',
      completed: false,
      hint: district.transportTip,
      loreFact: `Landmarks to watch for: ${district.landmark}.`,
      xp: 35,
      location: getStepCoord('location', 0, district.name)
    },
    {
      id: `${questId}_step_2`,
      category: 'hunt',
      title: huntStep.title,
      description: huntStep.description,
      tag: 'The Hunt',
      iconName: huntStep.iconName,
      completed: false,
      hint: huntStep.hint,
      loreFact: huntStep.lore,
      xp: huntStep.xp,
      location: getStepCoord('hunt', 1, huntStep.title)
    },
    {
      id: `${questId}_step_3`,
      category: 'oddity',
      title: oddityStep.title,
      description: oddityStep.description,
      tag: 'The Oddity',
      iconName: oddityStep.iconName,
      completed: false,
      hint: oddityStep.hint,
      loreFact: oddityStep.lore,
      xp: oddityStep.xp,
      location: getStepCoord('oddity', 2, oddityStep.title)
    },
    {
      id: `${questId}_step_4`,
      category: 'encounter',
      title: challengeStep.title,
      description: challengeStep.description,
      tag: 'Squad Dare',
      iconName: challengeStep.iconName,
      completed: false,
      hint: challengeStep.hint,
      loreFact: challengeStep.lore,
      xp: challengeStep.xp,
      location: getStepCoord('encounter', 3, challengeStep.title)
    },
    {
      id: `${questId}_step_5`,
      category: 'tavern',
      title: tavernStep.title,
      description: tavernStep.description,
      tag: 'Tavern Reward',
      iconName: tavernStep.iconName,
      completed: false,
      hint: tavernStep.hint,
      loreFact: tavernStep.lore,
      xp: tavernStep.xp,
      location: getStepCoord('tavern', 4, tavernStep.title)
    }
  ];

  const finalSteps = options?.stepsCount
    ? steps.slice(0, Math.min(5, Math.max(1, options.stepsCount)))
    : steps;
  const rawTotalXp = finalSteps.reduce((sum, s) => sum + s.xp, 0);
  const totalXp =
    activeTier === 'very_niche'
      ? Math.round(rawTotalXp * 1.15)
      : activeTier === 'rare'
      ? Math.round(rawTotalXp * 1.05)
      : rawTotalXp;

  const titles = premiumPool
    ? premiumPool.titles
    : [
        `The Secrets of ${district.name}`,
        `The ${district.name} Odyssey in ${city.name}`,
        `Cobblestones & Taverns: ${district.name} Chronicle`,
        `The Lost Parchment of ${district.name}`,
        `Expedition: ${district.name} Challenge`,
      ];

  const difficulties: ('Easy Breeze' | 'Adventurous' | 'Legendary Dare')[] =
    activeTier === 'very_niche'
      ? ['Adventurous', 'Legendary Dare', 'Legendary Dare']
      : activeTier === 'rare'
      ? ['Adventurous', 'Adventurous', 'Legendary Dare']
      : ['Easy Breeze', 'Adventurous', 'Adventurous', 'Legendary Dare'];

  const chosenDifficulty = options?.difficulty || sample(difficulties, randFn);

  return {
    id: questId,
    city: city.id,
    title: sample(titles, randFn),
    district: district.name,
    districtGe: district.nameGe,
    subtitle: premiumPool ? sample(premiumPool.subtitles, randFn) : district.vibe,
    rpgArchetype: premiumPool ? sample(premiumPool.archetypes, randFn) : sample(RPG_ARCHETYPES, randFn),
    difficulty: chosenDifficulty,
    questTier: activeTier,
    estimatedTime: activeTier === 'very_niche' ? '60 - 110 mins' : '45 - 90 mins',
    estimatedBudget: '< 15-20 GEL / person',
    mood,
    steps: finalSteps,
    status: 'proposed',
    startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    totalXp,
    rerollsUsed: 0,
    maxRerolls: 1,
    duel: options?.duelConfig
  };
}
