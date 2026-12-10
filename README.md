# ux-taste

**给 AI Agent 用的「感官转译型」创意总监与审美定调 Skill。**

把你脑中**模糊、诗意、甚至不可名状的感觉**（比如*“念天地之悠悠，独怆然而泪下”*、*“深夜书房推开一扇磨砂门”*、*“像看潮汐一样看数据”*），扎根到**实际业务场景与现有代码库**里，转译成真正长在产品骨头里的空间构图、材质光影、交互形态与动效创意。

- **不止换皮肤**：先读业务与代码库，再决定意境浓度（高频工具 15% 气质渗透 ↔ 沉浸体验 85% 意境表达），并诚实判断何时纯 UI 足够、何时需要艺术配图共生。
- **凭直觉校准直觉**：用你的真实业务切片生成可上手点击的**「感官试衣间 HTML」**，看完随便说一句“再轻一点 / 把 A 的交互揉进 B 的光影”，多轮调准直到击中你心里的画面。
- **零依赖、与 [`ux-critic`](https://github.com/the1sky/ux-critic) 天作之合**：纯 Node.js（20+）零第三方依赖；共享同一份 `~/.ux-critic/taste_profile.toml` 品味记忆，拍板后自动输出 `DESIGN.md` 与 `data-ux-keep` 保护标记，确保创意不被后续挑刺磨平。

---

## 30 秒上手

### 1. 一键安装

```bash
npm install -g github:the1sky/ux-taste
```

> 安装完成后会通过零依赖 `postinstall` **自动注册 Skill** 到 `~/.agents/skills/ux-taste` 与 `~/.gemini/config/skills/ux-taste`（自动同步检测到的 Codex / Claude / Cursor），并初始化共享品味档案 `~/.ux-critic/taste_profile.toml`（已有配置绝不覆盖）。
>
> 若使用 **npm 12+ / pnpm 10+ / Bun** 等默认禁用第三方 `postinstall` 脚本的包管理器，安装后再补跑一次 `ux-taste setup` 即可。

<details>
<summary>其他安装方式（curl 一行安装 / 让 Agent 自己装）</summary>

- **curl 一行安装（自动完成安装 + 注册，不受包管理器脚本限制）**：
  ```bash
  curl -fsSL https://raw.githubusercontent.com/the1sky/ux-taste/main/install.sh | bash
  ```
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
| **2. 七维意境与画面解码** | 统一拆解：**情绪动词 · 尺度与安全区 · 光源与材质 · 色阶与边缘融合色 · 焦点清场 · 时间手感 · 业务隐喻**，并顺手产出**可直接生图的 Art-Direction Prompt** | 往左直接落进 UI 代码，往右直接喂给 `generate_image` / Midjourney / Flux 出图，图与界面同源共生 |
| **3. 意境浓度 & 多媒介协同** | 自动调配意境浓度（15% / 50% / 85%），诚实判断纯 UI vs 艺术配图共生 | 高频后台克制耐看，沉浸页面直击灵魂，绝不硬用 div 拼假画 |
| **4. 感官试衣间 & 多轮校准** | 用真实文案生成单文件可点选 HTML（A/B/C 三角度瞬切 + 浅/暗双主题 + 招牌微交互试按） | 无需提前说清精确参数，看画面用直觉微调，拍板后无缝交棒 `ux-critic` |

---

## 与 `ux-critic` 的黄金闭环

```text
  [ ux-taste · 事前创意总监 ]           [ 开发落地 ]          [ ux-critic · 事后挑刺护航 ]
   读代码 + 意境解码 + 感官试衣间  ──▶  写代码 + 打上    ──▶  抓假死/溢出/废话/假控件
   直觉微调 + 沉淀 taste_profile        data-ux-keep          保创意修副作用 + 多轮防回归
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

查看当前共享品味档案：
```bash
ux-taste profile
```

</details>

---

## License
MIT
