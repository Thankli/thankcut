---
id: viral-pro
name: 天空日落 Pro · 11.27 成片级
description: 以 11.27 成片为起点的 Pro 级模板：天空日落玻璃背景 + 6 套 Pro 专属组件（VS 对比开头、3D 同质化卡片墙、RGB 色差大字砸入、逐字同步列表、快切词条轨道、暖橙漏光转场）+ 逐字卡点与 6 维成片质检清单。
category: 口播爆款模板
order: -45
preview: previews/viral-pro.jpg
sfx: {"pill": ["pop", "pop-2", "sparkle"], "title": ["whoosh", "swoosh"], "card": ["card-place", "bubble", "swoosh"], "fullImage": ["whoosh-2", "whoosh"], "agenda": ["whoosh-long", "whoosh-2"], "transition": ["swoosh", "whoosh-long"], "prompt": ["typing", "typing-digital"], "quote": ["notify", "pop-soft"], "counter": ["scroll", "counter"], "chart": ["swish", "swipe-up"], "annotate": ["marker", "tick"], "punch": ["impact", "glitch-2", "hit"], "shake": ["hit"], "lowerThird": ["swoosh", "swish"]}
settings: {"orientation": "landscape", "fps": 30, "background": "#0a1c3c", "subtitleStyle": {"fontSize": 46, "color": "#ffffff", "strokeColor": "#08142e", "bottom": 5, "background": true, "font": "Microsoft YaHei"}}
---

# 风格模板：天空日落 Pro · 11.27 成片级（ProDemo）

> 来源：`docs/口播视频模板-TEMPLATES.md`（§11 Pro 级：以「11.27 成片」为起点，`kit/pro/` + `examples/d1127/`）。
> 在「天空日落 · 玻璃质感」的基础上，把 **逐字卡点、专用段落组件、漏光遮切、色差冲击、平庸对照组钩子、多轮成片质检** 全部内置进工作台动效库，直接按 11.27 成片标准出片。

## 0. 开工必做（按顺序执行）

1. **套用全局设置**：先调用 `apply_patch` 写入：
   `{"settings": {"orientation": "landscape", "fps": 30, "background": "#0a1c3c", "subtitleStyle": {"fontSize": 46, "color": "#ffffff", "strokeColor": "#08142e", "bottom": 5, "background": true, "font": "Microsoft YaHei"}}}`
2. **铺满天空日落竖条纹玻璃背景**：在 `bg` 轨铺满整片时长的 `c-bg-sky-sunset`：
   `{"preset": "c-bg-sky-sunset", "track": "bg", "at": 0, "dur": 60, "props": {"ribbedGlass": 0.7, "glowBreath": 0.35}}`
3. **识别字幕并拉取逐字时间戳**：先 `transcribe_media`，再用 `get_words` 取**逐字起始时间**（不是只看整句！一口气报出的一串词必须逐字卡点）。

## 1. 六大 Pro 级专属组件（全部已注册进工作台动效库）

| 组件 Preset | 适用台词 / 段落 | 关键参数与用法 |
|---|---|---|
| `c-pro-vs-hook` | 开头对比钩子「普通 AI 剪出来就是… vs 我的成片」 | `leftStyle: "tech" \| "ppt"`（平庸熟悉的 AI 模板味，不要乱七八糟），`failSec` 设在否定词时间点触发色差抖动 + 红 `✕`，`rightImage` 放真实成片截图 |
| `c-pro-clone-wall` | 痛点段落「千篇一律 / 到处都是 / 同质化」 | 单卡环形裂变成 3D 无尽卡片墙，`sameSec` 触发同步扫光，`graySec` 压暗变灰后立刻叠 `c-pro-big-word` |
| `c-pro-big-word` | 段落核心重锤词「同质化」「黑箱」「翻车」 | `2.6× → 1×` 砸入 + RGB 色差衰减；配 `impact` + `glitch-2` 音效 |
| `c-pro-word-rail` | 一口气报出的一串动作「剪口播、找素材、加字幕…」 | 上方弹跳当前大胶囊 + 下方进度轨道（已完成打 `✓`）；`items` 每行写 `词条|相对秒` 对准逐字时间 |
| `c-pro-sync-list` | 「不管你用 DeepSeek、Kimi，还是别的…」 | 深蓝玻璃列表，橙色高亮按词跳动 + 说完打绿 `✓`；`items` 每行写 `名称|相对秒`，可配左侧真实操作录屏 |
| `c-pro-light-leak` | **繁忙画面 → 繁忙画面**的硬切遮挡（如卡片墙→工作台） | 放在最顶层动效轨，**切点前 0.35s 开始**，时长 `0.8~0.9s`，全片只用 **2~3 次** |

## 2. Pro 级 6 条硬标准（区别于普通模板片）

1. **逐字卡点提前 0.05~0.1s**：高亮、列表项、词条胶囊的出场时间 = `get_words` 词起始时间 `− 0.05~0.1s`（视觉略早于声音才「跟手」）；镜头推近提前 1 个字。
2. **真实素材优先，对照组要平庸而熟悉**：能用真实录屏/截图绝不用 AI 假界面；示意画面必须标注 `* 示意`；对比开头的「普通 AI」要像观众真刷到过的蓝底模板/PPT 味，不要画成乱七八糟。
3. **每个关键段落配一个专属视觉**：不要整条片子全是普通卡片——开头用 `c-pro-vs-hook`，痛点用 `c-pro-clone-wall` + `c-pro-big-word`，报列表用 `c-pro-word-rail` 或 `c-pro-sync-list`，功能拆解用真实录屏 + 橙框标注 `ann-rect`（`#FF7A3D`）。
4. **繁忙切换必加漏光遮切**：两屏元素都很密时，不要靠长淡入淡出叠成一团——干脆切掉并用 `c-pro-light-leak` 盖住切点。
5. **主体严守安全区**：底部 y ≥ 84% 留给字幕，主体元素全部留在 `y < 82%`；停留在画面上的贴纸如果会遮挡后续重点，必须及时结束退场。
6. **≤ 1.8 秒必有新视觉**：每 1.8 秒至少出现一个新卡片/框/词条/数字跳动，且调用 `auto_sfx`（`template: "viral-pro"`）自动配齐节拍音效。

## 3. 交付前 6 维质检清单（§11.7）

1. **内容真实**：跑 `review_edit` 确认 0 个 ≥ 1.8s 视觉空档；示意画面均已标注 `* 示意`。
2. **逐字卡点**：抽查连续报词段落，每个词的高亮/切卡都在说到那个字时已经到位。
3. **字幕核对**：专有名词与英文（DeepSeek、Kimi、Claude、Codex、Antigravity、WorkBuddy 等）人工核对无错别字。
4. **画面抽帧**：用 `render_still` 抽查所有新段落和场景切换点（尤其是切换处 2~3 帧），确认无白边、无标签被裁切、无两屏叠成一团、主体不压字幕。
5. **隐私打码**：录屏中的头像、用户名、邮箱、本机路径、API Key、无关会话标题全部遮挡或打码。
6. **声音响度**：人声清晰不爆音，背景音乐低音量（`0.06~0.10` 且 `duck: true`）。

> 完整 Pro 源码（`kit/pro/*`、`pro.config.tsx`、`examples/d1127/`、无头录屏 `rec.mjs`、逐字查询 `words.mjs`）均已归档在 `docs/口播视频模板-TEMPLATES.md` §11。
