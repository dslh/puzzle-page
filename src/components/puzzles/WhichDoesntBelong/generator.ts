import { SeededRandom } from '../../../utils/random';
import type { Season } from '../../../types/puzzle';

// Category definition with emojis
export interface Category {
  name: string;
  items: string[];
  /**
   * Broader groups this one belongs to. Two categories sharing a family are
   * never paired in a row: a cow among dogs and cats is "not a pet", but it
   * is still an animal, so the row would have no single right answer.
   */
  families: string[];
}

// Puzzle data structure
export interface WhichDoesntBelongPuzzle {
  items: string[];
  categories: { correct: string; outlier: string };
  outlierIndex: number;
}

// Predefined categories with emoji items. No emoji appears in two
// categories, and each has at least four, the most a row takes from one.
export const CATEGORIES: Category[] = [
  {
    name: 'Animals',
    items: ['🐶', '🐱', '🐭', '🐰', '🐼', '🐨', '🦊', '🐸', '🐷', '🐵', '🦁', '🐯'],
    families: ['animal'],
  },
  {
    name: 'Fruits',
    items: ['🍎', '🍌', '🍇', '🍊', '🍓', '🍉', '🍑', '🍒', '🍍', '🥝', '🍋', '🥥'],
    families: ['food'],
  },
  {
    name: 'Vehicles',
    items: ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚'],
    families: ['transport'],
  },
  {
    name: 'Sports',
    items: ['⚽', '🏀', '🎾', '⚾', '🏐', '🏈', '🎱', '🏓', '🏸', '🏒', '🥏', '🎳'],
    families: ['sport'],
  },
  {
    name: 'Flowers',
    items: ['🌸', '🌺', '🌻', '🌹', '🌷', '🌼', '💐', '🏵️', '🪷'],
    families: ['plant'],
  },
  {
    name: 'Tools',
    items: ['🔨', '🔧', '🪛', '✂️', '🪚', '⚒️', '🔩', '⛏️', '🪓', '🗜️'],
    families: ['tool'],
  },
  {
    name: 'Food',
    items: ['🍕', '🍔', '🌭', '🌮', '🍟', '🥪', '🥙', '🌯', '🥗', '🍝', '🍜', '🥘'],
    families: ['food'],
  },
  {
    name: 'Ocean',
    items: ['🐠', '🐟', '🐡', '🦈', '🐙', '🦀', '🐚', '🦞', '🦑', '🐬', '🐳', '🦭'],
    families: ['animal', 'water'],
  },
  {
    name: 'Weather',
    items: ['☀️', '☁️', '⛅', '🌈', '❄️', '⚡', '🌧️', '🌩️', '🌪️'],
    families: ['sky'],
  },
  {
    name: 'Birds',
    items: ['🐦', '🦅', '🦆', '🦉', '🦚', '🦜', '🐧', '🦩', '🕊️', '🦢'],
    families: ['animal', 'flying'],
  },
  {
    name: 'Insects',
    items: ['🐝', '🐛', '🦋', '🐞', '🐜', '🦗', '🕷️', '🪰', '🪲', '🦟'],
    families: ['animal'],
  },
  {
    name: 'Vegetables',
    items: ['🥕', '🥦', '🌽', '🥒', '🍅', '🥔', '🧅', '🧄', '🫑', '🥬'],
    families: ['food'],
  },
  {
    name: 'Desserts',
    items: ['🍰', '🎂', '🧁', '🍪', '🍩', '🍦', '🍨', '🍧', '🧇', '🥧'],
    families: ['food', 'party'],
  },
  {
    name: 'Drinks',
    items: ['🥤', '🧃', '🧋', '🥛', '☕', '🍵', '🧉', '🍼'],
    families: ['food'],
  },
  {
    name: 'Musical Instruments',
    items: ['🎸', '🎹', '🎺', '🎷', '🥁', '🎻', '🪕', '🪗'],
    families: ['music'],
  },
  {
    name: 'Clothing',
    items: ['👕', '👔', '👗', '👠', '👞', '👟', '🧦', '🧤', '🎩', '👒', '🧢'],
    families: ['wear'],
  },
  {
    name: 'Buildings',
    items: ['🏠', '🏡', '🏢', '🏰', '🏛️', '⛪', '🕌', '🏗️', '🏭'],
    families: ['home'],
  },
  {
    name: 'Farm Animals',
    items: ['🐄', '🐖', '🐓', '🐔', '🐏', '🐑', '🐴', '🦃', '🐐'],
    families: ['animal'],
  },
  {
    name: 'Household Items',
    items: ['🪑', '🛋️', '🛏️', '🚪', '🪟', '🚿', '🛁', '🚽', '💡', '🕯️'],
    families: ['home'],
  },
  {
    name: 'Trees & Plants',
    items: ['🌲', '🌳', '🌴', '🌱', '🪴', '🌿', '🍀', '🎋'],
    families: ['plant'],
  },
  {
    name: 'Space',
    items: ['🌍', '🌎', '🌏', '🪐', '🌙', '⭐', '✨', '💫', '🌟', '🚀', '🛸'],
    families: ['sky', 'flying'],
  },
  {
    name: 'Wild Animals',
    items: ['🦒', '🦓', '🦏', '🦛', '🐘', '🦘', '🦙', '🦌', '🐪', '🦣'],
    families: ['animal'],
  },
  {
    name: 'Reptiles',
    items: ['🐊', '🐢', '🦎', '🐍', '🦕', '🦖', '🐲', '🐉'],
    families: ['animal'],
  },
  {
    name: 'Aircraft',
    items: ['✈️', '🛩️', '🚁', '🛫', '🛬', '🪂'],
    families: ['transport', 'flying', 'sky'],
  },
  {
    name: 'Water Transport',
    items: ['⛵', '🚤', '🛥️', '⛴️', '🚢', '🛶'],
    families: ['transport', 'water'],
  },
  {
    name: 'Jewellery',
    items: ['💎', '💍', '👑', '📿'],
    families: ['wear'],
  },
  {
    name: 'Kitchen',
    items: ['🍽️', '🥄', '🔪', '🥢', '🧂', '🥣', '🍴'],
    families: ['home', 'tool'],
  },
  {
    name: 'Books & Reading',
    items: ['📕', '📗', '📘', '📙', '📚', '📖', '📰', '🗞️', '📄'],
    families: ['books'],
  },
  {
    name: 'Celebration',
    items: ['🎉', '🎊', '🎈', '🎁', '🎀', '🪅', '🎆', '🎇'],
    families: ['party'],
  },
  {
    name: 'Music & Sound',
    items: ['🎵', '🎶', '🎼', '🎧', '📻', '📢', '📣', '🔔', '🔕'],
    families: ['music'],
  },
];

/**
 * Christmas things, for the season switch. Several live in another category
 * the rest of the year (🦌 wild animals, 🎁 celebration, 🔔 music...), so
 * while it is on they are taken out of those, and no row shows one twice.
 * Celebration and desserts clash with it: a party popper or a cake among
 * Christmas things could fairly be called Christmassy too.
 */
export const CHRISTMAS: Category = {
  name: 'Christmas',
  items: ['🎄', '🎅', '🤶', '⛄', '🦌', '🎁', '🧦', '🌟', '🔔', '🕯️', '🧝', '🛷', '👼', '❄️'],
  families: ['christmas', 'party'],
};

const ITEMS_PER_GROUP = 4;

export function clash(a: Category, b: Category): boolean {
  return a.families.some(family => b.families.includes(family));
}

function generateRow(
  random: SeededRandom,
  correctCategory: Category,
  categories: Category[],
): WhichDoesntBelongPuzzle {
  // Any category from an unrelated family can supply the odd one out
  const outlierCategory = random.shuffle(
    categories.filter(category => !clash(category, correctCategory))
  )[0];

  const correctItems = random.shuffle([...correctCategory.items]).slice(0, ITEMS_PER_GROUP);
  const outlierItem = random.shuffle([...outlierCategory.items])[0];

  const items = random.shuffle([...correctItems, outlierItem]);

  return {
    items,
    categories: {
      correct: correctCategory.name,
      outlier: outlierCategory.name,
    },
    outlierIndex: items.indexOf(outlierItem),
  };
}

/**
 * A sheet of "Which Doesn't Belong?" rows, all drawn from one random sequence
 * so that neighbouring seeds give unrelated sheets. Each row's group of four
 * is used once per sheet until every category has had a turn.
 * @returns One puzzle per row: 4 items from one category, 1 outlier
 */
export function generateWhichDoesntBelong(
  seed: number,
  rowCount: number,
  season?: Season,
): WhichDoesntBelongPuzzle[] {
  const random = new SeededRandom(seed);
  const christmas = season === 'christmas';
  // The usual categories, less anything the Christmas group has borrowed.
  // Christmas never supplies an odd one out: a reindeer among animals, or
  // a sock among clothes, would belong.
  const categories = christmas
    ? CATEGORIES.map(category => ({
      ...category,
      items: category.items.filter(item => !CHRISTMAS.items.includes(item)),
    }))
    : CATEGORIES;

  const rows: WhichDoesntBelongPuzzle[] = [];
  let order: Category[] = [];
  for (let i = 0; i < rowCount; i++) {
    // At Christmas, every other row is Christmas things, starting with the first
    if (christmas && i % 2 === 0) {
      rows.push(generateRow(random, CHRISTMAS, categories));
      continue;
    }
    if (order.length === 0) order = random.shuffle(categories);
    rows.push(generateRow(random, order.pop() as Category, categories));
  }
  return rows;
}
