---
title: "A Sampler of Rich Pages"
description: "Every manuscript frame in one place: code, maths, diagrams, charts, gallery, 3D and attachments."
date: 2026-12-01
category: Design
tags: [rich-content, mermaid, echarts, 3d, math]
---

![A quiet reading room](/assets/gallery/g8.webp "A quiet reading room, kept as the cover for this sampler.")

This page exists to prove that the paper can hold more than paragraphs. Each section below exercises one of the
manuscript frames defined by the content contract; if a frame fails, only that block should fall back.

## Code and mathematics

Inline mathematics such as $E = mc^2$ stays in the flow of a sentence. A block formula gets its own centered line:

$$
\int_{0}^{1} x^{2}\,\mathrm{d}x = \frac{1}{3}, \qquad
\sum_{n=1}^{\infty} \frac{1}{n^{2}} = \frac{\pi^{2}}{6}.
$$

```css
.frame {
  border: 2px solid #d45c48;
  background: #fffdf8;
  box-shadow: none;
}
```

## A diagram

```mermaid
flowchart LR
  A[Write Markdown] --> B[git push]
  B --> C[GitHub Actions]
  C --> D[GitHub Pages]
```

## A chart

```echarts height=320 title="Monthly visits" source="local analytics"
{
  "xAxis": { "type": "category", "data": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"] },
  "yAxis": { "type": "value" },
  "series": [{ "type": "line", "smooth": true, "areaStyle": {}, "data": [120, 200, 150, 260, 210, 320] }]
}
```

## A gallery

```gallery cols=2
/assets/gallery/g2.webp | A warm room with a low table
/assets/gallery/g4.webp | A corridor seen through a doorway
/assets/gallery/g6.webp | Evening light across a tatami floor
/assets/gallery/g10.webp | A quiet corner beside the window
```

## A model

```model src=/assets/model/sample-cube.glb poster=/assets/gallery/g6.webp alt="A coral cube" height=380 auto-rotate=true
```

## More model formats

The same fence reads glTF/GLB, OBJ (+MTL), FBX, STL, PLY, Collada and 3MF. Format is inferred from the file
extension; `format=` overrides it when a URL has no extension.

```model src=/assets/model/sample-cube.obj mtl=/assets/model/sample-cube.mtl alt="OBJ cube with two materials" height=340 auto-rotate=true
```

```model src=/assets/model/sample-octa.ply alt="PLY octahedron" height=300 auto-rotate=true
```

```model src=/assets/model/sample-cube.stl alt="STL cube" height=300 auto-rotate=true
```

## Textures and custom shaders

`texture=` accepts PNG, JPEG, WebP, AVIF and Basis KTX2; `env=` accepts `.hdr` and `.exr` for image-based
lighting. Add `vert=` / `frag=` to replace the material with your own GLSL — `uTime`, `uResolution`, `uMap`,
`uHasMap` and `uColor` are provided.

```model src=/assets/model/sample-cube.obj texture=/assets/gallery/g4.webp alt="OBJ cube with a WebP texture" height=340 auto-rotate=true
```

```model src=/assets/model/sample-cube.obj vert=/assets/shaders/paper-waves.vert frag=/assets/shaders/paper-waves.frag texture=/assets/gallery/g6.webp alt="OBJ cube running a custom shader" height=360 auto-rotate=true
```

A shader can read more than one texture. Every line after the fence header is an extra slot, in order — they become
`uMap2`, `uMap3`, … and `name=` exposes a readable alias. Per-slot options: `srgb=false` (keep data textures linear),
`wrap=repeat|mirror|clamp`, `flipY=false`.

```model src=/assets/model/sample-cube.obj vert=/assets/shaders/paper-waves.vert frag=/assets/shaders/paper-weave.frag alt="Two textures woven by one shader" height=360 auto-rotate=true
/assets/gallery/g4.webp
/assets/gallery/g2.webp | name=mask srgb=false wrap=repeat
```

## A recording

`audio` lists one source per line, optionally with an explicit MIME type after a pipe. The browser plays the first
format it supports; everything else stays as a download link.

```audio title="Paper chord" caption="Three sine tones, faded in and out — a tiny sample generated at build time."
/assets/media/paper-chord.mp3
/assets/media/paper-chord.ogg | audio/ogg
```

## A clip

```video title="Quiet motion" poster=/assets/media/quiet-motion-poster.webp height=380 caption="A six-second paper-toned gradient loop, encoded twice so both H.264 and VP9 are covered."
/assets/media/quiet-motion.mp4 | video/mp4
/assets/media/quiet-motion.webm | video/webm
```

## An attachment

```file src=/assets/files/reading-list.pdf name="Reading list (PDF)"
```

A file fence becomes a download card with the size injected at build time. The same link works without
JavaScript, which is the point: rich content should degrade into something readable, never into a blank box.
