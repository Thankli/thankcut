---
id: viral-orange
name: 橙色渐变 · 科技口播
description: 深棕→橙→奶白竖向呼吸渐变背景 + 深棕玻璃卡片 + 琥珀关键词高亮 + 3D 录屏标注与大数字跳动，≤1.8 秒节奏呼吸感。适合产品解说、行业观察、对比评测（OrangeDemo 1:1 风格）。
category: 口播爆款模板
order: -30
preview: previews/viral-orange.jpg
sfx: {"pill": ["pop", "pop-2", "sparkle"], "title": ["whoosh", "swoosh"], "card": ["card-place", "bubble", "swoosh"], "fullImage": ["whoosh-2", "whoosh"], "agenda": ["whoosh-long", "whoosh-2"], "transition": ["swoosh", "whoosh-long"], "prompt": ["typing", "typing-digital"], "quote": ["notify", "pop-soft"], "counter": ["scroll", "counter"], "chart": ["swish", "swipe-up"], "annotate": ["marker", "tick"], "punch": ["hit", "stamp"], "shake": ["hit"], "lowerThird": ["swoosh", "swish"]}
settings: {"orientation": "landscape", "fps": 30, "background": "#120a06", "subtitleStyle": {"fontSize": 46, "color": "#ffffff", "strokeColor": "#180903", "bottom": 5, "background": true, "font": "Microsoft YaHei"}}
---

# 风格模板：橙色渐变 · 科技口播（OrangeDemo）

> 来源：`docs/口播视频模板-TEMPLATES.md`（模板 A：橙色渐变 `OrangeDemo`）。高级、沉稳、「缓缓道来」的科技解说风格，适合产品解说、行业观察、对比评测。

## 0. 开工必做（按顺序执行）

1. **套用全局设置**：先调用 `apply_patch` 写入：
   `{"settings": {"orientation": "landscape", "fps": 30, "background": "#120a06", "subtitleStyle": {"fontSize": 46, "color": "#ffffff", "strokeColor": "#180903", "bottom": 5, "background": true, "font": "Microsoft YaHei"}}}`
2. **铺满橙色呼吸渐变背景**：在最底层轨道放上本模板专属自定义背景动效 `c-bg-orange-gradient`，覆盖整条视频时长（`at: 0, dur: 总时长`）：
   `{"preset": "c-bg-orange-gradient", "track": "bg", "at": 0, "dur": 60, "props": {"glowIntensity": 0.55, "glowSpeed": 0.7, "vignette": 0.35}}`
3. **放口播 + 识别字幕**：先把配音/口播放到时间轴（`audioClip` 或 `clip`），调用 `transcribe_media` 生成字幕与逐字时间戳，用 `get_words` 精确对齐每个元素出场时刻（比关键词提前 `0.1~0.2s`）。
4. **完整源码参考**：如需制作原版专属高级组件（多屏墙 `Wall`、透明办公室 `GlassOffice`、敲门 `Doors`、3D 手机审批 `Phone`），可参考 `docs/口播视频模板-TEMPLATES.md` 附录里的 `kit/orange.tsx` 写成 `custom-effects/*.tsx` 组件。

## 1. 视觉规范（严禁偏色）

| 角色 | 色值 / 样式 | 用途 |
|---|---|---|
| 深底色 `NAVY` | `#120a06` | 页面最深底色与暗角 |
| 主橙 `OR` | `#ff6a1a` | 高亮框、序号底色、渐变带 |
| 琥珀 `OR2` | `#FFB23F` | `【】` 关键词高亮、图标、重要数字 |
| 浅琥珀 `SKY` | `#FFD08A` | 小标题与辅助指标 |
| 奶白 `CREAM` | `#FFE9D8` | 次级文字、数据卡文字 |
| 正向 / 警示 | `#3ddc84` / `#ff5a4d` | 完成勾选、收益 / 警示章、禁止符 |
| 玻璃卡片 | 深棕半透明底 + 细琥珀描边（`rgba(255,190,120,.26)`） | 所有信息卡片、数字卡、截图外框 |
| 字幕区 | 底部 `y ≥ 84%` 为字幕安全区（深棕圆角底条 + 46px 粗体白字 + `【】` 琥珀高亮） | **所有主体元素必须放在 `y < 82%`**，绝不压字幕 |

## 2. 爆款节奏硬指标（1:1 复刻核心）

1. **≤ 1.8 秒必须有新画面**：任意 1.8 秒窗口内至少出现一个新元素（新卡片、橙色标注框、大数字跳动、胶囊标签、新录屏/镜头推近到新位置）。纯慢推镜头不算新画面。
2. **缓缓道来、快进慢停**：整体气质沉稳高级，优先用柔和上浮 / 虚焦浮现 / 缓慢推拉（`kenBurns: 0.06`），转场用柔和推进或淡入淡出，避免廉价频闪和综艺抖动。
3. **真实录屏/产品截图优先**：讲工具或界面时优先使用真实录屏/高清截图（带倾斜/圆角阴影 + 橙色标注框 `ann-rect` / `ann-circle`），不要用 AI 假图冒充软件界面。
4. **声音呼吸感**：完成时间轴后运行 `auto_sfx`（`template: "viral-orange"`），场景切换配 `swoosh`，卡片落位 `card-place`，标注框 `marker`，大数字 `scroll`，警示章 `stamp`，通知 `notify`，点击 `mouse-click`。

## 3. 内容 → 画面预设对照表

| 口播内容 | 推荐画面与工作台预设 | 参数要点 |
|---|---|---|
| 章节开头 / 编号小标题 | 左上角编号角标 `x-tag` 或章节目录 `x-agenda` | 主色 `#ff6a1a` / 序号橙底白字，左上 `x: 6, y: 7` |
| 核心观点 / 居中大字 | `t-blur` 或 `t-pop`（词间用空格，`【】` 标琥珀重点词） | 强调色 `#FFB23F`，放在 `y: 44~50` |
| 真实录屏 / 网页截图展示 | `img-card`（或视频贴片）+ `ann-rect` / `ann-circle` + `zoom-slow` | 标注框颜色 `#ff6a1a`，主图占 `w: 58~72` |
| 价格 / 效率 / 百分比数字 | `counter` / `bar` / `compare` | 放右侧栏（`x: 78, y: 38`）或居中大数字，强调色 `#FFB23F` 或 `#3ddc84` |
| 对比 / 警示 / 避坑结论 | `x-pill`（红色警示 `#ff5a4d` 或琥珀强调 `#ff6a1a`）+ `x-focus` | 仅在下方已有画面时叠加 `x-focus`，时长 `1.8~2.6s` |
| 连续要点 / 多步流程 | `img-card` / 卡片列依次上浮，每 `0.4~1.2s` 出一个 | 右侧留 `22%` 宽度放数据流或小标签 |
| 拍照定格 / 重要切换 | `flash` 闪白（`camera-flash`）或轻微 `zoom-punch` | 克制使用，每章最多 1~2 次 |

## 4. 版面坐标速查（1920×1080 横屏，%）

- **左上编号标题**：`x: 6~10, y: 7~9`
- **主视觉录屏/大图卡**：`x: 38~46, y: 46, w: 58~68`（留右侧给指标卡/标签）
- **右侧数据卡 / 数字流**：`x: 80, y: 34~62, w: 22~26`
- **居中大字 / 金句**：`x: 50, y: 44~50`
- **底部禁区**：`y ≥ 82%` 全程留给字幕，不放任何主体元素

## 5. Pro 级组件增强与交付前自查（§11）

- **按需叠加 Pro 组件**：对比开头可用 `c-pro-vs-hook`、同质化痛点可用 `c-pro-clone-wall` + `c-pro-big-word`、连续报词可用 `c-pro-word-rail` / `c-pro-sync-list`、繁忙场景切换顶层可加 `c-pro-light-leak`（切点前 `0.35s`，全片 2~3 次）。
- **交付前质检**：
  1. 跑 `review_edit`（`node scripts/wb.mjs review`），确保无「画面空着 / 太久不变 / 压字幕」严重问题；
  2. 抽 4~6 帧调用 `render_still` 核对：橙色渐变背景铺满、切换点无叠影、文字无溢出、未压底部字幕、隐私区域已打码；
  3. 运行 `auto_sfx`（`template: "viral-orange"`），背景音乐音量压在人声下方（约 `0.06~0.12`，开启闪避 `duck: true`）。
