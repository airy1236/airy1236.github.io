import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import path from 'node:path';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkFences from './src/lib/remark-fences.mjs';
import rehypeFrames from './src/lib/rehype-frames.mjs';

function warnMissingThumbnails() {
  const posts = path.resolve('src/content/posts');
  if (fs.existsSync(posts)) {
    for (const entry of fs.readdirSync(posts, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      for (const name of ['index.md', 'index.zh.md']) {
        const file = path.join(posts, entry.name, name);
        if (!fs.existsSync(file)) continue;
        const body = fs.readFileSync(file, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trimStart();
        const firstLine = body.split(/\r?\n/, 1)[0] || '';
        if (!/^!\[[^\]]*\]\([^)]+\)/.test(firstLine)) {
          console.warn(`[content] posts/${entry.name}/${name} has no first-line image thumbnail (a NO DATA slot will be shown).`);
        }
      }
    }
  }

  const papers = path.resolve('src/content/papers');
  if (fs.existsSync(papers)) {
    for (const entry of fs.readdirSync(papers, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      for (const name of ['paper.md', 'paper.zh.md']) {
        const file = path.join(papers, entry.name, name);
        if (!fs.existsSync(file)) continue;
        const raw = fs.readFileSync(file, 'utf8');
        const hasFigure = /^figure:\s*\S+/m.test(raw);
        const body = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
        if (!hasFigure && !/!\[[^\]]*\]\([^)]+\)/.test(body)) {
          console.warn(`[content] papers/${entry.name}/${name} has no figure or image (a NO DATA slot will be shown).`);
        }
      }
    }
  }
}

const thumbnailGuard = {
  name: 'thumbnail-guard',
  hooks: {
    'astro:build:start': () => warnMissingThumbnails()
  }
};

export default defineConfig({
  site: 'https://airy1236.github.io',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // The paper list used to live at /essays/; old links and search results land
  // on the new route through a generated meta-refresh page.
  redirects: {
    '/essays': '/papers/',
    '/zh/essays': '/zh/papers/'
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/page/') && !/\/essays\/$/.test(page)
    }),
    thumbnailGuard
  ],
  markdown: {
    remarkPlugins: [remarkMath, remarkFences],
    rehypePlugins: [rehypeKatex, rehypeFrames],
    shikiConfig: {
      theme: 'github-dark',
      wrap: false
    }
  }
});
