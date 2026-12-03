---
# ---- required ----
title: "Your article title"
date: 2026-01-01
# ---- optional ----
description: "One sentence used for <meta>, RSS and card previews."
summary: "Optional longer summary; falls back to description."
updated: 2026-01-05
category: Notes
tags: [notes, markdown]
draft: true
---

![Describe the thumbnail](/assets/gallery/g2.webp)

<!-- Keep the image above as the very first line: it becomes the 16:9 slot thumbnail
     and is hidden again on the reading page, so never repeat it below. -->

Opening paragraph. Replace this template, then set `draft: false` when it is ready.

## A section

Body text with `inline code`, **bold**, _italic_ and a [link](https://example.com).

### A subsection

> A quote block. Headings `##` and `###` become the table of contents on the left.

## Code and maths

```ts
const greeting = 'Ciallo';
console.log(greeting);
```

Inline maths stays in the sentence: $a^2 + b^2 = c^2$. A block formula gets its own line:

$$
\int_{0}^{1} x^{2}\,\mathrm{d}x = \frac{1}{3}
$$

## A gallery

```gallery cols=2
/assets/gallery/g2.webp | First frame caption
/assets/gallery/g4.webp | Second frame caption
```

## A diagram and a chart

```mermaid
flowchart LR
  A[Write Markdown] --> B[git push] --> C[Build] --> D[Publish]
```

```echarts height=320 title="Monthly visits" source="local analytics"
{
  "xAxis": { "type": "category", "data": ["Jan", "Feb", "Mar"] },
  "yAxis": { "type": "value" },
  "series": [{ "type": "line", "smooth": true, "areaStyle": {}, "data": [120, 200, 260] }]
}
```

## A 3D model

```model src=/assets/model/sample-cube.glb poster=/assets/gallery/g6.webp alt="A coral cube" height=380 auto-rotate=true
```

A model with a texture, and one with a custom shader that reads two textures:

```model src=/assets/model/sample-cube.obj texture=/assets/gallery/g4.webp alt="Textured cube" height=320
```

```model src=/assets/model/sample-cube.obj vert=/assets/shaders/paper-waves.vert frag=/assets/shaders/paper-weave.frag alt="Two textures, one shader" height=360
/assets/gallery/g4.webp
/assets/gallery/g2.webp | name=mask srgb=false wrap=repeat
```

## A recording and a clip

```audio title="Paper chord" caption="Three sine tones, faded in and out."
/assets/media/paper-chord.mp3
/assets/media/paper-chord.ogg | audio/ogg
```

```video title="Quiet motion" poster=/assets/media/quiet-motion-poster.webp height=360 caption="Six seconds of paper-toned gradient."
/assets/media/quiet-motion.mp4 | video/mp4
/assets/media/quiet-motion.webm | video/webm
```

## An attachment

```file src=/assets/files/reading-list.pdf name="Reading list (PDF)"
```
