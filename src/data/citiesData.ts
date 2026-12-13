import { GeorgiaCity } from '../types';

export interface CityDistrict {
  id: string;
  name: string;
  nameGe: string;
  vibe: string;
  center: { lat: number; lng: number };
  transportTip: string;
  landmark: string;
  zones: {
    name: string;
    lat: number;
    lng: number;
    radiusMeters: number;
    tag: string;
  }[];
}

export interface CityData {
  id: GeorgiaCity;
  name: string;
  nameGe: string;
  regionName: string;
  tagline: string;
  center: { lat: number; lng: number };
  defaultZoom: number;
  badgeEmoji: string;
  districts: CityDistrict[];
  hunts: {
    title: string;
    description: string;
    hint: string;
    lore: string;
    iconName: string;
    xp: number;
  }[];
  oddities: {
    title: string;
    description: string;
    hint: string;
    lore: string;
    iconName: string;
    xp: number;
  }[];
  challenges: {
    title: string;
    description: string;
    hint: string;
    lore: string;
    iconName: string;
    xp: number;
  }[];
  taverns: {
    title: string;
    description: string;
    hint: string;
    lore: string;
    iconName: string;
    xp: number;
  }[];
}

export const CITIES_DATA: Record<GeorgiaCity, CityData> = {
  tbilisi: {
    id: 'tbilisi',
    name: 'Tbilisi',
    nameGe: 'თბილისი',
    regionName: 'Capital Region',
    tagline: 'Bohemian verandas, sulfur canyons & 19th-century courtyards',
    center: { lat: 41.6941, lng: 44.8015 },
    defaultZoom: 15,
    badgeEmoji: '🏛️',
    districts: [
      {
        id: 'sololaki',
        name: 'Sololaki',
        nameGe: 'სოლოლაკი',
        vibe: '19th-century Art Nouveau mansions, crumbling carved doors, secret courtyard galleries & leafy quiet.',
        center: { lat: 41.6880, lng: 44.7990 },
        transportTip: 'Walk 5 mins up from Freedom Square Metro (თავისუფლების მოედანი)',
        landmark: 'Freedom Square & Asatiani Street carved doors',
        zones: [
          { name: 'Freedom Square Portal', lat: 41.6938, lng: 44.8015, radiusMeters: 100, tag: 'Gateway' },
          { name: 'Lado Asatiani Heritage Doors', lat: 41.6880, lng: 44.7990, radiusMeters: 120, tag: 'Art Nouveau Doors' },
          { name: 'Tabidze Bohemian Courtyards', lat: 41.6912, lng: 44.7998, radiusMeters: 110, tag: 'Communal Balconies' },
          { name: 'Gudiashvili Artisan Alley', lat: 41.6925, lng: 44.8005, radiusMeters: 115, tag: 'Curio Vendors' },
          { name: 'Machabeli Wine Cellars', lat: 41.6920, lng: 44.7975, radiusMeters: 90, tag: 'Tavern Spots' }
        ]
      },
      {
        id: 'vera',
        name: 'Vera',
        nameGe: 'ვერა',
        vibe: 'Steep cobblestone inclines, vine-shaded verandas, hidden wine nooks and cozy artist workshops.',
        center: { lat: 41.7070, lng: 44.7930 },
        transportTip: '5 mins walk from Rustaveli Metro towards the hills',
        landmark: 'Barnovi Street & Vera Park',
        zones: [
          { name: 'Barnovi Hillside Overlook', lat: 41.7070, lng: 44.7930, radiusMeters: 110, tag: 'Hill Alleys' },
          { name: 'Kiacheli Food & Wine Alley', lat: 41.7058, lng: 44.7910, radiusMeters: 95, tag: 'Tavern Alley' },
          { name: 'Gogebashvili Steps', lat: 41.7065, lng: 44.7915, radiusMeters: 120, tag: 'Viewpoints' },
          { name: 'Vera Park Shaded Garden', lat: 41.7095, lng: 44.7885, radiusMeters: 130, tag: 'Green Pavilion' },
          { name: 'Chovelidze Artisan Corner', lat: 41.7082, lng: 44.7865, radiusMeters: 115, tag: 'Secret Balconies' }
        ]
      },
      {
        id: 'chugureti',
        name: 'Chugureti / Plekhanov',
        nameGe: 'ჩუღურეთი',
        vibe: 'Industrial-chic courtyards, Soviet mosaics, Fabrika creative cluster, and Persian-influenced balconies.',
        center: { lat: 41.7090, lng: 44.7990 },
        transportTip: 'Marjanishvili Metro (მარჯანიშვილი) exit left',
        landmark: 'Marjanishvili Square, Fabrika & Aghmashenebeli avenue',
        zones: [
          { name: 'Marjanishvili Central Plaza', lat: 41.7090, lng: 44.7990, radiusMeters: 100, tag: 'Metro Plaza' },
          { name: 'Fabrika Courtyard Oasis', lat: 41.7098, lng: 44.8035, radiusMeters: 120, tag: 'Artistic Commons' },
          { name: 'Tsinamdzgvrishvili Mosaic Lane', lat: 41.7125, lng: 44.8040, radiusMeters: 125, tag: 'Vintage Relics' },
          { name: 'Marjanishvili Basement Bakeries', lat: 41.7080, lng: 44.8015, radiusMeters: 85, tag: 'Tone Ovens' },
          { name: 'Aghmashenebeli Grand Colonnade', lat: 41.7115, lng: 44.8005, radiusMeters: 130, tag: 'Pedestrian Boulevard' }
        ]
      },
      {
        id: 'betlemi',
        name: 'Betlemi & Kala District',
        nameGe: 'ბეთლემი / კალა',
        vibe: 'Spiral wooden stairs cascading down the Narikala cliff, fig trees, carved blue railings and cat sanctuaries.',
        center: { lat: 41.6888, lng: 44.8055 },
        transportTip: 'Climb Betlemi stairs from Gudiashvili Square',
        landmark: 'Upper Betlemi Church & Zoroastrian Ateshgah',
        zones: [
          { name: 'Betlemi Spiral Staircase Ridge', lat: 41.6880, lng: 44.8048, radiusMeters: 130, tag: 'Cliffside Stairs' },
          { name: 'Ateshgah Zoroastrian Alley', lat: 41.6875, lng: 44.8062, radiusMeters: 110, tag: 'Ancient Temple' },
          { name: 'Gudiashvili Border Verandas', lat: 41.6895, lng: 44.8060, radiusMeters: 120, tag: 'Lace Balconies' },
          { name: 'Narikala Lower Fortress Path', lat: 41.6872, lng: 44.8078, radiusMeters: 140, tag: 'Ancient Citadel' },
          { name: 'Bakhvi Cobblestone Slope', lat: 41.6888, lng: 44.8040, radiusMeters: 115, tag: 'Fig Tree Nook' }
        ]
      },
      {
        id: 'drybridge',
        name: 'Dry Bridge & Saarbrücken',
        nameGe: 'მშრალი ხიდი',
        vibe: 'Legendary flea market bazaar, vinyl records, Soviet cameras, amber beads, silver daggers, and river air.',
        center: { lat: 41.7015, lng: 44.8045 },
        transportTip: 'Walk down from Rustaveli or Freedom Square along the river',
        landmark: 'Dry Bridge flea market & Dedaena Park',
        zones: [
          { name: 'Dry Bridge Curio Rugs', lat: 41.7012, lng: 44.8042, radiusMeters: 140, tag: 'Bizarre Relics' },
          { name: 'Saarbrücken Riverbank Promenade', lat: 41.7028, lng: 44.8065, radiusMeters: 150, tag: 'Bridges & Views' },
          { name: 'Dedaena Shaded Kiosks', lat: 41.7005, lng: 44.8020, radiusMeters: 130, tag: 'Tarhun Sodas' },
          { name: 'Antique Booksellers Row', lat: 41.7018, lng: 44.8030, radiusMeters: 120, tag: 'Vintage Prints' },
          { name: 'Mtkvari Stone Embankment', lat: 41.7022, lng: 44.8052, radiusMeters: 135, tag: 'River Breeze' }
        ]
      }
    ],
    hunts: [
      {
        title: 'The Portal of Ancient Timber',
        description: 'Hunt down the oldest, most dramatic carved wooden door you can spot in the neighborhood. Look for hand-chiseled floral patterns or lion head knockers.',
        hint: 'Peek down side alleys—main streets often got renovated, but side courtyards keep the 1890s craftsmanship alive.',
        lore: 'Many entrance doors were custom-carved by Italian and Persian master craftsmen during the late 19th-century silk boom.',
        iconName: 'DoorOpen',
        xp: 45
      },
      {
        title: 'The Cat Monarch on Duty',
        description: 'Find a resident street cat perched atop a stone wall, car hood, or carved balustrade looking like royalty. Take a respectful photo portrait.',
        hint: 'Check window sills and beneath grape vines. Greet with soft psst-psst.',
        lore: 'Tbilisi street cats are legendary community royalty; local neighbors often name them and leave fresh water out.',
        iconName: 'Cat',
        xp: 40
      },
      {
        title: 'The Spiral Italian Courtyard Stairs',
        description: 'Locate an open inner "Italian Courtyard" (იტალიური ეზო) with wrap-around balconies and an iron or wooden spiral staircase.',
        hint: 'Enter respectfully if gates are open. Say "Gamarjoba" (hello) if you meet a neighbor.',
        lore: 'Communal courtyards were the heartbeat of old Tbilisi where families shared recipes and neighborhood news.',
        iconName: 'Layers',
        xp: 50
      }
    ],
    oddities: [
      {
        title: 'The Curio Merchant Interrogation',
        description: 'Find an outdoor vendor or antique stall. Point to the most bizarre looking item (old dial phone, Soviet badge, brass lens) and ask what year it is from.',
        hint: 'Polite opener: "Gamarjoba, es ra aris?" (Hello, what is this?)',
        lore: 'Antique merchants know the personal history of almost every porcelain teacup and coin on their rugs.',
        iconName: 'HelpCircle',
        xp: 55
      },
      {
        title: 'The Tarhun Green Bubble Challenge',
        description: 'Find a kiosk or soda fountain and order a neon-green Tarhun (tarragon) soda in a glass bottle. Sip and debate the herbal flavor notes.',
        hint: 'Look for "Zedazeni" or "Natakhtari" glass bottles with the vibrant green liquid.',
        lore: 'Tarhun was invented in Georgia in 1887 by pharmacist Mitrofan Lagidze.',
        iconName: 'GlassWater',
        xp: 45
      }
    ],
    challenges: [
      {
        title: 'The Pirosmani Tableau Vivant',
        description: 'Gather your squad and strike a dramatic freeze-frame pose imitating a Niko Pirosmani painting (a noble feast or proud fisherman). Snap the photo!',
        hint: 'Deadpan serious facial expressions and ceremonial posture make this photo legendary.',
        lore: 'Pirosmani was Georgia’s most celebrated primitivist painter, famous for portraying honest feasts on black oilcloth.',
        iconName: 'Camera',
        xp: 50
      },
      {
        title: 'The Georgian Tongue-Twister Duel',
        description: 'Everyone in the squad must attempt to pronounce: "Baqaqi tsqalshi qiqinebs" (The frog croaks in the water).',
        hint: 'The hard "q" sound (ყ) is a guttural stop. The funniest attempt buys the next soft drink!',
        lore: 'Georgian has ejectives—consonants pronounced with a burst of air in the throat.',
        iconName: 'Volume2',
        xp: 45
      }
    ],
    taverns: [
      {
        title: 'The Khinkali Order Protocol',
        description: 'Head into a local tavern (Duqani) or casual basement eatery. Order exactly 3 to 5 khinkali per person. Consume them by biting the corner, sipping the broth, and leaving the handle.',
        hint: 'Budget constraint: Bill under 15 GEL per adventurer! Never use a fork or knife.',
        lore: 'Khinkali broth is created naturally as the spiced beef/pork and herbs steam in sealed dough folds.',
        iconName: 'Utensils',
        xp: 65
      },
      {
        title: 'The Blistering Hot Lobiani Quest',
        description: 'Locate a local corner bakery. Buy a piping hot whole Imeretian or Rachan Lobiani (bean-filled flaky bread). Split it while it steams.',
        hint: 'Budget constraint: Under 8-10 GEL total for the whole party.',
        lore: 'Lobiani is baked with spiced mashed beans and aromatic coriander, producing one of the world’s greatest comfort breads.',
        iconName: 'Coffee',
        xp: 60
      }
    ]
  },

  batumi: {
    id: 'batumi',
    name: 'Batumi',
    nameGe: 'ბათუმი',
    regionName: 'Adjara Coast',
    tagline: 'Black Sea salt air, palm boulevard, Turkish coffee & boat khachapuri',
    center: { lat: 41.6458, lng: 41.6416 },
    defaultZoom: 15,
    badgeEmoji: '🌊',
    districts: [
      {
        id: 'old-batumi',
        name: 'Old Batumi & Piazza',
        nameGe: 'ძველი ბათუმი',
        vibe: 'Cobblestone streets, Italianate Piazza mosaics, Art Nouveau balconies and Turkish coffee aromas.',
        center: { lat: 41.6430, lng: 41.6380 },
        transportTip: 'Walk 3 mins from Batumi Seaport or Europe Square',
        landmark: 'Europe Square Medea Monument & Piazza Square',
        zones: [
          { name: 'Europe Square Medea Monument', lat: 41.6468, lng: 41.6414, radiusMeters: 100, tag: 'Golden Fleece' },
          { name: 'Piazza Mosaic Plaza', lat: 41.6502, lng: 41.6440, radiusMeters: 110, tag: 'Italian Mosaics' },
          { name: 'Kutaisi Street Turkish Quarter', lat: 41.6515, lng: 41.6425, radiusMeters: 90, tag: 'Coffee & Spices' },
          { name: 'Old Batumi Heritage Mansions', lat: 41.6430, lng: 41.6380, radiusMeters: 120, tag: 'Maritime Verandas' },
          { name: 'Retro Sakhachapure Spot', lat: 41.6485, lng: 41.6395, radiusMeters: 90, tag: 'Tavern Haven' }
        ]
      },
      {
        id: 'batumi-boulevard',
        name: 'Seaside Boulevard & Miracle Park',
        nameGe: 'ბათუმის ბულვარი',
        vibe: 'Century-old seaside park, palm trees, bamboo groves, cycling lanes, and the kinetic Ali & Nino statue.',
        center: { lat: 41.6500, lng: 41.6350 },
        transportTip: 'Follow the coastline from the Ferris wheel towards the Lighthouse',
        landmark: 'Batumi Boulevard & Ali & Nino Kinetic Monument',
        zones: [
          { name: 'Batumi Boulevard Summer Colonnade', lat: 41.6500, lng: 41.6350, radiusMeters: 120, tag: 'Promenade' },
          { name: 'Boulevard Century Bamboo Grove', lat: 41.6535, lng: 41.6360, radiusMeters: 100, tag: 'Botanical Shade' },
          { name: 'Ali & Nino Kinetic Monument', lat: 41.6575, lng: 41.6375, radiusMeters: 110, tag: 'Metal Romance' },
          { name: 'Alphabet Tower Spiral', lat: 41.6560, lng: 41.6388, radiusMeters: 125, tag: 'Georgian Script' },
          { name: 'Summer Theatre Wooden Pavilion', lat: 41.6510, lng: 41.6335, radiusMeters: 95, tag: 'Wooden Classicism' }
        ]
      },
      {
        id: 'batumi-port',
        name: 'Port & Fish Market (Balkoni)',
        nameGe: 'ბათუმის პორტი / თევზის ბაზარი',
        vibe: 'Crying gulls, fishing trawlers, fresh Black Sea catch and rustic pier taverns frying red mullet.',
        center: { lat: 41.6525, lng: 41.6530 },
        transportTip: 'Marshrutka #10 along Baku Street to the Fish Market',
        landmark: 'Batumi Fish Market & Harbor Docks',
        zones: [
          { name: 'Fish Market Fresh Catch Slabs', lat: 41.6530, lng: 41.6540, radiusMeters: 110, tag: 'Black Sea Catch' },
          { name: 'Baku Street Maritime Row', lat: 41.6515, lng: 41.6510, radiusMeters: 130, tag: 'Port Docks' },
          { name: 'Chorokhi Estuary View Pier', lat: 41.6540, lng: 41.6555, radiusMeters: 140, tag: 'Seagulls & Waves' },
          { name: 'Old Customs House Gate', lat: 41.6505, lng: 41.6490, radiusMeters: 120, tag: 'Seafarers Nook' },
          { name: 'Harbor Wooden Smokery', lat: 41.6535, lng: 41.6525, radiusMeters: 100, tag: 'Smoked Fish Scent' }
        ]
      }
    ],
    hunts: [
      {
        title: 'The Seaside Anchor or Ships Bell',
        description: 'Find a vintage iron anchor, nautical brass bell, or old ship propeller displayed along the seaside walk or near a port cafe.',
        hint: 'Look near the old lighthouse and harbor promenade.',
        lore: 'Batumi was a free port (Porto Franco) in the late 1800s, exporting Nobel and Rothschild oil across Europe.',
        iconName: 'Compass',
        xp: 45
      },
      {
        title: 'The Palm & Bamboo Silhouette',
        description: 'Locate Batumi Boulevard’s dense green bamboo grove. Take a cinematic squad photo emerging from the emerald stalks.',
        hint: 'Right next to the Summer Theatre, planted in the 1930s.',
        lore: 'Batumi Boulevard was laid out in 1881 by French gardener Michael D’Alfonse.',
        iconName: 'Trees',
        xp: 40
      },
      {
        title: 'The Mosaic Floor of Piazza',
        description: 'Locate the massive hand-laid Italian marble mosaic in the center of Piazza Square and find the maritime dolphin emblem.',
        hint: 'Stand directly in the center and look down at the colored marble tiles.',
        lore: 'The Piazza mosaic is one of the largest figurative marble mosaic works in Europe.',
        iconName: 'Sparkles',
        xp: 50
      }
    ],
    oddities: [
      {
        title: 'The Sand-Brewed Turkish Coffee Trial',
        description: 'Find a traditional cafe in the Old Town where coffee is brewed in a cezve on hot glowing sand. Watch the foam rise and order a cup with cardamom.',
        hint: 'Look around Kutaisi Street or nearby Turkish bakery alleys.',
        lore: 'Batumi has deep historical ties with the Black Sea Ottoman trade routes.',
        iconName: 'Coffee',
        xp: 50
      },
      {
        title: 'The Kinetic Ali & Nino Alignment',
        description: 'Walk to the Ali & Nino metal statue and wait until the two 8-meter rotating statues pass completely through each other. Take a synchronized photo.',
        hint: 'The complete movement cycle takes about 10 minutes.',
        lore: 'Created by Georgian sculptor Tamara Kvesitadze, depicting the love story between an Azerbaijani youth and a Georgian princess.',
        iconName: 'HeartHandshake',
        xp: 55
      }
    ],
    challenges: [
      {
        title: 'The Black Sea Pebble Skip Contest',
        description: 'Head down to the smooth pebble beach. Everyone in the squad gets 3 flat stones: count who can get the most water skips on the sea waves!',
        hint: 'Look for flat, dark slate stones smoothed by the tide.',
        lore: 'Batumi beaches are famous for their polished dark basalt pebbles.',
        iconName: 'Award',
        xp: 45
      },
      {
        title: 'The Golden Fleece Pose at Medea',
        description: 'Stand beneath the statue of Medea holding the Golden Fleece on Europe Square. Strike the triumphant hero stance!',
        hint: 'Ancient Colchis was right here along the Black Sea coast.',
        lore: 'According to Greek mythology, Jason and the Argonauts sailed to the shores of Georgia to find the Golden Fleece.',
        iconName: 'Camera',
        xp: 50
      }
    ],
    taverns: [
      {
        title: 'The Sacred Adjarian Khachapuri Boat',
        description: 'Enter a local tavern or "Sakhachapure" (e.g. Retro or Laguna). Order an authentic boat-shaped Adjarian Khachapuri. Mix the raw egg yolk, butter, and bubbling cheese with your bread crust.',
        hint: 'Eat from the edges inward! Under 14 GEL per adventurer.',
        lore: 'The boat shape represents the fishing boats of Adjara, and the egg yolk represents the sun setting over the Black Sea.',
        iconName: 'Utensils',
        xp: 65
      },
      {
        title: 'The Fresh Black Sea Mullet Feast',
        description: 'Visit the Fish Market stalls: pick fresh red mullet (Barabulka) or Stavrida, have the adjacent wooden cafe fry it golden crisp with lemon.',
        hint: 'Budget constraint: Split a plate under 15 GEL per person.',
        lore: 'Fried barabulka served with tkemali plum sauce is the supreme summer coastal treat.',
        iconName: 'Sun',
        xp: 60
      }
    ]
  },

  kutaisi: {
    id: 'kutaisi',
    name: 'Kutaisi',
    nameGe: 'ქუთაისი',
    regionName: 'Imereti Heartland',
    tagline: 'Ancient capital of Colchis, Rioni white stones, lively bazaar & Lagidze waters',
    center: { lat: 42.2699, lng: 42.7032 },
    defaultZoom: 15,
    badgeEmoji: '👑',
    districts: [
      {
        id: 'old-kutaisi',
        name: 'Historic Center & Colchis Fountain',
        nameGe: 'ძველი ქუთაისი',
        vibe: 'Grand central square, golden Colchis animal fountain, cobblestone cafes and historic opera house.',
        center: { lat: 42.2699, lng: 42.7032 },
        transportTip: 'Center of Kutaisi, Central Square at Colchis Fountain',
        landmark: 'Colchis Fountain & Meskhishvili Theatre',
        zones: [
          { name: 'Colchis Golden Fountain Plaza', lat: 42.2699, lng: 42.7032, radiusMeters: 100, tag: 'Golden Horses' },
          { name: 'Paliashvili & Meskhishvili Colonnade', lat: 42.2685, lng: 42.7070, radiusMeters: 110, tag: 'Opera Steps' },
          { name: 'Pushkin Street Historic Mansions', lat: 42.2675, lng: 42.7040, radiusMeters: 115, tag: 'Artisan Balconies' },
          { name: 'Mtsvane Qvavila Royal Lookout', lat: 42.2715, lng: 42.7090, radiusMeters: 130, tag: 'Royal Lookout' },
          { name: 'Tsereteli Alley Imeretian Cellar', lat: 42.2665, lng: 42.7030, radiusMeters: 90, tag: 'Wine Nook' }
        ]
      },
      {
        id: 'rioni-white-bridge',
        name: 'White Bridge & Riverbank (Tetri Khidi)',
        nameGe: 'თეთრი ხიდი',
        vibe: 'Smooth white river boulders, pedestrian iron bridge, statue of the boy with two hats, river cafes.',
        center: { lat: 42.2715, lng: 42.7001 },
        transportTip: '5 mins walk downhill from the Central Fountain',
        landmark: 'White Bridge & Boy with Hats Bronze Statue',
        zones: [
          { name: 'White Bridge Glass Floor Promenade', lat: 42.2715, lng: 42.7001, radiusMeters: 95, tag: 'Glass Bridge' },
          { name: 'Boy with Two Hats Bronze Statue', lat: 42.2718, lng: 42.7003, radiusMeters: 80, tag: 'Bronze Mascot' },
          { name: 'Kutaisi Vintage Cable Car Station', lat: 42.2720, lng: 42.7018, radiusMeters: 105, tag: 'Cable Car' },
          { name: 'Rioni River White Boulders', lat: 42.2735, lng: 42.6990, radiusMeters: 120, tag: 'Rushing Water' },
          { name: 'Rioni Riverside Teahouse & Khachapuri', lat: 42.2710, lng: 42.7000, radiusMeters: 85, tag: 'River Terrace' }
        ]
      },
      {
        id: 'green-bazaar',
        name: 'Kutaisi Green Bazaar (Mtsvane Bazari)',
        nameGe: 'მწვანე ბაზარი',
        vibe: 'Massive Soviet bas-relief entrance, endless rows of Sulguni cheese, Imeretian saffron, and hanging churchkhela.',
        center: { lat: 42.2655, lng: 42.7020 },
        transportTip: 'Walk south on Rustaveli Street from the fountain',
        landmark: 'Kutaisi Central Market & Copper Facade',
        zones: [
          { name: 'Grand Copper Relief Market Facade', lat: 42.2658, lng: 42.7025, radiusMeters: 110, tag: 'Copper Art' },
          { name: 'Imeretian Cheese Stalls', lat: 42.2650, lng: 42.7015, radiusMeters: 120, tag: 'Fresh Sulguni' },
          { name: 'Churchkhela & Tklapi Rainbow Row', lat: 42.2662, lng: 42.7032, radiusMeters: 125, tag: 'Fruit Leather' },
          { name: 'Spice Sellers Mountain Herb Table', lat: 42.2645, lng: 42.7008, radiusMeters: 115, tag: 'Khmeli Suneli' },
          { name: 'Underground Tone Bread Hatch', lat: 42.2652, lng: 42.7038, radiusMeters: 100, tag: 'Piping Hot Bread' }
        ]
      }
    ],
    hunts: [
      {
        title: 'The Boy with the Two Hats Statue',
        description: 'Locate the whimsical bronze statue of the young boy sitting on the railing of the White Bridge holding two bowler hats.',
        hint: 'Inspired by a famous scene from the 1968 Georgian film "An Extraordinary Exhibition".',
        lore: 'The bronze boy symbolises the poetic, artistic and slightly eccentric spirit of old Kutaisi.',
        iconName: 'Award',
        xp: 45
      },
      {
        title: 'The 30 Golden Colchis Beasts',
        description: 'Walk around the central fountain and find the exact bronze figurine modeled after the 5th-century BC Colchis Golden Lion.',
        hint: 'The statues are enlarged replicas of ancient artifacts found in archaeological digs.',
        lore: 'Colchis goldsmithing from the 5th century BC was so refined that Greek poets called it the Land of Gold.',
        iconName: 'Sparkles',
        xp: 50
      },
      {
        title: 'The Bas-Relief Colossus at the Bazaar',
        description: 'Stand outside the Green Bazaar entrance and photograph the monumental hammered copper wall sculpture depicting Georgian harvest.',
        hint: 'Massive historical art piece covering the entire market front wall.',
        lore: 'A masterpiece of late Soviet Georgian monumental metalcraft.',
        iconName: 'Flame',
        xp: 45
      }
    ],
    oddities: [
      {
        title: 'The Original Lagidze Soda Heritage',
        description: 'Find a vintage soda shop or cafe that serves authentic chocolate or cream syrup Lagidze water with sparkling carbonation.',
        hint: 'Mitrofan Lagidze was born right here in the Imereti region and created his first recipes in Kutaisi in 1887.',
        lore: 'Legend has it the Russian Tsar and later US President Harry Truman specifically requested shipments of Kutaisi Lagidze syrup.',
        iconName: 'GlassWater',
        xp: 50
      },
      {
        title: 'The Imeretian Saffron Sniff Test',
        description: 'Approach a spice vendor in the Green Bazaar: ask them to show you "Zaprana" (Georgian yellow marigold flower petals). Smell the earthy golden aroma.',
        hint: 'Say "Gamarjoba, Imeruli Zaprana maqvs?" (Hello, do you have Imeretian saffron?)',
        lore: 'Unlike Spanish saffron, Georgian saffron is dried petals of marigolds (Tagetes), essential for walnut satsivi sauce.',
        iconName: 'HelpCircle',
        xp: 50
      }
    ],
    challenges: [
      {
        title: 'The White Bridge Glass Floor Dare',
        description: 'Step onto the transparent glass floor panels in the center of the White Bridge and look down at the roaring Rioni river white waters. Squad photo looking down!',
        hint: 'Great test for anyone in the squad with a slight fear of heights!',
        lore: 'The White Bridge was designed in 1872 by military engineer Zezeman.',
        iconName: 'Camera',
        xp: 45
      },
      {
        title: 'The Imeretian Dialect Tongue Twist',
        description: 'Locals in Kutaisi speak Georgian with a musical, rapid-fire cadence. Learn to pronounce the greeting: "Gamarjoba genatsvale, rogor xar?" with full Imeretian melody.',
        hint: 'The inflection goes up at the end with a big friendly smile!',
        lore: 'Kutaisi humor is legendary across Georgia for its sharp wit and cheerful hospitality.',
        iconName: 'Volume2',
        xp: 40
      }
    ],
    taverns: [
      {
        title: 'The Authentic Imeretian Khachapuri Feast',
        description: 'Stop at a cozy cellar tavern or bakery. Order a classic round Imeretian Khachapuri (Imeruli) with stringy, slightly sour fresh Imeretian cheese inside thin dough.',
        hint: 'Under 12 GEL total for the whole pie. Pair with fresh tarragon soda.',
        lore: 'Imereti is the cheese capital of Western Georgia; the local brined cow cheese melts into pure silk.',
        iconName: 'Utensils',
        xp: 60
      },
      {
        title: 'The Clay Pot Lobio in Tkemali Sauce',
        description: 'Order hot red kidney beans (Lobio) cooked in a traditional clay pot (qotsi) with mchadi (cornbread) and pickled pepper.',
        hint: 'Budget constraint: Bill under 14 GEL per adventurer.',
        lore: 'Lobio in clay pots keeps boiling for several minutes even after being taken off the stove.',
        iconName: 'Coffee',
        xp: 65
      }
    ]
  },

  rustavi: {
    id: 'rustavi',
    name: 'Rustavi',
    nameGe: 'რუსთავი',
    regionName: 'Kvemo Kartli',
    tagline: 'Soviet classicist architecture, giant metallurgical heritage & Mtkvari river park',
    center: { lat: 41.5498, lng: 44.9932 },
    defaultZoom: 15,
    badgeEmoji: '⚙️',
    districts: [
      {
        id: 'old-rustavi',
        name: 'Old Rustavi (Kostava & Central Square)',
        nameGe: 'ძველი რუსთავი',
        vibe: 'Stately 1950s neoclassical boulevards, grand colonnades, wide tree-lined avenues, and tranquil residential courtyards.',
        center: { lat: 41.5365, lng: 45.0015 },
        transportTip: 'Take minibus from Didube or Isani Metro in Tbilisi (30 mins)',
        landmark: 'Kostava Street Colonnades & Rustavi Drama Theatre',
        zones: [
          { name: 'Kostava Avenue Colonnade', lat: 41.5372, lng: 45.0020, radiusMeters: 130, tag: 'Neoclassical Columns' },
          { name: 'Rustavi Drama Theatre Plaza', lat: 41.5350, lng: 45.0005, radiusMeters: 140, tag: 'Theatre Steps' },
          { name: 'Old Rustavi Iron Gateways', lat: 41.5385, lng: 45.0035, radiusMeters: 120, tag: 'Wrought Iron' },
          { name: 'Central Boulevard Shaded Benches', lat: 41.5358, lng: 45.0040, radiusMeters: 125, tag: 'Poplar Alley' },
          { name: 'Historic Workers Palace', lat: 41.5340, lng: 44.9990, radiusMeters: 110, tag: 'Soviet Classicism' }
        ]
      },
      {
        id: 'rustavi-park',
        name: 'Rustavi Central Park & River Fortress',
        nameGe: 'რუსთავის ცენტრალური პარკი',
        vibe: 'Sprawling green park along the Mtkvari river, scenic lake, 5th-century fortress ruins, and pedestrian suspension bridge.',
        center: { lat: 41.5540, lng: 45.0080 },
        transportTip: 'Walk through the park entrance from Kostava street',
        landmark: 'Rustavi Central Park Lake Area & Ancient Fortress Ruins',
        zones: [
          { name: 'Rustavi Central Park Lake Area', lat: 41.5540, lng: 45.0080, radiusMeters: 120, tag: 'Park Waters' },
          { name: 'Ancient Rustavi Fortress Ruins', lat: 41.5435, lng: 44.9965, radiusMeters: 130, tag: '5th-Century Citadel' },
          { name: 'Mtkvari Suspension Bridge', lat: 41.5470, lng: 44.9940, radiusMeters: 110, tag: 'River Crossing' },
          { name: 'Pine Forest Running Trail', lat: 41.5460, lng: 44.9975, radiusMeters: 135, tag: 'Woodland Shade' },
          { name: 'Old Amphitheatre Shell', lat: 41.5428, lng: 44.9945, radiusMeters: 95, tag: 'Concrete Acoustics' }
        ]
      },
      {
        id: 'new-rustavi',
        name: 'New Rustavi & Shartava Avenue',
        nameGe: 'ახალი რუსთავი',
        vibe: 'Wide open modern boulevards, car culture hubs, modernist fountains and lively outdoor bakeries.',
        center: { lat: 41.5585, lng: 44.9850 },
        transportTip: 'Take city bus across the main Mtkvari bridge',
        landmark: 'Shartava Square & Rustavi Mall',
        zones: [
          { name: 'Shartava Memorial Square', lat: 41.5580, lng: 44.9855, radiusMeters: 130, tag: 'Modernist Square' },
          { name: 'Friendship Avenue Walkway', lat: 41.5565, lng: 44.9830, radiusMeters: 140, tag: 'Boulevard Cafes' },
          { name: 'Rustavi Cross Viewpoint', lat: 41.5610, lng: 44.9880, radiusMeters: 150, tag: 'City Panorama' },
          { name: 'Modern Tone Bakery Hub', lat: 41.5570, lng: 44.9865, radiusMeters: 110, tag: 'Fresh Bread' },
          { name: 'Sports Palace Concrete Dome', lat: 41.5595, lng: 44.9820, radiusMeters: 125, tag: 'Brutalist Arch' }
        ]
      }
    ],
    hunts: [
      {
        title: 'The Soviet Neoclassical Corinthian Column',
        description: 'Find a residential building with grand decorative plaster columns and floral friezes from the 1950s.',
        hint: 'Kostava Street has some of the finest preserved Soviet classical facades in the Caucasus.',
        lore: 'Architects were brought from Moscow and Leningrad in 1948 to design Rustavi as an ideal garden city for industrial workers.',
        iconName: 'Home',
        xp: 45
      },
      {
        title: 'The 5th-Century Fortress Stones in the Park',
        description: 'Locate the ancient stone masonry of Rustavi Fortress hidden inside the leafy central park.',
        hint: 'Long before modern factories, King Vakhtang Gorgasali fortified Rustavi on the Silk Road.',
        lore: 'Rustavi is one of the oldest settlements in Georgia, mentioned in 4th-century chronicles.',
        iconName: 'Award',
        xp: 50
      },
      {
        title: 'The Industrial Steel Gear Monument',
        description: 'Locate an industrial memorial or gear sculpture celebrating the legendary Rustavi metallurgical craftsmen.',
        hint: 'Look near the entrance to the old industrial district or along the avenue roundabouts.',
        lore: 'The Rustavi Metallurgical Plant produced steel for pipelines and bridges across the entire continent.',
        iconName: 'Flame',
        xp: 45
      }
    ],
    oddities: [
      {
        title: 'The Plane on the Playground Curiosity',
        description: 'Find the famous real retired Yakovlev Yak-40 airplane converted into a kindergarten / play structure in Rustavi.',
        hint: 'Ask any local resident: "Sad aris tviTmfrenavi?" (Where is the airplane?)',
        lore: 'A teacher bought a real airplane and transformed its cockpit into an interactive learning cabin for kids.',
        iconName: 'Sparkles',
        xp: 55
      },
      {
        title: 'The Steelworkers Soda Legend',
        description: 'Find an old-style carbonated water kiosk and order double syrup (pear and tarragon mixed) just like factory workers did in the 1960s.',
        hint: 'Look near the Drama Theatre bus stop.',
        lore: 'Factory workers were given free carbonated soda and mineral water to combat the high furnace heat.',
        iconName: 'GlassWater',
        xp: 45
      }
    ],
    challenges: [
      {
        title: 'The Suspension Bridge Sway Challenge',
        description: 'Walk across the pedestrian suspension bridge over the Mtkvari river. Strike a brave squad pose mid-span while the bridge gently sways.',
        hint: 'Look down at the river current cutting through the red clay banks.',
        lore: 'Connects Old Rustavi with the forest park across the river.',
        iconName: 'Camera',
        xp: 45
      },
      {
        title: 'The Rustavi Speed Walk Duel',
        description: 'Line up along the grand Kostava colonnade and conduct a speed-walking duel for exactly 100 meters without running.',
        hint: 'Heels must stay on the ground! Winner gets the first slice of hot bread.',
        lore: 'Rustavi is home to the Rustavi International Motorpark race track.',
        iconName: 'Volume2',
        xp: 40
      }
    ],
    taverns: [
      {
        title: 'The Giant Kvemo Kartli Shoti & Sulguni Tear',
        description: 'Buy a huge hot crescent shoti bread straight from a wood-fired tone and tear it apart while stuffing thick slices of local salty sulguni cheese inside.',
        hint: 'Under 10 GEL total for the whole squad picnic in the park.',
        lore: 'Kvemo Kartli bakeries make some of the largest, crispest shoti loaves in the country.',
        iconName: 'Utensils',
        xp: 60
      },
      {
        title: 'The Workers Tavern Khinkali Feast',
        description: 'Enter a no-frills local tavern near the old town square. Order a tray of Kalakuri khinkali with chopped coriander and black pepper.',
        hint: 'Budget constraint: Bill strictly under 15 GEL per adventurer.',
        lore: 'Rustavi tavern khinkali is famous for being piping hot with generous spiced broth.',
        iconName: 'Coffee',
        xp: 65
      }
    ]
  },

  zugdidi: {
    id: 'zugdidi',
    name: 'Zugdidi',
    nameGe: 'ზუგდიდი',
    regionName: 'Samegrelo',
    tagline: 'Dadiani Palace dynasty, molten stringy elarji & fiery Megrelian ajika',
    center: { lat: 42.5088, lng: 41.8709 },
    defaultZoom: 15,
    badgeEmoji: '🏰',
    districts: [
      {
        id: 'dadiani-palace',
        name: 'Dadiani Palace & Botanical Gardens',
        nameGe: 'დადიანების სასახლე',
        vibe: 'Neo-Gothic royal palace of the Megrelian princes, majestic botanical park with 200-year-old trees, and tranquil courtyards.',
        center: { lat: 42.5105, lng: 41.8742 },
        transportTip: '10 min walk from Zugdidi Central Boulevard',
        landmark: 'Dadiani Palace Museum & Botanical Park Gates',
        zones: [
          { name: 'Dadiani Royal Palace Courtyard', lat: 42.5105, lng: 41.8742, radiusMeters: 110, tag: 'Gothic Windows' },
          { name: 'Centennial Botanical Oak Alley', lat: 42.5118, lng: 41.8755, radiusMeters: 130, tag: 'Ancient Trees' },
          { name: 'Prince Niko Dadiani Residence Relic', lat: 42.5125, lng: 41.8732, radiusMeters: 100, tag: 'Royal Garden' },
          { name: 'Palace Orangerie Greenhouse Ruins', lat: 42.5098, lng: 41.8775, radiusMeters: 115, tag: 'Exotic Flora' },
          { name: 'Vlakherna Church Portal', lat: 42.5135, lng: 41.8750, radiusMeters: 90, tag: 'Sacred Sanctuary' }
        ]
      },
      {
        id: 'zugdidi-center',
        name: 'Central Boulevard & Clock Tower',
        nameGe: 'ზუგდიდის ცენტრი',
        vibe: 'Wide shaded walking boulevard, Clock Tower, lively coffee terraces, and friendly street chess players.',
        center: { lat: 42.5065, lng: 41.8685 },
        transportTip: 'Main artery of Zugdidi along Zviad Gamsakhurdia Ave',
        landmark: 'Zugdidi Clock Tower & Freedom Square',
        zones: [
          { name: 'Zugdidi Clock Tower Square', lat: 42.5068, lng: 41.8690, radiusMeters: 110, tag: 'Clock Chimes' },
          { name: 'Gamsakhurdia Boulevard Promenade', lat: 42.5050, lng: 41.8675, radiusMeters: 140, tag: 'Platanus Shade' },
          { name: 'Shalva Dadiani Drama Theatre', lat: 42.5080, lng: 41.8705, radiusMeters: 120, tag: 'Theatre Plaza' },
          { name: 'Megrelian Artisanal Teahouse', lat: 42.5042, lng: 41.8660, radiusMeters: 115, tag: 'Tea Fragrance' },
          { name: 'Chess Pavilion in the Park', lat: 42.5055, lng: 41.8698, radiusMeters: 105, tag: 'Street Masters' }
        ]
      },
      {
        id: 'zugdidi-bazaar',
        name: 'Zugdidi Agrarian Bazaar',
        nameGe: 'ზუგდიდის აგრარული ბაზარი',
        vibe: 'Fiery red strings of dry Megrelian pepper, pyramids of smoked Sulguni cheese, fresh mint, and buzzing market banter.',
        center: { lat: 42.5020, lng: 41.8625 },
        transportTip: 'Marshrutka #1 to Bazaar or 10 min walk south',
        landmark: 'Central Agrarian Market Hall',
        zones: [
          { name: 'Megrelian Ajika Spice Row', lat: 42.5022, lng: 41.8630, radiusMeters: 110, tag: 'Fiery Pepper' },
          { name: 'Smoked Sulguni Round Slabs', lat: 42.5015, lng: 41.8620, radiusMeters: 120, tag: 'Smoked Cheese' },
          { name: 'Fresh Georgian Hazelnut Stalls', lat: 42.5030, lng: 41.8640, radiusMeters: 130, tag: 'Samegrelo Nuts' },
          { name: 'Honey & Megrelian Herb Row', lat: 42.5010, lng: 41.8615, radiusMeters: 115, tag: 'Chestnut Honey' },
          { name: 'Tone Bread & Mchadi Corner', lat: 42.5028, lng: 41.8610, radiusMeters: 100, tag: 'Crisp Crust' }
        ]
      }
    ],
    hunts: [
      {
        title: 'The Napoleonic Death Mask Artifact',
        description: 'Spot the historical plaque or museum wing commemorating Napoleon’s death mask preserved in Dadiani Palace.',
        hint: 'One of only three authentic bronze death masks of Napoleon in the world was brought here by Prince Achille Murat.',
        lore: 'Princess Salome Dadiani married Prince Achille Murat (grandson of Napoleon’s sister Caroline), bringing imperial relics to Samegrelo.',
        iconName: 'Award',
        xp: 50
      },
      {
        title: 'The 200-Year-Old Giant Bamboo Grove',
        description: 'Explore Dadiani Botanical Garden and find the towering stand of giant bamboo planted by European botanists in the 1840s.',
        hint: 'Listen for the bamboo hollow stalks knocking together in the breeze.',
        lore: 'Queen Ekaterine Dadiani invited Italian and French master landscape architects to plant rare trees from across the globe.',
        iconName: 'Trees',
        xp: 45
      },
      {
        title: 'The Smoked Sulguni Braid Inspection',
        description: 'Locate a cheese stand in the bazaar with braided smoked Sulguni (Kochebi). Inspect the glossy golden-brown smoke skin.',
        hint: 'Real Megrelian sulguni is smoked with beech and hazelnut wood chips.',
        lore: 'Samegrelo is the birthplace of Sulguni, celebrated for its elastic texture and buttery melt.',
        iconName: 'Sparkles',
        xp: 45
      }
    ],
    oddities: [
      {
        title: 'The Megrelian Ajika Fire Taste',
        description: 'Ask a market vendor to dab a microscopic drop of red Megrelian ajika (chili, garlic, blue fenugreek, coriander) onto a piece of bread and taste it.',
        hint: 'Warning: Megrelian ajika is legendary for intense fiery heat! Have water ready.',
        lore: 'Ajika was invented by Megrelian shepherds as a mineral salt and pepper seasoning.',
        iconName: 'Flame',
        xp: 55
      },
      {
        title: 'The Megrelian Language Greeting',
        description: 'Learn and speak the traditional Megrelian greeting: "Gomordzgua!" (Hello) to a local elder.',
        hint: 'Megrelian (Megruli) is a Kartvelian language closely related to Georgian with an ancient oral storytelling heritage.',
        lore: 'Many proverbs and folk songs in Samegrelo are preserved exclusively in the Megrelian tongue.',
        iconName: 'HelpCircle',
        xp: 50
      }
    ],
    challenges: [
      {
        title: 'The Elarji Cheese Pull Duel',
        description: 'When your pot of hot Elarji arrives, take a wooden spoon, lift the molten cheese-cornmeal porridge as high as possible without breaking the cheese strand. Photograph the record stretch!',
        hint: 'Legendary cooks can stretch the cheese strand over a meter high!',
        lore: 'Elarji consists of coarse cornmeal slowly beaten with copious amounts of fresh Sulguni until it becomes an elastic silk rope.',
        iconName: 'Camera',
        xp: 50
      },
      {
        title: 'The Street Chess Master Stare-Down',
        description: 'Find the chess tables along the central boulevard. Respectfully observe a game or ask the winning grandmaster for a quick tactical tip.',
        hint: 'Samegrelo produced world chess champions including Nona Gaprindashvili.',
        lore: 'Zugdidi parks have a revered tradition of speed chess played over glass bottles of mineral water.',
        iconName: 'Award',
        xp: 45
      }
    ],
    taverns: [
      {
        title: 'The Sacred Molten Elarji & Gebzhalia Feast',
        description: 'Sit at an authentic Megrelian tavern (e.g. Diaroni). Order hot steaming Elarji with fresh Gebzhalia (soft cheese rolls immersed in fresh mint and sour cream).',
        hint: 'Budget constraint: Split among the squad under 15 GEL per adventurer.',
        lore: 'Gebzhalia was served to royalty as a cooling herbal balance to fiery Megrelian dishes.',
        iconName: 'Utensils',
        xp: 65
      },
      {
        title: 'The Spicy Chakhokhbili or Kuchmachi Pan',
        description: 'Order a skillet of bubbling spicy Chakhokhbili chicken or Kuchmachi with pomegranate seeds and freshly ground coriander.',
        hint: 'Eat with warm mchadi cornbread to tame the pepper.',
        lore: 'Spices in Samegrelo were cultivated to preserve meat in the humid subtropical climate.',
        iconName: 'Coffee',
        xp: 60
      }
    ]
  },

  telavi: {
    id: 'telavi',
    name: 'Telavi',
    nameGe: 'თელავი',
    regionName: 'Kakheti Wine Capital',
    tagline: 'King Erekle fortress, 900-year-old plane tree & snowy Caucasus Alazani vista',
    center: { lat: 41.9185, lng: 45.4765 },
    defaultZoom: 15,
    badgeEmoji: '🍇',
    districts: [
      {
        id: 'batonis-tsikhe',
        name: 'Batonis Tsikhe & King Erekle II Castle',
        nameGe: 'ბატონის ციხე',
        vibe: '17th-century royal castle of the King of Kakheti, stone battlements, Persian-influenced royal halls and equestrian statue.',
        center: { lat: 41.9175, lng: 45.4770 },
        transportTip: 'Center of Telavi, right above Erekle II Square',
        landmark: 'King Erekle II Fortress & Equestrian Monument',
        zones: [
          { name: 'Castle Stone Battlements', lat: 41.9178, lng: 45.4775, radiusMeters: 120, tag: 'Royal Fort' },
          { name: 'King Erekle II Equestrian Statue', lat: 41.9170, lng: 45.4760, radiusMeters: 130, tag: 'Heroic Bronze' },
          { name: 'Palace Courtyard Mulberry Trees', lat: 41.9182, lng: 45.4780, radiusMeters: 110, tag: 'Palace Gardens' },
          { name: 'Cholokhashvili Restored Street', lat: 41.9160, lng: 45.4750, radiusMeters: 140, tag: 'Carved Balconies' },
          { name: 'Old Town Defensive Tower Wall', lat: 41.9190, lng: 45.4768, radiusMeters: 125, tag: 'Watchtower' }
        ]
      },
      {
        id: 'giant-plane-tree',
        name: '900-Year-Old Giant Plane Tree & Nadikvari',
        nameGe: '900 წლის ჭადარი / ნადიკვარი',
        vibe: 'Mammoth ancient tree with a 12-meter trunk, sprawling Nadikvari hilltop park, open-air theatre and breathtaking Alazani panorama.',
        center: { lat: 41.9195, lng: 45.4735 },
        transportTip: '5 mins walk along Kostava Street from the fortress',
        landmark: 'The 900-Year-Old Plane Tree (ჭადარი) & Nadikvari Park',
        zones: [
          { name: '900-Year-Old Giant Plane Tree Trunk', lat: 41.9195, lng: 45.4735, radiusMeters: 90, tag: 'Living Giant' },
          { name: 'Nadikvari Park Alazani Valley Lookout', lat: 41.9140, lng: 45.4845, radiusMeters: 140, tag: 'Caucasus Vista' },
          { name: 'Old Water Spring Pavilion', lat: 41.9155, lng: 45.4800, radiusMeters: 95, tag: 'Mountain Spring' },
          { name: 'Pine Shaded Ridge Promenade', lat: 41.9162, lng: 45.4815, radiusMeters: 130, tag: 'Mountain Air' },
          { name: 'Nadikvari Open Amphitheatre', lat: 41.9145, lng: 45.4825, radiusMeters: 85, tag: 'Acoustic Shell' }
        ]
      },
      {
        id: 'telavi-bazaar',
        name: 'Telavi Wine & Cheese Bazaar',
        nameGe: 'თელავის აგრარული ბაზარი',
        vibe: 'Strings of freshly dipped dark purple Saperavi churchkhela, Kakhetian cold-pressed sunflower oil, and clay kvevri jars.',
        center: { lat: 41.9230, lng: 45.4710 },
        transportTip: 'Walk downhill from Castle along Alazani Avenue',
        landmark: 'Telavi Central Food Bazaar',
        zones: [
          { name: 'Saperavi Churchkhela Rows', lat: 41.9235, lng: 45.4715, radiusMeters: 110, tag: 'Candle Candy' },
          { name: 'Kakhetian Raw Sunflower Oil Barrels', lat: 41.9225, lng: 45.4705, radiusMeters: 120, tag: 'Fragrant Oil' },
          { name: 'Guda Sheep Cheese Stalls', lat: 41.9240, lng: 45.4725, radiusMeters: 125, tag: 'Mountain Guda' },
          { name: 'Vine Cutting & Garden Tools Row', lat: 41.9220, lng: 45.4695, radiusMeters: 115, tag: 'Vinecraft' },
          { name: 'Subterranean Kakhetian Tone Oven', lat: 41.9245, lng: 41.4700, radiusMeters: 100, tag: 'Deda Bread' }
        ]
      }
    ],
    hunts: [
      {
        title: 'The Squad Hug of the 900-Year-Old Tree',
        description: 'Gather your squad around the 900-year-old giant plane tree (Platanus). See how many people holding hands it takes to encircle its 12-meter trunk!',
        hint: 'Its hollow trunk was once used as a guard outpost in the 18th century.',
        lore: 'This tree was already growing during the reign of King David the Builder in the 12th century.',
        iconName: 'Trees',
        xp: 50
      },
      {
        title: 'The Greater Caucasus Mountain Panorama',
        description: 'Walk to the lookout railing at Nadikvari park. Spot the snow-capped Caucasus peaks across the wide Alazani valley and snap a panoramic squad photo.',
        hint: 'On a clear day, you can see all the way to the towers of Tusheti and Dagestan border peaks.',
        lore: 'The Alazani Valley is the oldest continuously cultivated winemaking cradle in human history.',
        iconName: 'Sun',
        xp: 45
      },
      {
        title: 'The Kvevri Spigot or Clay Urn',
        description: 'Find an authentic full-sized earthenware Kvevri wine vessel displayed outside a cellar or garden in Cholokhashvili street.',
        hint: 'Look for the terracotta clay urns resting in stone cradles with carved wooden lids.',
        lore: 'Traditional Georgian kvevri wine making is inscribed on UNESCO’s Intangible Cultural Heritage list.',
        iconName: 'Sparkles',
        xp: 45
      }
    ],
    oddities: [
      {
        title: 'The Unrefined Kakhetian Oil Aroma Test',
        description: 'Find a vendor selling dark unrefined Kakhetian sunflower oil. Ask for a whiff—it smells like a thousand freshly roasted sunflower seeds.',
        hint: 'Locals pour this dark fragrant oil over tomato and cucumber salad with fresh purple basil.',
        lore: 'Cold-pressed sunflower oil from Dedoplistsqaro in Kakheti is famous throughout Georgia.',
        iconName: 'HelpCircle',
        xp: 50
      },
      {
        title: 'The Saperavi Grape Must Dip (Tatara)',
        description: 'Ask a churchkhela artisan in the bazaar whether their batch was dipped in Saperavi (dark grape) or Rkatsiteli (amber grape) must.',
        hint: 'Authentic churchkhela uses condensed natural grape juice thickened with flour (Badagi/Tatara) and whole local walnuts.',
        lore: 'Kakhetian warriors carried dried churchkhela into battle as concentrated energy food.',
        iconName: 'ShoppingBag',
        xp: 45
      }
    ],
    challenges: [
      {
        title: 'The King Erekle II Salute',
        description: 'Stand at the foot of King Erekle’s fortress bronze equestrian monument. Give a grand theatrical military salute like an 18th-century Kakhetian cavalryman.',
        hint: 'King Erekle II (known affectionately as "Patara Kakhi" - Little Kakhetian) fought over 40 battles defending Georgia.',
        lore: 'Even Frederick the Great of Prussia praised King Erekle’s military courage.',
        iconName: 'Award',
        xp: 45
      },
      {
        title: 'The Authentic Toastmaster (Tamada) Pitch',
        description: 'One person in the squad must deliver a dramatic, 30-second impromptu toast praising friendship and the mountains of Georgia.',
        hint: 'Must use the words: "Gamarjoba", "Mshvidoba" (peace), and "Sakartvelo" (Georgia).',
        lore: 'The tradition of the Supra and Tamada is the sacred core of Kakhetian social life.',
        iconName: 'Volume2',
        xp: 45
      }
    ],
    taverns: [
      {
        title: 'The Vine-Ember Mtsvadi & Deda Bread Feast',
        description: 'Find a traditional courtyard grill. Order skewered Kakhetian Mtsvadi (pork or veal skewers roasted over dry grapevine embers) served inside hot "Deda" bread with sliced onions.',
        hint: 'Roasting over dried grapevines (Rtskha) infuses the meat with a sweet, smoky aroma. Under 15 GEL per adventurer.',
        lore: 'Kakhetians consider roasting meat over charcoal inferior; only wild dry grape canes provide the true flame.',
        iconName: 'Utensils',
        xp: 65
      },
      {
        title: 'The Pungent Tushetian Guda Cheese & Shoti Bite',
        description: 'Buy a wedge of authentic sheep-milk Guda cheese (cured in a sheepskin bag in the high mountains) and wrap it inside warm crusty shoti bread.',
        hint: 'Intense salty, gamey, and deeply satisfying mountain flavor. Under 10 GEL total.',
        lore: 'Guda cheese is aged inside inverted sheepskins high in the alpine pastures of Tusheti.',
        iconName: 'Coffee',
        xp: 60
      }
    ]
  }
};
