# 视觉资产与生图引擎协同指南（Nano Banana 3 & OpenAI GPT Image 2.6）

> **核心理念**：`ux-taste` 负责把模糊感觉转译成精准的艺术指导、留白构图与动态架构；**Nano Banana 3（`gemini-nano-banana-3`）与 OpenAI GPT Image 2.6（`gpt-image-2.6-sunburst` / `flare`）**负责把这份创意落成可直接参与前端排版与动效的生产级视觉资产！
>
> **铁律（永远给用户留退路）**：无论当前环境能不能自动出图、有没有配 API Key，**永远必须输出可直接复制到专门平台（Google AI Studio / Gemini App / ChatGPT / Midjourney / Flux / 可灵 / Veo）的完整 Prompt + 推荐参数清单**。

---

## 一、三层无感生图路由（自动适配所有 Agent）

当某套方向需要艺术主视觉、透明底前景素材或矢量插画时，按以下优先级自动衔接：

1. **优先用宿主机自带生图工具（零配置）**：
   - 如在 **Google Antigravity** 中，内置 `generate_image` 已原生接入 **Nano Banana 3**，直接按本指南的最佳实践调用并支持传入本地参考图（`ImagePaths`）做品牌对齐与多轮局部精修。
   - 若在 **Codex Desktop** 等环境中宿主机内置 `imagegen` 返回 `404` / 网关不支持 / 不可用，**不要反复死磕重试**，立刻切入第 2 层。
2. **次选用零依赖 CLI 桥接（`ux-taste imagine`，自动读环境变量 + `~/.ux-taste/.env`）**：
   - 在 **Codex / Claude Code / Cursor** 等桌面端 Agent 中，**切忌只用 `printenv GEMINI_API_KEY OPENAI_API_KEY` 判断是否可用**（macOS 等桌面 GUI 应用经常不继承 `~/.zshrc` 里的环境变量！）。直接调用 `ux-taste imagine --check` 或直接跑 `ux-taste imagine ...`，CLI 会自动合并当前环境变量与本地持久化配置 **`~/.ux-taste/.env`（`0600` 权限，环境变量优先）**：
     ```bash
     # 0. 检查本机生图引擎状态（自动检测 env + ~/.ux-taste/.env，绝不打印密钥明文）
     ux-taste imagine --check

     # 首次为 Codex Desktop / Cursor 等桌面端持久化配置密钥（一次写入，所有桌面端自动生效）
     ux-taste config --set GEMINI_API_KEY="your-key"
     # 如使用自定义代理/中转网关也可同步写入：
     # ux-taste config --set UX_TASTE_GEMINI_BASE_URL="https://your-gateway.example"

     # 1. Nano Banana 3：16:9 2K 主视觉
     ux-taste imagine --provider gemini --aspect 16:9 --size 2K --out .ux-taste/hero.png --prompt "..."

     # 2. Nano Banana 3：原生透明底前景活素材（免抠图直接叠加动态画布）
     ux-taste imagine --provider gemini --transparent --size 2K --out .ux-taste/subject.png --prompt "..."

     # 3. Nano Banana 3：高思考等级图层拆解 / 基于主图局部微调
     ux-taste imagine --provider gemini --ref .ux-taste/hero.png --thinking high --transparent --out .ux-taste/layers.png --prompt "..."

     # 4. Nano Banana 3：可编辑分层 SVG（适配方向 B 矢量页）
     ux-taste imagine --provider gemini --task svg --size 2K --out .ux-taste/poster.svg --prompt "..."

     # 5. OpenAI GPT Image 2.6：透明底 PNG 或原生循环 GIF 动图贴纸
     ux-taste imagine --provider openai --transparent --format png --out .ux-taste/sticker.png --prompt "..."
     ux-taste imagine --provider openai --model gpt-image-2.6-sunburst --format gif --size 512x512 --out .ux-taste/loop.gif --prompt "..."
     ```
3. **无内置工具且未配 Key → 纯 Prompt 交付模式**：
   - `ux-taste imagine` 会优雅返回 `mode: "prompt_only"`（绝不报错）；用户直接复制回复中的 **🖼️ 平台生图提示词 + 参数卡片** 去专门平台出图，或运行一次 `ux-taste config --set GEMINI_API_KEY=...` 即可打通桌面端自动生图。

---

## 二、正确使用 Nano Banana 3（`gemini-nano-banana-3`）的 5 条官方级铁律

Nano Banana 3 的本质是**“一半靠文字描述，一半靠模式参数”**，绝不能沿用老式文生图堆砌形容词的写法：

### 1. 原生透明底素材（Native Alpha Cutout — 让主角脱离死板方框）
- **适用场景**：需要叠加在动态 `<canvas>`/CSS 背景上的独立主角（如骑行鹈鹕、飞鹭、产品单品、空态插画、自定义图标）。
- **正确参数**：必须开启 `background: "TRANSPARENT"` 且输出 **PNG**（切勿设为 JPEG，API 会直接报 400）。
- **正确写法**：**严禁在 Prompt 里写地面、底座、桌台或会被裁切的硬投影**（它们会和透明通道打架）！必须写明：
  - `isolated subject on transparent background, no floor, no plinth, no cropped cast shadow`（如需极轻落地感，最多写 `subtle semi-transparent contact shadow`）。

### 2. 图层拆解做真·多层景深视差（Layer Decomposition）
- **适用场景**：用户选择了 `运镜` 或 `灵动` 动效，想让前景主体、中景雾气、远景山脉以不同速度视差移动。
- **正确参数**：传入主图作为参考图 + `background: "TRANSPARENT"` + **`thinkingLevel: "HIGH"`**（低思考等级容易把拆出的前景错误放大居中、对不齐！）。
- **正确写法**：模型不会猜你想拆什么——**没点名的物体会被焊死在背景里**！必须逐一具名：
  - *“Decompose into separate aligned layers: (1) clean background landscape with hidden area behind the cyclist seamlessly restored, (2) isolated transparent foreground layer containing only the cycling pelican and bicycle at its exact original position and scale.”*

### 3. 绑定现有代码库的「品牌 DNA 锁定」（Reference + Exact Hex + Font）
- **适用场景**：给已有真实产品补 Hero 图、引导卡或空态插画，绝不能画得像外包外星画风。
- **正确做法**：
  - 将用户项目现有页面截图或 Logo 传为参考图（Nano Banana 3 支持最多 14 张参考图）；
  - 在 Prompt 里直接写死项目 CSS 变量里的精确色值（如 `match exact surface hex #141920 and accent terracotta #d46a43`）以及标准/网页字体风格。

### 4. 多轮直觉校准 =「对象级精准微调」（Keep Clause + 主图分叉）
- **适用场景**：用户看完试衣间说*“整体对了，只把围巾换成石青色 / 把天光调暖一点”*。
- **正确写法（官方铁律）**：
  - 每次只精准指明 1–2 个无歧义目标（如“the scarf around the pelican's neck”）；
  - **结尾必须强制写 Keep Clause**：“`Keep the composition, camera angle, mountain background, lighting direction, and bicycle geometry identical. Change nothing else.`”；
  - **主图分叉原则**：草图阶段用 `1K`–`2K` 快速验证，每次微调从最清晰的主图分叉 1–2 跳（避免 7–8 轮连环二次压缩变糊），最终拍板后再用 `--task upscale` 升到 `2K`/`4K`。

### 5. 可编辑分层 SVG（`SVG_LAYERING`）与 GPT Image 2.6 互补分工
- **优先选 Nano Banana 3**：精准对象局部改图、真多层拆解视差、原生透明抠图、可编辑分层 SVG（`--task svg`）、超高清 4K/8K 放大与多图品牌一致性。
- **优先选 OpenAI GPT Image 2.6（`sunburst` / `flare`）**：除了同样支持原生透明底与 `svg` 外，还原生支持 **`output_format: "gif"` 循环动图**——当界面需要一个轻量原生循环小动画（如微动徽章、加载态活物贴纸）时，直接用 GPT Image 2.6 生成无缝循环 GIF。

### 6. 首轮视觉自检与单次静默自救（Zero-Turn Pre-Delivery Vision Critic）
- **适用范围**：仅限宿主机零成本内置生图工具（`$0`）或已获预算批准的草图阶段，单次主题**最多静默自救 1 次**（严禁无限重试烧额度）。
- **交付前 3 问实检**：生图返回后、写入试衣间或呈现给用户前，必须先用 `read_file` 目检成图：
  1. **1 秒可辨度**：脱离标题后，能否 1 秒认出用户的核心意象（防止「太抽象」成无意义涂抹）？
  2. **媒介纯度**：古诗词/东方意境是否意外滑成了写实夜景照？抽象画是否滑成了普通实拍或廉价 CGI？
  3. **留白承载力**：文字安全区是否够干净，浅底水墨能否零黑罩直铺深墨字、暗调画能否不糊脏罩？
- **自救动作**：任一项明显不过关，直接静默调整媒介词或抽象度锚点（55–65% 半具象 / 纯水墨禁 `photograph`）重出 1 次，把本来要用户指正的返工前置消化。

---

## 三、专门平台开箱即用「一键复制生图卡片」标准格式

每次 `ux-taste` 输出时，必须遵守两条铁律：
1. **先走七维解码，5 维硬溯源再出 Prompt（HARD GATE）**：新主题、首轮提案或跨方向对比实验**严禁**跳过七维意境解码直接拼 Prompt；主 Prompt 必须真实落入解码的 **①–⑤ 维**（尤其是真实光源材质 + 针对当前主题现写的至少 2–3 条 `strictly NOT` 反俗套排雷词），仅同一主题内局部微调（Keep Clause）可豁免重复输出 7 维表。
2. **绝不把“扣掉主角、加了网页黑边给代码叠层用的 UI 底图 Prompt”混充给用户的独立生图主 Prompt！**

按以下结构排版——**第一位永远是「独立完整画作版」（主角与核心意象齐全、构图完整、无多余黑边，单段直接复制到任意平台就能出完整成图）**，其余网页底图 / 透明底 / 反向词 / 图生视频清晰归入「按需选用」：

````markdown
### 🖼️ 一键复制去生图（独立完整画作版 · 单段直接可用）
> 建议设置：画幅 `16:9` · **分辨率：快速草图选 `2K`，高清成品/壁纸选 `4K` 或 `8K`（Nano Banana 3 原生支持；注：需同步在平台分辨率下拉框或 `--size 4K` 中选择，光写文字不会自动放大像素）** · GPT Image 2.6 选 `1536x1024`（`sunburst`）

```text
<单段完整英文画作 Prompt：逐项承接七维解码 ①–⑤ 维，完整包含核心主角与诗意/业务意象、真实光源与物理材质、克制色阶、ultra-detailed 4K/8K museum-grade resolution 细节声明与针对当前主题现写的 strictly NOT 排雷词；不强加网页黑底边、不把主角删空，复制到任意平台即可直接出完整成图>
```

- **按需选用（非必复制）**：
  - **网页 UI 叠层底图 / 透明底分层版**（仅当网页需要左/底留白融合 `--bg` 或前端 `<canvas>` 自己驱动主角动画时使用；含 `edge fading into #hex` 与独立 `Transparent` PNG 前景 Prompt）：`<按需填写>`
  - **Negative / Avoid**（仅当平台有独立反向词输入框如 Midjourney `--no` / ComfyUI 时填写）：`<排除词>`
  - **🎬 图生视频 Motion Prompt**（仅当拿成图去 Veo / 可灵 / Runway 出 5–6s 无缝循环视频时复制）：`<英文动态 Prompt>`
````
