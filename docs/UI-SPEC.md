# Senren*Banka Style Personal Website — 功能说明与 UI 设计规范

> 文档版本：v1.0 ｜ 编写日期：2026-12-03
> 基准文件：`senren-replica/index.html`（单文件，3715 行）
> 截图环境：Chrome Headless，视口 **1600 × 900**，DPR 1，Windows
> 截图目录：`docs/screenshots/`
> 演示数据说明：截图中的评论、留言、访客计数为**本地注入的示例数据**，用于展示树状回复、分页与计数器外观，不代表真实访客内容。

---

## 目录

1. [项目概述](#1-项目概述)
2. [视觉设计规范](#2-视觉设计规范)
3. [信息架构与导航规范](#3-信息架构与导航规范)
4. [页面逐一说明（含截图）](#4-页面逐一说明含截图)
5. [通用功能规范](#5-通用功能规范)
6. [数据模型与内容规范](#6-数据模型与内容规范)
7. [本地存储与状态管理](#7-本地存储与状态管理)
8. [运行、部署与维护](#8-运行部署与维护)
9. [已知限制与版权声明](#9-已知限制与版权声明)
10. [截图索引](#10-截图索引)

---

## 1. 项目概述

### 1.1 定位

本项目把《千恋\*万花》（Senren\*Banka）视觉小说的**标题界面与系统菜单 UI 完整复刻**，并把其中的「新游戏 / 读取存档 / 继续游戏 / 流程图 / 系统设置」等语义替换为英文个人网站栏目，形成一套统一的「珊瑚色 + 纸白」视觉语言网站。

设计目标有三条：

- **结构复刻，而非风格模仿**：保留原版 16:9 舞台、左侧竖排菜单、顶部斜切标题带、存档槽位网格、双栏系统面板等骨架。
- **内容可读优先**：所有文字内容都进入全屏阅读页，文章用单栏长文版式，论文用双栏学术版式，避免在小弹窗里读正文。
- **零依赖静态站**：单文件 `index.html` 内含全部 CSS 与原生 JS，无框架、无构建、无后端，可直接本地打开或托管在 GitHub Pages。

### 1.2 技术构成

| 项 | 说明 |
| --- | --- |
| 结构 | 单个 `index.html`，13 个 `.screen` 全屏面板，同一时刻只有一个 `.on` |
| 样式 | 内联 `<style>`，约 2290 行；CSS 自定义属性统一配色；`clamp()` 响应式字号 |
| 逻辑 | 内联 `<script>` IIFE，约 1070 行；原生 DOM 操作，无第三方库 |
| 数据 | 硬编码 JS 数组（`articles` / `papers` / `resources` / `repoFallback` 等） |
| 持久化 | `localStorage`（留言、评论、访客计数、存档槽位） |
| 外部请求 | 仅 Repository 页匿名调用 `api.github.com`；失败时回退本地示例数据 |
| 资源 | `assets/background.png`、`assets/Tomotake Yoshino.png`、`assets/scene-clean.jpg`、`assets/gallery/g*.jpg` |

### 1.3 文件结构

```
senren-replica/
├── index.html                  # 站点本体（HTML + CSS + JS 单文件）
├── .gitignore                  # 排除 .workbuddy/ 等内部数据
├── .nojekyll                   # GitHub Pages 跳过 Jekyll 处理
├── assets/
│   ├── background.png          # 标题页 / 各系统页统一背景（用户自制）
│   ├── Tomotake Yoshino.png    # 阅读页左上角角色立绘
│   ├── scene-clean.jpg         # 存档缩略图 / 游戏画面 / 历史记录背景
│   └── gallery/                # g2/g4/g6/g8/g10.jpg，槽位缩略图与论文插图
└── docs/
    ├── UI-SPEC.md              # 本文档
    └── screenshots/            # 15 张 UI 截图（1600×900）
```

---

## 2. 视觉设计规范

### 2.1 配色系统

所有颜色集中在 `:root` 自定义属性中，禁止在组件里硬编码主题色。

| 变量 | 色值 | 用途 |
| --- | --- | --- |
| `--coral` | `#e87961` | 主强调色：标题带渐变起点、选中态、❀ 装饰、渐变图标底 |
| `--coral-2` | `#d45c48` | 结构色：面板外框、按钮描边、选中条、标签边框、竖线 |
| `--coral-3` | `#b94638` | 文字强调色：栏目标题、正文小标题、链接/数字、按钮文字 |
| `--cream` | `#fff8ee` | 暖白，用于最上层内容底 |
| `--paper` | `#f7f0e2` | 纸白，面板与卡片底色 |
| `--ink` | `#4a342b` | 正文墨棕 |
| `--muted` | `#9a8371` | 次级信息、提示文字、时间、占位符 |
| `--line` | `#d9c2a4` | 分隔线、卡片描边、虚线 |
| `--shadow` | `0 12px 40px rgba(20,10,10,.45)` | 面板投影 |

辅助固定色：`body` 背景 `#0d0d12`（舞台外深色）、`.game` 底 `#f7f4ee`、`.sys` 面板 `rgba(255,249,239,.95)`、卡片底 `#fffdf8`、标题带渐变终点 `#ef9a80`、图标常态 `#b17c4b`（暖金棕）、计数器砖红 `#a4503a`。

**使用规则**

- 主色只用于「选中 / 强调 / 标题」，不用于大面积铺底；大面积永远用纸白系。
- 正文一律 `--ink`，次要说明一律 `--muted`，禁止用纯黑或纯灰。
- 结构层级靠「2px 主色外框 + 1px `--line` 内分隔 + inset 白色内衬」三层表达，不靠阴影叠加。

### 2.2 字体系统

| 场景 | 字体栈 | 说明 |
| --- | --- | --- |
| 全局 UI | `"Microsoft YaHei", "PingFang SC", "Hiragino Sans GB", sans-serif` | 正文、按钮、表单 |
| 栏目标题 | `"SimSun", "Songti SC", "Noto Serif SC", serif` | 菜单文字、ribbon 中文、`.main-head h3`、阅读页 h2/h3 |
| 西文衬线 | `Georgia, serif` | `NO.` 编号、§ 符号、计数器数字、资源图标 |
| 论文页 | 同上衬线栈 + 双栏正文 | 模拟学术排版 |

**字号规范**：全部使用 `clamp(最小px, vw系数, 最大px)`，基准视口 1600px，保证 1280–1920 宽度区间不破版。

| 元素 | clamp 值 |
| --- | --- |
| 主页菜单 `.cn` | `clamp(17px, 1.85vw, 31px)`，`font-weight:700`，`letter-spacing:.08em` |
| 菜单图标 `.ico` | `clamp(18px, 1.9vw, 31px)` |
| ribbon 主标题 `.r-cn` | `clamp(13px, 1.5vw, 25px)` |
| ribbon 英文小字 `.r-en` | `clamp(6px, .55vw, 9px)`，`letter-spacing:.18em` |
| 面板标题 `.main-head h3` | `clamp(12px, 1.25vw, 21px)` |
| 阅读页正文大标题 `h2` | `clamp(20px, 2.5vw, 42px)`，`font-weight:500` |
| 章节标题 `h3` | `clamp(14px, 1.5vw, 24px)` |
| 标签页 / 按钮 | `clamp(9px~10px, .9vw~1.02vw, 15px~17px)` |
| 提示 / 时间 / 分页 | `clamp(7px~8px, .7vw~.8vw, 11px~13px)` |

### 2.3 画幅与舞台

```
.game { position:relative; width:min(100vw, 177.78vh); aspect-ratio:16/9;
        overflow:hidden; background:#f7f4ee;
        box-shadow:0 0 60px rgba(0,0,0,.65) }
```

- 整站锁定 **16:9 舞台**，在任意视口下居中，舞台外为深色留白；不是普通流式网页。
- 舞台内所有面板用百分比绝对定位，随舞台等比缩放；文字用 `clamp()` 独立缩放。
- `.screen` 用 `opacity + visibility` 过渡 **.35s** 切换，任何时刻只显示一个面板。
- 背景层：`.bg` 全铺 `object-fit:cover`；`.dim` 覆盖 `rgba(32,20,26,.72)` + `blur(1px)` 作为系统页遮罩；标题页用 `.wash` 左侧 38% 白色渐变（top 26% 起）保证菜单可读，**不加暗遮罩**。

### 2.4 图层顺序（z-index）

| 层级 | z-index | 内容 |
| --- | --- | --- |
| 背景图 | 0 | `.bg` |
| 遮罩 / 洗白 | 0 | `.dim` / `.wash` |
| 内容面板 | 3 | `.sys` / `.res` / `.log-box` |
| 顶部标题带 | 4 | `.ribbon` |
| 标题菜单 | 4 | `.title-menu` |
| 访客计数器 | 5 | `.visits` |
| 提示浮层 | 30 | `.toast` |

### 2.5 通用组件规范

#### 2.5.1 顶部标题带 `.ribbon`

- 定位 `left:0; top:0`，尺寸 `height:8.2%; width:17%`。
- 背景 `linear-gradient(100deg, var(--coral), #ef9a80)`，斜切 `clip-path: polygon(0 0, 100% 0, 92% 100%, 0 100%)`。
- 内容：`❀` 图标 + 中文/英文主标题 + 全大写英文副标题（如 `ARTICLES` / `ESSAYS` / `RESOURCES`）。
- 主标题用衬线体加粗，副标题用极小字号 + 大字距，是原版 UI 的标志性细节。

#### 2.5.2 系统面板 `.sys`

- 定位 `left/right:3.5%; top:10%; bottom:5%`，flex 布局，`gap:2%`。
- 外层：`2px solid var(--coral-2)` + `var(--shadow)` + `inset 0 0 0 4px rgba(255,255,255,.7)`，圆角 3px，底色 `rgba(255,249,239,.95)`。
- 伪元素 `:before / :after` 在左上、右下各放一枚半透明 `❀`。
- 左栏 `.side` 固定 **17%** 宽，右侧 `1px solid var(--line)` 分隔；右栏 `.main` `flex:1`，纵向 flex 列。
- `.foot` 用 `margin-top:auto` 始终贴底放按钮。

#### 2.5.3 侧栏标签 `.tab`

- 常态：透明边框 + 白色到米色渐变，文字 `--ink`。
- 选中 `.on`：珊瑚渐变底 + 白字 + `--coral-2` 描边。
- hover：仅加 `--coral` 描边，不改变底色（避免与选中态混淆）。

#### 2.5.4 按钮 `.btn`

- 常态：`1px solid var(--coral-2)`、半透明白底、`--coral-3` 文字，圆角 2px。
- `.btn.solid`：实心 `--coral-2` + 白字，用于主操作（Post comment / Visit link / Sync from GitHub）。
- hover：`--coral-2` 底 + 白字；`:disabled` 透明度 .38。

#### 2.5.5 存档槽位 `.slot-grid` / `.slot`

- **4 列 × 3 行** CSS Grid，`gap:.8em`，撑满 `.main` 剩余高度。这是原版存档界面的核心骨架，Articles / Essays 列表沿用同一排版。
- 每张槽位：上半 47% 为缩略图（深色底 + 底部渐变压暗），左上角 `NO. 01` 白底角标；下半为三行信息（标题 / 标签行 / 分类·日期），全部单行省略号。
- 空槽 `.empty`：斜纹 `repeating-linear-gradient(45deg, ...)` + 居中 `NO DATA`，衬线体大字距。
- hover：`--coral-2` 描边 + `0 0 0 2px rgba(232,121,97,.2)` 外发光。

#### 2.5.6 搜索框 / 标签 / 分页条

- `.list-search input` / `.res-search input`：1px `--line` 描边、`#fffdf8` 底、focus 时 `--coral-2` 描边 + 2px 珊瑚色柔光。
- `.tag-chip`：胶囊形（`border-radius:10px`）、`#fff3e8` 底、`--coral-2` 描边、`--coral-3` 文字；作为按钮时 hover 反色。列表槽位内的标签以 `#tag` 文本行展示。
- `.pager`：顶部 `1px dashed var(--line)`，居中排列 `‹ Prev` / 页码 / `Next ›` / `p / pages · N units`；当前页实心珊瑚，禁用页淡化；页码超过 7 页时显示 `…` 省略。

#### 2.5.7 提示浮层 `.toast`

- 居中靠下（bottom 5%），深色半透明胶囊，1.7s 后自动淡出；用于「已保存」「Link copied」「Syncing with GitHub…」等轻量反馈，不打断当前页面。

### 2.6 动效规范

| 场景 | 时长 / 曲线 |
| --- | --- |
| 面板切换 | `opacity .35s, visibility .35s` |
| 菜单项 hover / 选中条移动 | `.18s` / `.22s`（`top` + `height`） |
| 按钮、卡片 hover | `.18s ~ .2s` |
| Toast 出现 | `.28s`，位移 8px → 0 |
| 计数器数字 | 逐位 `animation-delay: i * .06s` 依次弹入 |
| 新评论高亮 | 柔和背景 + 描边渐变，不使用粗边框 |
| 目录跳转 | `scrollIntoView({behavior:'smooth'})` |

原则：动效只用于「状态变化的确认」，不用于装饰；所有过渡可被打断，不阻塞交互。

### 2.7 图标规范

- 主页 7 个菜单项各配一枚**线性 SVG 图标**，`viewBox="0 0 24 24"`，`fill:none`、`stroke:currentColor`、`stroke-width:2`、`stroke-linecap/linejoin:round`。
- 常态色 `#b17c4b`（暖金棕），选中/hover 变 `--coral-2` 并 `scale(1.12)`。
- **明确禁止圆形徽章**：图标不加背景圆、不加边框、不加阴影，保持原版游戏中「小符号 + 文字」的朴素排布。
- 语义对应：Profile＝证件卡、Repository＝`</>`、Articles＝版面、Essays＝翻开的书、Resources＝链环、Guestbook＝对话气泡、Setting＝齿轮。

### 2.8 文案与语言规范

- 面向访客的 UI 文案**全部英文**（菜单、按钮、提示、占位符、表单标签）；已删除原版右上「简体中文」语言按钮、菜单下方英文小字、「结束游戏」项。
- 保留中文的例外：Set/Save/Gallery/Game/Backlog 等**原版复刻演示页**（中文更贴近原作），以及 ribbon 的部分主标题。
- 语气克制、带一点温柔感：`welcome, and take your time`、`Take your time.`、`Ciallo~ ☆`、`be kind ❀`。
- 装饰符号统一用 `❀`（珊瑚色），章节符号用 `§`，回复指向用 `↳`，外链用 `↗`。

---

## 3. 信息架构与导航规范

### 3.1 主页菜单（7 项，顺序固定）

| # | 显示文案 | `data-act` | 目标面板 | 返回目标 |
| --- | --- | --- | --- | --- |
| 1 | Profile | `new` | `reader`（简历内容） | `title` |
| 2 | Repository | `repo` | `repos` | 进入前的页面 |
| 3 | Articles | `save` | `articles` | `title` |
| 4 | Essays | `continue` | `essays` | `title` |
| 5 | Resources | `flow` | `flow` | `title` |
| 6 | Guestbook | `guest` | `guestbook` | 进入前的页面 |
| 7 | Setting | `settings` | `settings` | `title` |

顺序约束：Repository 紧跟 Profile，Guestbook 紧跟 Resources；Resume 已更名 Profile；主页不再放置仓库/留言的二级入口。

### 3.2 面板状态机

```
show(name)  → 遍历 screens，仅目标加 .on；更新 current；舞台聚焦
back()      → dest = returnTo || 'title'
              若 dest === 'game' 额外移除 idle 态
              从 repos / guestbook 返回时恢复 repoFrom，否则重置 returnTo='title'
```

- `returnTo` 记录「从哪来」：普通文章阅读页设为 `articles`，论文页设为 `essays`，Profile 设为 `title`。
- `repoFrom` 用于 Repository / Guestbook 这类可从任意位置进入的页面，避免返回路径被覆盖。
- 顶部菜单 `mouseenter` 即移动选中项，`click` 触发动作；`.selbar`（4px 珊瑚竖条）跟随当前项 `offsetTop/offsetHeight` 平滑移动。

### 3.3 深链与路由

支持 `?screen=<key>`（也支持 `#<key>` 哈希），附加参数用于定位具体内容：

| 参数 | 可用值 | 说明 |
| --- | --- | --- |
| `screen` | `title` `save` `articles` `reader` `essays` `paper` `settings` `gallery` `flow` `backlog` `game` `guestbook` `repos` | 目标面板 key |
| `article` | `0` ~ `12` | `0` = Profile 简历；其余对应 `articles[n].no` |
| `paper` | `1` ~ `4` | 对应 `papers[n].no` |

示例：`?screen=reader&article=1`、`?screen=paper&paper=1`、`?screen=guestbook`。页面加载时 `goHash()` 会先渲染所有列表与评论，再按参数打开具体内容，因此深链可直接分享。全部截图均通过深链生成。

### 3.4 键盘交互规范

| 场景 | 按键 | 行为 |
| --- | --- | --- |
| 标题页 | `↑` `↓` `←` `→` | 循环移动菜单选中项（带 wrap） |
| 标题页 | `Enter` / `Space` | 触发当前项 |
| 游戏画面 | `Enter` / `Space` | 推进下一句台词 |
| 任意输入框 | `Esc` | 先关闭正在编辑的回复框；否则仅 `blur()`，**不关闭页面** |
| 非输入态、有回复框 | `Esc` | 关闭回复框 |
| 非输入态、其他页 | `Esc` | 返回上一页（`title` / `game` 例外：游戏页回标题） |

---

## 4. 页面逐一说明（含截图）

### 4.1 标题页 Title

![标题页](screenshots/01-title.png)

**截图说明**：全屏背景图（用户自制，左上角含 `airy1236` 字标），左侧 7 项竖排菜单铺满从 27% 到 93% 的高度，每项由「小线性图标 + 衬线大字」组成；右上角是仿原版语言按钮框的访客计数器，显示 `000001` 六位数字。

**UI 细节**

- `.wash` 只在左侧 38% 做白色渐变洗白，右侧角色画面保持原样，不做暗遮罩。
- 菜单 `.title-menu` 用 `justify-content:space-between` 把 7 项均匀铺到接近底部，符合原版「字体偏大、排到底」的观感。
- `.selbar` 竖条贴在选中项左侧，随键盘/鼠标移动。
- 计数器 `.visits`：3px 砖红外框 + 内细线 + 四角 5px 铆钉 + 左上 `Visitors` 小标签 + 浅米渐变底 + Georgia 六位数字；数字逐位弹入。

**功能**：菜单导航、键盘导航、访客计数（每刷新一次本地 +1）、深链入口。

---

### 4.2 Profile（简历阅读页）

![Profile 阅读页](screenshots/02-profile.png)

**截图说明**：与文章共用全屏阅读页骨架。顶部 ribbon 显示 `PROFILE / PROFILE`，左上是 Yoshino 立绘 + `Ciallo~ ☆` 气泡；左栏为 `NO. 00 / Profile` 信息卡与 4 条**当前文章的子标题目录**（Hello / What I do / What is here / Thank you）；右栏是正文；**底部只有 1 个 `Back` 按钮**。

**UI 细节与差异**

- 无标签胶囊、无 Previous/Next、无评论区 —— 这是 Profile 与普通文章阅读页的三处硬性差异。
- 目录由 `getSections()` 从 `resumeArticle.sections` 生成，而非列出全部文章标题。
- 正文标题 `About airy1236` 用 42px 上限的衬线体；章节标题用珊瑚色；段落行高宽松，底部 `❀` 收尾。

**功能**：`Back` 直接回标题页（`returnTo='title'`）；目录点击平滑滚动，正文滚动时目录自动高亮最近章节。

---

### 4.3 Articles 列表

![Articles 列表](screenshots/03-articles.png)

**截图说明**：顶部 `Articles / ARTICLES` ribbon；左栏 4 个分类 tab（All / Recent / Tagged / Search）；右栏依次是 `All articles` 标题 + `12 articles` 计数、搜索框、**4×3 存档槽网格**、分页条、右下 `Back`。

**UI 细节**

- 每个槽位：缩略图 + `NO. 01` 角标 + 文章标题（单行省略）+ `#tag #tag #tag` 标签行 + `Design · 2026.11.18` 元信息。
- 12 篇文章正好占满一页（`PAGE_ART = 12`），分页条显示 `1 / 1 · 12 items`。
- 搜索框 placeholder 明确提示 `tag:design`、`#color`、fuzzy ok。

**功能**

- 分类：`All` 全部；`Recent` 按日期倒序取前 6；`Tagged` 筛选 Design/Essay 类；`Search` 按标题字母序并自动聚焦搜索框。
- 输入即时过滤并重置到第 1 页；点击标签胶囊会跳回本列表并回填 `tag:xxx`。
- 点击槽位进入阅读页；`Esc` / `Back` 返回标题页。

---

### 4.4 文章阅读页 Reader

![文章阅读页](screenshots/04-reader.png)

**截图说明**：顶部 ribbon 随文章分类变化（此例 `Design / DESIGN`）；左上是 Yoshino 立绘与 `Ciallo~ ☆` 气泡，其下 `NO. 01 / Design` 信息卡与 3 条**本文子标题**目录（当前章节高亮为珊瑚底）；右栏是标题、日期、3 枚标签胶囊、装饰花线、分节正文；底部 `Back to list` + `← Previous` / `Next →`。

**UI 细节**

- 左栏 `.side` 顶部留出 `clamp(110px, 14vw, 190px)` 空白给角色立绘，避免与目录重叠。
- 正文区 `.r-body` 独立滚动，标题/章节用衬线体，标签胶囊位于标题下方。
- 目录高亮有两种驱动：点击时主动切换，滚动时按各章节 `getBoundingClientRect().top` 距离自动选最近项。

**功能**：目录跳转与滚动联动、按当前筛选结果序列前后翻文章（首/末自动禁用）、标签点击回填搜索、底部评论区（见下）。

#### 4.4.1 阅读页评论区（树状回复）

![阅读页评论区](screenshots/05-reader-comments.png)

**截图说明**：正文下方 `❀ Comments` 区块，标题右侧显示 `3 notes · 2 threads`；顶层留言与缩进回复通过珊瑚色竖线 + 横向连接线区分层级；每条含圆形首字母头像、昵称、时间、`↳ 被回复者` 徽标、`↩ Reply`、`− Hide replies` 与常驻删除 `×`；下方是按线程分页的 pager 与发帖表单。

---

### 4.5 Essays 列表

![Essays 列表](screenshots/06-essays.png)

**截图说明**：与 Articles 共用存档槽骨架，顶部 `Essays / ESSAYS`；4 个分类 tab；右栏 `All papers` + `4 papers`、搜索框（提示 `tag:3D`）、4×3 槽位（当前 4 篇有数据，其余 8 个为斜纹 `NO DATA` 空槽）、分页条、`Back`。

**UI 细节**

- 论文槽位元信息为 `2026 · Yu Jiang et al.`，作者上标 `<sup>` 在列表中被 `shortAuthors()` 剥离并加空格，避免出现 `Jiang1` 粘连。
- 标签行显示 `#3D #LoRA #fine-tuning #vision` 等。

**功能**：分类（Recent 倒序 / Tagged 取奇数编号 / Search 标题排序）、标签与模糊搜索、分页、点击槽位进入双栏论文页。

---

### 4.6 论文双栏阅读页 Paper

![论文双栏阅读页](screenshots/07-paper.png)

**截图说明**：独立于系统面板的**白纸页面**居中浮在暗遮罩上，右上角单独一个 `Back to list` 按钮。纸面自上而下：居中大标题（两行折行）、作者行（带上标机构编号）、机构行、居中标签胶囊组、`Abstract` 小标题，之后是**真正的 CSS 双栏正文**，中间插入带图注的 `Figure 1`。

**UI 细节**

- 论文标题、作者、机构、标签均为居中对齐，符合学术版式；正文 `.cols` 双栏，首段 `noindent`。
- 评论区**不进入双栏**，放在纸面末尾全宽显示（见 4.6.1）。
- 纸面自身可滚动，长论文不压缩字号。

![论文页评论区](screenshots/08-paper-comments.png)

**4.6.1 截图说明**：滚动到纸面底部可见 `❀ Comments` 全宽区块、`2 notes · 1 thread` 计数、一条嵌套回复（含 `↳ Reviewer` 徽标与 `− Hide replies`）、分页条与 `Post comment ✎` 表单，验证评论区在双栏之外。

---

### 4.7 Resources 资源链接库

![Resources 资源库](screenshots/09-resources.png)

**截图说明**：三栏骨架（沿用原版流程图页布局）。左栏 `❀ Resource detail` 标题卡 + 详情预览（图标方块、名称、标签、说明、域名）+ `Visit link ↗`；中栏 `All resources` 标题 + `12 links` 计数、搜索框、**3×3 资源卡片网格**、分页条；右栏 7 个分类按钮（带两位数量角标）与 `About this shelf` 说明；右下角独立放 `Copy link` + `Back`。

**UI 细节**

- `.res` 定位 `inset:9% 3% 3%`，左 21% / 中自适应 / 右窄栏，`gap:1.5%`。
- 资源卡片：左上角珊瑚方形图标（各资源一个 glyph）、名称、两行描述、`tag` 胶囊与 `↗`；选中卡片加珊瑚描边。
- 右栏说明区做了 `padding-bottom` 预留，避免文字压住底部按钮。
- `PAGE_RES = 9`，12 条资源分 2 页。

**功能**：单击卡片预览、双击新标签打开、`Visit link` 打开、`Copy link` 用 `navigator.clipboard` 复制（失败时 toast 直接显示 URL）、分类筛选、标签/模糊搜索、分页。

---

### 4.8 Repository 仓库页

![Repository 页](screenshots/10-repository.png)

**截图说明**：顶部 `Repository / GITHUB REPOS`；左栏圆形账号徽章 `@airy1236 / Public repositories`、`↻ Sync from GitHub` 实心按钮、`Open profile ↗`、`About this shelf` 说明；右栏 `Repositories` + `6 repos` 计数、2 列 × 3 行仓库卡片、分页条、`Back`。

**UI 细节**

- 仓库卡片：珊瑚 `❀` + 仓库名 + `↗`，两行描述，底部 `● 语言` / `★ stars` / `updated YYYY.MM.DD` 三个元信息。
- `PAGE_REPO = 6`，一页 6 张卡。

**功能**：点击卡片打开 GitHub 仓库；`Sync from GitHub` 请求 `https://api.github.com/users/{GITHUB_USER}/repos?sort=updated&per_page=12`，成功则替换列表并提示 `Synced N repositories ❀`，失败/限流/离线则保留 6 条示例并提示 `Offline — showing sample repos`。改脚本顶部 `GITHUB_USER` 即可指向自己的账号。

---

### 4.9 Guestbook 留言板

![Guestbook 树状留言](screenshots/11-guestbook.png)

**截图说明**：顶部 `Guestbook / LEAVE A NOTE`；左栏 `❀ A note for visitors` 说明卡与 `3 / notes so far` 统计框；右栏 `Visitor messages` 标题、`❀ Messages` + `3 notes · 1 thread`、一条**三层嵌套**留言链（Mako → airy1236 → Yoshino，逐层缩进、连接线、`↳ Mako` / `↳ airy1236` 徽标、每层都有 `↩ Reply` 与 `− Hide replies`）、按线程分页的 pager、`Your name (optional)` + 文本域 + `Post message ✎` 表单、右下 `Back`。

**功能**：发帖、对任意一条回复、折叠/展开子回复、级联删除、草稿保留、按顶层线程分页；主页菜单项的 `title` 属性同步显示留言总数。

---

### 4.10 Setting 设置页

![Setting 设置页](screenshots/12-setting.png)

**截图说明**：原版中文系统设置复刻。左栏 4 个 tab（声音设置 / 文字设置 / 画面设置 / 系统设置）；右栏对应分组，`range` 滑块（音乐音量 70、音效音量 80、语音音量 90，右侧实时 output 数值）与 `seg` 分段按钮（播放 / 静音）；右下 `返回`。

**说明**：滑块与分段按钮是**视觉与交互演示**，数值不持久化、不控制真实音频；用于保留原版 UI 完整度。

---

### 4.11 原版复刻演示页

这三页保留原版游戏 UI 语义，用于证明「完整复刻」而非只做风格近似。

![存档 / 读档页](screenshots/13-save.png)

**4.11.1 存档 / 读档（`save`）**：`DATA LOAD` ribbon，左栏「读取存档 / 保存进度 / 快速读取 / 快速保存」，右栏 4×3 存档槽（有数据的槽位显示章节缩略图与时间戳，空槽为斜纹 `NO DATA`）、分页条、`返回`。槽位数据存 `localStorage`，`quickSave/quickLoad` 操作第一个非空槽。

![鉴赏模式](screenshots/14-gallery.png)

**4.11.2 鉴赏模式（`gallery`）**：`EXTRA MODE` ribbon，左栏 CG 鉴赏 / 音乐鉴赏 / 语音收藏 / 场景回想；右栏缩略图网格，超出进度的条目加 `.locked` 遮罩；音乐页额外有封面、进度条与播放控制。

![游戏画面](screenshots/15-game.png)

**4.11.3 游戏画面（`game`）**：全屏场景图 + 左上 `CHAPTER 1-1` 章节带、底部说话人对话框（`【有地将臣】「…」`）、`▼` 推进标记、`AUTO VOICE` 标签、分支选项按钮，以及底部 12 个原版快捷按钮（锁定 / 快速保存 / 快速读取 / 保存 / 读取 / 系统 / 语音重播 / 上一个 / 下一个 / 自动 / Resources / 历史记录 / 标题）。鼠标静止 2.2s 进入 `idle` 隐藏快捷栏。

**4.11.4 历史记录（`backlog`）**：`BACKLOG` ribbon + 已读台词列表，由游戏画面 `史` 按钮进入（深链直接进入时列表为空，属预期行为）。

---

## 5. 通用功能规范

### 5.1 分页系统

统一由 `paginate(list, page, size)` → `pageNums(p, pages)` → `renderPager(el, kind, st, unit)` 三段组成，返回 `{items, page, pages, total, size}`。

| 常量 | 值 | 作用范围 |
| --- | --- | --- |
| `PAGE_ART` | 12 | Articles 槽位（4×3） |
| `PAGE_ESS` | 12 | Essays 槽位（4×3） |
| `PAGE_RES` | 9 | Resources 卡片（3×3） |
| `PAGE_REPO` | 6 | Repository 卡片（2×3） |
| `PAGE_BOARD` | 5 | 评论/留言**顶层线程**数 |
| `PAGE_SLOT` | 12 | 存档槽位 |
| `PAGE_GAL` | 12 | 鉴赏缩略图 |

规范：

- 页码 ≤ 7 时全显；> 7 时显示 `1 … p-2 p-1 p p+1 p+2 … pages`。
- `‹ Prev` / `Next ›` 在首/末页 `disabled`；右侧 `pg-info` 显示 `p / pages · N units`，单复数自动处理（`1 thread` 而非 `1 threads`）。
- **任何筛选、搜索、分类切换都必须把页码重置为 1**，避免停在空白页。
- 评论区的 `total` 覆写为顶层线程数，单位显示 `threads`，回复不单独占页。
- 全局事件委托 `.pager button[data-pg]` 按 `kind` 分发到 `pagerRenderers`；`board` 单独走 `renderBoard()`。

### 5.2 搜索系统

**归一化** `normText()`：转小写 → 去 HTML 标签 → 仅保留 `a-z 0-9` 与中文 → 合并空白。

**匹配优先级** `fuzzyHit(hay, q)`：

1. 归一化后的完整子串包含 → 命中；
2. 去空格后包含（要求查询长度 ≥ 5，防短词误命中）→ 命中；
3. 按词拆分，查询每个词都必须在某个字段词里满足以下之一：子串包含 / `subSeq` 子序列 / `editLe1` 编辑距离 ≤ 1。

**防误命中约束**（刻意收紧，避免 `lora` 命中 `colors` 之类）：

- `subSeq(w,q)`：查询长度 ≥ 2，且目标词长度 ≤ 查询长度 + 3；
- `editLe1(a,b)`：长度差 ≤ 1 且 `a.length ≥ 4`；
- 查询为空 → 全部通过。

**标签查询** `tagQuery()`：以 `tag:` 或 `#` 开头时，只与条目的 `tags` 数组匹配，不再扫正文；其余情况扫「字段 + 标签」。

**各页可搜字段**

| 页面 | 字段 |
| --- | --- |
| Articles | 标题、分类、日期、正文、标签 |
| Essays | 标题、作者（去上标）、机构、正文、补充段落、标签 |
| Resources | 名称、描述、域名（去协议/www）、分类、标签 |

### 5.3 标签系统

- 数据侧：`articleTags`（12×3）、`paperTags`（4×3~4）、`resources[].tag`（单值）在初始化时写入各条目的 `tags`；也支持直接在条目里写 `tags:[...]`。
- 展示侧：列表槽位内 `#tag` 文本行；阅读页标题下、论文页作者下、资源预览中的胶囊 `.tag-chip`。
- 交互侧：点击胶囊 → 把 `tag:xxx` 回填到对应搜索框 → 页码归 1 → 重新渲染 → 跳回该列表（并把 `returnTo` 设为 `title`）。

### 5.4 评论 / 留言树状系统

三处共用同一套实现：Guestbook、`article-N` 阅读页、`paper-N` 论文页；Profile 无评论区。

**数据结构**（扁平数组 + 引用式父子，兼容旧版无 `parentId` 的数据）

```js
{ id, name, text, time, parentId?, replyTo? }
```

| 规则 | 实现 |
| --- | --- |
| 建树 | `boardTree()` 建 `byId` / `kids` 映射；无父或父不存在的视为顶层，避免悬空回复 |
| 顶层排序 | `roots.reverse()`，最新在前 |
| 回复排序 | 按写入顺序（时间正序）递归嵌套 |
| 深度上限 | `MAX_REPLY_DEPTH = 5`，超过后展平同级并靠 `↳ Name` 标注，避免无限缩进 |
| 视觉层级 | `.cmt-children` 左缩进 + 珊瑚竖线 + 横向连接线；回复卡片浅一档纸色 |
| 折叠 | `block._collapsed` 记录，`− Hide replies` / `+ Show N replies` |
| 回复表单 | 内联插入在被回复节点后，草稿存 `block._draft`，翻页后自动恢复；`Esc` 或 Cancel 关闭 |
| 删除 | `ci-del` 触发级联：循环标记整棵子树后一次性过滤，提示 `Removed with N replies` |
| 新内容高亮 | `block.dataset.flash` → `.flash` 柔和动画，渲染后清除 |
| 计数 | `N notes · M threads`；主页菜单 `title` 与留言板统计框同步 |
| 安全 | 所有用户内容经 `escHtml()` 转义（`& < > " '`），名称截断 24 字、正文 500 字 |

### 5.5 访客计数器

- 键 `senren_visits_v1`，每次页面加载 +1，补零到 6 位，逐位生成 `.vd` 数字并设 `i * .06s` 延迟。
- 样式为原版语言按钮框：3px 砖红外框、内细线、四角铆钉、`Visitors` 小标签、浅米渐变、Georgia 数字。
- **仅本地浏览器累计**，不反映真实独立访客数。

### 5.6 Repository 同步与离线回退

- `GITHUB_USER` 常量可改；`syncRepos()` 使用匿名 GitHub REST API。
- 匿名请求限流 60 次/小时/IP；任何失败（网络、限流、空响应）都回退到 6 条 `repoFallback` 并提示，保证页面永远可用。
- 站点为纯静态，无需密钥；请求在浏览器端发起，支持 CORS。

---

## 6. 数据模型与内容规范

| 变量 | 条数 | 关键字段 |
| --- | --- | --- |
| `articles` | 12 | `no, title, cat, date, thumb, heads[], body[], tags[]` |
| `resumeArticle` | 1 | `no:0, title, cat:'Profile', date, sections[{h, paras[]}]` |
| `papers` | 4 | `no, title, authors(HTML sup), affil(HTML sup), fig, figcap, body[], extra[], tags[]` |
| `resources` | 12 | `name, url, cat, tag, glyph, desc, tags[]` |
| `resCats` | 7 | `key, label`（All / Development / Design / Typography / Reading / Tools / Inspiration） |
| `repoFallback` | 6 | `name, desc, lang, stars, updated` |
| `settingData` | 4 组 | 每组若干 `[label, 'range'|'seg', value, defaultIndex]` |
| `galleries` | 4 组 | `title, html`（含 `.locked` 条目） |
| `lines` | 6 | `spk, text, ch`；`choiceAt=3` 处出现分支选项 |

**内容扩展方式**：直接编辑对应数组即可，列表、搜索、标签、分页会自动适配；新增文章需同时补一条 `articleTags`（或在对象里写 `tags`），并提供 `assets/gallery/` 下对应缩略图文件名。作者/机构中的 `<sup>` 只在论文详情页渲染，列表会自动剥离。

---

## 7. 本地存储与状态管理

| 键 | 结构 | 生命周期 | 说明 |
| --- | --- | --- | --- |
| `senren_board_v1` | `{ [threadKey]: Array<Message> }` | 永久（直到手动清除浏览器数据） | threadKey 为 `guestbook` / `article-N` / `paper-N` |
| `senren_visits_v1` | 数字字符串 | 永久 | 每次加载 +1 |
| `senren_ui_slots_v1` | 存档数组 | 永久 | 12 个槽位 + 快速存档 |

所有读写都包在 `try/catch` 里，`localStorage` 不可用（隐私模式、`file://` 限制）时站点仍可运行，只是数据不持久。

**局限**：纯前端本地存储，留言与评论**不会跨访客、跨设备共享**；每个访客只看到自己浏览器里的内容。若需要真正的多人留言板，必须接入后端数据库与身份体系。

---

## 8. 运行、部署与维护

### 8.1 本地运行

- 直接双击 `index.html` 即可查看（推荐用本地 HTTP 服务器，避免 `file://` 下 `localStorage` / `fetch` 受限）：
  ```
  cd senren-replica
  python -m http.server 8000
  # 打开 http://127.0.0.1:8000/
  ```
- 无需安装依赖、无需构建。

### 8.2 GitHub 托管（当前状态）

| 项 | 值 |
| --- | --- |
| 仓库 | `https://github.com/airy1236/personal-website-Senren-Banka-style_TEST` |
| 分支 | `main` |
| Pages 地址 | `https://airy1236.github.io/personal-website-Senren-Banka-style_TEST/`（路径大小写敏感） |
| 静态处理 | 根目录 `.nojekyll` 跳过 Jekyll，直接输出原文件 |
| 仓库可见性 | 目前为 **Public**（Pages 页面本身也是公开的） |

站点全部资源使用相对路径，`?screen=...` 深链在子路径下同样有效，无需为 Pages 改代码。

### 8.3 更新流程

```
git add -A
git commit -m "描述改动"
git push
```

Pages 会自动重新构建（约 1 分钟）。注意：当前工作区的 `index.html` 曾做过整体格式化重排，与远端提交存在差异；若要同步，请确保提交的是期望版本。

### 8.4 常见维护点

- 改 GitHub 账号 → 修改脚本中的 `GITHUB_USER`。
- 换背景 / 角色 → 替换 `assets/background.png` / `assets/Tomotake Yoshino.png`，保持文件名或同步改 HTML 引用。
- 加内容 → 编辑 §6 的数据数组。
- 调整每页条数 → 修改 `PAGE_*` 常量。

---

## 9. 已知限制与版权声明

1. **留言/评论不共享**：`localStorage` 纯前端存储，无后端。
2. **Guestbook 长线程可能溢出**：留言板的 `.cmt` 区域没有独立滚动容器，当顶层线程较多或嵌套很深时，底部内容可能超出 `.sys` 面板被裁切；阅读页 `.r-body` 与论文页纸面有独立滚动，不受影响。（截图 11 使用精简示例数据以完整展示三层结构。）
3. **搜索引擎不易收录**：页面内容大部分由 JS 动态渲染，初始 HTML 可抓取文本很少；`<title>` 仍为中文「千恋\*万花 — 完整界面复刻」，且无 `meta description` / `sitemap.xml` / `canonical`。若需被检索，需补静态元信息与站点地图，并主动向搜索引擎提交。
4. **Repository 依赖匿名 GitHub API**：限流 60 次/小时/IP，超限回退示例数据。
5. **Setting / 存档 / 游戏画面为演示**：设置项不持久化也不控制实际音频；游戏画面为 6 句示例台词，不是真实游戏逻辑。
6. **响应式范围**：以 16:9 桌面舞台为设计基准，窄屏/移动端会被等比缩放，未做专门的移动端布局。
7. **版权**：站点内的角色立绘、场景图、CG 缩略图与游戏 UI 结构来自《千恋\*万花》（YUZUSOFT / JUNOS 等原作者），仅用于个人学习与界面研究。仓库与 Pages 目前为公开状态，请勿用于商业用途或公开大规模分发；若需公开，请替换为自有素材或取得授权。

---

## 10. 截图索引

| 编号 | 文件 | 内容 | 对应章节 |
| --- | --- | --- | --- |
| 01 | `01-title.png` | 标题页：7 项菜单、图标、访客计数器、背景 | 4.1 |
| 02 | `02-profile.png` | Profile 阅读页：单个 Back、子标题目录、角色立绘 | 4.2 |
| 03 | `03-articles.png` | Articles：4×3 存档槽、搜索、分类、分页 | 4.3 |
| 04 | `04-reader.png` | 文章阅读页：标签、目录、正文、前后翻页 | 4.4 |
| 05 | `05-reader-comments.png` | 阅读页评论区：树状回复、折叠、表单 | 4.4.1 |
| 06 | `06-essays.png` | Essays：论文槽位与空槽 | 4.5 |
| 07 | `07-paper.png` | 论文双栏页：标题、作者、机构、双栏、插图 | 4.6 |
| 08 | `08-paper-comments.png` | 论文页底部：全宽评论区 | 4.6.1 |
| 09 | `09-resources.png` | Resources：三栏、预览、卡片、分类 | 4.7 |
| 10 | `10-repository.png` | Repository：账号卡、同步按钮、仓库列表 | 4.8 |
| 11 | `11-guestbook.png` | Guestbook：三层嵌套留言、统计、表单 | 4.9 |
| 12 | `12-setting.png` | Setting：滑块与分段按钮 | 4.10 |
| 13 | `13-save.png` | 原版存档 / 读档界面 | 4.11.1 |
| 14 | `14-gallery.png` | 原版鉴赏模式 | 4.11.2 |
| 15 | `15-game.png` | 原版游戏对话画面 | 4.11.3 |

> 全部截图为 1600 × 900 PNG，由无头浏览器通过 `?screen=...` 深链逐页捕获；为展示评论/留言功能，截图前注入了示例 `localStorage` 数据，实际站点首次访问时这些区域为空状态。
