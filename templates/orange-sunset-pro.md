---
id: orange-sunset-pro
name: 橙色 Pro 落日模版 · 天空日落终版
description: 16:9 横屏 60fps 终版口播模板：天空日落 6 层长虹玻璃竖纹背景 + 宝石蓝玻璃卡与爱马仕橙高光 + 6 大 Pro 级组件 + 鸿蒙黑体双语字幕 + PNG 无损抓帧 crf 15 + -11.9 LUFS 响度标准。
category: 终版口播模板
order: -100
preview: previews/orange-sunset-pro.jpg
sfx: {"pill": ["pop", "pop-2", "sparkle"], "title": ["whoosh", "swoosh"], "card": ["card-place", "bubble", "swoosh"], "fullImage": ["whoosh-2", "whoosh"], "agenda": ["whoosh-long", "whoosh-2"], "transition": ["swoosh", "whoosh-long"], "prompt": ["typing", "typing-digital"], "quote": ["notify", "pop-soft"], "counter": ["scroll", "counter"], "chart": ["swish", "swipe-up"], "annotate": ["marker", "tick"], "punch": ["impact", "glitch-2", "hit"], "shake": ["hit"], "lowerThird": ["swoosh", "swish"]}
settings: {"orientation": "landscape", "fps": 60, "background": "#0A1C3C", "subtitleStyle": {"fontSize": 36, "color": "#FFFFFF", "strokeColor": "#08142E", "bottom": 2.5, "background": true, "font": "HarmonyOS Sans SC"}}
---

# 橙色 Pro 落日模版（天空日落 `SkyVideo` + Pro 级组件）终版规范

> 本规范为工作台内置的唯一终版口播模板：整合了天空日落 6 层长虹玻璃背景、宝石蓝玻璃卡与橙色高光体系、全部 Pro 级组件配方，以及最终定稿的 **鸿蒙黑体 / 真 60fps / PNG 无损抓帧 / `-11.9 LUFS` 音频标准**。

### 工作台直接调用预设速查（MCP `apply_patch` 可直接放上时间轴）
- 天空日落长虹玻璃背景：`c-bg-sky-sunset`（放 `bg` 轨铺满全片）
- 6 大 Pro 级组件：`c-pro-vs-hook`（对比开头）、`c-pro-clone-wall`（3D 同质化卡片墙）、`c-pro-big-word`（RGB 色差大字砸入）、`c-pro-word-rail`（快切词条轨道）、`c-pro-sync-list`（逐字同步高亮列表）、`c-pro-light-leak`（暖橙漏光遮切转场）

---

## 1. 核心视觉规范与色板

| 名称 | 色值 / 参数 | 用途 |
|---|---|---|
| `NAVY` | `#0A1C3C` | 深海军蓝底 |
| `OR` | `#FF7A3D` | 主橙：高亮框、橙色胶囊渐变、核心焦点 |
| `OR2` | `#FF9A62` | 浅橙：关键词高亮（`【关键词】`）、图标 |
| `SKY` | `#86D8FF` | 天蓝：数字卡竖条、次级点缀 |
| `CREAM` | `#FFE9D8` | 暖奶白次级文字 |
| `GLASS` | `linear-gradient(155deg, rgba(20,44,88,0.82), rgba(8,22,48,0.88))` | 宝石蓝玻璃卡片底（禁用 `backdropFilter` 保锐度） |
| `GLASS_HI` | `linear-gradient(155deg, rgba(24,64,122,0.88), rgba(10,30,66,0.92))` | 高亮状态玻璃卡 |
| `EDGE` | `rgba(195,228,255,0.28)` | 玻璃卡冰蓝细描边 |
| `Pill` | `linear-gradient(135deg, #FF9A62, #FF7A3D)` + 白色粗体字 | 橙色胶囊标签 |
| 字幕底框 | `rgba(10,26,56,0.80)` + `1px solid rgba(195,228,255,0.24)` | 深蓝半透明双语字幕胶囊 |

### 天空日落长虹玻璃背景（6 层纯 CSS 叠加 / `c-bg-sky-sunset`）
1. **竖向蓝橙渐变底**：`#0b2a58 0% → #0e3a70 20% → #1873bf 36% → #1f95d8 46% → #4aa6d6 54% → #b8968e 62% → #e48a70 69% → #f2703f 79% → #f05229 90% → #ea4620 100%`
2. **天蓝中心光柱**：`radial-gradient(760px 820px at 50% 24%, #80d8f6 …)`
3. **奶白地平线光晕**：`radial-gradient(780px 330px at 50% 56%, rgba(248,222,208,1) …)`
4. **暖橙地平线柔光**：`radial-gradient(1300px 300px at 50% 72%, rgba(250,150,110,0.6) …)`
5. **左上 / 右上深蓝压角**：`radial-gradient(1000px 700px at -2% -6%, rgba(3,8,26,1) …)` × 2
6. **长虹玻璃竖条纹**：`repeating-linear-gradient(90deg, …)` 周期 `8.6px`，`mix-blend-mode: overlay`，叠 1px 细亮线

> 也可直接使用工作台内置的 `c-bg-sky-sunset` 铺满 `bg` 轨，或预渲染 `1920×1080` 底图原样铺满以加快渲染。

---

## 2. 字体、字幕与防发糊标准（终版升级）

- **主中文字体**：**鸿蒙黑体 `HarmonyOS Sans SC`**（静态字重 `Regular 400` / `Medium 500` / `Bold 700` / `Black 900`），彻底替代易发糊的伪粗体。
- **英文与数字**：`"Bahnschrift", "Segoe UI", "HarmonyOS Sans SC", sans-serif`；代码/参数用 `"Cascadia Mono", "Consolas", monospace`。
- **底部双语字幕**：字号 **`36px`**，距底 `2.5%`，暖白主字 + `【关键词】` `#FF9A62` 高亮，下方小号英文副字幕；主体视觉严格控制在 `y < 840` 安全区，绝不压字幕。
- **防发糊 2 条铁律**：文字层入场尽量用整数像素 `translate3d` + `opacity`（避免持续 `scale()` 拉伸变软）；最终导出必须使用 **PNG 无损中间帧（`imageFormat: 'png'`）+ `crf: 15`**。

---

## 3. 基础动效语法与元素清单

### 3.1 动效曲线与节奏
- 缓动：`EO = Easing.bezier(0.16, 1, 0.3, 1)`、`EIO = Easing.bezier(0.65, 0, 0.35, 1)`。

| 动效 | 实现方式 | 时长 / 曲线 |
|---|---|---|
| 场景入场 | `perspective(1800px) translateZ(-170→0) rotateX(4°→0)` + 淡入 | `1.0s`，`EO` |
| 场景出场 | `translateZ(0→230) rotateX(0→-2°)` + 淡出（与下一场景交叠） | 默认 `0.8s`（繁忙切换用 `fade: 0.3s`），`EIO` |
| 字幕微镜头节拍 | `BEATS = [[0,0,1],[-12,5,1.014],[10,-6,1.024],[-6,-4,1.008],[12,6,1.018],[-10,-2,1.012]]` | 每条字幕 `1.1s` |
| 元素入场 `rise` | 上移 `24px` + 淡入 | `0.6–0.8s` |
| 弹出 `pop` | `scale 0.6 → 1.06 → 1` | `0.45s` |
| 录屏 `Shot` | 3D 倾斜（`ry`/`rx`）+ `focus` 推近到源像素坐标 + `boxes` 橙框描边绘出 | 框 `0.5s` 描边 |
| 数字 `BigNum`/`Ticker` | 计数滚动；Ticker 每条新数据 pop + 奶白闪光 | `0.9s` |

### 3.2 常用元素类型（1920×1080 坐标，全部带绝对时间 `at`）
| type | 作用 | 关键字段 |
|---|---|---|
| `phase` | 同场景内整组元素切换 | `out`, `els` |
| `title` | 左上角编号小标题（`n:'1'` 显示橙色序号） | `s`, `n` |
| `headline` / `text` | 居中大字 / 任意定位文字 | `s, x, y, size, color` |
| `stamp` | 胶囊标签（`red` 红色警示 / `glass` 玻璃底） | `s, x, y, icon, rot` |
| `card` / `cards` | 宝石蓝玻璃信息卡 / 依次弹出的卡片列 | `items:[{s, at, icon, sub}]` |
| `bignum` | 大数字滚数卡（如 `$99→0`、`10x`） | `label, from, to, prefix, suffix, dur` |
| `ticker` | 右侧滚动数据流 | `items:[[文字, 秒, 图标?]]` |
| `chips` / `logos` | 橙色胶囊组 / 品牌 Logo 方块 | `items`, `logos` |
| `shot` | **真实截图/录屏**（3D 倾斜 + 推近 + 橙框标注） | `img/video, width, crop, focus, boxes` |
| `wall` / `office` | 3 台 3D 显示器多屏墙 / 透明办公室 | `mons: Mon[]`, `booths: Mon[]` |
| `doors` / `phone` | 黑屋子敲门 / 3D 手机审批通知 | `knockAt`, `notifyAt, tapAt` |
| `node` | **挂载 Pro 级自定义时间驱动组件 + 专属音效** | `at, render(t), cues` |

---

## 4. Pro 级核心组件清单

> 所有 Pro 组件均为**绝对时间驱动**（`t` = 配音时间轴秒数），不在内部套偏移 `<Sequence>`，以确保运动模糊 `MB` 能在亚帧精准重绘。

| 组件 | 工作台预设 / 文件 | 适用台词 / 场景 | 关键参数与用法 |
|---|---|---|---|
| `MB` 运动模糊 | `pro/motion.tsx` | 飞卡、快切、高速光标 | `samples: 5–6`，`shutter: 200`（**严禁包视频层**） |
| `Leak` 漏光转场 | `c-pro-light-leak` | 繁忙画面硬切遮挡 | 放在顶层，切点前 `0.35s` 开始，全片 2–3 次 |
| `Glitch` 色差抖动 | `pro/motion.tsx` | 翻车、报错、吐槽 | `at` 后 `0.5s` 衰减 |
| `Mosaic` 打码 | `pro/motion.tsx` | 敏感词、俏皮吐槽 | `block: 58` |
| `BigWord` 大字砸入 | `c-pro-big-word` | 段落核心词（同质化、黑箱） | 配 `impact` + `glitch-2` 音效 |
| `CloneWall` 卡片墙 | `c-pro-clone-wall` | 千篇一律 / 到处都是 | `at` 首卡、`same` 同步闪光、`word` 变灰砸大字 |
| `WordCarousel` + `WordRail` | `c-pro-word-rail` | 一口气报出的一串词 | 每卡 `at` = 词起始时间 `−0.08s`，`crop` 取 16:10 |
| `SyncList` 同步列表 | `c-pro-sync-list` | 「不管你用 A、B，还是别的…」 | `[名字, 说到的时间]` + 同时间点 hover 录屏 |
| `VsHook` 对比开头 | `c-pro-vs-hook` | 开头痛点对比 | 左侧「平庸熟悉」的普通 AI，右侧你的真实成片 |
| `AppSim` + `AppSimCursors` | `c-v7-appsim-workbench` | 「片子在轨道上一点点长出来」「随时拖动」 | 真实外壳 + 60fps 代码重建生长轨道 + 镜头 `cam` 推拉 + `<MB>` 光标层 |

---

## 5. 逐字卡点、自动音效与转场规则

### 5.1 逐字卡点
- 高亮、飞卡、列表项的 `at` = **该词起始时间 `−0.05 ~ −0.10s`**（视觉略早于人声，体感最跟手）；
- `Shot` 的 `focus` 推近需 `1.0s` 到位，提前一个词设关键帧；
- **繁忙 → 繁忙**切换：前一场景设 `fade: 0.3` + 顶层 `Leak`（`c-pro-light-leak`）漏光遮挡，避免 0.8s 叠化成一团。

### 5.2 自动音效表（纯人声 + 音效，零 BGM）
| 触发事件 | 音效 | 音量 |
|---|---|---|
| 场景切换 / `title` | `swoosh` / `whoosh` | `0.14` / `0.09` |
| `stamp`（普通 / 红色警示） | `pop` / `stamp` | `0.11` / `0.13` |
| `card` / `bignum` / `ticker` | `card-place` / `scroll` / `swish` | `0.08` / `0.06` / `0.07` |
| `shot` 入场 / 橙框绘出 | `whoosh` / `marker` | `0.07` / `0.06` |
| `BigWord` 砸入 | `impact` + `glitch-2` | `0.16` |
| `wall` 完成 / `ban` 报错 | `success` / `error` | `0.06` / `0.07` |

> `0.28s` 内的音效自动去重只留优先级最高的一个；单条音效上限 `<= 0.30`。

---

## 6. 音频响度、导出规格与质检清单

- **导出视频规格**：`1920×1080` · 真 **`60fps`** · `h264` · **`imageFormat: 'png'`** · **`crf: 15`** · `yuv420p` · `-movflags +faststart`。
- **音频响度硬标准**（纯人声 + 音效，无 BGM）：
  ```bash
  ffmpeg -y -i raw.mp4 -c:v copy -af "loudnorm=I=-11.8:TP=-1.0:LRA=6" -c:a aac -b:a 256k -movflags +faststart final_1080p60fps.mp4
  ```
  - 实测达标：**综合响度 `-11.8 ~ -12.0 LUFS`**、平均电平 **`-14.5 ~ -15.2 dB`**、真峰值 **`<= -0.3 dBTP`**（不削波、手机外放够响）。
- **出片前 6 项必检**：
  - [ ] 0 个 `>= 1.8s` 的静态空档，每句字幕都有对应画面变化；
  - [ ] 鸿蒙黑体锐利无模糊，无 JPEG-80 边缘噪点；
  - [ ] 主体与标签不压底部字幕（`y < 840`），录屏内嵌画面完整不裁半截字幕；
  - [ ] 繁忙场景切换处无双屏叠糊（已配 `fade: 0.3` + `Leak`）；
  - [ ] 录屏内用户名、邮箱、API Key、私人路径全部脱敏打码；
  - [ ] 成片实测 `LUFS` 与 `True Peak` 达标。

---

## 7. 一键复刻 AI 提示词（橙色 Pro 落日模版）

```text
请严格按照《橙色 Pro 落日模版（天空日落 SkyVideo + Pro 级组件）》为这段口播制作 16:9 1080P 60fps 视频：
1. 视觉体系：天空日落 6 层蓝橙长虹玻璃竖纹背景（c-bg-sky-sunset，#0b2a58 → #1f95d8 → #ea4620）+ 宝石蓝玻璃卡 GLASS（禁 backdropFilter）+ 爱马仕橙高光（#FF7A3D / #FF9A62）+ 天蓝点缀（#86D8FF）。
2. 字体与字幕：全片使用鸿蒙黑体 HarmonyOS Sans SC 静态字重；底部双语字幕 36px 深蓝磨砂胶囊、关键词 #FF9A62 高亮，主体严格控制在 y < 840 零遮挡。
3. 动效与 Pro 组件：所有卡点提前 0.05–0.1s 贴合逐字时间；一口气列举用 WordCarousel/SyncList（c-pro-word-rail / c-pro-sync-list），对比开头用 VsHook（c-pro-vs-hook），抽象痛点用 CloneWall/BigWord（c-pro-clone-wall / c-pro-big-word），软件工作流用 AppSim 真实生长轨道 + MB 运动模糊光标；繁忙硬切处用 fade: 0.3 + 顶层 Leak（c-pro-light-leak）漏光转场。
4. 音频与导出：纯人声 + 克制自动音效（无 BGM）；Remotion 强制 imageFormat: 'png' + crf: 15 导出 60fps，最终经 ffmpeg loudnorm 锁定 -11.9 LUFS / True Peak <= -0.4 dBTP。
```
