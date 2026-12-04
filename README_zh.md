# airy1236 · 个人站

[English](README.md) | **简体中文**

一个用《千恋＊万花》视觉小说界面语言搭起来的个人网站：16:9 锁定舞台、珊瑚／纸白配色、顶部斜切标题带、
左侧竖排菜单、4×3 槽位网格、全屏阅读页与白纸双栏论文页。内容全部是 Markdown，站点是纯静态的，
**没有任何客户端框架、数据库或服务端请求**。

- **设计真值源**：`C:\Users\m1334\Desktop\personal-site-design`（`design-decisions-ui-v2.md` → `ui-spec-v2.md` → `architecture-v3-ui.md`）
- **技术栈**：Astro 5 ＋ TypeScript ＋ Markdown 内容集合 ＋ 构建期搜索索引；运行时只有两个原生 TS 脚本
- **当前规模**：3 篇演示文章、2 篇演示论文（均中英双语）、18 条资源、22 个静态页面、38 项浏览器冒烟测试
- **内容状态**：仓库只保留演示内容（`rich-content-sampler`、`quiet-pages`、`winter-notebook` 与两篇论文），
  其余草稿已删除；正式内容由你按 [7. 内容写作指南](#7-内容写作指南) 与 [8. 样例模板](#8-样例模板) 自行补充

---

## 目录

- [1. 项目简介](#1-项目简介)
- [2. 快速开始](#2-快速开始)
- [3. 架构与数据流](#3-架构与数据流)
- [4. 路由与 URL 约定](#4-路由与-url-约定)
- [5. 页面与功能详解](#5-页面与功能详解)
- [6. 富内容围栏手册](#6-富内容围栏手册)
- [7. 内容写作指南](#7-内容写作指南)
- [8. 样例模板](#8-样例模板)
- [9. 配置](#9-配置)
- [10. 评论系统](#10-评论系统)
- [11. 构建期数据与素材](#11-构建期数据与素材)
- [12. 部署](#12-部署)
- [13. 测试与验收](#13-测试与验收)
- [14. 常见问题](#14-常见问题)
- [15. 已知限制与版权](#15-已知限制与版权)
- [附录 A · 围栏速查表](#附录-a--围栏速查表)
- [附录 B · 文件索引](#附录-b--文件索引)

---

## 1. 项目简介

### 1.1 它是什么

| 维度 | 说明 |
| --- | --- |
| 形态 | 静态个人站，构建产物是纯 HTML/CSS/JS，可托管在 GitHub Pages、Netlify、任意静态服务器 |
| 内容类型 | **Article**（GFM 文章，支持富内容）与 **Paper**（学术版式论文，白纸双栏）两种 |
| 语言 | 界面全英文；正文英／中双语，靠 URL 前缀 `/zh/` 切换，而不是查询参数 |
| 视觉 | 固定 16:9 舞台，等比缩放；1280×720 与 1920×1080 均无横向溢出 |
| 交互 | 键盘优先：标题页方向键选菜单、阅读页 `Esc` 返回、列表 `⌘K`／`/` 搜索 |

### 1.2 它特意不做什么

- **不做移动端布局**：16:9 舞台等比缩放，小窗口文字会变小（设计决策 D01/D13）。
- **只有一个无 cookie 统计脚本**：页面自发的外发请求只有 Umami 统计（`site.config.ts` 的 `umami.websiteId`，浏览器发 Do Not Track 时完全不加载）；仓库列表仍是构建期快照，页面不碰 `api.github.com`。
- **不引入客户端框架**：没有 React/Vue，交互由 `app.ts`（导航／搜索／设置／评论）和 `rich.ts`（富内容）承担。
- **不做后台**：没有 CMS、登录或数据库；写作＝改 Markdown ＋ `git push`。

### 1.3 设计里最重要的三条规则

1. **列表是槽位，不是卡片流**：Articles／Papers 恒为 4×3 ＝ 12 格，不足补 `NO DATA` 斜纹空槽。
2. **富内容必须带“稿件框”**：所有重内容（代码、图、图集、图表、3D、媒体、附件）都套在同一套框里，
   带编号标签与四态（`pending / ready / fallback / error`）。
3. **论文页只放学术内容**：Figure、公式、GFM 表格、普通代码块；其余围栏在构建期被丢弃。

### 1.4 演示内容清单

仓库刻意只保留少量演示内容，方便你替换成自己的作品：

| 内容 | 位置 | 演示什么 |
| --- | --- | --- |
| A Sampler of Rich Pages | `src/content/posts/rich-content-sampler/` | 7 类围栏 + 公式 + 自动 CODE/FIGURE，一页看全 |
| A Field Guide to Quiet Pages | `src/content/posts/quiet-pages/` | 普通文章排版、目录、双语、标签胶囊 |
| A Winter Notebook | `src/content/posts/winter-notebook/` | 第三篇文章，用来演示列表顺序与上/下一篇 |
| Mining Attribute Subspaces… | `src/content/papers/mining-attribute-subspaces/` | 论文版式：作者/机构上标、Figure、表格 |
| Color as Narrative | `src/content/papers/color-as-narrative/` | 第二篇论文，用来演示论文的上/下一篇 |

删掉或替换它们不会影响任何功能；只要至少保留 2 篇文章和 2 篇论文，`npm run smoke` 里的
上/下一篇检查就仍然成立（少于 2 篇那次检查会自动跳过）。

---

## 2. 快速开始

### 2.1 环境要求

| 项 | 要求 |
| --- | --- |
| Node.js | 22 及以上（CI 用 22，本机在 26 上验证） |
| 包管理器 | npm（仓库内含 `package-lock.json`） |
| 浏览器 | 任意现代浏览器；`npm run smoke` 需要本机安装 Chrome |

### 2.2 常用命令

```powershell
npm install          # 安装依赖
npm run dev          # 开发服务器 http://localhost:4321
npm run build        # 生产构建到 dist/
npm run preview      # 预览 dist/（默认 4321）
npm run check        # Astro + TypeScript 类型检查
npm run smoke        # 浏览器冒烟测试（需要 preview 正在运行）
```

内容与数据相关的脚本：

```powershell
npm run new-post -- "文章标题" [slug]   # 生成双语文章骨架（默认 draft: true）
npm run fetch-repos                     # 构建期抓 GitHub 仓库快照（需 GITHUB_TOKEN）
npm run fetch-visits                    # snapshot 模式抓访问量（需 Umami 变量）
```

> `astro preview` 会缓存已读的静态文件。**重新 `build` 之后要重启 preview**，否则看到的是旧页面。

### 2.3 目录结构

```text
D:\blog
├─ astro.config.mjs        站点地址、Markdown 插件链、缩略图守卫、sitemap
├─ site.config.ts          站点名/作者/GitHub/giscus 标识/访客计数（单一真值源）
├─ tsconfig.json           严格模式；public/vendor 不参与类型检查
├─ public/
│  ├─ assets/              背景、立绘、图集、示例媒体 / 模型 / 着色器 / 附件
│  ├─ giscus/giscus.css    giscus 主题（珊瑚／纸白变量映射）
│  ├─ vendor/basis/        KTX2 转译器（仅在使用 .ktx2 纹理时加载）
│  └─ robots.txt / .nojekyll / favicon
├─ scripts/
│  ├─ smoke.mjs            38 项浏览器冒烟测试
│  ├─ new-post.mjs         新建双语文章骨架
│  ├─ fetch-repos.mjs      构建期 GitHub 仓库快照
│  └─ fetch-visits.mjs     snapshot 模式的访问量（Umami）
├─ src/
│  ├─ content.config.ts    两个内容集合的 zod schema
│  ├─ content/posts/       文章：<slug>/index.md + index.zh.md
│  ├─ content/papers/      论文：<slug>/paper.md + paper.zh.md
│  ├─ data/
│  │  ├─ resources.json    资源库条目
│  │  ├─ repos.json        仓库快照（构建期生成）
│  │  └─ visits.json       访问量兜底快照（snapshot 模式）
│  ├─ layouts/BaseLayout.astro
│  ├─ components/          Stage / Ribbon / SlotGrid / Pager / ListView /
│  │                       ArticleView / PaperView / Comments / LangToggle / Visits
│  ├─ lib/
│  │  ├─ content.ts        内容查询、列表项、归档分组、搜索索引
│  │  ├─ format.ts         slug/日期/链接/摘要工具
│  │  ├─ remark-fences.mjs 7 类围栏 → 稿件框 HTML（构建期）
│  │  └─ rehype-frames.mjs 代码块与图片 → 稿件框（构建期）
│  ├─ scripts/
│  │  ├─ app.ts            导航、列表与搜索、设置、评论、资源库
│  │  └─ rich.ts           Mermaid / ECharts / 3D / 媒体 / 灯箱
│  └─ pages/               所有路由（含 /zh 镜像、分页、RSS、搜索索引）
├─ templates/              可直接复制的文章与论文模板
└─ docs/                   UI 基准文档、15 张设计截图、legacy 单文件原型
```

---

## 3. 架构与数据流

### 3.1 三层结构

```text
① 构建期（Node / Astro）
   Markdown ──▶ content collections（glob loader + zod） ──▶ remark / rehype 插件
                ├─ remark-math      $…$ / $$…$$
                ├─ remark-fences    7 类围栏 → 稿件框 HTML
                ├─ rehype-katex     公式渲染
                └─ rehype-frames    代码块/图片 → CODE n / FIGURE n 稿件框
   产物：50 个静态页 + /search-index.json + /rss.xml + /sitemap-index.xml

② 渲染期（Astro 组件，服务端一次性执行）
   BaseLayout ── Stage（16:9 舞台） ── Ribbon / .sys 面板
                    ├─ ListView（4 标签 + 槽位 + 档案时间轴 + 搜索面板）
                    ├─ ArticleView（目录 + 正文 + 上/下一篇 + 评论）
                    └─ PaperView（白纸双栏 + Figure + 评论）

③ 运行期（浏览器，渐进增强）
   app.ts  ── 标题菜单键盘、列表切换、搜索（懒加载索引）、设置、评论、资源库
   rich.ts ── 按需 import：mermaid / echarts / three / 各模型加载器
```

### 3.2 为什么这样拆

- **静态优先**：没有数据库与服务端，任何静态托管都能跑；首屏零搜索请求，索引只在进入 Search 标签时拉取。
- **重库按需**：Mermaid（约 680 KB）、ECharts（约 1.1 MB）、Three.js（约 750 KB）都是动态 `import()`，
  只有页面里真的出现对应围栏、并且滚动进入视口时才下载。
- **渐进增强**：关掉 JavaScript 后，文章、论文、列表第一页、附件下载仍然可读；只是搜索、设置、评论失效。
- **契约先行**：视觉与行为在 `docs/UI-SPEC.md` 与设计文档里冻结，代码只是实现；改动先改契约再改代码。

### 3.3 关键构建期守卫

| 守卫 | 位置 | 行为 |
| --- | --- | --- |
| 缩略图检查 | `astro.config.mjs` | 文章缺首行图片、论文缺 `figure` 时打印 `[content] …` 告警 |
| 论文富内容拦截 | `src/lib/remark-fences.mjs` | 论文里的 7 类围栏被丢弃并打印 `[paper] … fence ignored` |
| 素材缺失检查 | `src/lib/remark-fences.mjs` | `model` / `audio` / `video` 引用的文件不存在时告警 |
| Draft 泄漏检查 | `.github/workflows/ci.yml` | `dist` 里出现 `draft: true` 就让 CI 失败 |
| sitemap 过滤 | `astro.config.mjs` | 不收录 `/page/2/` 及以后的分页 |

---

## 4. 路由与 URL 约定

### 4.1 真路由（全部静态生成）

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/` | 标题页 | 背景大图 + 7 项菜单 + 实时访客计数 + Privacy / Credits |
| `/profile/` | 个人简介 | 阅读页骨架，无标签、无评论 |
| `/articles/` | 文章列表 | All / Recent / Archive / Search 四个标签，4×3 槽位 |
| `/articles/page/<n>/` | 文章分页 | 从第 2 页起 `noindex`；演示内容只有 1 页，补满 13 条后会自动出现 |
| `/posts/<slug>/` | 文章阅读页 | 目录、双语切换、稿件框、上/下一篇、评论 |
| `/papers/` | 论文列表 | 与文章同一套槽位骨架，信息行换成 `venue · 日期` |
| `/papers/page/<n>/` | 论文分页 | 同上 |
| `/papers/<slug>/` | 论文页 | 白纸双栏：作者、机构、Abstract、Figure、表格、评论 |
| `/resources/` | 资源库 | 三栏：详情预览 / 卡片网格 / 分类与搜索 |
| `/repository/` | 仓库 | 左侧账号 + 2×3 卡片，全部来自构建期快照 |
| `/guestbook/` | 留言板 | 左侧说明与计数，右侧评论（giscus 或本地线程） |
| `/setting/` | 设置 | 4 组真实生效的开关 + 本地数据管理 |
| `/privacy/` | 隐私与版权 | 第三方域名、本地存储、素材说明 |
| `/404` | 404 | 标题页风格的错误卡 |
| `/zh/**` | 中文镜像 | 列表、文章、论文三类的 `/zh/` 前缀版本 |

非页面产物：`/rss.xml`（英文文章 RSS）、`/sitemap-index.xml`、`/search-index.json`、`/robots.txt`。

### 4.2 查询参数

| 参数 | 适用 | 含义 |
| --- | --- | --- |
| `tab` | `/articles/` `/papers/` | `recent` `archive` `search`；缺省为 All |
| `q` | 同上、`/resources/` | 搜索词；`tag:<tag>` 或 `#<tag>` 为标签限定 |
| `page` | 同上 | 搜索结果的页码（列表分页走真实路径 `/page/n/`） |
| `cat` | `/resources/` | 分类键：`dev` `design` `type` `reading` `tools` `inspiration` |
| `screen` | 仅 `/` | 旧版深链兼容（`?screen=articles` → `/articles/`） |

- `?lang=` **不存在**：语言只由 `/zh/` 前缀决定，旧链接里的 `?lang=zh` 会被忽略。
- 标签胶囊统一跳到 `<列表>?q=tag%3A<tag>#search`，直接落在 Search 视图并立即执行一次查询。

---

## 5. 页面与功能详解

### 5.1 标题页 `/`

- **构成**：`.screen` 背景（`<picture>` 优先 WebP，失败时隐藏而不报错）＋ 7 项竖排菜单 ＋ 右上访客计数框 ＋ 右下 `Privacy · Credits`。
- **键盘**：`↑` `↓` `←` `→` 在菜单间移动（选中态由 `.selbar` 珊瑚滑块跟随），`Enter` 进入；鼠标悬停或 Tab 聚焦也会移动选中。
- **访客计数**：`Visits.astro` 上的 `data-visits` 在一个浏览器会话里只向免费第三方计数器要一次总数（刷新复用缓存），
  拿到后逐位翻牌补零到 6 位。数据源由 `site.config.ts` 的 `visitsConfig.provider` 决定（`visitorbadge` / `busuanzi` / `snapshot`）；
  请求失败、超时或访客开启 `Do Not Track` 时，保留 `src/data/visits.json` 里的快照，`.v-stamp` 会写清来源（`live · …` 或 `data as of …`），
  完全没有快照则显示 `—`。
- **旧深链**：`/?screen=<key>` 会被重定向到对应真路由（只对已知 key 生效）。

### 5.2 Profile `/profile/`

个人简介页，复用阅读页骨架但没有标签行、没有评论区。左侧是 NO./分类卡与可选目录，右侧是正文，
底部只有 `Back`。立绘（chibi）与气泡文案在这里常驻 —— 气泡文字是 `Ciallo～(∠・ω< )⌒★`，点击会播放
`/assets/audio/Ciallo.mp3`（同样出现在每篇文章阅读页）。

### 5.3 列表页 `/articles/` `/papers/`

四个标签共用同一份内联数据岛（`<script id="list-data">`），切换不重新请求页面。

| 标签 | 内容 | 说明 |
| --- | --- | --- |
| **All** | 4×3 槽位，12 条/页 | 走真实分页路径 `/page/n/`；条目按日期倒序 |
| **Recent** | 最新 6 条 | 同样用槽位渲染，不显示分页 |
| **Archive** | 时间轴 | 左竖线 + 年/月刻度 + 圆点条目；论文条目右列显示 `YYYY.MM` 与 `Paper · 作者` |
| **Search** | 搜索面板 | 输入框 + 提示 + 12 格结果 + 自己的分页；`All/Recent/Archive` 下**不渲染**输入框 |

- **槽位规则**：每格含 `NO. 01` 编号、16:9 缩略图、标题、标签行、`分类 · 日期`；不足 12 条补斜纹 `NO DATA`。
- **缩略图**：文章取正文第一张图；论文取 `figure` 字段。
- **头部计数**：`12 articles · click to read · Esc to go back`，数字是真实条目数，不是格数。
- **Esc**：回到列表第一页（`Back` 按钮同效）。

### 5.4 搜索（列表页 Search 标签）

| 项 | 规则 |
| --- | --- |
| 入口 | 只在 Search 标签；`⌘K` / `Ctrl+K` / `/` 可从任意页面跳过来（列表页切到标签、资源页进入搜索模式、其它页跳到 `/articles/?tab=search`，在论文页则跳 `/papers/?tab=search`） |
| 语法 | 普通词做连续子串匹配（NFKC + 小写）；多词为 AND；`tag:design` 或 `#design` 限定标签 |
| 字段 | 文章：标题、分类、日期、标签、正文；论文：再加作者、机构、摘要 |
| 不进索引 | 代码块、行内代码、公式、HTML 标签、图片语法 |
| 摘要长度 | 每篇最多 600 个码点 |
| 排序 | 标题命中 > 标签命中 > 正文命中，同分按日期倒序 |
| 分页 | 12 条/页，>1 页时显示 `‹ Prev / 1 2 / Next ›` |
| 上限 | 最多展示 50 条，并提示 `Showing first 50 of N` |
| 去抖 | 150 ms |
| 状态 | `idle`（未输入）/ `loading`（骨架格）/ `ready` / `error`（带 `Retry`，只重试一次） |
| 高亮 | 结果标题、标签、正文片段里的命中词包 `<mark>`；片段来自索引文本 |
| URL | 每次查询写回 `?tab=search&q=…&page=…#search`，可直接分享 |
| 索引 | `/search-index.json`，只在第一次进入 Search 时请求一次，会话内复用 |

### 5.5 文章阅读页 `/posts/<slug>/`

```text
.sys
├─ .side  ── 立绘 + NO./分类卡 + 目录（≥2 个标题才渲染）
└─ .main
   ├─ .main-head  Contents + 语言开关 + “Esc to go back”
   ├─ .r-body     h1 标题 → 分类 · 日期 · N min read（可选 updated）→ 标签胶囊 → 花线 → 正文
   └─ .foot       Back to list · ← Previous · Next →
```

- **标题层级**：正文里的 `##` 渲染为 24px 分节标题并进入目录；`h1` 只用于文章标题本身。
- **封面规则**：正文第一张图是列表缩略图，阅读页会把它隐藏（`.r-body > .frame-figure:first-of-type`），
  所以不要在正文里重复同一张图。
- **阅读时长**：按 `字数 / 220` 估算，最少 1 分钟。
- **语言切换**：右上 `EN | 中`，两个目标都是真链接；缺译时对应按钮置灰不可点。切换会记住滚动位置。
- **Previous / Next**：严格跟随列表顺序——列表第一条的 `Previous` 置灰，最后一条的 `Next` 置灰。
- **标签胶囊**：`#design` 跳到 `/articles/?q=tag%3Adesign#search`。
- **评论**：正文末尾，见 [10. 评论系统](#10-评论系统)。

### 5.6 论文页 `/papers/<slug>/`

- **版式**：暗遮罩上浮起一张白纸（`min(1120px, 100%)`），Times 系衬线；标题居中，作者带上标机构，机构行、标签、`venue · 年 · DOI · NO.`
  依次排列；Abstract 与 Figure 1 并排，正文双栏（`column-count:2`）。
- **允许的内容**：Figure 图、公式（KaTeX）、GFM 表格、普通代码块（暖墨棕底，但**没有**稿件框、编号与复制按钮）。
- **禁止的内容**：gallery / mermaid / echarts / model / file / audio / video —— 构建期直接丢弃并告警。
- **Figure 编号**：`figureCaption` 里自己写 `Figure 1. …`，页面不会再加一个编号。
- **标签**：论文标签同样跳到 `/papers/?q=tag%3A…#search`。
- **附件**：`pdf:` 字段渲染为双栏之后的下载卡；`extra:` 追加补充段落。
- **返回**：右上 `Back to list` 固定回 `/papers/`，`Esc` 同效。

### 5.7 资源库 `/resources/`

三栏布局：左「Resource detail」预览卡 + `Visit link`；中间卡片网格（3 列 × 4 行 = 12 条/页）；右侧分类与 Search 入口。

| 交互 | 行为 |
| --- | --- |
| 单击卡片 | 左侧预览切换（图标、名称、标签、描述、域名） |
| 双击卡片 / `Visit link` | 新标签页打开资源 |
| 分类 | `All / Development / Design / Typography / Reading / Tools / Inspiration`，右侧显示每类计数 |
| Search | 右栏第一项。选中后才出现输入框（`?tab=search`），同样支持 `tag:` / `#` 与 150 ms 去抖 |
| 空结果 | 居中 `NOTHING FOUND` + `Try #tool or tag:design.`（资源不做 NO DATA 空槽） |
| Copy link | 复制当前资源的 URL |
| URL | 分类写 `?cat=`，搜索写 `?tab=search`，二者互斥 |

数据在 `src/data/resources.json`，字段：`name` `url` `cat` `tag` `glyph` `desc`。

### 5.8 仓库 `/repository/`

- 左侧：GitHub 徽标、`@用户名`、`Sync from GitHub`（提示快照由夜间构建刷新后重载）、`Open profile ↗`、数据日期。
- 右侧：2×3 卡片，每张显示仓库名、描述、语言圆点、`★ 星数`、`updated YYYY.MM.DD`。
- **数据来源**：`src/data/repos.json`（构建期由 `npm run fetch-repos` 写入），浏览器端零请求，因此不会触发 API 限流。

### 5.9 留言板 `/guestbook/`

- 左侧：`❀ A note for visitors` 说明卡 + 贴底计数框（28px 数字 + `notes so far`）。
- 右侧：评论组件（`kind="guestbook"`），标题 `❀ Messages`。
- **实时线程**：`❀ Messages` 区块挂载 giscus（GitHub Discussions，`Announcements` 分类）—— 读不需要账号，
  写需要登录 GitHub。清空 `site.config.ts` 的 `giscusDefaults` 会退回本地线程（`localStorage`，可回复、可删除、
  名字可选、正文 600 字上限）。
- **计数三态**：`… checking`（等待元数据）→ `N notes so far`；6 秒内没收到就显示 `— count unavailable`，**绝不显示 0 误导**。

### 5.10 设置 `/setting/`

四组开关全部真实生效，保存在 `localStorage["senren_prefs_v1"]`；页面加载前由内联脚本先套用，避免闪烁。

| 分组 | 项 | 取值 | 实际效果 |
| --- | --- | --- | --- |
| Appearance | Reduce motion | Follow system / On / Off | `html[data-motion]`：抑制转场、翻牌与 3D 自动旋转 |
| | Reader width | Comfortable / Wide | 正文 `p`/`li` 最大宽度 54em → 72em |
| | Show ribbon | On / Off | 隐藏顶部珊瑚标题带 |
| Reading | Body text size | 90–130%（步进 5） | `--reader-scale` 只影响阅读页字号 |
| | Code line numbers | On / Off | 隐藏代码块行号列 |
| | Hide comments | Off / On | 不挂载 giscus、隐藏评论区 |
| Content | External links in a new tab | On / Off | 站外链接自动加 `target="_blank"` + `rel` |
| | Show tag lines on slots | On / Off | 隐藏列表槽位与阅读页的标签行 |
| | Auto-load diagrams and 3D | On / Off | 富媒体停在 `pending`，点击画布才加载 |
| Data | 访客计数 | 只读 | 标题页实时总点击数；取不到时显示快照日期 |
| | Privacy notice | 链接 | 跳到 `/privacy/` |
| | Export my local data | 按钮 | 下载偏好 JSON |
| | Clear local data | 按钮 | 清空偏好、阅读位置与本地留言 |

底部 `Reset all` 恢复默认（`showRibbon` 等立即回写）；浏览器禁用了存储时顶部会提示“本次生效”。

### 5.11 Privacy / 404 / RSS

- `/privacy/`：隐私与版权说明，含第三方域名清单（`giscus.app`、`github.com`、`avatars.githubusercontent.com`、`api.github.com`、`api.visitorbadge.io`）
  与本地存储说明。
- `/404`：标题页风格的错误卡 `404 / This page is not in the script.` + `Return to title`。
- `/rss.xml`：英文文章列表的 RSS 2.0；`/sitemap-index.xml` 由 `@astrojs/sitemap` 生成并排除分页。

## 6. 富内容围栏手册

围栏（fenced code block）是本项目写富内容的唯一方式：把 `lang` 写成约定的关键字，
构建期由 `src/lib/remark-fences.mjs` 转成稿件框 HTML，运行期由 `src/scripts/rich.ts` 接管。

### 6.0 通用规则

```text
┌─ frame（2px 珊瑚外框 + 纸白底）──────────────────────┐
│ [ FRAME 01 ]  ← .frame-tag 压在外框上                 │
│ 工具条：标题 / 缩放 / Copy source                     │
│ 画布：图表、3D、播放器或图集                          │
│ 图注（可选）                                          │
│ 虚线页脚：文件名 · 体积 · 下载链接                    │
└───────────────────────────────────────────────────────┘
```

- **四态**：`data-fence-state="pending | ready | fallback | error"`。渲染成功是 `ready`；
  浏览器不支持就 `fallback`；配置错误就 `error`，并给出可读原因。
- **按需加载**：Mermaid / ECharts / Three.js 都是动态 `import()`，滚动进入视口才下载。
  关闭 **Setting → Content → Auto-load diagrams and 3D** 后停在 `pending`，点击画布再加载。
- **仅限文章**：所有围栏只属于 `/posts/<slug>/`。论文页出现会被构建期丢弃（见 [5.6](#56-论文页-papersslug)）。
- **编号**：同类围栏按出现顺序编号（`CODE 01`、`FIGURE 02`、`GALLERY 01`…），编号只在各自类型内递增。

### 6.1 CODE 与 FIGURE（自动生成，无需围栏）

普通代码块和图片会被自动包进稿件框，不需要写特殊 `lang`：

````markdown
```ts
const greeting = 'Ciallo';
```

![A quiet room](/assets/gallery/g6.webp "Caption becomes the figure caption.")
````

- **CODE**：暖墨棕底 `#332721` + GitHub Dark 配色 + `data-line` 行号（可在设置里关掉）；
  右上角 `Copy`；超过 200 行自动折叠成 `Expand · N lines`。
- **FIGURE**：`![alt](src "caption")` 的 `title` 优先作图注，没有就用 `alt`；点击打开灯箱。
- 代码块会被排除在搜索索引之外（公式同理）。

### 6.2 GALLERY

````markdown
```gallery cols=2
/assets/gallery/g2.webp | A warm room with a low table
/assets/gallery/g4.webp | A corridor seen through a doorway
```
````

| 属性 | 默认 | 说明 |
| --- | --- | --- |
| `cols` | `2` | 列数，可选 `1` / `2` / `3` |

正文每行 `图片地址 | 图注`。所有图共用一组灯箱：点击放大，`←` `→` 切换，`Esc` 关闭，
底部计数 `2 / 4 · 图注`，还有 `Open original ↗`（新标签打开原图）。

### 6.3 MERMAID

````markdown
```mermaid height=280
flowchart LR
  A[Write Markdown] --> B[git push] --> C[Build] --> D[Publish]
```
````

| 属性 | 默认 | 说明 |
| --- | --- | --- |
| `height` | 自适应 | 画布最小高度 |
| `aria` / `caption` | `Mermaid diagram` | 无障碍名 |
| `source` | `—` | 页脚显示的“数据来源”文字 |

- 使用纸面主题变量（珊瑚线、纸白底），不是 Mermaid 默认配色。
- 工具条支持 `− / +` 缩放（**40%–200%**，上下限时按钮自动置灰）与 `Copy source`；双击重置 100%。
- 语法错误 → `fallback` 态并显示原文，不会白屏。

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

| 属性 | 默认 | 说明 |
| --- | --- | --- |
| `height` | `360` | 画布高度（px） |
| `title` | `Data chart` | 工具条标题与 `aria-label` |
| `source` | `—` | 页脚数据来源 |

- 正文必须是合法 JSON 的 ECharts `option`；配色自动换成纸面主题（6 色调色盘 + 深棕文字）。
- **类型白名单**：`line` `bar` `pie` `scatter` `gauge` `radar` `heatmap` `graph`。其他类型直接 `fallback` 并提示，
  避免把整站拖进一个陌生图表实现。
- 首次可见时渲染，容器尺寸变化会 `resize()`。
- JSON 解析失败 → `fallback` 态显示原文。

### 6.5 MODEL（3D）

````markdown
```model src=/assets/model/sample-cube.glb poster=/assets/gallery/g6.webp alt="A coral cube" height=380 auto-rotate=true
```
````

| 属性 | 默认 | 说明 |
| --- | --- | --- |
| `src` | 必填 | 模型地址；格式按扩展名推断，可用 `format=` 覆盖 |
| `format` | 由 `src` 推断 | `glb` `gltf` `obj` `fbx` `stl` `ply` `dae` `3mf` |
| `mtl` | — | OBJ 的材质库 |
| `texture` | — | 第一张纹理（见下） |
| `env` / `hdri` | — | `.hdr` / `.exr` 环境光照（PMREM） |
| `vert` / `frag` / `shader` | — | 自定义 GLSL；`shader=` 等价于只给片段着色器 |
| `poster` | — | 加载完成前显示的占位图 |
| `alt` / `title` | `3D model` | 工具条标题与无障碍名 |
| `height` | `420` | 画布高度（px） |
| `auto-rotate` | `false` | 关闭“减少动态效果”时不自动旋转 |

**交互**：拖拽旋转、滚轮缩放；画布聚焦后方向键旋转、`+`/`-` 缩放、`R` 重置；`Reset` 按钮复位。
帧率与可见性联动——滚出视口就暂停渲染。

**纹理（可多张）**：`texture=` 是第一张，围栏正文里每一行再加一个槽位：

````markdown
```model src=/assets/model/sample-cube.obj vert=/assets/shaders/paper-waves.vert frag=/assets/shaders/paper-weave.frag height=360
/assets/gallery/g4.webp
/assets/gallery/g2.webp | name=mask srgb=false wrap=repeat
```
````

| 槽位 | 着色器 uniform |
| --- | --- |
| 第 1 张 | `uMap` |
| 第 2 张起 | `uMap2`、`uMap3` … |
| 任意槽 `name=mask` | 额外暴露 `uMask`（首字母自动大写；写 `name=uMask` 则原样使用） |
| 全部 | `uMapCount`（可用纹理数）、`uHasMap`（0/1） |

每槽选项：`srgb=false`（遮罩/法线等数据纹理保持线性）、`wrap=repeat|mirror`（默认 clamp）、`flipY=false`。

**支持的文件格式**

| 类别 | 扩展名 | 备注 |
| --- | --- | --- |
| 网格 | `glb` `gltf` `obj` `fbx` `stl` `ply` `dae` `3mf` | 每个加载器都是按需 `import()` |
| 纹理 | `png` `jpg` `jpeg` `webp` `avif`、`ktx2` | KTX2 走 `public/vendor/basis/` 的转译器 |
| 环境 | `hdr` `exr` | 生成 PMREM 后作为 `scene.environment` |

**着色器约定**：拿到 `uTime`（秒）、`uResolution`（vec2）、`uColor`、以及上面的纹理 uniform。
只给 `frag=` 时用内置顶点着色器；只给 `vert=` 时用纯色片段着色器。着色器会替换模型原有材质。
示例见 `public/assets/shaders/paper-waves.*`（单纹理）与 `paper-weave.frag`（双纹理）。

**降级**：不支持 WebGL → `fallback` + 下载链接；未知格式 → `error` 并列出可用格式；文件缺失 → 构建期告警。

### 6.6 FILE

````markdown
```file src=/assets/files/reading-list.pdf name="Reading list (PDF)"
```
````

下载卡片：图标、文件名、`体积 · 扩展名`、`Download ↓`。体积是构建期统计的真实大小；
纯 `<a download>`，无 JavaScript 也能用。

### 6.7 AUDIO

````markdown
```audio title="Paper chord" caption="Three sine tones, faded in and out."
/assets/media/paper-chord.mp3
/assets/media/paper-chord.ogg | audio/ogg
```
````

| 属性 | 默认 | 说明 |
| --- | --- | --- |
| `title` | `Audio track` | 工具条标题 |
| `caption` | — | 播放器下方的说明文字 |
| `src` | — | 单来源快捷写法（等价于正文第一行） |
| `loop` / `muted` | `false` | 布尔属性，写 `true` 生效 |

正文每行一个来源，`|` 后可显式写 MIME；不写则按扩展名推断（mp3 / ogg / oga / opus / wav / m4a / aac / flac / weba / webm）。
工具条右上显示去重后的格式徽章（`MP3 · OGG`）。

### 6.8 VIDEO

````markdown
```video title="Quiet motion" poster=/assets/media/quiet-motion-poster.webp height=380 caption="Six seconds, encoded twice."
/assets/media/quiet-motion.mp4 | video/mp4
/assets/media/quiet-motion.webm | video/webm
```
````

| 属性 | 默认 | 说明 |
| --- | --- | --- |
| `poster` | — | 封面帧（只在视频加载前显示） |
| `height` | 自适应 | 画布最大高度上限 |
| `title` / `caption` | — | 同 audio |
| `src` / `loop` / `muted` | — | 同 audio |

支持 `mp4` `m4v` `webm` `ogv` `mov` `mkv`（MIME 自动推断）。播放器带原生控件、`playsinline`、`preload="metadata"`。

### 6.9 媒体与灯箱的共享行为

- **同时只响一个**：任意 audio/video 开始播放时，其他播放器自动暂停。
- **全格式不支持**：框体切到 `fallback`，提示“用下方下载链接”，并保留所有下载链接。
- **永不自动播放**：没有 `autoplay`，不劫持用户手势。
- **灯箱键盘**：`Esc` 关闭并焦点回到触发图，`←` `→` 切换，`Open original ↗` 新标签打开原图。

---

## 7. 内容写作指南

### 7.1 新建一篇文章

```powershell
npm run new-post -- "A Field Guide to Quiet Pages" quiet-pages
```

脚本会创建：

```text
src/content/posts/<slug>/
├─ index.md      英文（draft: true）
├─ index.zh.md   中文
└─ assets/       这篇专用的图片（可选）
```

也可以直接把 [templates/post/](templates/post/) 复制到 `src/content/posts/<slug>/` 再改名。

### 7.2 文章 frontmatter

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `title` | ✅ | string | 列表、`<title>`、OG 都用它 |
| `date` | ✅ | date | `YYYY-MM-DD`；决定排序与归档 |
| `description` | — | string | meta description / RSS 描述 |
| `summary` | — | string | 更长的摘要，缺省回落到 `description` |
| `updated` | — | date | 显示为 `· updated YYYY.MM.DD` |
| `category` | — | string | 默认 `Article`；同时决定 ribbon 文案 |
| `tags` | — | string[] | 列表标签行、标签胶囊、搜索标签 |
| `cover` | — | string | 预留字段；列表缩略图仍取正文第一张图 |
| `draft` | — | boolean | `true` 时不出现在列表/搜索/RSS |

### 7.3 论文 frontmatter

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `title` | ✅ | string | 论文标题 |
| `date` | ✅ | date | 排序与年份 |
| `abstract` | — | string | Abstract 段落 + 搜索索引 |
| `authors` | — | array | 字符串，或 `{ name, affil: [1], corresponding }` |
| `affiliations` | — | array | 字符串，或 `{ id, name, dept, country }` |
| `venue` / `venueType` | — | string | 信息行 `Venue · Type · Year` |
| `year` / `doi` | — | number / string | 元信息 |
| `tags` / `keywords` | — | string[] | `tags` 为空时用 `keywords` 作标签 |
| `updated` | — | date | 显示 `· updated …` |
| `figure` / `figureCaption` | — | string | 列表缩略图 + Abstract 右侧大图 + 图注 |
| `pdf` | — | string | 双栏之后的下载卡 |
| `extra` | — | string[] | 双栏之后的补充段落 |
| `draft` | — | boolean | 同上 |

### 7.4 双语规则

| 项 | 规则 |
| --- | --- |
| 文件 | 文章 `index.md` / `index.zh.md`；论文 `paper.md` / `paper.zh.md`，同一目录 |
| URL | 英文 `/posts/x/`，中文 `/zh/posts/x/`；两套地址各自可收录，并有 `hreflang` 互指 |
| 缺译 | 只有一种语言时也能上线，另一种语言的切换按钮置灰 |
| 翻译粒度 | 整篇翻译；`date` 建议保持一致，排序取英文（或存在的那个） |
| 切换位置 | 阅读页 / 论文页右上角，切换后保持滚动位置 |

### 7.5 缩略图规则

1. 文章正文**第一行**必须是 `![alt](/path.webp)`，它会 `object-fit: cover` 裁成 16:9。
2. 阅读页会隐藏这张图，所以不要重复插入。
3. 论文用 `figure:` 字段（不要求写在第一行）。
4. 缺失时构建会打印 `[content] … has no first-line image thumbnail`，该槽位显示 `NO DATA`。

### 7.6 素材放置

| 素材 | 位置 | 说明 |
| --- | --- | --- |
| 站点图集 | `public/assets/gallery/*.webp` | 目前 g2 / g4 / g6 / g8 / g10（各带 jpg 回退） |
| 背景与立绘 | `public/assets/background.png`、`Tomotake Yoshino.png`（+ `.webp`） | 通过 `<picture>` 优先 WebP |
| 媒体 | `public/assets/media/` | 示例音频 / 视频 / 封面帧 |
| 招呼音效 | `public/assets/audio/Ciallo.mp3` | 点击立绘气泡时播放 |
| 3D | `public/assets/model/` | glb / obj+mtl / stl / ply |
| 着色器 | `public/assets/shaders/` | `.vert` / `.frag` 纯文本 |
| 附件 | `public/assets/files/` | 下载卡用的 PDF 等 |
| 文章专用 | `src/content/posts/<slug>/assets/` | 脚本会建好目录，按需放图 |

路径写法：全站共享素材以 `/assets/...` 开头（`public/` 是站点根）。

**条目文件夹内的素材（推荐）**：一篇文章 / 一篇论文就是一个文件夹，英中两份 Markdown 与它自己的图片、视频、音频、模型、着色器、附件放在一起。

```text
src/content/posts/winter-notebook/
├─ index.md
├─ index.zh.md
├─ cover.webp
└─ assets/detail.webp
```

- 正文里用**相对路径**引用：`![](./cover.webp)`、`` ```video title="Clip"`` + `./motion.mp4`、`` ```model src=./cube.glb ``。
- 构建时 `astro.config.mjs` 的 `contentMedia()` 会把条目文件夹里所有非 `.md` 文件（含子目录）复制到 `dist/posts/<slug>/` 与 `dist/zh/posts/<slug>/`，所以 `/posts/<slug>/cover.webp` 在线上同样可访问。
- `npm run dev` 不会跑构建钩子，同一份配置会挂一个 Vite 中间件直接从 `src/content/...` 读取这些文件，因此开发时也不会 404。
- 相对路径让同一份 Markdown 在本地预览工具（`preview/`）里也能直接显示，无需改写成绝对路径。

### 7.7 发布检查

```powershell
npm run check      # 类型与 schema
npm run build      # 会打印缩略图/素材/论文围栏告警
npm run preview    # 人工看一眼
npm run smoke      # 38 项自动检查
```

---

## 8. 样例模板

`templates/` 里是可以直接复制的完整模板（不会被构建，也不会出现在站点里）：

| 文件 | 用途 |
| --- | --- |
| [templates/post/index.md](templates/post/index.md) | 英文文章模板：包含全部 7 类围栏与自动稿件框 |
| [templates/post/index.zh.md](templates/post/index.zh.md) | 中文文章模板 |
| [templates/paper/paper.md](templates/paper/paper.md) | 英文论文模板：作者/机构对象、表格、代码 |
| [templates/paper/paper.zh.md](templates/paper/paper.zh.md) | 中文论文模板 |

复制成一篇新文章：

```powershell
New-Item -ItemType Directory src\content\posts\my-slug
Copy-Item templates\post\index.md    src\content\posts\my-slug\index.md
Copy-Item templates\post\index.zh.md src\content\posts\my-slug\index.zh.md
# 改 frontmatter 的 title / date / tags，写完把 draft 改成 false
```

复制成一篇新论文：

```powershell
New-Item -ItemType Directory src\content\papers\my-paper
Copy-Item templates\paper\paper.md    src\content\papers\my-paper\paper.md
Copy-Item templates\paper\paper.zh.md src\content\papers\my-paper\paper.zh.md
```

### 8.1 最小文章骨架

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

### 8.2 最小论文骨架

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

### 8.3 围栏模板一览

已经按类写好、直接可用的片段见 [6. 富内容围栏手册](#6-富内容围栏手册)；完整示例见
[`src/content/posts/rich-content-sampler/index.md`](src/content/posts/rich-content-sampler/index.md)
（线上地址 `/posts/rich-content-sampler/`），它把 7 类围栏、自动 CODE/FIGURE 与公式放在同一页里。

---

## 9. 配置

### 9.1 `site.config.ts`（站点身份单一真值源）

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

`giscusDefaults`（同文件）里预置了 `airy1236/airy1236.github.io` 的公开标识——仓库 `R_kgDOWFBldA`、
`Announcements` 分类 `DIC_kwDOWFBldM4DMi2h`，所以克隆下来不写 `.env` 评论也能直接工作。把那四项清空即可退回本地线程；
环境变量优先级高于默认值，fork 时只配 `PUBLIC_GISCUS_*` 即可。

改站点身份时通常要同时改：`site.config.ts`（名称/作者/GitHub）、`astro.config.mjs` 的 `site`、
`public/robots.txt` 的 Sitemap 地址。

### 9.2 环境变量（`.env`，参考 `.env.example`）

| 变量 | 作用 |
| --- | --- |
| `PUBLIC_GISCUS_REPO` | `owner/repo`；不设则用 `site.config.ts` 里预置的仓库 |
| `PUBLIC_GISCUS_REPO_ID` | giscus 生成的仓库 ID |
| `PUBLIC_GISCUS_CATEGORY` | 讨论区分类名（默认 `Announcements`） |
| `PUBLIC_GISCUS_CATEGORY_ID` | 分类 ID |

CI 侧另有构建期变量：`GITHUB_TOKEN`、`GITHUB_USER`，以及读取访客总数需要的 `UMAMI_WEBSITE_ID` + `UMAMI_API_KEY`（Cloud），或自建实例的 `UMAMI_SHARE_ID` / `UMAMI_TOKEN`，可选 `UMAMI_URL`。

### 9.3 `astro.config.mjs`

| 项 | 值 | 说明 |
| --- | --- | --- |
| `site` | `https://airy1236.github.io` | canonical / RSS / sitemap 的基准 |
| `trailingSlash` | `always` | 全站以 `/` 结尾，避免重复内容 |
| `build.format` | `directory` | 生成 `x/index.html` |
| `integrations` | sitemap + 缩略图守卫 | 守卫在构建期检查缺失缩略图 |
| `markdown.remarkPlugins` | `remarkMath`、`remarkFences` | 公式 + 7 类围栏 |
| `markdown.rehypePlugins` | `rehypeKatex`、`rehypeFrames` | KaTeX + 代码/图片稿件框 |
| `shikiConfig` | `github-dark`、`wrap: false` | 代码高亮主题与不换行 |

### 9.4 主题变量

视觉令牌在 `src/styles/legacy.css`（从原型逐字提取的骨架样式）与 `src/styles/site.css`（增量覆盖）中：
`--coral` 系列、`--paper`、`--line`、`--ink`、`--reader-scale` 等。改配色只需改这些变量。

---

## 10. 评论系统

### 10.1 现在的形态

评论已接通：`airy1236/airy1236.github.io` → **Announcements** 分类，由 giscus 渲染，主题是仓库里的
`public/giscus/giscus.css`。映射方式为 `pathname`，所以每篇文章、每篇论文、留言板各有一条独立讨论。

- `Comments.astro` 输出 `data-giscus` 容器并带上全部选项，`app.ts` 用这些 `data-*` 拼出官方
  `<script src="https://giscus.app/client.js">`，每页只注入一次。
- **选项**（`site.config.ts` 的 `giscusOptions`）：`mapping: 'pathname'`、`strict: false`、
  `reactionsEnabled: true`、`emitMetadata: true`、`inputPosition: 'bottom'`。元数据开关保持开启，因为
  `bootGiscusMetadata()` 要从那条 `postMessage` 里读 `totalCommentCount` 来驱动留言板计数。
- **语言**：英文页 `en`，`/zh/…` 下自动切 `zh-CN`。
- **主题**：`data-theme="https://<站点>/giscus/giscus.css"`，用的是自定义主题而不是内置配色，
  珊瑚／纸白、2px 圆角、衬线作者名都与正文对齐。
- **按需加载且可关**：`loading="lazy"`，滚到附近才加载；**Setting → Reading → Hide comments** 打开后完全不挂载。

### 10.2 兜底的本地线程

把 `site.config.ts` 里的 `giscusDefaults` 清空（或不用默认值、四个 `PUBLIC_GISCUS_*` 全空）后，本地线程会回来：
`localStorage["senren_comments_v1"]`，两级回复、删除、可选昵称、600 字上限，页面显示 `stored in this browser`，
留言板计数读本地数量。

### 10.3 让 fork 用自己的仓库

1. 在你的仓库开启 **Discussions**，安装 [giscus App](https://github.com/apps/giscus)。
2. 打开 <https://giscus.app>，选仓库与 **Announcements** 类型分类（giscus 官方建议：这样新讨论只有维护者与
   giscus 机器人能建），拿到 `repoId` 与 `categoryId`。
3. 改 `site.config.ts` 的 `giscusDefaults`，或在 CI 的 **Settings → Variables** 配四个 `PUBLIC_GISCUS_*`（环境变量优先）。
4. `public/giscus/giscus.css` 位置不变；主题地址是绝对 URL，所以 `siteConfig.url` 必须是最终域名。

### 10.4 计数三态

留言板左下计数框：

| 态 | 触发 | 显示 |
| --- | --- | --- |
| `checking` | 已配置 giscus，等待 `postMessage` 元数据 | `…` + `checking` |
| `ready` | 收到 `discussion` 事件的 `totalCommentCount` | `N` + `notes so far` |
| `unavailable` | 6 秒内没收到 / 网络失败 | `—` + `count unavailable`（**绝不显示 0**） |

### 10.5 明确不做的事

giscus 的 DOM 由 GitHub 决定，无法插入自有元素。因此放弃三级嵌套、`↳ Name` 徽标、
`− Hide replies`、自定义分页条与 `N notes · M threads` 计数——这些是已知差异，不是缺陷。

---

## 11. 构建期数据与素材

### 11.1 仓库快照 `src/data/repos.json`

```json
{
  "updated": "2026.12.03",
  "repos": [
    { "name": "quiet-pages", "desc": "…", "lang": "CSS", "stars": 64, "updated": "2026.11.20", "url": "https://github.com/…" }
  ]
}
```

`npm run fetch-repos` 取 `api.github.com/users/<user>/repos?sort=updated&per_page=12`；
失败时**保留旧快照**并打印警告，不会让构建失败。仓库当前带有 6 条示例数据。

### 11.2 访客计数 `visitsConfig` + `src/data/visits.json`

标题页的计数框由 `site.config.ts` 里的 `visitsConfig` 驱动：

| `provider` | 计数框显示什么 | 需要 key 吗 |
| --- | --- | --- |
| `visitorbadge`（默认） | 实时总数，来自 `api.visitorbadge.io`，一个浏览器会话只请求一次 | 不需要 |
| `snapshot` | `src/data/visits.json` 里冻结的数字（由 Umami 的独立访客生成） | 需要，CI 里的 Umami API key |
| `busuanzi` | 实时总数，来自 `busuanzi.ibruce.info`（`site_uv`，按 IP 去重） | 不需要 —— 但每次测它都是 502 |

**为什么默认用徽章计数器**：它是这里唯一「不用注册、不要 key、不靠构建」就能给出数字的来源，首次进站就有数。
它统计的是**点击数**而不是人数，所以 `bootVisits()` 一个会话只问一次，把数字缓存进 `sessionStorage`——刷新和站内
跳转复用同一个数字，不会越刷越大。`namespace` 是计数桶名，`timeoutMs` 限制等待，浏览器发 `Do Not Track` 时直接
不发请求。

**每天凌晨清零**

公开徽章没有重置接口，所以计数器用的是**换桶**：`src/data/visits.json` 里存一个 `bucket` 日期，`Visits.astro` 向
`<namespace>/<bucket>` 取数，新桶自然从 0 开始。每晚 **00:00（Asia/Shanghai）**，`.github/workflows/reset-visits.yml`
会跑 `scripts/reset-visits.mjs` 改写这个日期，它推的 commit 触发 Pages 部署，于是角标变成「今天的访客数」。
数据没有被删除 —— 只是昨天的桶不再被读取。cron 是 `0 16 * * *`（16:00 UTC = 东八区 00:00）；要换时区改
`RESET_TIMEZONE`，也可以在 Actions 页面手动 Run workflow。

**Umami 同时运行，给作者自己看**

`BaseLayout.astro` 还会挂 Umami 统计脚本（`<script defer src="https://cloud.umami.is/script.js" data-website-id="…"
data-do-not-track="true">`），后台能看到真实的独立访客、来源和热门页面。它跟角标里的数字互相独立：把
`umami.websiteId` 设成 `''` 就不再挂脚本；它本身也不会自动改变页面上的数字。

**想让角标显示 Umami 的独立访客**

统计脚本只能写，读总数必须走 Cloud API。`scripts/fetch-visits.mjs` 在构建期完成这件事
（优先 `x-umami-api-key`，401 时回退 `Authorization: Bearer`），key 永远不进浏览器：

1. <https://cloud.umami.is> → **Settings → API keys** 建一个 key（只显示一次）。
2. 仓库 **Secrets** 加 `UMAMI_WEBSITE_ID`、`UMAMI_API_KEY`（可选 `UMAMI_URL`、`UMAMI_METRIC=pageviews`）。
3. 把 `visitsConfig.provider` 改成 `'snapshot'`，跑一次 **Actions → Refresh visit snapshot → Run workflow**，
   之后每小时的定时任务自动保持最新（数字没变就不提交）。

如果这个 key 被拒（Umami 返回 `401 Invalid API key`），脚本会写 error 状态，角标保持 `—` 而不是编一个数字 ——
这种情况下就用上面的徽章计数器兜底。

`namespace` 是实时计数桶的名字（默认站点域名），`timeoutMs` 限制实时请求的最长等待。请求失败、超时，或访客开启
`Do Not Track` 时，组件保留快照并让 `.v-stamp` 显示 `data as of <日期>` 而不是 `live · …`。

随项目发布的这个文件是空的（`{ "total": null, "status": "empty" }`），所以第一次同步成功前计数框显示 `—` 和
`waiting for first sync`；`npm run fetch-visits` 在接口不可达时写 `{ "total": null, "status": "error" }`。

### 11.3 夜间重建

`.github/workflows/deploy.yml` 每晚 **03:17 UTC** 触发：刷新仓库快照、重新构建并部署，所以仓库数字最多滞后 24 小时。
访客总数由 `.github/workflows/refresh-visits.yml` 单独刷新：**每小时**跑一次，只有数字真的变了才提交
（因此也只在数字变化时触发重新部署）。

### 11.4 图片与媒体优化

| 素材 | 原始 | 优化后 |
| --- | --- | --- |
| `background` | 2.1 MB PNG | 167 KB WebP（保留 PNG 回退） |
| `Tomotake Yoshino`（立绘） | 1.5 MB PNG | 90 KB WebP |
| 图集 5 张 | 约 1.6 MB JPG | 约 480 KB WebP |

- 背景与立绘用 `<picture>`：优先 WebP，失败回落到 PNG；背景加载失败时加 `.is-missing` 隐藏，避免破图。
- 图集与文章图统一 `loading="lazy"` + `decoding="async"`。
- 示例媒体都是 ffmpeg 生成的小文件：音频 mp3 59 KB / ogg 14 KB，视频 mp4 80 KB / webm 18 KB。
- 3D 示例：glb 856 B、obj 1.1 KB、stl 1.7 KB、ply 373 B；KTX2 转译器仅在用到 `.ktx2` 时下载（约 585 KB）。

---

## 12. 部署

### 12.1 GitHub Pages（用户主页）

仓库按 **用户主页** `https://airy1236.github.io/` 配置（仓库名需为 `airy1236.github.io`）。
在 **Settings → Pages** 把来源设为 **GitHub Actions** 即可，`deploy.yml` 会在 push `main`、每夜定时与手动触发时发布。

### 12.2 放到项目页（如 `/blog/`）

必须同时改三处，否则链接与资源会 404：

1. `astro.config.mjs`：`site: 'https://<user>.github.io/blog'`，并加 `base: '/blog'`。
2. 站内绝对链接与 `public/` 资源前缀改为 `import.meta.env.BASE_URL`（目前统一按根路径 `/` 编写）。
3. `public/robots.txt` 的 Sitemap 地址、`site.config.ts` 的 `url` 同步更新。

### 12.3 工作流

| 文件 | 触发 | 作用 |
| --- | --- | --- |
| `.github/workflows/ci.yml` | PR / 手动 | `npm ci` + `npm run build` + 检查 `dist` 里是否泄漏 `draft: true` |
| `.github/workflows/deploy.yml` | push `main` / 每天 03:17 UTC / 手动 | 抓快照 → 构建 → 上传并部署到 Pages |

### 12.4 本地验收清单

```powershell
npm ci
npm run check         # 0 errors / 0 warnings / 0 hints
npm run build         # 50 页，无 [content]/[paper]/[model]/[audio] 告警
npm run preview       # 另开终端
npm run smoke         # 38 项全过
```

---

## 13. 测试与验收

### 13.1 三条验证命令

| 命令 | 覆盖 |
| --- | --- |
| `npm run check` | Astro 模板 + TypeScript 类型 + 内容 schema |
| `npm run build` | 50 个静态页、构建期守卫告警、产物完整性 |
| `npm run smoke` | 真实浏览器（本机 Chrome）行为测试，38 项 |

### 13.2 smoke 覆盖清单（38 项）

| 分组 | 检查 |
| --- | --- |
| 路由（18） | `/`、`/profile/`、`/articles/`、`/papers/`、`/zh/papers/`、`/posts/quiet-pages/`、`/posts/rich-content-sampler/`、`/papers/mining-attribute-subspaces/`、`/resources/`、`/repository/`、`/guestbook/`、`/setting/`、`/privacy/`、`/zh/articles/`、`/zh/posts/quiet-pages/`、`/zh/papers/mining-attribute-subspaces/`、`/rss.xml`、`/search-index.json` |
| 导航与列表 | 标题页方向键、`Previous/Next` 顺序、档案时间轴、列表分页 |
| 搜索 | 标签查询、`⌘K`／`/` 聚焦、`mark` 高亮、URL 回写、幂等提示 |
| 富内容 | 7 类围栏渲染、Mermaid 缩放到 100% 以下、富媒体按需加载（关掉自动加载后点击才渲染） |
| 3D | 7 个模型框全部 `ready`、格式序列、2 个带纹理、2 个带着色器、双纹理槽位与徽章 |
| 访客计数 | `data-visits` 数据源属性、6 位补零数字或 `—` 兜底 |
| 评论 | giscus 脚本带上 repo / repo-id / category / `pathname` 映射 / 自定义主题地址，`/zh` 下为 `zh-CN`，本地表单不再渲染 |
| 媒体 | 音频/视频真实播放（`currentTime` 前进、`videoWidth > 0`）、双格式来源、poster |
| 其他 | 论文 Figure 编号与标签链接、资源搜索模式、设置持久化、本地留言、语言切换、资源筛选、旧深链、404 |

### 13.3 手动走查建议

- **视口**：1600×900、1280×720、1920×1080 各看一遍，确认无横向滚动、稿件框不越界。
- **键盘**：只用键盘走完「标题 → 列表 → 文章 → Esc 返回」，再试 `⌘K`、`Esc`、灯箱左右键。
- **双语**：任意文章切换中英，确认正文、目录、上一/下一篇、标签都跟着变。
- **设置**：逐项开关后刷新，确认偏好保持且视觉真的变化。

---

## 14. 常见问题

**Q：改了内容但页面没变？**
`astro preview` 会缓存静态文件，重新 `build` 后要重启 preview。另外 Markdown 编译结果缓存在
`.astro/` 与 `node_modules/.astro/data-store.json`，改插件（remark/rehype）后需删掉这两个目录再构建。

**Q：为什么论文里写的 Mermaid / 3D / 音频完全不显示？**
这是设计约束（D26 + D30），构建时会被丢弃并打印 `[paper] "audio" fence ignored`。请把它放进文章。

**Q：构建提示 `[content] … has no first-line image thumbnail`？**
文章正文第一行不是图片。缩略图取第一行，阅读页会隐藏它，补一行即可。

**Q：`sharp` 报 `VipsJpeg: premature end of JPEG image`？**
个别图片本身不完整。用 `sharp(src, { failOn: 'none' })` 容错转换，或换一张源图。

**Q：构建时提示某些 chunk 大于 500 kB？**
Mermaid / ECharts / Three.js / elk 都是按需 `import()` 的独立分块，这条只是体积提示，不影响首屏。

**Q：3D 模型一片空白？**
依次检查：浏览器是否支持 WebGL、是否把 **Auto-load diagrams and 3D** 关掉了（关掉后要点击画布）、
控制台是否报格式不支持、模型地址是否 404。

**Q：`.ktx2` 纹理加载失败？**
确认 `public/vendor/basis/basis_transcoder.js` 与 `.wasm` 存在（构建后会复制到 `dist/vendor/basis/`）。

**Q：giscus 评论区不出现？**
先确认 **Setting → Reading → Hide comments** 是关的，页面里存在 `[data-giscus]` 容器（`Comments.astro` 负责），
再确认 `site.config.ts` 的 `giscusDefaults` 指向公开仓库且该仓库开启了 **Discussions**、装了 giscus App、
分类 ID 对得上。`categoryId` 写错时表现为**空白评论区**，不会报错。

**Q：PowerShell 里 `Get-Content` 显示中文乱码？**
PS 5.1 按 ANSI 读取 UTF-8 文件导致，文件本身没问题；用 `node` 或 VS Code 查看即可。

**Q：`npm run smoke` 报 `ERR_CONNECTION_REFUSED`？**
先在一个终端 `npm run preview`，确认 `http://localhost:4321/` 能打开，再跑 smoke。

---

## 15. 已知限制与版权

| 限制 | 说明 |
| --- | --- |
| 仅面向 PC | 16:9 舞台等比缩放，小窗口文字会变小；不做移动端布局（D01/D13） |
| 素材版权 | `public/assets/` 内背景与立绘沿用《千恋＊万花》素材，**仅个人非商业学习用途**，风险由使用者承担；替换同名文件即可换成自己的图（C-04） |
| giscus 结构 | DOM 由 GitHub 决定，只能对齐配色/字体/圆角，无法实现三级嵌套与自定义分页（C-01） |
| 本地留言 | 未配置 giscus 时数据只在当前浏览器 |
| 访问量口径 | 公开点击数：每次进标题页都会 +1，只能当页面浏览（PV），不是独立访客（UV） |
| 搜索 | 连续子串匹配，没有分词、拼音、模糊拼写纠正 |
| 论文富内容 | 只允许 Figure / 公式 / 表格 / 代码，其余一律不渲染 |

---

## 附录 A · 围栏速查表

| 围栏 | 必需 | 常用可选属性 | 正文格式 | 备注 |
| --- | --- | --- | --- | --- |
| `gallery` | 至少一行图片 | `cols=1\|2\|3` | `url \| caption` | 共享灯箱 |
| `mermaid` | DSL | `height` `aria` `source` | Mermaid DSL | 缩放 40–200% |
| `echarts` | JSON option | `height` `title` `source` | ECharts option | 8 种类型白名单 |
| `model` | `src` | `format` `mtl` `texture` `env` `vert` `frag` `poster` `alt` `height` `auto-rotate` | `url \| key=value`（额外纹理槽） | 8 种模型格式、KTX2 |
| `file` | `src` | `name` | — | 构建期算体积 |
| `audio` | 至少一个来源 | `title` `caption` `src` `loop` `muted` | `url \| mime` | 只响一个 |
| `video` | 至少一个来源 | 同上 + `poster` `height` | `url \| mime` | `playsinline` |
| 普通 `lang` | — | — | 代码 | 自动变 `CODE n` |
| `![alt](src "cap")` | — | — | 图片 | 自动变 `FIGURE n` |

---

## 附录 B · 文件索引

| 文件 | 作用 |
| --- | --- |
| `astro.config.mjs` | 站点地址、Markdown 插件链、sitemap、缩略图守卫 |
| `site.config.ts` | 站点身份、giscus 标识、访客计数 |
| `src/content.config.ts` | posts / papers 的 zod schema 与 glob loader |
| `src/lib/remark-fences.mjs` | 7 类围栏 → 稿件框 HTML；论文围栏拦截与素材告警 |
| `src/lib/rehype-frames.mjs` | 代码块 / 图片 → `CODE n` / `FIGURE n` |
| `src/lib/content.ts` | 内容查询、列表项、归档分组、搜索索引 |
| `src/lib/format.ts` | slug 解析、日期、链接、Markdown 纯文本化 |
| `src/scripts/app.ts` | 标题菜单、列表与搜索、设置、评论、资源库、仓库 |
| `src/scripts/rich.ts` | Mermaid / ECharts / 3D（多格式·多纹理·着色器）/ 媒体 / 灯箱 |
| `src/layouts/BaseLayout.astro` | head、meta、偏好预置、KaTeX CSS |
| `src/components/Stage.astro` | 16:9 舞台与背景 `<picture>` |
| `src/components/ListView.astro` | 四标签、槽位、档案时间轴、搜索面板 |
| `src/components/ArticleView.astro` | 文章阅读页与上/下一篇 |
| `src/components/PaperView.astro` | 论文白纸双栏页 |
| `src/components/Comments.astro` | giscus / 本地线程 |
| `scripts/smoke.mjs` | 38 项浏览器冒烟测试 |
| `scripts/new-post.mjs` | 新建双语文章骨架 |
| `scripts/fetch-repos.mjs` | 构建期仓库快照 |
| `scripts/fetch-visits.mjs` | snapshot 模式的访问量（Umami） |
| `templates/` | 可直接复制的文章 / 论文模板 |
| `docs/UI-SPEC.md`、`docs/screenshots/` | UI 基准与 15 张设计截图 |
| `docs/legacy/senren-replica.html` | 改造前的单文件原型（不参与构建） |

