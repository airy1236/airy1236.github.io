---
title: 为三维基础模型高效微调挖掘属性子空间
abstract: 随着三维基础模型的出现，针对下游任务进行微调受到越来越多的关注，而 LoRA 是其中的主流范式。我们证明与几何、纹理、相机和光照变化相关的 LoRA 子空间近似正交，并可组合成一个紧凑基，用于高效推理。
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
figureCaption: 图 1。我们的方法为几何、纹理、相机和光照等每类三维数据变化预计算 LoRA 子空间，并将它们整合为一个精简的 LoRA 基，用于高效微调。
extra: []
draft: false
---

由于三维数据集在纹理、几何、相机运动和光照方面呈现明显差异，有几个有趣的基础问题：是否存在与每类变化相关的 LoRA 子空间？这些子空间是否解耦？如何有效地计算它们？

本文回答了这三个问题。我们提出一种稳健的方法：生成具有受控变化的合成数据集，在每个数据集上微调 LoRA 适配器，并提取与每类变化相关的子空间。

### Method

分析表明这些子空间近似正交，因此可以组合成一个紧凑的基。推理时，只需根据目标数据中出现的属性选择一个精简适配器或进行插值。

我们在多视图重建和属性可控生成上评估了该方法。精简基在每类单独变化上达到或超过完整微调的效果，而可训练参数只占一小部分。

### Results

最后我们讨论局限：该方法假设变化类型已知且可以独立合成。联合的、更高阶的变化仍是未来工作的开放方向。