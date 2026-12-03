---
title: Mining Attribute Subspaces for Efficient Fine-tuning of 3D Foundation Models
abstract: >-
  With the emergence of 3D foundation models, there is growing interest in fine-tuning them for downstream tasks, where
  LoRA is the dominant paradigm. We show that LoRA subspaces associated with geometry, texture, camera and lighting
  variation are approximately orthogonal, and can be composed into a compact basis for efficient inference.
authors:
  - Yu Jiang<sup>1</sup>
  - Hanwen Jiang<sup>2</sup>
  - Ahmed Abdelkader<sup>3</sup>
  - Wen-Sheng Chu<sup>4</sup>
affiliations:
  - <sup>1</sup>The University of Texas at Austin
  - <sup>2</sup>Shanghai Jiao Tong University
  - <sup>3</sup>Adobe Research
  - <sup>4</sup>Google Research
venue: Preprint
year: 2026
tags: []
keywords:
  - 3D
  - LoRA
  - fine-tuning
  - vision
date: "2026-11-02"
figure: /assets/gallery/g2.webp
figureCaption: >-
  Figure 1. Our approach pre-computes LoRA subspaces associated with each type of 3D dataset variation in geometry,
  texture, camera, and lighting. These subspaces are integrated into a reduced LoRA basis for efficient fine-tuning.
extra: []
draft: false
---

As 3D datasets exhibit distinct variations in texture, geometry, camera motion, and lighting, there are interesting fundamental questions: Are there LoRA subspaces associated with each type of variation? Are these subspaces disentangled? How do we compute them effectively?

This paper provides answers to all three questions. We introduce a robust approach that generates synthetic datasets with controlled variations, fine-tunes a LoRA adapter on each dataset, and extracts a subspace associated with each type of variation.

### Method

Our analysis shows that these subspaces are approximately orthogonal, which allows us to compose them into a compact basis. At inference time, a single reduced adapter can be selected or interpolated according to the attributes present in the target data.

We evaluate our method across multi-view reconstruction and attribute-controlled generation. The reduced basis matches or exceeds full fine-tuning on each individual variation while using a fraction of the trainable parameters.

### Results

Finally, we discuss limitations: the approach assumes that variation types are known and can be synthesized independently. Joint, higher-order variations remain an open direction for future work.