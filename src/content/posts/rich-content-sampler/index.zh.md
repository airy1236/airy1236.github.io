---
title: "富内容样本页"
description: "把稿件框的每一种形态放在一起：代码、公式、图表、图集、3D 与附件。"
date: 2026-12-01
category: Design
tags: [rich-content, mermaid, echarts, 3d, math]
---

![安静的阅读室](/assets/gallery/g8.webp "安静的阅读室，作为这一页的封面。")

这一页用来证明纸面不止能放段落。下面每一节都使用内容契约里的一种稿件框；如果某一块失败，只应影响它自己。

## 代码与数学

行内公式如 $E = mc^2$ 仍然留在句子里。块级公式单独居中：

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

## 一张图

```mermaid
flowchart LR
  A[写 Markdown] --> B[git push]
  B --> C[GitHub Actions]
  C --> D[GitHub Pages]
```

## 一张图表

```echarts height=320 title="月度访问量" source="本地统计"
{
  "xAxis": { "type": "category", "data": ["1月", "2月", "3月", "4月", "5月", "6月"] },
  "yAxis": { "type": "value" },
  "series": [{ "type": "line", "smooth": true, "areaStyle": {}, "data": [120, 200, 150, 260, 210, 320] }]
}
```

## 图集

```gallery cols=2
/assets/gallery/g2.webp | 暖色房间与矮桌
/assets/gallery/g4.webp | 从门口望见的走廊
/assets/gallery/g6.webp | 榻榻米上的暮色
/assets/gallery/g10.webp | 窗边的安静角落
```

## 3D 模型

```model src=/assets/model/sample-cube.glb poster=/assets/gallery/g6.webp alt="一个珊瑚色立方体" height=380 auto-rotate=true
```

## 更多模型格式

同一个围栏支持 glTF/GLB、OBJ（含 MTL）、FBX、STL、PLY、Collada 与 3MF。格式按扩展名自动判断，URL 没有扩展名时
可以用 `format=` 指定。

```model src=/assets/model/sample-cube.obj mtl=/assets/model/sample-cube.mtl alt="带两种材质的 OBJ 立方体" height=340 auto-rotate=true
```

```model src=/assets/model/sample-octa.ply alt="PLY 八面体" height=300 auto-rotate=true
```

```model src=/assets/model/sample-cube.stl alt="STL 立方体" height=300 auto-rotate=true
```

## 纹理与自定义着色器

`texture=` 接受 PNG、JPEG、WebP、AVIF 与 Basis KTX2；`env=` 接受 `.hdr` 与 `.exr` 做环境光照。
加上 `vert=` / `frag=` 即可用自己的 GLSL 替换材质——渲染器会提供 `uTime`、`uResolution`、`uMap`、
`uHasMap` 与 `uColor`。

```model src=/assets/model/sample-cube.obj texture=/assets/gallery/g4.webp alt="贴了 WebP 纹理的 OBJ 立方体" height=340 auto-rotate=true
```

```model src=/assets/model/sample-cube.obj vert=/assets/shaders/paper-waves.vert frag=/assets/shaders/paper-waves.frag texture=/assets/gallery/g6.webp alt="运行自定义着色器的 OBJ 立方体" height=360 auto-rotate=true
```

一个着色器可以读多张纹理。围栏头部之后的每一行都是一个额外纹理槽，按顺序对应 `uMap2`、`uMap3`……，
`name=` 可以再给一个可读别名。每个槽支持 `srgb=false`（数据纹理保持线性）、`wrap=repeat|mirror|clamp`、
`flipY=false`。

```model src=/assets/model/sample-cube.obj vert=/assets/shaders/paper-waves.vert frag=/assets/shaders/paper-weave.frag alt="用一个着色器交织两张纹理的 OBJ 立方体" height=360 auto-rotate=true
/assets/gallery/g4.webp
/assets/gallery/g2.webp | name=mask srgb=false wrap=repeat
```

## 一段录音

`audio` 每行一个音源，可以用竖线显式写出 MIME 类型。浏览器会播放它支持的第一个格式，其余保留为下载链接。

```audio title="纸面和弦" caption="三个正弦音，淡入淡出——一个很小的示例音频。"
/assets/media/paper-chord.mp3
/assets/media/paper-chord.ogg | audio/ogg
```

## 一段视频

```video title="安静的运动" poster=/assets/media/quiet-motion-poster.webp height=380 caption="六秒的纸色调渐变循环，编码两次以同时覆盖 H.264 与 VP9。"
/assets/media/quiet-motion.mp4 | video/mp4
/assets/media/quiet-motion.webm | video/webm
```

## 附件

```file src=/assets/files/reading-list.pdf name="阅读清单（PDF）"
```

附件围栏会变成带体积的下载卡片，体积在构建期注入。同样的链接在无 JavaScript 时也能用——这正是重点：
富内容应该降级成可读的东西，而不是一个空白框。
