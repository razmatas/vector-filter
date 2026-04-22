export type ShapeType = 
  | 'curtain' 
  | 'solid-circle' 
  | 'outline-circle' 
  | 'wavy-line' 
  | 'cross' 
  | 'diamond';

export interface Settings {
  density: number;      // 40–400, number of vertical columns
  threshold: number;    // 0.0–1.0, brightness remap / contrast
  shape: ShapeType;     // Selected vector shape style
  color1: string;       // background color (hex)
  color2: string;       // foreground color (hex)
}

export const DEFAULT_SETTINGS: Settings = {
  density: 120,
  threshold: 0.5,
  shape: 'curtain',
  color1: '#000000',
  color2: '#FFFFFF',
};

// 2D brightness grid: rows × columns, values 0 (black) to 1 (white)
export type BrightnessGrid = number[][];
