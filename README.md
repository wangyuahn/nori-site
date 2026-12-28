# Nori 介绍站 · v12

中文「Nori 介绍」纯静态网站，介绍 Rust 重写的插件优先编码 Agent 运行时 [Nori](https://github.com/wangyuahn/nori)。

- **线上地址（v11 版本仍在线上；v12 仅本地提交、未 push）**：https://wangyuahn.github.io/nori-site/
- **GitHub 仓库**：https://github.com/wangyuahn/nori
- **版本口径**（已核对 `nori-rust` 的 `crates/*/Cargo.toml`、`docs/releases/` 与 GitHub Releases）：
  - **Latest 正式版**：`v0.3.0`（GitHub Release `prerelease=false`，`releases/latest` 302 → `tag/v0.3.0`）。
  - **最新预发布**：`v0.3.1-pre.2`（crates 版本 `0.3.1-pre.2`，GitHub Release `prerelease=true`，文档 `docs/releases/v0.3.1-pre.2.md`）。main 上在此之后的未打 tag 提交不计入发布口径。

---

## 一、预览方式

纯静态、零构建、零外部请求，`file://` 与任意静态服务器都可打开。

1. **直接双击打开（file://）**：
   用浏览器直接打开本目录下的 `index.html`（首页）或任意子页 `plugins.html` / `context.html` / `manager.html` / `docs.html`。
   全部 CSS、JS、图片均为本地相对路径，`<script defer src="assets/app.js">` 是普通脚本（非 `type="module"`），无跨文件 `import`，在 `file://` 下不受 CORS 限制。
2. **本地 HTTP 服务预览（推荐，支持跨文档 View Transitions）**：

   ```sh
   cd /home/wyh/code/nori-site
   python3 -m http.server 8012 --bind 127.0.0.1
   # 浏览器打开 http://127.0.0.1:8012/
   ```

   部署到 GitHub Pages（仓库 `wangyuahn/nori-site`）后从 `main` 分支根目录提供静态文件，`.nojekyll` 已保留；所有页面间跳转都是相对文件名（如 `plugins.html`），在 `/nori-site/` 子路径下也能正常跳转，不使用 `/plugins.html` 这种根绝对路径。

---

## 二、文件清单

```text
nori-site/
├── index.html          # 首页：6 个叙事区块（ hero 主视觉 / 三个差异点 / 上下文模拟器 / 插件插槽图 / 真实截图画廊 / 三行命令 CTA ）
├── plugins.html        # 子页：插件与包管理
├── context.html        # 子页：上下文与运行时
├── manager.html        # 子页：Manager 监督者
├── docs.html           # 子页：上手与文档
├── README.md           # 本说明
├── .nojekyll           # 让 GitHub Pages 跳过 Jekyll
├── nori.png            # Nori 像素海苔猫标志（favicon、顶栏与页脚 brand）
├── nori-work.png       # 敲电脑的海苔猫吉祥物（首页 hero 浮动信息小卡片 fc-2 引用，故保留）
└── assets/
    ├── style.css       # 全部样式：明暗双主题变量、噪点纹理、排版、组件、动效、响应式与 reduced-motion
    ├── app.js          # 全部交互逻辑（普通 IIFE + defer，无模块跨文件依赖，零第三方库）
    └── shots/          # 10 张 Nori 真实前端截图（全部保留）
        ├── activity-panel.png     # 首页 hero 3D 主视觉
        ├── context-panel.png      # 首页画廊 + context.html 上下文页配图
        ├── manager-thread.png     # 首页画廊 + manager.html Manager 页配图
        ├── diff-panel.png         # 首页画廊逐行 diff 配图
        ├── settings-plugins.png   # plugins.html 默认插件设置截图
        ├── settings-model.png     # plugins.html providers 模型设置截图
        ├── change-card.png        # plugins.html changes 改动卡片截图
        ├── summary-dialog.png     # manager.html 记忆整理弹窗截图
        ├── context-popover.png    # 保留素材（v8 真实截图之一）
        └── welcome.png            # 保留素材（欢迎页截图，内嵌 nori-work.png）
```

全部 `assets/shots/` 真实截图均保留；首页使用 `activity-panel.png`、`context-panel.png`、`manager-thread.png`、`diff-panel.png` 共 4 张（主视觉 1 张 + 画廊 3 张），其余真实截图放在对应主题子页展示。

---

## 三、5 个页面的职责与信息架构

五页共享同一顶栏（品牌 + 5 个页签当前页高亮 + 主题切换按钮「浅色 / 深色 / 自动」+ GitHub + 下载胶囊按钮 + 移动端汉堡抽屉菜单）与统一页脚。

| 页面文件 | 职责与内容 | 引用截图 |
| --- | --- | --- |
| `index.html` | **首页（减负）**，仅 6 个叙事区块：<br>① Hero：定位主张（“编码 Agent，不必是黑盒”）+ `activity-panel.png` 3D 视差主视觉 + 4 个核心数字计数 + 版本胶囊；<br>② 为什么是 Nori：Manager 盯目标、上下文即文件、插件能拆能换三张卡片；<br>③ 上下文就是文件：内嵌可交互 `transcript.json` 模拟器；<br>④ 界面也是插件拼图：插件插槽 / 开关交互图；<br>⑤ 真实截图画廊：3 张最出彩真实截图（可点击灯箱放大）；<br>⑥ 快速开始 CTA：下载按钮 + 三行（带续行符）构建启动命令 + 去子页入口。 | `activity-panel.png`、`context-panel.png`、`manager-thread.png`、`diff-panel.png` |
| `plugins.html` | **插件与包管理**：一个包的三样东西（`plugin.toml` / 行 JSON 进程 / `activate(host)`）、界面插槽与渲染器交互图（第二实例）、六个随包插件详解（版本、职责、Python 依赖说明）配 3 张设置截图、11 种钩子分组与失败语义、优先级规则、`nori pkg` 子命令与 SPEC / semver 回溯 / sha256 / 1.5s 热加载 / `~/.nori` 结构。 | `settings-plugins.png`、`settings-model.png`、`change-card.png` |
| `context.html` | **上下文与运行时**：`~/.nori` 会话目录树、`last_good` 回滚条件、`context_reason` 规则、`reasoning` 回传规则、一个回合四步（滚动进度线点亮）、可交互 `transcript.json` 模拟器（独立实例）、九个内置工具按 4 组归纳（执行与后台 / 读与看 / 写与改 / 搜索与上下文）、错误重试与脱敏详细报告。 | `context-panel.png` |
| `manager.html` | **Manager（0.2.2）**：低 / 中 / 高三档自主契约交互切换器（分寸、交回时机、偏航代价）、真实会话截图与记忆整理弹窗、严格动手边界 / 停止不连坐 / 长窗口等待（900s）/ 409 与无后台自唤醒、11 个管理工具按 4 组列表、`prompts.json` 与 `rules.py` DSL（`@on`、`@when_context`、占位符、mtime 热重载）。 | `manager-thread.png`、`summary-dialog.png` |
| `docs.html` | **上手与文档**：源码四步构建与测试验证、桌面安装包矩阵（Linux / macOS / Windows 格式与未公证 / SmartScreen 说明）与本地打包步骤、CLI 与环境变量速查表（对照 `crates/nori-cli/src/main.rs`）、精选文档索引（8 篇核心文档卡片 + 插件源码目录标签云 + 常用 HTTP 入口，不再做 20+ 平铺墙）、版本说明卡片（v0.3.0 Latest、v0.3.1-pre.2 预发布、v0.3.1-pre.1 历史条目）与折叠的更早版本档案。 | 无（以命令行与结构化文档为主） |

### 首页迁走了哪些手册级细节（迁到哪里）

| 原 v11 首页内容 | 去向 |
| --- | --- |
| 五个 crate 职责表、界面/桥接/核心分层图、可替换 trait 表 | 精简融入 `plugins.html` / `context.html` 与首屏引言（核心只讲“一个循环 + 一个文件 + 插件”），不再在首页铺表 |
| 9 个内置工具逐个参数与默认值大表 | 迁到 `context.html#tools` 按 4 组归纳（保留关键默认值但去掉参数表墙） |
| 11 个管理工具清单逐个平铺 | 迁到 `manager.html#tools` 按 4 组归纳（发现与建活动 / 派发与等待 / 简介与指导 / 记忆与规则） |
| 11 种钩子清单与 `plugin.toml` / 行 JSON 协议细节 | 迁到 `plugins.html#anatomy` 与 `plugins.html#hooks`（按生命周期 / 模型前后 / 工具前后分组） |
| `nori pkg` 全命令与 SPEC 表、`~/.nori` 目录树 | `nori pkg` 子命令与 SPEC 迁到 `plugins.html#packages`；会话目录树迁到 `context.html#file` |
| 上下文编辑器「第 X 行 · 第 Y 列 / Backspace O(N²) 卡死修复」版本修复脚注 | 从首页移除；版本修复信息归入 `docs.html#releases` 的 `v0.3.1-pre.2` 发布说明卡片描述 |
| CLI 全选项与环境变量墙 | 迁到 `docs.html#cli` 速查表 |
| 22 条文档链接平铺墙 | 迁到 `docs.html#doc-index` 分组呈现（8 篇核心精选 + 插件目录标签云 + 折叠历史版本档案） |
| 桌面版发布矩阵与打包细节 | 精简后放入 `docs.html#desktop`（下载矩阵 + 首次打开提示 + 本地打包说明） |

---

## 四、主题配色与字体方案

### 1. 配色：海苔绿 × 琥珀 × 暖纸白（非烂大街蓝紫渐变）

设计母题来自 Nori 名字（海苔）与吉祥物像素猫的薄荷绿像素、以及 `nori-work.png` 里的琥珀色星星。

| 变量 | 深色主题（`data-theme="dark"`） | 浅色主题（`data-theme="light"`） |
| --- | --- | --- |
| 页面背景 `--bg` | `#101310`（带绿调的墨黑，非纯黑平涂） | `#f6f3ec`（暖纸白 / 米白，非刺眼纯白） |
| 卡片 / 抬升面 `--bg-card` / `--bg-elev` | `#151915` / `#171b17` | `#fcfaf5` / `#fdfbf6`（柔和暖白卡） |
| 正文墨色 `--ink` | `#edeae2`（暖白） | `#1b231d`（墨绿黑） |
| 次要文字 `--ink-2` / `--muted` | `#c4cabe` / `#8f988b` | `#3a443b` / `#646e62` |
| 品牌主色 `--brand`（海苔薄荷绿） | `#42d9a5` | `#0e7a55`（深绿保证纸白上高对比度） |
| 主按钮 `--btn-bg` / `--btn-fg` | `#42d9a5` 底 + `#082318` 深字 | `#117a53` 深绿底 + `#ffffff` 白字 |
| 琥珀强调色 `--amber` | `#f0b35a`（警告、changes 色、中断提醒） | `#a35b06` |
| 辅助色（Manager 蓝 / providers 珊瑚） | `--info: #6fb1f2` / `--coral: #eb845f` | `--info: #1f63b5` / `--coral: #c04d26` |
| 描边与阴影 | 半透明暖白描边 + 深色柔光投影 | 深色低透明描边 + 暖棕调柔和弥散阴影 |

- **层次质感**：内联 SVG `feTurbulence` 噪点覆盖层（零外部图片请求）、网格背景径向遮罩、双团径向柔光、高对比衬线强调字。
- **双主题机制**：
  - `<head>` 内联脚本在 CSS 加载前同步设定 `data-theme` / `data-theme-pref`，避免首屏闪烁（FOUC）。
  - 顶栏主题按钮循环三态：**跟随系统（auto）→ 与当前显示相反的手动色 → 系统色 → 跟随系统**，确保从 auto 点第一下必定立刻看到明暗反转。
  - `localStorage` 键名：`nori-theme`（值 `light` / `dark` / `auto`），刷新与跨页后保持；系统主题变化时仅在 `auto` 模式下跟随。
  - `<meta name="color-scheme" content="dark light">` 与 `theme-color` 同步更新。

### 2. 字体方案（纯本地系统字体栈，零外部字体下载）

- **正文无衬线**：`"Noto Sans CJK SC", "Source Han Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, -apple-system, "Segoe UI", sans-serif`
- **强调标题衬线**（`.serif-accent` 混排在大号无衬线标题中）：`"Noto Serif CJK SC", "Source Han Serif SC", "Songti SC", "STSong", "Liberation Serif", Georgia, serif`
- **代码与元数据等宽**：`"Liberation Mono", "Adwaita Mono", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
- **大字号排版**：首页 Hero 标题 `clamp(46px, 5.4vw, 76px)` 紧排 + 行遮罩升起；章节大标题 `clamp(34px, 4.4vw, 58px)`；子页 Hero `clamp(40px, 5.3vw, 72px)`。

---

## 五、落地的动效（≥ 5 类）与 2 个可交互组件

### 1. 动效清单

1. **跨页 View Transitions**：`style.css` 声明 `@view-transition { navigation: auto; }`，配 `::view-transition-old/new(root)` 的位移渐隐与渐入；主题切换使用 `document.startViewTransition()` 做纯交叉淡入（`.theme-vt`）。不支持该 API 的浏览器自动回退到普通跳转与瞬时主题切换，不会白屏或报错；`prefers-reduced-motion: reduce` 下完全关闭过渡动画。
2. **首屏主视觉 3D 视差 + 光泽扫过 + 悬浮微动**：`activity-panel.png` 外框随指针位置计算 `rotateX` / `rotateY` 与高光点 `--sx` / `--sy`，配两张悬浮纵深信息小卡片（`floaty` 上下漂浮）。移动端（宽度 < 900 或 touch 指针）与 `reduced-motion` 下自动关闭。
3. **卡片聚光灯**：`.spot-card` 通过鼠标坐标更新 `--mx` / `--my`，用 `radial-gradient` 打出柔和的品牌色光斑（按钮与卡片边框提亮）。
4. **磁吸按钮**：顶栏/首屏/CTA 的 `.magnetic` 按钮在指针移动时按相对中心偏移量做平滑磁吸位移（`translate3d`），离开即回弹；移动端与 `reduced-motion` 关闭。
5. **数字滚动计数**：首屏下方统计条的 `9`、`1`、`6`、`1.5` 进入视口时从 0 缓动计数到目标值（`data-to` / `data-dec`），`reduced-motion` 直接显示终值。
6. **多形态滚动入场与遮罩揭开**：`.reveal-up`（位移渐显）与 `.reveal-mask`（`clip-path: inset(... round 22px)` 圆角遮罩揭开）区分节奏，Hero 标题 `overflow:hidden` 行遮罩上移（stagger 交错），`marquee` 跑马灯慢速滚动（悬停暂停）。另有 `revealSweep` 兜底：普通慢滚播渐显动画，但**大幅拖动滚动条瞬跳或元素已被越过时直接落定**，保证任何滚动方式下都不留半透明残影。
7. **滚动驱动进度线生长**：`context.html#loop` 的「一个回合四步」随滚动位置推进左侧进度线高度并逐张点亮步骤卡片；顶部还有全站阅读进度细条。

### 2. 交互组件 A：「上下文，就是一个文件」模拟器

位置：首页 `#context-story` 与 `context.html#demo`（各自独立实例）。

- **按钮与玩法**：
  - **「运行一步」**：根据 `transcript.json` 当前真实状态推进一步——例如先写入 `assistant(tool_calls)`（显示未闭合缺口占位、`open` 琥珀状态）→ 工具执行写回连续 `role="tool"`（失败带 `is_error: true`）→ 模型决定继续 `edit` 或给出最终回复并标记 `last_good` 基线已更新 → 新用户输入开启新回合。若文件处于损坏/未闭合状态，再点它会模拟**下一轮开头核心自动调用 `repair_tool_pairs`**。
  - **「模拟一次中断」**：若当前恰好有刚发出未返回的调用，就直接让它中断丢失结果；否则构造「并行两个 `read`、用户中途停止、一个结果未返回且图片附件条目夹进批次中间」的现场，高亮出错的行、显示虚线「缺口占位」卡片（`?` 号行，明示不在文件里），右侧状态栏同步显示未闭合调用数、`last_good` 状态与上下文占用条变化。
  - **「模拟损坏」**：第一次模拟手改 `transcript.json` 少了括号导致 JSON 解析失败（展示解析报错与 `log/broken/` 备份机制说明，不拿半解析条目去调模型）；再点一次模拟手工编辑引入「孤儿 tool 结果」导致配对结构异常。
  - **「立即修补」**：一步修复非法 JSON 并执行配对修补——为缺失调用补合成关闭结果（标 `synthesized` 与 `is_error: true`）、清理孤儿结果、把夹在中间的插入项整体挪到整批 `tool` 之后，配对校验恢复 `配对校验 ✓`。
  - **「重置」**：清空回最初 1 条用户消息的干净状态。

### 3. 交互组件 B：插件插槽 / 开关交互图

位置：首页 `#plugin-story` 与 `plugins.html#slots`（各自独立实例）。

- **结构示意线框**（明确标注为结构示意图，不冒充产品截图）标出顶栏、活动列表、用户气泡、回复渲染区、Manager 气泡、回合尾卡片区、输入区与模型选择标签、右侧 Diff 面板、`modelSettings` 与 `settings` 两个设置插槽。
- **玩法**：
  - 点击上方 5 个标签（Markdown、changes、Manager、providers、核心自带）或直接点击线框区域，对应插件负责的挂载区会高亮发光，右侧详情面板同步展示：挂载 API（严格取自 `docs/plugin-api.md` 与各插件源码，如 `markdown-reply` 优先级 110 替换核心 100、`registerTurnFooter`、`registerPanel("changes-diff")`、`modelSettings` 插槽、`registerBubbleColor`）以及「开着的时候 / 关掉它会怎样」。
  - 点击右侧「停用此插件 / 启用此插件」按钮可**实时预览界面变化**：例如停用 Markdown 时回复区从富文本列表退回纯文本气泡；停用 changes 时回合尾卡片与右侧 Diff 面板同步消失；停用 providers 时设置表单与模型地址提示进入关闭态。核心项不可停用，但面板会说明 `setShell` / `overrideRoute` / `placement: "replace"` 如何替换外壳。

---

## 六、仓库事实核对清单

- 页面事实来源：`/home/wyh/code/nori-rust`（只读核对，未修改 nori-rust 任何文件；注：核对时 nori-rust 工作树已存在的未跟踪 `promo/` 目录非本站所建）。
- 核对过的关键文件：
  - `README.md`（源码运行、桌面打包、11 个安装包矩阵、macOS 未公证处理）
  - `crates/*/Cargo.toml`（版本均为 `0.3.1-pre.2`）、`crates/nori-cli/src/main.rs`（`serve` / `pkg` 参数、端口 `8787`、`NORI_PORT` / `NORI_STATIC` 等）
  - `docs/context.md`（`transcript.json` 格式、`last_good` 写入时机、`repair_tool_pairs`、`finish_cancelled`、哈希与授权哈希、`reasoning` 字段与回传条件、`.turn.lock`）
  - `docs/tools.md`、`crates/nori-core/src/tools/*.rs`（9 工具参数、`BUILTIN_PRIORITY = -1000`、`context_reason` 在 `context_insert` 与图片 `read` 强制必填、在 `write`/`edit`/`bash` 为可选字段）
  - `docs/plugin-api.md`、`docs/core-api.md`、`docs/packages.md`、`docs/runtime.md`（行 JSON 协议、11 钩子、30s 超时、插槽、渲染器、`registerTurnFooter`、`registerPanel`、优先级、包管理子命令）
  - `plugins/*/plugin.toml`、`plugins/*/ui/*`、`plugins/markdown/src/index.jsx`（6 个插件版本号与 UI 挂载 API）
  - `plugins/manager/main.py`、`plugins/manager/sdk.py`、`plugins/manager/rules_engine.py`（三档自主契约原文、60 批次 / 180 次熔断、`wait_activities` 1–900s 默认 900 内部 3s 轮询、`dispatch` 120s 窗口、`brief` 2000 字、`consolidate` 6000 字、11 工具 schema、`@when_context` change=10）
  - `docs/releases/v0.3.0.md`、`docs/releases/v0.3.1-pre.1.md`、`docs/releases/v0.3.1-pre.2.md`
- 外链核对：全站共 208 个 `<a>`；外链全部指向 `https://github.com/wangyuahn/nori` 及其子路径，35 个唯一外链 URL 全部返回 200（`releases/latest` 按预期返回 302 跳到 `tag/v0.3.0`）；全部带 `target="_blank" rel="noopener"`；`href="#"` 占位为 **0**，根绝对路径链接为 **0**。

---

## 七、v12 本地验收摘要

- **验收环境**：本地 `python3 -m http.server 8012 --bind 127.0.0.1` + Playwright（Python API，Chromium `/home/wyh/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome`）。
- **验收脚本**（均在 `/tmp`，不进入 git 仓库）：
  - `/tmp/nori-v12-final-audit.py`：主验收脚本（5 页 × 2 分辨率 + 瞬跳 + 主题记忆 + 2 个交互组件 + 截图产出 + reduced-motion + `file://`），结果写入 `/tmp/nori-v12-final-audit.json`（**`ALL_OK: true`**）。
  - 补充精细断言脚本：`/tmp/nori-v12-audit-extra.py`（中断链路与主题持久化组合场景）。

### 实测数据

| 验收项 | 实测结果 |
| --- | --- |
| 5 页 × 1440×900 桌面 | 全部 PASS：`scrollWidth == clientWidth == 1440`（横向溢出 = 0）、console error = 0、pageerror = 0、4xx/5xx = 0、外部请求 = 0、坏图 = 0（8/5/3/4/2 张图全部加载成功）、`href="#"` = 0、外链 `rel` 不合规 = 0、本地坏链 = 0、锚点死链 = 0、跨页锚点死链 = 0 |
| 5 页 × 390×844 手机 | 全部 PASS：`scrollWidth == clientWidth == 390`（横向溢出 = 0），汉堡菜单点击展开、Escape 关闭正常，抽屉展开时 `scrollWidth` 仍为 390；其余报错、死链、外链指标同桌面全部 0 |
| 主题切换与持久化 | 默认 `dark`（背景 `rgb(16,19,16)`），点一次按钮后变 `light`（背景 `rgb(246,243,236)`），`localStorage` 写入 `"light"`，刷新后 `data-theme="light"` 且背景保持；再点切回 `dark` 刷新保持，第三次回到 `auto`；全部 PASS |
| 上下文模拟器点击断言 | 「运行一步」真实文件条目 `1 → 2`（`open` 态，1 个缺口占位）→ `3`（补回 tool 结果，配对 `✓`）；「模拟一次中断」进入 `unpaired`、未闭合 1、缺口占位 1；「立即修补」进入 `repaired`、配对 `✓`、未闭合 0；中断后直接「运行一步」触发轮首自动修补；「模拟损坏」进入 `broken` 并出现解析错误框，「立即修补」恢复合法 JSON 且配对 `✓`；「重置」回到 `idle` 与 1 条条目；全部 PASS |
| 插件插槽点击断言 | 5 个标签各自 `data-active` 正确更新、高亮区域 ≥ 1 个且右侧详情正文同步改变；「停用 changes」后卡片隐藏、再启用后恢复；点击线框 `modelSettings` 区域联动切到 `providers`；plugins.html 上的第二实例独立点击同样 PASS；Manager 三档自主契约切换 PASS |
| 滚动条瞬跳 | 5 页直接从顶部跳底部（100%）、中部（45%）、75%、20%、90%（不等动画）测试：视口内不可见元素 = 0，已越过视口的透明残留元素 = 0；全部 PASS |
| `prefers-reduced-motion: reduce` | 5 页所有正文文本块不可见数 = 0、横向溢出 = 0、报错 = 0；模拟器「中断/修补」与插槽标签在 reduce 下点击仍然正常工作；全部 PASS |
| `file://` 直接打开 | `index.html` 与 `plugins.html` 直接以 `file://` 打开：0 console error、0 pageerror、0 失败资源、0 外部请求、0 坏图、横向溢出 0；主题切换 + 刷新记忆正常、模拟器与插槽组件点击正常；全部 PASS |
| 肉眼审图 | 已用看图工具逐张查看桌面深色/浅色首页首屏与中段、4 个子页首屏、上下文模拟器中断/修补/JSON 损坏态、插槽停用态、手机 390 首页首屏/菜单/上下文区/底部 CTA 分段；修复了早期发现的 sticky 导语遮挡、移动端 grid 撑宽、数字字号继承等版式问题 |

### 验收截图（均位于 `/tmp`，文件名前缀 `nori-v12-`）

- **首页桌面深色（1440）**：`/tmp/nori-v12-home-dark-top.png`（首屏）、`/tmp/nori-v12-home-dark-full.png`（整页）、`/tmp/nori-v12-home-dark-why.png`、`/tmp/nori-v12-home-dark-ctx.png`、`/tmp/nori-v12-home-dark-plugin.png`、`/tmp/nori-v12-home-dark-gallery.png`、`/tmp/nori-v12-home-dark-start.png`
- **首页桌面浅色（1440）**：`/tmp/nori-v12-home-light-top.png`、`/tmp/nori-v12-home-light-full.png`、`/tmp/nori-v12-home-light-ctx.png`、`/tmp/nori-v12-home-light-plugin.png`
- **上下文模拟器状态图**：`/tmp/nori-v12-context-sim-idle.png`、`/tmp/nori-v12-context-sim-interrupted.png`（中断态）、`/tmp/nori-v12-context-sim-repaired.png`（修补态）、`/tmp/nori-v12-context-sim-json-broken.png`（JSON 损坏态）、`/tmp/nori-v12-sim-repaired-from-broken.png`
- **插件插槽交互态**：`/tmp/nori-v12-slot-markdown.png`、`/tmp/nori-v12-slot-providers.png`、`/tmp/nori-v12-slot-changes-off.png`（停用 changes 非初始态）、`/tmp/nori-v12-slot-manager-active.png`
- **4 个子页首屏（1440 深色）**：`/tmp/nori-v12-page-plugins-top.png`、`/tmp/nori-v12-page-context-top.png`、`/tmp/nori-v12-page-manager-top.png`、`/tmp/nori-v12-page-docs-top.png`
- **手机 390**：`/tmp/nori-v12-mobile-home-top.png`（首屏）、`/tmp/nori-v12-mobile-home-full.png`（整页）、`/tmp/nori-v12-mobile-home-why.png`、`/tmp/nori-v12-mobile-home-ctx.png`、`/tmp/nori-v12-mobile-home-plugin.png`、`/tmp/nori-v12-mobile-home-gallery.png`、`/tmp/nori-v12-mobile-home-start.png`、`/tmp/nori-v12-mobile-menu.png`（菜单抽屉）
- **滚动条瞬跳与 reduced-motion**：`/tmp/nori-v12-scrollbar-bottom.png`、`/tmp/nori-v12-scrollbar-mid.png`、`/tmp/nori-v12-reduced-motion-sim.png`

---

## 八、发布说明

v12 按要求**只完成本地 `git add` 与 `git commit`，未执行 `git push`**，也未修改远程仓库或 GitHub Pages 设置。线上 https://wangyuahn.github.io/nori-site/ 目前仍是 v11 单页版本；待确认后再推送 `main` 发布。
