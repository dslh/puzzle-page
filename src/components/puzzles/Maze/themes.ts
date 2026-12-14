export interface MazeTheme {
  start: string;
  end: string;
  startColor: string;
  endColor: string;
}

export const MAZE_THEMES: MazeTheme[] = [
  { start: '🐭', end: '🧀', startColor: '#90EE90', endColor: '#FFB6C1' },
  { start: '🐕', end: '🦴', startColor: '#DEB887', endColor: '#F5F5DC' },
  { start: '🐝', end: '🌸', startColor: '#FFD700', endColor: '#FFB6C1' },
  { start: '🐱', end: '🐭', startColor: '#FFA07A', endColor: '#D3D3D3' },
  { start: '🚀', end: '🌙', startColor: '#87CEEB', endColor: '#F0E68C' },
  { start: '👶', end: '👩', startColor: '#FFE4E1', endColor: '#FFB6C1' },
  { start: '🐰', end: '🥕', startColor: '#F5F5DC', endColor: '#FFA500' },
  { start: '🐻', end: '🍯', startColor: '#DEB887', endColor: '#FFD700' },
  { start: '🐿️', end: '🌰', startColor: '#CD853F', endColor: '#8B4513' },
  { start: '🐞', end: '🍃', startColor: '#FF6347', endColor: '#90EE90' },
  { start: '🦋', end: '🌺', startColor: '#DA70D6', endColor: '#FF69B4' },
  { start: '🐨', end: '🌿', startColor: '#C0C0C0', endColor: '#90EE90' },
  { start: '🦊', end: '🏠', startColor: '#FF8C00', endColor: '#D2691E' },
  { start: '🐧', end: '🐟', startColor: '#B0E0E6', endColor: '#87CEEB' },
  { start: '🐌', end: '🥬', startColor: '#F4A460', endColor: '#90EE90' },
  { start: '🦔', end: '🍎', startColor: '#DEB887', endColor: '#FF6347' },
  { start: '🧚', end: '⭐', startColor: '#FFB6C1', endColor: '#FFD700' },
  { start: '🐉', end: '💎', startColor: '#90EE90', endColor: '#87CEEB' },
  { start: '🤖', end: '🔋', startColor: '#C0C0C0', endColor: '#90EE90' },
  { start: '👻', end: '🏚️', startColor: '#F0F0F0', endColor: '#8B4513' },
  { start: '🧙', end: '🔮', startColor: '#9370DB', endColor: '#DDA0DD' },
  { start: '🚗', end: '🏁', startColor: '#FF6347', endColor: '#000000' },
  { start: '⚽', end: '🥅', startColor: '#FFFFFF', endColor: '#90EE90' },
  { start: '🔑', end: '🔓', startColor: '#FFD700', endColor: '#C0C0C0' },
  { start: '🐜', end: '🧁', startColor: '#8B4513', endColor: '#FFB6C1' },
];

/**
 * Start and finish pairs for Christmas, which a random pair is drawn from
 * while the season switch is on. Kept apart so they never turn up in July.
 */
export const CHRISTMAS_THEMES: MazeTheme[] = [
  { start: '🎅', end: '🎁', startColor: '#FF6B6B', endColor: '#FFD700' },
  { start: '🦌', end: '🛷', startColor: '#DEB887', endColor: '#FF6B6B' },
  { start: '⛄', end: '🥕', startColor: '#B0E0E6', endColor: '#FFA500' },
  { start: '🧝', end: '🎄', startColor: '#90EE90', endColor: '#228B22' },
  { start: '🎅', end: '🍪', startColor: '#FF6B6B', endColor: '#DEB887' },
  { start: '🦌', end: '🥕', startColor: '#DEB887', endColor: '#FFA500' },
  { start: '🐫', end: '⭐', startColor: '#F4A460', endColor: '#FFD700' },
  { start: '🤶', end: '🧦', startColor: '#FFB6C1', endColor: '#FF6B6B' },
  { start: '🐧', end: '❄️', startColor: '#B0E0E6', endColor: '#F0F8FF' },
  { start: '👼', end: '🔔', startColor: '#FFF8DC', endColor: '#FFD700' },
];

/** How a maze's config names a theme. */
export const themeId = (theme: MazeTheme): string => theme.start + theme.end;
