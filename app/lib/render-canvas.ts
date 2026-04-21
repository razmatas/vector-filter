import { BrightnessGrid, Settings } from './types';
import { remapBrightness } from './pipeline';

/**
 * Render the curtain / piano-key effect to a canvas context.
 *
 * KEY INSIGHT: Each cell draws a centered white (or black) rectangle whose
 * WIDTH is proportional to the cell's brightness. This creates the characteristic
 * stepped/tapered curtain effect — bright areas have wide bars, dark areas have
 * narrow slivers, and the gradual transition creates a cascading silhouette.
 *
 * The "curtain" name comes from this look: each column resembles a vertical
 * curtain fold where the width varies at each row, producing a stepped shape
 * that's slightly more skewed or narrow at each step.
 */
export function renderToCanvas(
  ctx: CanvasRenderingContext2D,
  grid: BrightnessGrid,
  settings: Settings,
  canvasWidth: number,
  canvasHeight: number
): void {
  const { density, threshold, color1, color2 } = settings;
  const rows = grid.length;
  const cols = Math.min(density, grid[0]?.length ?? density);

  const cellW = canvasWidth / cols;
  const cellH = canvasHeight / rows;

  // Background color
  const bgColor = color1;
  const fgColor = color2;

  // Fill entire canvas with background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Draw each cell as a centered rectangle whose width scales with brightness
  ctx.fillStyle = fgColor;

  for (let row = 0; row < rows; row++) {
    const y = row * cellH;

    for (let col = 0; col < cols; col++) {
      const rawBrightness = grid[row]?.[col] ?? 0;
      const brightness = remapBrightness(rawBrightness, threshold);

      // Width of the foreground rectangle scales with brightness
      const barWidth = brightness * cellW;

      if (barWidth < 0.5) continue; // Skip nearly invisible bars

      // Center the bar within the cell
      const x = col * cellW + (cellW - barWidth) / 2;

      ctx.fillRect(x, y, barWidth, cellH + 0.5); // +0.5 to avoid hairline gaps between rows
    }
  }
}
