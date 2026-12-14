---
id: viral-checker
name: 黑白棋盘 · 动态拼贴
description: 纯黑 38px 棋盘格 + 常驻栏目角标 + 荧光绿/亮橙/明黄/高对比红动态大字与歪斜贴纸 + 甩镜硬切，高冲击力「X 个技巧 / 热点速评」风格（CheckerDemo 1:1 风格）。
category: 口播爆款模板
order: -25
preview: previews/viral-checker.jpg
sfx: {"pill": ["pop", "stamp", "boing"], "title": ["impact", "swish"], "card": ["card-place", "whoosh"], "fullImage": ["whip", "whoosh-2"], "agenda": ["impact", "swish"], "transition": ["whip", "chop", "whoosh-2"], "prompt": ["typing", "typing-digital"], "quote": ["notify", "pop"], "counter": ["scroll", "success"], "chart": ["swish", "hit"], "annotate": ["marker", "mouse-click"], "punch": ["impact", "hit"], "shake": ["hit", "thud"], "lowerThird": ["swish", "pop"]}
settings: {"orientation": "landscape", "fps": 30, "background": "#000000", "subtitleStyle": {"fontSize": 48, "color": "#ffffff", "strokeColor": "#000000", "bottom": 4, "background": false, "outline": true, "font": "Microsoft YaHei"}}
---

# 风格模板：黑白棋盘 · 动态拼贴（CheckerDemo）

> 来源：`docs/口播视频模板-TEMPLATES.md`（模板 B：黑白棋盘动态拼贴 `CheckerDemo`）。快节奏、梗图感、大字砸屏冲击力，最适合「X 个实用技巧」「教程合集」「热点速评」「痛点吐槽」。

## 0. 开工必做（按顺序执行）

1. **套用全局设置**：先调用 `apply_patch` 写入：
   `{"settings": {"orientation": "landscape", "fps": 30, "background": "#000000", "subtitleStyle": {"fontSize": 48, "color": "#ffffff", "strokeColor": "#000000", "bottom": 4, "background": false, "outline": true, "font": "Microsoft YaHei"}}}`
   （底部白字 + 粗黑描边，无底框。）
2. **铺满 38px 纯黑棋盘格 + 左右上角栏目名**：在最底层轨道放置本模板专属自定义背景动效 `c-bg-checker-grid`，覆盖整条视频时长（并根据本期主题改好 `leftCorner` 和 `rightCorner`）：
   `{"preset": "c-bg-checker-grid", "track": "bg", "at": 0, "dur": 60, "props": {"leftCorner": "YOUR SERIES · 3 TIPS", "rightCorner": "你的栏目名", "cellSize": 38, "drift": 6}}`
3. **放口播 + 识别字幕**：导入口播后立刻 `transcribe_media`，用 `get_words` 把每个砸字、贴纸、色块硬切精确卡在重音词上（提前 `0.08~0.15s`）。
4. **完整源码参考**：如需复刻原版 `Flood` 卡片洪水、复古 `TV`、切割垫 `Mat+Paper`、像素墨镜 `Shades`、`TipTag` 缩放停靠，可参考 `docs/口播视频模板-TEMPLATES.md` 附录里的 `kit/checker.tsx` 写成 `custom-effects/*.tsx`。

## 1. 视觉规范（高对比撞色）

| 角色 | 色值 | 用途 |
|---|---|---|
| 背景 | `#000000` + `#111111` 38px 棋盘格 | 全片基底（由 `c-bg-checker-grid` 渲染） |
| 荧光绿 `GREEN` | `#3EE83A` | 核心正向结论、高亮标注框、成功状态 |
| 亮橙 `ORANGE` | `#FF6A00` | TIP 编号（`01 TIP`）、大数字 |
| 警示红 `RED` | `#E8231C` | 痛点、踩坑、打叉禁止 |
| 明黄 `YEL` | `#FFC21A` | 歪斜贴纸底色、重点词（黑字 `#0b0b0b`） |
| 亮蓝 `BLUE` | `#0B2BD8` | 整屏色块反转章节 / 重点信息卡片 |
| 字幕 | 底部居中 48px 粗白字 + 黑硬描边，无底框 | 主体留在 `y < 82%`，顶部左右角留给栏目名 |

## 2. 爆款节奏硬指标

1. **短促有力、每 ≤ 1.5~1.8 秒新刺激**：大字砸入（`t-slam` / `t-pop`）、贴纸弹出、红/绿框标注、整屏色块反转、甩镜 `whip` / 急推 `crash` 交替推进。
2. **每个大字停留到下一句**：不要闪 0.3 秒就消失让观众看不清；让主视觉稳稳停到下一拍硬切或甩出。
3. **高密但有层次的音效**：完成时间轴后运行 `auto_sfx`（`template: "viral-checker"`）：砸字用 `impact`，贴纸用 `pop`（红底用 `stamp`），甩镜用 `whip`，标注框 `marker`，命令行/终端 `typing`，数字跳动 `scroll`+`success`，反转/吐槽可用 `record-scratch` / `error`。

## 3. 内容 → 画面预设对照表

| 口播内容 | 推荐画面与工作台预设 | 参数要点 |
|---|---|---|
| 第 1/2/3 个技巧开场 | 大字砸入 `t-slam`（如 `01 【技巧标题】`）→ 1.5s 后左上角挂 `x-tag` | 编号用 `#FF6A00` 亮橙，标题荧光绿 `#3EE83A` 或明黄 `#FFC21A` |
| 震撼断言 / 金句冲击 | 巨型动态字 `t-slam` / `t-pop`（字号大、行距紧凑） | 重点词用 `【】` 标成 `#3EE83A` 或 `#FFC21A` |
| 痛点 / 吐槽 / 千万别做 | 红色警示胶囊 `x-pill`（`#E8231C`）+ 轻微 `shake` + `error` 音效 | 可搭配 `ann-cross` 打红叉 |
| 实操演示 / 录屏截图 | `img-card`（或视频贴片）+ 荧光绿标注框 `ann-rect`（`#3EE83A`）+ `crash` 急推 | 录屏放大到清晰可读，焦点对准按钮 |
| 输入命令 / 代码演示 | `x-prompt` 打字机框 + `typing` 音效 | 高对比深底荧光绿字 |
| 场景切换 / 节奏提速 | `whip` 甩镜或 `crash` 放大冲入 + 0.15s `flash` 闪白 | 干脆利落，不拖泥带水 |
| 数字对比 / 提效数据 | `counter` 大数字滚动（`#FF6A00` / `#3EE83A`）+ `success` 音效 | 居中或卡片内大号展示 |

## 4. Pro 级组件增强与交付前自查（§11）

- **按需叠加 Pro 组件**：重锤核心词可用 `c-pro-big-word`（RGB 色差砸入）、同质化铺屏可用 `c-pro-clone-wall`、对比开场可用 `c-pro-vs-hook`、快切报列表可用 `c-pro-word-rail`（逐字提前 `0.05~0.1s`）。
- **交付前质检**：
  1. 跑 `review_edit`（`node scripts/wb.mjs review`），确保任意 1.8 秒无空窗、无压字幕、无元素飞出画布；
  2. 抽帧 `render_still` 检查：棋盘格和左右上角栏目名清晰，大字与贴纸配色严格落在 `#3EE83A / #FF6A00 / #E8231C / #FFC21A / #0B2BD8` 内，录屏隐私已打码；
  3. 运行 `auto_sfx`（`template: "viral-checker"`），节奏感拉满但不盖过口播人声。
