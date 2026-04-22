'use client';

import React from 'react';
import { Settings } from '../lib/types';

interface ControlsProps {
  settings: Settings;
  onSettingsChange: (settings: Settings) => void;
  thumbnailSrc: string | null;
  onReset: () => void;
}

export default function Controls({
  settings,
  onSettingsChange,
  thumbnailSrc,
  onReset,
}: ControlsProps) {
  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <div className="controls">
      {/* Source thumbnail */}
      {thumbnailSrc && (
        <div className="controls__section">
          <label className="controls__label">Source</label>
          <div className="controls__thumbnail-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumbnailSrc}
              alt="Source image"
              className="controls__thumbnail"
            />
            <button
              onClick={onReset}
              className="controls__reset-btn"
              title="Remove image"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Shape Option */}
      <div className="controls__section">
        <label className="controls__label">Shape</label>
        <select
          value={settings.shape}
          onChange={(e) => updateSetting('shape', e.target.value as any)}
          className="controls__select"
        >
          <option value="curtain">Curtain</option>
          <option value="solid-circle">Solid Circle</option>
          <option value="outline-circle">Outline Circle</option>
          <option value="wavy-line">Wavy Line</option>
          <option value="cross">Cross</option>
          <option value="diamond">Diamond</option>
        </select>
      </div>

      {/* Density */}
      <div className="controls__section">
        <div className="controls__label-row">
          <label className="controls__label">Density</label>
          <span className="controls__value">{settings.density}</span>
        </div>
        <input
          type="range"
          min={40}
          max={400}
          step={1}
          value={settings.density}
          onChange={(e) => updateSetting('density', Number(e.target.value))}
          className="controls__slider"
        />
      </div>

      {/* Threshold */}
      <div className="controls__section">
        <div className="controls__label-row">
          <label className="controls__label">Threshold</label>
          <span className="controls__value">{settings.threshold.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={settings.threshold}
          onChange={(e) => updateSetting('threshold', Number(e.target.value))}
          className="controls__slider"
        />
      </div>

      {/* Colors */}
      <div className="controls__section">
        <div className="controls__label-row">
          <label className="controls__label">Colors</label>
          <button
            onClick={() => {
              onSettingsChange({
                ...settings,
                color1: settings.color2,
                color2: settings.color1,
              });
            }}
            className="controls__swap-btn"
            title="Swap colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 3 21 8 16 13" />
              <line x1="21" y1="8" x2="9" y2="8" />
              <polyline points="8 21 3 16 8 11" />
              <line x1="3" y1="16" x2="15" y2="16" />
            </svg>
          </button>
        </div>
        <div className="controls__color-row">
          <div className="controls__color-input-wrap">
            <input
              type="color"
              value={settings.color1}
              onChange={(e) => updateSetting('color1', e.target.value)}
              className="controls__color-picker"
            />
            <input
              type="text"
              value={settings.color1.toUpperCase()}
              onChange={(e) => updateSetting('color1', e.target.value)}
              className="controls__color-hex"
              maxLength={7}
            />
          </div>
          <div className="controls__color-input-wrap">
            <input
              type="color"
              value={settings.color2}
              onChange={(e) => updateSetting('color2', e.target.value)}
              className="controls__color-picker"
            />
            <input
              type="text"
              value={settings.color2.toUpperCase()}
              onChange={(e) => updateSetting('color2', e.target.value)}
              className="controls__color-hex"
              maxLength={7}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
