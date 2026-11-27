import { SeededRandom } from '../../../utils/random';

export type ChessPiece = 'rook' | 'bishop' | 'queen' | 'king' | 'knight';
export type PieceChoice = ChessPiece | 'mixed';
export type MovesMode = 'where' | 'collect';
export type BoardSize = 4 | 5 | 6;

/** The order children usually meet them: straight lines first, the knight last. */
export const PIECES: ChessPiece[] = ['rook', 'bishop', 'queen', 'king', 'knight'];

const STRAIGHT: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAGONAL: [number, number][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const STEPS: Record<ChessPiece, [number, number][]> = {
  rook: STRAIGHT,
  bishop: DIAGONAL,
  queen: [...STRAIGHT, ...DIAGONAL],
  king: [...STRAIGHT, ...DIAGONAL],
  knight: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]],
};
const SLIDES: Record<ChessPiece, boolean> = { rook: true, bishop: true, queen: true, king: false, knight: false };

/**
 * Squares are numbered across then down: `y * cols + x`, with y = 0 the top
 * row. Pieces stop before a blocker, never on it: blockers are the child's own
 * pieces (or, in Treasure Chess, the island's trees, rocks and sea). The
 * knight jumps, so only its landing square matters.
 */
export function movesFrom(piece: ChessPiece, from: number, cols: number, rows: number, blocked: ReadonlySet<number>): number[] {
  const fx = from % cols, fy = Math.floor(from / cols);
  const result: number[] = [];
  for (const [dx, dy] of STEPS[piece]) {
    let x = fx + dx, y = fy + dy;
    while (x >= 0 && y >= 0 && x < cols && y < rows && !blocked.has(y * cols + x)) {
      result.push(y * cols + x);
      if (!SLIDES[piece]) break;
      x += dx; y += dy;
    }
  }
  return result;
}

export interface WhereBoard {
  mode: 'where';
  piece: ChessPiece;
  n: number;
  at: number;
  blockers: number[];
  reach: number[];
}

export interface CollectBoard {
  mode: 'collect';
  piece: ChessPiece;
  n: number;
  at: number;
  blockers: number[];
  stars: number[];
  /** A shortest route: every square landed on, from the start. */
  route: number[];
}

export type Board = WhereBoard | CollectBoard;

function blockerCount(rng: SeededRandom, mode: MovesMode, n: number): number {
  if (n <= 4) return rng.nextIntRange(1, 2);
  if (mode === 'collect' && n >= 6) return rng.nextIntRange(2, 4);
  return rng.nextIntRange(2, 3);
}

function pickSquares(rng: SeededRandom, n: number, count: number, taken: ReadonlySet<number>): number[] {
  const free = Array.from({ length: n * n }, (_, i) => i).filter(i => !taken.has(i));
  return rng.pickUnique(free, count);
}

const NONE: ReadonlySet<number> = new Set();

function whereBoard(rng: SeededRandom, piece: ChessPiece, n: number, blockers: boolean): WhereBoard {
  let fallback: WhereBoard | undefined;
  for (let attempt = 0; attempt < 200; attempt++) {
    const at = rng.nextInt(n * n);
    const placed = blockers ? pickSquares(rng, n, blockerCount(rng, 'where', n), new Set([at])) : [];
    const blocked = new Set(placed);
    const reach = movesFrom(piece, at, n, n, blocked);
    const board: WhereBoard = { mode: 'where', piece, n, at, blockers: placed, reach };
    fallback ??= board;
    if (reach.length < 3) continue;
    // A blocker earns its place by standing where the piece could otherwise go.
    if (blockers) {
      const open = new Set(movesFrom(piece, at, n, n, NONE));
      if (!placed.some(b => open.has(b))) continue;
    }
    return board;
  }
  return fallback!;
}

/**
 * Fewest moves that land on every star, by breadth-first search over (square,
 * stars landed on). With a `goal`, the route must also end there.
 */
export function shortestRoute(
  piece: ChessPiece, cols: number, rows: number, at: number, stars: number[], blocked: ReadonlySet<number>, goal?: number,
): number[] | null {
  const all = (1 << stars.length) - 1;
  const starBit = new Map(stars.map((s, i) => [s, 1 << i]));
  const key = (square: number, mask: number) => square * (all + 1) + mask;
  const previous = new Map<number, number>([[key(at, 0), -1]]);
  let frontier = [key(at, 0)];
  while (frontier.length) {
    const next: number[] = [];
    for (const state of frontier) {
      const square = Math.floor(state / (all + 1)), mask = state % (all + 1);
      if (mask === all && (goal === undefined || square === goal)) {
        const route: number[] = [];
        for (let s = state; s !== -1; s = previous.get(s)!) route.unshift(Math.floor(s / (all + 1)));
        return route;
      }
      for (const to of movesFrom(piece, square, cols, rows, blocked)) {
        const k = key(to, mask | (starBit.get(to) ?? 0));
        if (previous.has(k)) continue;
        previous.set(k, state);
        next.push(k);
      }
    }
    frontier = next;
  }
  return null;
}

function collectBoard(rng: SeededRandom, piece: ChessPiece, n: number, blockers: boolean, starCount: number): CollectBoard {
  // Short enough to plan, long enough to need planning.
  const fewest = Math.max(2, starCount), most = starCount + 3;
  let fallback: CollectBoard | undefined;
  for (let attempt = 0; attempt < 400; attempt++) {
    const at = rng.nextInt(n * n);
    const placed = blockers ? pickSquares(rng, n, blockerCount(rng, 'collect', n), new Set([at])) : [];
    const stars = pickSquares(rng, n, starCount, new Set([at, ...placed]));
    const route = shortestRoute(piece, n, n, at, stars, new Set(placed));
    if (!route) continue;
    const board: CollectBoard = { mode: 'collect', piece, n, at, blockers: placed, stars, route };
    const moves = route.length - 1;
    if (moves >= fewest && moves <= most) return board;
    fallback ??= board;
  }
  return fallback!;
}

export interface ChessMovesOptions {
  mode: MovesMode;
  piece: PieceChoice;
  boardSize: BoardSize;
  blockers: boolean;
  stars: number;
}

/**
 * Each board has its own random sequence, so making the puzzle bigger adds
 * boards and keeps the ones already there.
 */
export function generateBoards(seed: number, count: number, options: ChessMovesOptions): Board[] {
  const order = options.piece === 'mixed' ? new SeededRandom(seed).shuffle(PIECES) : [options.piece];
  return Array.from({ length: count }, (_, index) => {
    const rng = new SeededRandom((seed ^ Math.imul(index + 1, 0x9e3779b1)) >>> 0);
    const piece = order[index % order.length];
    return options.mode === 'where'
      ? whereBoard(rng, piece, options.boardSize, options.blockers)
      : collectBoard(rng, piece, options.boardSize, options.blockers, options.stars);
  });
}

// Layout, in mm.
const MARGIN = 2;
const GAP = 4;
export const CAPTION = 5;
const MIN_SQUARE: Record<MovesMode, number> = { where: 9, collect: 11 };
/** Squares can go down to this where it fills much more of the puzzle. */
const SMALL_SQUARE = 7;
/** Boards a puzzle takes whenever they fit. */
const USUAL_BOARDS = 6;
const MAX_BOARDS = 12;

export interface MovesLayout {
  width: number;
  height: number;
  cols: number;
  rows: number;
  square: number;
  /** Top-left corner of each board. */
  origins: [number, number][];
}

type Grid = { cols: number; rows: number; square: number };

/** The biggest squares for each number of boards, down to `least` mm. */
function gridsByCount(width: number, height: number, n: number, mode: MovesMode, least: number): Map<number, Grid> {
  const caption = mode === 'collect' ? CAPTION : 0;
  const byCount = new Map<number, Grid>();
  for (let cols = 1; cols <= MAX_BOARDS; cols++) {
    for (let rows = 1; cols * rows <= MAX_BOARDS; rows++) {
      const square = Math.min(
        (width - 2 * MARGIN - (cols - 1) * GAP) / (cols * n),
        (height - 2 * MARGIN - rows * caption - (rows - 1) * GAP) / (rows * n),
      );
      const count = cols * rows;
      if (count > 1 && square < least) continue;
      if (square > (byCount.get(count)?.square ?? -Infinity)) byCount.set(count, { cols, rows, square });
    }
  }
  return byCount;
}

/**
 * As many boards as fit, up to six, with squares big enough to draw in. Past
 * six, more boards only where they cover 5% more of the puzzle: six boards
 * with a strip of white under them become eight or nine. Smaller squares,
 * down to 7mm, only where they cover a quarter more - a short, wide puzzle
 * takes a row or two of small boards rather than a few with white around
 * them. Growing a puzzle can now and then swap many small boards for fewer,
 * bigger ones.
 */
function chooseGrid(width: number, height: number, n: number, mode: MovesMode): Grid {
  const area = (g: Grid) => g.cols * g.rows * (g.square * n) ** 2;
  const roomy = gridsByCount(width, height, n, mode, MIN_SQUARE[mode]);
  const counts = [...roomy.keys()].sort((a, b) => a - b);
  let best = roomy.get(Math.max(...counts.filter(c => c <= USUAL_BOARDS)))!;
  for (const count of counts.filter(c => c > USUAL_BOARDS)) {
    const next = roomy.get(count)!;
    if (area(next) > area(best) + 0.05 * width * height) best = next;
  }
  // A lone board already under the usual size (a strip three high) needs no margin.
  const lone = best.cols * best.rows === 1 && best.square < MIN_SQUARE[mode];
  const enough = area(best) + (lone ? 0 : 0.25 * width * height);
  const small = [...gridsByCount(width, height, n, mode, SMALL_SQUARE).values()]
    .filter(g => g.square < MIN_SQUARE[mode] && area(g) > enough)
    .sort((a, b) => b.cols * b.rows - a.cols * a.rows);
  return small[0] ?? best;
}

export function movesLayout(gridWidth: number, gridHeight: number, n: number, mode: MovesMode, cellMm: number): MovesLayout {
  const width = gridWidth * cellMm, height = gridHeight * cellMm;
  const caption = mode === 'collect' ? CAPTION : 0;
  const { cols, rows, square } = chooseGrid(width, height, n, mode);
  const side = square * n;
  const usedW = cols * side + (cols - 1) * GAP;
  const usedH = rows * (side + caption) + (rows - 1) * GAP;
  const left = (width - usedW) / 2;
  const top = (height - usedH) / 2;
  const origins: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) origins.push([left + c * (side + GAP), top + r * (side + caption + GAP)]);
  }
  return { width, height, cols, rows, square, origins };
}
