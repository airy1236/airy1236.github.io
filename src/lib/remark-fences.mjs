import fs from 'node:fs';
import path from 'node:path';

/**
 * Build-time transform for the five rich-content fences defined by the
 * content contract: gallery / mermaid / echarts / model / file.
 * Each becomes a "manuscript frame" with a numbered label and a four-state
 * marker (`data-fence-state`). Rendered client-side by src/scripts/rich.ts.
 */

const PUBLIC_DIR = path.resolve('public');

/**
 * Directory of the Markdown file being compiled. An entry folder keeps its own
 * media, so `./cover.webp` has to be resolved against this — not `public/`.
 */
let entryDir = null;

const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function parseAttrs(meta = '') {
  const attrs = {};
  const re = /([a-zA-Z][\w-]*)=(?:"([^"]*)"|'([^']*)'|([^\s]+))/g;
  let match;
  while ((match = re.exec(meta))) {
    attrs[match[1]] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return attrs;
}

const isUrl = (src) => /^(https?:)?\/\//.test(src) || src.startsWith('data:');

function publicPath(src) {
  if (!src) return null;
  if (src.startsWith('/')) return path.join(PUBLIC_DIR, src);
  if (isUrl(src)) return null;
  // Entry-relative media wins: `./cover.webp` sits next to the Markdown.
  if (entryDir) return path.resolve(entryDir, src.replace(/^\.\//, ''));
  if (src.startsWith('./assets/')) return path.join(PUBLIC_DIR, src.slice(1));
  return null;
}

function fileInfo(src) {
  const resolved = publicPath(src);
  let size = null;
  if (resolved && fs.existsSync(resolved)) size = fs.statSync(resolved).size;
  const ext = (src.split('.').pop() || '').toUpperCase();
  const name = src.split('/').pop() || src;
  const display = size === null ? '—' : size > 1024 * 1024 ? `${(size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`;
  return { name, ext, size, display };
}

function imgSrc(src) {
  if (/^(https?:)?\/\//.test(src) || src.startsWith('/')) return src;
  // Relative paths are served next to the page, e.g. /posts/<slug>/cover.webp.
  if (entryDir) return src.replace(/^\.\//, '');
  if (src.startsWith('./assets/')) return src.slice(1);
  return src;
}

function galleryHtml(node, index) {
  const attrs = parseAttrs(node.meta);
  const cols = attrs.cols === '3' ? 3 : 2;
  const items = node.value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [src, ...caption] = line.split('|');
      return { src: imgSrc(src.trim()), caption: caption.join('|').trim() };
    })
    .filter((item) => item.src);

  if (!items.length) {
    return `<figure class="frame frame-gallery" data-fence="gallery" data-fence-state="fallback"><span class="frame-tag" aria-hidden="true">GALLERY ${two(index)}</span><pre class="fence-source"><code>${esc(node.value)}</code></pre><div class="frame-foot"><span class="src">Gallery could not be built.</span><span></span></div></figure>`;
  }

  const inner = items
    .map(
      (item) => `<figure class="gal-item"><a href="${esc(item.src)}" class="gal-link" data-caption="${esc(item.caption)}"><img src="${esc(item.src)}" alt="${esc(item.caption || 'Gallery image')}" loading="lazy" decoding="async" /><figcaption>${esc(item.caption)}</figcaption></a></figure>`
    )
    .join('');

  return `<figure class="frame frame-gallery" data-fence="gallery" data-fence-state="ready" role="group" aria-label="Gallery ${two(index)}">
  <span class="frame-tag" aria-hidden="true">GALLERY ${two(index)}</span>
  <div class="frame-canvas"><div class="gal-inner" style="--cols:${cols}">${inner}</div></div>
  <div class="frame-foot"><span class="src">${items.length} image${items.length === 1 ? '' : 's'}</span><span>Click any image to enlarge</span></div>
</figure>`;
}

function chartHtml(node, index, kind) {
  const attrs = parseAttrs(node.meta);
  const label = `CHART ${two(index)}`;
  if (kind === 'echarts') {
    const height = Number(attrs.height) || 360;
    const title = attrs.title || attrs.aria || 'Data chart';
    return `<figure class="frame frame-chart frame-echarts" data-fence="echarts" data-fence-state="pending" data-height="${height}" data-title="${esc(title)}" role="group" aria-label="${label}">
  <span class="frame-tag" aria-hidden="true">${label}</span>
  <div class="frame-toolbar"><span class="frame-title">${esc(title)}</span><button type="button" data-fence-copy>Copy source</button></div>
  <div class="frame-canvas" role="img" aria-label="${esc(title)}" style="height:${height}px"><div class="fence-skeleton"><span class="sk-ico">▥</span>Chart · renders when visible</div></div>
  <pre class="fence-source" hidden><code>${esc(node.value)}</code></pre>
  <div class="frame-foot"><span class="src">Data: ${esc(attrs.source || '—')}</span><span>ECharts</span></div>
</figure>`;
  }
  return `<figure class="frame frame-chart frame-mermaid" data-fence="mermaid" data-fence-state="pending" role="group" aria-label="${label}">
  <span class="frame-tag" aria-hidden="true">${label}</span>
  <div class="frame-toolbar"><span class="frame-title">Mermaid</span><span class="zoom-group"><button type="button" data-fence-zoom="-1" aria-label="Zoom out">−</button><span data-fence-zoom-label>100%</span><button type="button" data-fence-zoom="1" aria-label="Zoom in">+</button></span><button type="button" data-fence-copy>Copy source</button></div>
  <div class="frame-canvas" role="img" aria-label="${esc(attrs.aria || attrs.caption || 'Mermaid diagram')}"><div class="fence-skeleton"><span class="sk-ico">◇</span>Diagram · renders when visible</div></div>
  <pre class="fence-source" hidden><code>${esc(node.value)}</code></pre>
  <div class="frame-foot"><span class="src">Data: ${esc(attrs.source || '—')}</span><span>Mermaid</span></div>
</figure>`;
}

/** Body lines of a model fence declare extra textures: `url | key=value ...`. */
function parseTextureLine(line) {
  const [rawUrl, ...rest] = line.split('|');
  const url = imgSrc(rawUrl.trim());
  if (!url) return null;
  const options = { url };
  for (const token of rest.join('|').split(/\s+/).filter(Boolean)) {
    const at = token.indexOf('=');
    if (at === -1) {
      options[token.toLowerCase()] = true;
      continue;
    }
    options[token.slice(0, at).toLowerCase()] = token.slice(at + 1);
  }
  return options;
}

function modelTextures(attrs, body) {
  const list = [];
  if (attrs.texture) list.push({ url: imgSrc(attrs.texture) });
  for (const line of String(body || '')
    .split('\n')
    .map((value) => value.trim())
    .filter(Boolean)) {
    const parsed = parseTextureLine(line);
    if (parsed) list.push(parsed);
  }
  return list;
}

function modelHtml(node, index) {
  const attrs = parseAttrs(node.meta);
  const src = attrs.src || '';
  const info = fileInfo(src);
  const height = Number(attrs.height) || 420;
  const poster = attrs.poster ? imgSrc(attrs.poster) : null;
  const label = `MODEL ${two(index)}`;
  const format = (attrs.format || (src.split('?')[0].split('.').pop() || '')).toLowerCase();
  const textures = modelTextures(attrs, node.value);
  const texture = textures[0]?.url || '';
  const env = attrs.env || attrs.hdri ? imgSrc(attrs.env || attrs.hdri) : '';
  const vert = attrs.vert ? imgSrc(attrs.vert) : '';
  const frag = attrs.frag || attrs.shader ? imgSrc(attrs.frag || attrs.shader) : '';
  const badges = [format ? format.toUpperCase() : 'MODEL'];
  if (textures.length === 1) badges.push('TEXTURE');
  if (textures.length > 1) badges.push(`TEXTURE ×${textures.length}`);
  if (env) badges.push('ENV');
  if (vert || frag) badges.push('SHADER');
  const missing = [src, attrs.mtl, attrs.env || attrs.hdri, attrs.vert, attrs.frag || attrs.shader]
    .filter(Boolean)
    .concat(textures.map((item) => item.url))
    .filter((file) => fileInfo(file).size === null);
  if (missing.length) {
    console.warn(`[model] MODEL ${two(index)} references missing files: ${missing.join(', ')}`);
  }
  return `<figure class="frame frame-model" data-fence="model" data-fence-state="pending" data-src="${esc(imgSrc(src))}" data-format="${esc(format)}"${attrs.mtl ? ` data-mtl="${esc(imgSrc(attrs.mtl))}"` : ''}${texture ? ` data-texture="${esc(texture)}"` : ''}${textures.length ? ` data-textures="${esc(JSON.stringify(textures))}"` : ''}${env ? ` data-env="${esc(env)}"` : ''}${vert ? ` data-vert="${esc(vert)}"` : ''}${frag ? ` data-frag="${esc(frag)}"` : ''} data-auto-rotate="${attrs['auto-rotate'] === 'true' ? 'true' : 'false'}" data-height="${height}" role="group" aria-label="${label}">
  <span class="frame-tag" aria-hidden="true">${label}</span>
  <div class="frame-toolbar"><span class="frame-title">${esc(attrs.alt || attrs.title || '3D model')}</span><span class="model-badges">${badges.map((badge) => `<b class="badge">${esc(badge)}</b>`).join('')}</span></div>
  <div class="frame-canvas" style="height:${height}px" tabindex="0" role="group" aria-label="${esc(attrs.alt || '3D model')}">
    ${poster ? `<img class="model-poster" src="${esc(poster)}" alt="${esc(attrs.alt || '')}" loading="lazy" />` : ''}
    <div class="fence-skeleton"><span class="sk-ico">◫</span>3D model · loads when visible</div>
  </div>
  <div class="model-hint"><span class="keys">Drag to rotate · Scroll to zoom${vert || frag ? ' · Shader animates' : ''}</span><button type="button" class="model-reset">Reset</button></div>
  <div class="frame-foot"><span class="src">${esc(info.name)} · ${esc(info.display)}</span><a href="${esc(imgSrc(src))}" download>Download ↗</a></div>
</figure>`;
}

const MIME = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  oga: 'audio/ogg',
  opus: 'audio/ogg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  flac: 'audio/flac',
  weba: 'audio/webm',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  ogv: 'video/ogg',
  mov: 'video/quicktime',
  mkv: 'video/x-matroska'
};

function mimeFor(url, kind) {
  const ext = (url.split('?')[0].split('.').pop() || '').toLowerCase();
  if (ext === 'webm') return `${kind}/webm`;
  return MIME[ext] || `${kind}/${ext || 'unknown'}`;
}

function mediaSources(node, kind) {
  const attrs = parseAttrs(node.meta);
  const lines = node.value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const sources = [];
  const push = (rawSrc, declaredType) => {
    const url = imgSrc(rawSrc);
    if (!url) return;
    sources.push({ url, type: declaredType || mimeFor(url, kind) });
  };
  if (attrs.src) push(attrs.src, attrs.type);
  for (const line of lines) {
    const [rawSrc, ...rest] = line.split('|');
    push(rawSrc.trim(), rest.join('|').trim());
  }
  return { attrs, sources };
}

function mediaHtml(node, index, kind) {
  const { attrs, sources } = mediaSources(node, kind);
  const label = `${kind === 'audio' ? 'AUDIO' : 'VIDEO'} ${two(index)}`;
  const title = attrs.title || attrs.alt || (kind === 'audio' ? 'Audio track' : 'Video clip');
  const caption = attrs.caption || '';
  const poster = attrs.poster ? imgSrc(attrs.poster) : '';
  const height = Number(attrs.height) || (kind === 'video' ? 0 : 0);
  const missing = sources.map((source) => source.url).filter((url) => fileInfo(url).size === null);
  if (!sources.length || missing.length) {
    console.warn(`[${kind}] ${label} ${sources.length ? `references missing files: ${missing.join(', ')}` : 'has no sources'}`);
  }
  const info = sources.length ? fileInfo(sources[0].url) : { name: '—', display: '—', ext: '' };
  const formats = [...new Set(sources.map((source) => (source.url.split('?')[0].split('.').pop() || '').toUpperCase()))];
  const sourceTags = sources
    .map((source) => `<source src="${esc(source.url)}" type="${esc(source.type)}" />`)
    .join('');
  const downloads = sources
    .map((source) => `<a href="${esc(source.url)}" download>${esc((source.url.split('/').pop() || '').toUpperCase())}</a>`)
    .join(' · ');
  const mediaAttributes = [
    'controls',
    'preload="metadata"',
    attrs.loop === 'true' ? 'loop' : '',
    attrs.muted === 'true' ? 'muted' : '',
    kind === 'video' ? 'playsinline' : '',
    kind === 'video' && poster ? `poster="${esc(poster)}"` : '',
    kind === 'video' && height ? `style="--media-height:${height}px"` : '',
    'data-media'
  ]
    .filter(Boolean)
    .join(' ');

  return `<figure class="frame frame-media frame-${kind}" data-fence="${kind}" data-fence-state="ready" role="group" aria-label="${label}">
  <span class="frame-tag" aria-hidden="true">${label}</span>
  <div class="frame-toolbar"><span class="frame-title">${esc(title)}</span><span class="media-formats">${esc(formats.join(' · ') || '—')}</span></div>
  <div class="frame-canvas media-canvas">
    <${kind} class="media-player" ${mediaAttributes}>
      ${sourceTags}
      <p class="media-unsupported">This browser cannot play ${kind} in ${esc(formats.join(' / ') || 'the listed formats')}. ${downloads}</p>
    </${kind}>
  </div>
  ${caption ? `<div class="media-caption">${esc(caption)}</div>` : ''}
  <div class="frame-foot"><span class="src">${esc(info.name)} · ${esc(info.display)} · ${esc(formats.join('/') || '—')}</span><span class="media-downloads">${downloads}</span></div>
</figure>`;
}

function fileHtml(node, index) {
  const attrs = parseAttrs(node.meta);
  const info = fileInfo(attrs.src || '');
  const label = `FILE ${two(index)}`;
  const name = attrs.name || info.name;
  return `<figure class="frame frame-file" data-fence="file" data-fence-state="ready" role="group" aria-label="${label}">
  <span class="frame-tag" aria-hidden="true">${label}</span>
  <div class="file-card"><span class="file-ico" aria-hidden="true">▤</span><div class="file-meta"><b>${esc(name)}</b><small>${esc(info.display)} · ${esc(info.ext || 'FILE')}</small></div><a class="btn solid" href="${esc(imgSrc(attrs.src || ''))}" download>Download ↓</a></div>
  <div class="frame-foot"><span class="src">${esc(info.name)} · ${esc(info.display)}</span><span>Attachment</span></div>
</figure>`;
}

function two(n) {
  return String(n).padStart(2, '0');
}

export default function remarkFences() {
  return (tree, vfile) => {
    const frontmatter = (vfile && vfile.data && vfile.data.astro && vfile.data.astro.frontmatter) || {};
    entryDir = vfile && vfile.path ? path.dirname(vfile.path) : null;
    const isPaper =
      /[\\/]content[\\/]papers[\\/]/.test((vfile && vfile.path) || '') ||
      'venue' in frontmatter ||
      'authors' in frontmatter;

    let gallery = 0;
    let chart = 0;
    let model = 0;
    let file = 0;
    let audio = 0;
    let video = 0;

    const walk = (node) => {
      if (!node || !Array.isArray(node.children)) return;
      const next = [];
      for (const child of node.children) {
        if (child.type === 'code' && ['gallery', 'mermaid', 'echarts', 'model', 'file', 'audio', 'video'].includes(child.lang)) {
          // Papers only keep Figure / maths / tables / plain code (D26 + D30),
          // so rich-content fences are dropped there instead of rendered.
          if (isPaper) {
            console.warn(`[paper] "${child.lang}" fence ignored — papers only render Figure, maths, tables and code.`);
            next.push({ type: 'text', value: '' });
            continue;
          }
          let html = '';
          if (child.lang === 'gallery') {
            gallery += 1;
            html = galleryHtml(child, gallery);
          } else if (child.lang === 'mermaid' || child.lang === 'echarts') {
            chart += 1;
            html = chartHtml(child, chart, child.lang);
          } else if (child.lang === 'model') {
            model += 1;
            html = modelHtml(child, model);
          } else if (child.lang === 'audio' || child.lang === 'video') {
            if (child.lang === 'audio') {
              audio += 1;
              html = mediaHtml(child, audio, 'audio');
            } else {
              video += 1;
              html = mediaHtml(child, video, 'video');
            }
          } else {
            file += 1;
            html = fileHtml(child, file);
          }
          next.push({ type: 'html', value: html });
          continue;
        }
        walk(child);
        next.push(child);
      }
      node.children = next;
    };

    walk(tree);
  };
}
