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
    const cy = y + cellH / 2;

    for (let col = 0; col < cols; col++) {
      const rawBrightness = grid[row]?.[col] ?? 0;
      const brightness = remapBrightness(rawBrightness, threshold);

      if (brightness < 0.05) continue;

      const x = col * cellW;
      const cx = x + cellW / 2;
      const maxDim = Math.min(cellW, cellH);

      switch (settings.shape) {
        case 'curtain': {
          const barWidth = brightness * cellW;
          const startX = cx - barWidth / 2;
          rects.push(
            `<rect x="${startX.toFixed(2)}" y="${y.toFixed(2)}" width="${barWidth.toFixed(2)}" height="${(cellH + 0.5).toFixed(2)}" fill="${fgColor}" />`
          );
          break;
        }

        case 'solid-circle': {
          const radius = (brightness * maxDim) / 2;
          rects.push(
            `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${radius.toFixed(2)}" fill="${fgColor}" />`
          );
          break;
        }

        case 'outline-circle': {
          const radius = (brightness * maxDim) / 2;
          rects.push(
            `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${radius.toFixed(2)}" fill="none" stroke="${fgColor}" stroke-width="1.5" />`
          );
          break;
        }

        case 'wavy-line': {
          const amplitude = (brightness * cellH) / 2;
          const cp1x = x + cellW * 0.25;
          const cp1y = cy - amplitude * 2;
          const cp2x = x + cellW * 0.75;
          const cp2y = cy + amplitude * 2;
          const endX = x + cellW;
          rects.push(
            `<path d="M ${x.toFixed(2)} ${cy.toFixed(2)} C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${endX.toFixed(2)} ${cy.toFixed(2)}" fill="none" stroke="${fgColor}" stroke-width="1.5" />`
          );
          break;
        }

        case 'cross': {
          const size = brightness * maxDim;
          const thickness = Math.max(1, size * 0.2);
          const hX = cx - size / 2;
          const hY = cy - thickness / 2;
          const vX = cx - thickness / 2;
          const vY = cy - size / 2;
          rects.push(
            `<path d="M ${hX.toFixed(2)} ${hY.toFixed(2)} h ${size.toFixed(2)} v ${thickness.toFixed(2)} h -${size.toFixed(2)} Z M ${vX.toFixed(2)} ${vY.toFixed(2)} h ${thickness.toFixed(2)} v ${size.toFixed(2)} h -${thickness.toFixed(2)} Z" fill="${fgColor}" />`
          );
          break;
        }

        case 'diamond': {
          const size = (brightness * maxDim) / 2;
          const topX = cx, topY = cy - size;
          const rightX = cx + size, rightY = cy;
          const botX = cx, botY = cy + size;
          const leftX = cx - size, leftY = cy;
          rects.push(
            `<polygon points="${topX.toFixed(2)},${topY.toFixed(2)} ${rightX.toFixed(2)},${rightY.toFixed(2)} ${botX.toFixed(2)},${botY.toFixed(2)} ${leftX.toFixed(2)},${leftY.toFixed(2)}" fill="${fgColor}" />`
          );
          break;
        }
      }
    }
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    ...rects,
    '</svg>',
  ].join('\n');
}
