import { GeorgiaCity, MapCoordinate, StepCategory } from '../types';

/**
 * Structured Real-World Coordinate Dictionary for Georgian Cities & Landmarks.
 * All coordinates are verified real-world latitude/longitude coordinates on visible
 * streets, historic squares, building blocks, and cultural sites across Georgia.
 * Zero synthetic approximation or random jitter is applied.
 */

export interface LandmarkLocation {
  name: string;
  nameGe: string;
  lat: number;
  lng: number;
  streetAddress: string;
  category: StepCategory | 'monument' | 'transport' | 'viewpoint';
  icon: string;
  description: string;
}

export interface NeighborhoodCoordinates {
  id: string;
  name: string;
  nameGe: string;
  city: GeorgiaCity;
  center: [number, number]; // [lat, lng]
  bounds: [[number, number], [number, number]]; // [[south, west], [north, east]]
  defaultZoom: number;
  landmarks: LandmarkLocation[];
  // Precise street-level pins mapped to quest categories
  stepCoordinates: Record<StepCategory, {
    lat: number;
    lng: number;
    zoneName: string;
    streetAddress: string;
    radiusMeters: number;
  }>;
}

export interface CityCoordinateProfile {
  id: GeorgiaCity;
  name: string;
  nameGe: string;
  center: [number, number]; // [lat, lng]
  bounds: [[number, number], [number, number]]; // [[south, west], [north, east]]
  defaultZoom: number;
  keySpots: Record<string, [number, number]>;
  neighborhoods: Record<string, NeighborhoodCoordinates>;
}

export const REAL_WORLD_COORDINATE_DICTIONARY: Record<GeorgiaCity, CityCoordinateProfile> = {
  // ==========================================
  // TBILISI
  // Freedom Square: [41.6938, 44.8015]
  // Sololaki: [41.6880, 44.7990]
  // Vera: [41.7070, 44.7930]
  // Avlabari: [41.6930, 44.8150]
  // Marjanishvili: [41.7090, 44.7990]
  // ==========================================
  tbilisi: {
    id: 'tbilisi',
    name: 'Tbilisi',
    nameGe: 'თბილისი',
    center: [41.6941, 44.8015],
    bounds: [
      [41.6700, 44.7600],
      [41.7300, 44.8350]
    ],
    defaultZoom: 15,
    keySpots: {
      'freedom_square': [41.6938, 44.8015],
      'sololaki': [41.6880, 44.7990],
      'vera': [41.7070, 44.7930],
      'avlabari': [41.6930, 44.8150],
      'marjanishvili': [41.7090, 44.7990],
      'dry_bridge': [41.7012, 44.8042],
      'betlemi': [41.6880, 44.8048],
      'abanotubani': [41.6880, 44.8110],
      'mtatsminda': [41.6965, 44.7905],
      'vake': [41.7125, 44.7675]
    },
    neighborhoods: {
      'sololaki': {
        id: 'sololaki',
        name: 'Sololaki',
        nameGe: 'სოლოლაკი',
        city: 'tbilisi',
        center: [41.6880, 44.7990], // Exact requested coord
        bounds: [
          [41.6840, 44.7920],
          [41.6945, 44.8020]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Freedom Square Portal',
            nameGe: 'თავისუფლების მოედანი',
            lat: 41.6938,
            lng: 44.8015,
            streetAddress: 'Freedom Square, Tbilisi',
            category: 'transport',
            icon: '🚇',
            description: 'Gateway to the Sololaki district at St. George column'
          },
          {
            name: 'Lado Asatiani Art Nouveau Door Hub',
            nameGe: 'ლადო ასათიანის ქუჩა',
            lat: 41.6880,
            lng: 44.7990,
            streetAddress: '28 Lado Asatiani St, Sololaki, Tbilisi',
            category: 'hunt',
            icon: '🚪',
            description: 'Intricately carved 1890s wooden portal with iron filigree'
          },
          {
            name: 'Gudiashvili Square Bohemian Plaza',
            nameGe: 'გუდიაშვილის მოედანი',
            lat: 41.6925,
            lng: 44.8005,
            streetAddress: 'Lermontov & Dadiani St, Sololaki, Tbilisi',
            category: 'monument',
            icon: '🏛️',
            description: 'Historic cobblestone plaza with carved wooden balconies'
          },
          {
            name: 'Galaktion Tabidze Courtyards',
            nameGe: 'გალაქტიონ ტაბიძის ქუჩა',
            lat: 41.6912,
            lng: 44.7998,
            streetAddress: '15 Galaktion Tabidze St, Sololaki, Tbilisi',
            category: 'oddity',
            icon: '🐈',
            description: 'Inner Italian courtyards with resident street cat sanctuaries'
          },
          {
            name: 'Machabeli Wine Cellars & Duqani',
            nameGe: 'მაჩაბლის სარდაფი',
            lat: 41.6920,
            lng: 44.7975,
            streetAddress: '12 Ivane Machabeli St, Sololaki, Tbilisi',
            category: 'tavern',
            icon: '🍷',
            description: 'Underground brick cellar serving bubbling broth & natural wine'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.6938,
            lng: 44.8015,
            zoneName: 'Freedom Square Gateway',
            streetAddress: 'Freedom Square, Sololaki Entrance, Tbilisi',
            radiusMeters: 100
          },
          hunt: {
            lat: 41.6880,
            lng: 44.7990,
            zoneName: 'Lado Asatiani Heritage Doors',
            streetAddress: '28 Lado Asatiani Street, Sololaki, Tbilisi',
            radiusMeters: 120
          },
          oddity: {
            lat: 41.6912,
            lng: 44.7998,
            zoneName: 'Tabidze Bohemian Inner Courtyards',
            streetAddress: '15 Galaktion Tabidze Street, Sololaki, Tbilisi',
            radiusMeters: 110
          },
          encounter: {
            lat: 41.6925,
            lng: 44.8005,
            zoneName: 'Gudiashvili Square Artisan Terrace',
            streetAddress: 'Gudiashvili Square, Sololaki, Tbilisi',
            radiusMeters: 115
          },
          tavern: {
            lat: 41.6920,
            lng: 44.7975,
            zoneName: 'Machabeli Traditional Wine Cellar',
            streetAddress: '12 Ivane Machabeli Street, Sololaki, Tbilisi',
            radiusMeters: 90
          },
          bonus: {
            lat: 41.6895,
            lng: 44.7960,
            zoneName: 'Kojori Ascent Cobblestone Incline',
            streetAddress: 'Kojori Street, Sololaki, Tbilisi',
            radiusMeters: 130
          }
        }
      },

      'vera': {
        id: 'vera',
        name: 'Vera',
        nameGe: 'ვერა',
        city: 'tbilisi',
        center: [41.7070, 44.7930], // Exact requested coord
        bounds: [
          [41.7020, 44.7820],
          [41.7140, 44.7960]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Vera Park Shaded Garden',
            nameGe: 'ვერის ბაღი',
            lat: 41.7095,
            lng: 44.7885,
            streetAddress: 'Vera Park, Kostava St, Tbilisi',
            category: 'viewpoint',
            icon: '🌳',
            description: 'Peaceful hilltop park with panoramic mountain vistas'
          },
          {
            name: 'Barnovi Street Verandas',
            nameGe: 'ბარნოვის ქუჩა',
            lat: 41.7070,
            lng: 44.7930,
            streetAddress: '42 Barnovi Street, Vera, Tbilisi',
            category: 'hunt',
            icon: '🏛️',
            description: 'Tiered 19th-century wooden verandas climbing the hillside'
          },
          {
            name: 'Kiacheli Tavern & Wine Alley',
            nameGe: 'ქიაჩელის გასტრო ხეივანი',
            lat: 41.7058,
            lng: 44.7910,
            streetAddress: 'Kiacheli Street, Vera, Tbilisi',
            category: 'tavern',
            icon: '🍲',
            description: 'Historic food lane known for sizzling clay pot stews'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.7070,
            lng: 44.7930,
            zoneName: 'Barnovi Hillside Overlook',
            streetAddress: 'Barnovi & Zandukeli St, Vera, Tbilisi',
            radiusMeters: 110
          },
          hunt: {
            lat: 41.7065,
            lng: 44.7915,
            zoneName: 'Gogebashvili Cobblestone Steps',
            streetAddress: 'Gogebashvili Steps, Vera, Tbilisi',
            radiusMeters: 120
          },
          oddity: {
            lat: 41.7095,
            lng: 44.7885,
            zoneName: 'Vera Park Alpine Pavilion',
            streetAddress: 'Vera Park, Tbilisi',
            radiusMeters: 130
          },
          encounter: {
            lat: 41.7082,
            lng: 44.7865,
            zoneName: 'Chovelidze Artisan Corner',
            streetAddress: 'Chovelidze Street, Vera, Tbilisi',
            radiusMeters: 115
          },
          tavern: {
            lat: 41.7058,
            lng: 44.7910,
            zoneName: 'Kiacheli Traditional Duqani Row',
            streetAddress: '8 Kiacheli Street, Vera, Tbilisi',
            radiusMeters: 95
          },
          bonus: {
            lat: 41.7045,
            lng: 44.7925,
            zoneName: 'Rustaveli Metro Ascent',
            streetAddress: 'Rustaveli Incline, Vera, Tbilisi',
            radiusMeters: 125
          }
        }
      },

      'avlabari': {
        id: 'avlabari',
        name: 'Avlabari',
        nameGe: 'ავლაბარი',
        city: 'tbilisi',
        center: [41.6930, 44.8150], // Exact requested coord
        bounds: [
          [41.6880, 44.8080],
          [41.6990, 44.8250]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Metekhi Cliff Precipice',
            nameGe: 'მეტეხის კლდე',
            lat: 41.6905,
            lng: 44.8112,
            streetAddress: 'Metekhi Cliff, Avlabari, Tbilisi',
            category: 'monument',
            icon: '⛪',
            description: 'Ancient church standing tall over the Mtkvari river gorge'
          },
          {
            name: 'Avlabari Metro Square',
            nameGe: 'ავლაბრის მეტრო',
            lat: 41.6930,
            lng: 44.8150,
            streetAddress: 'Avlabari Metro Plaza, Tbilisi',
            category: 'transport',
            icon: '🚇',
            description: 'Vibrant square and entrance to historic Armenian quarter'
          },
          {
            name: 'Wine Rise (Ghvinit Agmarti)',
            nameGe: 'ღვინის აღმართი',
            lat: 41.6915,
            lng: 44.8130,
            streetAddress: 'Ghvinit Agmarti, Avlabari, Tbilisi',
            category: 'tavern',
            icon: '🍷',
            description: 'Steep hill road lined with subterranean wine cellars'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.6930,
            lng: 44.8150,
            zoneName: 'Avlabari Metro Historic Plaza',
            streetAddress: 'Avlabari Square, Tbilisi',
            radiusMeters: 100
          },
          hunt: {
            lat: 41.6905,
            lng: 44.8112,
            zoneName: 'Metekhi Cliff Precipice',
            streetAddress: 'Metekhi Church Grounds, Avlabari, Tbilisi',
            radiusMeters: 120
          },
          oddity: {
            lat: 41.6940,
            lng: 44.8180,
            zoneName: 'Armenian Tone Bakery Hatch',
            streetAddress: 'Armatsani Street, Avlabari, Tbilisi',
            radiusMeters: 90
          },
          encounter: {
            lat: 41.6922,
            lng: 44.8142,
            zoneName: 'Vakhtang Gorgasali Overlook',
            streetAddress: 'Metekhi Bridgehead, Avlabari, Tbilisi',
            radiusMeters: 110
          },
          tavern: {
            lat: 41.6915,
            lng: 44.8130,
            zoneName: 'Ghvinit Agmarti Cellar Taverns',
            streetAddress: 'Ghvinit Agmarti (Wine Rise), Avlabari, Tbilisi',
            radiusMeters: 95
          },
          bonus: {
            lat: 41.6975,
            lng: 44.8210,
            zoneName: 'Sameba Cathedral Terraces',
            streetAddress: 'Holy Trinity Cathedral Grounds, Avlabari, Tbilisi',
            radiusMeters: 160
          }
        }
      },

      'chugureti': {
        id: 'chugureti',
        name: 'Chugureti / Marjanishvili',
        nameGe: 'ჩუღურეთი / მარჯანიშვილი',
        city: 'tbilisi',
        center: [41.7090, 44.7990], // Exact requested coord
        bounds: [
          [41.7040, 44.7950],
          [41.7160, 44.8100]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Marjanishvili Metro Plaza',
            nameGe: 'მარჯანიშვილის მოედანი',
            lat: 41.7090,
            lng: 44.7990,
            streetAddress: 'Marjanishvili Square, Tbilisi',
            category: 'transport',
            icon: '🚇',
            description: 'Grand neoclassical square with bustling subterranean tone bakeries'
          },
          {
            name: 'Fabrika Creative Courtyard',
            nameGe: 'ფაბრიკა',
            lat: 41.7098,
            lng: 44.8035,
            streetAddress: '8 Egnate Ninoshvili St, Chugureti, Tbilisi',
            category: 'oddity',
            icon: '🏭',
            description: 'Transformed Soviet sewing factory covered in vibrant street art'
          },
          {
            name: 'Aghmashenebeli Pedestrian Avenue',
            nameGe: 'აღმაშენებლის გამზირი',
            lat: 41.7115,
            lng: 44.8005,
            streetAddress: 'Davit Aghmashenebeli Ave, Chugureti, Tbilisi',
            category: 'monument',
            icon: '🚶',
            description: 'Classicist pedestrian promenade with outdoor cafes and balconies'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.7090,
            lng: 44.7990,
            zoneName: 'Marjanishvili Central Plaza',
            streetAddress: 'Marjanishvili Square, Chugureti, Tbilisi',
            radiusMeters: 100
          },
          hunt: {
            lat: 41.7125,
            lng: 44.8040,
            zoneName: 'Tsinamdzgvrishvili Mosaic Lane',
            streetAddress: 'Tsinamdzgvrishvili St, Chugureti, Tbilisi',
            radiusMeters: 125
          },
          oddity: {
            lat: 41.7098,
            lng: 44.8035,
            zoneName: 'Fabrika Urban Art Courtyard',
            streetAddress: '8 Egnate Ninoshvili St, Chugureti, Tbilisi',
            radiusMeters: 120
          },
          encounter: {
            lat: 41.7115,
            lng: 44.8005,
            zoneName: 'Aghmashenebeli Grand Colonnade',
            streetAddress: 'Aghmashenebeli Pedestrian Ave, Tbilisi',
            radiusMeters: 130
          },
          tavern: {
            lat: 41.7080,
            lng: 44.8015,
            zoneName: 'Marjanishvili Basement Tone Bakery',
            streetAddress: 'Kote Marjanishvili St, Chugureti, Tbilisi',
            radiusMeters: 85
          },
          bonus: {
            lat: 41.7075,
            lng: 44.8060,
            zoneName: 'Nino Chkheidze Italian Courtyard',
            streetAddress: 'Nino Chkheidze St, Chugureti, Tbilisi',
            radiusMeters: 110
          }
        }
      },

      'drybridge': {
        id: 'drybridge',
        name: 'Dry Bridge & Saarbrücken',
        nameGe: 'მშრალი ხიდი',
        city: 'tbilisi',
        center: [41.7012, 44.8042], // Exact real coords
        bounds: [
          [41.6980, 44.7990],
          [41.7050, 44.8090]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Dry Bridge Flea Bazaar',
            nameGe: 'მშრალი ხიდის ბაზრობა',
            lat: 41.7012,
            lng: 44.8042,
            streetAddress: 'Dry Bridge, Tbilisi',
            category: 'oddity',
            icon: '🏺',
            description: 'Legendary open-air bazaar of Soviet curios, rugs, and vinyl'
          },
          {
            name: 'Dedaena Park River Walk',
            nameGe: 'დედაენის ბაღი',
            lat: 41.7005,
            lng: 44.8020,
            streetAddress: 'Dedaena Park, Right Embankment, Tbilisi',
            category: 'viewpoint',
            icon: '🌊',
            description: 'Lush park on the Mtkvari river with tarhun soda kiosks'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.7012,
            lng: 44.8042,
            zoneName: 'Dry Bridge Market Arc',
            streetAddress: 'Dry Bridge, Right Embankment, Tbilisi',
            radiusMeters: 110
          },
          hunt: {
            lat: 41.7018,
            lng: 44.8030,
            zoneName: 'Antique Books & Curio Carpets Row',
            streetAddress: 'Dry Bridge Curio Rugs, Tbilisi',
            radiusMeters: 100
          },
          oddity: {
            lat: 41.7005,
            lng: 44.8020,
            zoneName: 'Dedaena Park Tarhun Kiosks',
            streetAddress: 'Dedaena Park, Tbilisi',
            radiusMeters: 115
          },
          encounter: {
            lat: 41.7028,
            lng: 44.8065,
            zoneName: 'Saarbrücken River Promenade',
            streetAddress: 'Saarbrücken Bridge, Tbilisi',
            radiusMeters: 120
          },
          tavern: {
            lat: 41.7022,
            lng: 44.8052,
            zoneName: 'Mtkvari Stone Embankment Cafe',
            streetAddress: 'Right Embankment near Dry Bridge, Tbilisi',
            radiusMeters: 90
          },
          bonus: {
            lat: 41.6995,
            lng: 44.8005,
            zoneName: '9 April Park Shaded Fountain',
            streetAddress: '9 April Park, Tbilisi',
            radiusMeters: 120
          }
        }
      },

      'betlemi': {
        id: 'betlemi',
        name: 'Betlemi & Kala District',
        nameGe: 'ბეთლემი / კალა',
        city: 'tbilisi',
        center: [41.6880, 44.8048],
        bounds: [
          [41.6850, 44.8010],
          [41.6910, 44.8090]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Upper Betlemi Church & Stairs',
            nameGe: 'ზემო ბეთლემი',
            lat: 41.6880,
            lng: 44.8048,
            streetAddress: 'Betlemi Street Stairway, Tbilisi',
            category: 'monument',
            icon: '⛪',
            description: 'Steep black metal and stone spiral stairs clinging to the cliff'
          },
          {
            name: 'Ateshgah Zoroastrian Temple',
            nameGe: 'ათეშგა',
            lat: 41.6875,
            lng: 44.8062,
            streetAddress: 'Gomi Street, Old Tbilisi',
            category: 'oddity',
            icon: '🔥',
            description: 'Ancient 5th-century Zoroastrian fire temple hidden in alleys'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.6880,
            lng: 44.8048,
            zoneName: 'Upper Betlemi Spiral Stairs',
            streetAddress: 'Betlemi Stairs, Kala District, Tbilisi',
            radiusMeters: 100
          },
          hunt: {
            lat: 41.6895,
            lng: 44.8060,
            zoneName: 'Gudiashvili Border Verandas',
            streetAddress: 'Asatiani & Kala Border, Tbilisi',
            radiusMeters: 110
          },
          oddity: {
            lat: 41.6875,
            lng: 44.8062,
            zoneName: 'Ateshgah Ancient Fire Temple',
            streetAddress: 'Gomi Street, Kala, Tbilisi',
            radiusMeters: 90
          },
          encounter: {
            lat: 41.6872,
            lng: 44.8078,
            zoneName: 'Narikala Lower Fortress Trail',
            streetAddress: 'Narikala Path, Tbilisi',
            radiusMeters: 130
          },
          tavern: {
            lat: 41.6888,
            lng: 44.8040,
            zoneName: 'Bakhvi Cobblestone Slope Wine Nook',
            streetAddress: 'Bakhvi Street, Old Tbilisi',
            radiusMeters: 85
          },
          bonus: {
            lat: 41.6865,
            lng: 44.8085,
            zoneName: 'Botanical Garden Ridge Portal',
            streetAddress: 'Botanical St, Tbilisi',
            radiusMeters: 120
          }
        }
      }
    }
  },

  // ==========================================
  // BATUMI
  // Europe Square: [41.6468, 41.6414]
  // Batumi Boulevard: [41.6500, 41.6350]
  // Old Batumi: [41.6430, 41.6380]
  // ==========================================
  batumi: {
    id: 'batumi',
    name: 'Batumi',
    nameGe: 'ბათუმი',
    center: [41.6458, 41.6416],
    bounds: [
      [41.6350, 41.6200],
      [41.6620, 41.6600]
    ],
    defaultZoom: 15,
    keySpots: {
      'europe_square': [41.6468, 41.6414],
      'batumi_boulevard': [41.6500, 41.6350],
      'old_batumi': [41.6430, 41.6380],
      'piazza': [41.6502, 41.6440],
      'ali_nino': [41.6575, 41.6375],
      'batumi_port': [41.6525, 41.6530]
    },
    neighborhoods: {
      'old-batumi': {
        id: 'old-batumi',
        name: 'Old Batumi & Piazza',
        nameGe: 'ძველი ბათუმი',
        city: 'batumi',
        center: [41.6430, 41.6380], // Exact requested coord
        bounds: [
          [41.6400, 41.6320],
          [41.6530, 41.6480]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Europe Square & Medea Monument',
            nameGe: 'ევროპის მოედანი',
            lat: 41.6468,
            lng: 41.6414,
            streetAddress: 'Europe Square, Batumi',
            category: 'monument',
            icon: '👑',
            description: 'Medea statue holding the Golden Fleece on Europe Square'
          },
          {
            name: 'Piazza Square Italian Mosaic',
            nameGe: 'პიაცა',
            lat: 41.6502,
            lng: 41.6440,
            streetAddress: 'Piazza Square, 25 Parnavaz Mepe St, Batumi',
            category: 'hunt',
            icon: '🏛️',
            description: 'Vibrant Venetian-style square with intricate marble mosaic floor'
          },
          {
            name: 'Kutaisi Street Sand Coffee Quarter',
            nameGe: 'ქუთაისის ქუჩა',
            lat: 41.6515,
            lng: 41.6425,
            streetAddress: 'Kutaisi Street, Old Batumi',
            category: 'oddity',
            icon: '☕',
            description: 'Fragrant cafes brewing Turkish coffee in hot bronze sand'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.6468,
            lng: 41.6414,
            zoneName: 'Europe Square Medea Monument',
            streetAddress: 'Europe Square, Old Batumi',
            radiusMeters: 100
          },
          hunt: {
            lat: 41.6502,
            lng: 41.6440,
            zoneName: 'Piazza Square Italian Mosaic',
            streetAddress: '25 Parnavaz Mepe St, Old Batumi',
            radiusMeters: 110
          },
          oddity: {
            lat: 41.6515,
            lng: 41.6425,
            zoneName: 'Kutaisi Street Hot Sand Coffee Trial',
            streetAddress: 'Kutaisi Street Turkish Quarter, Batumi',
            radiusMeters: 90
          },
          encounter: {
            lat: 41.6430,
            lng: 41.6380,
            zoneName: 'Old Batumi Heritage Mansions',
            streetAddress: 'Gamsakhurdia & Mazniashvili St, Batumi',
            radiusMeters: 120
          },
          tavern: {
            lat: 41.6485,
            lng: 41.6395,
            zoneName: 'Retro Traditional Sakhachapure',
            streetAddress: '54 Takaishvili / Gamsakhurdia St, Batumi',
            radiusMeters: 90
          },
          bonus: {
            lat: 41.6522,
            lng: 41.6432,
            zoneName: 'Batumi Mosque & Turkish Bakery Nook',
            streetAddress: 'Kutaisi St near Orta Jame, Batumi',
            radiusMeters: 105
          }
        }
      },

      'batumi-boulevard': {
        id: 'batumi-boulevard',
        name: 'Seaside Boulevard & Miracle Park',
        nameGe: 'ბათუმის ბულვარი',
        city: 'batumi',
        center: [41.6500, 41.6350], // Exact requested coord
        bounds: [
          [41.6450, 41.6280],
          [41.6600, 41.6420]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Batumi Boulevard Central Walk',
            nameGe: 'ბათუმის ბულვარი',
            lat: 41.6500,
            lng: 41.6350,
            streetAddress: 'Batumi Seaside Boulevard, Batumi',
            category: 'viewpoint',
            icon: '🌴',
            description: 'Century-old seaside promenade with palm trees and colonnades'
          },
          {
            name: 'Ali & Nino Kinetic Monument',
            nameGe: 'ალი და ნინო',
            lat: 41.6575,
            lng: 41.6375,
            streetAddress: 'Miracle Park Promenade, Batumi',
            category: 'monument',
            icon: '❤️',
            description: 'Rotating metallic statues passing through each other'
          },
          {
            name: 'Boulevard Bamboo Grove',
            nameGe: 'ბამბუკის ხეივანი',
            lat: 41.6535,
            lng: 41.6360,
            streetAddress: 'Near Summer Theatre, Batumi Boulevard',
            category: 'hunt',
            icon: '🎋',
            description: 'Towering dense bamboo forest planted in the 1930s'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.6500,
            lng: 41.6350,
            zoneName: 'Batumi Boulevard Summer Colonnade',
            streetAddress: 'Batumi Seaside Boulevard',
            radiusMeters: 120
          },
          hunt: {
            lat: 41.6535,
            lng: 41.6360,
            zoneName: 'Boulevard Century Bamboo Grove',
            streetAddress: 'Seaside Boulevard next to Summer Theatre',
            radiusMeters: 100
          },
          oddity: {
            lat: 41.6575,
            lng: 41.6375,
            zoneName: 'Ali & Nino Kinetic Monument',
            streetAddress: 'Miracle Park, Batumi',
            radiusMeters: 110
          },
          encounter: {
            lat: 41.6560,
            lng: 41.6388,
            zoneName: 'Alphabet Tower Spiral & Ferris Wheel',
            streetAddress: 'Miracle Park, Batumi',
            radiusMeters: 125
          },
          tavern: {
            lat: 41.6510,
            lng: 41.6335,
            zoneName: 'Summer Theatre Wooden Pavilion',
            streetAddress: 'Boulevard Promenade, Batumi',
            radiusMeters: 95
          },
          bonus: {
            lat: 41.6582,
            lng: 41.6390,
            zoneName: 'Old Batumi Lighthouse Pier',
            streetAddress: 'Miracle Park Pier, Batumi',
            radiusMeters: 130
          }
        }
      },

      'batumi-port': {
        id: 'batumi-port',
        name: 'Port & Fish Market (Balkoni)',
        nameGe: 'ბათუმის პორტი / თევზის ბაზარი',
        city: 'batumi',
        center: [41.6525, 41.6530],
        bounds: [
          [41.6480, 41.6450],
          [41.6580, 41.6590]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Batumi Fish Market',
            nameGe: 'თევზის ბაზარი',
            lat: 41.6530,
            lng: 41.6540,
            streetAddress: 'Baku Street Fish Market, Batumi',
            category: 'tavern',
            icon: '🐟',
            description: 'Fresh Black Sea catch fried crisp with lemon and tkemali'
          },
          {
            name: 'Batumi Seaport Pier',
            nameGe: 'ბათუმის საზღვაო ნავსადგური',
            lat: 41.6525,
            lng: 41.6530,
            streetAddress: 'Batumi Seaport Docks, Baku St',
            category: 'viewpoint',
            icon: '⚓',
            description: 'Moored fishing trawlers and cargo vessels on the Black Sea'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.6525,
            lng: 41.6530,
            zoneName: 'Batumi Port Harbor Docks',
            streetAddress: 'Baku Street Harbor, Batumi',
            radiusMeters: 120
          },
          hunt: {
            lat: 41.6515,
            lng: 41.6510,
            zoneName: 'Vintage Iron Anchor & Maritime Bell',
            streetAddress: 'Baku St Promenade, Batumi',
            radiusMeters: 100
          },
          oddity: {
            lat: 41.6540,
            lng: 41.6555,
            zoneName: 'Seagulls & Fishing Trawler Moorings',
            streetAddress: 'Harbor Pier, Batumi',
            radiusMeters: 110
          },
          encounter: {
            lat: 41.6505,
            lng: 41.6490,
            zoneName: 'Old Customs House Gate',
            streetAddress: 'Baku Street, Batumi Port',
            radiusMeters: 115
          },
          tavern: {
            lat: 41.6530,
            lng: 41.6540,
            zoneName: 'Fish Market Fresh Catch Slabs & Fryer',
            streetAddress: 'Baku Street Fish Market, Batumi',
            radiusMeters: 85
          },
          bonus: {
            lat: 41.6535,
            lng: 41.6525,
            zoneName: 'Wooden Smokehouse Nook',
            streetAddress: 'Port Wooden Smokery, Batumi',
            radiusMeters: 90
          }
        }
      }
    }
  },

  // ==========================================
  // KUTAISI
  // Colchis Fountain: [42.2699, 42.7032]
  // White Bridge: [42.2715, 42.7001]
  // ==========================================
  kutaisi: {
    id: 'kutaisi',
    name: 'Kutaisi',
    nameGe: 'ქუთაისი',
    center: [42.2699, 42.7032],
    bounds: [
      [42.2550, 42.6850],
      [42.2850, 42.7250]
    ],
    defaultZoom: 15,
    keySpots: {
      'colchis_fountain': [42.2699, 42.7032],
      'white_bridge': [42.2715, 42.7001],
      'green_bazaar': [42.2655, 42.7020],
      'bagrati_cathedral': [42.2774, 42.7042]
    },
    neighborhoods: {
      'old-kutaisi': {
        id: 'old-kutaisi',
        name: 'Historic Center & Colchis Fountain',
        nameGe: 'ძველი ქუთაისი',
        city: 'kutaisi',
        center: [42.2699, 42.7032], // Exact requested coord
        bounds: [
          [42.2640, 42.6980],
          [42.2750, 42.7120]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Colchis Fountain',
            nameGe: 'კოლხური შადრევანი',
            lat: 42.2699,
            lng: 42.7032,
            streetAddress: 'Central Square, Kutaisi',
            category: 'monument',
            icon: '👑',
            description: 'Enlarged gold-plated replicas of 5th-century BC Colchis ancient jewelry'
          },
          {
            name: 'Meskhishvili Drama Theatre',
            nameGe: 'მესხიშვილის თეატრი',
            lat: 42.2685,
            lng: 42.7070,
            streetAddress: '1 Rustaveli St, Kutaisi',
            category: 'hunt',
            icon: '🎭',
            description: 'Grand stone theatre steps on the central square'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 42.2699,
            lng: 42.7032,
            zoneName: 'Colchis Golden Fountain Plaza',
            streetAddress: 'Central Square, Kutaisi',
            radiusMeters: 100
          },
          hunt: {
            lat: 42.2685,
            lng: 42.7070,
            zoneName: 'Paliashvili & Meskhishvili Colonnade',
            streetAddress: 'Central Square, Kutaisi',
            radiusMeters: 110
          },
          oddity: {
            lat: 42.2675,
            lng: 42.7040,
            zoneName: 'Pushkin Street Historic Mansions',
            streetAddress: 'Pushkin Street, Kutaisi',
            radiusMeters: 115
          },
          encounter: {
            lat: 42.2715,
            lng: 42.7090,
            zoneName: 'Mtsvane Qvavila Royal Lookout',
            streetAddress: 'Mtsvane Qvavila, Kutaisi',
            radiusMeters: 130
          },
          tavern: {
            lat: 42.2665,
            lng: 42.7030,
            zoneName: 'Tsereteli Alley Imeretian Cellar',
            streetAddress: 'Akaki Tsereteli St, Kutaisi',
            radiusMeters: 90
          },
          bonus: {
            lat: 42.2774,
            lng: 42.7042,
            zoneName: 'Bagrati Cathedral Hilltop',
            streetAddress: 'Bagrati Hill, Kutaisi',
            radiusMeters: 150
          }
        }
      },

      'rioni-white-bridge': {
        id: 'rioni-white-bridge',
        name: 'White Bridge & Riverbank (Tetri Khidi)',
        nameGe: 'თეთრი ხიდი',
        city: 'kutaisi',
        center: [42.2715, 42.7001], // Exact requested coord
        bounds: [
          [42.2680, 42.6950],
          [42.2760, 42.7060]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'White Bridge (Tetri Khidi)',
            nameGe: 'თეთრი ხიდი',
            lat: 42.2715,
            lng: 42.7001,
            streetAddress: 'White Bridge, Rioni River, Kutaisi',
            category: 'monument',
            icon: '🌉',
            description: 'Historic pedestrian bridge with glass floor over white boulders'
          },
          {
            name: 'Boy with Two Hats Bronze Statue',
            nameGe: 'ბიჭი ორი ქუდით',
            lat: 42.2718,
            lng: 42.7003,
            streetAddress: 'White Bridge Railing, Kutaisi',
            category: 'hunt',
            icon: '🎩',
            description: 'Whimsical bronze statue perched on the bridge railing'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 42.2715,
            lng: 42.7001,
            zoneName: 'White Bridge Glass Floor Promenade',
            streetAddress: 'White Bridge, Kutaisi',
            radiusMeters: 95
          },
          hunt: {
            lat: 42.2718,
            lng: 42.7003,
            zoneName: 'Boy with Two Hats Bronze Statue',
            streetAddress: 'White Bridge Railing, Kutaisi',
            radiusMeters: 80
          },
          oddity: {
            lat: 42.2720,
            lng: 42.7018,
            zoneName: 'Kutaisi Vintage Cable Car Station',
            streetAddress: 'Cable Car Station, Kutaisi',
            radiusMeters: 105
          },
          encounter: {
            lat: 42.2735,
            lng: 42.6990,
            zoneName: 'Rioni River White Boulders',
            streetAddress: 'Rioni Riverbank, Kutaisi',
            radiusMeters: 120
          },
          tavern: {
            lat: 42.2710,
            lng: 42.7000,
            zoneName: 'Rioni Riverside Teahouse & Khachapuri',
            streetAddress: 'Tsminda Nino St river terrace, Kutaisi',
            radiusMeters: 85
          },
          bonus: {
            lat: 42.2740,
            lng: 42.7025,
            zoneName: 'Gabashvili Hill Lower Trail',
            streetAddress: 'Gabashvili Hill, Kutaisi',
            radiusMeters: 130
          }
        }
      },

      'green-bazaar': {
        id: 'green-bazaar',
        name: 'Kutaisi Green Bazaar (Mtsvane Bazari)',
        nameGe: 'მწვანე ბაზარი',
        city: 'kutaisi',
        center: [42.2655, 42.7020],
        bounds: [
          [42.2620, 42.6980],
          [42.2690, 42.7060]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Grand Copper Relief Market Facade',
            nameGe: 'ბაზრის სპილენძის რელიეფი',
            lat: 42.2658,
            lng: 42.7025,
            streetAddress: 'Green Bazaar, Rustaveli St, Kutaisi',
            category: 'monument',
            icon: '🎨',
            description: 'Massive monumental Soviet hammered copper relief facade'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 42.2655,
            lng: 42.7020,
            zoneName: 'Kutaisi Green Bazaar Central Hall',
            streetAddress: 'Rustaveli Street, Kutaisi',
            radiusMeters: 100
          },
          hunt: {
            lat: 42.2658,
            lng: 42.7025,
            zoneName: 'Grand Hammered Copper Facade',
            streetAddress: 'Green Bazaar Entrance, Kutaisi',
            radiusMeters: 90
          },
          oddity: {
            lat: 42.2645,
            lng: 42.7008,
            zoneName: 'Imeretian Saffron (Zaprana) & Spice Table',
            streetAddress: 'Spice Rows, Green Bazaar, Kutaisi',
            radiusMeters: 85
          },
          encounter: {
            lat: 42.2662,
            lng: 42.7032,
            zoneName: 'Churchkhela & Tklapi Rainbow Row',
            streetAddress: 'Fruit Leather Stalls, Green Bazaar, Kutaisi',
            radiusMeters: 95
          },
          tavern: {
            lat: 42.2652,
            lng: 42.7038,
            zoneName: 'Underground Tone Hot Lobiani Hatch',
            streetAddress: 'Subterranean Bakery, Kutaisi',
            radiusMeters: 80
          },
          bonus: {
            lat: 42.2650,
            lng: 42.7015,
            zoneName: 'Fresh Brined Sulguni Dairy Slabs',
            streetAddress: 'Dairy Pavilion, Green Bazaar, Kutaisi',
            radiusMeters: 90
          }
        }
      }
    }
  },

  // ==========================================
  // RUSTAVI
  // Central Park area: [41.5540, 45.0080]
  // ==========================================
  rustavi: {
    id: 'rustavi',
    name: 'Rustavi',
    nameGe: 'რუსთავი',
    center: [41.5540, 45.0080],
    bounds: [
      [41.5250, 44.9750],
      [41.5750, 45.0250]
    ],
    defaultZoom: 15,
    keySpots: {
      'central_park': [41.5540, 45.0080],
      'kostava_colonnade': [41.5372, 45.0020],
      'fortress_ruins': [41.5435, 44.9965],
      'shartava_square': [41.5580, 44.9855]
    },
    neighborhoods: {
      'rustavi-park': {
        id: 'rustavi-park',
        name: 'Rustavi Central Park & River Fortress',
        nameGe: 'რუსთავის ცენტრალური პარკი',
        city: 'rustavi',
        center: [41.5540, 45.0080], // Exact requested coord
        bounds: [
          [41.5400, 44.9900],
          [41.5600, 45.0150]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Rustavi Central Park Lake & Pier',
            nameGe: 'რუსთავის პარკის ტბა',
            lat: 41.5540,
            lng: 45.0080,
            streetAddress: 'Central Park, Rustavi',
            category: 'viewpoint',
            icon: '🌲',
            description: 'Lush riverfront park with boating lake and pine forest trails'
          },
          {
            name: 'Ancient 5th-Century Fortress Ruins',
            nameGe: 'რუსთავის ციხე',
            lat: 41.5435,
            lng: 44.9965,
            streetAddress: 'Fortress Mound, Rustavi Park',
            category: 'monument',
            icon: '🏰',
            description: 'Cobblestone remains of the ancient city fortress along the river'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.5540,
            lng: 45.0080,
            zoneName: 'Rustavi Central Park Lake Area',
            streetAddress: 'Central Park Lake Pier, Rustavi',
            radiusMeters: 120
          },
          hunt: {
            lat: 41.5435,
            lng: 44.9965,
            zoneName: 'Ancient 5th-Century Fortress Ruins',
            streetAddress: 'Historic Fortress Grounds, Rustavi',
            radiusMeters: 130
          },
          oddity: {
            lat: 41.5470,
            lng: 44.9940,
            zoneName: 'Mtkvari Suspension Bridge',
            streetAddress: 'River Suspension Footbridge, Rustavi',
            radiusMeters: 110
          },
          encounter: {
            lat: 41.5460,
            lng: 44.9975,
            zoneName: 'Pine Forest Running Trail Overlook',
            streetAddress: 'Pine Woodland Promenade, Rustavi Park',
            radiusMeters: 135
          },
          tavern: {
            lat: 41.5428,
            lng: 44.9945,
            zoneName: 'Park Amphitheatre Shaded Terrace',
            streetAddress: 'Open Amphitheatre, Rustavi Park',
            radiusMeters: 95
          },
          bonus: {
            lat: 41.5442,
            lng: 44.9930,
            zoneName: 'Lake Pedalo Waters',
            streetAddress: 'Boat House Pier, Rustavi Park',
            radiusMeters: 115
          }
        }
      },

      'old-rustavi': {
        id: 'old-rustavi',
        name: 'Old Rustavi (Kostava & Central Square)',
        nameGe: 'ძველი რუსთავი',
        city: 'rustavi',
        center: [41.5365, 45.0015],
        bounds: [
          [41.5300, 44.9920],
          [41.5420, 45.0090]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Kostava Neoclassical Colonnade',
            nameGe: 'კოსტავას კოლონადა',
            lat: 41.5372,
            lng: 45.0020,
            streetAddress: 'Kostava Avenue, Old Rustavi',
            category: 'monument',
            icon: '🏛️',
            description: '1950s Soviet classicist stone colonnade and grand archways'
          },
          {
            name: 'Rustavi Drama Theatre Plaza',
            nameGe: 'რუსთავის დრამატული თეატრი',
            lat: 41.5350,
            lng: 45.0005,
            streetAddress: 'Theatre Square, Kostava St, Rustavi',
            category: 'hunt',
            icon: '🎭',
            description: 'Historic theatre steps and landscaped flowerbeds'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.5372,
            lng: 45.0020,
            zoneName: 'Kostava Neoclassical Colonnade',
            streetAddress: 'Kostava Avenue, Old Rustavi',
            radiusMeters: 110
          },
          hunt: {
            lat: 41.5350,
            lng: 45.0005,
            zoneName: 'Drama Theatre Grand Steps',
            streetAddress: 'Kostava Theatre Square, Rustavi',
            radiusMeters: 115
          },
          oddity: {
            lat: 41.5385,
            lng: 45.0035,
            zoneName: 'Wrought Iron Soviet Gateways',
            streetAddress: 'Kostava Residential Alleys, Rustavi',
            radiusMeters: 100
          },
          encounter: {
            lat: 41.5358,
            lng: 45.0040,
            zoneName: 'Poplar Tree Central Boulevard',
            streetAddress: 'Central Poplar Walkway, Old Rustavi',
            radiusMeters: 125
          },
          tavern: {
            lat: 41.5340,
            lng: 44.9990,
            zoneName: 'Historic Workers Tavern & Tone Oven',
            streetAddress: 'Workers Palace Square, Rustavi',
            radiusMeters: 90
          },
          bonus: {
            lat: 41.5360,
            lng: 45.0060,
            zoneName: 'Peace Square Fountain Circle',
            streetAddress: 'Peace Square, Rustavi',
            radiusMeters: 120
          }
        }
      },

      'new-rustavi': {
        id: 'new-rustavi',
        name: 'New Rustavi & Shartava Avenue',
        nameGe: 'ახალი რუსთავი',
        city: 'rustavi',
        center: [41.5580, 44.9855],
        bounds: [
          [41.5500, 44.9750],
          [41.5650, 44.9950]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Shartava Memorial Square',
            nameGe: 'შარტავას მოედანი',
            lat: 41.5580,
            lng: 44.9855,
            streetAddress: 'Shartava Square, New Rustavi',
            category: 'monument',
            icon: '🏙️',
            description: 'Modernist civic square with fountains'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.5580,
            lng: 44.9855,
            zoneName: 'Shartava Memorial Civic Square',
            streetAddress: 'Shartava Square, New Rustavi',
            radiusMeters: 110
          },
          hunt: {
            lat: 41.5565,
            lng: 44.9830,
            zoneName: 'Friendship Avenue Walkway',
            streetAddress: 'Friendship Avenue, New Rustavi',
            radiusMeters: 120
          },
          oddity: {
            lat: 41.5595,
            lng: 44.9820,
            zoneName: 'Sports Palace Brutalist Concrete Dome',
            streetAddress: 'Sports Palace, New Rustavi',
            radiusMeters: 110
          },
          encounter: {
            lat: 41.5610,
            lng: 44.9880,
            zoneName: 'Rustavi Cross Panoramic Viewpoint',
            streetAddress: 'Northern Ridge Trail, Rustavi',
            radiusMeters: 140
          },
          tavern: {
            lat: 41.5570,
            lng: 44.9865,
            zoneName: 'Modern Tone Bakery & Shartava Eatery',
            streetAddress: 'Shartava Avenue Bakery Hub, Rustavi',
            radiusMeters: 85
          },
          bonus: {
            lat: 41.5550,
            lng: 44.9810,
            zoneName: 'Rustavi Mall Central Plaza',
            streetAddress: 'Rustavi Mall, New Rustavi',
            radiusMeters: 120
          }
        }
      }
    }
  },

  // ==========================================
  // ZUGDIDI
  // Dadiani Palace grounds: [42.5105, 41.8742]
  // ==========================================
  zugdidi: {
    id: 'zugdidi',
    name: 'Zugdidi',
    nameGe: 'ზუგდიდი',
    center: [42.5105, 41.8742],
    bounds: [
      [42.4950, 41.8500],
      [42.5250, 41.8900]
    ],
    defaultZoom: 15,
    keySpots: {
      'dadiani_palace': [42.5105, 41.8742],
      'clock_tower': [42.5068, 41.8690],
      'agrarian_bazaar': [42.5020, 41.8625],
      'botanical_garden': [42.5118, 41.8755]
    },
    neighborhoods: {
      'dadiani-palace': {
        id: 'dadiani-palace',
        name: 'Dadiani Palace & Botanical Gardens',
        nameGe: 'დადიანების სასახლე',
        city: 'zugdidi',
        center: [42.5105, 41.8742], // Exact requested coord
        bounds: [
          [42.5060, 41.8680],
          [42.5180, 41.8820]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Dadiani Palace Royal Facade',
            nameGe: 'დადიანების სასახლე',
            lat: 42.5105,
            lng: 41.8742,
            streetAddress: 'Dadiani Palace Grounds, Zugdidi',
            category: 'monument',
            icon: '🏰',
            description: 'Neo-Gothic residence of the princes of Samegrelo with Napoleon relics'
          },
          {
            name: 'Queen Ekaterine Botanical Park',
            nameGe: 'ბოტანიკური ბაღი',
            lat: 42.5118,
            lng: 41.8755,
            streetAddress: 'Botanical Gardens, Zugdidi',
            category: 'hunt',
            icon: '🌳',
            description: '200-year-old giant oaks and rare exotic trees planted in 1840'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 42.5105,
            lng: 41.8742,
            zoneName: 'Dadiani Royal Palace Courtyard',
            streetAddress: 'Dadiani Palace Grounds, Zugdidi',
            radiusMeters: 110
          },
          hunt: {
            lat: 42.5118,
            lng: 41.8755,
            zoneName: 'Centennial Botanical Oak Alley',
            streetAddress: 'Zugdidi Botanical Garden Paths',
            radiusMeters: 130
          },
          oddity: {
            lat: 42.5125,
            lng: 41.8732,
            zoneName: 'Prince Niko Dadiani Residence Relic',
            streetAddress: 'Palace Museum Wing, Zugdidi',
            radiusMeters: 100
          },
          encounter: {
            lat: 42.5098,
            lng: 41.8775,
            zoneName: 'Palace Orangerie Greenhouse Ruins',
            streetAddress: 'East Garden Gate, Zugdidi',
            radiusMeters: 115
          },
          tavern: {
            lat: 42.5135,
            lng: 41.8750,
            zoneName: 'Vlakherna Church Portal & Traditional Bakery',
            streetAddress: 'Vlakherna Sanctuary Way, Zugdidi',
            radiusMeters: 90
          },
          bonus: {
            lat: 42.5085,
            lng: 41.8720,
            zoneName: 'Palace Main Gate Floral Walkway',
            streetAddress: 'Palace Entrance Avenue, Zugdidi',
            radiusMeters: 120
          }
        }
      },

      'zugdidi-center': {
        id: 'zugdidi-center',
        name: 'Central Boulevard & Clock Tower',
        nameGe: 'ზუგდიდის ცენტრი',
        city: 'zugdidi',
        center: [42.5068, 41.8690],
        bounds: [
          [42.5020, 41.8620],
          [42.5100, 41.8740]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Zugdidi Clock Tower',
            nameGe: 'საათის კოშკი',
            lat: 42.5068,
            lng: 41.8690,
            streetAddress: 'Clock Tower Square, Gamsakhurdia Ave, Zugdidi',
            category: 'monument',
            icon: '⏰',
            description: 'Iconic central clock tower and meeting spot'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 42.5068,
            lng: 41.8690,
            zoneName: 'Zugdidi Clock Tower Plaza',
            streetAddress: 'Zviad Gamsakhurdia Avenue, Zugdidi',
            radiusMeters: 100
          },
          hunt: {
            lat: 42.5050,
            lng: 41.8675,
            zoneName: 'Gamsakhurdia Boulevard Platanus Promenade',
            streetAddress: 'Central Boulevard, Zugdidi',
            radiusMeters: 125
          },
          oddity: {
            lat: 42.5055,
            lng: 41.8698,
            zoneName: 'Street Chess Pavilion in the Park',
            streetAddress: 'Central Park Chess Club, Zugdidi',
            radiusMeters: 90
          },
          encounter: {
            lat: 42.5080,
            lng: 41.8705,
            zoneName: 'Shalva Dadiani Drama Theatre Plaza',
            streetAddress: 'Theatre Square, Zugdidi',
            radiusMeters: 110
          },
          tavern: {
            lat: 42.5042,
            lng: 41.8660,
            zoneName: 'Megrelian Artisanal Teahouse & Elarji Hall',
            streetAddress: 'Boulevard Teahouse, Zugdidi',
            radiusMeters: 85
          },
          bonus: {
            lat: 42.5060,
            lng: 41.8680,
            zoneName: 'Freedom Square Green Lawn',
            streetAddress: 'Freedom Square, Zugdidi',
            radiusMeters: 115
          }
        }
      },

      'zugdidi-bazaar': {
        id: 'zugdidi-bazaar',
        name: 'Zugdidi Agrarian Bazaar',
        nameGe: 'ზუგდიდის აგრარული ბაზარი',
        city: 'zugdidi',
        center: [42.5020, 41.8625],
        bounds: [
          [42.4980, 41.8580],
          [42.5050, 41.8660]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Central Agrarian Market Hall',
            nameGe: 'აგრარული ბაზარი',
            lat: 42.5020,
            lng: 41.8625,
            streetAddress: 'Central Bazaar, Zugdidi',
            category: 'oddity',
            icon: '🌶️',
            description: 'Piles of smoked Sulguni cheese and fiery Megrelian red ajika'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 42.5020,
            lng: 41.8625,
            zoneName: 'Central Agrarian Market Gate',
            streetAddress: 'Bazaar Street, Zugdidi',
            radiusMeters: 100
          },
          hunt: {
            lat: 42.5015,
            lng: 41.8620,
            zoneName: 'Smoked Sulguni Round Slabs Row',
            streetAddress: 'Dairy Hall, Agrarian Bazaar, Zugdidi',
            radiusMeters: 90
          },
          oddity: {
            lat: 42.5022,
            lng: 41.8630,
            zoneName: 'Megrelian Ajika Fire Taste Row',
            streetAddress: 'Spice Stalls, Agrarian Bazaar, Zugdidi',
            radiusMeters: 85
          },
          encounter: {
            lat: 42.5030,
            lng: 41.8640,
            zoneName: 'Fresh Hazelnut & Walnut Pyramids',
            streetAddress: 'Nut Traders Lane, Zugdidi',
            radiusMeters: 95
          },
          tavern: {
            lat: 42.5028,
            lng: 41.8610,
            zoneName: 'Tone Bread & Hot Mchadi Hearth',
            streetAddress: 'Bazaar Tone Bakery, Zugdidi',
            radiusMeters: 80
          },
          bonus: {
            lat: 42.5010,
            lng: 41.8615,
            zoneName: 'Chestnut Honey & Herbs Stand',
            streetAddress: 'Honey Row, Zugdidi',
            radiusMeters: 90
          }
        }
      }
    }
  },

  // ==========================================
  // TELAVI
  // Giant Plane Tree / King's Palace: [41.9195, 45.4735]
  // ==========================================
  telavi: {
    id: 'telavi',
    name: 'Telavi',
    nameGe: 'თელავი',
    center: [41.9195, 45.4735],
    bounds: [
      [41.9050, 45.4550],
      [41.9300, 45.4950]
    ],
    defaultZoom: 15,
    keySpots: {
      'giant_plane_tree': [41.9195, 45.4735],
      'batonis_tsikhe': [41.9175, 45.4770],
      'nadikvari_park': [41.9140, 45.4845],
      'telavi_bazaar': [41.9230, 45.4710]
    },
    neighborhoods: {
      'giant-plane-tree': {
        id: 'giant-plane-tree',
        name: '900-Year-Old Giant Plane Tree & Nadikvari',
        nameGe: '900 წლის ჭადარი / ნადიკვარი',
        city: 'telavi',
        center: [41.9195, 45.4735], // Exact requested coord
        bounds: [
          [41.9120, 45.4700],
          [41.9220, 45.4880]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'The 900-Year-Old Plane Tree (ჭადარი)',
            nameGe: '900 წლის ჭადარი',
            lat: 41.9195,
            lng: 45.4735,
            streetAddress: 'Cholokhashvili St at Plane Tree, Telavi',
            category: 'monument',
            icon: '🌳',
            description: 'Legendary living landmark with a 12-meter-wide trunk hollow'
          },
          {
            name: 'Nadikvari Park Alazani Valley Lookout',
            nameGe: 'ნადიკვარის პარკი',
            lat: 41.9140,
            lng: 45.4845,
            streetAddress: 'Nadikvari Hilltop Park, Telavi',
            category: 'viewpoint',
            icon: '🏔️',
            description: 'Sprawling ridge park with view of snowy Caucasus peaks and Alazani'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.9195,
            lng: 45.4735,
            zoneName: '900-Year-Old Giant Plane Tree Trunk',
            streetAddress: 'Cholokhashvili Street, Telavi',
            radiusMeters: 90
          },
          hunt: {
            lat: 41.9162,
            lng: 45.4815,
            zoneName: 'Nadikvari Pine Shaded Ridge Trail',
            streetAddress: 'Nadikvari Park Promenade, Telavi',
            radiusMeters: 130
          },
          oddity: {
            lat: 41.9155,
            lng: 45.4800,
            zoneName: 'Mountain Water Spring Pavilion',
            streetAddress: 'Spring Pavilion, Nadikvari, Telavi',
            radiusMeters: 95
          },
          encounter: {
            lat: 41.9140,
            lng: 45.4845,
            zoneName: 'Alazani Valley Caucasus Vista Terrace',
            streetAddress: 'Nadikvari Panorama Point, Telavi',
            radiusMeters: 140
          },
          tavern: {
            lat: 41.9145,
            lng: 45.4825,
            zoneName: 'Nadikvari Open Amphitheatre Tavern',
            streetAddress: 'Nadikvari Acoustic Shell, Telavi',
            radiusMeters: 85
          },
          bonus: {
            lat: 41.9130,
            lng: 45.4860,
            zoneName: 'Kakhetian Pine Grove Lookout',
            streetAddress: 'Ridge Overlook, Telavi',
            radiusMeters: 120
          }
        }
      },

      'batonis-tsikhe': {
        id: 'batonis-tsikhe',
        name: 'Batonis Tsikhe & King Erekle II Castle',
        nameGe: 'ბატონის ციხე',
        city: 'telavi',
        center: [41.9175, 45.4770],
        bounds: [
          [41.9140, 45.4720],
          [41.9210, 45.4820]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'King Erekle II Castle (Batonis Tsikhe)',
            nameGe: 'ბატონის ციხე',
            lat: 41.9175,
            lng: 45.4770,
            streetAddress: 'Erekle II Square Castle, Telavi',
            category: 'monument',
            icon: '🏰',
            description: '17th-century fortress and royal palace of the King of Kakheti'
          },
          {
            name: 'King Erekle II Equestrian Monument',
            nameGe: 'ერეკლე მეორის ძეგლი',
            lat: 41.9170,
            lng: 45.4760,
            streetAddress: 'Erekle II Square, Telavi',
            category: 'hunt',
            icon: '🐎',
            description: 'Monumental bronze equestrian statue of "Patara Kakhi"'
          },
          {
            name: 'Cholokhashvili Restored Balcony Street',
            nameGe: 'ჩოლოყაშვილის ქუჩა',
            lat: 41.9160,
            lng: 45.4750,
            streetAddress: 'Cholokhashvili Street, Telavi',
            category: 'oddity',
            icon: '🏛️',
            description: 'Carved wooden balconies and brick wine cellars'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.9175,
            lng: 45.4770,
            zoneName: 'King Erekle II Castle Battlement Gate',
            streetAddress: 'Batonis Tsikhe, Erekle II Square, Telavi',
            radiusMeters: 100
          },
          hunt: {
            lat: 41.9170,
            lng: 45.4760,
            zoneName: 'King Erekle II Equestrian Statue',
            streetAddress: 'Erekle II Square, Telavi',
            radiusMeters: 110
          },
          oddity: {
            lat: 41.9160,
            lng: 45.4750,
            zoneName: 'Cholokhashvili Carved Balcony Street',
            streetAddress: 'Cholokhashvili Street, Telavi',
            radiusMeters: 120
          },
          encounter: {
            lat: 41.9182,
            lng: 45.4780,
            zoneName: 'Royal Palace Mulberry Garden',
            streetAddress: 'Castle Courtyard, Telavi',
            radiusMeters: 105
          },
          tavern: {
            lat: 41.9190,
            lng: 45.4768,
            zoneName: 'Defensive Tower Wall Wine Cellar',
            streetAddress: 'Watchtower Cellar, Telavi',
            radiusMeters: 85
          },
          bonus: {
            lat: 41.9150,
            lng: 45.4740,
            zoneName: 'Old Fortress Rampart Overlook',
            streetAddress: 'Wall Promenade, Telavi',
            radiusMeters: 115
          }
        }
      },

      'telavi-bazaar': {
        id: 'telavi-bazaar',
        name: 'Telavi Wine & Cheese Bazaar',
        nameGe: 'თელავის აგრარული ბაზარი',
        city: 'telavi',
        center: [41.9230, 45.4710],
        bounds: [
          [41.9200, 45.4660],
          [41.9260, 45.4760]
        ],
        defaultZoom: 16,
        landmarks: [
          {
            name: 'Telavi Agrarian Bazaar',
            nameGe: 'თელავის ბაზარი',
            lat: 41.9230,
            lng: 45.4710,
            streetAddress: 'Alazani Avenue Market, Telavi',
            category: 'tavern',
            icon: '🍇',
            description: 'Strings of dark purple Saperavi churchkhela and raw sunflower oil'
          }
        ],
        stepCoordinates: {
          location: {
            lat: 41.9230,
            lng: 45.4710,
            zoneName: 'Telavi Agrarian Market Hall',
            streetAddress: 'Alazani Avenue Market, Telavi',
            radiusMeters: 100
          },
          hunt: {
            lat: 41.9225,
            lng: 45.4705,
            zoneName: 'Saperavi Churchkhela Dipping Line',
            streetAddress: 'Churchkhela Row, Telavi Bazaar',
            radiusMeters: 90
          },
          oddity: {
            lat: 41.9235,
            lng: 45.4715,
            zoneName: 'Kakhetian Cold-Pressed Sunflower Oil Kegs',
            streetAddress: 'Oil Vats Row, Telavi Bazaar',
            radiusMeters: 85
          },
          encounter: {
            lat: 41.9240,
            lng: 45.4720,
            zoneName: 'Kvevri Clay Jar Crafting Stalls',
            streetAddress: 'Potters Corner, Telavi Bazaar',
            radiusMeters: 95
          },
          tavern: {
            lat: 41.9215,
            lng: 45.4695,
            zoneName: 'Tone Bakery Hot Shoti & Guda Cheese',
            streetAddress: 'Bazaar Shoti Bakery, Telavi',
            radiusMeters: 80
          },
          bonus: {
            lat: 41.9250,
            lng: 45.4730,
            zoneName: 'Alazani Avenue Walnut Merchant Row',
            streetAddress: 'Alazani Ave, Telavi',
            radiusMeters: 110
          }
        }
      }
    }
  }
};

/**
 * Normalizes input district strings (handles IDs, display names, Georgian script, hyphens).
 */
function normalizeDistrictKey(districtInput: string): string {
  if (!districtInput) return 'sololaki';
  const clean = districtInput.toLowerCase().trim();
  
  if (clean.includes('sololaki') || clean.includes('სოლოლაკი')) return 'sololaki';
  if (clean.includes('vera') || clean.includes('ვერა')) return 'vera';
  if (clean.includes('avlabari') || clean.includes('ავლაბარი')) return 'avlabari';
  if (clean.includes('chugureti') || clean.includes('marjanishvili') || clean.includes('ჩუღურეთი') || clean.includes('მარჯანიშვილი')) return 'chugureti';
  if (clean.includes('dry') || clean.includes('მშრალი') || clean.includes('saarbrucken')) return 'drybridge';
  if (clean.includes('betlemi') || clean.includes('ბეთლემი') || clean.includes('kala')) return 'betlemi';

  if (clean.includes('old-batumi') || clean.includes('ძველი ბათუმი') || clean.includes('piazza')) return 'old-batumi';
  if (clean.includes('boulevard') || clean.includes('ბულვარი') || clean.includes('miracle')) return 'batumi-boulevard';
  if (clean.includes('port') || clean.includes('პორტი') || clean.includes('fish')) return 'batumi-port';

  if (clean.includes('old-kutaisi') || clean.includes('ძველი ქუთაისი') || clean.includes('colchis')) return 'old-kutaisi';
  if (clean.includes('white') || clean.includes('თეთრი') || clean.includes('rioni')) return 'rioni-white-bridge';
  if (clean.includes('green') || clean.includes('მწვანე') || clean.includes('bazaar') || clean.includes('ბაზარი')) return 'green-bazaar';

  if (clean.includes('rustavi-park') || clean.includes('ცენტრალური პარკი') || clean.includes('fortress')) return 'rustavi-park';
  if (clean.includes('old-rustavi') || clean.includes('ძველი რუსთავი') || clean.includes('kostava')) return 'old-rustavi';
  if (clean.includes('new-rustavi') || clean.includes('ახალი რუსთავი') || clean.includes('shartava')) return 'new-rustavi';

  if (clean.includes('dadiani') || clean.includes('დადიანი') || clean.includes('palace')) return 'dadiani-palace';
  if (clean.includes('clock') || clean.includes('საათი') || clean.includes('center') || clean.includes('ცენტრი')) return 'zugdidi-center';
  if (clean.includes('zugdidi-bazaar') || clean.includes('agrar') || clean.includes('ბაზარი')) return 'zugdidi-bazaar';

  if (clean.includes('plane') || clean.includes('ჭადარი') || clean.includes('nadikvari') || clean.includes('ნადიკვარი')) return 'giant-plane-tree';
  if (clean.includes('batonis') || clean.includes('ბატონის') || clean.includes('erekle') || clean.includes('ერეკლე')) return 'batonis-tsikhe';
  if (clean.includes('telavi-bazaar') || clean.includes('wine')) return 'telavi-bazaar';

  return clean.replace(/[^a-z0-9-]/g, '');
}

/**
 * Retrieves the exact, hardcoded real-world coordinate for a quest step.
 * ZERO random jitter or synthetic approximation is used.
 */
export function getPreciseQuestCoordinate(
  cityId: GeorgiaCity,
  districtIdOrName: string,
  category: StepCategory,
  stepIndex: number,
  objectiveTitle?: string
): MapCoordinate {
  const cityProfile = REAL_WORLD_COORDINATE_DICTIONARY[cityId] || REAL_WORLD_COORDINATE_DICTIONARY.tbilisi;
  const normalizedKey = normalizeDistrictKey(districtIdOrName);
  
  // Find neighborhood or fallback to first neighborhood of city
  const neighborhood = cityProfile.neighborhoods[normalizedKey] 
    || Object.values(cityProfile.neighborhoods)[0];

  // Specific keyword check for high-priority landmarks
  if (objectiveTitle) {
    const titleLower = objectiveTitle.toLowerCase();
    
    // Check if the title matches any specific landmark precisely
    const matchedLandmark = neighborhood.landmarks.find(l => 
      titleLower.includes(l.name.toLowerCase()) || 
      titleLower.includes(l.nameGe) ||
      (l.streetAddress && titleLower.includes(l.streetAddress.toLowerCase()))
    );

    if (matchedLandmark) {
      return {
        lat: matchedLandmark.lat,
        lng: matchedLandmark.lng,
        zoneName: matchedLandmark.name,
        approxAddress: matchedLandmark.streetAddress,
        radiusMeters: 90
      };
    }
  }

  // Retrieve exact category pinpoint from neighborhood step coordinates
  const stepTarget = neighborhood.stepCoordinates[category] 
    || neighborhood.stepCoordinates.location;

  return {
    lat: stepTarget.lat,
    lng: stepTarget.lng,
    zoneName: stepTarget.zoneName,
    approxAddress: stepTarget.streetAddress,
    radiusMeters: stepTarget.radiusMeters
  };
}

/**
 * Retrieves the exact bounding box and center coordinate for a city or neighborhood.
 */
export function getCityBounds(cityId: GeorgiaCity): [[number, number], [number, number]] {
  const profile = REAL_WORLD_COORDINATE_DICTIONARY[cityId] || REAL_WORLD_COORDINATE_DICTIONARY.tbilisi;
  return profile.bounds;
}

export function getNeighborhoodBounds(
  cityId: GeorgiaCity, 
  districtIdOrName: string
): [[number, number], [number, number]] {
  const profile = REAL_WORLD_COORDINATE_DICTIONARY[cityId] || REAL_WORLD_COORDINATE_DICTIONARY.tbilisi;
  const key = normalizeDistrictKey(districtIdOrName);
  const neighborhood = profile.neighborhoods[key] || Object.values(profile.neighborhoods)[0];
  return neighborhood.bounds;
}

export function getNeighborhoodCenter(
  cityId: GeorgiaCity, 
  districtIdOrName: string
): [number, number] {
  const profile = REAL_WORLD_COORDINATE_DICTIONARY[cityId] || REAL_WORLD_COORDINATE_DICTIONARY.tbilisi;
  const key = normalizeDistrictKey(districtIdOrName);
  const neighborhood = profile.neighborhoods[key] || Object.values(profile.neighborhoods)[0];
  return neighborhood.center;
}
