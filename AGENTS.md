# 动效工作台 — AI 助手说明（AGENTS.md）

> 李谢谢动效工作台（作者：thankli）。这份文件由 `node scripts/wb.mjs docs` 根据代码自动生成，适用于 Claude Code、Codex、Gemini CLI、Kimi CLI、Cursor、Cline、opencode 等（可接 DeepSeek / Kimi / GLM 等模型）。请勿手改，改 `src/aiGuide.ts` 后重新生成。

这是一个基于 Remotion 的本地视频动效工作台。视频工程保存在 `workspace/project.json`：素材 + 多轨时间轴（视频 video、音频 audio、镜头 camera、字幕 sub、动效 fx1、fx2、fx3…，不够会自动加轨）。每个动效都是时间轴上一个独立、可编辑的片段。
用户在浏览器里的工作台界面预览、微调和导出；**你的任务是通过编辑指令把用户的想法变成时间轴上的动效**（整条视频不要另写一套 Remotion 工程；动效库里没有的效果做成「自定义动效」组件）。

## 你的工作方式（能读写文件、能执行命令的 AI）

工作台目录就是当前项目目录。**不要直接改 `workspace/project.json`**，用命令行工具 `wb`（会校验、备份，工作台界面会自动刷新）：

| 命令 | 作用 |
|---|---|
| `node scripts/wb.mjs status` | 看当前工程：素材 id、时间轴片段、字幕时间。**每次开始先运行** |
| `node scripts/wb.mjs catalog` | 全部动效类型、参数范围和预设（比本文更全、永远最新） |
| `node scripts/wb.mjs add-media <文件...> [--to video\|audio]` | 导入素材；--to 同时放到时间轴末尾 |
| `node scripts/wb.mjs transcribe <素材id或文件名> [--model small\|medium]` | 识别字幕写入字幕轨，并输出逐字时间戳到 workspace/transcripts/ |
| `node scripts/wb.mjs apply <patch.json> [--dry-run]` | 应用编辑指令（先校验，有错误不会写入） |
| `node scripts/wb.mjs check` | 检查整个工程有没有问题 |
| `node scripts/wb.mjs still <秒> [秒...]` | 渲染某几秒的画面到 workspace/previews/，用来自查效果（你能看图的话一定要看） |
| `node scripts/wb.mjs search <关键词> [--video] [--source pexels\|pixabay\|wikimedia]` | 搜索网上的图片 / 视频素材（附作者和版权许可） |
| `node scripts/wb.mjs import <网址> [--name 名称]` | 把图片 / 视频下载进素材库 |
| `node scripts/wb.mjs auto-sfx [--template 模板id]` | 按画面自动配音效（音效轨 sfx1 / sfx2）。单独加音效用 patch：`{"preset":"sfx-pop","at":3.2}`；背景音乐：`{"type":"audioClip","media":"音乐.mp3","track":"music","at":0}`（自动淡入淡出、说话时闪避） |
| `node scripts/wb.mjs review` | **剪辑师检查**：列出剪辑问题（画面空着 / 太久不变 / 太挤 / 强调太密 / 图片重复或太小…），做完视频必须运行并修改，直到没有「严重」问题 |
| `node scripts/wb.mjs template [模板id]` | 列出风格模板 / 输出某个模板的完整制作说明（模板文件在 templates/ 文件夹） |

**剪辑师规范**：`templates/editor.md` 是每条视频都要遵守的剪辑原则（结构、节奏、画面和口播对齐、信息层级、克制、交付前自查），和风格模板叠加使用；开始做视频前先读它，交付前用 `wb review` 自查。

**风格模板**：templates/ 文件夹里每个 .md 是一种视频风格的完整制作说明（全局设置、结构、口播内容→画面对照表、版面坐标、配图风格、检查清单）。用户说「用 xx 模板 / 做成 xx 风格」时，先读对应模板再严格照做。新增风格就往这个文件夹里加一个同格式的 .md。

如果你的工具已经装了「动效工作台」MCP 插件（工具名 get_project / apply_patch / transcribe_media / search_media …），优先用插件工具，效果和命令行一样。

推荐流程：
1. `status` 看素材和字幕；没有字幕就先 `transcribe` 口播素材。
2. 读字幕（和 workspace/transcripts/ 里的逐字时间），按下面的「动效原则」设计每一句配什么动效。
3. 把方案写成 patch JSON 文件（放在 workspace/patches/ 里），先 `apply --dry-run` 看校验结果，没问题再 `apply`。
4. 用 `still` 抽几帧检查位置、大小、遮挡，再用 update 微调。
5. 告诉用户在工作台里预览；导出（MP4 / 透明 MOV / 拆层工程）由用户在界面里点。

### 动效库里没有想要的效果时 / 用户给了 Remotion 工程
- **优先做成自定义动效**：把 Remotion 组件写进 `custom-effects/名字.tsx`（格式见下方「自定义动效」），然后运行 `node scripts/wb.mjs custom` 检查（会列出错误），通过后就能在 patch 里用 `{"preset": "c-名字", ...}`，再用 `wb still` 截图检查。不需要改 `src/` 里的代码。
- 要做一段**视频片段**（整屏动画，渲染成视频素材）：组件写进 `custom-effects/clips/名字.tsx`，运行 `node scripts/wb.mjs clip 名字 [--at 秒] [--seconds 秒] [--props '{"title":"…"}'] [--transparent]` 渲染并放进素材库（--at 同时放上视频轨）。
- 要翻译整个 Remotion 工程：`node scripts/wb.mjs remotion <工程文件夹>` 读出源代码和素材路径，按下方「把 Remotion 视频翻译成时间轴」做；素材用 `wb add-media <文件>` 导入。
- 只有要改工作台本身（新的通用效果类型）时才改 `src/`：组件放 `src/remotion/`，在 `src/effects/registry.ts` 登记 DEFS / PRESETS，在 `src/remotion/Main.tsx` 注册，`npx tsc --noEmit` 检查，最后 `node scripts/wb.mjs docs`。
不要修改已有效果的参数含义（会破坏用户已有的工程）。

## 编辑指令（patch）格式

用一个 JSON 对象描述要对时间轴做的修改。**时间一律用秒**，系统会换算成帧、自动选轨道、补全默认参数并校验。

```json
{
  "mode": "merge",
  "settings": { "orientation": "landscape" },
  "remove": ["要删除的片段id"],
  "update": [ { "id": "已有片段id", "at": 3.2, "dur": 2, "props": { "text": "改成这句" } } ],
  "items": [
    { "preset": "t-blur", "at": 1.2, "dur": 2.5, "props": { "text": "美联储 又 【加息】 了" } },
    { "type": "bar", "at": 4.0, "dur": 4, "props": { "title": "美国通胀率", "unit": "%", "data": "2021,4.7\n2022,8.0\n2023,4.1" } },
    { "preset": "zoom-punch", "at": 6.1 },
    { "type": "clip", "media": "口播.mp4", "at": 0, "trim": 1.5 },
    { "type": "subtitle", "at": 0.3, "dur": 2.1, "props": { "text": "大家好" } }
  ]
}
```

- `mode`：`"merge"`（默认，在现有基础上增加）或 `"replace-effects"`（先清空所有动效轨和镜头轨，视频/音频/字幕保留）。
- `items[]`：新增片段。`preset`（推荐，动效库里的预设）或 `type` 二选一；`at` 开始秒数（必填）；`dur` 时长秒数（不填用预设默认值，视频片段默认用到素材结尾）；`props` 只写需要改的参数。
- `track` 一般不用写：镜头类自动进 camera 轨；动效自动进第一条空闲的动效轨 fx1、fx2、fx3…（数字大的在上层，都占满时会自动新加一条，最多 fx12）。同一时间重叠的动效不要写到同一条轨道，系统会自动分开。需要指定叠放顺序时才写 `"track": "fx4"` 这样的轨道。
- 视频/音频片段：`"type": "clip"`（视频轨）或 `"audioClip"`（音频轨），`media` 填素材 id 或文件名，`trim` 是跳过素材开头的秒数。
- 图片参数（如 image 的 `mediaId`、四宫格的 `img1`）填素材 id 或文件名。
- `update[]` 修改已有片段（用 id）；`remove[]` 删除片段。
- `settings` 可改：`name`、`orientation`、`background`（画面底色）、`fps`、`subtitleStyle`（`fontSize` / `color` / `strokeColor` / `bottom` / `background` 黑色底条 / `font` 字体名如 "Microsoft YaHei" / `outline` 描边开关 / `shadow` 阴影开关）。
- **预设自带示例内容**（图表的 `title` / `data`、数字跳动的 `label` / `suffix`、信息条的 `title` / `subtitle` 等）。用预设时要把这些内容全部换成你自己的；不需要的设为空字符串 `""`。数字的小数位用 `decimals` 控制（整数设 0）。
- 文字动效（type `text`）的 `text`：**词和词之间用空格隔开**（动效按词出现），用 `【】` 括住重点词显示重点色。不想显示空格就设 `"joinSpaces": false`。

## 做讲解视频的动效原则（小Lin说风格）

1. **跟着口播走**：动效的出现时间要对准说到那个词的时刻（看字幕时间或逐字时间戳），通常提前 0.1~0.2 秒出现。
2. **一句话一个视觉重点**：每 2~4 秒给观众一个新的视觉信息（关键词、数字、图表、插画、镜头变化），但同一时刻屏幕上的主要信息不超过 2 个。
3. **数字就上图**：提到具体数据 → 用 counter（单个数字）、bar / line / pie / compare / gauge（多个数据）；提到时间线 → timelineTravel。
4. **重点词强调**：核心观点用 text 动效（t-blur 默认、t-marker 划重点、t-slam 冲击、t-slot 列举、t-paper 章节标题），或在画面上用 annotate 手绘圈/箭头。
5. **镜头制造节奏**：口播画面每隔几句用一次 zoom（推近/重点放大）、crash（急推）或 jumpcut；切换话题时用 pip / split 把人缩小、把内容放大。
6. **章节切换**：transition 转场 + t-paper 或 t-demote 章节标题。
7. **不要堆满**：同一时间最多 1 个镜头效果；同一时刻画面上叠的动效不要超过 3~4 个；文字不要盖住人脸（y 放在 20~35 或 65~80）。
8. **竖屏**：字号适当放大，图表宽度 w 用 80~90。

## 科技讲解「白底卡片」风格（用户说要这种风格时）
- 设置：工程背景色白色 `settings.background: "#ffffff"`，字幕开黑色底条（由用户在设置里开）。
- 结构：开场钩子（3~5 秒展示最吸引人的成果画面）→ 主题标题 → 每个章节先放 **章节目录卡**（agenda，current 递增）→ 章节期间左上角挂 **章节角标**（chapterTag，覆盖整个章节时长）→ 结尾总结（几张图片卡并排，每张带 caption）。
- 每 2~3 秒换一次视觉：图片卡片（img-card，带 caption 标签，如「原图」「第 3 轮」）、并排对比、**AI 对话框打字**（promptBox，演示「一句话就行」这类操作）、**评论卡**（quoteCards，引用网友吐槽）、数字 / 价格卡。
- 核心观点用 **黑胶囊关键词**（x-pill，text 里用【】标紫色重点），同时放一个 **聚焦模糊**（x-focus，时间和关键词相同），让背景虚化突出关键词。这两个都不要写 track，系统会自动把聚焦模糊放在同时段内容的上面、关键词放在聚焦模糊的上面；章节角标永远在最上层不会被模糊。
- 提到数据来源时，左下角放 **来源小字**（x-source）。有 logo 素材时用 img-logo 挂满全程。

## 自定义动效（Remotion 组件，动效库里没有的效果）
工作台的 `custom-effects/` 文件夹里每个 `.tsx` 文件就是一个动效：自动出现在动效库「我的动效」，预设 id = `c-文件名`，参数自动出现在右侧属性面板，用户能直接改、拖动位置、缩放，导出（MP4 / 透明 MOV / 剪映 / PR 工程）和自带动效完全一样。

文件格式（文件名只用英文字母、数字、-，如 `news-card.tsx`）：
```tsx
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '新闻快讯卡',          // 动效库里显示的名字
  icon: '📰',
  seconds: 5,                 // 默认时长
  fields: [                   // 用户可调的参数 → 属性面板
    { key: 'title', label: '标题', type: 'textarea', default: '英伟达发布新芯片' },
    { key: 'image', label: '配图', type: 'image' },          // 组件收到图片网址或 null
    { key: 'accent', label: '主色', type: 'color', default: '#e8382f' },
    { key: 'size', label: '字号', type: 'number', min: 20, max: 160, default: 64 },
    { key: 'dark', label: '深色', type: 'bool', default: false },
    { key: 'mode', label: '样式', type: 'select', options: ['卡片', '横条'], default: '卡片' },
  ],
};

export default function NewsCard({ title, image, accent, size, dark, mode, durationInFrames }) {
  const frame = useCurrentFrame();              // 片段内的帧，从 0 开始
  const { fps, width } = useVideoConfig();
  const k = width / 1920;                       // 尺寸全部乘 k，竖屏也不会错
  const enter = spring({ frame, fps });
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: enter * exit }}>…</AbsoluteFill>;
}
```
规则：
- 只能 import `react`、`remotion`（以及 custom-effects 里 `_` 开头的辅助文件）；不要用 CSS 文件、vw/vh、window 尺寸。
- 按整个画布画、背景透明（全屏背景类效果除外），内容默认放在画面中间；**不要**定义 `x`、`y`、`scale`、`opacity` 参数，工作台会自动提供位置（50 = 居中）、整体缩放和不透明度。
- 所有文字、数字、颜色、图片、速度都做成 fields 参数并给好默认值，这样用户不用改代码就能调。
- 动画只能由 `useCurrentFrame()` 推导（不要用 setTimeout / CSS 动画），入场和出场都要有。
- 代码有错误时工作台不会加载它（会在动效库里显示错误原因），改好后自动刷新。

## 用 Remotion 生成视频片段（整段画面，不是叠加动效）
用户要「一段动画 / 一个场景 / 片头片尾 / 用 Remotion 做个视频放进来」时：写一个**整屏**的 Remotion 组件，工作台把它渲染成真正的视频文件（MP4；透明背景时为 WebM），放进素材库，再放到视频轨上，和导入的视频素材一样剪辑、加镜头效果。
- 写法和自定义动效完全一样（`export const meta` + `export default` 组件），区别：要画满整个画面（自己画背景），组件放在 `custom-effects/clips/`，类型 id 是 `v-名字`。
- 画面里所有可能要改的文字、数字、颜色、图片都做成 fields 参数：用户在时间轴上选中这个片段，右侧就能改参数、点「重新渲染」，不用再找 AI。
- 同一个名字再生成一次 = 重新渲染并替换原片段（素材 id 不变，时间轴上的引用和时长自动更新）。
- 渲染需要时间（大约每秒画面 3~8 秒），一段片段一般 3~15 秒。
- 和「自定义动效」怎么选：要叠在其他画面上、跟着口播随时调位置 → 自定义动效；独立的整段画面、要当视频素材用 → 视频片段。

## 把 Remotion 视频「翻译」成时间轴
用户给你一个 Remotion 工程（或组件文件），想在工作台里拆开调整时：
1. 读源代码，找出每个场景（`<Sequence from durationInFrames>` / `<Series.Sequence>`），把帧换算成秒（除以工程的 fps）。
2. 逐个元素对照动效库：标题文字 → text 预设；数字 → counter；图表 → bar / line / pie；图片 → image（素材用导入）；淡入淡出 / 推拉 → 转场或镜头预设。能用预设表达的一律用预设（用户最好调）。
3. 库里没有、又必须还原的效果：把那段组件搬成一个自定义动效（按上面的格式，把写死的文字 / 数字 / 颜色改成 fields 参数），再放到时间轴上。
4. 素材（public 文件夹里的图片、视频、音频）导入素材库后再引用。
5. 做完列一张对照表告诉用户：原来的哪个场景 → 时间轴上的哪些片段，哪些用了预设、哪些做成了自定义动效、哪里和原版不完全一样。

## 项目结构
- `src/effects/registry.ts`：所有效果类型、参数字段、预设（动效库）
- `src/remotion/`：每种效果的渲染组件；`Main.tsx` 是总合成
- `src/patch.ts`：编辑指令的解析和校验
- `src/components/`：工作台界面
- `server/`：本地服务（素材、字幕识别、渲染导出）；`scripts/wb.mjs`：给 AI 用的命令行
- `custom-effects/`：自定义动效（每个 .tsx 一个 Remotion 组件，自动进动效库）
- `workspace/`：用户数据（工程、素材、导出），不要删除其中的文件

## 常用预设速查（完整列表和参数用 `node scripts/wb.mjs catalog`）
## 预设（preset，推荐优先用；会自动填好所有默认参数，只需用 props 覆盖要改的）

| preset | 名称 | type | 默认秒数 |
|---|---|---|---|
| zoom-in | 推近 | zoom | 3 |
| zoom-out | 拉远 | zoom | 3 |
| zoom-slow | 缓慢推进 | zoom | 6 |
| zoom-punch | 重点放大 | zoom | 2 |
| pan | 平移 | pan | 5 |
| shake | 抖动 | shake | 0.6 |
| pip | 画中画 | pip | 6 |
| pip-circle | 圆形小窗 | pip | 6 |
| split | 分屏 | split | 6 |
| tr-wipe | 色块转场 | transition | 0.7 |
| tr-flash | 白闪 | transition | 0.4 |
| tr-circle | 圆形转场 | transition | 0.8 |
| tr-blur | 模糊转场 | transition | 0.6 |
| tr-stripes | 条纹转场 | transition | 0.8 |
| lower | 信息条 | lowerThird | 4 |
| ann-circle | 手绘圈 | annotate | 2.5 |
| ann-under | 手绘下划线 | annotate | 2.5 |
| ann-arrow | 手绘箭头 | annotate | 2.5 |
| ann-box | 手绘方框 | annotate | 2.5 |
| ann-check | 对勾 / 叉 | annotate | 2 |
| backdrop | 方格纸背景 | backdrop | 6 |
| img-pop | 插画弹出 | image | 4 |
| img-up | 从下滑入 | image | 4 |
| img-left | 从左滑入 | image | 4 |
| img-drop | 掉落弹跳 | image | 4 |
| img-wipe | 擦除显现 | image | 4 |
| img-full | 全屏插画 | image | 5 |
| img-photo | 照片卡片 | image | 4 |
| bar | 柱状图 | bar | 5 |
| hbar | 排名条形图 | bar | 5 |
| line | 折线图 | line | 5 |
| pie | 饼图 | pie | 5 |
| compare | 对比柱 | compare | 4 |
| candles | K线图 | candles | 5 |
| counter | 数字跳动 | counter | 3 |
| t-blur | 逐词虚焦浮现 | text | 4 |
| t-marker | 马克笔划重点 | text | 3 |
| t-type | 打字机 | text | 3 |
| t-slot | 词槽轮换 | text | 5 |
| t-outline | 空心字填色 | text | 3 |
| t-lead | 首词放大集结 | text | 3 |
| t-fly | 关键词飞入 | text | 3 |
| t-scramble | 乱码解码 | text | 3 |
| t-gradient | 渐变扫光 | text | 3 |
| t-split | 逐字裂升 | text | 3 |
| t-drop | 字符坠落弹跳 | text | 3 |
| t-beat | 节拍脉冲 | text | 3 |
| t-converge | 双词对撞合拢 | text | 3 |
| t-demote | 大标题降为角标 | text | 4 |
| t-paper | 纸面标题卡 | text | 3 |
| t-slam | 重击砸入 | text | 3 |
| t-riso | 套印错位冲击 | text | 3 |
| t-space | 字距收拢显影 | text | 3 |
| t-brace | 花括号展开 | text | 3 |
| tr-blinds | 百叶窗 | transition | 0.9 |
| tr-barn | 对开门 | transition | 0.9 |
| tr-push | 底边上推 | transition | 0.8 |
| tr-iris | 光圈切 | transition | 0.8 |
| tr-ink | 墨渗 | transition | 1.2 |
| tr-glitch | 故障撕裂 | transition | 0.6 |
| tr-mosaic | 瓦片翻转 | transition | 1 |
| tr-line | 线条接力 | transition | 0.9 |
| tr-zoomburst | 推进流白 | transition | 0.6 |
| cam-crash | 急推特写 | crash | 2 |
| cam-whip | 甩镜 | whip | 0.5 |
| cam-tilt | 3D 侧立 | tilt3d | 5 |
| cam-orbit | 环绕 | orbit | 5 |
| cam-jump | 跳切推近 | jumpcut | 1.5 |
| cam-freeze | 定格标注 | freeze | 2.5 |
| cam-pullback | 拉远孤立 | zoom | 4 |
| fx-spot | 聚光收拢 | spotlight | 3 |
| fx-spot-sweep | 聚光扫过 | spotlight | 3 |
| fx-sheen | 扫光 | sheen | 1.5 |
| fx-reticle | 准星锁定 | reticle | 2.5 |
| fx-scan | 扫描线 | scanline | 2.5 |
| fx-ripple | 波纹扩散 | ripple | 4 |
| fx-frame | 品牌画框 | frameSnap | 4 |
| fx-aurora | 极光背景 | ambient | 6 |
| fx-orbs | 暗场光斑 | ambient | 6 |
| fx-flash3 | 三连白闪 | transition | 0.6 |
| fx-quad | 四宫格 | quadSplit | 3 |
| fx-parallax | 分层视差 | parallax | 6 |
| d-gauge | 仪表盘 | gauge | 4 |
| d-ba | 前后对比拉杆 | beforeAfter | 4 |
| d-timeline | 时间轴横移 | timelineTravel | 8 |
| x-pill | 黑胶囊关键词 | text | 2.5 |
| x-focus | 聚焦模糊 | focus | 2.5 |
| x-tag | 章节角标 | chapterTag | 20 |
| x-agenda | 章节目录卡 | agenda | 2.5 |
| x-prompt | AI 对话框打字 | promptBox | 4 |
| x-quote | 评论卡 | quoteCards | 5 |
| x-source | 来源小字 | text | 4 |
| img-card | 图片卡片+标签 | image | 4 |
| img-logo | 角落 Logo 水印 | image | 60 |
| d-live | 实时走势线 | liveLine | 5 |
| sfx-pop | 弹出 | sfx | 0.11 |
| sfx-pop-soft | 轻弹 | sfx | 0.1 |
| sfx-bubble | 气泡 | sfx | 0.24 |
| sfx-pop-2 | 弹入 | sfx | 0.21 |
| sfx-ding | 叮 | sfx | 0.69 |
| sfx-hit | 重击 | sfx | 0.55 |
| sfx-impact | 冲击 | sfx | 2.5 |
| sfx-boom | 低频爆 | sfx | 1.99 |
| sfx-whoosh | 呼啸 | sfx | 0.42 |
| sfx-whoosh-2 | 呼啸 2 | sfx | 0.59 |
| sfx-swoosh | 快扫 | sfx | 0.28 |
| sfx-whoosh-long | 长转场 | sfx | 2.14 |
| sfx-chop | 快切 | sfx | 0.48 |
| sfx-riser | 上升蓄力 | sfx | 2.01 |
| sfx-riser-short | 短蓄力 | sfx | 2.46 |
| sfx-swipe-up | 上滑 | sfx | 0.38 |
| sfx-swipe-down | 下滑 | sfx | 0.38 |
| sfx-glitch | 故障 | sfx | 0.6 |
| sfx-glitch-2 | 电子噪声 | sfx | 0.8 |
| sfx-rewind | 倒带 | sfx | 1.5 |
| sfx-click | 点击 | sfx | 0.09 |
| sfx-tick | 滴答 | sfx | 0.07 |
| sfx-typing | 打字 | sfx | 3.8 |
| sfx-typing-digital | 电子打字 | sfx | 1 |
| sfx-notify | 通知 | sfx | 0.29 |
| sfx-question | 疑问 | sfx | 0.49 |
| sfx-error | 错误 | sfx | 0.5 |
| sfx-switch | 开关 | sfx | 0.61 |
| sfx-scroll | 滚动 | sfx | 1 |
| sfx-counter | 数字滚动 | sfx | 1.06 |
| sfx-chime | 提示音 | sfx | 2 |
| sfx-success | 完成 | sfx | 0.54 |
| sfx-sparkle | 清脆 | sfx | 0.28 |
| sfx-bong | 低音提示 | sfx | 0.12 |
| sfx-correct | 答对 | sfx | 0.41 |
| sfx-tada | 当当当 | sfx | 1.7 |
| sfx-cash-register | 收银机 | sfx | 2.67 |
| sfx-coin-drop | 硬币掉落 | sfx | 1.8 |
| sfx-coins-handle | 一把硬币 | sfx | 0.8 |
| sfx-chips-stack | 筹码 | sfx | 0.21 |
| sfx-jingle-pizzi | 俏皮小调 | sfx | 0.49 |
| sfx-jingle-steel | 钢鼓小调 | sfx | 0.92 |
| sfx-jingle-hit | 管弦重音 | sfx | 0.27 |
| sfx-record-scratch | 唱片急停 | sfx | 0.45 |
| sfx-boing | 弹簧 | sfx | 1.13 |
| sfx-slide-up | 滑哨上升 | sfx | 1.19 |
| sfx-slide-down | 滑哨下降 | sfx | 1.17 |
| sfx-rimshot | 冷笑话鼓点 | sfx | 1.07 |
| sfx-sad-trombone | 失败长号 | sfx | 3.2 |
| sfx-crowd-wow | 观众「哇」 | sfx | 2.6 |
| sfx-crowd-ooh | 观众「哦~」 | sfx | 2.92 |
| sfx-crowd-laugh | 观众笑 | sfx | 2.8 |
| sfx-applause | 掌声 | sfx | 3 |
| sfx-gasp | 倒吸一口气 | sfx | 1.6 |
| sfx-crickets | 冷场蟋蟀 | sfx | 2.83 |
| sfx-buzzer | 答错蜂鸣 | sfx | 0.49 |
| sfx-censor-beep | 消音哔 | sfx | 0.5 |
| sfx-clown-horn | 喇叭 | sfx | 1.01 |
| sfx-cartoon-slip | 滑倒 | sfx | 1 |
| sfx-magic | 魔法闪光 | sfx | 1.27 |
| sfx-cartoon-pop | 卡通啵 | sfx | 0.35 |
| sfx-soft-pop | 软泡泡 | sfx | 0.26 |
| sfx-shutter | 拍照快门 | sfx | 0.34 |
| sfx-camera-flash | 闪光灯 | sfx | 1.14 |
| sfx-page-turn | 翻页 | sfx | 0.65 |
| sfx-book-flip | 翻书 | sfx | 0.7 |
| sfx-paper-crumple | 揉纸 | sfx | 0.55 |
| sfx-stamp | 盖章 | sfx | 0.52 |
| sfx-pen-scribble | 写字 | sfx | 1.35 |
| sfx-marker | 马克笔画圈 | sfx | 0.81 |
| sfx-mouse-click | 鼠标点击 | sfx | 0.1 |
| sfx-key-enter | 回车键 | sfx | 0.18 |
| sfx-phone-vibrate | 手机震动 | sfx | 1.51 |
| sfx-card-slide | 卡片滑入 | sfx | 0.5 |
| sfx-card-place | 卡片落下 | sfx | 0.61 |
| sfx-dice-throw | 掷骰子 | sfx | 0.6 |
| sfx-glass-break | 玻璃碎 | sfx | 0.8 |
| sfx-zipper | 拉链 | sfx | 0.39 |
| sfx-light-switch | 开灯 | sfx | 0.23 |
| sfx-door-slam | 摔门 | sfx | 1 |
| sfx-printer | 小票打印 | sfx | 0.9 |
| sfx-scanner | 扫码 | sfx | 1.22 |
| sfx-calculator | 计算器 | sfx | 0.5 |
| sfx-typewriter-ding | 打字机铃 | sfx | 0.89 |
| sfx-desk-bell | 前台铃 | sfx | 1.6 |
| sfx-doorbell | 门铃 | sfx | 2.52 |
| sfx-elevator-ding | 电梯到达 | sfx | 0.67 |
| sfx-water-drop | 水滴 | sfx | 0.38 |
| sfx-cork-pop | 开香槟 | sfx | 0.25 |
| sfx-balloon-pop | 气球爆 | sfx | 0.51 |
| sfx-whip | 鞭子 | sfx | 0.49 |
| sfx-fist | 出拳 | sfx | 0.27 |
| sfx-thud | 重物落地 | sfx | 0.74 |
| sfx-wood-knock | 敲木头 | sfx | 0.33 |
| sfx-metal-hit | 金属撞击 | sfx | 0.16 |
| sfx-bell-hit | 钟声 | sfx | 1.48 |
| sfx-clock-tick | 时钟滴答 | sfx | 3.96 |
| sfx-heartbeat | 心跳 | sfx | 1.29 |
| sfx-swish | 挥动 | sfx | 0.85 |
| sfx-cloth-whoosh | 布料甩动 | sfx | 0.52 |
| sfx-drumroll | 鼓点滚奏 | sfx | 1.71 |
| sfx-cymbal | 镲片 | sfx | 1 |
| sfx-reverse-cymbal | 反向镲 | sfx | 2.88 |
| sfx-gong | 锣 | sfx | 2.48 |
| sfx-braam | 电影号角 | sfx | 3.25 |
| sfx-suspense | 悬疑 | sfx | 3 |
| sfx-explosion | 爆炸 | sfx | 2.86 |
| sfx-tv-static | 电视雪花 | sfx | 1.53 |
| sfx-glitch-3 | 数字故障 | sfx | 0.48 |
| sfx-zap | 电流 | sfx | 0.17 |
| sfx-countdown | 倒计时 | sfx | 1.9 |
| sfx-power-up | 能量上升 | sfx | 1.11 |
| sfx-power-down | 能量下降 | sfx | 0.36 |
| sfx-force-field | 科技护盾 | sfx | 0.95 |
| c-bg-checker-grid | 黑白棋盘背景 | c-bg-checker-grid | 15 |
| c-bg-orange-gradient | 橙色渐变背景 | c-bg-orange-gradient | 15 |
| c-bg-sky-sunset | 天空日落玻璃背景 | c-bg-sky-sunset | 15 |
| c-checker-note | 棋盘侧栏要点卡 | c-checker-note | 8 |
| c-checker-sticker | 棋盘贴纸标签 | c-checker-sticker | 3.5 |
| c-checker-tip | 棋盘章节卡 | c-checker-tip | 2.6 |
| c-host-pip | 人像平滑缩放停靠 | c-host-pip | 190.6 |
| c-jianying-swarm | 剪映多光标飞轨 | c-jianying-swarm | 4.5 |
| c-mouse-click | 鼠标点击 | c-mouse-click | 1.8 |
| c-news-card | 新闻快讯卡 | c-news-card | 5 |
| c-ui-box | 界面高亮框 | c-ui-box | 2 |