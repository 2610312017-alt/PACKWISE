/**
 * Eight progressively challenging campaign levels plus Clothing Shop mode orders.
 * Each level enforces deterministic item sets so players can replay and benchmark
 * Manual vs FFD vs BFD, while higher levels introduce multi-order queues,
 * rare/legendary customers, and live pet carriers.
 */

export const LEVELS = [
  {
    level: 1,
    title: 'Beginner Packer',
    subtitle: 'Simple drag-and-drop into one standard carton',
    allowedBoxes: ['small'],
    defaultBox: 'small',
    timeLimit: 180,
    unlockStars: 0,
    requireStamp: false,
    tip: 'Drag each item onto the blue box grid, fold & tape the box, add a shipping label, then press Dispatch.',
    orders: [
      {
        orderCode: '101',
        customerId: 'maya',
        rarity: 'common',
        items: ['notebook', 'notebook', 'chocolate', 'socks', 'candy', 'sharpener'],
      },
    ],
  },
  {
    level: 2,
    title: 'Smart Arrangement',
    subtitle: 'Mixed dimensions and 90-degree rotation',
    allowedBoxes: ['medium'],
    defaultBox: 'medium',
    timeLimit: 180,
    unlockStars: 1,
    requireStamp: false,
    tip: 'Press R (or click Rotate) to turn items 90° so they interlock tightly inside the 6×5 Medium box.',
    orders: [
      {
        orderCode: '204',
        customerId: 'budi',
        rarity: 'common',
        items: ['book', 'toy_car', 'pencil_case', 'notebook', 'plush_cat', 'chocolate', 'socks', 'sharpener'],
      },
    ],
  },
  {
    level: 3,
    title: 'Fragile Orders',
    subtitle: 'Bubble wrap, leak seals, and upright liquids',
    allowedBoxes: ['medium'],
    defaultBox: 'medium',
    timeLimit: 190,
    unlockStars: 1,
    requireStamp: true,
    tip: 'Select Bubble Wrap for fragile items and Leak Seal for liquids. Liquids cannot rotate and must stay upright!',
    orders: [
      {
        orderCode: '312',
        customerId: 'clara',
        rarity: 'uncommon',
        items: ['mug', 'water_bottle', 'donut', 'headphones', 'chocolate', 'socks', 'candy'],
      },
    ],
  },
  {
    level: 4,
    title: 'Limited Space',
    subtitle: 'Multiple box sizes — Smaller Box, Bigger Pay',
    allowedBoxes: ['small', 'medium', 'large'],
    defaultBox: 'large',
    timeLimit: 200,
    unlockStars: 1,
    requireStamp: true,
    tip: 'Everything fits neatly inside the 6×5 Medium box (80% SU) instead of Large (50% SU) for a Smaller Box, Bigger Pay bonus!',
    orders: [
      {
        orderCode: '418',
        customerId: 'kenji',
        rarity: 'uncommon',
        items: ['controller', 'teddy_bear', 'smartphone', 'plush_cat', 'pencil_case', 'chocolate', 'candy'],
      },
    ],
  },
  {
    level: 5,
    title: 'Heavy Cargo',
    subtitle: 'Box weight limits and bottom-half stability',
    allowedBoxes: ['medium', 'large'],
    defaultBox: 'medium',
    timeLimit: 210,
    unlockStars: 1,
    requireStamp: true,
    tip: 'Check the max weight on the tablet! Place Heavy items along the bottom rows of a Large carton (18 kg max).',
    orders: [
      {
        orderCode: '527',
        customerId: 'omar',
        rarity: 'rare',
        items: ['kettle', 'dumbbell', 'anvil_books', 'book', 'notebook', 'socks'],
      },
    ],
  },
  {
    level: 6,
    title: 'Time Pressure',
    subtitle: 'Two queued customer invoices on one shift clock',
    allowedBoxes: ['small', 'medium', 'large'],
    defaultBox: 'medium',
    timeLimit: 200,
    unlockStars: 1,
    requireStamp: true,
    tip: 'Click the pinned tickets on the corkboard to pack and switch between orders #661 and #662 quickly!',
    orders: [
      {
        orderCode: '661',
        customerId: 'nadia',
        rarity: 'uncommon',
        items: ['water_bottle', 'skirt', 'hat', 'socks', 'smartphone'],
      },
      {
        orderCode: '662',
        customerId: 'budi',
        rarity: 'rare',
        items: ['shorts', 'notebook', 'sharpener', 'socks', 'mug', 'cookie_box'],
      },
    ],
  },
  {
    level: 7,
    title: 'Premium Orders',
    subtitle: 'Live pet carrier & Epic collector requests',
    allowedBoxes: ['small', 'medium', 'large', 'xlarge', 'pet_carrier'],
    defaultBox: 'medium',
    timeLimit: 240,
    unlockStars: 1,
    requireStamp: true,
    tip: 'Never put a live pet in cardboard! Pick the ventilated Pet Carrier for order #705, and pack peanuts for Epic orders.',
    orders: [
      {
        orderCode: '705',
        customerId: 'clara',
        rarity: 'rare',
        items: ['pet_kitten', 'blocks', 'candy'],
      },
      {
        orderCode: '742',
        customerId: 'orion',
        rarity: 'epic',
        items: ['camera', 'snow_globe', 'vase', 'honey_jar', 'magazine', 'pencil_case'],
      },
    ],
  },
  {
    level: 8,
    title: 'Warehouse Manager',
    subtitle: 'Legendary royal shipment & multi-order rush',
    allowedBoxes: ['small', 'medium', 'large', 'xlarge', 'pet_carrier'],
    defaultBox: 'large',
    timeLimit: 280,
    unlockStars: 1,
    requireStamp: true,
    tip: 'Lady Aurelia requires bubble wrap, packing peanuts, matching stamps, and tight space efficiency. Upgrades help!',
    orders: [
      {
        orderCode: '848',
        customerId: 'aurelia',
        rarity: 'legendary',
        items: ['crown_box', 'crystal_teapot', 'vase', 'snow_globe', 'handbag', 'smartphone', 'honey_jar'],
      },
      {
        orderCode: '849',
        customerId: 'kenji',
        rarity: 'epic',
        items: ['kettle', 'controller', 'headphones', 'water_bottle', 'book', 'socks', 'chocolate'],
      },
    ],
  },
];

export const CLOTHING_LEVELS = [
  {
    level: 1,
    title: 'Cozy Basics',
    subtitle: 'Fold garments neatly and wrap with pastel tissue',
    allowedBoxes: ['small', 'medium'],
    defaultBox: 'small',
    timeLimit: 180,
    unlockStars: 0,
    requireStamp: false,
    tip: 'Double-click a garment (or use the Fold tool) to shrink its footprint before placing it on tissue paper!',
    orders: [
      {
        orderCode: 'C101',
        customerId: 'nadia',
        rarity: 'uncommon',
        items: ['tshirt', 'shorts', 'socks', 'skirt', 'hat'],
      },
    ],
  },
  {
    level: 2,
    title: 'Autumn Capsule',
    subtitle: 'Compact winter outerwear & boutique stickers',
    allowedBoxes: ['small', 'medium', 'large'],
    defaultBox: 'medium',
    timeLimit: 210,
    unlockStars: 0,
    requireStamp: true,
    tip: 'Fold the Winter Coat (3×3 → 2×2) and Hoodie (3×2 → 2×2), add tissue paper, and seal with a boutique sticker!',
    orders: [
      {
        orderCode: 'C205',
        customerId: 'maya',
        rarity: 'rare',
        items: ['winter_coat', 'hoodie', 'sneakers', 'socks', 'hat', 'tshirt'],
      },
    ],
  },
  {
    level: 3,
    title: 'Runway VIP Box',
    subtitle: 'Protect leather handbag & add luxury sticker finishing',
    allowedBoxes: ['small', 'medium', 'large', 'xlarge'],
    defaultBox: 'medium',
    timeLimit: 230,
    unlockStars: 0,
    requireStamp: true,
    tip: 'Bubble-wrap the Leather Handbag, fold every garment, line the box with tissue, and apply a boutique sticker!',
    orders: [
      {
        orderCode: 'C309',
        customerId: 'aurelia',
        rarity: 'legendary',
        items: ['handbag', 'winter_coat', 'hoodie', 'skirt', 'shorts', 'sneakers', 'socks'],
      },
    ],
  },
];

export function getLevelConfig(levelNumber, mode = 'depot') {
  const list = mode === 'clothing' ? CLOTHING_LEVELS : LEVELS;
  const idx = Math.max(0, Math.min(list.length - 1, (Number(levelNumber) || 1) - 1));
  return list[idx];
}
