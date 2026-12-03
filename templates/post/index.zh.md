---
# ---- 必填 ----
title: "文章标题"
date: 2026-01-01
# ---- 可选 ----
description: "一句话简介，用于 meta、RSS 与卡片预览。"
summary: "可选的长摘要，缺省时回落到 description。"
updated: 2026-01-05
category: Notes
tags: [notes, markdown]
draft: true
---

![缩略图说明](/assets/gallery/g2.webp)

<!-- 上面这张图必须留在正文第一行：它会成为列表的 16:9 缩略图，
     并在阅读页被隐藏，所以不要再在下面重复插入同一张图。 -->

开头段落。替换完这份模板后，把 `draft` 改成 `false` 即会出现在列表、搜索与 RSS 中。

## 一个小节

正文可以写 `行内代码`、**粗体**、_斜体_ 和 [链接](https://example.com)。

### 子小节

> 引用块。`##` 与 `###` 会自动生成左侧目录。

## 代码与公式

```ts
const greeting = 'Ciallo';
console.log(greeting);
```

行内公式留在句子里：$a^2 + b^2 = c^2$。块级公式单独成行：

$$
\int_{0}^{1} x^{2}\,\mathrm{d}x = \frac{1}{3}
$$

## 图集

```gallery cols=2
/assets/gallery/g2.webp | 第一张图说明
/assets/gallery/g4.webp | 第二张图说明
```

## 流程图与图表

```mermaid
flowchart LR
  A[写 Markdown] --> B[git push] --> C[构建] --> D[发布]
```

```echarts height=320 title="月度访问量" source="本地统计"
{
  "xAxis": { "type": "category", "data": ["1月", "2月", "3月"] },
  "yAxis": { "type": "value" },
  "series": [{ "type": "line", "smooth": true, "areaStyle": {}, "data": [120, 200, 260] }]
}
```

## 3D 模型

```model src=/assets/model/sample-cube.glb poster=/assets/gallery/g6.webp alt="一个珊瑚色立方体" height=380 auto-rotate=true
```

带纹理的模型，以及一个用两张纹理的自定义着色器：

```model src=/assets/model/sample-cube.obj texture=/assets/gallery/g4.webp alt="贴图立方体" height=320
```

```model src=/assets/model/sample-cube.obj vert=/assets/shaders/paper-waves.vert frag=/assets/shaders/paper-weave.frag alt="一个着色器，两张纹理" height=360
/assets/gallery/g4.webp
/assets/gallery/g2.webp | name=mask srgb=false wrap=repeat
```

## 录音与视频

```audio title="纸面和弦" caption="三个正弦音，淡入淡出。"
/assets/media/paper-chord.mp3
/assets/media/paper-chord.ogg | audio/ogg
```

```video title="安静的运动" poster=/assets/media/quiet-motion-poster.webp height=360 caption="六秒的纸色调渐变。"
/assets/media/quiet-motion.mp4 | video/mp4
/assets/media/quiet-motion.webm | video/webm
```

## 附件

```file src=/assets/files/reading-list.pdf name="阅读清单（PDF）"
```
