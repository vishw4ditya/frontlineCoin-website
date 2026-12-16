export const METAL_FINISHES = {
  'antique-brass': {
    label: 'Antique Brass',
    baseHex: '#C59B3E',
    highlightHex: '#E8CA74',
    patinaHex: '#3B2C10',
    secondaryMetalHex: '#D8B355',
    metalness: 0.92,
    roughness: 0.34,
    antiqueStrength: 0.65,
    swatchGradient: 'linear-gradient(135deg, #E8CA74 0%, #B88B2E 50%, #5B4316 100%)',
  },
  'polished-gold': {
    label: 'Polished Gold',
    baseHex: '#F3C64F',
    highlightHex: '#FFF0A8',
    patinaHex: '#8E6714',
    secondaryMetalHex: '#FFE074',
    metalness: 0.98,
    roughness: 0.14,
    antiqueStrength: 0.18,
    swatchGradient: 'linear-gradient(135deg, #FFF0A8 0%, #E7B638 55%, #A67916 100%)',
  },
  'antique-silver': {
    label: 'Antique Silver',
    baseHex: '#C6CCD4',
    highlightHex: '#F3F6FA',
    patinaHex: '#30363F',
    secondaryMetalHex: '#DCE2EA',
    metalness: 0.94,
    roughness: 0.3,
    antiqueStrength: 0.62,
    swatchGradient: 'linear-gradient(135deg, #F3F6FA 0%, #A9B2BE 55%, #434B56 100%)',
  },
  'dual-plated': {
    label: 'Dual Plated',
    baseHex: '#CFD6DF',
    highlightHex: '#F8FAFC',
    patinaHex: '#2B313B',
    secondaryMetalHex: '#F0C244',
    metalness: 0.96,
    roughness: 0.19,
    antiqueStrength: 0.28,
    swatchGradient: 'linear-gradient(135deg, #F0C244 0%, #F0C244 48%, #CFD6DF 52%, #7D8794 100%)',
  },
  'tactical-black': {
    label: 'Tactical Black',
    baseHex: '#252930',
    highlightHex: '#57606E',
    patinaHex: '#0D0E11',
    secondaryMetalHex: '#D8A938',
    metalness: 0.84,
    roughness: 0.38,
    antiqueStrength: 0.45,
    swatchGradient: 'linear-gradient(135deg, #525965 0%, #1E2228 60%, #0A0B0D 100%)',
  },
  'rose-copper': {
    label: 'Rose Copper',
    baseHex: '#CC7A56',
    highlightHex: '#F3B496',
    patinaHex: '#422014',
    secondaryMetalHex: '#E89B78',
    metalness: 0.94,
    roughness: 0.25,
    antiqueStrength: 0.5,
    swatchGradient: 'linear-gradient(135deg, #F3B496 0%, #C7724D 55%, #5C2E1B 100%)',
  },
};

export const SILHOUETTE_SHAPES = [
  { id: 'round', label: 'Round' },
  { id: 'shield', label: 'Shield' },
  { id: 'star', label: 'Star' },
  { id: 'dogtag', label: 'Dog Tag' },
  { id: 'hexagon', label: 'Hexagon' },
];

export const EDGE_STYLES = [
  { id: 'rope', label: 'Rope Edge' },
  { id: 'reeded', label: 'Reeded' },
  { id: 'diamond', label: 'Diamond Cut' },
  { id: 'flat', label: 'Flat Laser' },
];

export const EDITABLE_PARTS = [
  {
    id: 'all',
    label: 'Whole Coin',
    shortLabel: 'All',
    placeholder: 'Describe any overall change (e.g. "Switch to polished gold with crimson enamel and a wolf emblem")...',
    suggestions: ['Polished gold & crimson', 'Tactical black stealth', 'Antique silver & navy'],
  },
  {
    id: 'emblem',
    label: 'Front Center Emblem',
    shortLabel: 'Front Art',
    placeholder: 'Modify the front 3D relief (e.g. "Sculpt a fierce roaring dragon with wide wings" or "astronaut helmet")...',
    suggestions: ['Fierce roaring wolf', 'Spartan warrior helmet', 'Astronaut helmet', 'Rising phoenix flames'],
  },
  {
    id: 'ring-text',
    label: 'Outer Rim & Lettering',
    shortLabel: 'Rim Text',
    placeholder: 'Edit front/back text (e.g. "Front top: SPECIAL FORCES, bottom: EST 2026, center tag: 01")...',
    suggestions: ['"SPECIAL FORCES" "EST 2026"', '"PROTECT & SERVE" "HONOR"', '"APEX EDITION" "UNIT 07"'],
  },
  {
    id: 'edge',
    label: 'Edge Trim & Cut',
    shortLabel: 'Edge',
    placeholder: 'Change edge style or laser text (e.g. "Diamond cross-cut edge" or "Flat edge engraved SERIAL 001")...',
    suggestions: ['Rope twisted edge', 'Diamond cross-cut edge', 'Reeded milled edge', 'Flat laser engraved'],
  },
  {
    id: 'metal',
    label: 'Metal Body & Shape',
    shortLabel: 'Metal',
    placeholder: 'Change metal plating or silhouette (e.g. "Dual plated gold & silver shield" or "Rose copper hexagon")...',
    suggestions: ['Dual plated gold & silver', 'Antique brass shield', 'Tactical black dog tag', 'Rose copper star'],
  },
  {
    id: 'enamel',
    label: 'Enamel, Dome & Glow',
    shortLabel: 'Enamel',
    placeholder: 'Change enamel colors, dome, or glow (e.g. "Crimson red & gold enamel with glowing cyan + epoxy dome")...',
    suggestions: ['Thin Blue Line + glow', 'Crimson & tactical black', 'Add glossy epoxy dome', 'Neon cyber cyan glow'],
  },
  {
    id: 'back-emblem',
    label: 'Back Relief & Serial',
    shortLabel: 'Back Art',
    placeholder: 'Modify the reverse emblem or serial (e.g. "Compass emblem on back with serial 007/100")...',
    suggestions: ['Shield crest + 001/100', 'Flag line reverse', 'Crown emblem + serial'],
  },
  {
    id: 'hardware',
    label: 'Hardware & Ribbon',
    shortLabel: 'Hardware',
    placeholder: 'Modify attachments (e.g. "Crimson, white, and navy neck ribbon" or "Convert to bottle opener")...',
    suggestions: ['Crimson & navy ribbon', 'Convert to lapel pin', 'Convert to duty badge'],
  },
];

export const PRODUCT_TYPES = [
  {
    id: 'challenge-coin',
    name: 'CHALLENGE COINS',
    tagline: '2D & 3D minted coins with custom edges & plating',
    popular: true,
    defaultShape: 'round',
    defaultFinish: 'antique-brass',
    defaultEdge: 'rope',
    samplePrompts: [
      {
        label: 'Thin Blue Line Eagle',
        prompt: 'Antique brass 3D sculpted eagle challenge coin with Thin Blue Line tactical black enamel, rope edge, and text "PROTECT & SERVE" "HONOR FIRST"',
      },
      {
        label: 'Glowing Cyber Wolf',
        prompt: 'Tactical black and gold dual-plated wolf crest coin with glowing neon cyan accents, diamond cross-cut edge, and epoxy dome',
      },
      {
        label: 'Crimson Heart Emblem',
        prompt: 'Polished gold commemorative coin with a 3D sculpted heart emblem, crimson red and white enamel, rope edge, and text "HONOR" "FOREVER"',
      },
    ],
  },
  {
    id: 'lapel-pin',
    name: 'LAPEL PINS',
    tagline: 'Hard or soft enamel pins with clutch backing',
    defaultShape: 'shield',
    defaultFinish: 'polished-gold',
    defaultEdge: 'flat',
    samplePrompts: [
      {
        label: 'Gold Crest Pin',
        prompt: 'Polished gold shield lapel pin with navy blue and crimson enamel, crown emblem, epoxy dome, and "UNIT 01"',
      },
      {
        label: 'Phoenix Honor Pin',
        prompt: 'Dual plated rose copper and gold rising phoenix pin with tactical black enamel and glowing ember accents',
      },
    ],
  },
  {
    id: 'duty-badge',
    name: 'DUTY BADGES',
    tagline: 'Solid metal shields, stars & miniature replicas',
    defaultShape: 'shield',
    defaultFinish: 'antique-silver',
    defaultEdge: 'reeded',
    samplePrompts: [
      {
        label: 'Metro Shield Badge',
        prompt: 'Antique silver police shield duty badge with high-relief eagle crest, navy blue enamel banner "METRO COMMAND", and serial number 001/100',
      },
      {
        label: '7-Point Sheriff Star',
        prompt: 'Polished gold sheriff star badge with antique brass center star, tactical black lettering "COUNTY SHERIFF", and reeded rim',
      },
    ],
  },
  {
    id: 'medal-ribbon',
    name: 'MEDALS & RIBBONS',
    tagline: 'Commemorative service medals with neck drape',
    defaultShape: 'round',
    defaultFinish: 'polished-gold',
    defaultEdge: 'rope',
    samplePrompts: [
      {
        label: 'Valor Service Medal',
        prompt: 'Polished gold service medal with crimson and navy neck ribbon, 3D sword and wings emblem, and text "DISTINGUISHED VALOR"',
      },
      {
        label: 'Summit Marathon Medal',
        prompt: 'Antique brass finisher medal with mountain peak relief, olive drab and gold enamel, and glowing sky accents',
      },
    ],
  },
  {
    id: 'bottle-opener',
    name: 'BOTTLE OPENERS',
    tagline: 'Heavyweight tactical coins with cutout opener',
    defaultShape: 'dogtag',
    defaultFinish: 'tactical-black',
    defaultEdge: 'diamond',
    samplePrompts: [
      {
        label: 'Spartan Tactical Opener',
        prompt: 'Tactical black heavy bottle opener dog tag with 3D spartan helmet, olive drab enamel, diamond cross-cut edge, and "COLD STEEL"',
      },
      {
        label: 'Anchor Crew Opener',
        prompt: 'Antique brass round tactical bottle opener coin with anchor and compass relief, navy blue enamel, and rope edge',
      },
    ],
  },
  {
    id: 'vehicle-badge',
    name: 'VEHICLE BADGES',
    tagline: 'Heavy metal automotive emblems with 3M adhesive',
    defaultShape: 'hexagon',
    defaultFinish: 'dual-plated',
    defaultEdge: 'flat',
    samplePrompts: [
      {
        label: 'Apex Dragon Emblem',
        prompt: 'Dual plated tactical black and silver hexagon vehicle badge with 3D dragon crest, crimson red enamel, and "APEX EDITION"',
      },
      {
        label: 'Trail Wolf Fender Badge',
        prompt: 'Antique silver and tactical black shield automotive badge with howling wolf relief, olive drab accents, and "4X4 TRAIL RATED"',
      },
    ],
  },
];

export const ENAMEL_KEYWORDS = [
  { keywords: ['thin blue line', 'blue line', 'cobalt', 'electric blue'], hex: '#1D6FD8', name: 'Thin Blue Line' },
  { keywords: ['neon cyan', 'cyber', 'cyan', 'turquoise', 'ice blue', 'glowing blue'], hex: '#00E5FF', name: 'Cyber Cyan' },
  { keywords: ['navy', 'midnight blue', 'dark blue', 'royal blue'], hex: '#142952', name: 'Navy Blue' },
  { keywords: ['blue', 'sapphire'], hex: '#1E4E8C', name: 'Tactical Blue' },
  { keywords: ['crimson', 'scarlet', 'blood', 'thin red line', 'red', 'ruby'], hex: '#B81D24', name: 'Crimson Red' },
  { keywords: ['olive', 'drab', 'army', 'od green', 'military green', 'sage'], hex: '#4B5B2A', name: 'Olive Drab' },
  { keywords: ['emerald', 'neon green', 'green', 'forest', 'luminous'], hex: '#15803D', name: 'Emerald Green' },
  { keywords: ['burnt orange', 'orange', 'amber', 'ember', 'flame', 'fire'], hex: '#D95D14', name: 'Burnt Orange' },
  { keywords: ['purple', 'violet', 'amethyst', 'royal purple'], hex: '#6D28D9', name: 'Royal Purple' },
  { keywords: ['tactical black', 'matte black', 'black', 'obsidian', 'stealth', 'dark'], hex: '#16181A', name: 'Tactical Black' },
  { keywords: ['white', 'pearl', 'ivory', 'snow'], hex: '#F3F2EC', name: 'Pearl White' },
  { keywords: ['gold', 'yellow', 'brass'], hex: '#D4A529', name: 'Enamel Gold' },
  { keywords: ['pink', 'rose'], hex: '#DB2777', name: 'Rose Crimson' },
];

export const EMBLEM_MOTIFS = [
  { motif: 'eagle', keywords: ['eagle', 'falcon', 'hawk', 'raptor', 'freedom', 'liberty'], defaultMotto: ['HONOR & DUTY', 'STRENGTH FROM ABOVE'] },
  { motif: 'wolf', keywords: ['wolf', 'wolves', 'k9', 'hound', 'pack', 'howl'], defaultMotto: ['LOYAL TO THE PACK', 'RELENTLESS'] },
  { motif: 'paw', keywords: ['paw', 'dog paw', 'k-9'], defaultMotto: ['LOYAL GUARDIAN', 'K9 UNIT'] },
  { motif: 'lion', keywords: ['lion', 'pride', 'beast', 'courage'], defaultMotto: ['COURAGE & VALOR', 'FEARLESS'] },
  { motif: 'spartan', keywords: ['spartan', 'helmet', 'warrior', 'gladiator', 'molon', 'trojan'], defaultMotto: ['MOLON LABE', 'STAND THE LINE'] },
  { motif: 'skull', keywords: ['skull', 'reaper', 'punisher', 'skeleton', 'ghost', 'death'], defaultMotto: ['NO FEAR', 'NEVER SURRENDER'] },
  { motif: 'heart', keywords: ['heart', 'love', 'valentine', 'soul', 'care'], defaultMotto: ['HEART OF GOLD', 'FOREVER TRUE'] },
  { motif: 'star-badge', keywords: ['sheriff', 'marshal', 'ranger', 'deputy', '7-point'], defaultMotto: ['COUNTY SHERIFF', 'LAW & ORDER'] },
  { motif: 'star', keywords: ['star', '5-point', 'pentagram', 'stellar'], defaultMotto: ['AIM HIGH', 'ALL STAR'] },
  { motif: 'anchor', keywords: ['anchor', 'navy', 'maritime', 'sailor', 'coast guard', 'ship', 'ocean'], defaultMotto: ['ANCHORS AWEIGH', 'STEADY COURSE'] },
  { motif: 'trident', keywords: ['trident', 'poseidon', 'seal team', 'neptune'], defaultMotto: ['SEMPER FORTIS', 'DEEP STRIKE'] },
  { motif: 'phoenix', keywords: ['phoenix', 'rise', 'ashes', 'flame', 'firebird'], defaultMotto: ['RISE FROM ASHES', 'ETERNAL FLAME'] },
  { motif: 'dragon', keywords: ['dragon', 'samurai', 'serpent', 'wyvern', 'mythic'], defaultMotto: ['APEX GUARDIAN', 'FORGED IN FIRE'] },
  { motif: 'mountain', keywords: ['mountain', 'summit', 'peak', 'trail', 'alpine', '4x4', 'offroad'], defaultMotto: ['CONQUER THE SUMMIT', 'NO LIMITS'] },
  { motif: 'sword-wings', keywords: ['sword', 'blade', 'wing', 'wings', 'airborne', 'valor', 'knight'], defaultMotto: ['SWIFT & SILENT', 'DISTINGUISHED VALOR'] },
  { motif: 'flag-line', keywords: ['flag', 'thin blue line', 'patriot', 'usa', 'america', 'stars and stripes'], defaultMotto: ['PROTECT & SERVE', 'HOLD THE LINE'] },
  { motif: 'crown', keywords: ['crown', 'king', 'queen', 'royal', 'sovereign', 'monarch'], defaultMotto: ['CROWNED IN HONOR', 'ELITE SERIES'] },
  { motif: 'compass', keywords: ['compass', 'north', 'explore', 'scout', 'navigator'], defaultMotto: ['TRUE NORTH', 'FIND THE WAY'] },
  { motif: 'cross', keywords: ['cross', 'maltese', 'crucifix', 'faith', 'ems', 'medic'], defaultMotto: ['FAITH & VALOR', 'ALWAYS READY'] },
  { motif: 'scales', keywords: ['scales', 'justice', 'law', 'court', 'balance', 'judge'], defaultMotto: ['EQUAL JUSTICE', 'TRUTH & LAW'] },
  { motif: 'fire-axe', keywords: ['axe', 'firefighter', 'fire dept', 'ladder', 'engine'], defaultMotto: ['FIRST IN LAST OUT', 'FIRE RESCUE'] },
  { motif: 'moon-crescent', keywords: ['moon', 'crescent', 'lunar', 'night'], defaultMotto: ['NIGHT WATCH', 'SILENT SENTINEL'] },
  { motif: 'sunburst', keywords: ['sun', 'sunburst', 'solar', 'radiant', 'dawn'], defaultMotto: ['DAWN PATROL', 'ENDLESS LIGHT'] },
  { motif: 'diamond', keywords: ['diamond', 'gem', 'jewel', 'crystal'], defaultMotto: ['UNBREAKABLE', 'FORGED PURE'] },
  { motif: 'rose', keywords: ['rose', 'flower', 'floral', 'petal'], defaultMotto: ['ETERNAL HONOR', 'IN MEMORY'] },
  { motif: 'lightning', keywords: ['lightning', 'thunder', 'bolt', 'flash', 'volt', 'strike'], defaultMotto: ['STRIKE FAST', 'THUNDERBOLT'] },
  { motif: 'clover', keywords: ['clover', 'shamrock', 'irish', 'luck', 'four leaf'], defaultMotto: ['FORTUNE & HONOR', 'LUCKY STRIKE'] },
  { motif: 'infinity', keywords: ['infinity', 'eternal', 'loop', 'forever'], defaultMotto: ['FOREVER BOUND', 'ENDLESS'] },
  { motif: 'shield-crest', keywords: ['shield', 'police', 'crest', 'badge', 'swat', 'patrol', 'defender'], defaultMotto: ['PROTECT & SERVE', 'HONOR FIRST'] },
];

export const VALID_EMBLEMS = [
  ...EMBLEM_MOTIFS.map((m) => m.motif),
  'monogram',
];

export const VALID_EMBLEM_SET = new Set(VALID_EMBLEMS);
