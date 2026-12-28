# Nori 介绍站 · v11

介绍 [Nori](../../nori-rust)（插件优先的编码 Agent 运行时，Rust 实现，Latest 正式版 **v0.3.0**，最新预发布 **v0.3.1-pre.2**）的中文纯静态单页网站。
零构建、零依赖、零外部请求：没有 CDN、没有外链字体、没有统计脚本，全部相对路径，`file://` 可直接打开。
页面里的界面图**全部是真实 Nori 前端（`apps/nori-ui/dist` + 插件 UI bundle）在本地 mock bridge 上渲染后截下来的真截图**，不是手绘示意图。

## 线上地址

- GitHub Pages：<https://wangyuahn.github.io/nori-site/>
- 仓库：<https://github.com/wangyuahn/nori-site>（`main` 分支根目录，已启用 Pages）

## 预览

直接打开 `index.html`；或起一个本地静态服务器：

```bash
cd /home/wyh/code/nori-site
python3 -m http.server 8000
# 打开 http://127.0.0.1:8000/
```

## 文件清单

| 文件 | 大小 | 作用 |
| --- | --- | --- |
| `index.html` | 约 60 KB | 整站唯一页面：语义化分区，全部内容与 10 张真实界面截图的 `<figure>`；文档索引、导航、首屏、页脚带真实 GitHub 外链 |
| `assets/style.css` | 约 23 KB | 全部样式：深色单主题 token、字号层级、版心与章节节奏、截图卡片、外链按钮（`.pill-outline` / `.nav-ext` / `a.doc`）、响应式、`prefers-reduced-motion` 降级 |
| `assets/app.js` | 约 4.4 KB | 交互：滚动渐显（IntersectionObserver）、导航吸顶底色、目录高亮、代码块复制、锚点焦点转移 |
| `assets/shots/` | 约 1.9 MB，10 张 PNG | 真实前端截图，见下表 |
| `nori.png` | 1484 B | Nori 小图标（264×240），来自工程 `apps/nori-ui/public/nori.png`；用于 favicon、导航与页脚 |
| `nori-work.png` | 3342 B | 欢迎图（576×396），来自工程 `apps/nori-ui/public/nori-work.png`；出现在「界面」一节的欢迎页真截图里 |
| `README.md` | 本文件 | 预览方式、文件清单、章节、视觉与验收记录 |

### 截图来源与用途

全部截图由仓库的 `promo/qa_server.py`（把真实 `apps/nori-ui/dist` 与 `plugins/*/ui/index.js` 挂在本地 mock bridge 上）配合 `promo/capture_qa_ref.py` 的同一套场景，用 Playwright Chromium 在 `deviceScaleFactor=2` 下重拍，再用 Pillow 等比缩到目标宽度存成优化 PNG。**只有数据是演示数据，组件、样式、字体、布局都是真实前端。**

| 文件 | 原始尺寸 → 站点里尺寸 | 来源场景（`promo/demo_data.py`） | 用在哪一章 |
| --- | --- | --- | --- |
| `activity-panel.png` | 3200×2000 → 2000×1250 | 活动侧栏展开的 Manager 会话（`sess-mgr-live`） | 首屏主视觉 `#top` |
| `context-panel.png` | 3200×2000 → 2000×1250 | 右侧「上下文文件」面板，展示并编辑 `transcript.json` | `#context` 上下文 |
| `manager-thread.png` | 3200×2000 → 2000×1250 | Manager 会话：展开的 4 次工具调用、来源活动卡、改动卡片 | `#manager` Manager |
| `settings-plugins.png` | 1864×1240 → 1400×931 | 设置 → 插件，六行已安装插件（Manager 0.2.2 … Markdown 0.2.1） | `#plugins` 插件体系 |
| `settings-model.png` | 1864×1240 → 1200×798 | 设置 → 模型，Task / Manager 默认模型与思考档位 | `#ecosystem` 随包插件（providers） |
| `change-card.png` | 1520×314（原尺寸） | `changes` 插件的「3 个文件已修改 +128 −34」冻结卡片 | `#ecosystem` 随包插件（changes） |
| `diff-panel.png` | 3200×2000 → 2000×1250 | Diff 侧栏 + 带表格与公式的 Markdown 回复 + 改动卡片 | `#interface` 界面 |
| `welcome.png` | 3200×2000 → 1600×1000 | 空活动欢迎页（含 `nori-work.png`、提示语、模型 / 思考档位 / 上下文 19%） | `#interface` 界面（与用量浮层并排） |
| `context-popover.png` | 642×686（原尺寸） | 输入框「上下文 78%」浮层六类明细 | `#interface` 界面（与欢迎页并排） |
| `summary-dialog.png` | 1160×860（原尺寸） | 活动简介编辑窗（目标 / 进展 / 阻塞 / 下一步，81 / 2000） | `#interface` 界面（活动即会话下方） |

## 页面章节（v11，沿用 v7.1 结构）

1. `#top` 首屏：`一个回合，一份上下文。` + 定位说明 + 三枚 CTA（白胶囊「下载」→ releases/latest、描边「GitHub」→ 仓库、文字链「看它长什么样 →」）+ **真实前端截图 `activity-panel.png`**（1440 下 1120px 宽，eager 加载、`fetchpriority=high`）；顶栏右侧是 GitHub 与「下载」
2. `#what` 两栏陈述：`薄到可以读完，也改得动。` / `五个 crate，两个应用。` + 四条量化事实（9 工具、11 钩子、6 个随包插件、1.5 s 热加载）+ 版本与插件脚注（Latest v0.3.0、最新预发布 v0.3.1-pre.2）
3. `#architecture` 架构总览：`从界面到磁盘，每一层都在本机。` 四层堆叠图（界面 / 桥接 / 核心 / 插件），`nori-core`、`nori-plugin`、`nori-pkg`、`nori-bridge`、`nori-cli`、`apps/nori-ui`、`apps/nori-desktop`，以及 `nori-core` 可替换 trait 表
4. `#context` 上下文文件：`上下文，就是一个文件。` 真实截图 `context-panel.png`（上下文文件面板）；恢复、`context_reason`、工具配对三栏；v0.3.1-pre.2 上下文编辑器修复脚注（单个原生 textarea 软换行、实时「第 X 行 · 第 Y 列」、Backspace / Ctrl+Z 卡死修复）；一个回合四步；错误与重试脚注
5. `#tools` 九个内置工具：`bash`、`bash_background`、`wait`、`read`、`write`、`edit`、`grep`、`glob`、`context_insert`，各带作用与关键参数/默认值
6. `#manager` Manager：`你只管说目标，剩下的它来盯。` 真实截图 `manager-thread.png`（Manager 会话与 4 次工具调用）；动手边界 / 停止不连坐 / 等待窗口三栏；11 个管理工具清单 + `prompts.json` / `rules.py` 示例
7. `#plugins` 插件体系：`能拆，能停，也能整个换掉。` `plugin.toml`、进程插件行 JSON 协议、界面插件 host 与插槽、11 种钩子、热加载与 `POST /api/plugins/{id}/call`；真实截图 `settings-plugins.png`（设置 → 插件）
8. `#packages` 包管理器：`插件，像包一样装。` `nori pkg` 全命令与 SPEC 写法；`~/.nori` 数据布局、semver 回溯、sha256、link、1.5 s 热加载
9. `#ecosystem` 随包插件：providers（三协议 / 八预设 / 思考档位 / 密钥位置）、MCP（stdio、`mcp_<服务>_<工具>`、90 s、仅 PATH/HOME/env）、search（维基 / `NORI_SEARXNG_URL`、limit 1–10）、Markdown 0.2.1（CommonMark+GFM、highlight.js、KaTeX、思考渲染）、changes 0.1.0；真实截图 `settings-model.png`（设置 → 模型）与 `change-card.png`（改动卡片）
10. `#desktop` 桌面版：`关掉浏览器，它还是个应用。` 单实例与进程树 / 默认插件随包与升级刷新 / 日志·外链·快捷键三栏；Python ≥ 3.9 + `NORI_PYTHON` + `POST /api/plugins/retry` 说明卡；发布矩阵（Linux / macOS / Windows）与 11 个安装包、ad-hoc 签名（v8 删掉了此处手绘的双窗示意，因为仓库里没有真实 Electron 窗口截图）
11. `#interface` 界面一览：`每一件事，都在它该在的地方。` 真实截图 `diff-panel.png`、`welcome.png` + `context-popover.png`（并排）、`summary-dialog.png`；「活动，就是会话」接口清单
12. `#start` 上手：`从源码，到 127.0.0.1:8787。` 六步命令（构建、链接插件、启动、Electron 桌面构建、Markdown 打包、示例依赖解析）+ 验证 6 条 + 命令行速览，全部带复制按钮
13. `#docs` 文档索引：`README.md`、`docs/*.md` 七份、`docs/releases/` 下 v0.1 → v0.3.1-pre.2 共 14 份（`v0.3.0.md` 高亮为当前 Latest 正式版，`v0.3.1-pre.2.md` 与 `v0.3.1-pre.1.md` 标注预发布、非 Latest，两枚预发布按版本从新到旧排列），22 个条目全部链到 GitHub `blob/main/…` 原文；下方一行插件目录链接（`plugins/{manager,providers,search,mcp,changes,markdown,prompts}` → `tree/main/plugins/…`）
14. 结尾 CTA：`熟悉的终端，新的编码代理。` + 页脚（品牌列下 GitHub / Releases 两个链接；素材来源、事实核对、关于本站）

## 视觉与交互（v7.1 设计语言，v8 截图）

- **深色单主题**：`body` 背景 `#090909`，面板 `#0c0c0e`–`#151518`；文字主白 `#fff`、次级 `#b5b5b5`、弱 `#929296`、`#85858b`。已去掉亮色主题与主题切换，无第二套样式。
- **近单色**：除语义色外不使用彩色——绿色 `#7cdeba` 仅用于状态点、diff 新增行与 `+` 行数，红 `#ff8b80` 仅用于删除行，蓝 `#8ab4ff` 仅用于 Manager 气泡标识，黄仅用于 Python 提示点，macOS 红绿灯是唯一的系统色。无渐变光晕、无霓虹、无噪点、无粒子。
- **字号层级**（照参考站尺度，系统字体栈）：H1 62px / 500 / 1.12；居中章节标题 72px / 600 / -0.045em；分栏与子标题 42px / 600；卡片标题 30px；首屏副标 26px / 500 `#f5f5f7`；正文 15–19px 灰阶。390 下 H1 38px、章节标题 38px。
- **版心与节奏**：容器 `max-width: 1120px`（+48px padding），每章上下 `padding: 115px`；章节间不画分割线、不做色块。
- **首屏主视觉与各章配图**：10 张真实前端截图（见上表），统一走 `figure.shot`：1120px 宽、`border-radius: 16px`、1px 描边、大阴影，图下 12.5px 灰色说明「界面截图取自 Nori 真实前端（`nori-ui`）…；演示数据」。首屏图 eager + `fetchpriority="high"`，其余 `loading="lazy"`；全部写死 `width/height` 防抖。窄屏 900 / 600 下并排图转单列、圆角降到 12px。
- **交互（克制）**：滚动淡入（一次）、导航滚动后加半透明底、目录当前分区高亮、代码块复制（Clipboard API，失败回退 `execCommand`）、锚点跳转后焦点交给标题；无跑马灯、无浮签、无 3D 倾斜、无光标光晕、无粒子、无数字滚动、无滚动进度条。
- **响应式**：断点 1080 / 900 / 600；1440 / 768 / 390 三档均 `scrollWidth == clientWidth`，无溢出、无重叠；窄屏卡片与分栏转单列，矩阵表在自身容器内横向滚动。
- **无障碍**：`header/nav/main/section/footer` 语义标签、`aria-label`、每张截图都有描述性 `alt` 与 `<figcaption>`、`:focus-visible`、跳转链接；`prefers-reduced-motion: reduce` 下关闭过渡与渐显（内容直接可见），`scroll-behavior` 回落为 `auto`。
- **外链入口（v9）**：导航右上「GitHub」（内联 SVG octocat + 文字）与白胶囊「下载」；首屏白胶囊「下载」+ 描边按钮「GitHub」（`.pill-outline`）；文档 22 格整格可点（`a.doc`，hover 变亮、文件名后带淡色 ↗）；页脚 `GitHub` / `Releases`。全部 `target="_blank" rel="noopener"`，全文无 `href="#"` 占位。
- **无外部请求**：样式、脚本、图片全在目录内；截图是 `assets/shots/` 下的本地 PNG，无 base64 大图、无 `data:` 图片（仅 GitHub 入口的 octocat 为内联 SVG）；外链都是 `<a>`，加载页面时不会发出请求。

## 验收实测（v11，Playwright Chromium，`python3 -m http.server 8931`）

| 项 | 1440×900 | 768×1024 | 390×844 |
| --- | --- | --- | --- |
| `scrollWidth == clientWidth` | 1440 == 1440 | 768 == 768 | 390 == 390 |
| 未裁剪溢出元素 `overflowCount` | 0 | 0 | 0 |
| 兄弟元素重叠 `docOverlap` | 0 | 0 | 0 |
| `body` 背景 | `rgb(9, 9, 9)` | `rgb(9, 9, 9)` | `rgb(9, 9, 9)` |
| console / pageerror | 0 | 0 | 0 |
| 外部请求 / 失败请求 | 0 / 0 | 0 / 0 | 0 / 0 |
| `.reveal` 未显示数 | 0 | 0 | 0 |
| 工具卡数量 | 9 | 9 | 9 |
| 首屏截图宽 / H1 | 1120px / 62px | 720px / 52px | 354px / 38px |
| 文档索引链接 / 合格 | 22 / 22 | 22 / 22 | 22 / 22 |
| 外链（`target=_blank rel=noopener`） | 37 / 37 | 37 / 37 | 37 / 37 |
| 整页高度 | 约 24522px | 约 28435px | 约 31119px |

- 配色与 10 张真实截图沿用 v10，v11 未改动 `assets/style.css`、`assets/app.js` 与 `assets/shots/`。
- `grep -c 'win win-a\|filewin\|win-mgr\|uiwin\|class="desks"\|chg-card\|mock-note' index.html` = **0**；`file://` 直接打开：12 张图全部 `naturalWidth > 0`、无报错、无外部请求、无横向滚动。
- 外链：37 个 `<a href^="http">` 全部 `target="_blank" rel="noopener"`；`href="#"` = 0；22 个文档格 22 个都指向 `blob/main/…`；32 个唯一 URL 的 HTTP 状态为 31×200 + 1×302（`releases/latest` → v0.3.0）；新预发布 tag 与 `docs/releases/v0.3.1-pre.2.md` blob 均 200。
- `prefers-reduced-motion: reduce`：`.reveal` 未显示数 0，`scroll-behavior: auto`，无报错。
- 截图（交付时位于 `/tmp`）：`nori-v11-desktop.png` / `nori-v11-desktop-full.png`、`nori-v11-tablet.png`、`nori-v11-mobile.png` / `nori-v11-mobile-full.png`。
- 线上 grep 关键串：`v0.3.0 正式版 · v0.3.1-pre.2 预发布`、`releases/tag/v0.3.1-pre.2`、`docs/releases/v0.3.1-pre.2.md`（见 v11 版本记录）。
- v9 额外在 1024 与 901（导航分区链接仍显示的最窄两档）复测：无溢出、无重叠、无报错；768 与 390 下 `nav-cta` 靠右贴边（`ctaR` 748 / 370，`navR` 768 / 390）。

## 版本记录

### v11（当前）——同步 Nori v0.3.1-pre.2（预发布）

- **版本口径**：Latest 正式版仍是 **v0.3.0**（`releases/latest` 仍 302 → v0.3.0）；最新预发布是 **v0.3.1-pre.2**（仓库 commit `ca89f41`，GitHub Release `prerelease: true`，published 2026-12-27T10:09:34Z；tag 与文档链接均 200）。首屏 eyebrow、`.hero-pre` 行、`#what` 脚注、结尾 CTA、页脚全部统一为 v0.3.1-pre.2；`releases/tag/...` 从 pre.1 改指 pre.2；`v0.3.1-pre.1` 仅保留在文档历史条目中。
- **文档章节**：新增 `docs/releases/v0.3.1-pre.2.md` → `blob/main/docs/releases/v0.3.1-pre.2.md`（`.doc-pre`，标「预发布，非 Latest」），排在 `v0.3.1-pre.1.md` 之前（两枚预发布按版本从新到旧）；`v0.3.1-pre.1.md` 条目保留为历史预发布；文档计数 21 → 22，外链 36 → 37（唯一 URL 31 → 32）。
- **上下文编辑器修复（新内容）**：`#context` 三栏下、错误脚注上方新增一条脚注：v0.3.1-pre.2 用单个原生可见 `<textarea>` 在同一坐标系渲染正文与光标，修复软换行时光标错位（切换软换行保留光标、选区与撤销栈），行号改为工具栏实时逻辑位置「第 X 行 · 第 Y 列」（选中时附字符数）；Backspace / Ctrl+Z 卡死源于行列计算反复读取 `textarea.value`（O(N²)），改为只读一次后，约 72 万字符时单次撤销从约 1.25 秒降到约 30 毫秒。pre.1 的其余内容不变。
- **未动**：10 张真实截图与 `assets/shots/`、`assets/style.css`、`assets/app.js`、配色与版式；仅改 `index.html` 与 `README.md`。

### v10（历史）——同步 Nori v0.3.1-pre.1（预发布）

- **版本口径**：Latest 正式版仍是 **v0.3.0**，最新预发布是 **v0.3.1-pre.1**（GitHub 上 `isPrerelease: true`，UTC 2026-12-27 08:10；`releases/latest` 仍 302 → v0.3.0）。首屏 eyebrow 改为「v0.3.0 正式版 · v0.3.1-pre.1 预发布 · 插件优先的编码 Agent 运行时」；首屏副 CTA 下新增 `.hero-pre` 一行：「最新正式版 v0.3.0 · 预发布 v0.3.1-pre.1：provider presets、多模态 read、详细错误报告」，两个版本都链到 GitHub；`#what` 脚注列明 Latest / 预发布与插件版本（Manager 0.2.2、providers **0.2.0**、Markdown 0.2.1、changes 0.1.0、Search / MCP 0.1.0）；结尾 CTA 与页脚同步。
- **文档章节**：新增 `docs/releases/v0.3.1-pre.1.md` → `blob/main/docs/releases/v0.3.1-pre.1.md`（`.doc-pre`，描述标注「预发布，非 Latest」）；`v0.3.0.md` 描述改为「当前 Latest 正式版」；`docs/context.md`、`errors.md`、`tools.md`、`runtime.md` 四条描述按新文档补上工具批次顺序、`reasoning` 回传、多行详细错误、图片 `read`、思考档位与 `reasoning_passthrough`、`models.dev` 目录。文档计数 20 → 21，外链 33 → 36。
- **正文事实**：
  - 工具：`read` 支持 PNG / JPEG / GIF / WebP 按当前模型输入模态作为图像附件插入上下文，读图必填 `context_reason`，模态未确认时乐观发送、明确不支持时返回清晰错误（`offset` / `limit` 仅文本）；`context_insert` 的 `items` 可带 `paths`（每项 1–8 张本地图片）。
  - 上下文：`last_good` 只在模型调用接受请求后写入，回滚到的是真正被接受过的版本；同批工具结果始终连续排列，并行 `read` 图片产生的插入项排在整批 `tool` 结果之后，回合开始会把旧会话里夹在批次中间的非 `tool` 条目挪到整批之后自愈。
  - 错误：脚注补充「错误串第一行是结论、往下是完整诊断（上游响应体、关键请求头、脱敏后的请求摘要、traceback）；界面默认只露第一行，可展开「详细信息」并一键复制完整错误，密钥与 base64 媒体展示前脱敏」。
  - providers：卡片 `providers · 0.2.0`；预置服务商来自 `models.dev`（内置 138 个预设、离线回退缓存）；思考档位按模型目录原值原序保留（DeepSeek 的 `none` / `low` / `high` / `max`），支持 `variants` 与 `effort_source`（auto / manual）；Anthropic 预算 `none` 转禁用，其余 1024–32768 tokens；`reasoning_passthrough`（auto / on / off）控制 `reasoning_content` 回传；模型元数据按「手动 > 上游 `/models` > `models.dev`」补齐。
- **未动**：10 张真实截图与 `assets/shots/`、`assets/app.js`、配色版式；新增 CSS 仅 8 行 `.hero-pre` + `a.doc.doc-pre`。

### v9（历史）——真实外链入口

- **仓库与发布页**：GitHub `https://github.com/wangyuahn/nori`（public，默认分支 `main`），最新 Release `https://github.com/wangyuahn/nori/releases/latest`（302 → v0.3.0）。所有外链 `target="_blank" rel="noopener"`，全文 `href="#"` 为 0。
- **顶栏**：右侧新增「GitHub」（内联 octocat 图标 + 纯文字，12px 灰字）与「下载」（白底胶囊 `pill-sm` → releases/latest）；原「开始上手」胶囊改成导航分区链接「上手」→ `#start`；≤ 900px 隐藏分区链接，`nav-cta` 增加 `margin-left:auto` 保持靠右。
- **首屏 CTA**：主按钮白胶囊「下载」→ releases/latest，次级描边按钮「GitHub」（新增 `.pill-outline`，1px 半透明白描边 + octocat 图标）→ 仓库首页，保留文字链「看它长什么样 →」→ `#interface`。
- **文档章节**：20 个条目全部由 `<div class="doc">` 改成真实 `<a class="doc" href="https://github.com/wangyuahn/nori/blob/main/…" target="_blank" rel="noopener">`（`README.md`、`docs/{context,core-api,errors,tools,plugin-api,packages,runtime}.md`、`docs/releases/v0.3.0.md` 与 `v0.1` / `v0.2` / `v0.2.1` / `v0.3` / `v0.3.0-pre.1…pre.7`），引导句改为「以上文档均在仓库的 `docs/` 目录（`README.md` 在仓库根目录），点文件名在 GitHub 上读原文」；文件名后带淡色 `↗`，hover 变白；网格下方新增一行插件目录链接（`plugins/{manager,providers,search,mcp,changes,markdown,prompts}` → `tree/main/plugins/…`）。
- **页脚**：品牌列下新增 `GitHub` 与 `Releases` 两个链接（`.foot-links`）；「关于本站」补一句「外链只指向 GitHub 仓库与 Releases」。
- **新增 CSS（约 60 行）**：`.pill-outline`、`.gh-ico`、`.nav-ext`、`a.doc:hover` / `a.doc>code::after`、`.doc-plug`、`.foot-links`，以及 ≤900 / ≤600 的少量间距微调。
- **未动**：其它章节文字、10 张真截图与 `assets/shots/`、`assets/app.js`、整体配色与版式。页面运行时仍 0 外部请求（外链是 `<a>`，不会在加载时请求）。
- **链接状态码（`curl -sI -o /dev/null -w '%{http_code}'`）**：仓库 200；releases/latest 302；README / 7 份 docs / 12 份 releases / 7 个插件目录全部 200（29 个唯一 URL，0 失败）。

### v8（历史）——界面图全部换成真实前端截图

- **打回原因**：v7 的 6 处「界面示意」是用 HTML/CSS 手画的假窗口，不是真实渲染。v8 全部删掉，换成真实 Nori 前端截图。
- **删掉的手画假界面**：首屏 `.win.win-a`（含 `.win-chrome` / `.win-body` / `.wside` / `.wmain` / `.wpanel` / `.wcomposer` / `.panel-usage` / `.turncard` / `.diff` 等）、上下文 `.filewin`（`.fw-*` / `.ft` / `.fs-*`）、Manager `.win.win-mgr`（`.mgr-body` / `.mgr-chat` / `.mgr-side` / `.loop` / `.kv` / `.tiers`）、changes `.chg-card`（`.diff-float`）、桌面版 `.desks`（`.desk*` / `.lights` / `.wctl`）、界面 `.uiwin`（`.uibody` / `.uichat` / `.uiside` / `.uicard` / `.inject` / `.cpop` / `.win-chrome` 复用）、两段 `<p class="mock-note">`、`.pybar` 假提示条、`.callout-side`、`.uicard-welcome` / `.welcome-img`；`index.html` 里 `grep -c 'win win-a\|filewin\|win-mgr\|uiwin\|class="desks"\|chg-card\|mock-note'` = 0。
- **删掉的 CSS**：`/* 拟真窗口 */` 整段（约 165 行）、`/* 上下文 */` 的 `.filewin*` / `.fw-*` / `.ft*` / `.fs-*`（约 44 行）、`/* Manager */` 的 18 行假窗口规则（保留 `.split*`）、`.chg-card*` / `.diff-float*`、`/* 桌面版 */` 的 `.desks*` / `.desk*` / `.lights*` / `.wctl*`、`/* 界面一览 */` 整段（约 45 行）、`.pybar*`、`.mock-note`、`.uicard-welcome` / `.welcome-img`，以及所有媒体查询里的 `.win-body` / `.wpanel` / `.win-mgr` / `.mgr-body` / `.mgr-side` / `.mgr-chat` / `.fw-body` / `.fw-side` / `.fw-tree` / `.fw-code` / `.uibody` / `.uiside` / `.uichat` / `.desks` / `.win-chrome` / `.win-url` / `.wside` / `.diff-float` / `.chg-card` / `.msg` 残留与 `@media (max-width:1200px)` 整块。`assets/style.css` 34 KB → 20 KB。
- **新增的截图**：`assets/shots/` 共 10 张（1.9 MB）：`activity-panel.png`（首屏）、`context-panel.png`（上下文）、`manager-thread.png`（Manager）、`settings-plugins.png`（插件）、`settings-model.png` + `change-card.png`（随包插件）、`diff-panel.png` + `welcome.png` + `context-popover.png` + `summary-dialog.png`（界面）。来源：用仓库 `promo/qa_server.py`（真实 `apps/nori-ui/dist` + 插件 UI bundle + mock bridge）与 `promo/capture_qa_ref.py` 的场景，Python Playwright Chromium `deviceScaleFactor=2` 重拍，Pillow 等比缩放 + `optimize=True` 存 PNG。只读仓库，未改 `nori-rust` 任何文件（`promo/__pycache__` 用 `PYTHONDONTWRITEBYTECODE=1` 避免写入）。
- **新增的 CSS**：`figure.shot` / `.shot img`（1120px 宽、16px 圆角、1px 描边、阴影）、`.shot figcaption`（12.5px 灰字居中）、`.shot-pair`（欢迎页 + 用量浮层并排，`1.55fr / 1fr`，窄屏单列）、`.shot-inline`（简介窗，620px 宽右对齐），以及 900 / 600 两档响应式微调。
- **说明口径**：图注统一为「界面截图取自 Nori 真实前端（`nori-ui`）：<画面内容>；演示数据」；`<figure>` 没有 `role="img"`（真实 `<img>` + `<figcaption>`）；页脚改为「页面截图（`assets/shots/`）来自仓库真实前端渲染（`apps/nori-ui` 的 `dist` 与插件 UI，在本地 mock bridge 上拍摄），演示数据」。
- **桌面版一章不配图**：仓库里没有真实 Electron 窗口截图，原本那张手绘「macOS 红绿灯 / 无边框」双窗示意已删，改为纯文字三栏 + Python 说明卡；没有用前端截图冒充桌面外壳。
- **`nori-work.png` 保留**：它在真实前端的欢迎页里出现（见 `welcome.png`），页脚与「界面」一节仍说明其来源。

### v7.1 —— 三处版面修补

- 文档索引格内联 `code` 被当块级 → 改为 `.doc>code` 只作用于标题行，`p code` 恢复 inline 并加淡底（`.doc p code`）。居中副句加 `text-wrap:balance`、`max-width` 760 → 820px；`#architecture` 副句补 `<br>`；`#start` 第二段缩短。首屏副标压到两行（700 → 800px、`balance`、文案精简）。

### v7（历史）——改成 Apple 式深色极简单色长页

- **视觉体系整体重做**：删除 v6 的浅/深双主题、亮色 token、`#117758` / `#7cdeba` 作为主强调色的用法、渐变文字、柔光、噪点 `data:` SVG、跑马灯、浮签、3D 倾斜、光标柔光、粒子画布、数字滚动、滚动进度条、回到顶部按钮、展示台三档配色切换、主题切换按钮与 `localStorage` 记忆。改为 `#090909` 单主题、白/灰阶、系统字体栈、1120px 版心、115px 章节留白、72px 居中大标题、白底黑字 `9999px` 胶囊按钮。`assets/app.js` 从 21 KB 精简到 4.5 KB。
- **重新拟写全部中文标题与副句**：首屏 `一个回合，一份上下文。`；各章 `薄到可以读完，也改得动。`、`从界面到磁盘，每一层都在本机。`、`上下文，就是一个文件。`、`九个工具，够用了。`、`你只管说目标，剩下的它来盯。`、`能拆，能停，也能整个换掉。`、`插件，像包一样装。`、`模型、搜索、公式、改动，都是插件。`、`关掉浏览器，它还是个应用。`、`每一件事，都在它该在的地方。`、`从源码，到 127.0.0.1:8787。`、`都在仓库里。`、`熟悉的终端，新的编码代理。`
- **首屏主视觉自建**：新增 1120px 宽的拟真 Nori 窗口（三栏：活动列表 / 对话 + 工作过程 + 冻结改动卡片 / 逐行 diff + 六类上下文用量），全 HTML/CSS 文本，无图片、无 base64；Manager 与「界面」两节各有第二、第三个窗口示意；桌面版一节新增 macOS 红绿灯与 Windows/Linux 无边框双窗示意。
- **章节编排**：按参考站节奏重排为「首屏大图 → 两栏陈述 → 居中大标题章节 → 左右分栏 → 卡片网格 → 结尾 CTA → 极简页脚」；新增 `#context`、`#packages`、`#ecosystem`、`#desktop`、`#interface` 独立章节，v6 的 9 个功能分块内容全部保留并重新分配。
- **保留的 v6 事实**：v0.3.0 正式版（取代 pre.1–pre.7）；Manager 插件 **0.2.2**、`wait_activities` **1–900 秒、默认 900**（提前完成提前返回）、三档动态自主契约（无 1/4/12 硬配额）、多轮自主监督循环（同一回合内、无后台自唤醒）、安全熔断 60 批次 / 180 次投递、`dispatch` 默认 `wait=true` / 120 秒窗口 / `wait_timed_out`、停止 Manager 不取消已派 Task、11 个管理工具、`prompts.json` / `rules.py` 规则引擎（11 种事件、`@when_context`、四种占位符、mtime 热重载、`hooks_global`）；**9 个内置工具**（含 `bash_background` 与 `wait` 的 1–1700 秒窗口）；上下文文件（`last_good` 回滚、`log/broken/`、`context_reason` 1–120 字、工具配对修补、`.turn.lock`、六类用量明细）；错误策略（重试 2 次、`Retry-After` ≤30 s、400/422 不重试、`{error, kind}`）；插件体系（`plugin.toml`、行 JSON 协议、11 种钩子、插槽、渲染器优先级 110、`POST /api/plugins/{id}/call`）；包管理器（源、semver 回溯 20,000 步、sha256、link、每 1.5 秒热加载）；providers / MCP / search 的参数与限制；Markdown **0.2.1**（含 `markdown-thinking`）与 changes **0.1.0**（单文件 2 MB、每轮 300 快照）；桌面版（Electron、自带 Chromium、macOS `frame: true` + `hiddenInset` 红绿灯、Windows/Linux 无边框自绘、单实例、外链白名单、打包版禁 Reload/DevTools 与 Ctrl/Cmd+R·F5、`<NORI_HOME>/logs/server.log` 5 MB 轮转、`NORI_WORKSPACE`、六个默认插件随包与升级刷新、`NORI_HOME` 共用）；**Python ≥ 3.9（推荐 3.11+）**、`NORI_PYTHON`、缺 Python 提示条与 `POST /api/plugins/retry`；发布矩阵（Linux x86_64/ARM64 AppImage+deb+rpm、macOS arm64 `macos-latest` / x64 `macos-15-intel` dmg、Windows x64 NSIS+MSI 与 ARM64 仅 NSIS、`builderArgs`、ad-hoc 签名与未公证打开方式、11 个安装包校验、`--clobber`、标签含 `-` 为 prerelease）；README 的构建/链接/启动/桌面/验证命令原文；文档索引含 `docs/releases/v0.3.0.md`；页脚素材来源（`nori.png` / `nori-work.png` 来自 `apps/nori-ui/public`）。
- **核对补充**：`nori-work.png` 在真实界面里用于**空活动的欢迎区**（`Conversation.tsx` 的 `chat-welcome`，文案「今天想做点什么？」），v7 据此放进「界面」一节的空活动欢迎卡，并在页脚与正文说明来源；`README.md` 作为文档索引第一项列出；新增活动/会话接口清单（`POST/GET /api/sessions`、`PATCH /api/sessions/{id}`、`messages`、`model`、`sender: "manager"`、409 语义）；首屏与 Manager 示意窗口下方标注「界面示意，非真实截图」。
- **删掉的内容**：主题切换与全部浅色样式；`assets/style.css` 中 79 KB 的双主题/动效/旧组件样式；`app.js` 中粒子、视差、光标、倾斜、数字滚动、进度条、回到顶部、展示台切换、主题记忆；首屏跑马灯与浮签；旧版 8 块功能长文中的重复叙述（同一事实只在一处完整说明，其他章节引用参数）。
- **新增文件**：无。仅改写 `index.html`、`assets/style.css`、`assets/app.js`；`README.md` 增本节。
- **复核修补（v7.1）**：① 文档索引格的内联 `code` 被误设成块级，导致 `docs/tools.md` 与 `v0.3.0-pre.4.md` 两格的说明被拆成四行；改为 `.doc > code` 只作用于标题行，`p code` 恢复 inline 并加淡灰底与 `.92em` 字号。② 居中副句加 `text-wrap: balance`，`max-width` 760px → 820px，`#architecture` 的说明补一个 `<br>`，`#start` 的第二段缩为「工具在启动目录（`--workspace`）运行」；1440 下 12 条居中副句全部两行且无孤字，768/390 下无尾部一两个字符成行。③ 首屏副标从 3 行压到 2 行（宽度 700 → 800px、加 `balance`、文案精简为「一个回合循环、一份可直接编辑的上下文文件、九个内置工具、可热加载插件，以及带依赖解析的包管理器。」）。

### v6（历史）——同步仓库 v0.3.0

- 版本口径改为正式版 v0.3.0，文档索引加入 `docs/releases/v0.3.0.md`（取代 pre.1–pre.7）；内置工具 7 → 9（`bash_background`、`wait`）；Manager 插件 0.2.2 / 当时记录 0.2.1、`dispatch` 默认 `wait=true`、`wait_activities` 窗口、三档动态契约、多轮监督循环与 60/180 熔断、停止与取消语义；Python ≥ 3.9、`NORI_PYTHON`、`POST /api/plugins/retry`；发布矩阵改为 `macos-latest` / `macos-15-intel`、Windows ARM64 仅 NSIS、`builderArgs`、ad-hoc 签名、11 个安装包校验；桌面版无边框 / 红绿灯 / 单实例 / 外链白名单 / 日志 / 默认插件随包；Markdown 0.2.1 + `markdown-thinking`。

### v1–v5（历史）

- v1：首屏、定位、架构、8 个功能分块、界面示意、上手、文档索引、页脚。
- v2：浅/深双主题、卡片微交互、导航滑块、滚动进度条、滚动渐显。
- v3：柔光/网格/噪点首屏、Electron 桌面版、发布工作流表格、界面展示台。
- v4：粒子画布、逐字揭示、3D 倾斜、数字滚动等动效（v7 已全部移除）。
- v5：同步 v0.2 / v0.2.1 / v0.3，新增变更预览、Electron 桌面版、界面示意扩展。

## 事实核对过的仓库文件（只读）

- `README.md`（定位、开发版运行、桌面版与发布、验证命令）
- `docs/core-api.md`、`docs/context.md`、`docs/errors.md`、`docs/tools.md`、`docs/plugin-api.md`、`docs/packages.md`、`docs/runtime.md`
- `docs/releases/v0.1.md`、`v0.2.md`、`v0.2.1.md`、`v0.3.md`、`v0.3.0-pre.1.md`…`v0.3.0-pre.7.md`、`v0.3.0.md`、`v0.3.1-pre.1.md`、`v0.3.1-pre.2.md`（仓库 HEAD `ca89f41`）
- `crates/`（`nori-core`、`nori-plugin`、`nori-pkg`、`nori-bridge`、`nori-cli`）与 `plugins/`（`manager`、`providers`、`mcp`、`search`、`markdown/package`、`changes`）、`examples/`
- `plugins/manager/plugin.toml`（version 0.2.2）、`plugins/markdown/package/plugin.toml`（0.2.1）、`plugins/changes/plugin.toml`（0.1.0）
- `apps/nori-ui/src/components/Conversation.tsx`（`nori-work.png` 的空活动欢迎区）、`apps/nori-ui/public/`（两张图片及尺寸）
- `apps/nori-desktop`、`.github/workflows/release.yml`（发布矩阵与 11 个安装包校验）
- `promo/qa_server.py`、`promo/demo_data.py`、`promo/capture_qa_ref.py`、`promo/qa/ref_*.png`（真实前端截图来源与场景；只读）

## 取舍与未覆盖

- 单页静态，未拆多页；文档索引卡片显示仓库内相对文件名，链接指向 GitHub `blob/main/…` 原文。
- 不写任何仓库没有的数字或背书：没有下载量、Star 数、用户数、赞助商、ICP 备案号；下载按钮指向 GitHub `releases/latest`（当前指向 v0.3.0），`#start` 的 CTA 指向本页上手章节。
- 截图里的数据是演示数据（`promo/demo_data.py` 的 aurora 示例），组件与样式是真实前端；截图中出现的模型名（`claude-sonnet-4-5`、`gpt-5.2`、`kimi-k3`、`deepseek-v3.2`）、思考档位（关闭 / 极低 / 低 / 中 / 高 / 极高）与插件版本（Manager 0.2.2、Markdown 0.2.1 等）来自 `promo/demo_data.py` 与各 `plugin.toml`，页面正文的版本口径仍以仓库为准。
- 桌面版一章没有真实 Electron 窗口截图，因此不配图，只用文字描述 macOS 红绿灯（`frame: true` + `hiddenInset`）与 Windows / Linux 无边框自绘控制。
- 截图为 2x 拍摄后等比缩到 2000px（主图）/ 1400–1600px（设置与欢迎）/ 原尺寸（小窗与卡片），未做有损压缩以外的处理；站点总大小约 2.0 MB。
- 省略实现层细节（Rust 类型签名、完整错误表、内部锁与并发实现），只保留面向使用者且可核验的事实；`plugins/prompts` 仅作为已并入 Manager 的历史产物不单独宣传。
