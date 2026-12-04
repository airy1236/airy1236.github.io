# airy1236 · personal site

**English** | [简体中文](README_zh.md)

A personal website built inside the visual language of a visual novel: a locked 16:9 stage, coral-on-paper palette,
a slanted title ribbon, a vertical menu, a 4×3 slot grid, a full-screen reader and a two-column academic paper sheet.
Everything is Markdown; the site is fully static with **no client framework, no database and no server-side requests**.

- **Design source of truth**: `C:\Users\m1334\Desktop\personal-site-design` (`design-decisions-ui-v2.md` → `ui-spec-v2.md` → `architecture-ui-v3.md`)
- **Stack**: Astro 5 ＋ TypeScript ＋ Markdown content collections ＋ build-time search index; the runtime is two plain TS scripts
- **Current size**: 3 demo articles, 2 demo papers (both bilingual), 18 links, 22 static pages, 38 browser smoke checks
- **Content state**: only demo content is kept (`rich-content-sampler`, `quiet-pages`, `winter-notebook` and two papers).
  Everything else was removed; add your own via [7. Writing content](#7-writing-content) and [8. Sample templates](#8-sample-templates).

---

## Contents

- [1. Overview](#1-overview)
- [2. Getting started](#2-getting-started)
- [3. Architecture and data flow](#3-architecture-and-data-flow)
- [4. Routes and URL rules](#4-routes-and-url-rules)
- [5. Pages and features](#5-pages-and-features)
- [6. Rich-content fence reference](#6-rich-content-fence-reference)
- [7. Writing content](#7-writing-content)
- [8. Sample templates](#8-sample-templates)
- [9. Configuration](#9-configuration)
- [10. Comments](#10-comments)
- [11. Build-time data and assets](#11-build-time-data-and-assets)
- [12. Deployment](#12-deployment)
- [13. Testing and acceptance](#13-testing-and-acceptance)
- [14. Troubleshooting](#14-troubleshooting)
- [15. Known limits and licensing](#15-known-limits-and-licensing)
- [Appendix A · Fence cheat sheet](#appendix-a--fence-cheat-sheet)
- [Appendix B · File index](#appendix-b--file-index)

---

## 1. Overview

### 1.1 What it is

| Aspect | Notes |
| --- | --- |
| Shape | Static site; the build output is plain HTML/CSS/JS and runs on GitHub Pages, Netlify or any static host |
| Content types | **Article** (GFM prose with rich content) and **Paper** (academic layout on a white two-column sheet) |
| Language | UI is English; prose is English/Chinese, switched by the `/zh/` URL prefix, never by a query parameter |
| Visuals | One locked 16:9 stage, scaled proportionally; no horizontal overflow at 1280×720 or 1920×1080 |
| Interaction | Keyboard first: arrow keys on the title menu, `Esc` to leave a reader, `⌘K` or `/` for search |

### 1.2 What it deliberately does not do

- **No mobile layout** — the 16:9 stage scales, so text gets small in a small window (design decision D01/D13).
- **One cookieless tracker, nothing else** — the only request a page makes on its own is the Umami tracker (`umami.websiteId` in `site.config.ts`, skipped entirely on Do Not Track); repository lists stay build-time snapshots and the page never calls `api.github.com`.
- **No client framework** — no React or Vue; `app.ts` (navigation, search, settings, comments) and `rich.ts` (rich content) do the work.
- **No admin** — no CMS, login or database; writing means editing Markdown and pushing.

### 1.3 Three rules that shape the design

1. **Lists are slots, not card streams** — Articles/Papers always render a 4×3 grid of 12 cells; missing entries become hatched `NO DATA` slots.
2. **Rich content always wears a manuscript frame** — code, figures, galleries, charts, 3D, media and attachments share one frame
   with a numbered tag and four states (`pending / ready / fallback / error`).
3. **Papers only carry academic content** — figures, maths, GFM tables and plain code; every other fence is dropped at build time.

### 1.4 Demo content

The repository keeps a deliberately small demo set so you can replace it with your own work:

| Content | Location | What it demonstrates |
| --- | --- | --- |
| A Sampler of Rich Pages | `src/content/posts/rich-content-sampler/` | All 7 fences, maths and the automatic CODE/FIGURE frames in one page |
| A Field Guide to Quiet Pages | `src/content/posts/quiet-pages/` | Regular article layout, table of contents, language switch, tag chips |
| A Winter Notebook | `src/content/posts/winter-notebook/` | A third article, so list order and Previous/Next are visible |
| Mining Attribute Subspaces… | `src/content/papers/mining-attribute-subspaces/` | Paper layout: author/affiliation superscripts, Figure, table |
| Color as Narrative | `src/content/papers/color-as-narrative/` | A second paper, so Previous/Next works on papers too |

Removing or replacing them breaks nothing. The smoke test only needs **two** articles and **two** papers for its
Previous/Next checks; with fewer it skips that check automatically.

---

## 2. Getting started

### 2.1 Requirements

| Item | Requirement |
| --- | --- |
| Node.js | 22 or newer (CI uses 22; verified locally on 26) |
| Package manager | npm (a `package-lock.json` is committed) |
| Browser | Any modern browser; `npm run smoke` needs a local Chrome |

### 2.2 Commands

```powershell
npm install          # install dependencies
npm run dev          # dev server at http://localhost:4321
npm run build        # production build into dist/
npm run preview      # preview dist/ (port 4321)
npm run check        # Astro + TypeScript type check
npm run smoke        # browser smoke test (preview must be running)
```

Content and data scripts:

```powershell
npm run new-post -- "Article title" [slug]   # scaffold a bilingual article (draft: true)
npm run fetch-repos                          # build-time GitHub snapshot (needs GITHUB_TOKEN)
npm run fetch-visits                         # snapshot-mode visit total (needs Umami variables)
```

> `astro preview` caches the static files it has already read. **Restart preview after every rebuild** or you will keep
> looking at the previous build.

### 2.3 Directory layout

```text
D:\blog
├─ astro.config.mjs        site URL, Markdown plugin chain, thumbnail guard, sitemap
├─ site.config.ts          site identity, giscus identifiers and visit counter
├─ tsconfig.json           strict mode; public/vendor is excluded from type checking
├─ public/
│  ├─ assets/              background, character art, gallery, sample media / models / shaders / files
│  ├─ giscus/giscus.css    giscus theme (coral-on-paper variable mapping)
│  ├─ vendor/basis/        KTX2 transcoder (downloaded only when a .ktx2 texture is used)
│  └─ robots.txt / .nojekyll / favicon
├─ scripts/
│  ├─ smoke.mjs            38 browser smoke checks
│  ├─ new-post.mjs         bilingual article scaffold
│  ├─ fetch-repos.mjs      build-time GitHub snapshot
│  └─ fetch-visits.mjs     snapshot-mode visit total (Umami)
├─ src/
│  ├─ content.config.ts    zod schemas for both collections
│  ├─ content/posts/       articles: <slug>/index.md + index.zh.md
│  ├─ content/papers/      papers: <slug>/paper.md + paper.zh.md
│  ├─ data/
│  │  ├─ resources.json    link shelf entries
│  │  ├─ repos.json        repository snapshot (generated at build time)
│  │  └─ visits.json       fallback visit total (snapshot mode)
│  ├─ layouts/BaseLayout.astro
│  ├─ components/          Stage / Ribbon / SlotGrid / Pager / ListView /
│  │                       ArticleView / PaperView / Comments / LangToggle / Visits
│  ├─ lib/
│  │  ├─ content.ts        content queries, list items, archive grouping, search index
│  │  ├─ format.ts         slug/date/link/plain-text helpers
│  │  ├─ remark-fences.mjs 7 fences → manuscript-frame HTML (build time)
│  │  └─ rehype-frames.mjs code blocks and images → frames (build time)
│  ├─ scripts/
│  │  ├─ app.ts            navigation, lists and search, settings, comments, resources, repositories
│  │  └─ rich.ts           Mermaid / ECharts / 3D / media / lightbox
│  └─ pages/               every route (including /zh mirrors, pagination, RSS, search index)
├─ templates/              copy-ready article and paper templates
└─ docs/                   UI reference docs, 15 design screenshots, legacy single-file prototype
```

---

## 3. Architecture and data flow

### 3.1 Three layers

```text
① Build time (Node / Astro)
   Markdown ──▶ content collections (glob loader + zod) ──▶ remark / rehype plugins
                ├─ remark-math      $…$ / $$…$$
                ├─ remark-fences    7 fences → manuscript-frame HTML
                ├─ rehype-katex     formula rendering
                └─ rehype-frames    code blocks / images → CODE n / FIGURE n frames
   Output: 22 static pages + /search-index.json + /rss.xml + /sitemap-index.xml

② Render time (Astro components, executed once on the server)
   BaseLayout ── Stage (16:9) ── Ribbon / .sys panels
                    ├─ ListView   (4 tabs + slots + archive timeline + search panel)
                    ├─ ArticleView (toc + prose + previous/next + comments)
                    └─ PaperView   (two-column sheet + figure + comments)

③ Run time (browser, progressive enhancement)
   app.ts  ── title menu keys, list switching, search (lazy index), settings, comments, resources
   rich.ts ── lazy import: mermaid / echarts / three / model loaders
```

### 3.2 Why it is split this way

- **Static first** — no database or server; any static host works, and the first paint makes zero search requests
  (the index is fetched only when the Search tab is opened).
- **Heavy libraries on demand** — Mermaid (~680 KB), ECharts (~1.1 MB) and Three.js (~750 KB) are dynamic `import()`s,
  downloaded only when a matching fence exists *and* scrolls into view.
- **Progressive enhancement** — with JavaScript off, articles, papers, the first list page and attachment downloads
  still work; only search, settings and comments degrade.
- **Contract first** — visuals and behaviour are frozen in `docs/UI-SPEC.md` and the design documents; code implements
  the contract, it does not invent it.

### 3.3 Build-time guards

| Guard | Location | Behaviour |
| --- | --- | --- |
| Thumbnail check | `astro.config.mjs` | Warns `[content] …` when an article has no first-line image or a paper has no `figure` |
| Paper rich-content block | `src/lib/remark-fences.mjs` | Drops the 7 fences inside papers and warns `[paper] … fence ignored` |
| Missing asset check | `src/lib/remark-fences.mjs` | Warns when `model` / `audio` / `video` reference files that do not exist |
| Draft leak check | `.github/workflows/ci.yml` | Fails CI if `draft: true` appears anywhere in `dist` |
| Sitemap filter | `astro.config.mjs` | Keeps `/page/2/` and later out of the sitemap |

---

## 4. Routes and URL rules

### 4.1 Real routes (all statically generated)

| Route | Page | Notes |
| --- | --- | --- |
| `/` | Title screen | Background, 7-item menu, live visit counter, Privacy / Credits |
| `/profile/` | Profile | Reader skeleton without tags or comments |
| `/articles/` | Article list | All / Recent / Archive / Search tabs, 4×3 slots |
| `/articles/page/<n>/` | Article pagination | `noindex` from page 2 on; the demo set fits on one page, so this appears once you pass 12 entries |
| `/posts/<slug>/` | Article reader | Toc, language switch, manuscript frames, previous/next, comments |
| `/papers/` | Paper list | Same slot grid, meta line becomes `venue · date` |
| `/papers/page/<n>/` | Paper pagination | Same as above |
| `/papers/<slug>/` | Paper | White two-column sheet: authors, affiliations, abstract, figure, tables, comments |
| `/resources/` | Link shelf | Three columns: preview / card grid / categories and search |
| `/repository/` | Repositories | Account panel and 2×3 cards, all from the build-time snapshot |
| `/guestbook/` | Guestbook | Note on the left, comments on the right (giscus or local thread) |
| `/setting/` | Settings | Four groups of real switches plus local data tools |
| `/privacy/` | Privacy and credits | Third-party domains, local storage, artwork note |
| `/404` | Not found | Error card in the title-screen style |
| `/zh/**` | Chinese mirror | `/zh/`-prefixed lists, articles and papers |

Non-page output: `/rss.xml` (English articles), `/sitemap-index.xml`, `/search-index.json`, `/robots.txt`.

### 4.2 Query parameters

| Parameter | Applies to | Meaning |
| --- | --- | --- |
| `tab` | `/articles/` `/papers/` | `recent` `archive` `search`; omitted means All |
| `q` | same lists, `/resources/` | Search term; `tag:<tag>` or `#<tag>` restricts to a tag |
| `page` | same lists | Search result page (list pagination uses the real `/page/n/` path) |
| `cat` | `/resources/` | Category key: `dev` `design` `type` `reading` `tools` `inspiration` |
| `screen` | `/` only | Legacy deep links (`?screen=articles` → `/articles/`) |

- `?lang=` **does not exist**: the language is decided by the `/zh/` prefix; old `?lang=zh` links are ignored.
- Tag chips always point at `<list>?q=tag%3A<tag>#search`, landing in the Search view with the query already run.

---

## 5. Pages and features

### 5.1 Title screen `/`

- **Anatomy**: `.screen` background (`<picture>` prefers WebP and hides itself on error), a 7-item vertical menu,
  the visit counter box at the top right, and `Privacy · Credits` at the bottom.
- **Keyboard**: `↑` `↓` `←` `→` move the selection (the coral `.selbar` follows), `Enter` opens it; hovering or tabbing
  also moves the selection.
- **Visit counter**: `data-visits` in `Visits.astro` asks a free third-party counter once per browser session (reloads
  reuse the cached figure) and paints a zero-padded 6-digit total, digit by digit with the `vflip` animation.
  `site.config.ts → visitsConfig.provider` picks the source (`visitorbadge` · `busuanzi` · `snapshot`); if the request
  fails, times out or the visitor sends `Do Not Track`, the build-time number from `src/data/visits.json` stays on
  screen and `.v-stamp` says where it came from. With no snapshot at all the box shows `—`.
- **Legacy deep links**: `/?screen=<key>` redirects to the matching route (only for known keys).

### 5.2 Profile `/profile/`

A short introduction on the reader skeleton, without tags or comments. The left column keeps the NO./category card and
an optional table of contents; the footer only has `Back`. The chibi and its speech bubble live here too — the bubble
reads `Ciallo～(∠・ω< )⌒★` and clicking it plays `/assets/audio/Ciallo.mp3` (the same bubble sits on every article).

### 5.3 Lists `/articles/` `/papers/`

All four tabs share one inline data island (`<script id="list-data">`); switching tabs never reloads the page.

| Tab | Content | Notes |
| --- | --- | --- |
| **All** | 4×3 slots, 12 per page | Real pagination at `/page/n/`; newest first |
| **Recent** | latest 6 | Rendered with the same slots, no pager |
| **Archive** | timeline | Vertical line, year/month ticks, dotted entries; papers show `YYYY.MM` and `Paper · author` |
| **Search** | search panel | Input + hint + 12 result cells + its own pager; the other tabs render **no** input at all |

- **Slot rules**: each cell carries a `NO. 01` label, a 16:9 thumbnail, the title, a tag line and `category · date`;
  missing entries become hatched `NO DATA`.
- **Thumbnail**: articles use the first image in the body; papers use `figure`.
- **Header count**: `12 articles · click to read · Esc to go back`; the number is the real entry count, not the cell count.
- **Esc**: returns to the first list page (same as the `Back` button).

### 5.4 Search (list Search tab)

| Item | Rule |
| --- | --- |
| Entry | Search tab only; `⌘K` / `Ctrl+K` / `/` jump here from anywhere (lists switch tab, resources enter search mode, other pages go to `/articles/?tab=search`, and paper pages go to `/papers/?tab=search`) |
| Syntax | Plain words use consecutive substring matching (NFKC + lowercase); multiple words are AND; `tag:design` or `#design` filters by tag |
| Fields | Articles: title, category, date, tags, body. Papers also index authors, affiliations and abstract |
| Not indexed | Code blocks, inline code, maths, HTML tags, image syntax |
| Snippet length | Up to 600 code points per entry |
| Ranking | Title hit > tag hit > body hit, newest first on ties |
| Paging | 12 per page, `‹ Prev / 1 2 / Next ›` when there is more than one page |
| Cap | At most 50 results, with `Showing first 50 of N` |
| Debounce | 150 ms |
| States | `idle` / `loading` (skeleton cells) / `ready` / `error` (with `Retry`, one attempt only) |
| Highlight | `<mark>` inside titles, tags and body snippets |
| URL | Every query is written back to `?tab=search&q=…&page=…#search` so it can be shared |
| Index | `/search-index.json`, requested once per session, only when Search is first opened |

### 5.5 Article reader `/posts/<slug>/`

```text
.sys
├─ .side  ── chibi + NO./category card + toc (only when there are 2+ headings)
└─ .main
   ├─ .main-head  Contents + language switch + “Esc to go back”
   ├─ .r-body     h1 title → category · date · N min read (+ optional updated) → tag chips → rule → prose
   └─ .foot       Back to list · ← Previous · Next →
```

- **Heading levels**: `##` renders as a 24px section heading and joins the toc; `h1` is the article title itself.
- **Cover rule**: the first image in the body is the list thumbnail, and the reader hides it
  (`.r-body > .frame-figure:first-of-type`), so never repeat it below.
- **Reading time**: `words / 220`, minimum 1 minute.
- **Language switch**: `EN | 中` in the top right; both targets are real links, and an untranslated side is greyed out.
  Switching keeps the scroll position.
- **Previous / Next**: strictly follows list order — the first article greys out `Previous`, the last greys out `Next`.
- **Tag chips**: `#design` goes to `/articles/?q=tag%3Adesign#search`.
- **Comments**: at the end of the prose, see [10. Comments](#10-comments).

### 5.6 Paper `/papers/<slug>/`

- **Layout**: a white sheet (`min(1120px, 100%)`) floats above a dim backdrop in a Times-style serif; the title is
  centred, authors carry superscript affiliations, then the affiliation line, tag chips and `venue · year · DOI · NO.`.
  Abstract and Figure 1 sit side by side, and the body is set in two columns (`column-count: 2`).
- **Allowed content**: figures, maths (KaTeX), GFM tables and plain code blocks (warm ink-brown, but **without** the
  manuscript frame, numbering or copy button).
- **Blocked content**: gallery / mermaid / echarts / model / file / audio / video — dropped at build time with a warning.
- **Figure numbering**: write `Figure 1. …` in `figureCaption` yourself; the page never adds another number.
- **Tags**: paper tags also go to `/papers/?q=tag%3A…#search`.
- **Extras**: the `pdf:` field renders a download card after the columns; `extra:` appends paragraphs.
- **Leaving**: `Back to list` always returns to `/papers/`; `Esc` does the same.

### 5.7 Link shelf `/resources/`

Three columns: a "Resource detail" preview with `Visit link` on the left, a card grid in the middle
(3 × 4 = 12 per page), categories and the Search entry on the right.

| Interaction | Behaviour |
| --- | --- |
| Single click | Switches the preview (glyph, name, tag, description, host) |
| Double click / `Visit link` | Opens the resource in a new tab |
| Categories | `All / Development / Design / Typography / Reading / Tools / Inspiration`, each with a count |
| Search | First item in the right column. The input only exists after selecting it (`?tab=search`), with the same `tag:` syntax and 150 ms debounce |
| Empty result | Centred `NOTHING FOUND` + `Try #tool or tag:design.` (cards are not slots, so no `NO DATA`) |
| Copy link | Copies the current resource URL |
| URL | Category writes `?cat=`, search writes `?tab=search`; the two are mutually exclusive |

Data lives in `src/data/resources.json` with the fields `name` `url` `cat` `tag` `glyph` `desc`.

### 5.8 Repositories `/repository/`

- Left: GitHub badge, `@user`, `Sync from GitHub` (toast + reload after the nightly snapshot), `Open profile ↗`, data date.
- Right: 2×3 cards with name, description, language dot, `★ stars` and `updated YYYY.MM.DD`.
- **Source**: `src/data/repos.json`, written at build time by `npm run fetch-repos`. The browser makes no request, so the
  API rate limit is never an issue.

### 5.9 Guestbook `/guestbook/`

- Left: the `❀ A note for visitors` card plus a bottom-aligned counter (28px number + `notes so far`).
- Right: the comments component (`kind="guestbook"`) under the `❀ Messages` heading.
- **Live thread**: the `❀ Messages` block mounts giscus (GitHub Discussions, `Announcements` category) — reading needs
  no account, writing needs a GitHub sign-in. Clear `giscusDefaults` in `site.config.ts` to fall back to the local
  thread (`localStorage`; replies, delete, optional name, 600 characters).
- **Three counter states**: `… checking` → `N notes so far`; if no metadata arrives within 6 seconds it shows
  `— count unavailable` and **never** a misleading 0.

### 5.10 Settings `/setting/`

Four groups, all real, stored in `localStorage["senren_prefs_v1"]`. An inline script applies them before paint to avoid
a flash of the wrong state.

| Group | Item | Values | Effect |
| --- | --- | --- | --- |
| Appearance | Reduce motion | Follow system / On / Off | `html[data-motion]`: disables transitions, card flips and 3D auto-rotate |
| | Reader width | Comfortable / Wide | Body `p`/`li` max width 54em → 72em |
| | Show ribbon | On / Off | Hides the coral title band |
| Reading | Body text size | 90–130% (step 5) | `--reader-scale`, reading pages only |
| | Code line numbers | On / Off | Hides the code gutter |
| | Hide comments | Off / On | Never mounts giscus and hides the comment block |
| Content | External links in a new tab | On / Off | Adds `target="_blank"` + `rel` to external links |
| | Show tag lines on slots | On / Off | Hides tag lines on list slots and readers |
| | Auto-load diagrams and 3D | On / Off | Rich media stays `pending` until the canvas is clicked |
| Data | Visit counter | read-only | Live hit total on the title screen; the snapshot date when a provider is unavailable |
| | Privacy notice | link | Opens `/privacy/` |
| | Export my local data | button | Downloads the preferences JSON |
| | Clear local data | button | Removes preferences, reading positions and local comments |

`Reset all` restores every default immediately. If the browser blocks storage, a warning appears at the top and the
changes only apply to the current visit.

### 5.11 Privacy / 404 / RSS

- `/privacy/`: privacy and credits, including the third-party domain list (`giscus.app`, `github.com`,
  `avatars.githubusercontent.com`, `api.github.com`, `api.visitorbadge.io`) and how local storage is used.
- `/404`: a title-screen style card — `404 / This page is not in the script.` plus `Return to title`.
- `/rss.xml`: RSS 2.0 for English articles; `/sitemap-index.xml` is produced by `@astrojs/sitemap` with pagination excluded.

## 6. Rich-content fence reference

A fence is the only way to write rich content here: set the code block `lang` to one of the keywords and the build step
(`src/lib/remark-fences.mjs`) turns it into a manuscript frame, which `src/scripts/rich.ts` then brings to life.

### 6.0 Common rules

```text
┌─ frame (2px coral border on paper white) ─────────────┐
│ [ FRAME 01 ]  ← .frame-tag sits on the border          │
│ toolbar: title / zoom / Copy source                    │
│ canvas: chart, 3D scene, player or gallery             │
│ caption (optional)                                     │
│ dashed footer: file name · size · download link        │
└────────────────────────────────────────────────────────┘
```

- **Four states**: `data-fence-state="pending | ready | fallback | error"`. Rendered means `ready`; an unsupported
  browser means `fallback`; a broken configuration means `error` with a readable reason.
- **On demand**: Mermaid, ECharts and Three.js are dynamic `import()`s that download when the fence scrolls into view.
  Turning off **Setting → Content → Auto-load diagrams and 3D** keeps them `pending` until the canvas is clicked.
- **Articles only**: every fence belongs to `/posts/<slug>/`. Inside a paper the build drops it (see [5.6](#56-paper-papersslug)).
- **Numbering**: each kind counts independently (`CODE 01`, `FIGURE 02`, `GALLERY 01`…).

### 6.1 CODE and FIGURE (automatic)

Plain code blocks and images are framed automatically; no special `lang` is needed:

````markdown
```ts
const greeting = 'Ciallo';
```

![A quiet room](/assets/gallery/g6.webp "Caption becomes the figure caption.")
````

- **CODE**: warm ink-brown `#332721`, GitHub Dark colours and `data-line` gutters (switchable in settings); `Copy` in the
  top-right corner; more than 200 lines collapses into `Expand · N lines`.
- **FIGURE**: the `title` of `![alt](src "title")` wins as caption, otherwise `alt` is used; clicking opens the lightbox.
- Code blocks and maths are excluded from the search index.

### 6.2 GALLERY

````markdown
```gallery cols=2
/assets/gallery/g2.webp | A warm room with a low table
/assets/gallery/g4.webp | A corridor seen through a doorway
```
````

| Attribute | Default | Notes |
| --- | --- | --- |
| `cols` | `2` | Columns: `1`, `2` or `3` |

Each body line is `image | caption`. All images share one lightbox: click to enlarge, `←` `→` to move, `Esc` to close,
a `2 / 4 · caption` counter and `Open original ↗`.

### 6.3 MERMAID

````markdown
```mermaid height=280
flowchart LR
  A[Write Markdown] --> B[git push] --> C[Build] --> D[Publish]
```
````

| Attribute | Default | Notes |
| --- | --- | --- |
| `height` | auto | Minimum canvas height |
| `aria` / `caption` | `Mermaid diagram` | Accessible name |
| `source` | `—` | "Data source" text in the footer |

- Uses the paper palette (coral lines, paper background) rather than the Mermaid default theme.
- The toolbar offers `− / +` zoom (**40%–200%**, buttons disable at the limits) and `Copy source`; double-click resets to 100%.
- A syntax error falls back to showing the source instead of a blank box.

### 6.4 ECHARTS

````markdown
```echarts height=320 title="Monthly visits" source="local analytics"
{
  "xAxis": { "type": "category", "data": ["Jan", "Feb", "Mar"] },
  "yAxis": { "type": "value" },
  "series": [{ "type": "line", "smooth": true, "areaStyle": {}, "data": [120, 200, 260] }]
}
```
````

| Attribute | Default | Notes |
| --- | --- | --- |
| `height` | `360` | Canvas height in px |
| `title` | `Data chart` | Toolbar title and `aria-label` |
| `source` | `—` | Data source shown in the footer |

- The body must be a valid ECharts `option` as JSON; colours are swapped for the paper palette (six-colour ramp, dark
  brown text).
- **Type allow-list**: `line` `bar` `pie` `scatter` `gauge` `radar` `heatmap` `graph`. Anything else falls back with a
  message instead of pulling in an unknown chart implementation.
- Renders on first visibility and calls `resize()` when the container changes.
- Invalid JSON falls back to showing the source.

### 6.5 MODEL (3D)

````markdown
```model src=/assets/model/sample-cube.glb poster=/assets/gallery/g6.webp alt="A coral cube" height=380 auto-rotate=true
```
````

| Attribute | Default | Notes |
| --- | --- | --- |
| `src` | required | Model URL; the format comes from the extension, `format=` overrides it |
| `format` | from `src` | `glb` `gltf` `obj` `fbx` `stl` `ply` `dae` `3mf` |
| `mtl` | — | OBJ material library |
| `texture` | — | First texture (see below) |
| `env` / `hdri` | — | `.hdr` / `.exr` environment lighting (PMREM) |
| `vert` / `frag` / `shader` | — | Custom GLSL; `shader=` is shorthand for a fragment shader only |
| `poster` | — | Placeholder shown before the model is ready |
| `alt` / `title` | `3D model` | Toolbar title and accessible name |
| `height` | `420` | Canvas height in px |
| `auto-rotate` | `false` | Auto-rotation is skipped when reduced motion is on |

**Interaction**: drag to rotate, wheel to zoom; focus the canvas for arrow-key rotation, `+`/`-` to zoom and `R` to reset;
the `Reset` button restores the saved state. Rendering pauses when the canvas leaves the viewport.

**Textures (more than one)**: `texture=` is the first slot, and every body line adds another:

````markdown
```model src=/assets/model/sample-cube.obj vert=/assets/shaders/paper-waves.vert frag=/assets/shaders/paper-weave.frag height=360
/assets/gallery/g4.webp
/assets/gallery/g2.webp | name=mask srgb=false wrap=repeat
```
````

| Slot | Shader uniform |
| --- | --- |
| First texture | `uMap` |
| Second onwards | `uMap2`, `uMap3`, … |
| Any slot with `name=mask` | Also exposes `uMask` (first letter capitalised; `name=uMask` is used verbatim) |
| All slots | `uMapCount` (usable textures), `uHasMap` (0/1) |

Per-slot options: `srgb=false` (keeps masks/normals linear), `wrap=repeat|mirror` (clamp by default), `flipY=false`.

**Supported formats**

| Kind | Extensions | Notes |
| --- | --- | --- |
| Mesh | `glb` `gltf` `obj` `fbx` `stl` `ply` `dae` `3mf` | Every loader is a lazy `import()` |
| Texture | `png` `jpg` `jpeg` `webp` `avif`, `ktx2` | KTX2 uses the transcoder in `public/vendor/basis/` |
| Environment | `hdr` `exr` | Converted to PMREM and used as `scene.environment` |

**Shader contract**: you get `uTime` (seconds), `uResolution` (vec2), `uColor` and the texture uniforms above. With only
`frag=` the built-in vertex shader is used; with only `vert=` a flat colour fragment shader is used. A custom shader
replaces the model materials. See `public/assets/shaders/paper-waves.*` (one texture) and `paper-weave.frag` (two).

**Degradation**: no WebGL → `fallback` with a download link; unknown format → `error` listing the supported ones;
missing files → build-time warning.

### 6.6 FILE

````markdown
```file src=/assets/files/reading-list.pdf name="Reading list (PDF)"
```
````

A download card with an icon, file name, `size · extension` and `Download ↓`. The size is the real file size measured at
build time; it is a plain `<a download>`, so it works without JavaScript.

### 6.7 AUDIO

````markdown
```audio title="Paper chord" caption="Three sine tones, faded in and out."
/assets/media/paper-chord.mp3
/assets/media/paper-chord.ogg | audio/ogg
```
````

| Attribute | Default | Notes |
| --- | --- | --- |
| `title` | `Audio track` | Toolbar title |
| `caption` | — | Text under the player |
| `src` | — | Shorthand for a single source |
| `loop` / `muted` | `false` | Boolean attributes, write `true` to enable |

One source per body line; the MIME type after `|` is optional and otherwise inferred from the extension
(mp3 / ogg / oga / opus / wav / m4a / aac / flac / weba / webm). The toolbar shows de-duplicated format badges (`MP3 · OGG`).

### 6.8 VIDEO

````markdown
```video title="Quiet motion" poster=/assets/media/quiet-motion-poster.webp height=380 caption="Six seconds, encoded twice."
/assets/media/quiet-motion.mp4 | video/mp4
/assets/media/quiet-motion.webm | video/webm
```
````

| Attribute | Default | Notes |
| --- | --- | --- |
| `poster` | — | Cover frame, shown only before playback |
| `height` | auto | Maximum canvas height |
| `title` / `caption` | — | Same as audio |
| `src` / `loop` / `muted` | — | Same as audio |

Supports `mp4` `m4v` `webm` `ogv` `mov` `mkv` (MIME inferred). The player has native controls, `playsinline` and
`preload="metadata"`.

### 6.9 Shared media and lightbox behaviour

- **One at a time**: starting any audio or video pauses the others.
- **Nothing playable**: the frame switches to `fallback`, tells the reader to use the download links, and keeps them all.
- **Never autoplay**: no `autoplay` attribute, no hijacking of user gestures.
- **Lightbox keys**: `Esc` closes and returns focus to the thumbnail, `←` `→` move, `Open original ↗` opens the full image.

---

## 7. Writing content

### 7.1 Creating an article

```powershell
npm run new-post -- "A Field Guide to Quiet Pages" quiet-pages
```

The script creates:

```text
src/content/posts/<slug>/
├─ index.md      English (draft: true)
├─ index.zh.md   Chinese
└─ assets/       images specific to this article (optional)
```

You can also copy [templates/post/](templates/post/) into `src/content/posts/<slug>/` and rename the files.

### 7.2 Article frontmatter

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `title` | ✅ | string | Used in lists, `<title>` and Open Graph |
| `date` | ✅ | date | `YYYY-MM-DD`; drives ordering and the archive |
| `description` | — | string | Meta description / RSS summary |
| `summary` | — | string | Longer summary, falls back to `description` |
| `updated` | — | date | Renders `· updated YYYY.MM.DD` |
| `category` | — | string | Defaults to `Article`; also drives the ribbon label |
| `tags` | — | string[] | Slot tag line, tag chips and search tags |
| `cover` | — | string | Reserved; the list thumbnail still comes from the first body image |
| `draft` | — | boolean | `true` keeps it out of lists, search and RSS |

### 7.3 Paper frontmatter

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `title` | ✅ | string | Paper title |
| `date` | ✅ | date | Ordering and year |
| `abstract` | — | string | Abstract paragraph + search index |
| `authors` | — | array | Either strings or `{ name, affil: [1], corresponding }` |
| `affiliations` | — | array | Either strings or `{ id, name, dept, country }` |
| `venue` / `venueType` | — | string | Meta line `Venue · Type · Year` |
| `year` / `doi` | — | number / string | Metadata |
| `tags` / `keywords` | — | string[] | `keywords` is used when `tags` is empty |
| `updated` | — | date | Shows `· updated …` |
| `figure` / `figureCaption` | — | string | List thumbnail, Abstract figure and its caption |
| `pdf` | — | string | Download card after the columns |
| `extra` | — | string[] | Extra paragraphs after the columns |
| `draft` | — | boolean | Same as articles |

### 7.4 Bilingual rules

| Item | Rule |
| --- | --- |
| Files | Articles `index.md` / `index.zh.md`; papers `paper.md` / `paper.zh.md`, in the same folder |
| URLs | English `/posts/x/`, Chinese `/zh/posts/x/`; both are indexable and cross-linked with `hreflang` |
| Missing translation | A single language still publishes; the other switch button is greyed out |
| Granularity | Translate the whole piece; keep `date` aligned (ordering prefers English) |
| Switch position | Top right of readers and papers; scroll position is preserved |

### 7.5 Thumbnail rules

1. The **first line** of an article body must be `![alt](/path.webp)`; it is cropped to 16:9 for the slot.
2. The reader hides that image, so never repeat it below.
3. Papers use the `figure:` field instead (it does not have to be the first line).
4. Missing thumbnails print `[content] … has no first-line image thumbnail` and render a `NO DATA` slot.

### 7.6 Where assets live

| Asset | Location | Notes |
| --- | --- | --- |
| Gallery | `public/assets/gallery/*.webp` | g2 / g4 / g6 / g8 / g10, each with a jpg fallback |
| Background and character art | `public/assets/background.png`, `Tomotake Yoshino.png` (plus `.webp`) | served through `<picture>` |
| Media | `public/assets/media/` | sample audio, video and poster |
| Greeting sound | `public/assets/audio/Ciallo.mp3` | played when the chibi's speech bubble is clicked |
| 3D | `public/assets/model/` | glb, obj + mtl, stl, ply |
| Shaders | `public/assets/shaders/` | plain `.vert` / `.frag` text |
| Attachments | `public/assets/files/` | PDFs and other downloads |
| Per-article images | `src/content/posts/<slug>/assets/` | the scaffold creates the folder |

Reference shared assets as `/assets/...`: `public/` is the site root.

**Media inside the entry folder (recommended).** One article or paper is one folder: both
Markdown files plus the images, video, audio, models, shaders and attachments that belong to it.

```text
src/content/posts/winter-notebook/
├─ index.md
├─ index.zh.md
├─ cover.webp
└─ assets/detail.webp
```

- Reference it **relatively**: `![](./cover.webp)`, a `video` fence whose body is `./motion.mp4`,
  or `` ```model src=./cube.glb ``.
- At build time `contentMedia()` in `astro.config.mjs` copies every non-Markdown file of the entry
  folder (sub-folders included) to `dist/posts/<slug>/` and `dist/zh/posts/<slug>/`, so
  `/posts/<slug>/cover.webp` resolves on the published site as well.
- `npm run dev` never runs that build hook, so the same integration also installs a Vite middleware
  that streams those files straight from `src/content/…` — nothing 404s while writing.
- Relative paths keep the same Markdown working in the local preview tool in `preview/`, with no
  rewriting to absolute URLs.

### 7.7 Before publishing

```powershell
npm run check      # types and schemas
npm run build      # prints thumbnail / asset / paper-fence warnings
npm run preview    # look at it
npm run smoke      # 38 automated checks
```

---

## 8. Sample templates

`templates/` holds complete copy-ready templates (they are outside `src/`, so they never build and never appear on the site):

| File | Purpose |
| --- | --- |
| [templates/post/index.md](templates/post/index.md) | English article template with all 7 fences |
| [templates/post/index.zh.md](templates/post/index.zh.md) | Chinese article template |
| [templates/paper/paper.md](templates/paper/paper.md) | English paper template: author/affiliation objects, table, code |
| [templates/paper/paper.zh.md](templates/paper/paper.zh.md) | Chinese paper template |

Copy one into a new article:

```powershell
New-Item -ItemType Directory src\content\posts\my-slug
Copy-Item templates\post\index.md    src\content\posts\my-slug\index.md
Copy-Item templates\post\index.zh.md src\content\posts\my-slug\index.zh.md
# edit title / date / tags, then set draft to false
```

Copy one into a new paper:

```powershell
New-Item -ItemType Directory src\content\papers\my-paper
Copy-Item templates\paper\paper.md    src\content\papers\my-paper\paper.md
Copy-Item templates\paper\paper.zh.md src\content\papers\my-paper\paper.zh.md
```

### 8.1 Minimal article

````markdown
---
title: "A Field Guide to Quiet Pages"
description: "One sentence for meta and RSS."
date: 2026-01-01
category: Design
tags: [interface, minimalism]
---

![A quiet room](/assets/gallery/g2.webp)

Opening paragraph.

## First section

Body text.
````

### 8.2 Minimal paper

````markdown
---
title: "Paper Title In Title Case"
date: 2026-01-01
abstract: "One paragraph."
venue: Preprint
figure: "/assets/gallery/g6.webp"
figureCaption: "Figure 1. What the figure shows."
authors:
  - name: "Ada Example"
    affil: [1]
affiliations:
  - id: 1
    name: "Example University"
---

## Introduction

Two-column body.
````

### 8.3 Fence snippets

Ready-to-copy snippets for each fence live in [6. Rich-content fence reference](#6-rich-content-fence-reference). A full
worked example is [`src/content/posts/rich-content-sampler/index.md`](src/content/posts/rich-content-sampler/index.md)
(online at `/posts/rich-content-sampler/`), which puts all 7 fences, the automatic CODE/FIGURE frames and maths on one page.

---

## 9. Configuration

### 9.1 `site.config.ts` (single source of site identity)

```ts
export const siteConfig = {
  name: 'airy1236',
  title: 'airy1236',
  tagline: 'personal study only',
  description: '…',
  url: 'https://airy1236.github.io',
  author: 'airy1236',
  githubUser: 'airy1236',
  githubProfile: 'https://github.com/airy1236',
  giscus: {
    repo: import.meta.env.PUBLIC_GISCUS_REPO || giscusDefaults.repo,
    repoId: import.meta.env.PUBLIC_GISCUS_REPO_ID || giscusDefaults.repoId,
    category: import.meta.env.PUBLIC_GISCUS_CATEGORY || giscusDefaults.category,
    categoryId: import.meta.env.PUBLIC_GISCUS_CATEGORY_ID || giscusDefaults.categoryId
  }
} as const;
```

`giscusDefaults` (same file) holds the public identifiers of
`airy1236/airy1236.github.io` — repository `R_kgDOWFBldA`, `Announcements` category
`DIC_kwDOWFBldM4DMi2h` — so comments work on a fresh clone with no `.env`. Clear those four values to fall back to the
local browser-only thread; env vars always win over the defaults, so a fork only needs `PUBLIC_GISCUS_*`.

When you change the site identity, usually update three places: `site.config.ts` (name/author/GitHub),
`site` in `astro.config.mjs`, and the Sitemap URL in `public/robots.txt`.

### 9.2 Environment variables (`.env`, see `.env.example`)

| Variable | Purpose |
| --- | --- |
| `PUBLIC_GISCUS_REPO` | `owner/repo`; unset means the repository baked into `site.config.ts` |
| `PUBLIC_GISCUS_REPO_ID` | repository ID from giscus |
| `PUBLIC_GISCUS_CATEGORY` | discussion category name (default `Announcements`) |
| `PUBLIC_GISCUS_CATEGORY_ID` | category ID |

CI uses additional build-time variables: `GITHUB_TOKEN`, `GITHUB_USER`, and — only for the `snapshot` visit provider —
`UMAMI_WEBSITE_ID` + `UMAMI_API_KEY` (Cloud), or `UMAMI_SHARE_ID` / `UMAMI_TOKEN` (self-hosted), optionally with `UMAMI_URL`.

### 9.3 `astro.config.mjs`

| Setting | Value | Notes |
| --- | --- | --- |
| `site` | `https://airy1236.github.io` | Base for canonical URLs, RSS and sitemap |
| `trailingSlash` | `always` | Every URL ends with `/`, avoiding duplicate content |
| `build.format` | `directory` | Emits `x/index.html` |
| `integrations` | sitemap + thumbnail guard | The guard checks missing thumbnails during the build |
| `markdown.remarkPlugins` | `remarkMath`, `remarkFences` | Maths + the 7 fences |
| `markdown.rehypePlugins` | `rehypeKatex`, `rehypeFrames` | KaTeX + code/image frames |
| `shikiConfig` | `github-dark`, `wrap: false` | Code theme and no wrapping |

### 9.4 Theme variables

Design tokens live in `src/styles/legacy.css` (the skeleton extracted verbatim from the prototype) and
`src/styles/site.css` (incremental overrides): `--coral*`, `--paper`, `--line`, `--ink`, `--reader-scale` and friends.
Recolouring the site means editing those variables.

---

## 10. Comments

Comments are live: `airy1236/airy1236.github.io` → **Announcements**, rendered through giscus and themed by
`public/giscus/giscus.css`. One discussion per `pathname`, so every article, paper and the guestbook has its own thread.

### 10.1 What the page does

- `Comments.astro` renders a `data-giscus` container carrying every option; `app.ts` builds the official
  `<script src="https://giscus.app/client.js">` from those `data-*` attributes and appends it once per page.
- **Options** (`giscusOptions` in `site.config.ts`): `mapping: 'pathname'`, `strict: false`,
  `reactionsEnabled: true`, `emitMetadata: true`, `inputPosition: 'bottom'`. Emitting metadata stays on because
  `bootGiscusMetadata()` reads `totalCommentCount` from that `postMessage` to drive the guestbook counter.
- **Language**: `en` on English pages, `zh-CN` under `/zh/…`.
- **Theme**: `data-theme="https://<site>/giscus/giscus.css"` — a custom theme, not a built-in one, so the thread
  inherits the coral-on-paper palette, the 2px corners and the serif author names.
- **Lazy and optional**: the frame loads with `loading="lazy"` when you scroll near it, and
  **Setting → Reading → Hide comments** stops it from mounting at all.

### 10.2 Fallback thread

Clear `giscusDefaults` in `site.config.ts` (or leave the whole file alone and set every `PUBLIC_GISCUS_*` to nothing)
and the local thread comes back: `localStorage["senren_comments_v1"]`, two reply levels, delete, optional nickname,
600 characters, readers show `stored in this browser`, and the guestbook counter reads the local count.

### 10.3 Pointing a fork at its own repository

1. Enable **Discussions** on your repository and install the [giscus App](https://github.com/apps/giscus).
2. Open <https://giscus.app>, pick the repository and a category with the **Announcements** type (giscus recommends it:
   new discussions are then created only by maintainers and the giscus bot), and copy `repoId` / `categoryId`.
3. Either edit `giscusDefaults` in `site.config.ts` or define the four `PUBLIC_GISCUS_*` variables in CI
   (**Settings → Variables**); env wins.
4. `public/giscus/giscus.css` stays where it is — keep `siteConfig.url` correct, because the theme URL is absolute.

### 10.4 Counter states

| State | Trigger | Display |
| --- | --- | --- |
| `checking` | giscus configured, waiting for `postMessage` metadata | `…` + `checking` |
| `ready` | `discussion` event with `totalCommentCount` | `N` + `notes so far` |
| `unavailable` | nothing within 6 seconds / network failure | `—` + `count unavailable` (**never** 0) |

### 10.5 What it deliberately cannot do

giscus owns its DOM inside the iframe, so this site cannot inject elements. Three-level nesting, `↳ Name` badges,
`− Hide replies`, custom pagination and a `N notes · M threads` counter are therefore out of scope — known differences,
not defects.

---

## 11. Build-time data and assets

### 11.1 Repository snapshot `src/data/repos.json`

```json
{
  "updated": "2026.12.03",
  "repos": [
    { "name": "quiet-pages", "desc": "…", "lang": "CSS", "stars": 64, "updated": "2026.11.20", "url": "https://github.com/…" }
  ]
}
```

`npm run fetch-repos` reads `api.github.com/users/<user>/repos?sort=updated&per_page=12`. On failure it **keeps the
previous snapshot** and warns, so the build never breaks. The repository ships with 6 sample entries.

### 11.2 Visitor counter `visitsConfig` + `src/data/visits.json`

The counter on the title screen is driven by `visitsConfig` in `site.config.ts`:

| `provider` | What the box shows | Needs a key? |
| --- | --- | --- |
| `visitorbadge` (default) | Live hit total from `api.visitorbadge.io` — one request per browser session | No |
| `snapshot` | The number frozen in `src/data/visits.json` (built from Umami's unique visitors) | Yes, an Umami API key in CI |
| `busuanzi` | Live total from `busuanzi.ibruce.info` (`site_uv`, de-duplicated by IP) | No — but the service was down (502) whenever it was tested |

**Why the default is the badged counter**: it is the only free source here that needs no account, no key and no
build step — it answers on the first page load. It counts *hits*, not people, so `bootVisits()` asks it once per browser
session and caches the figure in `sessionStorage`: reloads and page-to-page navigation reuse it instead of inflating it.
`namespace` names the counter bucket, `timeoutMs` caps the request, and `Do Not Track` skips it entirely.

**Daily reset at 00:00**

The public badge has no reset API, so the counter **rotates its bucket** instead: `src/data/visits.json` holds a `bucket`
date, `Visits.astro` asks the counter for `<namespace>/<bucket>`, and a brand-new bucket starts at 0. Every night at
00:00 Asia/Shanghai, `.github/workflows/reset-visits.yml` runs `scripts/reset-visits.mjs`, which rewrites that date; the
commit it pushes triggers the Pages deploy, so the corner box reads "visitors today". Nothing is destroyed — yesterday's
bucket simply stops being read. The cron is `0 16 * * *` (16:00 UTC = 00:00 UTC+8); set `RESET_TIMEZONE` to move it, and
the workflow can also be run by hand from the Actions tab.

**Umami runs alongside, for the author**

`BaseLayout.astro` also ships the Umami tracker (`<script defer src="https://cloud.umami.is/script.js"
data-website-id="…" data-do-not-track="true">`) on every page, so the dashboard shows real unique visitors, referrers and
top pages. It is independent of the box in the corner: set `umami.websiteId` to `''` to drop the tracker, and it never
feeds the displayed number by itself.

**Showing Umami's unique visitors instead**

The tracker can only write; reading a total needs the Cloud API. `scripts/fetch-visits.mjs` does that at build time
(`x-umami-api-key`, falling back to `Authorization: Bearer`), so no key ever reaches the browser:

1. <https://cloud.umami.is> → **Settings → API keys** → create a key (shown once).
2. Repository **secrets**: `UMAMI_WEBSITE_ID`, `UMAMI_API_KEY` (optionally `UMAMI_URL`, `UMAMI_METRIC=pageviews`).
3. Set `visitsConfig.provider` to `'snapshot'` and run **Actions → Refresh visit snapshot → Run workflow**; the hourly
   schedule keeps it current afterwards, committing only when the number moved.

If that key is rejected (Umami answers `401 Invalid API key`), the fetch writes an error state and the counter keeps
showing `—` rather than a made-up number — the badge provider above is the no-key fallback.

The shipped file starts empty (`{ "total": null, "status": "empty" }`), so the box shows `—` and `waiting for first
sync` until the first successful fetch; `npm run fetch-visits` writes `status: "error"` when the API is unreachable.

### 11.3 Nightly rebuild

`.github/workflows/deploy.yml` runs at **03:17 UTC** every night: it refreshes the repository snapshot, rebuilds and
deploys, so repository numbers can be up to 24 hours old. The visitor total is refreshed separately by
`.github/workflows/refresh-visits.yml`, which runs **hourly** and only commits (therefore only triggers a deploy) when
the number actually moved.

### 11.4 Image and media optimisation

| Asset | Before | After |
| --- | --- | --- |
| `background` | 2.1 MB PNG | 167 KB WebP (PNG fallback kept) |
| Character art | 1.5 MB PNG | 90 KB WebP |
| Five gallery images | ~1.6 MB JPG | ~480 KB WebP |

- The background and character art use `<picture>` (WebP first, PNG fallback); a failed background gets `.is-missing` so
  no broken image shows.
- Gallery and article images use `loading="lazy"` and `decoding="async"`.
- The sample media is small on purpose: mp3 59 KB / ogg 14 KB, mp4 80 KB / webm 18 KB.
- Sample models: glb 856 B, obj 1.1 KB, stl 1.7 KB, ply 373 B. The KTX2 transcoder (~585 KB) downloads only when a
  `.ktx2` texture is actually used.

---

## 12. Deployment

### 12.1 GitHub Pages (user site)

The project is configured for the **user site** `https://airy1236.github.io/` (repository name `airy1236.github.io`).
In **Settings → Pages**, pick **GitHub Actions** as the source; `deploy.yml` publishes on every push to `main`, on the
nightly schedule and on manual dispatch.

### 12.2 Publishing under a project path (e.g. `/blog/`)

Three things must change together, otherwise links and assets 404:

1. `astro.config.mjs`: set `site: 'https://<user>.github.io/blog'` and add `base: '/blog'`.
2. Prefix internal absolute links and `public/` asset URLs with `import.meta.env.BASE_URL` (they currently assume `/`).
3. Update the Sitemap URL in `public/robots.txt` and `url` in `site.config.ts`.

### 12.3 Workflows

| File | Trigger | What it does |
| --- | --- | --- |
| `.github/workflows/ci.yml` | pull request / manual | `npm ci` + `npm run build` + fails if `draft: true` leaked into `dist` |
| `.github/workflows/deploy.yml` | push to `main` / daily 03:17 UTC / manual | snapshots → build → upload and deploy to Pages |

### 12.4 Local acceptance checklist

```powershell
npm ci
npm run check         # 0 errors / 0 warnings / 0 hints
npm run build         # 22 pages, no [content]/[paper]/[model]/[audio] warnings
npm run preview       # in another terminal
npm run smoke         # all 38 checks pass
```

---

## 13. Testing and acceptance

### 13.1 Three commands

| Command | Covers |
| --- | --- |
| `npm run check` | Astro templates + TypeScript types + content schemas |
| `npm run build` | 22 static pages, build-time guard warnings, output integrity |
| `npm run smoke` | Real browser (local Chrome) behaviour, 38 checks |

### 13.2 What smoke covers (38 checks)

| Group | Checks |
| --- | --- |
| Routes (18) | `/`, `/profile/`, `/articles/`, `/papers/`, `/zh/papers/`, `/posts/quiet-pages/`, `/posts/rich-content-sampler/`, `/papers/mining-attribute-subspaces/`, `/resources/`, `/repository/`, `/guestbook/`, `/setting/`, `/privacy/`, `/zh/articles/`, `/zh/posts/quiet-pages/`, `/zh/papers/mining-attribute-subspaces/`, `/rss.xml`, `/search-index.json` |
| Navigation and lists | Title-screen arrow keys, Previous/Next order, archive timeline |
| Search | Tag query, `⌘K` / `/` focus, `<mark>` highlighting, URL write-back |
| Rich content | All fences render, Mermaid zoom below 100%, rich media on demand (loads only after a click when auto-load is off) |
| 3D | All 7 model frames `ready`, format sequence, 2 textured, 2 with shaders, the two-texture slot and badge |
| Visit counter | `data-visits` provider attribute, six zero-padded digits or the `—` fallback |
| Comments | giscus script carries repo / repo-id / category / `pathname` mapping / custom theme URL, `<code>zh-CN</code>` under `/zh`, and the local form stays out of the way |
| Media | Real audio/video playback (`currentTime` advances, `videoWidth > 0`), two sources each, poster |
| Other | Paper figure caption and tag links, resource search mode, settings persistence, local guestbook, language switch, resource filter, legacy deep link, 404 |

### 13.3 Manual walkthrough

- **Viewports**: check 1600×900, 1280×720 and 1920×1080 for horizontal overflow and frames escaping the reader.
- **Keyboard**: navigate title → list → article → `Esc` back using only the keyboard, then try `⌘K`, `Esc` and the
  lightbox arrows.
- **Bilingual**: switch any article between EN and 中文 and confirm the prose, toc, previous/next and tags all follow.
- **Settings**: toggle each switch, reload, and confirm the preference persists and the page really changes.

---

## 14. Troubleshooting

**Content changes do not show up?**
`astro preview` caches the static files it has read; restart it after a rebuild. Markdown compilation is cached in
`.astro/` and `node_modules/.astro/data-store.json`, so after changing a remark/rehype plugin, delete both and rebuild.

**Why does a Mermaid / 3D / audio fence inside a paper not render at all?**
That is the design constraint (D26 + D30). The build drops it and prints `[paper] "audio" fence ignored`. Move it to an
article.

**Build says `[content] … has no first-line image thumbnail`?**
The first line of the article body is not an image. The thumbnail comes from that line, and the reader hides it, so add
one.

**`sharp` reports `VipsJpeg: premature end of JPEG image`?**
That source file is truncated. Convert with `sharp(src, { failOn: 'none' })` or replace the image.

**Build warns that some chunks are larger than 500 kB?**
Mermaid, ECharts, Three.js and elk are separate on-demand chunks. It is a size notice, not a first-paint problem.

**A 3D frame stays empty?**
Check in order: WebGL support, whether **Auto-load diagrams and 3D** is off (then click the canvas), a console error about
an unsupported format, and a 404 on the model URL.

**`.ktx2` textures fail to load?**
Make sure `public/vendor/basis/basis_transcoder.js` and `.wasm` exist (they are copied to `dist/vendor/basis/`).

**The giscus thread never appears?**
Check that **Setting → Reading → Hide comments** is off, that the page has a `[data-giscus]` container
(`Comments.astro`), and that `giscusDefaults` in `site.config.ts` still holds a public repository with **Discussions**
enabled, the giscus App installed and a matching category ID. A wrong `categoryId` yields an empty frame, not an error.

**`Get-Content` shows garbled Chinese in PowerShell?**
PowerShell 5.1 reads UTF-8 as ANSI. The file is fine; use `node` or VS Code to inspect it.

**`npm run smoke` fails with `ERR_CONNECTION_REFUSED`?**
Start `npm run preview` in another terminal and confirm `http://localhost:4321/` responds before running smoke.

---

## 15. Known limits and licensing

| Limit | Notes |
| --- | --- |
| Desktop only | The 16:9 stage scales, so text gets small in small windows; there is no mobile layout (D01/D13) |
| Artwork licence | Background and character art in `public/assets/` come from *Senren\*Banka*; **personal, non-commercial study only**, used at your own risk. Replace the same file names with your own art (C-04) |
| giscus DOM | GitHub owns the iframe DOM, so only colours and typography can be matched; no three-level nesting or custom pagination (C-01) |
| Local comments | Without giscus, notes live in the current browser only |
| Visit numbers | A public hit counter: it grows on every title-screen load, so treat it as page views rather than unique readers |
| Search | Consecutive substring matching — no tokenisation, pinyin or fuzzy spelling |
| Paper rich content | Only figures, maths, tables and code; everything else is dropped |

---

## Appendix A · Fence cheat sheet

| Fence | Required | Common options | Body | Notes |
| --- | --- | --- | --- | --- |
| `gallery` | at least one image | `cols=1\|2\|3` | `url \| caption` | shared lightbox |
| `mermaid` | DSL | `height` `aria` `source` | Mermaid DSL | zoom 40–200% |
| `echarts` | JSON option | `height` `title` `source` | ECharts option | 8-type allow-list |
| `model` | `src` | `format` `mtl` `texture` `env` `vert` `frag` `poster` `alt` `height` `auto-rotate` | `url \| key=value` extra texture slots | 8 mesh formats, KTX2 |
| `file` | `src` | `name` | — | size measured at build time |
| `audio` | at least one source | `title` `caption` `src` `loop` `muted` | `url \| mime` | one plays at a time |
| `video` | at least one source | same as audio + `poster` `height` | `url \| mime` | `playsinline` |
| any other `lang` | — | — | code | becomes `CODE n` |
| `![alt](src "cap")` | — | — | image | becomes `FIGURE n` |

---

## Appendix B · File index

| File | Purpose |
| --- | --- |
| `astro.config.mjs` | Site URL, Markdown plugin chain, sitemap, thumbnail guard |
| `site.config.ts` | Site identity, giscus identifiers, visit counter |
| `src/content.config.ts` | zod schemas and glob loaders for posts / papers |
| `src/lib/remark-fences.mjs` | 7 fences → manuscript frames; paper interception and asset warnings |
| `src/lib/rehype-frames.mjs` | Code blocks / images → `CODE n` / `FIGURE n` |
| `src/lib/content.ts` | Content queries, list items, archive grouping, search index |
| `src/lib/format.ts` | slug parsing, dates, links, Markdown plain text |
| `src/scripts/app.ts` | Title menu, lists and search, settings, comments, resources, repositories |
| `src/scripts/rich.ts` | Mermaid / ECharts / 3D (formats, textures, shaders) / media / lightbox |
| `src/layouts/BaseLayout.astro` | head, meta, preference boot, KaTeX CSS |
| `src/components/Stage.astro` | 16:9 stage and background `<picture>` |
| `src/components/ListView.astro` | Four tabs, slots, archive timeline, search panel |
| `src/components/ArticleView.astro` | Article reader and previous/next |
| `src/components/PaperView.astro` | Two-column paper sheet |
| `src/components/Comments.astro` | giscus or the local thread |
| `scripts/smoke.mjs` | 38 browser smoke checks |
| `scripts/new-post.mjs` | Bilingual article scaffold |
| `scripts/fetch-repos.mjs` | Build-time repository snapshot |
| `scripts/fetch-visits.mjs` | Snapshot-mode visit total (Umami) |
| `templates/` | Copy-ready article and paper templates |
| `docs/UI-SPEC.md`, `docs/screenshots/` | UI reference and 15 design screenshots |
| `docs/legacy/senren-replica.html` | The original single-file prototype (not built) |

