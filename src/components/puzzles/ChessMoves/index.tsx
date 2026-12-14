import { useMemo } from 'react';
import type { PuzzleProps, Season } from '../../../types/puzzle';
import { CELL_SIZE_MM } from '../../../types/puzzle';
import AnswerPath from '../../AnswerPath';
import { CAPTION, generateBoards, movesLayout, type Board, type BoardSize, type MovesMode, type PieceChoice } from './generator';
import { PAWN_IMAGE, PIECE_IMAGES } from './pieces';
import { routeArrows, routeMoves, routePath, starPath } from './route';
import styles from './ChessMoves.module.css';

export interface ChessMovesConfig {
  mode: MovesMode;
  piece: PieceChoice;
  boardSize: BoardSize;
  blockers: boolean;
  stars: number;
  showMoves: boolean;
  workedExample: boolean;
}

const EXAMPLE_INK = '#7a7f86';

function instruction(mode: MovesMode, piece: PieceChoice, season?: Season): string {
  const who = piece === 'mixed' ? 'each piece' : `the ${piece}`;
  return mode === 'where'
    ? `Put a dot on every square ${who} can move to.`
    : `Move ${who} to land on every ${season === 'christmas' ? 'present' : 'star'}.`;
}

// Wrapping paper for the presents, in turn: [paper, its edge]. No greens,
// which would sink into the lime board.
const WRAPPING = [['#e0504a', '#8f2622'], ['#4f82d6', '#24497f'], ['#a463d4', '#5c2f80']] as const;

/**
 * A wrapped present in place of a star, for Christmas: a box, its lid, a
 * gold ribbon and a bow, sized like the star (r is the star's radius).
 */
function Present({ cx, cy, r, colour }: { cx: number; cy: number; r: number; colour: number }) {
  const [paper, edge] = WRAPPING[colour % WRAPPING.length];
  const ribbon = '#f5c542', ribbonEdge = '#a87b12';
  const y = cy + 0.08 * r;
  const at = (x: number, dy: number) => `${(cx + x * r).toFixed(2)} ${(y + dy * r).toFixed(2)}`;
  const loop = (side: 1 | -1) => `M${at(0, -0.58)}C${at(-0.15 * side, -1.02)} ${at(-0.75 * side, -1.06)} ${at(-0.6 * side, -0.72)}C${at(-0.52 * side, -0.58)} ${at(-0.22 * side, -0.58)} ${at(0, -0.58)}Z`;
  return <g data-star data-present strokeWidth={0.3} strokeLinejoin="round">
    <rect x={cx - 0.78 * r} y={y - 0.36 * r} width={1.56 * r} height={1.2 * r} fill={paper} stroke={edge} />
    <rect x={cx - 0.13 * r} y={y - 0.36 * r} width={0.26 * r} height={1.2 * r} fill={ribbon} stroke={ribbonEdge} />
    <rect x={cx - 0.92 * r} y={y - 0.6 * r} width={1.84 * r} height={0.3 * r} fill={paper} stroke={edge} />
    <rect x={cx - 0.13 * r} y={y - 0.6 * r} width={0.26 * r} height={0.3 * r} fill={ribbon} stroke={ribbonEdge} />
    <path d={loop(1)} fill={ribbon} stroke={ribbonEdge} />
    <path d={loop(-1)} fill={ribbon} stroke={ribbonEdge} />
  </g>;
}

function BoardView({ board, index, x0, y0, square, example, showAnswers, showMoves, season }: {
  board: Board; index: number; x0: number; y0: number; square: number;
  example: boolean; showAnswers: boolean; showMoves: boolean; season?: Season;
}) {
  const { n } = board;
  const side = n * square;
  const centre = (s: number): [number, number] => [x0 + (s % n + 0.5) * square, y0 + (Math.floor(s / n) + 0.5) * square];
  const pieceAt = (s: number, href: string, key: string) => {
    const [cx, cy] = centre(s);
    return <image key={key} href={href} x={cx - square * 0.45} y={cy - square * 0.45} width={square * 0.9} height={square * 0.9} />;
  };
  const moves = board.mode === 'collect' ? board.route.length - 1 : 0;
  const route = board.mode === 'collect' ? routeMoves(board.route, n, board.piece, centre) : [];
  const arrowSize = Math.min(2, square * 0.16), arrowGap = Math.min(2.6, square * 0.2);

  return <g data-chess-board={index} data-piece={board.piece}>
    {Array.from({ length: n * n }, (_, s) => {
      const x = s % n, y = Math.floor(s / n);
      return <rect key={s} x={x0 + x * square} y={y0 + y * square} width={square} height={square} fill={(x + y) % 2 ? 'var(--board-dark)' : 'var(--board-light)'} />;
    })}
    <rect x={x0} y={y0} width={side} height={side} fill="none" stroke="#3a3f45" strokeWidth={0.5} />
    {board.mode === 'collect' && board.stars.map((s, i) => {
      const [cx, cy] = centre(s);
      if (season === 'christmas') return <Present key={`star${s}`} cx={cx} cy={cy} r={square * 0.36} colour={index + i} />;
      return <path key={`star${s}`} data-star d={starPath(cx, cy, square * 0.36)} fill="#f5c542" stroke="#a87b12" strokeWidth={0.3} strokeLinejoin="round" />;
    })}
    {board.blockers.map(s => pieceAt(s, PAWN_IMAGE, `pawn${s}`))}
    {pieceAt(board.at, PIECE_IMAGES[board.piece], 'piece')}

    {board.mode === 'where' && (example || showAnswers) && board.reach.map(s => {
      const [cx, cy] = centre(s);
      return example
        ? <circle key={`dot${s}`} data-worked-example cx={cx} cy={cy} r={square * 0.13} fill={EXAMPLE_INK} />
        : <circle key={`dot${s}`} data-answer-dot cx={cx} cy={cy} r={square * 0.13} fill="var(--answer-ink)" stroke="white" strokeWidth={square * 0.04} />;
    })}

    {board.mode === 'collect' && example && <g data-worked-example fill="none" stroke={EXAMPLE_INK} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round">
      <path d={routePath(route)} />
      <path d={routeArrows(route, arrowSize, arrowGap)} />
      {board.route.slice(1).map((s, i) => { const [cx, cy] = centre(s); return <circle key={i} cx={cx} cy={cy} r={0.9} fill={EXAMPLE_INK} />; })}
    </g>}
    {board.mode === 'collect' && !example && showAnswers && <g>
      <AnswerPath d={routePath(route)} width={0.5} />
      <AnswerPath d={routeArrows(route, arrowSize, arrowGap)} width={0.5} dashed={false} />
      {board.route.slice(1).map((s, i) => { const [cx, cy] = centre(s); return <circle key={i} cx={cx} cy={cy} r={0.9} fill="var(--answer-ink)" />; })}
    </g>}

    {board.mode === 'collect' && (example || showMoves) && <text
      x={x0 + side / 2} y={y0 + side + CAPTION - 1.2} textAnchor="middle" fontSize={2.8}
      fill={example ? EXAMPLE_INK : undefined}>
      {example ? `Example: ${moves} ${moves === 1 ? 'move' : 'moves'}` : `Can you do it in ${moves} ${moves === 1 ? 'move' : 'moves'}?`}
    </text>}
  </g>;
}

export default function ChessMoves({ gridWidth, gridHeight, seed, config, showAnswers = false, season }: PuzzleProps<ChessMovesConfig>) {
  const mode = config?.mode ?? 'where';
  const piece = config?.piece ?? 'rook';
  const boardSize = config?.boardSize ?? 5;
  const blockers = config?.blockers ?? false;
  const stars = config?.stars ?? 2;
  const showMoves = config?.showMoves ?? true;
  const workedExample = config?.workedExample ?? true;

  const layout = movesLayout(gridWidth, gridHeight, boardSize, mode, CELL_SIZE_MM);
  const count = layout.origins.length;
  const boards = useMemo(
    () => generateBoards(seed, count, { mode, piece, boardSize, blockers, stars }),
    [seed, count, mode, piece, boardSize, blockers, stars],
  );

  return <svg className={styles.puzzle} viewBox={`0 0 ${layout.width} ${layout.height}`} role="img" aria-label={instruction(mode, piece, season)}>
    {boards.map((board, index) => <BoardView key={index} board={board} index={index}
      x0={layout.origins[index][0]} y0={layout.origins[index][1]} square={layout.square}
      example={workedExample && index === 0 && count > 1} showAnswers={showAnswers}
      showMoves={showMoves} season={season} />)}
  </svg>;
}
