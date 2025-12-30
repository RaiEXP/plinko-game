// Game Configuration
export const GAME_CONFIG = {
  // Canvas dimensions
  CANVAS_WIDTH: 600,
  CANVAS_HEIGHT: 700,
  
  // Peg configuration
  ROWS: 12,
  PEG_RADIUS: 5,
  PEG_SPACING: 40,
  FIRST_ROW_PEGS: 3,
  PEG_START_Y: 80,
  
  // Chip configuration
  CHIP_RADIUS: 10,
  DROP_ZONE_HEIGHT: 50,
  
  // Physics
  GRAVITY: 1,
  RESTITUTION: 0.5,
  FRICTION: 0.1,
  
  // Walls
  WALL_WIDTH: 20,
  
  // Slots
  SLOT_HEIGHT: 60,
  
  // Starting balance
  INITIAL_BALANCE: 1000,
  
  // Betting options
  BET_OPTIONS: [1, 5, 10, 25, 50],
  
  // History limit
  MAX_HISTORY: 50,
};

// Risk Levels
export type RiskLevel = 'low' | 'medium' | 'high';

export const RISK_MULTIPLIERS: Record<RiskLevel, number[]> = {
  low: [0.5, 0.8, 1, 1.2, 1.5, 2, 2.5, 2, 1.5, 1.2, 1, 0.8, 0.5],
  medium: [0.2, 0.4, 0.6, 1, 2, 4, 8, 4, 2, 1, 0.6, 0.4, 0.2],
  high: [0.1, 0.2, 0.3, 0.5, 1, 3, 10, 3, 1, 0.5, 0.3, 0.2, 0.1],
};

// Default to medium
export const MULTIPLIERS = RISK_MULTIPLIERS.medium;

// Ghibli-inspired color palette
export const GHIBLI_COLORS = {
  // Background
  cream: '#f5f0e6',
  mist: '#e8e0d5',
  softWhite: '#faf8f5',
  
  // Nature
  forest: '#7fb069',
  wood: '#c9a959',
  leaf: '#a8c686',
  meadow: '#c5e1a5',
  
  // Sky & Water
  sky: '#87ceeb',
  skyLight: '#b4e0f8',
  cloud: '#ffffff',
  
  // Warm tones
  sunset: '#ffb347',
  peach: '#ffb6c1',
  warmPink: '#ffa07a',
  
  // Accents
  red: '#e85d75',
  purple: '#d4a5d9',
  gold: '#ffd700',
  
  // Text
  text: '#3d3d3d',
  textLight: '#5d5d5d',
  
  // UI Elements
  panelBg: 'rgba(255, 255, 255, 0.85)',
  shadow: 'rgba(139, 119, 101, 0.2)',
};

// Slot colors based on multiplier value (Ghibli palette)
export const getSlotColor = (multiplier: number): string => {
  if (multiplier >= 10) return '#b8860b';
  if (multiplier >= 5) return '#c71585';
  if (multiplier >= 3) return '#d2691e';
  if (multiplier >= 2) return '#2e7d32';
  if (multiplier >= 1) return '#1565c0';
  return '#6b5b4f';
};

// Responsive canvas dimensions
export const RESPONSIVE_CONFIG = {
  mobile: { width: 320, height: 480, scale: 0.85 },
  tablet: { width: 480, height: 600, scale: 0.9 },
  desktop: { width: 600, height: 700, scale: 1 },
};

// Local storage keys
export const STORAGE_KEYS = {
  BALANCE: 'plinko_balance',
  HISTORY: 'plinko_history',
  LAST_PLAYED: 'plinko_last_played',
  RISK_LEVEL: 'plinko_risk_level',
};
