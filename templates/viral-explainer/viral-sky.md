---
id: viral-sky
name: 天空日落 · 玻璃质感
description: 深蓝压角→天蓝中心光→奶白光晕→橙红地平线 + 竖条纹玻璃质感（6 层纯 CSS）+ 深蓝玻璃卡片与橙色渐变胶囊，明亮通透的科技技巧与实测讲解风（SkyDemo / 背景2 1:1 风格）。
category: 口播爆款模板
order: -20
preview: previews/viral-sky.jpg
sfx: {"pill": ["pop", "pop-2", "sparkle"], "title": ["whoosh", "swoosh"], "card": ["card-place", "bubble", "swoosh"], "fullImage": ["whoosh-2", "whoosh"], "agenda": ["whoosh-long", "whoosh-2"], "transition": ["swoosh", "whoosh-long"], "prompt": ["typing", "typing-digital"], "quote": ["notify", "pop-soft"], "counter": ["scroll", "counter"], "chart": ["swish", "swipe-up"], "annotate": ["marker", "tick"], "punch": ["hit", "stamp"], "shake": ["hit"], "lowerThird": ["swoosh", "swish"]}
settings: {"orientation": "landscape", "fps": 30, "background": "#0a1c3c", "subtitleStyle": {"fontSize": 46, "color": "#ffffff", "strokeColor": "#08142e", "bottom": 5, "background": true, "font": "Microsoft YaHei"}}
---

# 风格模板：天空日落 · 玻璃质感（SkyDemo / 背景2）

> 来源：`docs/口播视频模板-TEMPLATES.md`（模板 C：天空日落 `SkyDemo`）。与模板 A 共用同一套高级动效语法与 ≤1.8 秒爆款节奏，但气质更明亮、通透、清爽，最适合工具技巧、产品功能拆解、实测对比。

## 0. 开工必做（按顺序执行）

1. **套用全局设置**：先调用 `apply_patch` 写入：
   `{"settings": {"orientation": "landscape", "fps": 30, "background": "#0a1c3c", "subtitleStyle": {"fontSize": 46, "color": "#ffffff", "strokeColor": "#08142e", "bottom": 5, "background": true, "font": "Microsoft YaHei"}}}`
2. **铺满 6 层天空日落竖条纹玻璃背景**：在最底层轨道放置本模板专属自定义背景动效 `c-bg-sky-sunset`，覆盖整条视频时长（也可替换成用户自带的 1920×1080 背景图）：
   `{"preset": "c-bg-sky-sunset", "track": "bg", "at": 0, "dur": 60, "props": {"ribbedGlass": 0.7, "glowBreath": 0.35}}`
3. **放口播 + 识别字幕**：导入口播后执行 `transcribe_media`，用 `get_words` 精确卡点（提前 `0.1~0.2s`）。
4. **完整源码参考**：原版 6 层背景及深蓝玻璃组件源码已归档在 `docs/口播视频模板-TEMPLATES.md`（`kit/sky.tsx` / `SkyVideo.tsx`）。

## 1. 视觉规范（蓝橙冷暖撞色）

| 角色 | 色值 / 样式 | 用途 |
|---|---|---|
| 深海军蓝 `NAVY` | `#0A1C3C` | 基底与深色玻璃卡片底 |
| 主橙 `OR` | `#FF7A3D` | 录屏高亮框、橙色渐变胶囊底 |
| 浅橙 `OR2` | `#FF9A62` | `【】` 关键词高亮、图标 |
| 天蓝 `SKY` | `#86D8FF` | 数字卡左侧竖条、数据指标点缀 |
| 奶白 `CREAM` | `#FFE9D8` | 次级文字与说明 |
| 深蓝玻璃卡片 | 深蓝半透明底（`rgba(12,28,60,.86)`）+ 浅蓝细描边（`rgba(190,225,255,.22)`） | 卡片、数字板、录屏外框 |
| 字幕区 | 底部深蓝半透明底条 + 46px 白字 + 浅橙 `【】` 重点词 | 主体元素保持在 `y < 82%` |

## 2. 推荐结构（经典「3 个隐藏用法 / 实测拆解」模板）

1. **开头钩子（0~8s）**：先甩出最反直觉的数据变化（如 `91% → 50%` 大数字 `counter` + 橙/红章 `x-pill`），前 3 秒必须有 2 次以上视觉变化。
2. **三招拆解（每招一段）**：
   - 左上角橙色编号标题 `x-tag`（`01 / 02 / 03`）
   - 居中偏左放真实录屏/截图卡片 `img-card` + 慢推 `zoom-slow` + 橙色标注框 `ann-rect`（`#FF7A3D`）
   - 右侧挂深蓝玻璃数字卡 `counter` 或要点列表（带 `#86D8FF` 天蓝点缀）
3. **对比 / 并行高潮**：多图并排对比或前后拉杆 `d-ba` 展示实测前后差异。
4. **总结与互动收尾**：并排 3 张结论卡回顾要点 + 底部橙色渐变胶囊抛出评论区问题。

## 3. 节奏与音效规范

- **≤ 1.8 秒硬节奏**：任意 1.8 秒必须有新卡片、新橙框、数字更新或推近焦点切换。
- **清爽通透的动效**：柔和上浮、轻快弹出、`kenBurns: 0.06` 缓慢呼吸，避免沉重黑客故障感。
- **自动配音效**：调用 `auto_sfx`（`template: "viral-sky"`），主用 `swoosh`、`card-place`、`marker`、`scroll`、`pop`、`sparkle`、`success`，音乐轻快低音量（`0.06~0.12`，开启 `duck: true`）。

## 4. Pro 级组件增强与交付前自查（§11）

- **按需叠加 Pro 组件**：开头对比可用 `c-pro-vs-hook`、同质化痛点可用 `c-pro-clone-wall` + `c-pro-big-word`、一口气报列表可用 `c-pro-word-rail` / `c-pro-sync-list`、繁忙切换处可在顶层加 `c-pro-light-leak`（切点前 `0.35s`，全片 2~3 次）。
- **逐字卡点**：连续报词时用 `get_words` 取逐字时间并提前 `0.05~0.1s` 出场；推近镜头提前 1 个字。
- **交付前质检**：
  1. 跑 `review_edit` 检查空窗、拥挤、字幕遮挡；
  2. 抽帧 `render_still` 检查新段落与场景切换点（无叠影、无裁切、主体不压字幕）；
  3. 确认真实录屏中的私人信息（头像/邮箱/路径/Key）已遮挡或打码，示意画面标 `* 示意`。
