# Nori 介绍站（v14 · 极简纯黑版）

Nori（[wangyuahn/nori](https://github.com/wangyuahn/nori)）的官方静态介绍站。纯静态 HTML / CSS / JavaScript，零外部请求、零构建依赖，可直接双击打开 `index.html`（`file://`）或部署到任意静态托管（含 GitHub Pages，已含 `.nojekyll`）。

## 本地预览

```bash
python3 -m http.server 8012 --bind 127.0.0.1
# 浏览器打开 http://127.0.0.1:8012/
```

## 页面与结构

全站纯黑单主题，参考 ZCode / TRAE 的克制气质：黑白灰主导 + 一颗干净亮绿（`#00d68f`）仅用于主下载按钮、少量链接与小标签；纯白粗体无衬线大标题；大留白；真实产品截图贴边铺满（`.shot-frame` 零内边距、透明背景、1px 细边、14px 圆角，无白边、无浅色底托、无光晕）。

- **`index.html` 首页**（桌面 1440×900 实测高约 **3504px**，改前 v13 为 6644px）
  1. 首屏 Hero：细边药丸版本徽章（v0.3.0 正式版 / v0.3.1-pre.2 预发布）→ 纯白粗体大标题「薄内核，强监督。」→ 灰副标 → 亮绿主 CTA「下载 v0.3.0」+ GitHub 文字链接 → 大面积留白后 1200px 版心 `activity-panel.png` 大图。
  2. 三个差异点：01 你只管说目标，Manager 替你盯 / 02 上下文就是一个文件，改坏了退得回来 / 03 一切皆插件，能拆、能停、能换（细分割线三栏，各链向对应子页）。
  3. 产品界面画廊：「它干活的样子。」+ Manager 会话 / 上下文面板 / 逐行 Diff 三个极简标签切换大图（`manager-thread.png` / `context-panel.png` / `diff-panel.png`），支持点击打开简单黑底灯箱。
  4. 快速开始 + 极简 CTA：左「三分钟跑起来。」+ 下载按钮 + 阅读完整文档 → `docs.html`，右 `#111` 细边三行源码启动命令代码块（带复制按钮）。
  - 页脚一行：Nori 标志 + GitHub / Releases / 文档 + 版本说明。
- **`plugins.html` 插件与包**（约 **2825px**）：首屏标题 → `settings-plugins.png` 主图 + `settings-model.png` / `change-card.png` 双图 → 4 个纯排版要点（能装能卸、热加载 1.5s、关掉不影响核心、包管理）→ 4 条 GitHub 官方文档链接。
- **`context.html` 上下文与运行时**（约 **2232px**）：首屏「上下文，就是一个文件。」→ `context-panel.png` 大图 → 4 个要点（原样落盘、自动回滚 last_good、自动补齐配对、九个工具可同名替换）→ 4 条文档链接。
- **`manager.html` Manager**（约 **3238px**）：首屏 → `manager-thread.png` 大图 → 低/中/高三档自主**静态三栏文字卡**（不可交互切换器）→ 4 个要点 → `summary-dialog.png` 图 → 3 条文档链接。
- **`docs.html` 上手与文档**（约 **2447px**）：源码三步运行命令代码块（带复制）+ 桌面版下载与 macOS / Windows / Linux 安装说明 + 版本说明（v0.3.0 Latest / v0.3.1-pre.2 pre）+ 8 篇官方文档简洁卡片。

## 色板

- 背景 `--bg: #0a0a0a`；面板 `#121212` / `#111111`（代码块）；边框 `rgba(255,255,255,0.08)` / 截图边 `rgba(255,255,255,0.09)`。
- 文字：主 `#ffffff`，次 `#a1a1a1`，辅助 `#737373`。
- 品牌绿 `--brand: #00d68f`（悬停 `#1ee3a0`），无渐变光晕、无绿色发光阴影、无绿底横幅/色块墙。顶栏「下载」为纯白胶囊按钮。

## v14 移除清单

上下文模拟器、插件插槽线框玩具、Manager 低/中/高契约切换器、绿色跑马灯、顶部阅读进度条、首屏悬浮小卡片、绿底大色块与绿横幅、绿色胶囊标签海、3D 鼠标视差、光斑扫过、卡片鼠标聚光灯、磁吸按钮、数字滚动计数、clip-path 遮罩揭示动画、浅色主题与主题切换按钮、手册表墙与 tag 云/折叠档案。

动效仅保留按钮/链接颜色过渡、锚点平滑滚动（`prefers-reduced-motion` 下关闭）；所有内容默认直接可见，不随滚动忽隐忽现。

## `assets/app.js`（4.43 KB）仅保留 4 项轻交互

1. 移动端 `#menu-btn` 导航抽屉开关（Esc / 点击链接自动收起）。
2. `.copy-btn` 代码块复制（含 `file://` 回退）。
3. 首页画廊三个标签切换大图与图注。
4. `.shot-frame[data-zoom]` 简单黑底大图灯箱（Esc / 点背景 / × 关闭）。

## 文件清单与体积对比

| 文件 | v13 体积 | v14 体积 |
| --- | ---: | ---: |
| `assets/style.css` | 70,815 B | 18,048 B |
| `assets/app.js` | 55,363 B | 4,430 B |
| `index.html` | 31,726 B | 9,775 B |
| `plugins.html` | 32,730 B | 7,848 B |
| `context.html` | 28,049 B | 7,144 B |
| `manager.html` | 23,794 B | 8,134 B |
| `docs.html` | 31,450 B | 9,315 B |

静态资源：保留 `assets/shots/` 下 10 张真实产品截图与 `nori.png`（favicon / 顶栏 / 页脚），`nori-work.png` 原样保留未删。`.nojekyll` 保留。

## 验收结果（Python Playwright Chromium，1440×900 与 390×844）

- 5 个页面在桌面与移动端 `scrollWidth == clientWidth`（横向溢出均为 0），`console.error` / `pageerror` / HTTP 404 均为 0，外部网络请求为 0。
- `href="#"` 为 0，`target="_blank"` 外链全部带 `rel="noopener"`，站内相对链接与 `#main` 锚点全部有效，无隐藏失败内容。
- 画廊切换、灯箱开关、复制按钮（反馈「已复制」）、移动端菜单开关均实测通过；`file://` 直接打开 `index.html` 正常、首屏大图加载成功、无报错。

## 版本口径

- GitHub Latest 正式版：`v0.3.0`（`releases/latest` 302 跳转至 `tag/v0.3.0`），全站主 CTA 指向 `https://github.com/wangyuahn/nori/releases/latest`。
- 最新预发布 / 源码 `Cargo.toml` 版本：`v0.3.1-pre.2`。
