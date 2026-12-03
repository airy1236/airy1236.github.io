/**
 * Scaffold a bilingual article folder:
 *   npm run new-post -- "My title" [slug]
 */
import fs from 'node:fs';
import path from 'node:path';

const title = process.argv[2];
if (!title) {
  console.error('Usage: npm run new-post -- "My title" [slug]');
  process.exit(1);
}

const slug =
  (process.argv[3] || title)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-')
    .replace(/^-+|-+$/g, '') || `post-${Date.now()}`;

const dir = path.resolve('src/content/posts', slug);
if (fs.existsSync(dir)) {
  console.error(`Folder already exists: ${dir}`);
  process.exit(1);
}
fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });

const date = new Date().toISOString().slice(0, 10);
const en = `---
title: "${title.replace(/"/g, '\\"')}"
description: "One sentence about this piece."
date: ${date}
category: Notes
tags: [notes]
draft: true
---

![Describe the thumbnail image](/assets/gallery/g2.webp)

Opening paragraph.

## First section

Write here.
`;

const zh = `---
title: "${title.replace(/"/g, '\\"')}"
description: "一句话简介。"
date: ${date}
category: Notes
tags: [notes]
draft: true
---

![缩略图说明](/assets/gallery/g2.webp)

开头段落。

## 第一节

在这里写作。
`;

fs.writeFileSync(path.join(dir, 'index.md'), en, 'utf8');
fs.writeFileSync(path.join(dir, 'index.zh.md'), zh, 'utf8');
fs.writeFileSync(path.join(dir, 'assets', '.gitkeep'), '', 'utf8');
console.log(`Created ${dir}`);
