export type FlavorId =
  | 'mint-lime'
  | 'pineapple-twist'
  | 'aloe-lychee'
  | 'mango-peach';

export interface ServeModeStop {
  id: 'ice-cold' | 'crushed-ice' | 'spritz';
  label: string;
  tempLabel: string;
  bg: string;
  bgGradient: string;
  fg: string;
  subtleFg: string;
  tastingNote: string;
  recipeTitle: string;
  ingredients: [string, string, string];
  canTiltZ: number;
  canTiltX: number;
  canRotYOffset: number;
  canZoomOffset: number;
  canPosYOffset: number;
}

export interface FlavorConfig {
  id: FlavorId;
  name: string;
  shortName: string;
  texturePath: string;
  studioBg: string;
  heroText: string;
  heroSubtle: string;
  canBase: string;
  canBlob: string;
  canSlogan: [string, string, string];
  canTitleLines: string[];
  canSubline?: string;
  fruitType: 'mint-lime' | 'pineapple' | 'aloe-lychee' | 'mango-peach';
  juicePct: string;
  kcal: number;
  kj: number;
  carbs: string;
  sugars: string;
  barcode: string;
  tagline: string;
  storyTitle: string;
  storyBody: string;
  ingredientsList: string;
  serveModes: [ServeModeStop, ServeModeStop, ServeModeStop];
}

export const MOJO_FLAVORS: Record<FlavorId, FlavorConfig> = {
  'mint-lime': {
    id: 'mint-lime',
    name: 'Mint / Lime',
    shortName: 'Mint / Lime',
    texturePath: '/textures/mint-lime.svg',
    studioBg: '#69A56F',
    heroText: '#FFFFFF',
    heroSubtle: 'rgba(255, 255, 255, 0.78)',
    canBase: '#1BA858',
    canBlob: '#F7E633',
    canSlogan: ['LOUD.', 'JUICY.', 'COOL'],
    canTitleLines: ['MINT / LIME'],
    fruitType: 'mint-lime',
    juicePct: '12%',
    kcal: 34,
    kj: 144,
    carbs: '8.1 g',
    sugars: '7.8 g',
    barcode: '4 820194 730119',
    tagline: 'Fresh garden mint, pressed Persian lime, and light sparkling water.',
    storyTitle: 'Crisp botanical refreshment, pressed from real fruit.',
    storyBody:
      'Crafted in Ukraine for warm afternoons and long evenings, MOJO Mint / Lime brings together real lime and apple juices with bright garden spearmint and fine sparkling water. Clean on the palate, lightly sweet, and free from artificial colours or flavours.',
    ingredientsList:
      'Sparkling artesian water, concentrated lime and apple juices (12%), natural mint extract, sugar, citric acid.',
    serveModes: [
      {
        id: 'ice-cold',
        label: 'Ice Cold · 4°C',
        tempLabel: 'Chilled to 4°C',
        bg: '#134D30',
        bgGradient:
          'radial-gradient(circle at 74% 46%, #2D8A56 0%, #155333 44%, #0B301D 92%)',
        fg: '#FFFFFF',
        subtleFg: 'rgba(255, 255, 255, 0.78)',
        tastingNote:
          'Bright garden spearmint arrives first, followed by crisp Persian lime zest and delicate, lively effervescence.',
        recipeTitle: 'Chilled Straight Pour',
        ingredients: [
          'One 330 ml can of MOJO Mint / Lime chilled to 4°C',
          'Pre-chilled thin-walled highball glass',
          'A lightly slapped sprig of fresh garden mint',
        ],
        canTiltZ: -0.04,
        canTiltX: 0.04,
        canRotYOffset: -0.03,
        canZoomOffset: -0.22,
        canPosYOffset: 0,
      },
      {
        id: 'crushed-ice',
        label: 'Over Crushed Ice',
        tempLabel: 'Pebble Ice Serve',
        bg: '#145132',
        bgGradient:
          'radial-gradient(circle at 73% 48%, #30925B 0%, #165635 45%, #0C3420 92%)',
        fg: '#FFFFFF',
        subtleFg: 'rgba(255, 255, 255, 0.78)',
        tastingNote:
          'Slow-melting pebble ice softens the citrus edge into an effortless botanical cooler with lingering fresh lime aroma.',
        recipeTitle: 'Garden Ice Cooler',
        ingredients: [
          '150 g finely cracked pebble ice in a tall tumbler',
          'Two fresh lime wheels pressed gently against the glass',
          'A lightly slapped sprig of fresh garden mint',
        ],
        canTiltZ: -0.11,
        canTiltX: 0.06,
        canRotYOffset: 0.02,
        canZoomOffset: -0.14,
        canPosYOffset: -0.24,
      },
      {
        id: 'spritz',
        label: 'Zero-Proof Spritz',
        tempLabel: '0% ABV Aperitif',
        bg: '#3B5C35',
        bgGradient:
          'radial-gradient(circle at 74% 46%, #6B8D4B 0%, #3A5A35 46%, #1D341E 92%)',
        fg: '#FFFFFF',
        subtleFg: 'rgba(255, 255, 255, 0.8)',
        tastingNote:
          'Thinly sliced cucumber ribbons and a whisper of flaky sea salt turn MOJO into a refined alcohol-free summer spritz.',
        recipeTitle: 'Kyiv Botanical Spritz',
        ingredients: [
          '15 ml chilled cucumber and elderflower cordial',
          'Fresh cucumber ribbon and a pinch of flaky sea salt',
          'Top generously with ice-cold MOJO Mint / Lime',
        ],
        canTiltZ: 0.2,
        canTiltX: 0.06,
        canRotYOffset: -0.05,
        canZoomOffset: -0.16,
        canPosYOffset: 0.02,
      },
    ],
  },
  'pineapple-twist': {
    id: 'pineapple-twist',
    name: 'Pineapple Twist',
    shortName: 'Pineapple Twist',
    texturePath: '/textures/pineapple-twist.svg',
    studioBg: '#CC4E3C',
    heroText: '#FFFFFF',
    heroSubtle: 'rgba(255, 255, 255, 0.8)',
    canBase: '#E04F33',
    canBlob: '#FAD83B',
    canSlogan: ['FRESH.', 'FUNKY.', 'MAGIC'],
    canTitleLines: ['PINEAPPLE', 'TWIST'],
    canSubline: 'PINEAPPLE / STRAWBERRY / LEMONGRASS',
    fruitType: 'pineapple',
    juicePct: '15%',
    kcal: 38,
    kj: 161,
    carbs: '9.0 g',
    sugars: '8.6 g',
    barcode: '4 820194 730225',
    tagline: 'Golden pineapple, wild strawberry, and fragrant lemongrass.',
    storyTitle: 'Sun-ripened pineapple balanced with bright berry and lemongrass.',
    storyBody:
      'A lively tropical triad built on 15% real pineapple and strawberry juices with a subtle herbal lift from aromatic lemongrass. Vibrant, juicy, and cleanly balanced with zero artificial dyes or synthetic flavours.',
    ingredientsList:
      'Sparkling artesian water, pineapple and strawberry juices (15%), natural lemongrass extract, sugar, citric acid.',
    serveModes: [
      {
        id: 'ice-cold',
        label: 'Ice Cold · 4°C',
        tempLabel: 'Chilled to 4°C',
        bg: '#7D281E',
        bgGradient:
          'radial-gradient(circle at 74% 46%, #D9573B 0%, #8C2B20 45%, #471410 92%)',
        fg: '#FFFFFF',
        subtleFg: 'rgba(255, 255, 255, 0.8)',
        tastingNote:
          'Ripe golden pineapple leads upfront, brightened by juicy red strawberry and a crisp citrusy lemongrass finish.',
        recipeTitle: 'Chilled Sun Pour',
        ingredients: [
          'One 330 ml can of MOJO Pineapple Twist at 4°C',
          'Chilled stemless tulip glass',
          'Fresh lemongrass stalk or pineapple frond garnish',
        ],
        canTiltZ: -0.04,
        canTiltX: 0.04,
        canRotYOffset: -0.03,
        canZoomOffset: -0.22,
        canPosYOffset: 0,
      },
      {
        id: 'crushed-ice',
        label: 'Over Crushed Ice',
        tempLabel: 'Pebble Ice Serve',
        bg: '#842A20',
        bgGradient:
          'radial-gradient(circle at 73% 48%, #E15F40 0%, #922F23 45%, #4D1611 92%)',
        fg: '#FFFFFF',
        subtleFg: 'rgba(255, 255, 255, 0.8)',
        tastingNote:
          'Over crushed ice the berry aromatics open up, creating a breezy, sun-drenched afternoon refresher.',
        recipeTitle: 'Coral Terrace Crush',
        ingredients: [
          'Generous scoop of cracked ice in a clear tumbler',
          'Three sliced ripe strawberries pressed softly',
          'Full pour of MOJO Pineapple Twist',
        ],
        canTiltZ: -0.11,
        canTiltX: 0.06,
        canRotYOffset: 0.02,
        canZoomOffset: -0.14,
        canPosYOffset: -0.24,
      },
      {
        id: 'spritz',
        label: 'Zero-Proof Spritz',
        tempLabel: '0% ABV Aperitif',
        bg: '#8F3C20',
        bgGradient:
          'radial-gradient(circle at 74% 46%, #E87D3E 0%, #9E4222 46%, #521E0E 92%)',
        fg: '#FFFFFF',
        subtleFg: 'rgba(255, 255, 255, 0.82)',
        tastingNote:
          'Chilled coconut water and a hint of fresh ginger elevate the tropical juice base into an easy golden-hour spritz.',
        recipeTitle: 'Sunset Lemongrass Highball',
        ingredients: [
          '30 ml chilled young coconut water',
          '5 ml freshly pressed ginger juice over clear ice',
          'Top with MOJO Pineapple Twist',
        ],
        canTiltZ: 0.2,
        canTiltX: 0.06,
        canRotYOffset: -0.05,
        canZoomOffset: -0.16,
        canPosYOffset: 0.02,
      },
    ],
  },
  'aloe-lychee': {
    id: 'aloe-lychee',
    name: 'Aloe Vera Lychee',
    shortName: 'Aloe Lychee',
    texturePath: '/textures/aloe-lychee.svg',
    studioBg: '#CE327B',
    heroText: '#FFFFFF',
    heroSubtle: 'rgba(255, 255, 255, 0.8)',
    canBase: '#E5539B',
    canBlob: '#C8DC4B',
    canSlogan: ['VIVID.', 'WILD.', 'PULSE'],
    canTitleLines: ['ALOE VERA', 'LYCHEE'],
    fruitType: 'aloe-lychee',
    juicePct: '14%',
    kcal: 32,
    kj: 136,
    carbs: '7.6 g',
    sugars: '7.2 g',
    barcode: '4 820194 730331',
    tagline: 'Delicate pink lychee, soothing aloe vera, and crisp light fizz.',
    storyTitle: 'Softly floral lychee meets cool botanical aloe vera.',
    storyBody:
      'Our lightest and most aromatic lemonade: 14% natural lychee and grape juices layered with cooling aloe vera extract and gentle sparkling water. Refreshingly smooth, naturally tinted, and crafted in Ukraine.',
    ingredientsList:
      'Sparkling artesian water, lychee and white grape juices (14%), natural aloe vera extract, sugar, citric acid.',
    serveModes: [
      {
        id: 'ice-cold',
        label: 'Ice Cold · 4°C',
        tempLabel: 'Chilled to 4°C',
        bg: '#6F1841',
        bgGradient:
          'radial-gradient(circle at 74% 46%, #CC3B7C 0%, #7B1A49 45%, #3E0B24 92%)',
        fg: '#FFFFFF',
        subtleFg: 'rgba(255, 255, 255, 0.8)',
        tastingNote:
          'Silky botanical aloe opens cleanly into perfumed pink lychee and a whisper-light sparkling finish.',
        recipeTitle: 'Chilled Floral Pour',
        ingredients: [
          'One 330 ml can of MOJO Aloe Vera Lychee at 4°C',
          'Thin crystal wine glass or coupe',
          'Expressed ribbon of pink grapefruit peel',
        ],
        canTiltZ: -0.04,
        canTiltX: 0.04,
        canRotYOffset: -0.03,
        canZoomOffset: -0.22,
        canPosYOffset: 0,
      },
      {
        id: 'crushed-ice',
        label: 'Over Crushed Ice',
        tempLabel: 'Pebble Ice Serve',
        bg: '#761A46',
        bgGradient:
          'radial-gradient(circle at 73% 48%, #D64185 0%, #831D4E 45%, #430C27 92%)',
        fg: '#FFFFFF',
        subtleFg: 'rgba(255, 255, 255, 0.8)',
        tastingNote:
          'Poured over fine ice, the fragrant lychee bouquet blooms while keeping every sip featherlight and crisp.',
        recipeTitle: 'Lychee Mist Cooler',
        ingredients: [
          'Glass filled to the rim with clear crushed ice',
          'Two chilled whole lychees on a wooden pick',
          'Full pour of MOJO Aloe Vera Lychee',
        ],
        canTiltZ: -0.11,
        canTiltX: 0.06,
        canRotYOffset: 0.02,
        canZoomOffset: -0.14,
        canPosYOffset: -0.24,
      },
      {
        id: 'spritz',
        label: 'Zero-Proof Spritz',
        tempLabel: '0% ABV Aperitif',
        bg: '#85284B',
        bgGradient:
          'radial-gradient(circle at 74% 46%, #DC5A7E 0%, #8E2C50 46%, #4A1228 92%)',
        fg: '#FFFFFF',
        subtleFg: 'rgba(255, 255, 255, 0.82)',
        tastingNote:
          'Cold-brew jasmine tea and sweet basil weave with aloe and lychee into an elegant gallery-evening aperitif.',
        recipeTitle: 'Odesa Rose Aperitif',
        ingredients: [
          '25 ml cold-brewed jasmine white tea',
          'Fresh sweet basil leaf and a squeeze of yuzu or lemon',
          'Top with chilled MOJO Aloe Vera Lychee',
        ],
        canTiltZ: 0.2,
        canTiltX: 0.06,
        canRotYOffset: -0.05,
        canZoomOffset: -0.16,
        canPosYOffset: 0.02,
      },
    ],
  },
  'mango-peach': {
    id: 'mango-peach',
    name: 'Mango Peach',
    shortName: 'Mango Peach',
    texturePath: '/textures/mango-peach.svg',
    studioBg: '#95C16B',
    heroText: '#182414',
    heroSubtle: 'rgba(24, 36, 20, 0.72)',
    canBase: '#DF5A2C',
    canBlob: '#A9D16B',
    canSlogan: ['HAPPY.', 'HYPED.', 'NOW'],
    canTitleLines: ['MANGO', 'PEACH'],
    fruitType: 'mango-peach',
    juicePct: '16%',
    kcal: 40,
    kj: 169,
    carbs: '9.5 g',
    sugars: '9.1 g',
    barcode: '4 820194 730447',
    tagline: 'Velvety ripe mango, orchard white peach, and sparkling freshness.',
    storyTitle: 'Lush stone fruit transformed into a bright sparkling lemonade.',
    storyBody:
      'Blending 16% real mango purée and orchard peach juice with brisk sparkling water, MOJO Mango Peach delivers rich sun-warmed fruit depth that finishes remarkably clean and refreshing.',
    ingredientsList:
      'Sparkling artesian water, mango purée and peach juice (16%), natural fruit extracts, sugar, citric acid.',
    serveModes: [
      {
        id: 'ice-cold',
        label: 'Ice Cold · 4°C',
        tempLabel: 'Chilled to 4°C',
        bg: '#3B5C2B',
        bgGradient:
          'radial-gradient(circle at 74% 46%, #74A64E 0%, #3E632B 45%, #1E3416 92%)',
        fg: '#FFFFFF',
        subtleFg: 'rgba(255, 255, 255, 0.82)',
        tastingNote:
          'Lush mango nectar opens smoothly before bright orchard peach and lively bubbles lift the finish.',
        recipeTitle: 'Chilled Orchard Pour',
        ingredients: [
          'One 330 ml can of MOJO Mango Peach chilled to 4°C',
          'Tall fluted glass straight from the fridge',
          'Thin crescent slice of fresh white peach',
        ],
        canTiltZ: -0.04,
        canTiltX: 0.04,
        canRotYOffset: -0.03,
        canZoomOffset: -0.22,
        canPosYOffset: 0,
      },
      {
        id: 'crushed-ice',
        label: 'Over Crushed Ice',
        tempLabel: 'Pebble Ice Serve',
        bg: '#7A381D',
        bgGradient:
          'radial-gradient(circle at 73% 48%, #DE6D35 0%, #8C3D1D 45%, #471C0B 92%)',
        fg: '#FFFFFF',
        subtleFg: 'rgba(255, 255, 255, 0.82)',
        tastingNote:
          'Crushed ice turns the velvety stone-fruit juice into an effortless sunlit patio cooler.',
        recipeTitle: 'Golden Orchard Crush',
        ingredients: [
          '160 g finely crushed ice in a heavy tumbler',
          'Fresh sprig of lemon thyme and orange twist',
          'Full pour of MOJO Mango Peach',
        ],
        canTiltZ: -0.11,
        canTiltX: 0.06,
        canRotYOffset: 0.02,
        canZoomOffset: -0.14,
        canPosYOffset: -0.24,
      },
      {
        id: 'spritz',
        label: 'Zero-Proof Spritz',
        tempLabel: '0% ABV Aperitif',
        bg: '#8C441E',
        bgGradient:
          'radial-gradient(circle at 74% 46%, #EC873F 0%, #994A20 46%, #4F220C 92%)',
        fg: '#FFFFFF',
        subtleFg: 'rgba(255, 255, 255, 0.84)',
        tastingNote:
          'Aromatic rosemary and bright lime juice complement the mango-peach base for a warm evening aperitif.',
        recipeTitle: 'Rosemary Nectar Spritz',
        ingredients: [
          '10 ml freshly squeezed lime juice over large ice cubes',
          'Lightly bruised fresh rosemary sprig',
          'Top generously with MOJO Mango Peach',
        ],
        canTiltZ: 0.2,
        canTiltX: 0.06,
        canRotYOffset: -0.05,
        canZoomOffset: -0.16,
        canPosYOffset: 0.02,
      },
    ],
  },
};

export const FLAVOR_LIST: FlavorConfig[] = [
  MOJO_FLAVORS['mint-lime'],
  MOJO_FLAVORS['pineapple-twist'],
  MOJO_FLAVORS['aloe-lychee'],
  MOJO_FLAVORS['mango-peach'],
];

export interface PairingItem {
  id: string;
  title: string;
  description: string;
  flavorId: FlavorId;
  surface: string;
  ink: string;
  accent: string;
}

export const PAIRING_ITEMS: PairingItem[] = [
  {
    id: 'street-tacos',
    title: 'Street Tacos',
    description:
      'Charred corn tortillas, fresh cilantro, and the crisp lift of chilled Mint / Lime.',
    flavorId: 'mint-lime',
    surface: '#E6EFE6',
    ink: '#17281B',
    accent: '#1BA858',
  },
  {
    id: 'rooftop-sunset',
    title: 'Rooftop Sunset',
    description:
      'Warm evening light, good conversation, and sun-ripened Pineapple Twist over ice.',
    flavorId: 'pineapple-twist',
    surface: '#F7E7E2',
    ink: '#2D1712',
    accent: '#E04F33',
  },
  {
    id: 'city-walks',
    title: 'Afternoon City Walks',
    description:
      'Sunlit boulevards, gallery visits, and the light floral clarity of Aloe Vera Lychee.',
    flavorId: 'aloe-lychee',
    surface: '#F6E6EE',
    ink: '#2B1320',
    accent: '#CE327B',
  },
  {
    id: 'late-night-vinyl',
    title: 'Late-Night Vinyl',
    description:
      'Easy zero-proof energy and velvety Mango Peach poured cold into tall glasses.',
    flavorId: 'mango-peach',
    surface: '#EEF3E5',
    ink: '#1E2916',
    accent: '#DF5A2C',
  },
];

export interface CanScrollState {
  posX: number;
  posY: number;
  posZ: number;
  mobilePosY: number;
  mobileScale: number;
  desktopScale: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  camZ: number;
  servePresence: number;
  serveModeValue: number;
  serveSwitchImpulse: number;
  serveTiltZ: number;
  serveTiltX: number;
  serveRotYOffset: number;
  serveZoomOffset: number;
  servePosYOffset: number;
  flavorSpinImpulse: number;
  activeFlavor: FlavorId;
  visibleOpacity: number;
}

export const INITIAL_CAN_POSE = {
  posX: 0,
  posY: -0.02,
  posZ: 0,
  mobilePosY: 0.06,
  mobileScale: 0.62,
  desktopScale: 0.88,
  rotX: 0.08,
  rotY: 0.04,
  rotZ: -0.11,
  camZ: 6.85,
  servePresence: 0,
  visibleOpacity: 1,
};

export const canScrollState: CanScrollState = {
  ...INITIAL_CAN_POSE,
  serveModeValue: 0,
  serveSwitchImpulse: 0,
  serveTiltZ: 0,
  serveTiltX: 0,
  serveRotYOffset: 0,
  serveZoomOffset: 0,
  servePosYOffset: 0,
  flavorSpinImpulse: 0,
  activeFlavor: 'mint-lime',
};
