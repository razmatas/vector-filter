import { BrightnessGrid } from './types';

/**
 * Convert image data to a grayscale luminance array.
 * Uses standard luminance formula: 0.299*R + 0.587*G + 0.114*B
 */
export function imageToGrayscale(imageData: ImageData): Float32Array {
  const { data, width, height } = imageData;
  const gray = new Float32Array(width * height);

  for (let i = 0; i < width * height; i++) {
    const offset = i * 4;
    const r = data[offset];
    const g = data[offset + 1];
    const b = data[offset + 2];
    gray[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }

  return gray;
}

/**
 * Sample the grayscale image into a 2D brightness grid.
 * Each cell represents the average brightness of a rectangular region.
 */
export function sampleGrid(
  grayscale: Float32Array,
  imgWidth: number,
  imgHeight: number,
  densityCols: number
): BrightnessGrid {
  // Compute row count to maintain roughly square cells
  const colWidth = imgWidth / densityCols;
  const densityRows = Math.max(1, Math.round(imgHeight / colWidth));

  const grid: BrightnessGrid = [];

  for (let row = 0; row < densityRows; row++) {
    const rowData: number[] = [];
    const y0 = Math.floor((row / densityRows) * imgHeight);
    const y1 = Math.floor(((row + 1) / densityRows) * imgHeight);

    for (let col = 0; col < densityCols; col++) {
      const x0 = Math.floor((col / densityCols) * imgWidth);
      const x1 = Math.floor(((col + 1) / densityCols) * imgWidth);

      // Average brightness in this cell
      let sum = 0;
      let count = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          sum += grayscale[y * imgWidth + x];
          count++;
        }
      }

      rowData.push(count > 0 ? sum / count : 0);
    }

    grid.push(rowData);
  }

  return grid;
}

/**
 * Remap brightness using threshold as a contrast/gamma control.
 * threshold < 0.5 → more white (only darkest areas produce black)
 * threshold > 0.5 → more black (most of the image produces black)
 */
export function remapBrightness(value: number, threshold: number): number {
  // Use a power curve centered around the threshold
  // Convert threshold to a gamma value: low threshold = high gamma (brighter), high threshold = low gamma (darker)
  const gamma = Math.pow(10, -(threshold - 0.5) * 4);
  return Math.pow(value, gamma);
}
