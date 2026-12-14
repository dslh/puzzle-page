import { useMemo } from 'react';
import { generateOddOneOut, type OddOneOutMode } from './generator';
import type { PuzzleProps } from '../../../types/puzzle';
import { CELL_SIZE_MM } from '../../../types/puzzle';
import AnswerCircle from '../../AnswerCircle';
import styles from './OddOneOut.module.css';

export interface OddOneOutConfig {
  mode: OddOneOutMode;
  size: 3 | 5 | 7;
}

// Simple seeded random for jiggle offsets
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
}

export default function OddOneOut({ showAnswers = false, gridWidth, gridHeight, seed, config, season }: PuzzleProps<OddOneOutConfig>) {
  const mode = config?.mode ?? 'odd';
  const size = config?.size ?? 5;

  const puzzle = useMemo(() => {
    return generateOddOneOut(size, mode, seed, season);
  }, [size, mode, seed, season]);

  // Calculate cell size to fit within the allocated grid space
  // Use the smaller dimension to ensure it fits
  const availableWidth = gridWidth * CELL_SIZE_MM;
  const availableHeight = gridHeight * CELL_SIZE_MM;
  const availableSize = Math.min(availableWidth, availableHeight);

  // Leave some padding and calculate cell size in mm
  const padding = 2; // mm padding
  const cellSizeMm = (availableSize - padding * 2) / size;

  // Max jiggle as percentage of cell size - more jiggle for smaller grids
  const jiggleAmount = size === 3 ? 35 : size === 5 ? 25 : 18;

  // Generate jiggle offsets for each cell
  const jiggleOffsets = useMemo(() => {
    const offsets: { x: number; y: number }[] = [];
    for (let i = 0; i < size * size; i++) {
      const xJiggle = (seededRandom(seed + i * 2) - 0.5) * 2 * jiggleAmount;
      const yJiggle = (seededRandom(seed + i * 2 + 1) - 0.5) * 2 * jiggleAmount;
      offsets.push({ x: xJiggle, y: yJiggle });
    }
    return offsets;
  }, [seed, size, jiggleAmount]);

  return (
    <div className={styles.container}>
      <div
        className={styles.grid}
        style={{
          gridTemplateColumns: `repeat(${size}, ${cellSizeMm}mm)`,
          gridTemplateRows: `repeat(${size}, ${cellSizeMm}mm)`,
          // Pictures fill half a cell, leaving room for the jiggle
          fontSize: `${cellSizeMm * 0.5}mm`,
        }}
      >
        {puzzle.grid.map((row, rowIndex) =>
          row.map((emoji, colIndex) => {
            const cellIndex = rowIndex * size + colIndex;
            const jiggle = jiggleOffsets[cellIndex];
            return (
              <div key={`${rowIndex}-${colIndex}`} className={styles.cell}>
                <span
                  data-answer-circle={showAnswers && emoji === puzzle.answer || undefined}
                  style={{
                    transform: `translate(${jiggle.x}%, ${jiggle.y}%)`,
                    display: 'inline-block',
                  }}
                >
                  {emoji}
                  {showAnswers && emoji === puzzle.answer && <AnswerCircle seed={`${seed}:odd:${cellIndex}`} />}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
