# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Quick Start

```bash
npm install
npm run dev      # Start Vite dev server at http://localhost:5173
npm run build    # TypeScript compile + Vite production build
npm run lint     # ESLint check
npm run preview  # Preview production build
```

No testing framework is configured.

## Project Overview

A React + TypeScript app for generating printable puzzle pages optimized for A4 paper (early years / early primary, roughly ages 4-7). Users drag puzzles from a sidebar onto a 10×14 grid, configure them, and print.

There are currently 30 puzzle types - see **Existing Puzzles** below.

## Core Architecture

### Definition-Owns-Component Pattern

The puzzle system uses a **registry-based architecture** where each puzzle type is self-contained and declaratively defined:

**Key files:**
- `src/types/puzzle.ts` - Core interfaces (`PuzzleDefinition`, `PlacedPuzzle`, `PuzzleProps`)
- `src/components/puzzles/index.ts` - Central registry (`PUZZLE_DEFINITIONS` array)
- `src/components/puzzles/{PuzzleName}/definition.ts` - Each puzzle exports `puzzleDefinition`

**Data flow:**
1. Each puzzle directory exports a complete `PuzzleDefinition<TConfig>` containing metadata + component reference
2. Registry aggregates all definitions into `PUZZLE_DEFINITIONS` array
3. `PuzzleWrapper` dynamically renders `definition.component` with standardized props
4. No switch statements needed - fully declarative

### Standard Props Interface

All puzzle components receive the same props:

```typescript
interface PuzzleProps<TConfig = unknown> {
  gridWidth: number;   // Grid cells allocated (width)
  gridHeight: number;  // Grid cells allocated (height)
  seed: number;        // For deterministic generation
  config?: TConfig;    // Optional puzzle-specific configuration
}
```

This enables:
- Consistent component interface across all puzzles
- Type-safe configuration via generic `TConfig` parameter
- Easy dynamic rendering without knowing component internals

### Grid System

- **Physical dimensions**: 10 columns × 14 rows (A4-optimized)
- **Cell size**: 19mm (`CELL_SIZE_MM` constant in `puzzle.ts`)
- **Coordinate system**: Grid cells (0-based), not pixels
- **Positioning**: CSS absolute positioning with mm units
- **Collision detection**: AABB (axis-aligned bounding box) in `src/utils/placement.ts`

### State Management

Simple React hooks pattern - no Redux or external state library:

- **Single source of truth**: `useStore` (`src/profiles/useStore.ts`) holds
  the whole `Store`, used by `App.tsx` - see **Profiles and saving** below.
  The page on the desk is the active child's (or Anyone's) `page`
- **Props drilling**: App → GridLayout/Sidebar → PuzzleWrapper → Puzzle Component
- **One Context**: `src/contexts/DragConfigContext.tsx` carries a puzzle's config
  from the sidebar to the drop target during a drag. It exists because
  `dataTransfer` payloads are unreadable during `dragover` (only the *type*
  string is visible), so config could not ride along in the drag data - see
  **Drag & Drop Protocol** below.
- **Callbacks**:
  - `onAddPuzzle` - Add new puzzle from sidebar
  - `onRemovePuzzle` - Delete button
  - `onRerollPuzzle` - Regenerate with new seed
  - `onUpdatePuzzle` - Move existing puzzle
  - `onResizePuzzle` - Change dimensions (with collision check)
  - `onConfigChange` - Update puzzle configuration (and the child's learned
    setting for that sidebar entry)

### Component Hierarchy

```
App (state holder)
└── DragConfigProvider
    ├── Sidebar (collapsible categories; one entry per definition + preset;
    │   │        a drawer on narrow screens)
    │   ├── ProfilePicker (Who is it for?: a chip per child + Anyone; Anyone keeps the age switch)
    │   ├── favourites section, "Not yet" section (a child only)
    │   ├── Fill the gaps (None or a filler; see **Fillers**)
    │   ├── + button (puts the puzzle in the first free space)
    │   ├── Settings disclosure (config UI, Back to age settings, Not yet)
    │   └── Backup (save / load a JSON backup file)
    ├── desk (green mat: toolbar with + Puzzles (narrow only) / This page · Printed (a child)
    │   │      / status or Undo / Clear page / Print)
    │   ├── PageHistory (Printed view: PagePreview thumbnails, ratings, Print again ...)
    │   └── GridLayout (drag/drop target + collision detection; zooms the sheet to fit;
    │                   empty prompt while the page has no puzzles)
            ├── Grid cells (19mm × 19mm visual grid)
            ├── PuzzleWrapper (for each PlacedPuzzle)
            │   ├── Drag handle (mouse; pointer events)
            │   ├── Help/reroll/delete buttons (mouse: hover, selected or focused)
            │   ├── Resize handles (when puzzle.resizable; big tabs on touch)
            │   └── Dynamic puzzle component
            └── Drag preview (while dragging in or moving)
    ├── dock (wide mouse windows: the selected puzzle's PuzzleSheet, on the right)
    ├── PuzzleSheet (otherwise: the selected puzzle's controls, along the bottom)
    └── Undo toast (foot of the desk, until the next change)
```

### Mobile / compact layout

`useCompactLayout` (`src/utils/useCompactLayout.ts`) is true on touch screens
and windows under 900px - `(hover: none), (max-width: 900px)`, mirrored in the
CSS. There:

- The sidebar is a drawer, opened from the toolbar's **+ Puzzles**.
- Puzzles are added with **+**, which `findFreeSpot` places reading the page
  like a book (the + also works on desktop). If the default size fits
  nowhere, it shrinks to fit (see **Shrink to fit**). No room even at the
  minimum shows a toolbar notice.
- Tapping a puzzle selects it (`App.selectedId`), and its help, reroll, remove
  and config bar open in `PuzzleSheet` along the bottom. Tapping the empty
  page deselects.
- The selected puzzle moves by dragging the puzzle itself, and resizes by
  tabs on its right and bottom edges. Only the selected one takes a drag
  (`touch-action: none`), so a swipe across the rest still scrolls the page.

The on-puzzle quick controls (help, reroll, remove, drag handle, resize bars)
only appear under `(hover: hover)`, on the puzzle hovered, selected or
focused, and are hidden under `(hover: none)`. Dragging a new puzzle in from
the sidebar is still HTML5 drag and drop, so mouse-only; on touch, + covers it.

### Selecting a puzzle (every layout)

Clicking or tapping a puzzle selects it, and so does adding one (+ or a
drop), which also shows where it landed. A selected puzzle's settings are
never drawn over it. With a mouse in a window at least 1400px wide
(`useDockedPanel`, `DOCK_QUERY`) they sit in a panel docked on the right, the
sidebar's twin; narrower, they open in the bottom sheet as on a phone.

Each puzzle is one tab stop (`role="group"`, labelled with its name, size
and position; its own buttons are `tabIndex={-1}`). On a focused puzzle,
Enter opens its controls and moves focus into them, arrows move it a cell
(hopping over puzzles in the way), Shift+arrows resize it, Escape closes.
Escape or Done in the controls puts focus back on the puzzle.
`GridLayout.handleKeyStep` does the moves and reads each result out through
a hidden live region.

On screen the sheet is shrunk to fit with CSS `zoom` (`--sheet-scale`, set by
a `ResizeObserver` in `GridLayout`), under `@media screen` so print keeps exact
mm sizes. Anything that measures pixels must read the on-screen size, not
assume 72px a cell. The selection outline divides by `--sheet-scale` to stay
4px. Every config bar fits the sheet at 360px wide, since they're built for the
248px sidebar; keep new ones within that. The sheet scrolls sideways only as a
fallback.

### Fillers

A filler fills whatever space the other puzzles leave, and changes shape
as they move. It is a `PlacedPuzzle` with `fill: true`, covering the whole
page (0, 0, 10×14) and drawn first, so it lies under the rest. `collides`
ignores it, so placing, moving and resizing everything else works as if it
weren't there; it is never moved or resized itself. One per page
(`App.handleFill` replaces any there; `parseStore` keeps the first).

- **Choosing one**: the sidebar's Fill the gaps section, after the
  categories: None or each filler entry. Picking one selects it, so its
  settings open in the dock or bottom sheet. Clear page takes it too.
- **Making a puzzle a filler**: a preset with `fill: true` (listed only
  under Fill the gaps, with its own learned settings, e.g. `maze:filler`).
  Its component gets `region` (from `freeRegion` in `placement.ts`: the free
  page squares as a string, so it compares by value) and must draw only
  there, to scale over the whole page. It should paint its own ground with
  `pointer-events` on: the wrapper takes none, so a tap on space it left
  empty reaches the page. Its config bar gets `fill`, to drop options that
  make no sense in a gap. Only Maze is one so far; Word Search, Find the
  Pair and Missing Numbers' 100 square are the likely next.

### Seasons

The sidebar's **Pictures** switch (Usual / 🎄 Christmas, `SEASONS` in
`puzzle.ts`) redraws puzzles with pictures for a time of year. It is
`Store.season`, for every profile. A placed puzzle carries its own
`season`, which reaches the component as the `season` prop: `setSeason`
stamps it on every page in progress, and new puzzles get it from
`withSeason`. Printed pages keep the season they had; "Make one like
the last page" takes today's.

A puzzle joins in by listing `seasons: ['christmas']` in its definition
and reading `season` (add it to `useMemo` deps). Draw the same puzzle
otherwise: change only the pictures, so the switch never moves anything.
`seasonShows` says which settings have something to swap, for the
sidebar's list. So far: Maze (`CHRISTMAS_THEMES` for a random pair),
Which Doesn't Belong? (every other row is `CHRISTMAS`, its items taken out
of their usual groups meanwhile, never the odd one out), Odd One Out (a
Christmas theme where it has enough pictures), Collect the Stars
(presents for stars) and Spot the Difference (a snowy `christmas` scene in
place of whichever is chosen, on the same ten slots, so the same places
change; it isn't in the Scene dropdown).

## Adding a New Puzzle

### 1. Create Puzzle Directory Structure

```
src/components/puzzles/{PuzzleName}/
├── index.tsx              # React component (default export)
├── definition.ts          # Exports puzzleDefinition
├── generator.ts           # Deterministic generation algorithm
└── {PuzzleName}.module.css
```

### 2. Implement Puzzle Component

```typescript
// index.tsx
import type { PuzzleProps } from '../../../types/puzzle';

export default function YourPuzzle({ gridWidth, gridHeight, seed }: PuzzleProps) {
  const puzzle = useMemo(() =>
    generateYourPuzzle(gridWidth, gridHeight, seed),
    [gridWidth, gridHeight, seed]
  );

  return <div>/* render puzzle */</div>;
}
```

**Important:** Use `useMemo` with dependencies `[gridWidth, gridHeight, seed]` for performance.

### 3. Create Definition

```typescript
// definition.ts
import type { PuzzleDefinition } from '../../../types/puzzle';
import { GRID_COLS, GRID_ROWS } from '../../../types/puzzle';
import YourPuzzle from './index';

export const puzzleDefinition: PuzzleDefinition = {
  type: 'yourpuzzle',
  label: 'Your Puzzle',
  icon: '🎯',
  category: 'thinking', // a PUZZLE_CATEGORIES id - picks the sidebar group
  component: YourPuzzle,
  defaultWidth: 4,
  defaultHeight: 4,
  resizable: {
    width: true,
    height: true,
    minWidth: 2,
    maxWidth: GRID_COLS,
    minHeight: 2,
    maxHeight: GRID_ROWS,
  },
};
```

### 4. Register in Puzzle Registry

```typescript
// src/components/puzzles/index.ts
import { puzzleDefinition as yourPuzzle } from './YourPuzzle/definition';

export const PUZZLE_DEFINITIONS = [
  maze,
  sudoku,
  yourPuzzle, // Add here
  // ...
] as const;
```

### 5. Add to Type Union

```typescript
// src/types/puzzle.ts
export type PuzzleType = 'maze' | 'sudoku' | 'yourpuzzle' | /* ... */;
```

**That's it!** The puzzle automatically appears in the sidebar and can be placed on the grid.

### 6. Write its help page

Add `docs.tsx` beside the definition and point the definition at it with
`docs: () => import('./docs')`. See **Help pages** below. Without it, the
puzzle simply has no `?` button.

## Help pages

Each sidebar entry and each placed puzzle has a `?` button (`HelpButton`) that
opens a full-page `<dialog>` (`src/components/help/PuzzleHelp.tsx`) with the
puzzle's guide. The dialog is portalled to `<body>` so it sits outside the
draggable sidebar entry and the drop target, and it is hidden in print.

A guide is a `PuzzleDoc<TConfig>` (`src/types/puzzleDoc.ts`) default-exported
from the puzzle's `docs.tsx` and lazy-loaded, so guides cost nothing until
opened. Live examples are the puzzle component itself (`PuzzleExample`), drawn
from data (`ExampleSpec`), not screenshots: the main one uses the settings in
force where the help was opened, and each setting option can show a small one
with that option merged over them. "Show another" rerolls every example's seed
together.

`settings` is keyed on the config type, so **adding a config field does not
compile until its guide entry is written** - keep it that way.

Guides are written for a parent sitting beside one child: plain words, a short
script of what to say aloud, what it practises and why, easier / harder,
common slips and what they mean, ideas away from the page, and a brief "At
school" note (EYFS / KS1, England) that claims no more than the puzzle covers.
Keep them terse - about 400-900 words of source per puzzle, one job per
section, a sentence per slip or option; the user cut the first drafts by half.
Read the generator before describing a setting - several have effects the
config bar doesn't show.

**House style.** Follow the GOV.UK content design guidance
(https://www.gov.uk/guidance/content-design/writing-for-gov-uk) and its A-Z
style guide: sentences under about 25 words, the point first, "you" for the
reader, plain words, and a reading age of about 9. On top of that:

- Speak to the parent as "you"; the child is "they" / "them" ("ask them"),
  never "the student" or "the learner".
- Sounds go in slashes (/s/), letter names in quotes ("s"), as school phonics
  materials write them.
- Name settings and options exactly as the config bar prints them.
- "What to say" lines are for the child: no word a five-year-old wouldn't know.
- Say a slip is normal before saying what to do about it. Reassure, don't
  alarm.
- UK spelling and school terms: Reception, Year 1, EYFS, Key Stage 1.

The Laser Maze, Directions, Initial Sounds and Counting guides are the worked
examples of all this; match them. Every puzzle now has a guide; a new puzzle
needs one too. A guide that serves several sidebar entries (Matching, Ordering)
must read right from each, with the mode setting showing every option.

## Adding Configuration to a Puzzle

If your puzzle needs per-instance configuration (like Sudoku's size selector):

### 1. Define Config Type

```typescript
// In your puzzle's index.tsx
export interface YourPuzzleConfig {
  difficulty: 'easy' | 'medium' | 'hard';
}

export default function YourPuzzle({ config, seed, gridWidth, gridHeight }: PuzzleProps<YourPuzzleConfig>) {
  const difficulty = config?.difficulty ?? 'easy';
  // Use in puzzle generation
}
```

### 2. Create Config Component

```typescript
// {PuzzleName}ConfigBar.tsx
import type { YourPuzzleConfig } from './index';
import styles from './{PuzzleName}ConfigBar.module.css';

interface ConfigBarProps {
  value: YourPuzzleConfig;
  onChange: (config: YourPuzzleConfig) => void;
}

export default function YourPuzzleConfigBar({ value, onChange }: ConfigBarProps) {
  return (
    <div className={styles.buttonBar}>
      <button
        className={value.difficulty === 'easy' ? styles.selected : ''}
        onClick={() => onChange({ difficulty: 'easy' })}
      >
        Easy
      </button>
      {/* more buttons */}
    </div>
  );
}
```

**Important:** Config components receive and return the **full config object**, not individual properties.

### 3. Update Definition

```typescript
import YourPuzzleConfigBar from './YourPuzzleConfigBar';

export const puzzleDefinition: PuzzleDefinition<YourPuzzleConfig> = {
  // ... other properties
  configComponent: YourPuzzleConfigBar,
  defaultConfig: {
    difficulty: 'medium',
  },
};
```

The config UI will automatically appear in the sidebar's Settings and in the
selected puzzle's controls (the docked panel or the bottom sheet).

## Key Patterns & Conventions

### Seeded Random Generation

All puzzles use **deterministic generation** via seed parameter, with the
shared `SeededRandom` in `src/utils/random.ts` (mulberry32). Never
`Math.random` in a generator: it can't be seeded.

```typescript
import { SeededRandom } from '../../../utils/random';

const rng = new SeededRandom(seed);
rng.next();             // float in [0, 1)
rng.nextInt(6);         // 0-5
rng.nextIntRange(1, 6); // 1-6
rng.pick(items);        // also nextFloat, shuffle (a copy), pickUnique
```

It replaced an LCG (`% 233280`) copied into every generator. That had one
233280-state cycle, so generators that throw away many tries made nearby
seeds replay each other and rerolls repeat.

This allows:
- **Deterministic output**: Same seed always produces same puzzle
- **Rerolling**: Generate new puzzle by changing seed only
- **Consistency**: Puzzle doesn't change when resized (unless seed changes)

### Drag & Drop Protocol

There are two kinds of drag:

- **Moving and resizing a placed puzzle** use pointer events, so mouse, touch
  and pen all work. `trackPointerDrag` (`src/utils/pointerDrag.ts`) follows
  the pointer on the window once it has moved 4px (so a tap still selects),
  sets `data-pointer-drag` on `<body>` meanwhile (stops text selection, hides
  `PuzzleSheet`), and swallows the click that follows the release. Moves live
  in `GridLayout.handleMoveStart`: the grabbed cell stays under the pointer,
  the target is clamped to the page, and the puzzle is drawn faintly where it
  was until it lands. Resizes live in `PuzzleWrapper.handleResizeStart`.
  Both measure cells from the sheet as drawn, so they hold at any zoom.
- **Dragging a new puzzle in from the sidebar** is HTML5 drag and drop, below.
  Moving it to pointer events too would retire the type-string trick and
  `DragConfigContext`, at the cost of drawing our own drag image.

Sidebar drag metadata is smuggled through the dataTransfer **type** string, not its
value. Browsers hide `getData()` during `dragover` for security, but the list of
types stays readable - so the payload is encoded into the type itself and read
back with `e.dataTransfer.types.find(t => t.startsWith('puzzle/'))`.

Format: `puzzle/{type}/{width}/{height}`, e.g. `puzzle/sudoku/3/3` (set in
`Sidebar.handleDragStart`).

**Parsing** (in `GridLayout.handleDragOver`): `parts[1]` type, `parts[2]` width,
`parts[3]` height.

**Config does not travel in the string.** It used to (as trailing
`/{configJson}` segments), but was moved out in commit 02b0ad6 when sidebar
config was generalised to every puzzle type. `Sidebar` now writes the config into
`DragConfigContext` on drag start and clears it on drag end; `GridLayout` reads
it on drop, falling back to `definition.defaultConfig`:

```typescript
const config = dragConfig?.puzzleType === dragData.type
  ? dragConfig.config
  : definition?.defaultConfig;
```

### Shrink to fit

A new puzzle, added with + or dragged in, takes its default size if there's
room, else the biggest size down to its `resizable` minimums that fits
(`fitSizes` in `src/utils/placement.ts`: biggest area first, then closest to
the default's shape). It never grows past the default, and fixed-size puzzles
never shrink. + tries the default everywhere before shrinking, and says in
the toolbar when it shrank. A drop (`fitAtCell`) covers the cell under the
pointer, nudged up and left as little as it can; the green outline shows the
size it will land at.

### Collision Detection

AABB (axis-aligned bounding box), in one helper: `collides` in
`src/utils/placement.ts`. It bounds-checks against `GRID_COLS`/`GRID_ROWS` and
takes an `excludeId` so a puzzle being moved or resized doesn't collide with
itself. Callers: `GridLayout` (the green/red highlight while dragging),
`App.handleResizePuzzle`, and `findFreeSpot` / `fitAtCell` (tap to add, drops).

```typescript
// Check if two rectangles overlap
const xOverlap = x1 < x2 + w2 && x1 + w1 > x2;
const yOverlap = y1 < y2 + h2 && y1 + h1 > y2;
const collision = xOverlap && yOverlap;
```

### CSS Modules Pattern

All components use scoped CSS Modules:
- Import: `import styles from './Component.module.css'`
- Usage: `className={styles.myClass}`
- No global styles except `index.css`

Match existing button-bar pattern for config components. Colours come from the
custom properties on `:root` in `index.css` (cutting-mat green desk, graphite
ink, HB-pencil yellow for the selected option) - use them rather than hex
values:

```css
.buttonBar {
  display: flex;
  border: 2px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--paper);
}

.button {
  flex: 1;
  padding: 6px 12px;
  font-size: 14px;
  font-weight: 600;
  border: none;
  border-right: 1px solid var(--line);
  background: var(--paper);
  color: var(--ink);
  cursor: pointer;
  transition: all 0.2s;
}

.button.selected {
  background: var(--pencil);
  color: var(--ink);
}
```

The app's own controls use Atkinson Hyperlegible Next (`--ui-font`); the
puzzles keep Playpen Sans (`--hand-font`, set on `body`). The global `button`
rules are wrapped in `:where()` so a module's `.button` always wins.

## Profiles and saving

Everything is kept in this browser only (`localStorage`, key
`puzzle-page:store`), saved on every change; no accounts or server.
`src/profiles/store.ts` holds the types and pure helpers, `useStore` the state.

- **`Store`**: `children` (one `Child` each), `activeId` (null = Anyone),
  `anyone` and `season` (see **Seasons**). Each has an age, a `page` in progress and learned `settings`; a
  child also has `favourites` and `notYet` (sidebar entry keys) and a
  `history` of `SavedPage`s, newest first, capped at 200.
- **Learned settings** are keyed by sidebar entry: whatever was last set, in
  the sidebar or on a placed puzzle, is where that entry starts next time
  for that child. Merged over the starting config, so new config fields
  still default. "Back to age … settings" deletes the key.
- **`PlacedPuzzle.entry`** records which sidebar entry a puzzle came from, so
  presets keep their own name, help and learned settings once placed. The
  sidebar drag passes it through `DragConfigContext` (`entryKey`).
- **Printing** a child's page adds it to their history (`recordPrint`); a
  page with the same puzzles in the same places just moves to the top,
  keeping its ratings. Print again rebuilds from seeds, so a generator
  change can alter an old page.
- **Ratings** (too easy / about right / too hard) are per puzzle per saved
  page; the sidebar notes the latest easy/hard one for each entry. Nothing
  changes settings automatically.
- **Undo** (a paper toast at the foot of the desk, until the next change or
  dismissed - never on a timer) restores the whole store from before the
  last change made with an undo message: remove, reroll, clear, replace page, delete a
  child or a printed page, load a backup. There are no confirm dialogs.
- **Loading** (from storage or a backup) goes through `parseStore`, which
  drops unknown puzzle types and bad positions. Bump `version` and migrate
  there if the shape changes. The old `puzzle-page:age` key seeds Anyone's age.

## Technology Stack

- **React 19.2.0** + **TypeScript 5.9.3** (strict mode)
- **Vite 7.2.2** (dev server + build tool)
- **CSS Modules** (scoped styling)
- **ESLint** (TypeScript + React plugins)
- No testing framework
- No state management library (React hooks + one Context for drag config);
  profiles and pages persist to `localStorage`
- No routing (single page app)
- Deployed as a static nginx image - see `Dockerfile`, `nginx.conf`, `fly.toml`

## Important Constants

```typescript
// src/types/puzzle.ts
export const GRID_COLS = 10;      // Grid columns
export const GRID_ROWS = 14;      // Grid rows
export const CELL_SIZE_MM = 19;   // Physical cell size for print
```

## Print Optimization

- All layout uses **mm units** for accurate A4 printing
- `window.print()` triggers browser print dialog
- CSS rule example: `width: ${puzzle.width * CELL_SIZE_MM}mm`
- Print styles in `@media print` blocks (sidebar hidden, etc.)

## Existing Puzzles

Registered in `src/components/puzzles/index.ts`. "Size" is the default
width×height in grid cells.

### Categories and presets

The sidebar is grouped by category, in `PUZZLE_CATEGORIES` order
(`src/types/puzzle.ts`). Within a category, entries keep registry order. Every
definition has a required `category`. A definition can also list `presets`:
extra sidebar entries for the same puzzle under another name and category, whose
`config` is merged over `defaultConfig`. `SIDEBAR_ENTRIES` in the registry
flattens definitions and presets into what the sidebar draws. A preset only
picks the starting config (and, if it gives `defaultWidth`/`defaultHeight`, the
size it is added at); the config bar still offers every option.
Categories start collapsed; each header shows how many entries it holds.

### Age switch

The age comes from the chosen child's profile, or for Anyone from the age
switch: All / 2–3 / 4–5 / 6–7 (`AGE_BANDS`). A definition or preset can give:

- `ages` - the bands it is listed under. Absent means every band. A preset
  without its own `ages` inherits the puzzle's.
- `ageConfig` - per-band changes merged over the base config.

`startingConfig` in the registry layers them: `defaultConfig`, the puzzle's
`ageConfig` for the band, the preset's `config`, the preset's `ageConfig` for
the band. "All" uses the base only. A child's learned settings (below) go over
the starting config. Switching Anyone's age resets every entry to its new
starting config; changing a child's age keeps what they've learned. Puzzles
already on the page are untouched.

The base defaults are pitched at the main audience (about five), so 4–5 rarely
needs overrides; the other bands carry them. Thirteen entries suit 2–3 (Maze,
Roads, Pre-Writing Patterns, Dot Marker, Dot Letters, Pattern Sequence, Matching shadows, Match the
Halves, Size Ordering, Which Doesn't Belong?, Odd One Out, Find the Pair, Which Is the Same?); everything else is
`ages: ['4-5', '6-7']`. New toddler-level puzzles are planned. Keep overrides to settings you're sure of - the user tunes them.

| Category | Puzzles |
|---|---|
| Mazes & Paths | Maze, Weaving Maze, Laser Maze, Puzzle Maze, Directions, Treasure Chess, Roads *(preset)* |
| Reading & Phonics | Word / Letter / Rhyme Matching *(presets)*, Word Search, Colour by Sight Word, Initial Sounds, Secret Code |
| Writing | Handwriting, Letter Formation, Pre-Writing Patterns, Dot Marker, Dot Letters *(preset)*, Draw the Other Half |
| Numbers | Counting, Ordering, Sums, Take Away, More or Less, Missing Numbers |
| Science & Nature | Life Cycles |
| Thinking & Logic | Sudoku, Which Doesn't Belong?, Pattern Sequence, Matching (shadows), Match the Halves *(preset)*, Picture Scramble, Odd One Out, Find the Pair *(preset)*, Which Is the Same?, Size Ordering *(preset)*, Where Can It Go?, Collect the Stars *(preset)*, Chess, Who Goes Where? |

The puzzles in registry order:

| Puzzle | `type` | Size | Resize | Config |
|---|---|---|---|---|
| Maze | `maze` | 4×4 | both | grid shape (square / hex / triangle / rhombille / snub square / Cairo pentagon / Voronoi tilings; circle / hexagon / octagon / star / heart rings), cell size, branchiness, direction (across / even / down; round / out on rings), turns (long runs / mixed / zig-zag), hidden picture or word drawn by the route (squares only), straight / curvy walls, start/finish pair |
| Weaving Maze | `weavingmaze` | 5×5 | both | cell size, crossing density, branchiness |
| Sudoku | `sudoku` | 3×3 | fixed | 3×3/4×4/5×5, colors / 1-5 / A-E / custom |
| Which Doesn't Belong? | `whichdoesntbelong` | 4×1 | height | - |
| Pattern Sequence | `patternsequence` | 8×3 | both (min width 5) | shapes / colours, pattern families (AB·ABC, AAB·ABB·AABB, ABCD·ABAC, growing, mirror), filled shapes, gap position |
| Matching | `matching` | 5×4 | both | worked example, pictures / words / letters (upper to lower case) / rhymes (shown as pictures, words or both) / homes (animal to where it lives) / halves (pictures cut down the middle; 2, 3 or one pair a row; any or different shapes), max word length, custom words, custom letters |
| Picture Scramble | `picturescramble` | 7×7 | both | image URL |
| Word Search | `wordsearch` | 5×6 | both | directions, word count, limited letters, custom words |
| Laser Maze | `lasermaze` | 5×5 | both | - |
| Odd One Out | `oddoneout` | 5×5 | fixed | odd one out / pair (all different but two), grid size |
| Which Is the Same? | `whichisthesame` | 6×6 | both (min width 4) | level (easy / medium / hard / mixed), 3 / 4 / 5 choices, flipped |
| Counting | `counting` | 4×3 | both | - |
| Ordering | `ordering` | 4×3 | both | numbers / emoji |
| Where Can It Go? | `chessmoves` | 6×6 | both (min 4×3) | dot the moves / collect stars, rook / bishop / queen / king / knight / mix, 4×4 / 5×5 / 6×6 board, pawns in the way, 1-4 stars, fewest moves shown, first-board example |
| Chess Puzzle | `chess` | 5×5 | fixed | difficulty, mate / capture |
| Puzzle Maze | `puzzlemaze` | 4×4 | both (max 8×10) | emoji mode |
| Handwriting | `handwriting` | 6×4 | both | trace / copy / missing, case, custom words |
| Colour by Sight Word | `coloursightword` | 6×7 | both | colour count, case, custom words |
| Letter Formation | `letterformation` | 6×3 | both (min height 3) | capitals / lower case / pairs (Aa) / numbers, character, stroke guides, trace count per line |
| Sums | `sums` | 4×3 | both | + / − / both |
| Take Away | `takeaway` | 6×4 | both (min width 4) | blank answer / taken / mixed, worked example |
| More or Less | `moreorless` | 8×5 | both (min 5×2) | worked example |
| Initial Sounds | `initialsounds` | 6×4 | both | circle / write, case, limit to letters |
| Directions | `directions` | 6×7 | both (min 4×4) | follow / write / fix, arrows / `2 ➡️` / `2 right`, route length, spare boxes |
| Treasure Chess | `treasurechess` | 6×7 | both (min 4×4) | rook / bishop / knight / queen / mix, short / medium / long, collect 0-3 (compasses or flags), fewest moves shown |
| Secret Code | `secretcode` | 6×7 | both (min 3×3) | code / sounds key, case, decoys, custom words |
| Pre-Writing Patterns | `prewriting` | 8×5 | both (min 4×2) | wide road / thin road / dotted, shapes, size, trace all / carry on |
| Dot Marker | `dotmarker` | 6×6 | both (min 3×3) | shape (circle / heart / star / square / triangle; house / fish / pumpkin / tree / cloud), small / medium / big dots, edge / filled, picture (random / an animal / none); or ABC Letters, with letters to dot (a name; empty = a random letter) |
| Missing Numbers | `missingnumbers` | 6×4 | both (min width 4) | track / 100 square, up to 20 / 50 / 100, count in 1s / 2s / 5s / 10s and forwards / backwards (track only), few / some / lots of gaps |
| Life Cycles | `lifecycles` | 8×4 | both (min 4×2) | number the jumbled stages / draw the missing one in a circle, cycle (mixed or one of seven), first stage numbered or blank |
| Who Goes Where? | `whogoeswhere` | 6×4 | both (min 4×3, max height 7) | level (easy / medium / hard), 3 / 4 houses, picture / words clues |
| Draw the Other Half | `drawtheotherhalf` | 6×5 | both (min 3×3) | draw a shape / picture (random or one of 36), level (easy / medium / hard), help (dotted / corners / none), mirror down / across |

Sixteen of these carry notes worth reading before editing them:

- **Maze** - the generator and renderer are grid-shape-agnostic. `grids.ts`
  describes each cell by its outline and the neighbour across each side, so a
  new tiling is one more builder function there plus a dropdown entry. Tilings
  that don't fall into rows and columns (rhombille, snub square, Cairo) skip the
  neighbour bookkeeping: they list the polygons of one repeat, and
  `polygons.ts` fits the pattern to the area and pairs up cells that share a
  side. Voronoi (`voronoi.ts`) feeds the same helper, and is the only grid that
  draws on the RNG - it takes its points from the maze's own sequence before
  carving starts. The ring shapes (circle, star, heart, ...) all come from
  `concentric.ts`, which takes any outline that is star-shaped about the origin;
  a new ring shape is just an outline. As a filler (`region.ts`) it lays
  the tiling over the whole page and keeps the cells clear of taken
  squares, the biggest piece only, start and finish at its two furthest
  ends; rings come out as squares there. Curvy walls are
  a drawing option only (`curves.ts`): the same walls, joined into runs and
  drawn as corner-cutting curves, on any grid shape.
  Direction and Turns weight the carver's pick of the next cell by the step
  between centres (`stepWeight`), so they work on every grid; rings read
  down as out from `Grid.hub`. Left at Even and Mixed, the carver draws
  exactly as it always did, so saved pages print the same.
  A hidden picture makes the answer route trace a shape (Dot Marker's
  `shapeVertices`, via `hidden.ts`) or spell a word (`word.ts`). The route
  is carved first, with short side turnings off half its cells, and the
  rest grows from there. `route.ts` turns a shape's outline into a chain of
  neighbouring cells, cutting out any loop where it comes back on itself;
  outlines are broken at the corner that loses least, near the top, so
  start and finish sit side by side. An earlier try - grain one way inside
  the shape, the other outside - stayed a blur. Squares only; shapes need 8
  cells across.
  Words use `blockFont.ts`, block capitals drawn for the route: a route
  can't use a cell twice, so where a letter branches (H, K, E's middle bar)
  the line comes back a cell over, and those parts look doubled. Each letter
  has a clean form and, where that doesn't, one that starts and ends on the
  bottom row. Joins drop from one letter, run along a lane two rows under
  the word and rise into the next: joins at letter height, or over the top,
  read as parts of letters (L and I joined over the top look like a pi).
  `wordRoute` picks each letter's form and direction for the shortest joins
  (Viterbi), at the biggest whole scale that fits. About 5 letters fit
  across a page on Small; the config bar says how big a maze a word needs,
  using the optional `size` that PuzzleSheet passes every config bar.
- **Letter Formation** - every letterform in `letterForms.ts` is drawn by
  hand (`docs/letter-formation-research.md` says why). Capitals and digits
  sit on a 0..100 box and split at every change of direction into numbered
  strokes. Lower case sits on 0..150 (x-height 50, descender line 150), is
  one stroke until the pencil really lifts, and marks turns without a lift
  with unnumbered `turns` arrows. The model letter is cropped to each form's
  `top`/`bottom`; practice lines keep the whole box. `set: 'letters'` means
  capitals: lower case came later, and saved pages keep the old value.
  `'pairs'` draws a capital and its lower case side by side on the
  lower-case lines (capitals reach the ascender line); `letter` holds the
  capital, and the pair shares one crop so both sit on the baseline.
- **Which Is the Same?** - one picture in a box, a row of choices, exactly
  one the same. Easy and medium draw on Which Doesn't Belong?'s `CATEGORIES`
  (other families / the same category); hard on the hand-kept `LOOKALIKES`
  groups in `lookalikes.ts`. Flipped adds the target mirrored (and upside
  down from 4 choices), so only `FACING` pictures can be targets. Both lists
  were checked by eye in Noto Color Emoji: leave out anything whose mirror
  looks the same (front-facing faces) or is another emoji (moons, 🌛/🌜).
  Rows fill the height; width sets the picture size.
- **Where Can It Go? / Collect the Stars** - the first steps of how young
  children are taught chess: one piece's move on a small board, before any
  game. Pawns in the way are the child's own pieces, so a piece stops before
  them (the knight jumps them). A star counts only when the piece lands on
  it; routes are a BFS over (square, stars landed on), kept to between
  max(2, stars) and stars + 3 moves. Each board has its own seed, so bigger
  puzzles add boards and keep the first ones. `movesLayout` takes the most
  boards up to six, then up to twelve only where they cover 5% more of the
  puzzle, so a size can swap many small boards for fewer big ones. Squares
  may go down to 7mm where that covers a quarter more of the puzzle (or
  where even one board falls short of the minimum, as on a 3-high strip), so
  a full-width strip takes four 6×6 boards and a 10×5 takes eight. There is no
  written instruction: the parent says what to do. The pawn is left out on
  purpose. Piece art is the Chess puzzle's.
- **Chess pieces and boards** (all three chess puzzles) - the pieces in
  `Chess/pieces/` were drawn for this app: one bold silhouette per piece, a
  2.8 graphite outline, a soft drop shadow, white or mid-grey (#535a66) fill
  so the outline still shows on the dark side, and at most one detail (the
  bishop's slit, the knight's eye). They are checked at 9, 12 and 19mm
  squares; keep any change readable at 9mm. Board squares are the
  `--board-light` / `--board-dark` tokens in `index.css`, pale lime so pencil
  shows on both.
- **Chess** - `puzzleData.ts` is auto-generated from the Lichess puzzle database
  (mate-in-1 and capture puzzles filtered by popularity). Don't hand-edit it.
- **Weaving Maze** - the generation algorithm is written up in
  `docs/weaving-maze-algorithm.md`.
- **Matching (halves)** - pictures come from a hand-kept list,
  `halves.ts`, not the emoji categories. `shape` marks pictures whose outline
  alone tells them apart (for the "Different" setting, for black and white
  printing); round faces and fruit are in only by colour. Pictures sharing a
  `lookalike` key never share a page. The half is a fixed-width window on a
  1.4em box, so the cut stays central for emoji drawn wider than 1em.
- **Matching (homes)** - `habitats.ts` tags each animal with its home plus
  every other home a child could fairly pick (`alsoFits`), and the generator
  never shows an animal beside a second home it fits. That keeps every line
  gradeable, at the cost of capping puzzles at about 8 pairs. Homes without an
  emoji (cave, hive, pond, ...) are simply left out.
- **Initial Sounds** - the picture is the child's only clue, so a word is
  used only if its first letter makes its usual sound (no digraph starts, soft
  C/G, or long vowels) and its emoji can't plausibly be named with another
  letter. The second filter is a hand-kept `AMBIGUOUS_PICTURES` set in its
  generator; check new `wordList.ts` entries against it.
- **Directions** - a treasure island map (it covers the robot paths idea too,
  GitHub #18, #19). Routes are runs that each turn a corner and never cross
  themselves. They start from the ship, moored in a sea square on the edge,
  and the first run heads inland. The island (`island.ts`) is decided square by square - sea
  bays, clumps of trees and mountains, landmarks - and every drawn square is
  blocked, so only blank sand is walkable. In follow mode the landmarks sit
  where the usual slips end (a run turned the wrong way, or miscounted by
  one), so a wrong answer lands on something nameable. The coastline
  (`coast.ts`) is drawn afterwards as a contour of a distance field and never
  changes which squares are land. The line art is Kenney's Cartography Pack
  (CC0), pulled into `art.ts` by `scripts/extract-cartography-art.mjs`; don't
  hand-edit it, and add icons by sheet cell there. `MapIcon.tsx` draws them,
  for Treasure Chess too. Write mode's boxes come from
  a BFS over the map, not from the generated route, so any shortest answer
  fits, and its length setting is the *answer's* run count - maps whose
  obstacles allow a shorter way are rejected. Fix mode only plants a mistake
  that has exactly one single-token fix. All of it is laid out against the mm
  constants at the top of `generator.ts`, mirrored in the CSS; the strip
  under the map takes one line of steps when the route fits, else two.
- **Treasure Chess** - Collect the Stars on Directions' island: a rook,
  bishop, knight or queen goes from beside the ship to the chest, landing on
  any compasses or flags first (one kind a map). `buildIsland` lays the
  island around the squares that must stay sand, then ChessMoves'
  `shortestRoute` (cols × rows, with a goal) finds the fewest moves, with
  every sea, terrain and landmark square blocked. Maps are kept only if the
  terrain makes the route longer than with just the sea in the way - except
  for the knight, whose short routes the trees seldom lengthen. Length bands
  are the moves to the chest plus one per pickup; the bishop's chest and
  pickups are put on its colour. The land is the chess board's lime checker,
  clipped to the coastline. Maps stop at 10×12 squares, so the search stays
  fast (about 7ms at the default size, under 20ms on a full page).
- **Secret Code** - pictures in a key stand for letters; the child decodes
  each word under it. Words are packed several to a row where the width
  allows, and chosen to reuse each other's letters (`orderBySharedLetters`)
  so key pictures come back. More words need more key letters, so the
  generator searches for the most words that fit together with their key,
  using the mm `LAYOUT` constants the component also draws with. The default "code" key uses a hand-picked `CIPHER_PICTURES` set
  (distinct in mono, never paired with a letter its name starts with). The
  "sounds" key reuses Initial Sounds' `isEligible`/`firstSoundLetter`, plus
  a few key-only extras for I, U and Y; Q and X have no picture, so words
  with them are skipped in that mode and named in the config bar.

- **Pre-Writing Patterns** - one centreline per row, drawn two ways. Dotted
  rows are a solid example, then dots (zero-length dashes with round caps) to
  trace, each run a whole number of repeats. A road is the same line stroked
  thick in ink, then thinner in white on top; it takes only the flowing
  shapes (`ROAD_PATTERNS`), since a road can't lift off or cross itself.
  Road waves and arch tops are stretched, and lowered if need be, so no bend
  is tighter than half the road's width - tighter pinches the inside edge to
  a point. Rows follow `PATTERNS` order, which is the order children usually
  manage the shapes. Start and end pictures come from Maze's `themes.ts`.

- **Dot Marker** - circle, heart and star are Maze's `OUTLINES`; the rest
  are its own, the round ones built from overlapping circles (`lobes`). Any
  vertex turning more than 25° is a corner and gets a dot, and the stretch
  between corners is shared out evenly by length, so the gaps stay even on
  the pointy shapes. Clashes are settled in order: corners first
  (`withoutOverlaps` keeps points over dips, sharper over blunter), and a
  stretch runs evenly past a corner that lost its dot; then a stretch whose
  dot touches the next stretch's, round a sharp corner, loses a dot and is
  re-spaced; last, dots where the outline folds back on itself are dropped.
  Every drop is made in mirror pairs, so symmetric shapes stay symmetric. Parts
  too thin for dots (a stalk, a trunk) are `shapeExtras`, drawn as plain
  outline for colouring. A picture shape needs every feature about two dots
  across at the default size. Filled adds a honeycomb inside,
  offset only by whole or half spacings so symmetric shapes stay symmetric.
  The picture goes at the sampled spot furthest from every edge dot.
  The spacing helpers both modes share live in `spacing.ts`.

  ABC Letters (`letters.ts`, GitHub #28) dots Letter Formation's letters, in
  the case typed, and digits, its stroke paths flattened to points. Strokes are open lines, so a
  part already drawn - B's middle bar, 9 back down its own circle - is cut
  out first, then every end, corner, crossing and join (an end landing on a
  line, like E's middle bar) is a key point, merged where strokes meet. The
  stretches between are shared out as for shapes, except that a stretch down
  to one dot slides it away from a sharp corner rather than losing it, or A,
  M and W lose their sides; and only crowding at a dot's own end of its
  stretch counts, so a bowl folding back to its start (d, g) isn't thinned.
  The dot of an i or j is a circle of its own, lifted clear of its stem when
  the row has room. Text is laid out by trying every way of cutting it into
  rows for the biggest letters, ties going to even rows. Whole words come
  first, shrinking the dots down to Small until the shortest letter is tall
  enough (3.5 spacings for capitals, 2.2 for x-height letters); only then
  may a row break inside a word.

- **Life Cycles** - stages are emoji where Noto has a clear one, and our own
  drawings (`art.tsx`) where it doesn't: frogspawn to frog, butterfly eggs and
  chrysalis, ladybird eggs, larva and pupa, sunflower seeds and bud. They copy
  Noto's flat style - fills only, no outlines, Noto's own colours, a 128 box -
  and are shown zoomed in a little (`ART_VIEW`) to match the emoji's size.
  Draw new ones the same way and check them beside the emoji. Noto's 🧒, 🧑
  and 🧓 look alike, so People uses 👶 👧 👩 👵. A jumble never reads round
  the cycle from any start, since a cycle has no end. Picking one cycle shows
  it once, as big as the puzzle allows; Mixed gives a row (two cells) or
  circle (a square) each.

- **Who Goes Where?** - the line-up logic puzzle from GitHub #10, without the
  grid: animals in a row of houses, picture clues (lives in / crossed out for
  not / two plain houses for next door). The generator picks the fewest true
  clues that leave one arrangement, pass `childSolve` (place, rule out, last
  one left, and arc consistency for next door - no case-splitting), fit the
  level's mix of clue kinds, and are each needed. Clues are then ordered by
  how far each gets a child. Brute force over 3! or 4! arrangements; 4 houses
  on Medium is the slow case at about 5ms.

- **Draw the Other Half** - mirror symmetry on a dot grid (GitHub #29). The given half is a path from
  the mirror line, out, and back to it, never touching itself, so the two
  halves make one closed shape with one right answer. It is laid out as if
  the mirror runs down, in [out, along] dots, and turned for Across. Paths
  come from rejection sampling: the roomiest of three tries that reach far
  enough and use the level's slants; it was the puzzle that showed up the old
  LCG's repeats. Dots are at least 10mm apart; past 6 out
  and 13 along they spread instead of multiplying. Pictures (`pictures.ts`)
  are hand-kept half-drawings in the same [out, along] dots, several lines
  each, held to the levels' slant rules by eye; a line lying on the mirror
  (a stem) is drawn once and isn't in the answer. Random picks from the most
  dots that fit (nearest level, easier first; Across only takes `sideways`
  ones); a named one is used whatever the level if it fits. Then the dots
  spread to fill the puzzle; none fits below 4×4, so it draws a shape. Check
  new ones whole, both halves, before adding them.

**Shared data:** `WordSearch/wordList.ts` holds 234 emoji-paired 3-5 letter
words, imported by Word Search, Handwriting and Matching. Add words there rather
than starting a second list. Each entry carries three tags beyond the word and
its emoji, and puzzles filter on them:

- `rime` - a phonetic rime key. Two words rhyme **iff** their rime strings are
  equal. It is deliberately not a spelling suffix: `CAT`/`HAT` are `"at"` while
  `GOAT`/`BOAT` are `"oat"`, and `BEAR`/`PEAR` (`"air"`) are kept apart from
  `STAR`/`CAR` (`"ar"`). Grouping by trailing letters instead produces
  confidently wrong rhymes.
- `decodable` - the child can sound it out from regular letter-sound
  correspondences. False for `EIGHT`, `KEY`, `BEAR`.
- `pictureClue` (optional, defaults true) - the emoji alone identifies the word.
  False for the colour words, whose coloured squares are indistinguishable once
  printed in mono, and the number words, whose numeral keycaps can be read
  without decoding the word at all.

Matching is the one exception to the "unknown means allowed" rule below: its
right-hand column is a picture, so a custom word with no curated emoji cannot be
drawn at all. `Matching/generator.ts` resolves the field against `WORD_LIST` and
reports back the words it could not match, so the config bar can name them
rather than dropping them silently. A word that *does* resolve then bypasses the
length, decodability and picture-clue filters, as on every other puzzle.

**`WordEntry` vs `PuzzleWord`:** `WordEntry` is a curated list entry and is
always fully tagged. `PuzzleWord` is what generators actually handle - a curated
entry *or* a word a parent typed into a custom-words field, whose rime and
decodability are genuinely unknowable. Filter with `w.decodable !== false`, never
`=== true`: treating unknown as disallowed silently drops exactly the words a
parent chose on purpose.

## Architecture Decisions

### Why Definition-Owns-Component?

- **Single source of truth**: All puzzle metadata in one place
- **Easy registration**: Just import and add to array
- **Type-safe**: TypeScript enforces required properties
- **Discoverable**: Can iterate over definitions programmatically
- **No switch statements**: Dynamic rendering via `definition.component`
- **Extensible**: Adding puzzles doesn't require core changes

### When to Abstract Further

The config system has already been through this cycle. `Sidebar.tsx` once held
Sudoku-specific config code; with enough configurable puzzles to see the pattern,
it was generalised - it now initialises a `Record<string, unknown>` from each
sidebar entry's config (keyed by entry, so a puzzle listed twice keeps two
configs) and renders `configComponent` generically. No
per-puzzle code remains in the sidebar, and adding a configurable puzzle needs no
core changes.

**Rule:** Duplication < Wrong Abstraction

## Common Tasks

### Add a puzzle without configuration
Follow "Adding a New Puzzle" section above. Minimal changes, no core modifications needed.

### Add a puzzle with configuration
Follow "Adding Configuration to a Puzzle" section. Config component is optional and self-contained.

### Change grid dimensions
Update constants in `src/types/puzzle.ts` (`GRID_COLS`, `GRID_ROWS`). All components reference these.

### Modify existing puzzle
Edit files in `src/components/puzzles/{PuzzleName}/`. Changes to generator/component don't affect other puzzles. We are pre-release so it's fine if changes to a puzzle's generator affect saved puzzles.

### Debug collision detection
One implementation: `collides` in `src/utils/placement.ts`, used for drops,
the drag highlight, resizes and tap-to-add.

### Update drag/drop format
Only sidebar drags use it now. Encoding lives in `Sidebar.handleDragStart`;
parsing is in `GridLayout.handleDragOver`. Moves and resizes are pointer
events. Config goes through `DragConfigContext`, not the
format string. See **Drag & Drop Protocol** above.
