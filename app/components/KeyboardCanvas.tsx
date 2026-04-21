'use client';

import React, { useRef, useEffect, useCallback } from 'react';
import { BrightnessGrid, Settings } from '../lib/types';
import { renderToCanvas } from '../lib/render-canvas';

interface KeyboardCanvasProps {
  grid: BrightnessGrid | null;
  settings: Settings;
  sourceWidth: number;
  sourceHeight: number;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onDrop?: (img: HTMLImageElement) => void;
}

export default function KeyboardCanvas({
  grid,
  settings,
  sourceWidth,
  sourceHeight,
  canvasRef,
  onDrop,
}: KeyboardCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const [isDragging, setIsDragging] = React.useState(false);

  // Compute canvas dimensions to fit container while maintaining aspect ratio
  const getCanvasDimensions = useCallback(() => {
    if (!containerRef.current || !sourceWidth || !sourceHeight) {
      return { width: 800, height: 600 };
    }

    const containerRect = containerRef.current.getBoundingClientRect();
    const containerW = containerRect.width;
    const containerH = containerRect.height;

    const aspectRatio = sourceWidth / sourceHeight;
    let width = containerW;
    let height = containerW / aspectRatio;

    if (height > containerH) {
      height = containerH;
      width = containerH * aspectRatio;
    }

    return {
      width: Math.floor(width),
      height: Math.floor(height),
    };
  }, [sourceWidth, sourceHeight]);

  // Render on settings or grid change
  useEffect(() => {
    if (!grid || !canvasRef.current) return;

    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const { width, height } = getCanvasDimensions();

      // Set actual pixel dimensions (2x for retina)
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.scale(dpr, dpr);
      renderToCanvas(ctx, grid, settings, width, height);
    });

    return () => cancelAnimationFrame(rafRef.current);
  }, [grid, settings, canvasRef, getCanvasDimensions]);

  // Handle drag-drop on canvas area
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (!onDrop) return;
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => onDrop(img);
          img.src = ev.target?.result as string;
        };
        reader.readAsDataURL(file);
      }
    },
    [onDrop]
  );

  return (
    <div
      ref={containerRef}
      className={`canvas-container ${isDragging ? 'canvas-container--dragging' : ''}`}
      onDrop={handleDrop}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        setIsDragging(false);
      }}
    >
      {grid ? (
        <canvas ref={canvasRef} className="canvas-preview" />
      ) : (
        <div className="canvas-empty">
          <p>Upload an image to get started</p>
        </div>
      )}
    </div>
  );
}
