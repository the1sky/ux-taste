# 活态动效与物理编排指南（Living Motion & Kinetic Choreography）

> **核心原则**：静态页面像海报，**有物理质感的动态页面才像活的作品**。
> 但高级动画**绝不是**满屏乱飘、脉冲红点或廉价弹跳，而是：**85% 静谧克制的秩序 + 15% 贴合真实物理与情绪节奏的活态瞬间**。

---

## 一、四层活态动效架构（4-Layer Living Motion System）

每次产出设计方案、代码落地或「感官试衣间 HTML」时，根据**意境浓度（15% / 50% / 85%）**分层编排动效：

| 动效层 | 核心作用 | 代表手法（纯 CSS / WAAPI / 轻量 Canvas2D） | 15% 工具台 | 50% 融合页 | 85% 沉浸页 |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **L1. 环境呼吸层**<br>*(Ambient Living Canvas)* | 打破死板静态感，赋予画面微弱生命呼吸 | `<canvas>` 极轻薄雾/光尘缓慢漂移、极慢光影倾角呼吸（`18–36s`）、背景主视觉极缓 Ken Burns 缩放（`1.0 → 1.045`）、指针微幅视差（`±6px`） | ❌ 零持续动画 | 🟡 局部 1 处极轻环境光/微雾 | ✅ 完整活画境（雾/光/水波/微尘） |
| **L2. 入场与切态编排**<br>*(Choreographed Transitions)* | 打开页面与切换状态时的音乐节拍与空间连贯 | 遮罩字阶逐行揭幕（`clip-path` + `translateY` + `45–75ms` 错峰 ≤4 组）、Tab/方向切换共享滑块（实时 `getBoundingClientRect` 滑动指示器）、展开区平滑过渡 | ✅ 利落入场 + 共享滑块 | ✅ 完整错峰揭幕 + 共享滑块 | ✅ 舒展电影感揭幕 + 场景渐融 |
| **L3. 物理手感微交互**<br>*(Tactile Physics)* | 每次悬停、点击、拖拽都像触碰真实器物 | 指针跟随 `1px` 受光高光边（Specular Rim）、磁吸微偏（≤`4px`）、带惯性阻尼（`lerp`）的时间/光影滑块、点击水纹涟漪/轻岚升腾、等宽数字平滑滚动 | ✅ `140–220ms` 精密手感 | ✅ 手感 + 1 处招牌交互 | ✅ 阻尼物理 + 沉浸式招牌交互 |
| **L4. 护栏与降级层**<br>*(Craft & A11y Guardrails)* | 守住 60fps 流畅、无障碍与高品味底线 | 仅动画 GPU 合成属性（`transform`/`opacity`/`clip-path`）、`@media (prefers-reduced-motion: reduce)` 自动收敛、试衣间内置「↻ 重播入场」与「动效开关」 | ✅ 强制 | ✅ 强制 | ✅ 强制 |

---

## 二、物理曲线与双速轨标准（与 `ux-critic` 严格对齐）

为了既让界面**活起来**，又不让高频工具显得**拖沓**，严格执行**双速轨**：

1. **高频工具轨（快、稳、准）**：
   - 适用：按钮按压、Tab/筛选切换、下拉菜单、Tooltip、侧栏显隐。
   - 时长：**`140ms – 220ms`**
   - 曲线：`cubic-bezier(0.22, 1, 0.36, 1)`（丝滑减速落地，零多余回弹）。
2. **创意仪式轨（舒展、有呼吸感）**：
   - 适用：首屏诗意/品牌揭幕、招牌微交互（涟漪消散、岚气升腾、光影联动）、场景模式切换。
   - 时长：**`450ms – 1600ms`**（环境呼吸层可 `16s – 36s` 极慢循环）。
   - 曲线：舒展阻尼曲线 `cubic-bezier(0.16, 1, 0.3, 1)` 或 `requestAnimationFrame` 实时 `lerp` 惯性插值（如 `current += (target - current) * 0.08`）。
   - **护航标记**：凡属于创意仪式轨的动效，务必在代码里附带 `data-ux-keep="signature-motion"` 或 `/* ux-critic-keep: signature-motion */`，确保后续 `ux-critic` 审查只校验卡顿与 `reduced-motion` 兜底，绝不误杀你的动效灵魂！

---

## 三、高品味动效实战配方库（零第三方依赖、直接可写）

按页面意境按需选用 **1–2 组**（宁精勿杂）：

1. **光学受光边（Specular Pointer Rim）** — *适合精密工具 / 暗房 / 硬件感*
   - 监听容器 `pointermove`，更新 CSS 变量 `--mx` / `--my`，用极淡 `radial-gradient` 仅点亮卡片 `1px` 边框或顶边受光边缘（不糊掉背景文字）。
2. **共享滑块与弹性锚点（Shared Sliding Pill）** — *适合一切 Tab / 试衣间 A/B/C 切换*
   - 用一个独立绝对定位指示器，通过读取激活按钮的 `offsetLeft` / `offsetWidth` 驱动 `transform: translateX(...)` 平滑滑动，比硬切背景色高级十倍。
3. **遮罩字阶揭幕（Masked Line Stagger）** — *适合 Hero / 叙事标题 / 方向切换重播*
   - 标题外层 `overflow: hidden`，内层从 `translateY(105%)` + `opacity: 0` 丝滑滑出到 `0`，主标题 → 副标题 → 核心控件按 `60ms` 节奏依次落位。
4. **活画境微粒子 / 薄岚 Canvas（Subtle Atmospheric Canvas）** — *适合 50–85% 意境页*
   - 仅 ~40 行原生 `<canvas>` + `requestAnimationFrame`，在极低透明度（`0.06–0.20`）下绘制缓慢上升的水汽薄岚、斜光浮尘或轻柔波纹；监听 `prefers-reduced-motion: reduce` 或切后台（`document.hidden`）自动暂停，零电量浪费。
5. **物理阻尼操控（Inertia Scrubbing）** — *适合滑块 / 滚轮 / 时间轴交互*
   - 拖动滑块或滚动时，不让光影/参数生硬跳帧，而是用 `requestAnimationFrame` 做 `lerp` 阻尼追随，松手后有 180ms 丝滑余韵停稳。

---

## 四、反 AI 廉价动效黑名单（绝对禁止）

以下动效一旦出现直接拉低品味，**一律禁止**：
- ❌ 满屏到处跳动的 `animate-pulse` 呼吸圆点 / 状态灯；
- ❌ 无意义上下悬浮晃动的卡片或图标（`float` 无限上下摇）；
- ❌ 廉价彩虹跑马灯渐变边框（conic-gradient 霓虹旋转）；
- ❌ 给 `width` / `height` / `top` / `left` / 大面积 `backdrop-filter` 做高频帧动画导致掉帧卡顿；
- ❌ 入场动画超过 5 组元素依次慢吞吞排队（让人干等 >1.2s 才能操作）。
