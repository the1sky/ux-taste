# 意境与画面统一解码引擎（7-Dimension Vibe & Art-Direction Decoding Engine）

> **核心理念**：不要把固定风格皮肤硬套到产品上，也不要让“页面设计”和“配图生图”各干各的！
> 真正高级的创意，是把用户说不清的**情绪、诗意、比喻或直觉**，一次拆透为 **7 个统一维度**——**往左直接落进前端 UI 与交互代码，往右直接生成可直接喂给 `generate_image` / Imagen / Midjourney / Flux 的艺术指导生图 Prompt**，让图与界面从同一个光影与空间基因里长出来！

---

## 一、七维感官与画面统一解码模型（UI × Art-Direction Unified Spec）

拿到任何模糊描述、诗句或情绪词时，按以下 7 维完整解码（**严禁做浅层字面贴图**）：

| 解码维度 | 核心追问 | 对 UI / 交互的指导 | 对艺术生图（Image Prompt）的指导 |
| :--- | :--- | :--- | :--- |
| **1. 情绪结构与物理动词** | 核心动词是什么？（下沉、升腾、消散、合焦、呼吸？） | 决定页面动势方向（横向静谧 vs 纵向拔升）与情绪弧线 | 决定画面的动态张力（如“蒸腾水汽”而非死寂静态风景） |
| **2. 尺度、视角与负空间** | 仰视/平视/远眺？主体占多少？文字放哪？ | 拉开极端尺度反差，确定非对称布局与核心留白区 | **先定 UI 排版安全区**：留出 65–80% 低干扰负空间且主体避开文字区；宏大/苍茫题材可选用**极小尺度参照物**（Scale Anchor，如孤舟/微火）以小见大，与纯空景二选一（禁红斗篷+巨像俗套） |
| **3. 光源方向与材质质感** | 光从哪个方向来？表面是湿岩、宣纸、雾面还是暗房微光？ | 统一页面 1px 受光高光边方向、阴影投射与底膜材质 | 精确描述光源方位（如“右上 22° 暖金斜光”）、空气透视与真实材质纹理；需前景降噪并突出背景光影或便于叠字时，可用**逆光剪影（Backlit Silhouette）**收束前景细节 |
| **4. 色阶、色温与反俗套色禁** | 冷暖如何碰撞？绝不能滑向什么廉价色？ | 输出精确色值 Token（底色 / 表面 / 受光色 / 点睛色）与双主题方案 | 声明去饱和/自然光学色域，**并写死边缘融合底色（Edge-Fade Hex = 页面 `--bg`）**与禁色清单 |
| **5. 焦点孤立与留白秩序** | 全屏几个焦点？哪些杂音必须清场？ | 砍掉热闹导航与冗余卡片，守住 ≤ 1–2 个视觉主角 | 按题材清场冗余杂物（纯空景彻底去人/船/建筑；若用维②极小尺度参照物则仅限 1 处），守住画面呼吸感 |
| **6. 时间感与交互物理** | 操作时像快门、水滴荡开、薄雾升腾还是磁铁吸附？ | 高频控件 150–220ms 利落；招牌瞬间配专属物理曲线与 `reduced-motion` | 动静皆可叙事：静图可用**时间痕迹**（风化/青苔/包浆磨损等肌理）拉出历史纵深；若需叠加动态 CSS 光影/雾层，预留干净过渡介质区（如平静水面/暗谷） |
| **7. 业务隐喻与意境浓度** | 如何改变信息组织或交互？业务允许几成浓度？ | 按场景校准 `15–25%` / `45–60%` / `75–90%` 浓度，绑定代码库真实组件 | 决定是否需要大图：15% 工具台不配大图；50–85% 场景配无缝融合主视觉 |

---

## 二、开箱即用的「Art-Direction 生图 Prompt」公式

> **[HARD GATE · 严禁跳过七维解码直接拼 Prompt]**
> - 新主题、首轮提案或跨方向对比实验：**必须**先完成上方七维解码，且最终英文主 Prompt **必须逐项承接解码的 ①–⑤ 维**（① 动势氛围、② 视角构图、③ 真实光源与物理材质、④ 色温克制 + **针对当前主题现写至少 2–3 条 `strictly NOT` 反俗套排雷词**、⑤ 焦点克制与去廉价 CGI 特效）；⑥ 维分流给前端动效 / 图生视频，⑦ 维决定配图必要性与 UI 组织。
> - **唯一豁免**：同一主题已完成七维解码后的局部微调（如只换颜色/调光），直接沿用已有解码 + Keep Clause，不必重复背诵 7 维表。

凡需要配图（或用户希望顺便拿解码内容去专门平台生图），**必须遵守四条铁律**：
1. **媒介纯度铁律（严禁 `photography` 与 `ink-wash` 混写污染）**：绝不把诗意或哲学题材拍成“白天风景打卡照”，更**禁止**在古诗词/山水意境 Prompt 首句混写 `photography blended with subtle ink-wash`（生图模型里 `photography` 会压倒水墨 80%+）。明确二分：
   - **古诗词、东方山水烟岚、禅意心境**：默认**纯东方绘画媒介（南宋水墨设色生宣 / 宋画绢本 / 极简木刻版画）** + 显式 `strictly NOT a photograph, NOT photorealistic`，用「烘云托月」与 65–80% 生宣留白立住意境；
   - **现代建筑、工业硬件器物、纪实科技产品**（或用户明确要求实拍/电影感）：选用**纯写实电影摄影 / 暗房静物摄影 + 低键暗调 × 孤光主色**；
2. **抽象度黄金中位（55–65% 半具象默认锚点）**：
   - `20% 写实微润`：产品/建筑/硬件实拍，仅精控光影与留白；
   - **`55–65% 半具象表现（默认抽象锚点）`**：凡输入同时含「具体对象 + 抽象艺术」（如都市地铁动静），必须保留 1–2 个脱离标题 1 秒可辨的具象锚点，再以刀画/几何光面抽象化；
   - `90% 纯抽象`：**仅在用户显式指定**「纯抽象 / 无具象 / 罗斯科色域」时启用，禁止擅自把具体主题抹成不可辨认的色块；
3. **默认给用户一键复制的必须是「独立完整画作版」**：完整包含核心主角与意象（绝不因前端想画动画而把主角写成 `NO boat / NO character`，也不强加网页底边黑条），拿到任何平台都能直接出完整好画；
4. **网页叠层底图（UI Background Plate）与透明底前景单独按需给出**：只有做网页 Hero 排版融合或 `<canvas>` 动画叠层时，才额外加 `left negative space + edge-fade to --bg` 或 `background: TRANSPARENT` 独立前景。

```text
[Art Medium & Aesthetic Anchor — Pure Medium Only, Never Mix Photo + Ink-Wash!]
  e.g. (Poem/Eastern) Museum-grade Song Dynasty ink-wash and light mineral pigment painting on raw handmade Xuan paper, Ma Yuan corner composition, strictly NOT a photograph
  e.g. (Arch/Tech) Fine-art minimalist architectural darkroom photography, medium-format studio stillness, museum print quality

[Complete Subject, Protagonist, Camera & Kinetic Verb]
  e.g. Towering dark wet granite peak emerging from valley mist at dawn, translucent vapor slowly rising upward (include key poetic/narrative subjects at tasteful scale — never omit protagonists!)

[Lighting Direction & Chromatic Discipline]
  e.g. Single diagonal warm golden-amber sunbeam piercing from upper right, refracting cool mist into muted desaturated mineral plum-violet haze

[Optional · UI Overlay Plate Only (omit for standalone art!)]
  e.g. Vast unobstructed serene negative space occupying 60% on the left side for web typography, bottom edge softly fading into solid #120f16

[Strict Anti-Cliché Exclusions]
  e.g. Strictly NOT neon purple, NOT cyberpunk, NOT cartoon plastic 3D, no text, no watermark

[Optional · 🎬 Image-to-Video Motion Prompt (for Veo / Runway / Kling / Sora seamless background loop)]
  e.g. Ultra-slow seamless 6-second loop, static tripod camera with imperceptible 2% push-in, translucent mist gently rising through diagonal golden sunbeam, calm meditative motion, no cuts, no flicker
```

---

## 三、实战统一解码示范（页面 + 生图一键打通）

### 示范 1：「日照香炉生紫烟」
- **① 情绪结构与物理动词**：冷暖相激 + 纵向拔升（`斜照 → 折射 → 升腾`），绝非廉价赛博紫。
- **② 尺度、视角与负空间**：微仰视突出峰峦纵深；峰体居右 1/3，左侧预留 65% 苍茫雾空给排版呼吸。
- **③ 光源方向与材质**：右上角斜射暖金晨光（`#dfb37c`）打在湿润深色花岗岩（`#120f16`）与半透明水汽上，卡片顶边同步给 `1px` 暖金受光高光。
- **④ 色阶与反俗套色禁**：底色 `#120f16` / 朝露浅底 `#f6f2ec` · 暖金 `#dfb37c` · 低饱和矿物烟紫 `#a488b0`；**严禁高饱和霓虹紫/荧光渐变**。
- **⑤ 焦点秩序**：单主峰 + 单斜射光束，零多余装饰元素。
- **⑥ 时间与交互物理**：拖动「日照时刻」滑块实时改变光束暖度与烟紫折射浓度；点击画布升起缓慢消散的薄岚（`2.5s`）。
- **⑦ 意境浓度**：85% 晨岚画境（图文共生）/ 50% 悬瀑竖卷（纯 UI 2px 垂直飞瀑光带）/ 20% 晨岚灵感台（右上微光 + 1px 琥珀顶边 + 烟紫选中态）。
- **可直接生图的 Prompt（16:9 · 纯绘画/纯摄影二选一，示例采用宋画设色版）**：
  > `Museum-grade Song Dynasty ink-and-mineral painting on raw textured silk, towering wet dark-ink granite peak on the right emerging from quiet valley mist at dawn, a single diagonal warm golden-amber morning sunbeam piercing from upper right refracting rising translucent vapor into delicate muted mineral plum-violet wash, vast serene misty silk negative space occupying 65% on the left, strictly NOT a photograph, strictly NOT neon purple, no people, no buildings, no cartoon incense burner, no text, no red seal stamp, no watermark.`
- **🎬 可选图生视频 Motion Prompt（5–6s 无缝循环活画境）**：
  > `Ultra-slow seamless 6-second loop, locked tripod camera, delicate translucent plum-violet vapor rising steadily from the sunlit valley through the diagonal golden morning beam, imperceptible light shimmer on wet granite, calm meditative pace, zero sudden movement, preserves untouched serene left negative space for UI typography.`

### 示范 2：「念天地之悠悠，独怆然而泪下」
- **① 情绪结构与物理动词**：横向浩瀚 + 极静下沉 + 轻微消逝（`远望 → 孤立 → 轻触荡开`）。
- **② 尺度、视角与负空间**：极广角平视；80% 苍茫暮天与静水留白，主文字孤立压在左下角一隅。
- **③ 光源方向与材质**：无直射强光，均匀苍银雾霭漫反射，静水面微泛冷光。
- **④ 色阶与反俗套色禁**：深潭墨青 `#0c1016` / 宣纸雾白 `#f4f2ec` · 苍银 `#b8c9d9`；**严禁画古人登台流泪的字面插画**。
- **⑤ 焦点秩序**：绝对单焦点孤立，清场一切导航、红点与推荐流。
- **⑥ 时间与交互物理**：元素 `900ms` 如薄雾浮现；轻触水面荡开极轻双层涟漪（`1.65s`）缓缓淡去；右侧仅一条极细 `tabular-nums` 时空刻度。
- **⑦ 意境浓度**：85% 苍茫画境 / 50% 宣纸刻漏（零图纯宇宙时间刻度）/ 20% 静水书桌（四周退暗的单焦点写作台）。
- **可直接生图的 Prompt（16:9 · 纯宋画水墨留白版）**：
  > `Minimalist Song Dynasty ink-wash painting on pale cool-ivory handmade Xuan paper, ultra-wide vast twilight mist and faint distant mountain silhouettes dissolving into endless pale silver-slate wash over still water, extreme negative space occupying 80% of the frame, serene melancholic solitude, restrained sumi ink and faint mineral celadon wash, strictly NOT a photograph, strictly NOT photorealistic, no people, no figures, no boats, no birds, no red seal stamp, no text, no watermark, museum gallery scroll quality.`
- **🎬 可选图生视频 Motion Prompt（5–6s 无缝循环活画境）**：
  > `Ultra-slow seamless 6-second loop, completely still horizon, almost imperceptible silver-slate fog drifting horizontally across distant mountain silhouettes and dark mirror water, profound quiet solitude, no camera shake, no birds, no sudden cuts, preserves 80% calm negative space for minimal UI.`

---

## 四、多媒介诚实分工 & 跨界原料库

- **何时纯 UI 足够**：掌控感、精密秩序、专注宁静、高频效率工具（15–25% 浓度）——靠比例、1px 细线、景深和物理动效即可拉满质感，多余配图反成噪音。
- **何时必须配图/透明底/多层视差共生**：苍茫、孤独、诗意、山岚光影、自然温度（50–85% 浓度）——按 `references/visual_asset_craft.md` 优先调用宿主机自带生图工具（如 Antigravity 内置 Nano Banana 3）或 `ux-taste imagine`（支持 `gemini-nano-banana-3` 与 `gpt-image-2.6-sunburst`，含透明底 PNG、图层拆解视差、参考图品牌锁定、Keep Clause 局部改图、SVG 与循环 GIF），并**永远同步给出可直接复制到专门平台的 Prompt + 参数卡片**。
- **跨界感官原料（自由混搭，不做固定模板）**：工业精密硬件（Teenage Engineering / Leica）、实体纸感文具（Things 3 / Muji）、编辑部瑞士印刷（Monocle）、暗房光学灯光（Apple Pro）、自然陶艺与天光雾霭。
