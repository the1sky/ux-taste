# 活态动效与需求精准适配指南（5-Mode Living Motion & Choreography）

> **核心原则**：动效的“高级”不是替用户预设唯一标准，而是**听懂用户话里的动态潜台词、或让用户在试衣间里 3 秒摸着选出最对味的动态性格**。
> 做到 **85% 静谧克制的秩序 + 15% 贴合用户意图的物理生命力**，既拒绝死板静态海报，也拒绝满屏廉价 AI 乱飘特效。

---

## 一、智能动效分流（C 方案：不打断心流，精准兜底）

面对用户任意需求，按以下两条路径自动分流（**绝不丢给用户冗长问卷**）：

1. **分支 A · 用户描述自带动态信号 / 动词 / 体感词**：
   - 如*“日照香炉**生**紫烟”*、*“像**潮汐**一样看数据”*、*“要**丝滑跟手**”*、*“像 Apple 官网那样**滚动推镜**”*、*“AI 正在**呼吸思考**”*；
   - → **不打断**，直接按「驱动源 × 物理脾气」自动锁定最贴切的默认动效档位，并在开屏直接呈现活态效果。
2. **分支 B · 用户未提动画，或意图可静可动**（如*“高级感笔记首页”*、*“念天地之悠悠”*）：
   - → **不打断直接出试衣间**，但把动态维度摊开给用户“摸着选”：
     - 试衣间顶部附极轻 **5 档动效性格胶囊（`极静` · `精密` · `呼吸` · `运镜` · `灵动`）+ `↻ 重播入场`**；
     - 用户无需懂任何动效术语，点一遍 3 秒就能指着说*“就要 `精密` 的手感，再掺一点 `呼吸` 的光影”*！

---

## 二、5 档动效性格光谱（5-Mode Motion Spectrum）

用 5 个互不重叠的大白话档位，覆盖绝大多数高品味产品与网页动态诉求（试衣间以 `data-motion="still" | "tactile" | "ambient" | "cinematic" | "expressive"` 控制）：

| 档位 | 属性值 | 核心体感 | 什么时候动（驱动源） | 代表实现手法（零外部阻塞依赖） | 典型适配场景 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. `极静`** | `still` | 画廊/纸面定格感，极低视觉打扰 | 几乎不动（仅 `150ms` 干净基础状态切换） | 零持续循环动画，极简 `opacity` / `color` 过渡 | 深度阅读、强克制美学、低敏偏好 |
| **2. `精密`** | `tactile` | 相机快门与磁吸仪器手感，平时极安静、触碰即精准回应 | **操作瞬间才动**（悬停/点击/切 Tab） | `140–220ms` 共享滑动指示器（Shared Sliding Pill）、指针跟随 `1px` 光学受光边（Specular Rim）、`0.985` 干脆按压反馈 | Linear / Raycast / Things 3 / 高频工具台 |
| **3. `呼吸`** | `ambient` | 会呼吸的活画境，温柔持续流转但不抢戏 | **自己缓缓地动**（无人操作也在微弱流动） | ~40 行原生 `<canvas>` 极轻薄岚/光尘/微澜（低透明度 `0.06–0.20`）、主视觉极缓 Ken Burns 缩放（`18–36s`）、光影倾角缓慢呼吸 | 诗意/情绪页、冥想/个人空间、AI 运转态 |
| **4. `运镜`** | `cinematic` | 电影级叙事与舞台揭幕节奏 | **滚轮 / 切场时推进** | 遮罩字阶逐行揭幕（`clip-path` + `translateY` + `50–75ms` 错峰 ≤4 组）、滚动/切换驱动分层视差与景深渐融 | Apple 产品发布页、品牌首页、叙事作品集 |
| **5. `灵动`** | `expressive` | 有温度的活物，随时给出物理阻尼与游乐回应 | **随时回应你的触碰与拖拽** | `requestAnimationFrame` 实时 `lerp` 惯性阻尼操控、点击水纹涟漪/薄岚升腾、微磁吸偏转（≤`4px`）、实时微粒交互 | 创意互动页、AI 陪伴/创作画布、互动展陈 |

> **支持自然语言混搭**：用户完全可以在多轮校准中混搭两档（例如“日常状态用 `精密`，首屏背景加 20% 浓度的 `呼吸`”），按实际比例合成即可。

---

## 三、动态媒介诚实（Motion Medium Honesty）& 🎬 图生视频 Motion Prompt

和“配图诚实”一样，**不同级别的动态需要不同画笔，绝不拿廉价 CSS 硬凑电影特效**：

1. **交互顺滑 / 转场 / 揭幕** → 纯 CSS Transitions / Animations、View Transitions、轻量物理弹簧 JS（最轻、最稳）；
2. **柔和自然流动（雾气、微尘、水纹、光带、线条生长）** → SVG 滤镜/路径动画 或 轻量原生 Canvas 2D；
3. **电影级写实流体 / 3D 光影 / 大气云海** → 坦诚说明纯 CSS/Canvas 2D 硬搓会显廉价，推荐轻量 WebGL Shader，或直接在 Art-Direction 块里顺手附上 **1 行 `🎬 图生视频 Motion Prompt`**（适配 Veo / Runway / Kling / Sora 生成 5 秒无缝慢速循环背景视频）：
   ```text
   [Seamless Loop Camera & Subject Motion]
     e.g. Ultra-slow seamless 6-second loop, static tripod camera with imperceptible 2% slow push-in, delicate translucent plum-violet valley mist slowly drifting upward through a warm diagonal golden sunbeam, calm meditative motion, no sudden cuts, no flickering, preserves clean left negative space for web UI overlay
   ```

---

## 四、真实代码库轻量化落地 & 60fps / 无障碍护栏

1. **贴合目标项目现有动效栈**：
   - 落回真实业务项目时，**优先复用项目里已经装好的动效方案**（如已有 Framer Motion / Motion / GSAP / Tailwind transitions 就顺着用，没有则写零依赖 CSS + 极简 Hook），绝不为了一个微交互强行塞进重型第三方动画库。
2. **双速轨法则（与 `ux-critic` 严格对齐）**：
   - **高频工具控件**（按钮/Tab/下拉/列表切换）：`140–220ms`，`cubic-bezier(0.22, 1, 0.36, 1)` 干净利落；
   - **仪式感/意境动效**（入场编排、环境光雾、招牌物理交互）：`450–1600ms` 舒展曲线或 `lerp` 惯性阻尼，并标注 `data-ux-keep="signature-motion"` 或 `/* ux-critic-keep: signature-motion */`，防止后续 `ux-critic` 审查误杀！
3. **60fps 性能与无障碍兜底**：
   - 只动画 GPU 合成属性（`transform`、`opacity`、`clip-path`），严禁高频动画 `width` / `height` / `top` / `left` / 大面积 `backdrop-filter`；
   - 强制 `@media (prefers-reduced-motion: reduce)` 自动退回 `极静` 档，且切后台（`document.hidden`）自动暂停 `requestAnimationFrame`。
4. **反 AI 廉价动效黑名单**：
   - 严禁满屏跳动的 `animate-pulse` 呼吸红点、无意义无限上下漂浮卡片、彩虹跑马灯边框、超过 5 组元素慢吞吞排队入场。
5. **顺应原画明暗基调的光学动效（不粗暴压黑）**：
   - 在配图上叠加褪色、显影或遮罩动效时，必须顺应原画明暗：浅底/绢本留白图保底白只褪主色、不用黑渐变脏遮罩（暗色主题配博物馆暗框装裱）；暗寂低键图只去色不把暗部压成死黑（`brightness ≥ 0.90`）。
