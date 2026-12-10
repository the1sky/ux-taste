# ux-taste

**给 AI Agent 用的高品味创意总监、审美定调与「风格试衣间」Skill。**

厌倦了每次让 AI 做界面都长成“紫蓝渐变 + 居中标题 + 三栏图标卡”或千篇一律的通用白板？  
`ux-taste` 专注**事前发散定调与注入灵魂**——给你 3 套气质截然不同的跨界创意方向，做成**可上手点击试穿的单文件 HTML 试衣间**，选定后自动交棒给姐妹技能 [`ux-critic`](https://github.com/the1sky/ux-critic) 护航验收。

- **零依赖、秒装**：纯 Node.js（20+）零第三方依赖，纯 Skill 驱动，支持 Antigravity (`agy`) / Codex / Claude Code / Cursor。
- **对人只需说一句话**：无需记命令，用自然语言聊方向、挑手感、拍板落地。
- **与 `ux-critic` 天作之合**：共享同一份 `~/.ux-critic/taste_profile.toml` 品味记忆，自动生成 `DO NOT FLATTEN` / `data-ux-keep` 保护标记，确保创意不被后续挑刺磨平。

---

## 30 秒上手

### 1. 一键安装

```bash
npm install -g github:the1sky/ux-taste && ux-taste setup
```

> 默认自动安装 Skill 到 `~/.agents/skills/ux-taste` 与 `~/.gemini/config/skills/ux-taste`（同时自动检测并同步 Codex / Claude / Cursor），并初始化共享品味档案 `~/.ux-critic/taste_profile.toml`（已有配置绝不覆盖）。

<details>
<summary>其他安装方式（curl 一行安装 / 让 Agent 自己装）</summary>

- **curl 一行安装**：
  ```bash
  curl -fsSL https://raw.githubusercontent.com/the1sky/ux-taste/main/install.sh | bash
  ```
- **直接让你的 AI Agent 装**：
  > 帮我运行 `npm install -g github:the1sky/ux-taste && ux-taste setup` 安装 ux-taste，以后我做新页面定视觉方向或觉得页面太普通时，优先用 ux-taste 帮我发散品味方向和生成风格试衣间。
- **装给所有常见 Agent**：`ux-taste setup --agent all`

</details>

### 2. 直接跟 Agent 说话

| 场景 | 直接怎么说 |
| :--- | :--- |
| **0 → 1 定调发散** | `用 ux-taste 给这个产品定 3 套高品味视觉和交互方向，做一个风格试衣间给我挑` |
| **拯救平淡白板页** | `这个页面虽然没 Bug 但太普通了，用 ux-taste 帮我找 1-2 处高级的点睛之笔` |
| **定向跨界灵感** | `用 ux-taste 参考实体硬件和瑞士印刷感，给我的工作台出几个有辨识度的方向` |
| **拍板沉淀与交棒** | `就选方向 B，圆角再硬朗一点，帮我沉淀到品味档案并生成 DESIGN.md` |

---

## 它会做什么？（4 大核心能力）

| 模式 | 解决什么痛点 | 具体交付物 |
| :--- | :--- | :--- |
| **🎨 3 方向反平庸发散** | 打破 AI 概率均值，拒绝只给 1 套“安全换皮版” | 3 套跨界美学方向（精密仪器 / 温润纸感 / 编辑部印刷 / 暗房光影等），含色板材质、非常规构图、动效手感与 **1 个招牌记忆点** |
| **🧥 交互式风格试衣间** | 纯文字描述配色与光影太抽象，拍板全靠脑补 | 用你产品**真实文案与核心切片**生成的单文件 HTML：支持 **A / B / C 瞬切 + 浅/暗双主题 + 真实微交互手感试按** |
| **✨ 平淡页点睛 (De-Bland)** | 页面 80 分干净不出错，但像通用模板没记忆点 | 围绕**配色材质光影、非常规构图、特色微交互**精准给 1–2 处高光升级，克制不花哨 |
| **🤝 无缝交棒 `ux-critic`** | 刚定好的好创意，后续反复挑刺容易被改平庸 | 自动沉淀进共享 `~/.ux-critic/taste_profile.toml`，输出 `DESIGN.md` 与 `data-ux-keep` / `/* ux-critic-keep */` 创意保护区 |

---

## 与 `ux-critic` 的黄金闭环

```text
  [ ux-taste · 事前创意总监 ]         [ 开发落地 ]         [ ux-critic · 事后挑刺护航 ]
   3 方向发散 + 风格试衣间 HTML  ──▶  写代码 + 打上    ──▶  抓假死/溢出/废话/假控件
   拍板沉淀 taste_profile.toml        data-ux-keep          保创意修副作用 + 多轮防回归
```

- **动工前 / 觉得平庸缺灵魂** → 喊 **`ux-taste`**
- **写完后 / 验收修 Bug 怕改坏** → 喊 **`ux-critic`**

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
