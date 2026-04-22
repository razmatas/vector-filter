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

  // Draw foreground elements
  ctx.fillStyle = fgColor;
  ctx.strokeStyle = fgColor;
  ctx.lineWidth = 1.5;

  for (let row = 0; row < rows; row++) {
    const y = row * cellH;
    const cy = y + cellH / 2;

    for (let col = 0; col < cols; col++) {
      const rawBrightness = grid[row]?.[col] ?? 0;
      const brightness = remapBrightness(rawBrightness, threshold);

      if (brightness < 0.05) continue; // Skip nearly invisible details

      const x = col * cellW;
      const cx = x + cellW / 2;
      const maxDim = Math.min(cellW, cellH);

      switch (settings.shape) {
        case 'curtain': {
          const barWidth = brightness * cellW;
          const startX = cx - barWidth / 2;
          ctx.fillRect(startX, y, barWidth, cellH + 0.5);
          break;
        }

        case 'solid-circle': {
          const radius = (brightness * maxDim) / 2;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();
          break;
        }

        case 'outline-circle': {
          const radius = (brightness * maxDim) / 2;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.stroke();
          break;
        }

        case 'wavy-line': {
          const amplitude = (brightness * cellH) / 2;
          ctx.beginPath();
          ctx.moveTo(x, cy);
          // S-curve approximating a wave cycle
          ctx.bezierCurveTo(
            x + cellW * 0.25, cy - amplitude * 2,
            x + cellW * 0.75, cy + amplitude * 2,
            x + cellW, cy
          );
          ctx.stroke();
          break;
        }

        case 'cross': {
          const size = brightness * maxDim;
          const thickness = Math.max(1, size * 0.2); // 20% of size
          // horizontal bar
          ctx.fillRect(cx - size / 2, cy - thickness / 2, size, thickness);
          // vertical bar
          ctx.fillRect(cx - thickness / 2, cy - size / 2, thickness, size);
          break;
        }

        case 'diamond': {
          const size = (brightness * maxDim) / 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy - size);
          ctx.lineTo(cx + size, cy);
          ctx.lineTo(cx, cy + size);
          ctx.lineTo(cx - size, cy);
          ctx.closePath();
          ctx.fill();
          break;
        }
      }
    }
  }
}
