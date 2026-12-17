# ux-taste

**给 AI Agent 用的「感官转译型」创意总监与审美定调 Skill。**

把你脑中**模糊、诗意、甚至不可名状的感觉**（比如*“念天地之悠悠，独怆然而泪下”*、*“深夜书房推开一扇磨砂门”*、*“像看潮汐一样看数据”*），扎根到**实际业务场景与现有代码库**里，转译成真正长在产品骨头里的空间构图、材质光影、交互形态与动效创意。

- **不止换皮肤**：先读业务与代码库，再决定意境浓度（高频工具 15% 气质渗透 ↔ 沉浸体验 85% 意境表达），并诚实判断何时纯 UI 足够、何时需要艺术配图共生。
- **凭直觉校准直觉**：用你的真实业务切片生成可上手点击的**「感官试衣间 HTML」**，看完随便说一句“再轻一点 / 把 A 的交互揉进 B 的光影”，多轮调准直到击中你心里的画面。
- **零依赖、与 [`ux-critic`](https://github.com/the1sky/ux-critic) 天作之合**：纯 Node.js（20+）零第三方依赖；共享同一份 `~/.ux-critic/taste_profile.toml` 品味记忆，拍板后自动输出 `DESIGN.md` 与 `data-ux-keep` 保护标记，确保创意不被后续挑刺磨平。

---

## 30 秒上手

### 1. 一键安装与自动注册

- **真正一行搞定（安装 + 自动注册，推荐）**：
  ```bash
  curl -fsSL https://raw.githubusercontent.com/the1sky/ux-taste/main/install.sh | bash
  ```
- **或用 npm 直接安装并注册**：
  ```bash
  npm install -g github:the1sky/ux-taste && ux-taste setup
  ```

> 默认自动安装 Skill 到 `~/.agents/skills/ux-taste` 与 `~/.gemini/config/skills/ux-taste`（自动同步检测到的 Codex / Claude / Cursor），并初始化共享品味档案 `~/.ux-critic/taste_profile.toml`（已有配置绝不覆盖）。

<details>
<summary>其他安装方式（让 Agent 自己装 / 装给所有 Agent）</summary>

- **直接让你的 AI Agent 装**：
  > 帮我运行 `npm install -g github:the1sky/ux-taste && ux-taste setup` 安装 ux-taste，以后我做设计定调或描述模糊感觉时，优先用 ux-taste 帮我结合代码库做创意转译和感官试衣间。
- **装给所有常见 Agent**：`ux-taste setup --agent all`

</details>

### 2. 直接跟 Agent 说话

| 场景 | 直接怎么说 |
| :--- | :--- |
| **把不可名状的感觉变成设计** | `用 ux-taste 读一下当前项目，我想在首页传达“念天地之悠悠”那种静谧浩瀚感，但别影响核心操作，给我出几个方向和试衣间` |
| **抽象氛围 → 真实业务创意** | `用 ux-taste 给这个数据面板找点创意：希望有“看潮汐起伏”的呼吸感，同时查数要快` |
| **拯救平淡白板页 (De-Bland)** | `这个页面干净没 Bug 但太像通用模板了，用 ux-taste 结合现有组件给我 1-2 处高级点睛之笔` |
| **直觉微调与拍板交棒** | `方向 B 的光影对了一半但再轻盈点，把方向 A 的交互融进去；定完帮我沉淀到品味档案并生成 DESIGN.md` |

---

## 核心能力（如何把模糊感觉变成高品味创意）

| 步骤 | 核心机制 | 为什么不像普通 AI 模板？ |
| :--- | :--- | :--- |
| **1. 扎根业务与代码库** | 先读真实组件结构、业务对象与高频动作，区分“必须稳的高频区”和“可放飞的情绪区” | 创意长在现有代码库里，直接对应真实组件落点，而非悬空概念图 |
| **2. 七维意境与画面解码** | 统一拆解：**情绪动词 · 尺度与安全区 · 光源与材质 · 色阶与边缘融合色 · 焦点清场 · 动效性格 · 业务隐喻**，永远输出可直接去专门平台的 **🖼️ 生图 Prompt + 平台参数卡片 + 🎬 图生视频 Motion Prompt** | 往左直接落进 UI 代码，往右随时复制到 Google AI Studio / ChatGPT / Midjourney / Veo，或自动调生图引擎无缝嵌进试衣间 |
| **3. 意境浓度 & 双引擎生图** | 自动调配浓度（15% / 50% / 85%），深度支持 **Nano Banana 3**（原生透明底、图层拆解视差、Keep Clause 局部改图、分层 SVG）与 **OpenAI GPT Image 2.6**（透明底、SVG、原生循环 GIF） | 宿主机有内置生图直接零配置调用；在 Codex / Claude Code 中可通过零依赖 `ux-taste imagine` 直连出图 |
| **4. 5 档动效 & 活态试衣间** | 内置 **`极静 · 精密 · 呼吸 · 运镜 · 灵动` 5 档动效性格** + `↻ 重播入场` 与 A/B/C 瞬切试衣间，支持自然语言混搭 | 无需懂动效术语，3 秒摸着选出最对味的节奏；落地贴合目标项目已有动效栈，60fps + `reduced-motion` 兜底 |

---

## 与 Nano Banana 3 / OpenAI GPT Image 2.6 结合

1. **在 Antigravity 里（零配置）**：自动调用内置的 Nano Banana 3 `generate_image`，并按官方最佳实践组合透明底、品牌参考图与局部精修。
2. **在 Codex / Claude Code / Cursor 里（零依赖 CLI 桥接，自动支持桌面端持久化配置）**：
   - 桌面端 GUI 应用（如 macOS **Codex Desktop / Cursor**）常不继承 `~/.zshrc` 里的环境变量，推荐用 `ux-taste config` 一次性将 Key 以 `0600` 权限写入 `~/.ux-taste/.env`（之后所有终端与桌面端 Agent 均可自动识别；当 Codex 内置 `imagegen` 遇 404 时会自动切入该通道）：
   ```bash
   # 一次性写入持久化配置（支持自定义网关 BASE_URL，环境变量始终优先）
   ux-taste config --set GEMINI_API_KEY="your-key"
   # ux-taste config --set OPENAI_API_KEY="your-key"
   ux-taste imagine --check

   # Nano Banana 3：2K 透明底前景素材 / 分层拆解 / 可编辑 SVG
   ux-taste imagine --provider gemini --transparent --size 2K --out .ux-taste/subject.png --prompt "..."
   ux-taste imagine --provider gemini --ref .ux-taste/hero.png --thinking high --transparent --out .ux-taste/layers.png --prompt "..."
   ux-taste imagine --provider gemini --task svg --size 2K --out .ux-taste/poster.svg --prompt "..."

   # OpenAI GPT Image 2.6：透明底 PNG 或原生循环 GIF 贴纸
   ux-taste imagine --provider openai --transparent --out .ux-taste/sticker.png --prompt "..."
   ux-taste imagine --provider openai --format gif --size 512x512 --out .ux-taste/loop.gif --prompt "..."
   ```
3. **不配任何 Key 也完全可用**：每次 `ux-taste` 都会附带完整的**「平台通用 Prompt + Nano Banana 3 / GPT Image 2.6 参数建议卡片」**，随时复制去专门平台出图。

---

## 与 `ux-critic` 的黄金闭环

```text
  [ ux-taste · 事前创意总监 ]           [ 开发落地 ]          [ ux-critic · 事后挑刺护航 ]
   读代码 + 意境解码 + 活态试衣间  ──▶  写代码 + 打上    ──▶  抓假死/溢出/废话/假控件
   生图资产 + 沉淀 taste_profile        data-ux-keep          保创意修副作用 + 多轮防回归
```

- **动工前 / 有模糊感觉想转译 / 觉得页面太普通** → 喊 **`ux-taste`**
- **写完后 / 验收修 Bug 怕改坏或磨平创意** → 喊 **`ux-critic`**

---

<details>
<summary>本地开发与测试</summary>

```bash
git clone https://github.com/the1sky/ux-taste.git && cd ux-taste
npm test
```

查看当前共享品味档案与生图引擎配置：
```bash
ux-taste profile
ux-taste imagine --help
```

</details>

---

## License
MIT
