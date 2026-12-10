# 与 `ux-critic` 共享品味记忆 & 无缝交棒规范（Critic Handoff Protocol）

> **`ux-taste`（事前定调）+ `ux-critic`（事后护航）** 共享同一套品味记忆与保护标记，彻底杜绝“刚定好的高品味创意被后续审查磨平”！

---

## 一、共享个人品味档案（`~/.ux-critic/taste_profile.toml`）

1. **同一份档案，双向读写**：
   - `ux-taste` 与 `ux-critic` 统一读写 **`~/.ux-critic/taste_profile.toml`**（无需维护两套配置）。
   - 启动 `ux-taste` 时先读它，天然贴合用户过往偏好；用户在试衣间里拍板选定某套方向（或混搭偏好）后，立即沉淀为新的 `[[exemplars]]` 条目。
2. **如何静默沉淀（用户零心智负担）**：
   - 若本机已安装 `ux-critic` CLI，直接执行：
     ```bash
     ux-critic taste learn \
       --title "<方向/美学决策简称>" \
       --rejected "<本次明确淘汰的俗套或方向>" \
       --preferred "<用户拍板的材质/构图/动效方向>" \
       --why "<为什么这套最契合产品与用户品味>" \
       --tags "ux-taste,direction"
     ```
   - 若本机未装 `ux-critic` CLI，直接按兼容 TOML 格式向 `~/.ux-critic/taste_profile.toml` 追加一条 `[[exemplars]]`（同名标题原地更新去重）。
   - 写完后在回复末尾附 1 行轻回执：
     > `📝 已同步沉淀到共享品味档案 (~/.ux-critic/taste_profile.toml)，下次 ux-taste 与 ux-critic 都会自动生效。`

---

## 二、拍板即生成「品味宪章（`DESIGN.md`）+ `DO NOT FLATTEN` 保护清单」

用户选定方向进入开发落地时，`ux-taste` 应输出两份极简可落盘的资产：

1. **精炼 `DESIGN.md`（或更新现有 `DESIGN.md`）**：
   - 写清本项目的美学锚点、色阶/材质/光影 Token、字体与构图原则、高频 vs 仪式感动效曲线，以及明确的 **Anti-Slop 禁忌**。
2. **代码级「创意免死金牌」交棒给 `ux-critic`**：
   - 在落地核心创意区块（独特配色/材质光影、非常规构图、招牌动效）时，直接打上 `ux-critic` 原生识别的保护标记：
     - **HTML / JSX 区块**：`data-ux-keep="<创意意图说明，如：暗房顶部微光与雾面层，仅查对比度与移动端溢出>"`
     - **CSS / TSX 区块**：`/* ux-critic-keep-start: <创意意图> */ ... /* ux-critic-keep-end */` 或单行 `// ux-critic-keep: <创意意图>`
   - **闭环效果**：
     - 后续用户运行 `ux-critic` 验收时，`ux-critic` 自动识别这些创意灵魂区，**不误判为 AI 味或 Token 逃逸、不把创意改回平庸模板**，但依然严格守住点击假死、移动端溢出、对比度不可读、假控件和刷新持久化等硬体验底线！
