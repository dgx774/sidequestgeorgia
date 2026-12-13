import { GeorgiaCity, QuestStep, QuestTier } from '../types';

export interface PremiumStepSeed {
  title: string;
  description: string;
  tag: string;
  iconName: string;
  hint: string;
  lore: string;
  xp: number;
}

export interface PremiumQuestPool {
  titles: string[];
  subtitles: string[];
  archetypes: string[];
  hunts: PremiumStepSeed[];
  oddities: PremiumStepSeed[];
  challenges: PremiumStepSeed[];
  taverns: PremiumStepSeed[];
}

export const RARE_QUEST_POOLS: Record<GeorgiaCity, PremiumQuestPool> = {
  tbilisi: {
    titles: [
      'Rare Trail: Subterranean Sulfur Conduits',
      'Rare Expedition: Soviet Modernist Cable Line',
      'Rare Cipher: Kaleidoscope Stained Stairwells',
      'Rare Hunt: Vaulted Brick Cellars of Betlemi',
    ],
    subtitles: [
      'Higher-stakes rare challenge across hidden Tbilisi altitudes & vaults',
      'Uncommon architectural relics, brick domes, and ridge shortcuts',
    ],
    archetypes: ['Sulfur Alchemist', 'Funicular Nomad', 'Balcony Paladin'],
    hunts: [
      {
        title: 'Trace the 19th-Century Brick Sulfur Vent',
        description: 'Locate an unmapped domed brick chimney venting thermal steam near Abanotubani.',
        tag: 'Rare Hunt',
        iconName: 'Flame',
        hint: 'Follow the narrow stone alley above the waterfall gorge.',
        lore: 'Master masons shaped brick chimneys to regulate mineral bath pressure since the 1600s.',
        xp: 60,
      },
      {
        title: 'Spot the Three-Headed Stone Lion Relief',
        description: 'Find the weathered Art Nouveau facade medallion tucked along Tabidze or Leonidze.',
        tag: 'Rare Hunt',
        iconName: 'Search',
        hint: 'Look above the second-floor wrought-iron balcony brackets.',
        lore: 'Italian and Polish architects competing in 1905 Tbilisi hid guild emblems in plasterwork.',
        xp: 65,
      },
    ],
    oddities: [
      {
        title: 'Photograph the Suspended Skybridge Corridor',
        description: 'Cross the brutalist Nutsubidze or Vera elevated concrete skybridge between towers.',
        tag: 'Rare Oddity',
        iconName: 'Eye',
        hint: 'Check the upper slope access ramps leading straight into apartment floors.',
        lore: '1970s Georgian architects solved steep hillside terrain with habitable aerial bridges.',
        xp: 60,
      },
      {
        title: 'Decode the Old Georgian Asomtavruli Cornerstone',
        description: 'Spot an ancient inscribed stone reused inside a hillside retaining wall in Old City.',
        tag: 'Rare Oddity',
        iconName: 'Compass',
        hint: 'Inspect the lower masonry courses along the Betlemi steps.',
        lore: 'Builders salvaged carved stones from earlier centuries as protective foundation talismans.',
        xp: 65,
      },
    ],
    challenges: [
      {
        title: '60-Second Echo Toast in a Hollow Arch',
        description: 'Deliver a genuine Georgian toast inside a vaulted brick archway and record the echo.',
        tag: 'Rare Dare',
        iconName: 'Sparkles',
        hint: 'Keep it poetic—honor the city bridges and mountain winds.',
        lore: 'Brick barrel vaults around Metekhi amplify vocal acoustics cleanly.',
        xp: 65,
      },
    ],
    taverns: [
      {
        title: 'Rare Pour: Unfiltered Qvevri Rkatsiteli & Walnut Churchkhela',
        description: 'Track down a family cellar pouring amber clay-aged wine paired with roasted hazelnuts.',
        tag: 'Rare Tavern',
        iconName: 'Utensils',
        hint: 'Descend into a brick-vaulted marani off Sioni or Erekle II.',
        lore: 'Skin-contact amber wine fermented underground carries an 8,000-year Georgian lineage.',
        xp: 65,
      },
    ],
  },
  batumi: {
    titles: [
      'Rare Trail: Lighthouse Brass Meridian',
      'Rare Hunt: Adjarian Mosaic Sea-Wall',
      'Rare Expedition: Harbor Crane Horizon',
    ],
    subtitles: [
      'Uncommon maritime relics, mosaic panels, and coastal tea cellars',
      'Rare coastal adventure tracing old Black Sea shipping routes',
    ],
    archetypes: ['Black Sea Seafarer', 'Colchis Golden Argonaut'],
    hunts: [
      {
        title: 'Locate the 1882 French Ironwork Beacon',
        description: 'Inspect the octagonal stone lighthouse details and old naval anchor bollards.',
        tag: 'Rare Hunt',
        iconName: 'Search',
        hint: 'Walk past the Ferris wheel toward the harbor breakwall.',
        lore: 'Built by French engineers in 1882 to guide oil tankers and Black Sea steamers.',
        xp: 60,
      },
    ],
    oddities: [
      {
        title: 'Spot the Soviet Octopus Mosaic Cafe Shell',
        description: 'Find the futuristic concrete-and-smalt mosaic pavilion along the boulevard.',
        tag: 'Rare Oddity',
        iconName: 'Eye',
        hint: 'Look near the university seaside lawn.',
        lore: 'Designed by Giorgi Chakhava and Zurab Jalaghania with thousands of hand-cut tiles.',
        xp: 65,
      },
    ],
    challenges: [
      {
        title: 'Skip Three Flat Black Sea Pebbles',
        description: 'Each squad member must find a flat volcanic pebble and get 3+ skips on the surf.',
        tag: 'Rare Dare',
        iconName: 'Compass',
        hint: 'Wait for a calm swell trough between waves.',
        lore: 'Batumi’s rounded shingle coast is prized by local pebble collectors.',
        xp: 60,
      },
    ],
    taverns: [
      {
        title: 'Rare Feast: Lazuri Adjarian Boat with Extra Sulguni Crust',
        description: 'Order an artisan wood-fired Adjaruli khachapuri and share the melted center.',
        tag: 'Rare Tavern',
        iconName: 'Utensils',
        hint: 'Ask for crispy hollow edges ("tsomgamotslili").',
        lore: 'Laz sailors shaped dough like wooden fishing boats topped with sun-gold yolk.',
        xp: 65,
      },
    ],
  },
  kutaisi: {
    titles: [
      'Rare Trail: Rioni Cliffside Balconies',
      'Rare Hunt: White Bridge Iron Rivets',
    ],
    subtitles: [
      'Uncommon Imeretian gorge viewpoints, quarry stonework, and limestone vaults',
    ],
    archetypes: ['Colchis Golden Argonaut', 'Bazaar Relic Hunter'],
    hunts: [
      {
        title: 'Find the Picasso Boy Bronze on White Bridge',
        description: 'Spot the cheeky statue inspired by Giorgi Danelia’s film perched on the iron railing.',
        tag: 'Rare Hunt',
        iconName: 'Search',
        hint: 'Check the sunlit downstream rail above the white limestone boulders.',
        lore: 'The 1852 White Bridge connects both banks of the ancient capital over the Rioni.',
        xp: 60,
      },
    ],
    oddities: [
      {
        title: 'Decode the Green Bazaar Spice Pyramid',
        description: 'Identify marigold (kviteli kvavili), blue fenugreek, and Svanetian salt by scent alone.',
        tag: 'Rare Oddity',
        iconName: 'Eye',
        hint: 'Ask a spice merchant politely for a quick aroma test.',
        lore: 'Imeretian cuisine relies on golden marigold petals rather than saffron.',
        xp: 60,
      },
    ],
    challenges: [
      {
        title: 'Trace the Cable Car Gondola Silhouette',
        description: 'Time the retro red aerial gondola crossing high above the Rioni gorge.',
        tag: 'Rare Dare',
        iconName: 'Compass',
        hint: 'Stand near the riverside park fountain.',
        lore: 'Operating since 1961, the cableway climbs straight to Besik Gabashvili Park.',
        xp: 65,
      },
    ],
    taverns: [
      {
        title: 'Rare Feast: Crisp Imeruli Khachapuri & Tkemali Plums',
        description: 'Share paper-thin Imeretian cheese bread with tart wild green plum sauce.',
        tag: 'Rare Tavern',
        iconName: 'Utensils',
        hint: 'Look for family-run bakeries tucked off Newport Street.',
        lore: 'Imereti’s soft brined cheese gives its regional khachapuri unmatched lightness.',
        xp: 65,
      },
    ],
  },
  rustavi: {
    titles: ['Rare Trail: Socialist Classicist Colonnade'],
    subtitles: ['Uncommon industrial-heritage avenues, river bends, and park sculptures'],
    archetypes: ['Courtyard Cartographer', 'Funicular Nomad'],
    hunts: [
      {
        title: 'Spot the Kostava Avenue Corinthian Capitals',
        description: 'Compare the carved stone wreaths on Old Rustavi’s theatrical palace facades.',
        tag: 'Rare Hunt',
        iconName: 'Search',
        hint: 'Walk the tree-lined central boulevard toward the Culture Park.',
        lore: '1940s stone palaces blended Italianate arcades with Georgian grapevine motifs.',
        xp: 60,
      },
    ],
    oddities: [
      {
        title: 'Cross the Mtkvari Floodplain Footbridge',
        description: 'Find the wooden-planked bridge leading into Rustavi’s quiet riverside forest.',
        tag: 'Rare Oddity',
        iconName: 'Eye',
        hint: 'Follow the lake trail behind the central park.',
        lore: 'Tugai gallery forests still thrive along this calm stretch of the Mtkvari.',
        xp: 60,
      },
    ],
    challenges: [
      {
        title: 'Photograph an Authentic Retro Clocktower Dial',
        description: 'Frame the vintage square clock against the evening sky.',
        tag: 'Rare Dare',
        iconName: 'Compass',
        hint: 'Check Freedom Square near the old city hall.',
        lore: 'Rustavi’s historic clock marked shift changes for three generations.',
        xp: 60,
      },
    ],
    taverns: [
      {
        title: 'Rare Stop: Fresh Tone Puri Straight from the Clay Pit',
        description: 'Buy hot canoe-shaped bread stamped from the wall of a wood-fired tone oven.',
        tag: 'Rare Tavern',
        iconName: 'Utensils',
        hint: 'Follow the warm yeast aroma on Side Streets.',
        lore: 'Bakers slap dough directly onto blazing inner earthenware walls.',
        xp: 65,
      },
    ],
  },
  zugdidi: {
    titles: ['Rare Trail: Dadiani Camellia Arboretum'],
    subtitles: ['Uncommon Megrelian princely gardens, botanical alleys, and spicy feasts'],
    archetypes: ['Megrelian Elarji Sage', 'Courtyard Cartographer'],
    hunts: [
      {
        title: 'Find the 200-Year-Old Magnolia Canopy',
        description: 'Locate the oldest flowering specimen inside the Dadiani Botanical Garden.',
        tag: 'Rare Hunt',
        iconName: 'Search',
        hint: 'Look near the central ornamental stone basin.',
        lore: 'Princess Ekaterine Chavchavadze-Dadiani imported rare botanicals from Versailles and Kew.',
        xp: 60,
      },
    ],
    oddities: [
      {
        title: 'Spot the Gothic Window Tracery on Queen’s Palace',
        description: 'Examine the brick-and-stone Tudor-Gothic balcony overlooking the courtyard.',
        tag: 'Rare Oddity',
        iconName: 'Eye',
        hint: 'Walk around the western terrace of the palace wing.',
        lore: 'Rebuilt in the 1870s with European timberwork and Samegrelo walnut carvings.',
        xp: 65,
      },
    ],
    challenges: [
      {
        title: 'Learn Two Megrelian Phrases from a Local',
        description: 'Ask kindly how to say "Thank you" ("Mardi") in Megrelian and share a smile.',
        tag: 'Rare Dare',
        iconName: 'Sparkles',
        hint: 'Start near the market promenade.',
        lore: 'Megrelian is an ancient Kartvelian sister language rich in poetic idioms.',
        xp: 60,
      },
    ],
    taverns: [
      {
        title: 'Rare Feast: Elastic Elarji & Smoked Sulguni Gebzhalia',
        description: 'Stretch warm cornmeal-and-cheese elarji paired with minty adjika-cheese rolls.',
        tag: 'Rare Tavern',
        iconName: 'Utensils',
        hint: 'Look for a traditional Megrelian oda-style kitchen.',
        lore: 'True elarji stretches sky-high from a blend of white cornmeal and fresh sulguni.',
        xp: 65,
      },
    ],
  },
  telavi: {
    titles: ['Rare Trail: Alazani Watchtower & Plane Tree'],
    subtitles: ['Uncommon royal Kakhetian fortifications, clay kilns, and cellar trails'],
    archetypes: ['Kakhetian Wine Knight', 'Master of the Sacred Broth'],
    hunts: [
      {
        title: 'Measure the 900-Year-Old Chadori Plane Tree',
        description: 'Stand beside the colossal hollow trunk of Georgia’s legendary ancient chinar tree.',
        tag: 'Rare Hunt',
        iconName: 'Search',
        hint: 'Right below the Batonistsikhe fortress wall.',
        lore: 'Twelve adults holding hands can barely encircle its 12-meter circumference.',
        xp: 60,
      },
    ],
    oddities: [
      {
        title: 'Spot the Persian-Arch Audience Hall at Batonistsikhe',
        description: 'Inspect the pointed brick arches of King Erekle II’s 18th-century royal palace.',
        tag: 'Rare Oddity',
        iconName: 'Eye',
        hint: 'Enter the main citadel gate facing the snowcapped Caucasus range.',
        lore: 'King Erekle II held court here overlooking the entire Alazani Valley.',
        xp: 65,
      },
    ],
    challenges: [
      {
        title: 'Sketch the Caucasus Ridge Silhouette',
        description: 'Draw a 30-second horizon outline of the Greater Caucasus peaks from Nadikvari Park.',
        tag: 'Rare Dare',
        iconName: 'Compass',
        hint: 'Use the terrace railing looking northeast.',
        lore: 'Clear mornings reveal peaks towering over 4,000 meters across the valley.',
        xp: 60,
      },
    ],
    taverns: [
      {
        title: 'Rare Tasting: Kvevri Saperavi & Grape-Must Pelamushi',
        description: 'Sample deep ruby Saperavi followed by thick warm grape-juice pudding.',
        tag: 'Rare Tavern',
        iconName: 'Utensils',
        hint: 'Visit a family wine yard off Cholokashvili Street.',
        lore: 'Saperavi is one of the rare teinturier grapes whose flesh and juice are naturally crimson.',
        xp: 65,
      },
    ],
  },
};

export const VERY_NICHE_QUEST_POOLS: Record<GeorgiaCity, PremiumQuestPool> = {
  tbilisi: {
    titles: [
      'Very Niche: The Forgotten German Bakeries of Chugureti',
      'Very Niche: Sololaki’s Whispering Stained-Glass Spiral',
      'Very Niche: Lost Water-Mill Ruins of Tsavkisis Khevi',
      'Very Niche: 1903 Apothecary Mortar & Brass Doorbell Hunt',
    ],
    subtitles: [
      'Ultra-specific local micro-history hidden right beneath Tbilisi’s surface',
      'Hyper-niche architectural ciphers, botanical courtyard relics & artisan lore',
    ],
    archetypes: ['Courtyard Cartographer', 'Cat Whisperer', 'Bazaar Relic Hunter'],
    hunts: [
      {
        title: 'Locate the 1840s Neu-Tiflis Swabian Cellar Arch',
        description: 'Find the preserved limestone cellar steps and German-era iron shutter hooks in Chugureti.',
        tag: 'Very Niche Hunt',
        iconName: 'Search',
        hint: 'Explore quiet backstreets between Marjanishvili and Kargareteli.',
        lore: 'Swabian settlers built deep vaulted butter-and-bread cellars here starting in 1819.',
        xp: 80,
      },
      {
        title: 'Find the Kaleidoscopic Glass-Brick Skylight Staircase',
        description: 'Step gently into an unlocked 1901 stairwell with amber-and-cobalt French glass panes.',
        tag: 'Very Niche Hunt',
        iconName: 'Sparkles',
        hint: 'Look along Lado Asatiani or Ingorokva for carved wooden double doors.',
        lore: 'Coloured glass filtered harsh midday glare while warming winter landings.',
        xp: 85,
      },
    ],
    oddities: [
      {
        title: 'Read the Pre-Revolutionary Insurance Plaque ("Salamandra")',
        description: 'Spot an embossed antique tin fire-insurance crest nailed above a courtyard gate.',
        tag: 'Very Niche Oddity',
        iconName: 'Eye',
        hint: 'Scan upper gate lintels at eye-and-a-half height in Old Vera or Sololaki.',
        lore: 'Imperial fire brigades checked these tin plaques before rushing to extinguish blazes.',
        xp: 85,
      },
      {
        title: 'Spot the Carved Pomegranate Newel Post',
        description: 'Discover a miniature hand-turned wooden pomegranate finial at the foot of an outdoor stair.',
        tag: 'Very Niche Oddity',
        iconName: 'Compass',
        hint: 'Look inside multi-tier gallery courtyards near Betlemi.',
        lore: 'Pomegranates symbolize fertility, abundance, and shelter across Georgian woodcraft.',
        xp: 80,
      },
    ],
    challenges: [
      {
        title: 'Acoustic Clap Test Under an Elliptical Stone Arch',
        description: 'Stand dead-center beneath an old stone archway and listen for the crisp triple-flutter echo.',
        tag: 'Very Niche Dare',
        iconName: 'Zap',
        hint: 'Keep voices soft out of respect for neighbors.',
        lore: 'Elliptical brick vaults focus sound waves straight back to the speaker’s ears.',
        xp: 85,
      },
    ],
    taverns: [
      {
        title: 'Very Niche Sip: Wild Tarragon Syrup + Aged Smoked Matsoni Bowl',
        description: 'Track down a tiny cellar cafe serving artisanal pine-cone jam or spiced matsoni.',
        tag: 'Very Niche Tavern',
        iconName: 'Utensils',
        hint: 'Ask for homemade pine-cone syrup ("girchis muraba") if in season.',
        lore: 'Mountain villages infuse tender spring pine cones in sugar as a spring tonic.',
        xp: 85,
      },
    ],
  },
  batumi: {
    titles: [
      'Very Niche: The Forgotten Nobel Brothers Oil-Barrel Pier',
      'Very Niche: 19th-Century Tea-Barge Bollards of Batumi',
    ],
    subtitles: [
      'Hyper-specific port-era industrial relics, bamboo groves & Adjarian micro-history',
    ],
    archetypes: ['Black Sea Seafarer', 'Bazaar Relic Hunter'],
    hunts: [
      {
        title: 'Trace the 1883 Nobel Oil Pipeline Terminal Stones',
        description: 'Find the weathered sandstone quay near the old Batumi railway freight siding.',
        tag: 'Very Niche Hunt',
        iconName: 'Search',
        hint: 'Check the quiet eastern edge near the port railway tracks.',
        lore: 'Batumi transformed overnight when the Baku-Batumi rail & Nobel oil tanks opened.',
        xp: 80,
      },
    ],
    oddities: [
      {
        title: 'Spot the Cast-Iron "Tiflis Foundry" Manhole Cover',
        description: 'Locate a century-old embossed Georgian/Russian iron street grate along Old Batumi.',
        tag: 'Very Niche Oddity',
        iconName: 'Eye',
        hint: 'Scan quiet cobblestone intersections around Mazniashvili Street.',
        lore: 'Early municipal castings preserve vanished foundry names from 1900–1925.',
        xp: 85,
      },
    ],
    challenges: [
      {
        title: 'Identify Three Subtropical Bark Textures by Touch',
        description: 'Compare eucalyptus, camphor laurel, and bamboo culms inside the Seaside Boulevard.',
        tag: 'Very Niche Dare',
        iconName: 'Compass',
        hint: 'Notice how eucalyptus peels in fragrant papery ribbons.',
        lore: '1880s botanists planted eucalyptus to drain coastal marshes.',
        xp: 80,
      },
    ],
    taverns: [
      {
        title: 'Very Niche Dish: Borano (Melted Mountain Cheese in Clarified Butter)',
        description: 'Order authentic highland Adjarian borano served bubbling in an earthenware ketsi.',
        tag: 'Very Niche Tavern',
        iconName: 'Utensils',
        hint: 'Pair with crisp corn-bread mchadi to scoop every drop.',
        lore: 'A centuries-old pastoral delicacy from Khulo and Shuakhevi pastures.',
        xp: 85,
      },
    ],
  },
  kutaisi: {
    titles: [
      'Very Niche: Bagrati Mason’s Geometric Chisels',
      'Very Niche: The Hidden Jewish Quarter Courtyard Synagogues',
    ],
    subtitles: [
      'Ultra-specific stonecraft marks, 19th-century quarter lanes & Imeretian herb lore',
    ],
    archetypes: ['Colchis Golden Argonaut', 'Bazaar Relic Hunter'],
    hunts: [
      {
        title: 'Spot an 11th-Century Stone Mason’s Quarry Glyph',
        description: 'Search the outer limestone blocks on Ukimerioni Hill for carved geometric builder marks.',
        tag: 'Very Niche Hunt',
        iconName: 'Search',
        hint: 'Look at waist-level ashlar blocks on the sunlit south wall.',
        lore: 'Medieval stone guilds signed dressed blocks to tally wages.',
        xp: 85,
      },
    ],
    oddities: [
      {
        title: 'Walk the Quiet Dual-Synagogue Lane on Gaponov Street',
        description: 'Observe the twin 19th-century stone prayer halls standing side by side.',
        tag: 'Very Niche Oddity',
        iconName: 'Eye',
        hint: 'Look along Boris Gaponov Street near the White Bridge.',
        lore: 'Kutaisi’s historic community lived here peacefully for over two millennia.',
        xp: 80,
      },
    ],
    challenges: [
      {
        title: 'Count the Lion Medallions on the Colchis Fountain',
        description: 'Spot which golden zoomorphic figure replicates the 3rd-millennium BCE Vani burial pin.',
        tag: 'Very Niche Dare',
        iconName: 'Sparkles',
        hint: 'Look for the tiny leaping lion sculptures facing the theater.',
        lore: 'Every bronze figure scales up genuine Colchis archaeological goldwork.',
        xp: 80,
      },
    ],
    taverns: [
      {
        title: 'Very Niche Dish: Ekala (Wild Smilax Greens) with Walnut Paste',
        description: 'Taste foraged spring ekala tendrils dressed in crushed walnut, vinegar, and marigold.',
        tag: 'Very Niche Tavern',
        iconName: 'Utensils',
        hint: 'Available at authentic Imeretian pkhali counters.',
        lore: 'Foraged wild vines have anchored Imeretian feasts for generations.',
        xp: 85,
      },
    ],
  },
  rustavi: {
    titles: ['Very Niche: Forgotten Foundry Stencils of Old Rustavi'],
    subtitles: ['Ultra-specific postwar quarry reliefs, pine-grove trails & river locks'],
    archetypes: ['Courtyard Cartographer', 'Funicular Nomad'],
    hunts: [
      {
        title: 'Find the Engraved 1948 Foundation Limestone Plaque',
        description: 'Locate an original postwar stone date block along Rustavi’s earliest residential quarter.',
        tag: 'Very Niche Hunt',
        iconName: 'Search',
        hint: 'Check the corner facades on Megobroba or Kostava.',
        lore: 'Stone carvers etched wheat sheaves and laurel bands on early civic blocks.',
        xp: 80,
      },
    ],
    oddities: [
      {
        title: 'Spot the Migratory Cormorants on Mtkvari Sandbars',
        description: 'Scan the quiet gravel islands inside Rustavi park for perched river birds.',
        tag: 'Very Niche Oddity',
        iconName: 'Eye',
        hint: 'Bring patience near the wooden footbridge.',
        lore: 'Calm backwaters shelter diverse steppe and wetland birds.',
        xp: 80,
      },
    ],
    challenges: [
      {
        title: 'Map Three Symmetrical Archways in 3 Minutes',
        description: 'Photograph three matching arched loggias along the historic center.',
        tag: 'Very Niche Dare',
        iconName: 'Compass',
        hint: 'Look upward along the second-story colonnades.',
        lore: 'Stalin-era Georgian architects adapted medieval cathedral blind-arcades.',
        xp: 80,
      },
    ],
    taverns: [
      {
        title: 'Very Niche Sip: Wild Blackberry & Mint Compote ("Kompoti")',
        description: 'Order chilled homemade berry kompoti alongside hot lobiani bean bread.',
        tag: 'Very Niche Tavern',
        iconName: 'Utensils',
        hint: 'Ask small family bakeries for bottled house kompoti.',
        lore: 'Every Georgian pantry bottles orchard harvests for winter and summer.',
        xp: 85,
      },
    ],
  },
  zugdidi: {
    titles: ['Very Niche: Napoleonic Bronze Death-Mask Lore at Dadiani'],
    subtitles: ['Hyper-specific Megrelian princely archives, boxwood groves & hazelnut presses'],
    archetypes: ['Megrelian Elarji Sage', 'Bazaar Relic Hunter'],
    hunts: [
      {
        title: 'Trace the Boxwood ("Bza") Labyrinth Behind the Palace',
        description: 'Find the dense ancient Colchic boxwood hedges thriving in the humid garden.',
        tag: 'Very Niche Hunt',
        iconName: 'Search',
        hint: 'Head toward the shaded northern boundary of the park.',
        lore: 'Colchic boxwood is a living Tertiary-era relic species of Western Georgia.',
        xp: 80,
      },
    ],
    oddities: [
      {
        title: 'Learn the Story of Murat & the Dadiani Reliquary',
        description: 'Inspect the exterior inscription honoring Prince Achille Murat’s 1868 marriage into Samegrelo.',
        tag: 'Very Niche Oddity',
        iconName: 'Eye',
        hint: 'Look near the main palace museum entrance.',
        lore: 'Napoleon’s nephew married Princess Salome Dadiani, linking Paris and Zugdidi.',
        xp: 85,
      },
    ],
    challenges: [
      {
        title: 'Spot Cold-Pressed Green Adjika Paste Ingredients',
        description: 'Ask a market master the secret herb ratio behind emerald Megrelian green adjika.',
        tag: 'Very Niche Dare',
        iconName: 'Sparkles',
        hint: 'Fresh cilantro, green chili, garlic, and blue fenugreek.',
        lore: 'Unlike red adjika, green adjika shines with fresh wild mountain herbs.',
        xp: 80,
      },
    ],
    taverns: [
      {
        title: 'Very Niche Dish: Roasted Hazelnut Bazhe over Ghomi',
        description: 'Taste silky white cornmeal ghomi crowned with roasted Samegrelo walnut-hazelnut sauce.',
        tag: 'Very Niche Tavern',
        iconName: 'Utensils',
        hint: 'Samegrelo produces some of the finest hazelnuts on Earth.',
        lore: 'Cold walnut-and-garlic bazhe balances piping hot ghomi.',
        xp: 85,
      },
    ],
  },
  telavi: {
    titles: ['Very Niche: Beeswax Kvevri Acoustic Resonance Hunt'],
    subtitles: ['Hyper-specific Kakhetian pottery marks, clay stamps & forgotten silk routes'],
    archetypes: ['Kakhetian Wine Knight', 'Master of the Sacred Broth'],
    hunts: [
      {
        title: 'Find the Potter’s Thumbprint Seal on a Buried Qvevri Rim',
        description: 'Inspect an exposed earthenware vessel collar for the maker’s clay guild stamp.',
        tag: 'Very Niche Hunt',
        iconName: 'Search',
        hint: 'Check traditional courtyard maranis around Telavi.',
        lore: 'Vardisubani potters still seal giant qvevri amphorae with wild cherry bark and beeswax.',
        xp: 85,
      },
    ],
    oddities: [
      {
        title: 'Spot the Carved Grape-Leaf Capital on Erekle’s Balcony',
        description: 'Trace the wooden lacework overlooking the royal bathhouse roof.',
        tag: 'Very Niche Oddity',
        iconName: 'Eye',
        hint: 'Look along the eastern pavilion of Batonistsikhe.',
        lore: 'Open galleries caught cool evening breezes off the Gombori range.',
        xp: 80,
      },
    ],
    challenges: [
      {
        title: 'Recite a 1-Line Kakhetian Toast to the Vine',
        description: 'Raise a glass (wine or grape juice) to "Gaumarjos" while facing Alazani Valley.',
        tag: 'Very Niche Dare',
        iconName: 'Compass',
        hint: 'Keep it heartfelt and brief.',
        lore: 'Kakheti cultivates over half of Georgia’s historic 525 endemic grape varieties.',
        xp: 80,
      },
    ],
    taverns: [
      {
        title: 'Very Niche Dish: Grape-Leaf Tolma Cooked Over Vine Cuttings',
        description: 'Savor tender spring grapevine parcels simmered slowly with fresh mint and garlic yogurt.',
        tag: 'Very Niche Tavern',
        iconName: 'Utensils',
        hint: 'Look for wood-fired regional kitchens in Old Telavi.',
        lore: 'Dry pruned grapevine canes ("tsalami") impart an unmistakable smoky sweetness.',
        xp: 85,
      },
    ],
  },
};

export function getPremiumPool(questTier: QuestTier, cityId: GeorgiaCity): PremiumQuestPool | null {
  if (questTier === 'rare') {
    return RARE_QUEST_POOLS[cityId] || RARE_QUEST_POOLS.tbilisi;
  }
  if (questTier === 'very_niche') {
    return VERY_NICHE_QUEST_POOLS[cityId] || VERY_NICHE_QUEST_POOLS.tbilisi;
  }
  return null;
}
