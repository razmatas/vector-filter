import { BrightnessGrid, Settings } from './types';
import { remapBrightness } from './pipeline';

/**
 * Generate an SVG string with the curtain/piano-key effect.
 * Uses the same centered-width algorithm as the canvas renderer.
 * Each cell is its own <rect> for editability in Figma/Illustrator.
 */
export function renderToSVG(
  grid: BrightnessGrid,
  settings: Settings,
  width: number,
  height: number
): string {
  const { density, threshold, color1, color2 } = settings;
  const rows = grid.length;
  const cols = Math.min(density, grid[0]?.length ?? density);

  const cellW = width / cols;
  const cellH = height / rows;

  const bgColor = color1;
  const fgColor = color2;

  const rects: string[] = [];

  // Background
  rects.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="${bgColor}" />`);

  for (let row = 0; row < rows; row++) {
    const y = row * cellH;

    for (let col = 0; col < cols; col++) {
      const rawBrightness = grid[row]?.[col] ?? 0;
      const brightness = remapBrightness(rawBrightness, threshold);

      const barWidth = brightness * cellW;
      if (barWidth < 0.5) continue;

      const x = col * cellW + (cellW - barWidth) / 2;

      rects.push(
        `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${barWidth.toFixed(2)}" height="${cellH.toFixed(2)}" fill="${fgColor}" />`
      );
    }
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    ...rects,
    '</svg>',
  ].join('\n');
}
