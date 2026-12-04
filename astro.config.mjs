import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkFences from './src/lib/remark-fences.mjs';
import rehypeFrames from './src/lib/rehype-frames.mjs';

/**
 * An entry folder may hold its own media next to the Markdown (cover.webp, a
 * clip, a PDF). Astro only emits the Markdown, so copy the sibling files into
 * every route that serves the entry — that is what a relative path in the body
 * resolves against (`![](cover.webp)` on /posts/<slug>/ and /zh/posts/<slug>/).
 */
const CONTENT_MEDIA = [
  { source: 'src/content/posts', targets: ['posts', 'zh/posts'] },
  { source: 'src/content/papers', targets: ['papers', 'zh/papers'] }
];

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const CONTENT_ROOT = path.join(ROOT, 'src', 'content');

const MEDIA_MIME = {
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  ogv: 'video/ogg',
  mkv: 'video/x-matroska',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  oga: 'audio/ogg',
  opus: 'audio/ogg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  flac: 'audio/flac',
  pdf: 'application/pdf',
  json: 'application/json',
  txt: 'text/plain; charset=utf-8',
  glb: 'model/gltf-binary',
  gltf: 'model/gltf+json',
  obj: 'text/plain; charset=utf-8',
  mtl: 'text/plain; charset=utf-8',
  dae: 'model/vnd.collada+xml',
  '3mf': 'model/3mf',
  hdr: 'image/vnd.radiance',
  exr: 'image/x-exr',
  ktx2: 'image/ktx2',
  vert: 'x-shader/x-vertex',
  frag: 'x-shader/x-fragment',
  glsl: 'x-shader/x-glsl'
};

const mimeOf = (file) => MEDIA_MIME[path.extname(file).slice(1).toLowerCase()] || 'application/octet-stream';

/**
 * `astro dev` never runs the build hook, so serve entry media from src/content
 * directly. Requests look exactly like the built site: /posts/<slug>/cover.webp.
 */
function contentMediaDev() {
  return {
    name: 'content-media-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const pathname = decodeURIComponent(req.url.split('?')[0]);
        const match = /^\/(?:zh\/)?(posts|papers)\/([^/]+)\/(.+)$/.exec(pathname);
        if (!match) return next();
        const file = path.resolve(CONTENT_ROOT, match[1], match[2], match[3]);
        if (!file.startsWith(CONTENT_ROOT + path.sep)) return next();
        if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
        res.setHeader('content-type', mimeOf(file));
        res.setHeader('cache-control', 'no-cache');
        fs.createReadStream(file).pipe(res);
      });
    }
  };
}

function contentMedia() {
  /** Collect every non-Markdown, non-hidden file below a directory. */
  const collect = (dir, prefix = '') => {
    const found = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) found.push(...collect(path.join(dir, entry.name), rel));
      else if (entry.isFile() && !entry.name.endsWith('.md')) found.push(rel);
    }
    return found;
  };

  return {
    name: 'content-media',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => {
        updateConfig({ vite: { plugins: [contentMediaDev()] } });
      },
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        let copied = 0;
        for (const group of CONTENT_MEDIA) {
          const root = path.resolve(group.source);
          if (!fs.existsSync(root)) continue;
          for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
            if (!entry.isDirectory()) continue;
            const folder = path.join(root, entry.name);
            for (const rel of collect(folder)) {
              for (const target of group.targets) {
                const destination = path.join(dist, target, entry.name, rel);
                fs.mkdirSync(path.dirname(destination), { recursive: true });
                fs.copyFileSync(path.join(folder, rel), destination);
                copied += 1;
              }
            }
          }
        }
        if (copied) logger.info(`copied ${copied} entry media file(s)`);
      }
    }
  };
}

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
    thumbnailGuard,
    contentMedia()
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
