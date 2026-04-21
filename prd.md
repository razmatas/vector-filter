# Piano Key Filter — Product Brief / PRD

## 1. Overview

A single-purpose creative web tool that transforms an uploaded image into a **piano-key style visualization**: a grid of vertical white and black rectangles (resembling piano keys viewed head-on) where the length/position of the black "keys" encodes the brightness of the source image. The result reads as both a pattern and as legible text/shapes, similar in spirit to ASCII art or dithering tools — but with this one specific aesthetic.

**Reference aesthetic:** vertical bands of alternating white/black rectangles where black keys of varying heights extrude from the top and bottom, forming shapes and typography through negative space.

## 2. Goals & Non-Goals

### Goals

- Personal creative tool for generating art pieces from arbitrary images.
- Produce high-quality, shareable outputs (PNG for raster, SVG for crisp scaling and print).
- Fast feedback loop — tweak a slider, see the result live.
- Single, focused effect done well. No feature creep into "yet another filter playground."

### Non-Goals (v1)

- Multiple filter types. This tool does one thing.
- User accounts, gallery, cloud storage.
- Animation, video input, batch processing.
- Mobile-first design (desktop-first is fine; responsive is a nice-to-have).

## 3. Target User

Just me — a designer/creator making one-off art pieces. Quality of output and tactility of controls matter more than onboarding or discoverability.

## 4. Core User Flow

1. Land on a single-page tool.
2. Drop or select an image (PNG/JPG/WebP).
3. Image previews on the left (or top); the piano-key render appears on the right (or below), updating live.
4. Adjust sliders: **density**, **threshold**, **invert**.
5. Export as **PNG** or **SVG**.

That's the whole app.

## 5. The Effect — How It Works

This is the core of the PRD. The effect can be decomposed into a deterministic pipeline:

### 5.1 Input processing

- Load the uploaded image onto an offscreen canvas.
- Convert to grayscale (luminance: `0.299*R + 0.587*G + 0.114*B`).
- Optionally apply contrast adjustment based on the **threshold** control.

### 5.2 Column sampling

- Divide the output width into `N` vertical columns, where `N` is controlled by the **density** slider (e.g. 40–400 columns).
- Each column alternates between two "key types" in a repeating piano pattern: **white key, black key, white key, black key, white key** (mimicking the C-D-E-F-G-A-B piano layout, or a simpler strict alternation for v1).
- For v1, start with **strict alternation** (white, black, white, black…). The C-major piano pattern is a v1.1 refinement.

### 5.3 Height encoding (the key visual move)

For each column, sample the average brightness of the corresponding vertical strip of the source image. Then:

- **White key column:** draw a white rectangle. From the top, extrude a black rectangle downward whose length is proportional to `1 - brightness` (darker = longer black extrusion from top). Mirror-extrude from the bottom as well, so both ends get black caps that meet in the middle for very dark pixels.
- **Black key column:** draw a full black rectangle as the base. From the middle, extrude a white "gap" outward whose length is proportional to `brightness` (brighter = longer white gap in the middle).

The net effect: dark regions of the source become solid black zones; bright regions become solid white; mid-tones produce the characteristic striped keyboard pattern.

### 5.4 Threshold & contrast

- The **threshold** slider remaps the brightness curve (e.g. a simple gamma or a hard threshold). At low threshold, only the very darkest pixels produce black extrusions; at high threshold, most of the image does. This is what gives the output its "readable text" quality vs. "soft gradient" quality.

### 5.5 Invert

- Swap black and white in the output. Straightforward.

### 5.6 Rendering output

- **Canvas** for the live preview (fast, handles high density well).
- **SVG** generated on export by emitting `<rect>` elements for each key and extrusion — this gives infinite resolution for print.

## 6. Controls (v1)

| Control    | Type                   | Range          | Default | Purpose                                 |
| ---------- | ---------------------- | -------------- | ------- | --------------------------------------- |
| Upload     | File input / drag-drop | PNG, JPG, WebP | —       | Source image                            |
| Density    | Slider                 | 40–400 columns | 120     | How many vertical keys across the width |
| Threshold  | Slider                 | 0.0–1.0        | 0.5     | Brightness remap / contrast midpoint    |
| Invert     | Toggle                 | on/off         | off     | Swap black and white                    |
| Export PNG | Button                 | —              | —       | Download current render as PNG          |
| Export SVG | Button                 | —              | —       | Download current render as SVG          |

### Deferred to v1.1 (don't build yet, but keep the door open)

- Output aspect ratio / dimensions control
- C-major piano pattern option (W-B-W-B-W-W-B-W-B-W-B-W repeating) vs strict alternation
- Key-width variation (black keys narrower than white, like a real keyboard)
- Color customization (not just black/white)

## 7. Technical Design

### Stack

- **Next.js (App Router)** + **React** + **TypeScript**
- **HTML Canvas** for live preview rendering
- **Tailwind CSS** for UI
- No backend needed — fully client-side. Deploy to Vercel.

### Component sketch

```
app/
  page.tsx                    // main single-page layout
  components/
    ImageDropzone.tsx         // upload + drag-drop
    KeyboardCanvas.tsx        // the live canvas render
    Controls.tsx              // sliders + toggles
    ExportButtons.tsx         // PNG + SVG export
  lib/
    pipeline.ts               // grayscale, sampling, brightness remap
    render-canvas.ts          // draws to <canvas>
    render-svg.ts             // emits <svg> string for export
    types.ts                  // Settings, ColumnData, etc.
```

### Rendering approach

- On image load, compute a **column-brightness array** once: `number[]` of length N, values 0–1.
- On any control change, re-compute only what's needed:
  - Density change → re-sample columns.
  - Threshold / invert → re-render from existing array (cheap).
- Use `requestAnimationFrame` to coalesce slider drags into frame-synced renders.

### Export

- **PNG:** `canvas.toBlob()` → download link.
- **SVG:** regenerate the scene as SVG `<rect>` elements using the same pipeline, serialize, trigger download.

## 8. Visual / UX Notes

- Minimal, dark UI. Controls on one side, big preview on the other.
- The preview should be the hero — give it most of the viewport.
- Sliders should feel responsive (no perceptible lag on a mid-range laptop up to density = 400).
- Drag-and-drop onto the preview area should work as a primary upload path.
- Show the source image as a small thumbnail near the controls so the user remembers what they uploaded.

## 9. Success Criteria

- I can upload one of my photos and get a result that looks like the reference images within 30 seconds of landing on the page.
- Sliders produce visibly distinct outputs across their range.
- SVG export opens cleanly in Figma / Illustrator with individual `<rect>` elements.
- PNG export at "true pixel" density (no browser-side upscaling) is suitable for printing at A3 or larger.

## 10. Open Questions

- Should density be capped higher (e.g. 800) for very high-detail source images, or does 400 cover it?
- Should the aspect ratio of the output match the source image, or be user-configurable (e.g. force a wide banner format like the reference images)? Reference images look wider than typical photos — might be worth offering a "crop to aspect ratio" step before rendering.
- For SVG export, should we merge adjacent same-color rectangles into paths for smaller file size, or keep every key as its own `<rect>` for editability?

## 11. Milestones

1. **M1 — Skeleton:** Next.js app, image upload, grayscale preview on canvas.
2. **M2 — Core effect:** strict-alternation piano-key rendering driven by brightness.
3. **M3 — Controls:** density, threshold, invert sliders wired up.
4. **M4 — Export:** PNG + SVG download.
5. **M5 — Polish:** UI, drag-drop, performance tuning at high density.

Ship M1–M4 before touching anything in the v1.1 list.
