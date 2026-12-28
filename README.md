# Nori 介绍站（v15 · 编辑网格版）

Nori（[wangyuahn/nori](https://github.com/wangyuahn/nori)）官方静态介绍站。纯静态 HTML / CSS / JavaScript，零外部请求、零构建依赖，支持直接双击打开 `index.html`（`file://`）或部署到任意静态托管（含 GitHub Pages，已含 `.nojekyll`）。

## 本地预览

```bash
python3 -m http.server 8012 --bind 127.0.0.1
# 打开 http://127.0.0.1:8012/
```

## v15 设计语言：原创「技术规格单 / 编辑网格」

保留 v14 认可的内容量、纯黑单主题与克制区块结构，告别居中模板：
- **非对称左右分栏首页首屏**（≥1024px 左 7.4 / 右 4.6）：左侧等宽 mono 元信息行（带 6px 绿方点）+ 左对齐两行超大白字「薄内核，」/「强监督。」+ 限宽 540px 副标 + 横排左对齐按钮组；右栏为**非卡片、非交互**的 `RUNTIME SPEC` mono 双列键值规格表（细发线上下收口，底部 `ready · nori serve` 与全页唯一一颗慢闪方块光标）。
- 大图紧跟首屏网格（间隔 68px），上方带 mono 图注栏 `FIG.01 — MANAGER 会话与活动面板`；`.shot-frame` 保持 `padding:0`、透明底、`1px rgba(255,255,255,.09)` 细边、14px 圆角，零白边无浅色底托。
- 分节统一编辑网格语言：横贯版心的 `1px` 细发线 + mono 编号标签（`SEC.01 / 差异` 等）+ 左对齐标题。
- **4 个子页首屏**统一为左对齐页头（mono 小标签 + 左对齐大标题 + 限宽灰副标）+ 右侧 mono 元信息列（版本、参数、链接）。

## 直角绿色重点字块 `.hl`

- `border-radius: 0`、`padding: 0.04em 0.14em`，方正锐利。
- **v15.1 同步扫出实现**：外层 `.hl` 内放两层完全重合的文字——底层 `.hl-base` 白字（`#ffffff`），上层 `.hl-fill` 自带绿底 `#00d68f` 与黑字 `#07140e`（`position:absolute; inset:0` 同 padding），用同一条 `clip-path: inset(0 X% 0 0)` 把上层「绿底+黑字」作为一个整体从左向右揭开。下层露出部分天然保持白字，两层共用一个裁切边界，杜绝字色跳变、黑字越界或双层重影。
- **数量克制**：首页共 3 处（H1「强监督」、02 差异「就是一个文件」、03 差异「能拆能换」）；每个子页各 1 处（插件「整个换掉」、上下文「就是一个文件」、Manager「它来盯」、文档「跑起来」）。
- **所有按钮 `border-radius` 与 v14 完全一致**（绿按钮 12px、顶栏白胶囊 999px、复制按钮 6px、菜单按钮 9px）。

## 点睛动画清单（全部只播一次，光标除外）

| 动画 | 参数 | 触发 |
| --- | --- | --- |
| 首屏 H1 行遮罩升起 | `translateY(112%) → 0`，0.75s `cubic-bezier(.16,1,.3,1)`，两行错开 70ms | 页面加载一次 |
| 副标 / 按钮 / 图注落定 | 位移 5px + 透明度，0.45s，错开 120~280ms | 页面加载一次 |
| 首屏 `.hl` 绿底扫出显字 | `.hl-fill` 整体 `clip-path: inset(0 100% 0 0) → inset(0 0% 0 0)`（绿底与黑字同步推进），0.5s `cubic-bezier(.3,.7,.2,1)`，延迟 0.42s 起 | 页面加载一次 |
| 下方 `.hl` 绿底扫出显字 | 同上，延迟 0 | IntersectionObserver `threshold:0.4` 各播一次 |
| 右侧规格行逐行落位 | 透明度 + `translateY(4px)`，0.3s，每行错开 45ms（0.10s 起） | 页面加载一次，<0.7s 全部静止 |
| 分节细发线生长 | `scaleX(0)→1`，0.8s `cubic-bezier(.2,.8,.2,1)`，origin left | IntersectionObserver 各一次 |
| 画廊切换 | 图片纯 opacity 淡入 0.26s + 2px 指示条 `transform` 平移/伸缩 0.25s | 点击标签 |
| 链接微反馈 | `→`/`↗` 右移 3px + 下划线 `scaleX` 0.2s；绿按钮 hover 仅 `brightness(1.06)` | hover |

**安全与无障碍**：
- HTML 默认完全可见；只有 JS 可用且非 reduced-motion 时才给根元素加 `.js.anim` 施加初始态，并强制 reflow 保证过渡启动。
- 1.2s 兜底定时器确保任何环境下标题行与首屏内容全部落定可见。
- `@media (prefers-reduced-motion: reduce)` 下不进入 `.anim`、关闭所有动画与过渡，所有 `.hl` 与发线立即呈现终态（绿底黑字、`scaleX(1)`）。
- 无鼠标光晕、无聚光灯、无磁吸、无 3D 视差、无数字滚动、无跑马灯、无自动轮播、无滚动劫持、无发光阴影。

## 页面与实测高度（1440×900）

- `index.html`：**3534px**（移动端 3669px）——Hero（非对称分栏 + 规格表 + FIG.01 大图）/ 01/02/03 三栏差异 / 画廊 / 三分钟跑起来 / 极简页脚。
- `plugins.html`：**2813px**（移动端 2911px）。
- `context.html`：**2328px**（移动端 2411px）。
- `manager.html`：**3227px**（移动端 3449px）。
- `docs.html`：**2434px**（移动端 3580px）。

## 色板与文件体积

- `--bg: #0a0a0a`、面板 `#121212`、代码块 `#111111`、边框 `rgba(255,255,255,.08)`、文字 `#ffffff` / `#a1a1a1` / `#737373`、品牌绿 `#00d68f`。
- `assets/style.css`：22,335 B（目标 ≤24KB）；`assets/app.js`：7.3 KB（目标 ≤10KB，无第三方库，普通 `<script defer>`，`file://` 可运行）。
- 保留 `assets/shots/` 10 张真实截图、`nori.png`、`nori-work.png`、`.nojekyll`。版本口径：Latest 正式版 `v0.3.0`、预发布 `v0.3.1-pre.2`。

## 验收摘要（Python Playwright Chromium）

5 页 × 桌面/移动 `scrollWidth == clientWidth`、`console.error`/`pageerror`/404/外部请求均为 0、无 `href="#"`、内链与锚点全部有效；实测 `.hl` 扫出中段 `scaleX` 介于 0~1 且文字仍白、终态 `scaleX(1)` 且 `color: rgb(7,20,14)`；reduced-motion 立即终态；画廊第 2/3 标签正确换图且指示条位移更新；灯箱 Esc 可关；复制按钮反馈「已复制」。

## 发布备忘（静态资源缓存）

当前线上静态资源版本为 `v20261228f`（v15.2 起：`.hl` 与分节细发线滚出视野立即无过渡复位、重进视野重播；v15.3 起首屏 H1 遮罩与首屏 `.hl` 改用原生 Web Animations API 驱动并处理 `pageshow` 往返缓存重播，解决导航切换偶发不播）。每次修改 CSS 或 JS 提交发布时，同步将文件名版本号 `assets/style.v<yyyymmdd><字母>` / `assets/app.v<yyyymmdd><字母>` 递增，并在 5 个 HTML 中更新对应引用（文件名版本化同时兼容线上缓存与 `file://` 直开；旧未带版本文件保留以免旧缓存 HTML 404）。
