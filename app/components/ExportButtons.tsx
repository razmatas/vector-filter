'use client';

import React from 'react';
import { BrightnessGrid, Settings } from '../lib/types';
import { renderToCanvas } from '../lib/render-canvas';
import { renderToSVG } from '../lib/render-svg';

interface ExportButtonsProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  grid: BrightnessGrid | null;
  settings: Settings;
  sourceWidth: number;
  sourceHeight: number;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ExportButtons({
  canvasRef,
  grid,
  settings,
  sourceWidth,
  sourceHeight,
}: ExportButtonsProps) {
  const disabled = !grid;

  const handleExportPNG = () => {
    if (!grid) return;

    // Create a full-resolution export canvas at source image dimensions
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = sourceWidth;
    exportCanvas.height = sourceHeight;

    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    renderToCanvas(ctx, grid, settings, sourceWidth, sourceHeight);

    exportCanvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'piano-key-filter.png');
    }, 'image/png');
  };

  const handleExportSVG = () => {
    if (!grid) return;
    const svgString = renderToSVG(grid, settings, sourceWidth, sourceHeight);
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    downloadBlob(blob, 'piano-key-filter.svg');
  };

  return (
    <div className="export-buttons">
      <button
        onClick={handleExportPNG}
        disabled={disabled}
        className="export-btn"
        id="export-png-btn"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Export PNG
      </button>
      <button
        onClick={handleExportSVG}
        disabled={disabled}
        className="export-btn"
        id="export-svg-btn"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
          <path d="M3 7h4l2-4h6l2 4h4" />
        </svg>
        Export SVG
      </button>
    </div>
  );
}
