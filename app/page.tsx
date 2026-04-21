'use client';

import React, { useCallback, useRef, useState } from 'react';
import ImageDropzone from './components/ImageDropzone';
import KeyboardCanvas from './components/KeyboardCanvas';
import Controls from './components/Controls';
import ExportButtons from './components/ExportButtons';
import { DEFAULT_SETTINGS, Settings, BrightnessGrid } from './lib/types';
import { imageToGrayscale, sampleGrid } from './lib/pipeline';

export default function Home() {
  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [thumbnailSrc, setThumbnailSrc] = useState<string | null>(null);
  const [grid, setGrid] = useState<BrightnessGrid | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [sourceWidth, setSourceWidth] = useState(0);
  const [sourceHeight, setSourceHeight] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const processImage = useCallback((img: HTMLImageElement, currentSettings: Settings) => {
    // Draw image to offscreen canvas to extract pixel data
    const offscreen = document.createElement('canvas');
    offscreen.width = img.naturalWidth;
    offscreen.height = img.naturalHeight;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, img.naturalWidth, img.naturalHeight);
    const grayscale = imageToGrayscale(imageData);
    const newGrid = sampleGrid(grayscale, img.naturalWidth, img.naturalHeight, currentSettings.density);
    setGrid(newGrid);
  }, []);

  const handleImageLoad = useCallback((img: HTMLImageElement) => {
    setSourceImage(img);
    setSourceWidth(img.naturalWidth);
    setSourceHeight(img.naturalHeight);
    setThumbnailSrc(img.src);
    processImage(img, settings);
  }, [processImage, settings]);

  const handleSettingsChange = useCallback((newSettings: Settings) => {
    setSettings(newSettings);
    if (sourceImage) {
      // If density changed, we need to re-sample the grid
      if (newSettings.density !== settings.density) {
        processImage(sourceImage, newSettings);
      }
      // threshold and invert are handled in render-canvas directly
    }
  }, [sourceImage, settings, processImage]);

  const handleReset = useCallback(() => {
    setSourceImage(null);
    setThumbnailSrc(null);
    setGrid(null);
    setSourceWidth(0);
    setSourceHeight(0);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return (
    <main className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar__header">
          <h1 className="sidebar__title">Piano Key Filter</h1>
          <p className="sidebar__subtitle">Image → Piano key visualization</p>
        </div>

        {!sourceImage ? (
          <div className="sidebar__upload">
            <ImageDropzone onImageLoad={handleImageLoad} hasImage={!!sourceImage} />
          </div>
        ) : (
          <>
            <Controls
              settings={settings}
              onSettingsChange={handleSettingsChange}
              thumbnailSrc={thumbnailSrc}
              onReset={handleReset}
            />
            <ExportButtons
              canvasRef={canvasRef}
              grid={grid}
              settings={settings}
              sourceWidth={sourceWidth}
              sourceHeight={sourceHeight}
            />
          </>
        )}

        <div className="sidebar__footer">
          <p>v1.0 — personal tool</p>
        </div>
      </aside>

      {/* Preview area */}
      <section className="preview">
        {!sourceImage ? (
          <div className="preview__empty">
            <ImageDropzone onImageLoad={handleImageLoad} hasImage={false} />
          </div>
        ) : (
          <KeyboardCanvas
            grid={grid}
            settings={settings}
            sourceWidth={sourceWidth}
            sourceHeight={sourceHeight}
            canvasRef={canvasRef}
            onDrop={handleImageLoad}
          />
        )}
      </section>
    </main>
  );
}
