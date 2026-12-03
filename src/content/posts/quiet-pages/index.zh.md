---
title: "安静页面野外指南"
description: "一些让页面安静而不空洞的小决定。"
date: 2026-11-18
category: Design
tags: [interface, minimalism, typography]
---

![安静的室内一景](/assets/gallery/g2.webp)

## 安静的框

有些界面生来是为了被看见，另一些则努力退到一旁，让文字能够呼吸。安静的页面并不等于空白页面——它只是要求每个元素都为自己的存在给出理由。

第一个决定是边框与留白。宽裕的页边距比任何装饰都更能带来平静，因为它告诉读者文字从哪里开始、在哪里结束。只用三种强调色，而不是三十种，能让视线有方向，却不至于把页面变成海报。

第二个决定是动效之前的停顿。180 毫秒的过渡像是一种回应，600 毫秒的过渡则像一场表演。安静的界面只在真正发生变化时移动。

## 一块小色板

下面这整页都在为“小色板”辩护。注意，平静有多少来自边框，而不是墨色。

```css
.page {
  margin: 0 auto;
  max-width: 64ch;
  line-height: 1.8;
  color: #4a342b;
  background: #fffdf8;
  border: 2px solid #d45c48;
}
```

| 决定 | 安静的选择 | 吵闹的选择 |
| --- | --- | --- |
| 边框 | 一个 2px 外框 | 每张卡片都加阴影 |
| 颜色 | 一个强调色 | 每个区块一套渐变 |
| 动效 | 180ms | 600ms 并带回弹 |

<div class="frame frame-gallery" data-label="GALLERY 01">
  <div class="gal-grid">
    <div class="gitem"><img src="/assets/gallery/g2.webp" alt="温暖的房间，矮桌与柔光"><span>FRAME 01</span></div>
    <div class="gitem"><img src="/assets/gallery/g4.webp" alt="从门口望见的走廊"><span>FRAME 02</span></div>
    <div class="gitem"><img src="/assets/gallery/g6.webp" alt="榻榻米上的暮色"><span>FRAME 03</span></div>
  </div>
</div>

$$
\begin{aligned}
\mathcal{Z}_{N} &= \lim_{N \to \infty} \frac{1}{\sqrt{N!}} \sum_{n=1}^{N} \prod_{k=1}^{n} \left( \int_{-\infty}^{+\infty} \int_{-\infty}^{+\infty} \frac{e^{-\frac{(x-\mu_k)^2}{2\sigma_k^2}}}{\sqrt{2\pi\sigma_k^2}} \cdot \frac{\partial^2 f}{\partial x_k \partial y_k} \, dx_k \, dy_k \right) \\
&\quad \times \det \begin{pmatrix} 
\delta_{11} & \frac{\partial}{\partial t} & \cdots & \Gamma_{1n} \\
\nabla \times \mathbf{A} & \frac{1}{2} m v^2 & \cdots & \frac{\partial^2 \Phi}{\partial z^2} \\
\vdots & \vdots & \ddots & \vdots \\
\oint_C \mathbf{F} \cdot d\mathbf{r} & \sum_{i=1}^{n} i^2 & \cdots & \underbrace{\lim_{x \to 0} \frac{\sin x}{x}}_{=1}
\end{pmatrix} \\
&\quad + \begin{cases}
\frac{\partial u}{\partial t} = \alpha \nabla^2 u, & \text{if } \mathbf{x} \in \Omega \\
u(\mathbf{x}, 0) = f(\mathbf{x}), & \text{otherwise}
\end{cases}
\end{aligned}
$$

> 安静不是没有设计，而是懂得何时停下的设计。

## 微小的决定

排版承担了大部分工作。大约 60 个字符的行宽、接近 1.8 的行高、标题使用衬线体，就足以让长文读起来像一封信，而不是一份说明书。强调色属于链接、标题和偶尔的分隔线，永远不属于大面积底色。

当页面显得吵闹时，解决办法通常不是删掉一种颜色，而是删掉一条边界：多出来的一个盒子、一条分隔线、一层叠在另一层上的阴影。结构应当一眼可读，而不是需要数出来。

## 写作之前

添加一个组件之前，先问它会夺走什么。一张卡片夺走了两段文字之间的安静，一枚徽章夺走了朴素文本的自信，一个弹窗夺走了读者正在读的那一页。

保留那些能让人重新找到位置的东西，放弃那些只为了证明设计师来过的元素。安静不是没有设计，而是懂得何时停下的设计。
