/* Client runtime for the whole site: menu, lists, search, settings,
   local comments, giscus loader and small page enhancements. */
import { bootRichMedia } from './rich';

type Prefs = {
  reduceMotion: 'system' | 'on' | 'off';
  readerWidth: 'comfortable' | 'wide';
  showRibbon: 'on' | 'off';
  textScale: number;
  codeLines: 'on' | 'off';
  hideComments: 'on' | 'off';
  externalBlank: 'on' | 'off';
  showTags: 'on' | 'off';
  richMedia: 'on' | 'off';
};

const PREF_KEY = 'senren_prefs_v1';
const DEFAULT_PREFS: Prefs = {
  reduceMotion: 'system',
  readerWidth: 'comfortable',
  showRibbon: 'on',
  textScale: 100,
  codeLines: 'on',
  hideComments: 'off',
  externalBlank: 'on',
  showTags: 'on',
  richMedia: 'on'
};

function readPrefs(): Prefs {
  try {
    const raw = JSON.parse(localStorage.getItem(PREF_KEY) || '{}');
    return { ...DEFAULT_PREFS, ...raw };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

function writePrefs(prefs: Prefs): boolean {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}

function applyPrefs(prefs: Prefs): void {
  const h = document.documentElement;
  h.dataset.motion = prefs.reduceMotion;
  h.dataset.width = prefs.readerWidth;
  h.dataset.ribbon = prefs.showRibbon;
  h.dataset.lines = prefs.codeLines;
  h.dataset.hideComments = prefs.hideComments;
  h.dataset.links = prefs.externalBlank;
  h.dataset.hideTags = prefs.showTags === 'off' ? 'on' : 'off';
  h.dataset.richmedia = prefs.richMedia;
  h.style.setProperty('--reader-scale', String((Number(prefs.textScale) || 100) / 100));
}

let toastTimer = 0;
function toast(message: string): void {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('show'), 1900);
}

function $$<T extends Element>(selector: string, root: ParentNode = document): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ------------------------------------------------------------------ */
/* Title menu                                                          */
/* ------------------------------------------------------------------ */

function bootTitleMenu(): void {
  const menu = $$<HTMLAnchorElement>('#titleMenu .mi');
  if (!menu.length) return;
  const selbar = document.getElementById('selbar');
  let index = Math.max(0, menu.findIndex((m) => m.classList.contains('on')));

  const place = () => {
    if (!selbar) return;
    const item = menu[index];
    const parent = item.offsetParent as HTMLElement | null;
    selbar.style.top = `${item.offsetTop + (parent?.offsetTop || 0)}px`;
    selbar.style.height = `${item.offsetHeight}px`;
    selbar.classList.add('ready');
  };

  const set = (n: number) => {
    menu[index]?.classList.remove('on');
    index = (n + menu.length) % menu.length;
    menu[index].classList.add('on');
    place();
  };

  menu.forEach((item, i) => {
    item.addEventListener('mouseenter', () => set(i));
    item.addEventListener('focus', () => set(i));
  });

  place();
  window.addEventListener('resize', place);

  document.addEventListener('keydown', (event) => {
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      set(index + 1);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      set(index - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      set(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      set(menu.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (!(document.activeElement instanceof HTMLAnchorElement)) {
        event.preventDefault();
        window.location.href = menu[index].href;
      }
    }
  });
}

/* Legacy `?screen=` deep links -> real routes (compat alias, §3.2). */
function bootLegacyRedirect(): void {
  if (window.location.pathname !== '/' && window.location.pathname !== '/index.html') return;
  const params = new URLSearchParams(window.location.search);
  const hashKey = window.location.hash ? window.location.hash.slice(1) : '';
  const known = new Set([
    'title',
    'reader',
    'save',
    'articles',
    'essays',
    'papers',
    'paper',
    'flow',
    'repos',
    'guestbook',
    'settings',
    'gallery',
    'game',
    'backlog',
    'log'
  ]);
  const screen = params.get('screen') || (known.has(hashKey) ? hashKey : '');
  if (!screen) return;

  const table: Record<string, string> = {
    title: '/',
    save: '/articles/',
    articles: '/articles/',
    essays: '/papers/',
    papers: '/papers/',
    flow: '/resources/',
    repos: '/repository/',
    guestbook: '/guestbook/',
    settings: '/setting/'
  };

  let map: Record<string, string> = {};
  try {
    map = JSON.parse(document.getElementById('legacy-map')?.textContent || '{}');
  } catch {
    map = {};
  }

  let dest = table[screen];
  if (screen === 'reader') {
    const n = params.get('article') || '1';
    dest = n === '0' ? '/profile/' : map[`a${n}`] || '/articles/';
  } else if (screen === 'paper') {
    const n = params.get('paper') || '1';
    dest = map[`p${n}`] || '/papers/';
  }
  if (!dest) {
    try {
      sessionStorage.setItem('senren_flash', 'That screen is not part of this version.');
    } catch {
      /* ignore */
    }
    dest = '/';
  }
  window.location.replace(dest);
}

/* ------------------------------------------------------------------ */
/* List pages (Articles / Papers)                                      */
/* ------------------------------------------------------------------ */

type ListItemJson = {
  slug: string;
  title: string;
  category: string;
  tags: string[];
  date: string;
  iso: string;
  thumb: string | null;
  href: string;
  meta: string;
};

type SearchDoc = {
  u: string;
  t: string;
  k: 'article' | 'paper';
  l: 'en' | 'zh';
  c: string;
  d: string;
  g: string;
  i: string | null;
  x: string;
};

function bootList(): void {
  const root = document.querySelector<HTMLElement>('[data-list]');
  if (!root) return;

  const kind = (root.dataset.kind || 'article') as 'article' | 'paper';
  const lang = (root.dataset.lang || 'en') as 'en' | 'zh';
  const raw = document.getElementById('list-data')?.textContent;
  const items: ListItemJson[] = raw ? JSON.parse(raw) : [];

  const tabs = $$<HTMLElement>('#listTabs [data-tab]');
  const head = document.getElementById('listHead');
  const count = document.getElementById('listCount');
  const searchPanel = root.querySelector<HTMLElement>('[data-panel="search"]');
  const panels: Record<string, HTMLElement | null> = {};
  for (const tab of tabs) panels[tab.dataset.tab || 'all'] = root.querySelector<HTMLElement>('[data-panel="' + tab.dataset.tab + '"]');

  const input = root.querySelector<HTMLInputElement>('[data-search-input]');
  const grid = root.querySelector<HTMLElement>('[data-search-grid]');
  const pager = root.querySelector<HTMLElement>('[data-search-pager]');
  const status = root.querySelector<HTMLElement>('[data-search-status]');

  const PER = 12;
  const CAP = 50;
  const initial = new URLSearchParams(window.location.search);
  let page = Math.max(1, Number(initial.get('page')) || 1);
  let index: SearchDoc[] | null = null;
  let results: SearchDoc[] = [];
  let total = 0;
  let failed = false;

  const counts: Record<string, string> = {
    all: items.length + ' ' + (items.length === 1 ? (kind === 'paper' ? 'paper' : 'article') : kind === 'paper' ? 'papers' : 'articles'),
    recent: 'latest 6',
    archive: items.length + ' entries',
    search: 'search'
  };

  const state = (value: 'idle' | 'loading' | 'ready' | 'error') => {
    if (searchPanel) searchPanel.dataset.searchState = value;
  };

  const setHead = (tab: string, found?: number) => {
    if (head) {
      head.textContent =
        tab === 'all'
          ? 'All ' + (kind === 'paper' ? 'papers' : 'articles')
          : tab === 'recent'
            ? 'Recent ' + (kind === 'paper' ? 'papers' : 'articles')
            : tab[0].toUpperCase() + tab.slice(1);
    }
    if (count) count.textContent = tab === 'search' && typeof found === 'number' ? found + ' ' + (found === 1 ? 'result' : 'results') : counts[tab] || '';
  };

  const syncUrl = () => {
    const url = new URL(window.location.href);
    const q = (input?.value || '').trim();
    if (q) url.searchParams.set('q', q);
    else url.searchParams.delete('q');
    if (page > 1) url.searchParams.set('page', String(page));
    else url.searchParams.delete('page');
    url.searchParams.set('tab', 'search');
    history.replaceState(null, '', url.pathname + (url.search || '') + '#search');
  };

  const switchTab = (tab: string, updateUrl = true) => {
    for (const [key, panel] of Object.entries(panels)) {
      if (panel) panel.hidden = key !== tab;
    }
    for (const el of tabs) {
      const on = el.dataset.tab === tab;
      el.classList.toggle('on', on);
      if (on) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    }
    setHead(tab);
    if (updateUrl) {
      const url = new URL(window.location.href);
      if (tab === 'all') {
        url.searchParams.delete('tab');
        url.searchParams.delete('page');
        url.searchParams.delete('q');
        history.replaceState(null, '', url.pathname + (url.search || ''));
      } else {
        url.searchParams.set('tab', tab);
        if (tab !== 'search') {
          url.searchParams.delete('q');
          url.searchParams.delete('page');
        }
        history.replaceState(null, '', url.pathname + (url.search || '') + (tab === 'search' ? '#search' : ''));
      }
    }
    if (tab === 'search') {
      window.setTimeout(() => input?.focus(), 30);
      if (input?.value.trim()) void runSearch(true);
      else renderIdle();
    }
  };

  const norm = (value: string) => value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  const reEsc = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const mark = (text: string, query: string): string => {
    const safe = escapeHtml(text);
    const q = query.trim();
    if (!q || /^(?:tag:|#)/i.test(q)) return safe;
    let out = safe;
    for (const term of norm(q).split(' ').filter(Boolean)) out = out.replace(new RegExp(reEsc(term), 'gi'), (m) => '<mark>' + m + '</mark>');
    return out;
  };

  const snippet = (doc: SearchDoc, query: string): string => {
    const q = query.trim();
    if (!q || /^(?:tag:|#)/i.test(q)) return '';
    const hay = norm(doc.x);
    let at = -1;
    for (const term of norm(q).split(' ').filter(Boolean)) {
      const found = hay.indexOf(term);
      if (found >= 0) {
        at = found;
        break;
      }
    }
    if (at < 0) return '';
    const start = Math.max(0, at - 44);
    const end = Math.min(doc.x.length, at + 86);
    return (start > 0 ? '…' : '') + doc.x.slice(start, end) + (end < doc.x.length ? '…' : '');
  };

  const cell = (doc: { href: string; title: string; tags: string; meta: string; thumb: string | null; extra?: string } | null, no: number) => {
    const num = String(no).padStart(2, '0');
    if (!doc) return '<div class="slot empty" aria-hidden="true"><div class="thumb"><span class="no">NO. ' + num + '</span></div><div class="info">NO DATA</div></div>';
    return '<a class="slot" href="' + escapeHtml(doc.href) + '" title="' + escapeHtml(doc.title.replace(/<[^>]+>/g, '')) + '">' +
      '<div class="thumb"' + (doc.thumb ? ' style="background-image:url(\'' + escapeHtml(doc.thumb) + '\')"' : '') + '><span class="no">NO. ' + num + '</span></div>' +
      '<div class="info"><b>' + doc.title + '</b><span class="tags">' + doc.tags + '</span><small>' + escapeHtml(doc.meta) + '</small>' +
      (doc.extra ? '<span class="snippet">' + doc.extra + '</span>' : '') + '</div></a>';
  };

  const empties = () => {
    let html = '';
    for (let i = 1; i <= PER; i++) html += cell(null, i);
    if (grid) grid.innerHTML = html;
  };

  const skeletons = () => {
    let html = '';
    for (let i = 1; i <= PER; i++) {
      html += '<div class="slot skeleton" aria-hidden="true"><div class="thumb"><span class="no">NO. ' + String(i).padStart(2, '0') + '</span></div><div class="info"><b></b><span class="tags"></span><small></small></div></div>';
    }
    if (grid) grid.innerHTML = html;
  };

  const renderIdle = () => {
    state('idle');
    setHead('search');
    empties();
    if (pager) pager.innerHTML = '';
    if (status) status.innerHTML = '<span>Type to search this shelf.</span>';
  };

  const renderError = () => {
    state('error');
    setHead('search', 0);
    empties();
    if (pager) pager.innerHTML = '';
    if (status) {
      status.innerHTML = '<span>Search index could not load.</span><span>You can still browse the list on the All tab. <button type="button" class="btn search-retry" data-search-retry>Retry</button></span>';
      status.querySelector('[data-search-retry]')?.addEventListener('click', () => {
        index = null;
        failed = false;
        void runSearch(false);
      });
    }
  };

  const renderResults = () => {
    if (!grid) return;
    const pages = Math.max(1, Math.ceil(results.length / PER));
    page = Math.min(Math.max(1, page), pages);
    syncUrl();
    const q = (input?.value || '').trim();
    const slice = results.slice((page - 1) * PER, page * PER);
    let html = '';
    for (let i = 0; i < PER; i++) {
      const doc = slice[i];
      if (!doc) {
        html += cell(null, i + 1);
        continue;
      }
      const snip = snippet(doc, q);
      html += cell(
        {
          href: doc.u,
          title: mark(doc.t, q),
          tags: doc.g.split(' ').filter(Boolean).slice(0, 4).map((tag) => '#' + mark(tag, q.replace(/^(?:tag:|#)\s*/i, ''))).join(' '),
          meta: doc.c + ' · ' + doc.d,
          thumb: doc.i,
          extra: snip ? mark(snip, q) : ''
        },
        i + 1
      );
    }
    grid.innerHTML = html;

    if (!pager) return;
    pager.innerHTML = '';
    if (results.length <= PER) return;
    const pagesCount = Math.ceil(results.length / PER);
    const prev = document.createElement('button');
    prev.type = 'button';
    prev.textContent = '‹ Prev';
    prev.disabled = page <= 1;
    prev.addEventListener('click', () => {
      page -= 1;
      renderResults();
    });
    pager.appendChild(prev);
    for (let n = 1; n <= pagesCount; n++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = String(n);
      if (n === page) button.classList.add('on');
      button.addEventListener('click', () => {
        page = n;
        renderResults();
      });
      pager.appendChild(button);
    }
    const next = document.createElement('button');
    next.type = 'button';
    next.textContent = 'Next ›';
    next.disabled = page >= pagesCount;
    next.addEventListener('click', () => {
      page += 1;
      renderResults();
    });
    pager.appendChild(next);
    const info = document.createElement('span');
    info.className = 'pg-info';
    info.textContent = page + ' / ' + pagesCount + ' · ' + results.length + ' ' + (results.length === 1 ? 'result' : 'results');
    pager.appendChild(info);
  };

  const load = async (): Promise<SearchDoc[]> => {
    if (index) return index;
    if (failed) throw new Error('index');
    try {
      const response = await fetch('/search-index.json');
      if (!response.ok) throw new Error('index');
      const data = await response.json();
      index = (data.docs as SearchDoc[]).filter((doc) => doc.k === kind && doc.l === lang);
      return index;
    } catch (error) {
      failed = true;
      throw error;
    }
  };

  const hit = (doc: SearchDoc, query: string) => {
    const tag = /^\s*(?:tag:|#)\s*(.+)$/i.exec(query);
    if (tag) return norm(doc.g).includes(norm(tag[1]));
    const needles = norm(query).split(' ').filter(Boolean);
    const hay = norm(doc.t + ' ' + doc.c + ' ' + doc.d + ' ' + doc.g + ' ' + doc.x);
    return needles.every((needle) => hay.includes(needle));
  };

  const runSearch = async (reset = true): Promise<void> => {
    const query = (input?.value || '').trim();
    if (reset) page = 1;
    if (!query) {
      renderIdle();
      syncUrl();
      return;
    }
    state('loading');
    setHead('search');
    skeletons();
    if (pager) pager.innerHTML = '';
    if (status) status.innerHTML = '<span>Loading index…</span><span></span>';

    let docs: SearchDoc[];
    try {
      docs = await load();
    } catch {
      renderError();
      return;
    }

    const tagOnly = /^\s*(?:tag:|#)/i.test(query);
    const needle = norm(query.replace(/^(?:tag:|#)\s*/i, ''));
    const scored = docs
      .filter((doc) => hit(doc, query))
      .map((doc) => ({ doc, score: tagOnly || norm(doc.t).includes(needle) ? 3 : norm(doc.g).includes(needle) ? 2 : 1 }))
      .sort((a, b) => b.score - a.score || (a.doc.d < b.doc.d ? 1 : -1) || a.doc.u.localeCompare(b.doc.u));

    total = scored.length;
    results = scored.slice(0, CAP).map((entry) => entry.doc);
    state('ready');

    if (!results.length) {
      setHead('search', 0);
      empties();
      if (pager) pager.innerHTML = '';
      if (status) status.innerHTML = '<span>No matches for “' + escapeHtml(query) + '”. Try fewer words, or a <code>tag:</code> filter.</span><span></span>';
      return;
    }

    setHead('search', results.length);
    if (status) {
      status.innerHTML = '<span><b>' + total + '</b> ' + (total === 1 ? 'match' : 'matches') + ' for “' + escapeHtml(query) + '”.' +
        (total > CAP ? ' Showing first ' + CAP + ' of ' + total + '.' : '') +
        '</span><span>substring search · no fuzzy spelling</span>';
    }
    renderResults();
  };

  for (const tab of tabs) {
    tab.addEventListener('click', (event) => {
      event.preventDefault();
      switchTab(tab.dataset.tab || 'all');
    });
  }

  if (input) {
    let timer = 0;
    input.addEventListener('input', () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void runSearch(true), 150);
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !input.value.trim()) {
        event.preventDefault();
        switchTab('all');
        input.blur();
      }
    });
  }

  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab');
  const query = params.get('q');
  if (query !== null) {
    switchTab('search', false);
    if (input) input.value = query;
    void runSearch(false);
  } else if (tab && panels[tab]) {
    switchTab(tab, false);
    if (tab === 'search') renderIdle();
  } else {
    switchTab('all', false);
  }
}

function bootSearchHotkeys(): void {
  document.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.defaultPrevented || event.altKey) return;
    const combo = (event.key === 'k' || event.key === 'K') && (event.metaKey || event.ctrlKey);
    const slash = event.key === '/' && !event.metaKey && !event.ctrlKey;
    if (!combo && !slash) return;
    event.preventDefault();

    const list = document.querySelector<HTMLElement>('[data-list]');
    if (list) {
      list.querySelector<HTMLElement>('#listTabs [data-tab="search"]')?.click();
      return;
    }
    const resource = document.querySelector<HTMLElement>('[data-resources]');
    if (resource) {
      resource.querySelector<HTMLElement>('[data-res-search-tab]')?.click();
      window.setTimeout(() => resource.querySelector<HTMLInputElement>('[data-res-search]')?.focus(), 60);
      return;
    }
    const path = window.location.pathname;
    const papers = path.startsWith('/papers/') || path.startsWith('/zh/papers/');
    window.location.href = papers ? '/papers/?tab=search' : '/articles/?tab=search';
  });
}

/* Article reader: TOC, language scroll, code copy, lightbox           */
/* ------------------------------------------------------------------ */

function bootReader(): void {
  const body = document.querySelector<HTMLElement>('.r-body');
  if (!body) return;

  const toc = $$<HTMLAnchorElement>('.r-toc a[href^="#"]');
  const headings = toc
    .map((link) => {
      const id = decodeURIComponent(link.getAttribute('href')!.slice(1));
      const el = document.getElementById(id);
      return el ? { link, el } : null;
    })
    .filter((entry): entry is { link: HTMLAnchorElement; el: HTMLElement } => Boolean(entry));

  if (headings.length) {
    const sync = () => {
      let best = 0;
      let distance = Infinity;
      const top = body.getBoundingClientRect().top;
      headings.forEach((entry, i) => {
        const d = Math.abs(entry.el.getBoundingClientRect().top - top - 12);
        if (d < distance) {
          distance = d;
          best = i;
        }
      });
      headings.forEach((entry, i) => entry.link.classList.toggle('on', i === best));
    };
    body.addEventListener('scroll', sync, { passive: true });
    sync();
  }

  const toggle = document.querySelector<HTMLElement>('[data-lang-toggle]');
  if (toggle) {
    const slug = toggle.dataset.slug || '';
    for (const link of $$<HTMLAnchorElement>('a', toggle)) {
      if (link.getAttribute('aria-disabled') === 'true') continue;
      link.addEventListener('click', () => {
        try {
          sessionStorage.setItem(`senren:scroll:${slug}`, String(body.scrollTop));
        } catch {
          /* ignore */
        }
      });
    }
    if (!window.location.hash) {
      try {
        const saved = sessionStorage.getItem(`senren:scroll:${slug}`);
        if (saved) {
          body.scrollTop = Number(saved) || 0;
          sessionStorage.removeItem(`senren:scroll:${slug}`);
        }
      } catch {
        /* ignore */
      }
    }
  }

}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

function bootSettings(): void {
  const root = document.querySelector<HTMLElement>('[data-settings]');
  if (!root) return;

  const prefs = readPrefs();
  const warning = root.querySelector<HTMLElement>('[data-storage-warning]');
  let storageOk = true;
  try {
    localStorage.setItem('senren_probe', '1');
    localStorage.removeItem('senren_probe');
  } catch {
    storageOk = false;
  }

  const save = () => {
    storageOk = writePrefs(prefs);
    warning?.classList.toggle('on', !storageOk);
    applyPrefs(prefs);
  };

  const tabs = $$<HTMLElement>('[data-set-tab]', root);
  const groups: Record<string, HTMLElement | null> = {};
  for (const tab of tabs) {
    groups[tab.dataset.setTab || 'appearance'] = root.querySelector<HTMLElement>(
      `[data-set-group="${tab.dataset.setTab}"]`
    );
  }
  const labels: Record<string, string> = {
    appearance: 'Appearance',
    reading: 'Reading',
    content: 'Content',
    data: 'Data'
  };
  const showGroup = (key: string) => {
    for (const [name, group] of Object.entries(groups)) {
      if (group) group.hidden = name !== key;
    }
    for (const tab of tabs) {
      const on = tab.dataset.setTab === key;
      tab.classList.toggle('on', on);
      if (on) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    const head = root.querySelector<HTMLElement>('[data-set-head]');
    if (head) head.textContent = labels[key] || key;
  };

  for (const tab of tabs) {
    tab.addEventListener('click', () => showGroup(tab.dataset.setTab || 'appearance'));
  }

  const syncControls = () => {
    for (const group of $$<HTMLElement>('[data-pref]', root)) {
      const key = group.dataset.pref as keyof Prefs;
      const value = prefs[key];
      if (group.classList.contains('seg')) {
        for (const button of $$<HTMLButtonElement>('button[data-val]', group)) {
          button.classList.toggle('on', button.dataset.val === String(value));
          button.setAttribute('aria-pressed', String(button.dataset.val === String(value)));
        }
      }
    }
    for (const input of $$<HTMLInputElement>('input[type="range"][data-range="textScale"]', root)) {
      input.value = String(prefs.textScale);
      const output = input.parentElement?.querySelector('output');
      if (output) output.textContent = `${prefs.textScale}%`;
    }
  };

  for (const group of $$<HTMLElement>('[data-pref].seg', root)) {
    group.addEventListener('click', (event) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-val]');
      if (!button) return;
      const key = group.dataset.pref as keyof Prefs;
      (prefs as Record<string, unknown>)[key] = button.dataset.val;
      save();
      syncControls();
      toast('Saved in this browser');
    });
  }

  for (const input of $$<HTMLInputElement>('input[type="range"][data-range="textScale"]', root)) {
    input.addEventListener('input', () => {
      prefs.textScale = Number(input.value);
      const output = input.parentElement?.querySelector('output');
      if (output) output.textContent = `${prefs.textScale}%`;
      applyPrefs(prefs);
    });
    input.addEventListener('change', () => {
      save();
      toast('Saved in this browser');
    });
  }

  root.querySelector<HTMLButtonElement>('[data-reset]')?.addEventListener('click', () => {
    if (!window.confirm('Reset every setting to its default?')) return;
    Object.assign(prefs, DEFAULT_PREFS);
    save();
    syncControls();
    toast('Settings reset');
  });

  root.querySelector<HTMLButtonElement>('[data-clear]')?.addEventListener('click', () => {
    if (!window.confirm('Clear local preferences, reading positions and local comments on this browser?')) return;
    try {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('senren_'))) keys.push(key);
      }
      keys.forEach((key) => localStorage.removeItem(key));
      Object.keys(sessionStorage)
        .filter((key) => key.startsWith('senren:'))
        .forEach((key) => sessionStorage.removeItem(key));
    } catch {
      /* ignore */
    }
    Object.assign(prefs, DEFAULT_PREFS);
    applyPrefs(prefs);
    syncControls();
    toast('Local data cleared');
  });

  root.querySelector<HTMLButtonElement>('[data-export]')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ prefs, exportedAt: new Date().toISOString() }, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'airy1236-local-preferences.json';
    link.click();
    URL.revokeObjectURL(url);
    toast('Exported local preferences');
  });

  syncControls();
  warning?.classList.toggle('on', !storageOk);
  showGroup('appearance');
}

/* ------------------------------------------------------------------ */
/* Resources                                                            */
/* ------------------------------------------------------------------ */

type Resource = {
  name: string;
  url: string;
  cat: string;
  tag: string;
  glyph: string;
  desc: string;
};

function bootResources(): void {
  const root = document.querySelector<HTMLElement>('[data-resources]');
  if (!root) return;
  const dataEl = document.getElementById('res-data');
  if (!dataEl) return;
  const resources: Resource[] = JSON.parse(dataEl.textContent || '[]');

  const grid = root.querySelector<HTMLElement>('[data-res-grid]');
  const pager = root.querySelector<HTMLElement>('[data-res-pager]');
  const preview = root.querySelector<HTMLElement>('[data-res-preview]');
  const visit = root.querySelector<HTMLButtonElement>('[data-res-visit]');
  const copy = root.querySelector<HTMLButtonElement>('[data-res-copy]');
  const head = root.querySelector<HTMLElement>('[data-res-head]');
  const count = root.querySelector<HTMLElement>('[data-res-count]');
  const searchSlot = root.querySelector<HTMLElement>('[data-res-search-slot]');
  let input: HTMLInputElement | null = null;
  const catBox = root.querySelector<HTMLElement>('[data-res-cats]');

  if (!grid) return;

  const perPage = 12;
  const categories = [
    { key: 'all', label: 'All' },
    { key: 'dev', label: 'Development' },
    { key: 'design', label: 'Design' },
    { key: 'type', label: 'Typography' },
    { key: 'reading', label: 'Reading' },
    { key: 'tools', label: 'Tools' },
    { key: 'inspiration', label: 'Inspiration' }
  ];
  const params = new URLSearchParams(window.location.search);
  const requestedCat = params.get('cat') || 'all';
  let searching = params.get('tab') === 'search';
  let category = categories.some((cat) => cat.key === requestedCat) ? requestedCat : 'all';
  if (searching) category = 'all';
  let query = '';
  let page = 1;
  let current: Resource | null = resources[0] || null;

  const host = (url: string) => url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');

  const filtered = () => {
    const q = query.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
    const tagMatch = /^\s*(?:tag:|#)\s*(.+)$/i.exec(q);
    return resources.filter((item) => {
      if (category !== 'all' && item.cat !== category) return false;
      if (!q) return true;
      if (tagMatch) return item.tag.toLowerCase().includes(tagMatch[1].toLowerCase());
      const haystack = `${item.name} ${item.desc} ${host(item.url)} ${item.cat} ${item.tag}`
        .normalize('NFKC')
        .toLowerCase();
      return q.split(' ').every((part) => haystack.includes(part));
    });
  };

  const syncUrl = () => {
    const url = new URL(window.location.href);
    if (searching) {
      url.searchParams.set('tab', 'search');
      url.searchParams.delete('cat');
    } else {
      url.searchParams.delete('tab');
      if (category === 'all') url.searchParams.delete('cat');
      else url.searchParams.set('cat', category);
    }
    history.replaceState(null, '', url.pathname + (url.search || ''));
  };

  const removeSearchInput = () => {
    input?.remove();
    input = null;
    if (searchSlot) {
      searchSlot.innerHTML = '';
      searchSlot.hidden = true;
    }
  };

  const ensureSearchInput = (): HTMLInputElement | null => {
    if (!searchSlot) return null;
    if (!input) {
      searchSlot.hidden = false;
      const el = document.createElement('input');
      el.id = 'resSearch';
      el.type = 'search';
      el.placeholder = 'Search name, tag:design, #type…';
      el.autocomplete = 'off';
      el.setAttribute('aria-label', 'Search resources');
      el.dataset.resSearch = '';
      let timer = 0;
      el.addEventListener('input', () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          query = el.value;
          page = 1;
          render();
        }, 120);
      });
      searchSlot.appendChild(el);
      input = el;
    }
    return input;
  };

  const enterSearch = () => {
    searching = true;
    category = 'all';
    query = '';
    page = 1;
    ensureSearchInput();
    syncUrl();
    renderCats();
    render();
    input?.focus();
  };

  const renderCats = () => {
    if (!catBox) return;
    catBox.innerHTML = '';
    const searchButton = document.createElement('button');
    searchButton.type = 'button';
    searchButton.dataset.resSearchTab = '';
    searchButton.className = `res-cat res-search-cat${searching ? ' on' : ''}`;
    searchButton.innerHTML = `⌕ Search<span>${String(resources.length).padStart(2, '0')}</span>`;
    searchButton.addEventListener('click', enterSearch);
    catBox.appendChild(searchButton);
    for (const cat of categories) {
      const n = cat.key === 'all' ? resources.length : resources.filter((r) => r.cat === cat.key).length;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `res-cat${!searching && cat.key === category ? ' on' : ''}`;
      button.innerHTML = `${escapeHtml(cat.label)}<span>${String(n).padStart(2, '0')}</span>`;
      button.addEventListener('click', () => {
        searching = false;
        category = cat.key;
        query = '';
        page = 1;
        removeSearchInput();
        syncUrl();
        renderCats();
        render();
      });
      catBox.appendChild(button);
    }
    const note = document.createElement('div');
    note.className = 'res-note';
    note.innerHTML =
      '<b>❀ About this shelf</b>A small shelf of links I return to. Select a card to preview, then open it in a new tab.';
    catBox.appendChild(note);
  };

  const renderPreview = () => {
    if (!preview) return;
    if (visit) visit.disabled = !current;
    if (copy) copy.disabled = !current;
    if (!current) {
      preview.innerHTML = '<p class="pv-empty">Select a card to see its details here.</p>';
      return;
    }
    preview.innerHTML = `<div class="pv-ico">${escapeHtml(current.glyph)}</div>
      <h4>${escapeHtml(current.name)}</h4><span class="pv-tag">${escapeHtml(current.tag)}</span>
      <div class="pv-rule"></div><p>${escapeHtml(current.desc)}</p>
      <div class="pv-url">${escapeHtml(host(current.url))}</div>`;
  };

  const render = () => {
    const list = filtered();
    if (head) {
      const cat = categories.find((item) => item.key === category);
      head.textContent = searching ? 'Search resources' : category === 'all' ? 'All resources' : cat?.label || 'Resources';
    }
    if (count) count.textContent = `${list.length} ${list.length === 1 ? 'link' : 'links'}`;

    const pages = Math.max(1, Math.ceil(list.length / perPage));
    page = Math.min(Math.max(1, page), pages);
    const slice = list.slice((page - 1) * perPage, page * perPage);
    if (!list.length) {
      grid.innerHTML = '<div class="res-empty"><b>NOTHING FOUND</b><span>Try <code>#tool</code> or <code>tag:design</code>.</span></div>';
      current = null;
      renderPreview();
      if (pager) pager.innerHTML = '';
      return;
    }
    if (!current || !list.includes(current)) current = list[0];

    grid.innerHTML = '';
    for (const item of slice) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `rcard${item === current ? ' on' : ''}`;
      card.innerHTML = `<div class="top"><span class="ico">${escapeHtml(item.glyph)}</span><span class="name">${escapeHtml(item.name)}</span></div>
        <div class="desc">${escapeHtml(item.desc)}</div>
        <div class="foot"><span class="tag">${escapeHtml(item.tag)}</span><span class="go">↗</span></div>`;
      card.addEventListener('click', () => {
        current = item;
        for (const other of $$<HTMLElement>('.rcard', grid)) other.classList.remove('on');
        card.classList.add('on');
        renderPreview();
      });
      card.addEventListener('dblclick', () => window.open(item.url, '_blank', 'noopener'));
      grid.appendChild(card);
    }

    if (pager) {
      pager.innerHTML = '';
      const prev = document.createElement('button');
      prev.type = 'button';
      prev.textContent = '‹ Prev';
      prev.disabled = page <= 1;
      prev.addEventListener('click', () => {
        page -= 1;
        render();
      });
      pager.appendChild(prev);
      for (let n = 1; n <= pages; n++) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = String(n);
        if (n === page) button.classList.add('on');
        button.addEventListener('click', () => {
          page = n;
          render();
        });
        pager.appendChild(button);
      }
      const next = document.createElement('button');
      next.type = 'button';
      next.textContent = 'Next ›';
      next.disabled = page >= pages;
      next.addEventListener('click', () => {
        page += 1;
        render();
      });
      pager.appendChild(next);
      const info = document.createElement('span');
      info.className = 'pg-info';
      info.textContent = `${page} / ${pages} · ${list.length} ${list.length === 1 ? 'link' : 'links'}`;
      pager.appendChild(info);
    }
    renderPreview();
  };

  if (visit) {
    visit.addEventListener('click', () => {
      if (current) window.open(current.url, '_blank', 'noopener');
    });
  }

  if (copy) {
    copy.addEventListener('click', async () => {
      if (!current) return;
      try {
        await navigator.clipboard.writeText(current.url);
        toast('Link copied');
      } catch {
        toast(current.url);
      }
    });
  }

  if (searching) ensureSearchInput();
  renderCats();
  render();

  if (searching) {
    window.setTimeout(() => input?.focus(), 60);
  }
}

/* ------------------------------------------------------------------ */
/* Comments (giscus + local fallback)                                   */
/* ------------------------------------------------------------------ */

type LocalComment = {
  id: string;
  name: string;
  text: string;
  time: number;
  parent?: string;
};

const COMMENT_KEY = 'senren_comments_v1';

function readComments(): Record<string, LocalComment[]> {
  try {
    return JSON.parse(localStorage.getItem(COMMENT_KEY) || '{}');
  } catch {
    return {};
  }
}

function writeComments(data: Record<string, LocalComment[]>): void {
  try {
    localStorage.setItem(COMMENT_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

function bootComments(): void {
  const roots = $$<HTMLElement>('[data-comments]');
  if (!roots.length) return;
  const prefs = readPrefs();

  const renderLocal = (root: HTMLElement, page: string) => {
    const list = root.querySelector<HTMLElement>('[data-local-list]');
    if (!list) return;
    const all = readComments()[page] || [];
    const top = all.filter((comment) => !comment.parent);
    const countEl = root.querySelector<HTMLElement>('[data-comment-count]');
    if (countEl) countEl.textContent = `${all.length} ${all.length === 1 ? 'note' : 'notes'}`;

    list.innerHTML = '';
    if (!top.length) {
      list.innerHTML = '<p class="cmt-empty">No notes yet. Be the first to leave one ❀</p>';
    }

    const renderNode = (comment: LocalComment, depth: number): HTMLElement => {
      const node = document.createElement('div');
      node.className = 'cmt-node';
      const item = document.createElement('div');
      item.className = 'cmt-item';
      const time = new Date(comment.time).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
      item.innerHTML = `<div class="ci-top"><span class="ci-av">${escapeHtml(
        (comment.name || 'Anonymous').slice(0, 1).toUpperCase()
      )}</span><span class="ci-name">${escapeHtml(comment.name || 'Anonymous')}</span><span class="ci-time">${time}</span></div>
        <div class="ci-txt">${escapeHtml(comment.text)}</div>
        <div class="ci-foot">${depth < 1 ? '<button type="button" class="ci-reply">Reply</button>' : ''}<button type="button" class="ci-del">Delete</button></div>`;
      node.appendChild(item);

      const children = all.filter((child) => child.parent === comment.id);
      if (children.length) {
        const box = document.createElement('div');
        box.className = 'cmt-children';
        children.forEach((child) => box.appendChild(renderNode(child, depth + 1)));
        node.appendChild(box);
      }

      item.querySelector('.ci-del')?.addEventListener('click', () => {
        const data = readComments();
        data[page] = (data[page] || []).filter(
          (entry) => entry.id !== comment.id && entry.parent !== comment.id
        );
        writeComments(data);
        renderLocal(root, page);
        updateGuestbookStat();
      });

      item.querySelector('.ci-reply')?.addEventListener('click', () => {
        const form = root.querySelector<HTMLFormElement>('[data-local-form]');
        if (!form) return;
        let reply = form.querySelector<HTMLInputElement>('input[name="parent"]');
        if (!reply) {
          reply = document.createElement('input');
          reply.type = 'hidden';
          reply.name = 'parent';
          form.appendChild(reply);
        }
        reply.value = comment.id;
        form.querySelector<HTMLTextAreaElement>('textarea')?.focus();
        form.querySelector<HTMLElement>('.cmt-actions')?.setAttribute('data-replying', comment.name || 'Anonymous');
        toast(`Replying to ${comment.name || 'Anonymous'}`);
      });

      return node;
    };

    top.forEach((comment) => list.appendChild(renderNode(comment, 0)));
  };

  for (const root of roots) {
    const page = root.dataset.page || window.location.pathname;
    if (root.querySelector('[data-local-list]')) renderLocal(root, page);

    const form = root.querySelector<HTMLFormElement>('[data-local-form]');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameInput = form.querySelector<HTMLInputElement>('.cmt-name');
      const textInput = form.querySelector<HTMLTextAreaElement>('.cmt-text');
      const parentInput = form.querySelector<HTMLInputElement>('input[name="parent"]');
      const text = textInput?.value.trim();
      if (!text) return;
      const data = readComments();
      data[page] = data[page] || [];
      data[page].push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: (nameInput?.value || '').trim().slice(0, 24),
        text: text.slice(0, 600),
        time: Date.now(),
        parent: parentInput?.value || undefined
      });
      writeComments(data);
      if (textInput) textInput.value = '';
      if (parentInput) parentInput.value = '';
      renderLocal(root, page);
      updateGuestbookStat();
      toast('Saved in this browser ❀');
    });

    const giscus = root.querySelector<HTMLElement>('[data-giscus]');
    if (giscus && prefs.hideComments !== 'on') {
      const script = document.createElement('script');
      script.src = 'https://giscus.app/client.js';
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.setAttribute('data-repo', giscus.dataset.repo || '');
      script.setAttribute('data-repo-id', giscus.dataset.repoId || '');
      script.setAttribute('data-category', giscus.dataset.category || '');
      script.setAttribute('data-category-id', giscus.dataset.categoryId || '');
      script.setAttribute('data-mapping', giscus.dataset.mapping || 'pathname');
      script.setAttribute('data-strict', giscus.dataset.strict || '0');
      script.setAttribute('data-term', giscus.dataset.term || '');
      script.setAttribute('data-reactions-enabled', giscus.dataset.reactions || '1');
      script.setAttribute('data-emit-metadata', giscus.dataset.emitMetadata || '1');
      script.setAttribute('data-input-position', giscus.dataset.inputPosition || 'bottom');
      script.setAttribute('data-theme', giscus.dataset.theme || 'light');
      script.setAttribute('data-lang', giscus.dataset.lang || 'en');
      script.setAttribute('data-loading', 'lazy');
      giscus.appendChild(script);
    }
  }

  updateGuestbookStat();
}

function updateGuestbookStat(): void {
  const stat = document.getElementById('gbStat');
  if (!stat) return;
  const label = stat.nextElementSibling as HTMLElement | null;
  const paint = (value: string, text: string, title?: string) => {
    stat.textContent = value;
    if (label) label.textContent = text;
    stat.title = title || '';
  };
  const configured = document.querySelector('[data-comments][data-giscus-configured="true"]');
  if (!configured) {
    const data = readComments();
    const count = (data[window.location.pathname] || []).length;
    paint(String(count), count === 1 ? 'note so far' : 'notes so far');
    return;
  }
  const hidden = document.documentElement.dataset.hideComments === 'on';
  if (hidden) {
    paint('—', 'count unavailable', 'Comments are hidden in Setting.');
    return;
  }
  if (giscusTotal !== null) {
    paint(String(giscusTotal), giscusTotal === 1 ? 'note so far' : 'notes so far');
    return;
  }
  paint('…', 'checking', 'Waiting for the GitHub-backed thread to report its comment count.');
  window.clearTimeout(giscusCountTimer);
  giscusCountTimer = window.setTimeout(() => {
    if (giscusCountSeen) return;
    paint('—', 'count unavailable', 'The comment count could not be read within 6 seconds.');
  }, 6000);
}

let giscusCountTimer = 0;
let giscusCountSeen = false;
let giscusTotal: number | null = null;

function bootGiscusMetadata(): void {
  if (window.location.pathname !== '/guestbook/') return;
  window.addEventListener('message', (event) => {
    if (event.origin !== 'https://giscus.app') return;
    // giscus sends `{ giscus: { discussion } }` once the thread loads (and a
    // `metadata` variant periodically); both carry the comment total.
    const payload = (event.data as { giscus?: { discussion?: { totalCommentCount?: number } } })?.giscus;
    const total = payload?.discussion?.totalCommentCount;
    if (typeof total !== 'number') return;
    giscusCountSeen = true;
    giscusTotal = total;
    window.clearTimeout(giscusCountTimer);
    const stat = document.getElementById('gbStat');
    const label = stat?.nextElementSibling as HTMLElement | null;
    if (stat) stat.textContent = String(total);
    if (label) label.textContent = total === 1 ? 'note so far' : 'notes so far';
    if (stat) stat.title = 'Total notes and replies reported by the GitHub Discussions thread.';
  });
}

/* ------------------------------------------------------------------ */
/* Repository (build-time snapshot)                                    */
/* ------------------------------------------------------------------ */

function bootRepo(): void {
  const sync = document.querySelector<HTMLButtonElement>('[data-repo-sync]');
  sync?.addEventListener('click', () => {
    toast('Snapshot refreshed by the nightly build — reloading…');
    window.setTimeout(() => window.location.reload(), 900);
  });
}

/* ------------------------------------------------------------------ */
/* Misc                                                                */
/* ------------------------------------------------------------------ */

function bootBackKeys(): void {
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (document.querySelector('.lightbox.on')) return;
    const back = document.querySelector<HTMLAnchorElement>('[data-esc]');
    if (back) {
      event.preventDefault();
      window.location.href = back.href;
    }
  });
}

function bootExternalLinks(): void {
  const prefs = readPrefs();
  if (prefs.externalBlank === 'off') return;
  for (const link of $$<HTMLAnchorElement>('a[href^="http"]')) {
    if (link.host === window.location.host) continue;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
}

function bootFlash(): void {
  try {
    const flash = sessionStorage.getItem('senren_flash');
    if (flash) {
      sessionStorage.removeItem('senren_flash');
      toast(flash);
    }
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ */
/* Visitor counter (live provider)                                     */
/* ------------------------------------------------------------------ */

const VISIT_DIGITS = 6;

function paintVisits(box: HTMLElement, value: number): void {
  const slot = box.querySelector<HTMLElement>('[data-visits-digits]');
  if (!slot) return;
  const digits = String(Math.max(0, Math.round(value))).padStart(VISIT_DIGITS, '0').slice(-VISIT_DIGITS);
  slot.replaceChildren(
    ...[...digits].map((digit, index) => {
      const span = document.createElement('span');
      span.className = 'vd';
      span.textContent = digit;
      span.style.animationDelay = `${index * 0.06}s`;
      return span;
    })
  );
}

async function countWithVisitorBadge(namespace: string, timeoutMs: number): Promise<number> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const endpoint = `https://api.visitorbadge.io/api/visitors?path=${encodeURIComponent(namespace)}&label=Visitors`;
    const response = await fetch(endpoint, {
      mode: 'cors',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`counter responded ${response.status}`);
    const badge = await response.text();
    const label = /<title>([^<]*)<\/title>/i.exec(badge)?.[1] ?? /aria-label="([^"]*)"/i.exec(badge)?.[1] ?? '';
    const tail = /(\d[\d,.]*)\s*$/.exec(label.trim());
    const value = tail ? Number(tail[1].replace(/\D/g, '')) : Number.NaN;
    if (!Number.isFinite(value)) throw new Error('counter payload unreadable');
    return value;
  } finally {
    window.clearTimeout(timer);
  }
}

function countWithBusuanzi(timeoutMs: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const callback = `__visits${Date.now().toString(36)}`;
    const store = window as unknown as Record<string, unknown>;
    const script = document.createElement('script');
    const finish = (settle: () => void): void => {
      window.clearTimeout(timer);
      delete store[callback];
      script.remove();
      settle();
    };
    const timer = window.setTimeout(() => finish(() => reject(new Error('counter timed out'))), timeoutMs);
    store[callback] = (payload: { site_uv?: number; site_pv?: number }): void => {
      const value = Number(payload?.site_uv ?? payload?.site_pv ?? Number.NaN);
      finish(() => (Number.isFinite(value) ? resolve(value) : reject(new Error('counter payload unreadable'))));
    };
    script.src = `https://busuanzi.ibruce.info/busuanzi?jsonpCallback=${callback}`;
    script.onerror = () => finish(() => reject(new Error('counter unreachable')));
    document.head.append(script);
  });
}

const VISIT_SESSION_KEY = 'senren_visits_session_v1';

function readVisitCache(provider: string, namespace: string): number | null {
  try {
    const raw = sessionStorage.getItem(VISIT_SESSION_KEY);
    if (!raw) return null;
    const cache = JSON.parse(raw) as { provider?: string; namespace?: string; value?: number };
    if (cache.provider !== provider || cache.namespace !== namespace) return null;
    return typeof cache.value === 'number' ? cache.value : null;
  } catch {
    return null;
  }
}

function writeVisitCache(provider: string, namespace: string, value: number): void {
  try {
    sessionStorage.setItem(VISIT_SESSION_KEY, JSON.stringify({ provider, namespace, value }));
  } catch {
    /* ignore */
  }
}

function bootVisits(): void {
  const box = document.querySelector<HTMLElement>('[data-visits]');
  const provider = box?.dataset.visits;
  if (!box || !provider) return;
  const stamp = box.querySelector<HTMLElement>('[data-visits-stamp]');
  const resting = box.dataset.visitsFallback || 'counter unavailable';
  const setStamp = (text: string): void => {
    if (stamp) stamp.textContent = text;
  };
  if (navigator.doNotTrack === '1') {
    setStamp(resting);
    return;
  }
  const namespace = box.dataset.visitsNamespace || window.location.host;
  const label = provider === 'busuanzi' ? 'busuanzi' : 'visitorbadge.io';
  // A hit counter increments on every request, so the badge is asked once per
  // browser session: reloads reuse the number instead of inflating it.
  const cached = readVisitCache(provider, namespace);
  if (cached !== null) {
    paintVisits(box, cached);
    setStamp(box.dataset.visitsToday || `live · ${label}`);
    if (stamp) stamp.title = 'Counted once in this browser session; reloads reuse the same figure.';
    return;
  }
  const timeoutMs = Number(box.dataset.visitsTimeout) || 6000;
  const request = provider === 'busuanzi' ? countWithBusuanzi(timeoutMs) : countWithVisitorBadge(namespace, timeoutMs);
  void request
    .then((value) => {
      paintVisits(box, value);
      writeVisitCache(provider, namespace, value);
      setStamp(box.dataset.visitsToday || `live · ${label}`);
    })
    .catch(() => setStamp(resting));
}

function init(): void {
  applyPrefs(readPrefs());
  bootFlash();
  bootVisits();
  bootTitleMenu();
  bootLegacyRedirect();
  bootList();
  bootReader();
  bootSettings();
  bootResources();
  bootGiscusMetadata();
  bootComments();
  bootRepo();
  bootBackKeys();
  bootExternalLinks();
  bootSearchHotkeys();
  bootRichMedia();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
