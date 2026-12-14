import { puzzleDefinition as maze } from './Maze/definition';
import { puzzleDefinition as weavingMaze } from './WeavingMaze/definition';
import { puzzleDefinition as sudoku } from './Sudoku/definition';
import { puzzleDefinition as whichDoesntBelong } from './WhichDoesntBelong/definition';
import { puzzleDefinition as patternSequence } from './PatternSequence/definition';
import { puzzleDefinition as matching } from './Matching/definition';
import { puzzleDefinition as pictureScramble } from './PictureScramble/definition';
import { puzzleDefinition as wordSearch } from './WordSearch/definition';
import { puzzleDefinition as laserMaze } from './LaserMaze/definition';
import { puzzleDefinition as oddOneOut } from './OddOneOut/definition';
import { puzzleDefinition as whichWayDidItTurn } from './WhichWayDidItTurn/definition';
import { puzzleDefinition as whichIsTheSame } from './WhichIsTheSame/definition';
import { puzzleDefinition as counting } from './Counting/definition';
import { puzzleDefinition as ordering } from './Ordering/definition';
import { puzzleDefinition as chess } from './Chess/definition';
import { puzzleDefinition as chessMoves } from './ChessMoves/definition';
import { puzzleDefinition as puzzleMaze } from './PuzzleMaze/definition';
import { puzzleDefinition as handwriting } from './Handwriting/definition';
import { puzzleDefinition as colourBySightWord } from './ColourBySightWord/definition';
import { puzzleDefinition as letterFormation } from './LetterFormation/definition';
import { puzzleDefinition as sums } from './Sums/definition';
import { puzzleDefinition as takeAway } from './TakeAway/definition';
import { puzzleDefinition as moreOrLess } from './MoreOrLess/definition';
import { puzzleDefinition as missingNumbers } from './MissingNumbers/definition';
import { puzzleDefinition as initialSounds } from './InitialSounds/definition';
import { puzzleDefinition as directions } from './Directions/definition';
import { puzzleDefinition as treasureChess } from './TreasureChess/definition';
import { puzzleDefinition as secretCode } from './SecretCode/definition';
import { puzzleDefinition as preWriting } from './PreWriting/definition';
import { puzzleDefinition as dotMarker } from './DotMarker/definition';
import { puzzleDefinition as lifeCycles } from './LifeCycles/definition';
import { puzzleDefinition as whoGoesWhere } from './WhoGoesWhere/definition';
import { puzzleDefinition as drawTheOtherHalf } from './DrawTheOtherHalf/definition';
import { puzzleDefinition as spotTheDifference } from './SpotTheDifference/definition';
import type { AgeBand, AgeSetting, PlacedPuzzle, PuzzleCategory, PuzzleDefinition, PuzzlePreset, Season } from '../../types/puzzle';

/**
 * Registry of all available puzzle types
 * Each puzzle definition contains metadata and the component to render it
 */
export const PUZZLE_DEFINITIONS = [
  maze,
  weavingMaze,
  sudoku,
  whichDoesntBelong,
  patternSequence,
  matching,
  pictureScramble,
  wordSearch,
  laserMaze,
  oddOneOut,
  whichIsTheSame,
  whichWayDidItTurn,
  counting,
  ordering,
  chessMoves,
  chess,
  puzzleMaze,
  handwriting,
  colourBySightWord,
  letterFormation,
  sums,
  takeAway,
  moreOrLess,
  initialSounds,
  directions,
  treasureChess,
  secretCode,
  preWriting,
  dotMarker,
  missingNumbers,
  lifeCycles,
  whoGoesWhere,
  drawTheOtherHalf,
  spotTheDifference,
] as const;

export type AnyPuzzleDefinition = typeof PUZZLE_DEFINITIONS[number];

/**
 * One item in the sidebar: a puzzle under a name, in a category. Every puzzle
 * gets one for its definition, plus one per preset.
 */
export interface SidebarEntry {
  key: string;
  definition: AnyPuzzleDefinition;
  preset?: PuzzlePreset<object>;
  label: string;
  icon: string;
  category: PuzzleCategory;
  ages?: AgeBand[];
  /** The size it is added at: the preset's, else the puzzle's. */
  defaultWidth: number;
  defaultHeight: number;
  /** A filler, chosen under Fill the gaps (see `PlacedPuzzle.fill`). */
  fill?: boolean;
}

export const SIDEBAR_ENTRIES: SidebarEntry[] = PUZZLE_DEFINITIONS.flatMap(definition => [
  {
    key: definition.type,
    definition,
    label: definition.label,
    icon: definition.icon,
    category: definition.category,
    ages: definition.ages,
    defaultWidth: definition.defaultWidth,
    defaultHeight: definition.defaultHeight,
  },
  ...(definition.presets ?? []).map((preset: PuzzlePreset<object>) => ({
    key: `${definition.type}:${preset.id}`,
    definition,
    preset,
    label: preset.label,
    icon: preset.icon ?? definition.icon,
    category: preset.category,
    ages: preset.ages ?? definition.ages,
    defaultWidth: preset.defaultWidth ?? definition.defaultWidth,
    defaultHeight: preset.defaultHeight ?? definition.defaultHeight,
    fill: preset.fill,
  })),
]);

export function isEntryForAge(entry: SidebarEntry, age: AgeSetting): boolean {
  return age === 'all' || !entry.ages || entry.ages.includes(age);
}

/**
 * The config an entry starts from at an age. Later layers win: the puzzle's
 * defaults, its changes for that age, then the preset's, then the preset's
 * changes for that age.
 */
export function startingConfig(entry: SidebarEntry, age: AgeSetting): unknown {
  // Cast needed: registry aggregates heterogeneous puzzle types
  const definition = entry.definition as unknown as PuzzleDefinition<object>;
  if (definition.defaultConfig === undefined) return undefined;
  const band = age === 'all' ? undefined : age;
  return {
    ...definition.defaultConfig,
    ...(band && definition.ageConfig?.[band]),
    ...entry.preset?.config,
    ...(band && entry.preset?.ageConfig?.[band]),
  };
}

/**
 * Get puzzle definition by type
 */
export function getPuzzleDefinition(type: string) {
  return PUZZLE_DEFINITIONS.find(def => def.type === type);
}

/** The sidebar entry a placed puzzle came from, or the puzzle's own entry. */
export function getSidebarEntry(key: string | undefined, type: string): SidebarEntry | undefined {
  return SIDEBAR_ENTRIES.find(entry => entry.key === key)
    ?? SIDEBAR_ENTRIES.find(entry => entry.key === type);
}

/** Whether a puzzle type has its own pictures for a season. */
export function hasSeason(type: string, season: Season): boolean {
  const seasons: readonly Season[] | undefined = getPuzzleDefinition(type)?.seasons;
  return seasons?.includes(season) ?? false;
}

/** Whether a sidebar entry, at its starting settings, comes with a season's pictures. */
export function entryHasSeason(entry: SidebarEntry, age: AgeSetting, season: Season): boolean {
  // Cast needed: registry aggregates heterogeneous puzzle types
  const definition = entry.definition as unknown as PuzzleDefinition<unknown>;
  if (!hasSeason(definition.type, season)) return false;
  return definition.seasonShows?.(startingConfig(entry, age)) ?? true;
}

/**
 * The puzzle drawn for a season, or null for the usual pictures. A puzzle
 * with nothing for that season is left without one.
 */
export function withSeason(puzzle: PlacedPuzzle, season: Season | null): PlacedPuzzle {
  const next = season && hasSeason(puzzle.type, season) ? season : undefined;
  if (next === puzzle.season) return puzzle;
  const changed = { ...puzzle, season: next };
  if (!next) delete changed.season;
  return changed;
}
