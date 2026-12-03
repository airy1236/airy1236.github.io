/* Rich-content runtime: code tools, Mermaid, ECharts, 3D models, gallery lightbox.
   Heavy libraries are imported lazily, only when a fence is visible (or clicked). */

const prefersReducedMotion = () => {
  const mode = document.documentElement.dataset.motion;
  if (mode === 'on') return true;
  if (mode === 'off') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

const richAutoLoad = () => document.documentElement.dataset.richmedia !== 'off';

function flash(message: string): void {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  window.setTimeout(() => el.classList.remove('show'), 1800);
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function setState(frame: HTMLElement, state: 'pending' | 'ready' | 'fallback' | 'error'): void {
  frame.dataset.fenceState = state;
}

function sourceOf(frame: HTMLElement): string {
  return frame.querySelector<HTMLElement>('.fence-source code')?.textContent ?? '';
}

function fallback(frame: HTMLElement, message: string, state: 'fallback' | 'error' = 'fallback'): void {
  setState(frame, state);
  const canvas = frame.querySelector<HTMLElement>('.frame-canvas');
  if (!canvas) return;
  canvas.innerHTML = `<pre class="fence-source"><code>${escapeHtml(sourceOf(frame))}</code></pre><div class="fence-note">${escapeHtml(message)}</div>`;
}

/* ------------------------------------------------------------------ */
/* Code blocks                                                         */
/* ------------------------------------------------------------------ */

function bootCode(): void {
  for (const frame of Array.from(document.querySelectorAll<HTMLElement>('.frame-code'))) {
    const button = frame.querySelector<HTMLButtonElement>('.code-copy');
    const body = frame.querySelector<HTMLElement>('.code-body');
    const lineCount = frame.querySelectorAll('.line').length;

    button?.addEventListener('click', async () => {
      const code = frame.querySelector('pre')?.textContent ?? '';
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = 'Copied ✓';
        window.setTimeout(() => (button.textContent = 'Copy'), 1800);
      } catch {
        button.textContent = 'Copy failed';
        window.setTimeout(() => (button.textContent = 'Copy'), 1800);
      }
    });

    if (body && lineCount > 200) {
      body.classList.add('is-collapsed');
      const expand = document.createElement('button');
      expand.type = 'button';
      expand.className = 'code-expand';
      expand.setAttribute('aria-expanded', 'false');
      expand.textContent = `Expand · ${lineCount} lines`;
      expand.addEventListener('click', () => {
        const collapsed = body.classList.toggle('is-collapsed');
        expand.setAttribute('aria-expanded', String(!collapsed));
        expand.textContent = collapsed ? `Expand · ${lineCount} lines` : 'Collapse';
      });
      body.insertAdjacentElement('afterend', expand);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Mermaid                                                             */
/* ------------------------------------------------------------------ */

const MERMAID_THEME = {
  primaryColor: '#fff3e8',
  primaryTextColor: '#4a342b',
  primaryBorderColor: '#d45c48',
  lineColor: '#b94638',
  secondaryColor: '#f7f0e2',
  tertiaryColor: '#fffdf8',
  edgeLabelBackground: '#fffdf8',
  clusterBkg: '#faf4e8',
  clusterBorder: '#d9c2a4',
  titleColor: '#4a342b',
  nodeTextColor: '#4a342b',
  fontFamily: '"Microsoft YaHei","PingFang SC",sans-serif',
  fontSize: '14px'
};

let mermaidLoader: Promise<any> | null = null;
async function loadMermaid(): Promise<any> {
  if (!mermaidLoader) {
    mermaidLoader = import('mermaid').then((mod) => {
      const mermaid = mod.default;
      mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'base', themeVariables: MERMAID_THEME });
      return mermaid;
    });
  }
  return mermaidLoader;
}

async function renderMermaid(frame: HTMLElement): Promise<void> {
  if (frame.dataset.rendered === 'true') return;
  frame.dataset.rendered = 'true';
  setState(frame, 'pending');
  const canvas = frame.querySelector<HTMLElement>('.frame-canvas');
  if (!canvas) return;
  const source = sourceOf(frame);
  try {
    const mermaid = await loadMermaid();
    const id = `mermaid-${Math.random().toString(36).slice(2)}`;
    const { svg } = await mermaid.render(id, source);
    canvas.innerHTML = `<div class="mermaid-zoom" style="transform:scale(1)">${svg}</div>`;
    setState(frame, 'ready');
    bootZoom(frame);
  } catch {
    fallback(frame, 'Diagram failed to render: Mermaid syntax error');
  }
}

function bootZoom(frame: HTMLElement): void {
  const inner = frame.querySelector<HTMLElement>('.mermaid-zoom');
  const label = frame.querySelector<HTMLElement>('[data-fence-zoom-label]');
  if (!inner) return;
  let zoom = 1;
  const MIN_ZOOM = 0.4;
  const MAX_ZOOM = 2;
  const zoomOut = frame.querySelector<HTMLButtonElement>('[data-fence-zoom="-1"]');
  const zoomIn = frame.querySelector<HTMLButtonElement>('[data-fence-zoom="1"]');
  const apply = () => {
    inner.style.transform = `scale(${zoom})`;
    if (label) label.textContent = `${Math.round(zoom * 100)}%`;
    if (zoomOut) zoomOut.disabled = zoom <= MIN_ZOOM;
    if (zoomIn) zoomIn.disabled = zoom >= MAX_ZOOM;
  };
  for (const button of Array.from(frame.querySelectorAll<HTMLButtonElement>('[data-fence-zoom]'))) {
    button.addEventListener('click', () => {
      const step = Number(button.dataset.fenceZoom) || 1;
      zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round((zoom + step * 0.25) * 100) / 100));
      apply();
    });
  }
  inner.addEventListener('dblclick', () => {
    zoom = 1;
    apply();
  });
  apply();
}

/* ------------------------------------------------------------------ */
/* ECharts                                                             */
/* ------------------------------------------------------------------ */

const CHART_COLORS = ['#c25341', '#b8862f', '#6d7f5b', '#4f6d7a', '#8c5a72', '#7f6957'];
const CHART_TYPES = new Set(['line', 'bar', 'pie', 'scatter', 'gauge', 'radar', 'heatmap', 'graph']);

async function renderEcharts(frame: HTMLElement): Promise<void> {
  if (frame.dataset.rendered === 'true') return;
  frame.dataset.rendered = 'true';
  setState(frame, 'pending');
  const canvas = frame.querySelector<HTMLElement>('.frame-canvas');
  if (!canvas) return;
  let option: any;
  try {
    option = JSON.parse(sourceOf(frame));
  } catch {
    fallback(frame, 'Chart config is not valid JSON.');
    return;
  }
  const series = Array.isArray(option.series) ? option.series : [option.series];
  const unsupported = series.find((item: any) => item && !CHART_TYPES.has(String(item.type)));
  if (unsupported) {
    fallback(frame, `Unsupported chart type: ${unsupported.type}`);
    return;
  }
  try {
    const echarts = await import('echarts');
    const chart = echarts.init(canvas, undefined, { renderer: 'canvas' });
    option.color = option.color || CHART_COLORS;
    option.textStyle = { fontFamily: '"Microsoft YaHei","PingFang SC",sans-serif', color: '#4a342b', ...(option.textStyle || {}) };
    option.legend = option.legend ? { textStyle: { color: '#4a342b' }, ...option.legend } : option.legend;
    chart.setOption(option, true);
    setState(frame, 'ready');
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(canvas);
  } catch {
    fallback(frame, 'The chart renderer failed to load.', 'error');
  }
}

/* ------------------------------------------------------------------ */
/* 3D model                                                            */
/* ------------------------------------------------------------------ */

const DEFAULT_VERTEX = `
varying vec2 vUv;
varying vec3 vNormal;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const DEFAULT_FRAGMENT = `
uniform vec3 uColor;

void main() {
  gl_FragColor = vec4(uColor, 1.0);
}
`;

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

async function fetchShader(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`shader ${url} responded ${response.status}`);
  return response.text();
}

interface TextureSpec {
  url: string;
  name?: string;
  srgb?: string | boolean;
  wrap?: string;
  flipY?: string | boolean;
}

/** Ordered texture slots for a model frame (attribute + body lines). */
function textureSpecs(frame: HTMLElement): TextureSpec[] {
  const raw = frame.dataset.textures;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((item: TextureSpec) => item && item.url);
    } catch {
      /* fall back to the single-texture attribute */
    }
  }
  return frame.dataset.texture ? [{ url: frame.dataset.texture }] : [];
}

/** `name=mask` -> `uMask`, so shaders can ask for textures by meaning. */
function uniformNameFor(name: string): string {
  if (/^u[A-Z]/.test(name)) return name;
  return `u${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}

/** Raster (png/jpg/webp/avif) and Basis KTX2 textures, with per-slot options. */
async function loadTexture(THREE: any, renderer: any, spec: TextureSpec): Promise<any> {
  const url = spec.url;
  let texture: any;
  if (/\.ktx2(\?|$)/i.test(url)) {
    const { KTX2Loader } = await import('three/examples/jsm/loaders/KTX2Loader.js');
    const loader = new KTX2Loader().setTranscoderPath('/vendor/basis/').detectSupport(renderer);
    texture = await loader.loadAsync(url);
  } else {
    texture = await new THREE.TextureLoader().loadAsync(url);
  }

  const linear = spec.srgb === false || spec.srgb === 'false' || spec.srgb === '0';
  texture.colorSpace = linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (spec.wrap === 'repeat') texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  else if (spec.wrap === 'mirror') texture.wrapS = texture.wrapT = THREE.MirroredRepeatWrapping;
  if (spec.flipY === false || spec.flipY === 'false') texture.flipY = false;
  texture.needsUpdate = true;
  return texture;
}

async function loadEnvironment(THREE: any, renderer: any, url: string): Promise<any> {
  const loader = /\.exr(\?|$)/i.test(url)
    ? new (await import('three/examples/jsm/loaders/EXRLoader.js')).EXRLoader()
    : new (await import('three/examples/jsm/loaders/HDRLoader.js')).HDRLoader();
  const equirect = await loader.loadAsync(url);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromEquirectangular(equirect).texture;
  equirect.dispose();
  pmrem.dispose();
  return texture;
}

/** glTF/GLB, OBJ(+MTL), FBX, STL, PLY, Collada and 3MF — each loader is lazy. */
async function loadObject(THREE: any, format: string, src: string, mtl?: string): Promise<any> {
  switch (format) {
    case 'glb':
    case 'gltf': {
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const gltf = await new GLTFLoader().loadAsync(src);
      return gltf.scene;
    }
    case 'obj': {
      const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js');
      const loader = new OBJLoader();
      if (mtl) {
        const { MTLLoader } = await import('three/examples/jsm/loaders/MTLLoader.js');
        const materials = await new MTLLoader().loadAsync(mtl);
        materials.preload();
        loader.setMaterials(materials);
      }
      return loader.loadAsync(src);
    }
    case 'fbx': {
      const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js');
      return new FBXLoader().loadAsync(src);
    }
    case 'stl': {
      const { STLLoader } = await import('three/examples/jsm/loaders/STLLoader.js');
      const geometry = await new STLLoader().loadAsync(src);
      geometry.computeVertexNormals();
      return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xd9c2a4, roughness: 0.65 }));
    }
    case 'ply': {
      const { PLYLoader } = await import('three/examples/jsm/loaders/PLYLoader.js');
      const geometry = await new PLYLoader().loadAsync(src);
      geometry.computeVertexNormals();
      return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xc25341, roughness: 0.55 }));
    }
    case 'dae': {
      const { ColladaLoader } = await import('three/examples/jsm/loaders/ColladaLoader.js');
      const collada = await new ColladaLoader().loadAsync(src);
      return collada?.scene ?? null;
    }
    case '3mf': {
      const { ThreeMFLoader } = await import('three/examples/jsm/loaders/3MFLoader.js');
      return new ThreeMFLoader().loadAsync(src);
    }
    default:
      throw new Error(`Unsupported model format: ${format || 'unknown'}`);
  }
}

function applyMaterialTexture(object: any, texture: any): void {
  object.traverse((child: any) => {
    if (!child.isMesh || !child.material) return;
    const apply = (material: any) => {
      if (!material) return;
      material.map = texture;
      material.color?.set?.('#ffffff');
      material.needsUpdate = true;
    };
    if (Array.isArray(child.material)) child.material.forEach(apply);
    else apply(child.material);
  });
}

async function renderModel(frame: HTMLElement): Promise<void> {
  if (frame.dataset.rendered === 'true') return;
  frame.dataset.rendered = 'true';
  const canvas = frame.querySelector<HTMLElement>('.frame-canvas');
  const src = frame.dataset.src || '';
  if (!canvas) return;
  if (!hasWebGL()) {
    setState(frame, 'fallback');
    canvas.insertAdjacentHTML(
      'afterbegin',
      '<div class="fence-note" style="position:absolute;z-index:2;padding:1em">Your browser can not display 3D models. You can download the file and open it locally.</div>'
    );
    return;
  }
  setState(frame, 'pending');

  const format = (frame.dataset.format || (src.split('?')[0].split('.').pop() || '')).toLowerCase();
  const textures = textureSpecs(frame);
  const envUrl = frame.dataset.env || '';
  const vertUrl = frame.dataset.vert || '';
  const fragUrl = frame.dataset.frag || '';
  const customShader = Boolean(vertUrl || fragUrl);

  try {
    const THREE = await import('three');
    const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#2d2730');
    const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.01, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    canvas.innerHTML = '';
    canvas.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xfff6e9, 0x342a33, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(3, 5, 4);
    scene.add(key);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.autoRotate = frame.dataset.autoRotate === 'true' && !prefersReducedMotion();
    controls.autoRotateSpeed = 1.2;

    let shaderMaterial: any = null;

    const fit = () => {
      const width = canvas.clientWidth || frame.clientWidth || 640;
      const height = canvas.clientHeight || Number(frame.dataset.height) || 360;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (shaderMaterial) shaderMaterial.uniforms.uResolution.value.set(width, height);
    };
    fit();
    new ResizeObserver(fit).observe(canvas);

    const [object, loadedTextures, environment] = await Promise.all([
      loadObject(THREE, format, src, frame.dataset.mtl),
      Promise.all(textures.map((spec) => loadTexture(THREE, renderer, spec).catch(() => null))),
      envUrl ? loadEnvironment(THREE, renderer, envUrl) : Promise.resolve(null)
    ]);

    if (!object) throw new Error('empty model');
    if (environment) scene.environment = environment;

    const texture = loadedTextures[0] ?? null;
    const usableTextures = loadedTextures.filter(Boolean);
    frame.dataset.textureCount = String(usableTextures.length);

    if (customShader) {
      const [vertSource, fragSource] = await Promise.all([
        vertUrl ? fetchShader(vertUrl) : Promise.resolve(''),
        fragUrl ? fetchShader(fragUrl) : Promise.resolve('')
      ]);
      const uniforms: Record<string, any> = {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(canvas.clientWidth || 640, canvas.clientHeight || 360) },
        uMap: { value: texture },
        uMapCount: { value: usableTextures.length },
        uHasMap: { value: texture ? 1 : 0 },
        uColor: { value: new THREE.Color('#d45c48') }
      };
      // Extra slots become uMap2..uMapN, and `name=mask` also exposes uMask.
      loadedTextures.forEach((item, slot) => {
        if (!item) return;
        if (slot > 0) uniforms[`uMap${slot + 1}`] = { value: item };
        const name = textures[slot]?.name;
        if (name && typeof name === 'string') uniforms[uniformNameFor(name)] = { value: item };
      });
      shaderMaterial = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: vertSource || DEFAULT_VERTEX,
        fragmentShader: fragSource || DEFAULT_FRAGMENT,
        side: THREE.DoubleSide
      });
      object.traverse((child: any) => {
        if (child.isMesh) child.material = shaderMaterial;
      });
    } else if (texture) {
      applyMaterialTexture(object, texture);
    }

    scene.add(object);
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    object.position.sub(center);
    camera.position.set(maxDim * 1.7, maxDim * 1.2, maxDim * 1.9);
    camera.near = maxDim / 100;
    camera.far = maxDim * 100;
    camera.updateProjectionMatrix();
    controls.target.set(0, 0, 0);
    controls.update();
    controls.saveState();
    setState(frame, 'ready');
    canvas.querySelector('.model-poster')?.remove();
    canvas.querySelector('.fence-skeleton')?.remove();

    const reset = () => {
      controls.reset();
    };
    const orbit = (dTheta: number, dPhi: number) => {
      const offset = camera.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      spherical.theta += dTheta;
      spherical.phi = Math.min(Math.PI - 0.12, Math.max(0.12, spherical.phi + dPhi));
      offset.setFromSpherical(spherical);
      camera.position.copy(controls.target).add(offset);
      camera.lookAt(controls.target);
      controls.update();
    };
    frame.querySelector<HTMLButtonElement>('.model-reset')?.addEventListener('click', reset);
    canvas.addEventListener('keydown', (event) => {
      const step = 0.14;
      if (event.key === 'ArrowLeft') orbit(-step, 0);
      else if (event.key === 'ArrowRight') orbit(step, 0);
      else if (event.key === 'ArrowUp') orbit(0, -step);
      else if (event.key === 'ArrowDown') orbit(0, step);
      else if (event.key === '+' || event.key === '=') camera.position.multiplyScalar(0.92);
      else if (event.key === '-') camera.position.multiplyScalar(1.08);
      else if (event.key === 'r' || event.key === 'R') reset();
      else return;
      event.preventDefault();
    });

    let running = true;
    let last = performance.now();
    const loop = () => {
      if (!running) return;
      const now = performance.now();
      const delta = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (shaderMaterial) shaderMaterial.uniforms.uTime.value += delta;
      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(loop);
    };
    loop();
    new IntersectionObserver((entries) => {
      running = entries[0]?.isIntersecting ?? false;
      if (running) {
        last = performance.now();
        loop();
      }
    }).observe(canvas);
  } catch (error) {
    const message = error instanceof Error && /Unsupported model format/.test(error.message)
      ? `This model format is not supported yet (${format || 'unknown'}). GLB/GLTF, OBJ, FBX, STL, PLY, Collada and 3MF are available.`
      : 'The 3D model could not be loaded.';
    fallback(frame, message, 'error');
  }
}

/* ------------------------------------------------------------------ */
/* Audio / video                                                       */
/* ------------------------------------------------------------------ */

function bootMedia(): void {
  const players = Array.from(document.querySelectorAll<HTMLMediaElement>('figure.frame-media [data-media]'));
  if (!players.length) return;

  for (const player of players) {
    const frame = player.closest<HTMLElement>('[data-fence]');
    const sources = Array.from(player.querySelectorAll<HTMLSourceElement>('source'));
    let failedSources = 0;

    const markUnsupported = () => {
      if (!frame || frame.dataset.fenceState === 'fallback') return;
      setState(frame, 'fallback');
      const canvas = frame.querySelector<HTMLElement>('.media-canvas');
      canvas?.insertAdjacentHTML(
        'beforeend',
        '<p class="fence-note media-note">No listed format could be played here. The download links below still work.</p>'
      );
    };

    for (const source of sources) {
      source.addEventListener('error', () => {
        failedSources += 1;
        if (failedSources >= sources.length) markUnsupported();
      });
    }
    player.addEventListener('error', markUnsupported);

    player.addEventListener('play', () => {
      for (const other of players) {
        if (other !== player && !other.paused) other.pause();
      }
      if (frame && frame.dataset.fenceState === 'fallback') setState(frame, 'ready');
    });
  }
}

/* ------------------------------------------------------------------ */
/* Lightbox                                                            */
/* ------------------------------------------------------------------ */

interface LightboxItem {
  src: string;
  caption: string;
}

let lightbox: HTMLElement | null = null;
let lightboxItems: LightboxItem[] = [];
let lightboxIndex = 0;
let lightboxTrigger: HTMLElement | null = null;

function ensureLightbox(): HTMLElement {
  if (lightbox) return lightbox;
  const el = document.createElement('div');
  el.className = 'lightbox';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Image preview');
  el.innerHTML = `
    <button type="button" class="lb-close" aria-label="Close preview">✕</button>
    <button type="button" class="lb-nav lb-prev" aria-label="Previous image">‹</button>
    <button type="button" class="lb-nav lb-next" aria-label="Next image">›</button>
    <img alt="" />
    <a class="lb-open" target="_blank" rel="noopener noreferrer">Open original ↗</a>
    <figcaption></figcaption>`;
  document.body.appendChild(el);
  lightbox = el;

  const close = () => {
    el.classList.remove('on');
    lightboxTrigger?.focus();
  };
  el.querySelector('.lb-close')?.addEventListener('click', close);
  el.addEventListener('click', (event) => {
    if (event.target === el) close();
  });
  el.querySelector('.lb-prev')?.addEventListener('click', () => stepLightbox(-1));
  el.querySelector('.lb-next')?.addEventListener('click', () => stepLightbox(1));
  document.addEventListener('keydown', (event) => {
    if (!el.classList.contains('on')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepLightbox(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepLightbox(1);
    }
  });
  return el;
}

function stepLightbox(delta: number): void {
  if (!lightbox || lightboxItems.length < 2) return;
  lightboxIndex = (lightboxIndex + delta + lightboxItems.length) % lightboxItems.length;
  paintLightbox();
}

function paintLightbox(): void {
  if (!lightbox) return;
  const item = lightboxItems[lightboxIndex];
  if (!item) return;
  const img = lightbox.querySelector('img')!;
  img.src = item.src;
  img.alt = item.caption;
  lightbox.querySelector('figcaption')!.textContent =
    `${lightboxIndex + 1} / ${lightboxItems.length} · ${item.caption}`;
  const open = lightbox.querySelector<HTMLAnchorElement>('.lb-open')!;
  open.href = item.src;
  const hasNav = lightboxItems.length > 1;
  lightbox.querySelector('.lb-prev')?.toggleAttribute('hidden', !hasNav);
  lightbox.querySelector('.lb-next')?.toggleAttribute('hidden', !hasNav);
}

function openLightbox(items: LightboxItem[], index: number, trigger: HTMLElement): void {
  const el = ensureLightbox();
  lightboxItems = items;
  lightboxIndex = index;
  lightboxTrigger = trigger;
  paintLightbox();
  el.classList.add('on');
  el.querySelector<HTMLButtonElement>('.lb-close')?.focus();
}

function bootGallery(): void {
  for (const frame of Array.from(document.querySelectorAll<HTMLElement>('.frame-gallery'))) {
    const links = Array.from(frame.querySelectorAll<HTMLAnchorElement>('.gal-link'));
    const items = links.map((link) => ({
      src: link.getAttribute('href') || '',
      caption: link.querySelector('figcaption')?.textContent || link.dataset.caption || ''
    }));
    links.forEach((link, index) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        openLightbox(items, index, link);
      });
    });
  }

  const figures = Array.from(document.querySelectorAll<HTMLImageElement>('.frame-figure .frame-canvas img'));
  const items = figures.map((img) => ({ src: img.currentSrc || img.src, caption: img.alt }));
  figures.forEach((img, index) => {
    img.addEventListener('click', () => openLightbox(items, index, img));
  });
}

/* ------------------------------------------------------------------ */
/* Bootstrap                                                           */
/* ------------------------------------------------------------------ */

function observe(frame: HTMLElement, callback: () => void): void {
  if (!richAutoLoad()) {
    const canvas = frame.querySelector<HTMLElement>('.frame-canvas');
    if (canvas) {
      canvas.addEventListener(
        'click',
        () => {
          callback();
        },
        { once: true }
      );
      canvas.style.cursor = 'pointer';
    }
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        callback();
      }
    },
    { rootMargin: '200px' }
  );
  observer.observe(frame);
}

export function bootRichMedia(): void {
  bootCode();
  bootGallery();
  bootMedia();

  for (const frame of Array.from(document.querySelectorAll<HTMLElement>('[data-fence="mermaid"]'))) {
    observe(frame, () => void renderMermaid(frame));
  }
  for (const frame of Array.from(document.querySelectorAll<HTMLElement>('[data-fence="echarts"]'))) {
    observe(frame, () => void renderEcharts(frame));
  }
  for (const frame of Array.from(document.querySelectorAll<HTMLElement>('[data-fence="model"]'))) {
    observe(frame, () => void renderModel(frame));
  }

  for (const button of Array.from(document.querySelectorAll<HTMLButtonElement>('[data-fence-copy]'))) {
    button.addEventListener('click', async () => {
      const frame = button.closest<HTMLElement>('[data-fence]');
      if (!frame) return;
      try {
        await navigator.clipboard.writeText(sourceOf(frame));
        flash('Source copied');
      } catch {
        flash('Copy failed — select the source manually.');
      }
    });
  }
}
