'use client';

import React, { useCallback } from 'react';

interface ImageDropzoneProps {
  onImageLoad: (img: HTMLImageElement) => void;
  hasImage: boolean;
}

export default function ImageDropzone({ onImageLoad, hasImage }: ImageDropzoneProps) {
  const [isDragging, setIsDragging] = React.useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => onImageLoad(img);
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    },
    [onImageLoad]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  if (hasImage) return null;

  return (
    <div
      className={`dropzone ${isDragging ? 'dropzone--active' : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <div className="dropzone__content">
        <div className="dropzone__icon">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>
        <p className="dropzone__title">Drop an image here</p>
        <p className="dropzone__subtitle">or click to browse</p>
        <p className="dropzone__formats">PNG, JPG, WebP</p>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleInputChange}
          className="dropzone__input"
        />
      </div>
    </div>
  );
}
