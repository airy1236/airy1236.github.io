---
# ---- 必填 ----
title: "论文标题"
date: 2026-01-01
abstract: "一段摘要。它会显示在 Abstract 下，同时进入搜索索引。"
# ---- 可选 ----
updated: 2026-02-01
venue: "Preprint"
venueType: "Preprint"   # 也可以写 Conference / Journal / Workshop
year: 2026
doi: "10.0000/example"   # 元信息行里显示为 "DOI ..."
tags: [graphics, rendering]   # 标签胶囊，点击跳到 Papers 的搜索视图
keywords: [rendering, sampling]   # tags 为空时作为搜索标签使用
figure: "/assets/gallery/g6.webp"
figureCaption: "图 1。把它换成正文里真正引用的图注。"
pdf: "/assets/files/reading-list.pdf"   # 可选：双栏下方的下载卡片
extra:   # 可选：双栏之后的补充段落
  - "致谢或附录段落。"
draft: true

# 作者可以写纯字符串，也可以写带机构的对象。
# `affil: [1]` 生成上标，`corresponding: true` 加星号。
authors:
  - name: "示例作者 A"
    affil: [1]
    corresponding: true
  - name: "示例作者 B"
    affil: [2]
affiliations:
  - id: 1
    name: "示例大学"
    dept: "设计学院"
    country: "中国"
  - id: 2
    name: "示例研究所"
    country: "日本"
---

## 引言

论文页是一张浮起的白纸，双栏排版，只允许 Figure、公式、GFM 表格与普通代码块。
图集、Mermaid、ECharts、3D 模型、音频、视频与附件卡在这里**不会渲染**——请把这些放进文章里。
构建时未被允许的围栏会被丢弃并打印 `[paper] … fence ignored` 警告。

## 方法

表格是除了图与公式之外唯一的块级扩展：

| 步骤 | 发生了什么 |
| --- | --- |
| 1 | 读入文本 |
| 2 | 测量间距 |

```ts
// 代码在这里不带稿件框：没有编号，也没有复制按钮。
const sampling = (x: number) => x / 2;
```

## 结果

像学术写作那样引用 "图 1" 即可；页面不会给图注再补一个编号。
