import { SeededRandom } from '../../../utils/random';
import type { Season } from '../../../types/puzzle';

interface EmojiTheme {
  name: string;
  emojis: string[];
}

const EMOJI_THEMES: EmojiTheme[] = [
  {
    name: 'Animals',
    emojis: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦆', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🦓', '🦒', '🐘', '🦛', '🦏', '🐪', '🦘', '🦬', '🐄', '🐖', '🐑', '🐐', '🦌', '🐿️', '🦔', '🦡', '🦥', '🦨', '🐓', '🦃', '🦚', '🦜', '🦩'],
  },
  {
    name: 'Faces',
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😋', '😛', '😜', '🤪', '😝', '🤗', '🤔', '🤨', '😐', '😏', '🙄', '😬', '😌', '😴', '😎', '🤓', '🥳', '😕', '🙁', '😮', '😲', '😳', '🥺', '😢', '😭', '😤', '😡', '🥱', '😈', '🤡', '👻', '💀'],
  },
  {
    name: 'Space',
    emojis: ['🌍', '🌎', '🌏', '🪐', '💫', '⭐', '🌟', '✨', '☄️', '🌙', '🌛', '🌜', '🌝', '🌚', '🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘', '🚀', '🛸', '🌌'],
  },
  {
    name: 'Insects',
    emojis: ['🐛', '🦋', '🐌', '🐞', '🐜', '🪲', '🐝', '🪳', '🦟', '🪰', '🪱', '🦗', '🕷', '🦂', '🦠', '🐚', '🪺', '🕸', '🐾', '🦎', '🐍', '🦀', '🦞', '🦐', '🦑'],
  },
  {
    name: 'Fruits',
    emojis: ['🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍒', '🍑', '🥭', '🍍', '🥝', '🥥', '🍏', '🍈', '🍅', '🫒', '🥑', '🍆', '🥔', '🥕', '🌽', '🥒'],
  },
  {
    name: 'Vehicles',
    emojis: ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🏍️', '🛵', '🚲', '🛴', '🚂', '🚁', '✈️', '🚀', '🛸', '⛵', '🚤', '🚃', '🚋', '🚄', '🚅', '🚇', '🚊', '🚝', '🚞', '🚍', '🚔', '🚖', '🚘', '🛺', '🛩️', '🚡', '🚠', '🛶', '🚢', '⛴️', '🛥️', '🛹', '🛼', '🪂'],
  },
  {
    name: 'Food',
    emojis: ['🍕', '🍔', '🍟', '🌭', '🥪', '🌮', '🌯', '🥗', '🍿', '🧂', '🥫', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🍤', '🍙', '🍚', '🍘', '🍥', '🥮', '🍡', '🥐', '🥖', '🥨', '🥯', '🥞', '🧇', '🧀', '🍗', '🥩', '🥓', '🍳', '🍞', '🧁', '🍰', '🎂', '🍩', '🍪', '🍫', '🍬', '🍭', '🍮', '🍦', '🍨'],
  },
  {
    name: 'Sports',
    emojis: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🏓', '🏸', '🏒', '🥍', '🏑', '🥌', '⛳', '🎿', '🛷', '🥊', '🎯', '🪃', '🏹', '🎣', '🤿', '🏆', '🥇', '🏅', '🎽', '⛸️', '🪁', '🥅', '🏏', '🎳', '🪀', '🛹', '🛼', '🏋️', '🤸', '⛹️', '🏊', '🚴', '🏄', '🤺', '🏇', '🧗', '🤾', '🚣'],
  },
  {
    name: 'Sea Life',
    emojis: ['🐳', '🐋', '🐬', '🦭', '🐟', '🐠', '🐡', '🦈', '🐙', '🐚', '🦀', '🦞', '🦐', '🦑', '🪼', '🐢', '🐊', '🦎', '🐍', '🦕', '🦖', '🐉', '🐲', '🦔', '🦦'],
  },
  {
    name: 'Nature',
    emojis: ['🌸', '🌹', '🌺', '🌻', '🌼', '🌷', '💐', '🌱', '🪴', '🌲', '🌳', '🌴', '🌵', '🍀', '☘️', '🍃', '🍂', '🍁', '🌾', '🌿', '🪻', '🪷', '💮', '🏵️', '🌈', '🥀', '🍄', '🪨', '🪵', '🌰', '🪹', '🌊', '🔥', '💧', '❄️', '☀️', '⛅', '🌧️', '⛈️', '🌪️', '☃️', '⛄', '⚡', '🌋', '🏔️', '🏝️', '🌙', '⭐'],
  },
];

/**
 * For the season switch. 26 pictures: enough for every grid but a 7×7 Find
 * the Pair (48), which keeps the usual themes.
 */
const CHRISTMAS_THEME: EmojiTheme = {
  name: 'Christmas',
  emojis: ['🎄', '🎅', '🤶', '⛄', '🦌', '🎁', '🧦', '🌟', '🔔', '🕯️', '🧝', '🛷', '👼', '❄️', '🍪', '🥛', '🥕', '🧣', '🧤', '🎀', '⛪', '🐑', '🐫', '🫏', '🥧', '🎶'],
};

/**
 * 'odd': every picture appears twice, apart from one on its own.
 * 'pair': every picture appears once, apart from one that appears twice.
 */
export type OddOneOutMode = 'odd' | 'pair';

export interface OddOneOutPuzzle {
  grid: string[][];
  /** The picture to find: the one on its own, or the one in the pair. */
  answer: string;
  themeName: string;
}

export function generateOddOneOut(size: 3 | 5 | 7, mode: OddOneOutMode, seed: number, season?: Season): OddOneOutPuzzle {
  const random = new SeededRandom(seed);
  const cellCount = size * size;

  // How many different pictures the grid needs: 12 pairs + 1 for a 5×5 odd
  // one out, or 23 singles + 1 pair for a 5×5 pair. A 7×7 pair needs 48, which
  // only some themes have; every theme has enough for the other grids.
  const distinctCount = mode === 'odd' ? (cellCount + 1) / 2 : cellCount - 1;
  const themes = EMOJI_THEMES.filter(t => t.emojis.length >= distinctCount);
  const pick = themes[random.nextInt(themes.length)];
  const theme = season === 'christmas' && CHRISTMAS_THEME.emojis.length >= distinctCount ? CHRISTMAS_THEME : pick;

  const selectedEmojis = random.shuffle(theme.emojis).slice(0, distinctCount);

  // Odd: the last picture appears once, the rest twice.
  // Pair: every picture appears once, and the first one again.
  let cells: string[];
  let answer: string;
  if (mode === 'odd') {
    answer = selectedEmojis[distinctCount - 1];
    cells = selectedEmojis.slice(0, -1).flatMap(e => [e, e]);
    cells.push(answer);
  } else {
    answer = selectedEmojis[0];
    cells = [...selectedEmojis, answer];
  }

  // Shuffle the positions
  const shuffledCells = random.shuffle(cells);

  // Convert to 2D grid
  const grid: string[][] = [];
  for (let row = 0; row < size; row++) {
    grid.push(shuffledCells.slice(row * size, (row + 1) * size));
  }

  return {
    grid,
    answer,
    themeName: theme.name,
  };
}
