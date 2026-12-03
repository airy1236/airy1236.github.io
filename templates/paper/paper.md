---
# ---- required ----
title: "Paper Title In Title Case"
date: 2026-01-01
abstract: "One-paragraph abstract. It is echoed under the Abstract heading and fed to the search index."
# ---- optional ----
updated: 2026-02-01
venue: "Preprint"
venueType: "Preprint"   # Conference / Journal / Workshop also render fine
year: 2026
doi: "10.0000/example"   # renders as "DOI ..." in the meta line
tags: [graphics, rendering]   # chips that link to the Papers search view
keywords: [rendering, sampling]   # used by search when `tags` is empty
figure: "/assets/gallery/g6.webp"
figureCaption: "Figure 1. Replace this with the caption the body refers to."
pdf: "/assets/files/reading-list.pdf"   # optional download card under the columns
extra:   # optional paragraphs after the two columns
  - "Acknowledgement or appendix paragraph."
draft: true

# Authors may be plain strings, or objects that carry affiliations.
# `affil: [1]` adds superscripts, `corresponding: true` adds the star.
authors:
  - name: "Ada Example"
    affil: [1]
    corresponding: true
  - name: "Grace Sample"
    affil: [2]
affiliations:
  - id: 1
    name: "Example University"
    dept: "School of Design"
    country: "UK"
  - id: 2
    name: "Sample Institute"
    country: "JP"
---

## Introduction

Papers render in two columns on a white sheet. Only Figure, maths, GFM tables and plain code blocks are allowed.
Galleries, Mermaid, ECharts, 3D models, audio, video and file cards are **not** rendered here — put those in an
article instead. A fence that is not allowed is dropped at build time with a `[paper] … fence ignored` warning.

## Method

A table is the only block-level extra beyond figures and maths:

| Step | What happens |
| --- | --- |
| 1 | Read the text |
| 2 | Measure the spacing |

```ts
// Code renders without the manuscript frame: no numbering, no copy button.
const sampling = (x: number) => x / 2;
```

## Results

Refer to Figure 1 the way academic writing usually does; the page never re-numbers your caption.
