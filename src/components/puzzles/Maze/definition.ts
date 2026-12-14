import type { PuzzleDefinition } from '../../../types/puzzle';
import { GRID_COLS, GRID_ROWS } from '../../../types/puzzle';
import Maze, { type MazeConfig } from './index';
import MazeConfigBar from './MazeConfigBar';

export const puzzleDefinition: PuzzleDefinition<MazeConfig> = {
  type: 'maze',
  label: 'Maze',
  icon: '🧩',
  category: 'mazes',
  ageConfig: {
    '2-3': { branchiness: 'low' },
    '6-7': { cellSizeRatio: 3 },
  },
  component: Maze,
  docs: () => import('./docs'),
  seasons: ['christmas'],
  configComponent: MazeConfigBar,
  defaultWidth: 4,
  defaultHeight: 4,
  defaultConfig: {
    gridShape: 'square',
    cellSizeRatio: 2,
    branchiness: 'medium',
    theme: 'random',
    curvyWalls: false,
    grain: 'even',
    turns: 'mixed',
    picture: 'none',
    word: '',
  },
  presets: [
    // Fills the space the other puzzles leave (see region.ts)
    { id: 'filler', label: 'Maze', category: 'mazes', config: {}, fill: true },
  ],
  resizable: {
    width: true,
    height: true,
    minWidth: 4,
    maxWidth: GRID_COLS,
    minHeight: 4,
    maxHeight: GRID_ROWS,
  },
};
