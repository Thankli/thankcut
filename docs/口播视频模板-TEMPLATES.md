# 口播解说视频模板 ×3 + Pro 级组件（橙色渐变 / 黑白棋盘动态拼贴 / 天空日落）

> **Remotion（React）写的三套横屏口播视频模板。** 把你的配音、字幕、录屏放进去，改一个配置文件，就能 1:1 渲染出同样风格的视频：画面节奏、3D 镜头、转场、字幕、音效都一样。
> 适合 YouTube / X / TikTok 横屏（1920×1080，30fps）。本文档包含**全部源码**（附录），复制下来就能用。
>
> **Pro 级（§11）**：以一条真实成片（11.27「剪辑工作台 2.0」）为起点的组件和方法。包括运动模糊、漏光转场、卡片墙、逐字快切卡片、实景软件加多光标、对比开头、跟着音频录屏的工具和质检清单。示例 `ProDemo`，完整范例在 `examples/d1127/`。

| | 模板 A：橙色渐变 `OrangeDemo` | 模板 B：黑白棋盘动态拼贴 `CheckerDemo` | 模板 C：天空日落（背景2）`SkyDemo` |
|---|---|---|---|
| 气质 | 高级、沉稳、「缓缓道来」的科技解说 | 快节奏、梗图感、大字冲击的「X 个技巧」 | 明亮通透、清爽的科技解说 / 技巧讲解 |
| 背景 | 深棕 → 橙 → 奶白的竖向渐变 + 呼吸光 | 纯黑棋盘格（38px）+ 左右上角栏目名 | 深蓝四角 → 天蓝中心 → 奶白 → 橙红底，竖条纹玻璃质感（纯 CSS，可换成你的图） |
| 主角 | 3D 倾斜的真实录屏、玻璃卡片、多屏墙、手机 | 巨型动态字（Impact/衬线/中文）、贴纸、气泡、3D 卡片 | 同 A：真实录屏 + 橙色标注框、深蓝玻璃卡片、多屏墙、手机 |
| 转场 | 3D 推近 + 虚化淡出（1 s） | 硬切 / 甩镜（运动模糊）/ 放大冲入 | 同 A |
| 适合 | 产品解说、行业观察、对比评测 | 教程合集、技巧清单、热点速评 | 工具技巧、产品功能讲解、实测对比 |

---

## 0. 快速开始（5 分钟跑起来）

```bash
# 需要：Node.js 18+、Chrome（Remotion 会自动下载 headless 版）、ffmpeg（流水线脚本用）
git clone <你的仓库地址> viral-explainer-templates
cd viral-explainer-templates
npm install
npm run studio                 # 浏览器打开 Remotion Studio，左侧选 OrangeDemo / CheckerDemo / SkyDemo 实时预览
npm run render:orange          # 渲染 out/orange-demo.mp4
npm run render:checker         # 渲染 out/checker-demo.mp4
npm run render:sky             # 渲染 out/sky-demo.mp4
npm run render:pro             # 渲染 out/pro-demo.mp4（Pro 组件示例，32 秒）
node scripts/stills.mjs OrangeDemo out/stills 1.5 9.5 21    # 只导出几帧检查画面
node scripts/render.mjs OrangeDemo out/preview.mp4 --preview # 1/4 分辨率快速预览（无声）
```

> 如果系统盘空间不足，渲染前设置临时目录到其它盘：Windows `set TEMP=D:\rtmp & set TMP=D:\rtmp`；macOS/Linux `export TMPDIR=/path/with/space`。

**仓库里的 `public/demo/` 是中性占位素材**（自动生成的假界面、假录屏），只为了让 demo 能跑。做你自己的视频时全部换掉。

---

## 1. 目录结构

```
viral-explainer-templates/
├─ package.json / tsconfig.json
├─ public/                         ← 所有静态素材（staticFile 路径相对这里）
│  ├─ sfx/*.wav                    ← 22 个 CC0 音效（CREDITS.md 为来源）
│  ├─ demo/*                       ← 占位截图/录屏（替换成你的）
│  └─ voice.wav / music.mp3        ← 你的配音 / 背景音乐（自己放）
├─ src/
│  ├─ index.ts / Root.tsx          ← 注册三个合成（Composition）
│  ├─ kit/core.tsx                 ← 缓动函数、图标、品牌 Logo、禁止符
│  ├─ kit/orange.tsx               ← 模板 A 全部动效组件
│  ├─ kit/checker.tsx              ← 模板 B 全部动效组件
│  ├─ kit/sky.tsx                  ← 模板 C 全部动效组件（由 orange.tsx 换色生成）
│  ├─ kit/pro/                     ← ★Pro 组件：motion（MB/Leak/Glitch/Mosaic/BigWord）、clonewall、carousel、synclist、vshook、appsim
│  └─ templates/
│     ├─ orange/OrangeVideo.tsx    ← A 的渲染器（配置 → 画面 + 自动音效）
│     ├─ orange/demo.config.ts     ← A 的示例配置 ★你主要改这个
│     ├─ checker/CheckerVideo.tsx  ← B 的渲染器
│     ├─ checker/demo.config.ts    ← B 的示例配置 ★你主要改这个
│     ├─ sky/SkyVideo.tsx          ← C 的渲染器
│     ├─ sky/demo.config.ts        ← C 的示例配置 ★你主要改这个
│     └─ sky/pro.config.tsx        ← Pro 示例配置（ProDemo）★做高质量片子从这里开始
└─ scripts/
   ├─ render.mjs / stills.mjs      ← 渲染视频 / 导出静帧
   ├─ build-md.mjs                 ← 重新生成这份 TEMPLATES.md
   └─ pipeline/                    ← 制作流水线
      ├─ debreath.py               ← 去气口（不改时长）
      ├─ transcribe.py             ← 语音识别 + 逐字时间戳
      ├─ subs.mjs                  ← 双语字幕对齐
      ├─ blur.py                   ← 录屏隐私打码
      ├─ audit.py                  ← 「无新画面」审计（≥1.8 s 报警）
      ├─ record-windows.ps1 / record-mac.sh / mouse-glide.ps1  ← 录屏 + 平滑鼠标
      ├─ rec.mjs / takes-example.mjs ← ★无头录屏（不占鼠标），按配音时间录真实操作
      └─ words.mjs                 ← ★逐字时间查询（画面卡在字上）
├─ examples/d1127/                 ← ★完整范例：11.27 成片全部源码
```

**核心思想：视频 = 配置数据。** 每个视频只有一个 `*.config.ts`：
- `subs`：带时间戳的中英字幕；
- `scenes`：一组场景 `{from, to, els}`，每个元素 `{type, at, ...}` 在 `at` 秒出场；
- 渲染器把元素映射到组件，**自动**加镜头呼吸、转场、字幕和音效。

你不需要写任何动画代码，只要写「几秒出现什么」。

---

## 2. 三套模板共用的「爆款节奏」规则（1:1 复刻的关键）

这些规则比配色更重要。照着做，换什么内容都是同一个味道。

1. **≤1.8 秒必须有新画面。** 每 1.8 s 内至少出现一个新元素（新卡片、新框、新贴纸、数字跳动、新录屏段）。只有镜头慢推**不算**。用 `scripts/pipeline/audit.py` 检查，它会去掉镜头运动后再算像素变化。
2. **字幕即节拍。** 每条字幕开始时，场景整体做一次微小的镜头偏移（`BEATS` 表：位移 ±6–14 px、缩放 1.008–1.04、B 模板还带 ±0.5° 旋转），用 1.1 s / 0.9 s 的 ease-in-out。观众感觉画面一直在「呼吸」。
3. **画面 = 正在说的那句话。** 每个元素的出场时间对准它对应的关键词。用 `S(subs, '关键词')` 取时间，不要手写秒数，重新录音也不会错位。
4. **几乎每个节拍都有音效。** 渲染器按元素类型自动配音效（见 §3.4、§4.4），音量 0.06–0.2（不抢人声），0.2–0.28 s 内的重复音效自动去重。
5. **真实素材优先。** 尽量用真实录屏（3D 倾斜 + 局部推近 + 橙/绿框标注），不要用 AI 生图冒充产品界面。示意图要标「示意」。
6. **缓缓道来。** A 模板入场全部用 `EO = bezier(0.16,1,0.3,1)`（快进慢停），场景切换 1 s 推近虚化；B 模板短促有力，但每个大字都停留到下一句。
7. **双语字幕固定在底部**（中文大、英文小），所有主体元素放在 y < 840 的区域，别压字幕。
8. **隐私**：录屏前关掉邮件、聊天、桌面图标；录完用 `blur.py` 把头像、用户名、邮箱、路径、电脑名、API Key、会话标题全部打码。

---

## 3. 模板 A：橙色渐变（OrangeVideo）

### 3.1 视觉规范

| 名称 | 值 | 用途 |
|---|---|---|
| `NAVY` | `#120a06` | 页面最深底色 |
| `OR` | `#ff6a1a` | 主橙：高亮框、渐变带 |
| `OR2` | `#FFB23F` | 琥珀：关键词、图标、描边 |
| `SKY` | `#FFD08A` | 浅琥珀 |
| `CREAM` | `#FFE9D8` | 次级文字、跳数字时的奶白闪光 |
| `GREEN` / `RED` | `#3ddc84` / `#ff5a4d` | 完成 / 警告 |
| `GLASS` | `linear-gradient(155deg, rgba(46,20,8,.86), rgba(20,8,4,.9))` | 所有玻璃卡片底 |
| `EDGE` | `rgba(255,190,120,.26)` | 玻璃卡片 1px 描边 |
| `GRADIENT` | `#120a06 0% → #241005 18% → #4a1806 32% → #8a2a08 44% → #e2520f 54% → #ff6a1a 58% → #ff8a3a 63% → #f9c8a0 71% → #f8ebe0 78% → #f8f3ee 100%`（竖向） | 背景 |

- **字体**：中文 `Noto Sans SC / 微软雅黑 / 苹方`，英文数字 `Bahnschrift / Segoe UI`，代码 `Cascadia Mono / Consolas`。macOS/Linux 请安装 Noto Sans SC，效果才能 1:1。
- **布局**：标题左上角（x≈80, y≈60）；主体居中 1100–1500 px 宽；右侧 380 px 留给数字卡、Pill、手机；底部 y≥840 是字幕带。
- **字幕**：中文 46px（800 粗），关键词用 `【】` 包起来显示为琥珀色（如 `'三个【AI 员工】帮你干活'`）；英文 22px 在下方；底框 `rgba(24,9,3,.62)` 圆角 18。

### 3.2 动效语法

| 动效 | 实现 | 参数 |
|---|---|---|
| 场景入场 | `perspective(1800px) translateZ(-170→0) rotateX(4°→0)` + 6px 虚化 → 清晰 | 1.0 s，`EO` |
| 场景出场 | `translateZ(0→230) rotateX(0→-2°)` + 8px 虚化 + 淡出（与下一场景交叠） | 0.8 s，`EIO` |
| 字幕节拍 | `BEATS = [[0,0,1],[-12,5,1.014],[10,-6,1.024],[-6,-4,1.008],[12,6,1.018],[-10,-2,1.012]]` 依次循环 | 每条字幕 1.1 s |
| 元素入场 `rise` | 上移 24px + 淡入 + 轻微虚化 → 清晰 | 0.6–0.8 s |
| 弹出 `pop` | scale 0.6 → 1.06 → 1 | 0.45 s |
| 录屏 `Shot` | 3D 倾斜（`ry` `rx`）、`focus` 关键帧推近到源像素坐标、`boxes` 橙框描边绘出 + 标签 | 框 0.5 s 描边 |
| 数字 `BigNum`/`Ticker` | 计数滚动；Ticker 每条新数据 pop + 奶白闪光 | 0.9 s |
| 多屏墙 `Wall` | 3 台 3D 显示器同时播放录屏，带「运行中 0:41」计时与完成 ✓ | — |
| 黑屋子 `Doors` | 三扇门依次「咚咚」敲门、门打开露出 AI 头像 | knockAt |
| 透明办公室 `GlassOffice` | 三个玻璃隔间（内含录屏）从远处推入 + 顶部招牌 | 1.2 s |
| 手机 `Phone` | 3D 手机，`notifyAt` 弹通知，`tapAt` 点同意 → 完成 | — |

### 3.3 元素清单（`OEl`，全部字段见附录 `OrangeVideo.tsx`）

所有元素都有 `at`（出场秒，绝对时间）和可选 `z`（层级）。坐标是 1920×1080 画布像素。

| type | 作用 | 关键字段 |
|---|---|---|
| `phase` | 一组元素一起淡入淡出（同一场景里换「画面」） | `out`, `els` |
| `title` | 左上角编号小标题（`n:'1'` 显示橙色序号） | `s`, `n` |
| `headline` | 居中大字 | `s`, `y`, `size` |
| `text` | 任意位置文字 | `s,x,y,size,w,color` |
| `stamp` | 胶囊标签（`red` 红色警示、`glass` 玻璃底） | `s,x,y,icon,rot` |
| `card` / `cards` | 玻璃信息卡 / 依次出现的一列卡片 | `items:[{s,at,icon,sub}]` |
| `bignum` | 大数字卡（$99→0、10x） | `label,from,to,prefix,suffix,dur` |
| `ticker` | 右侧滚动数据流，每条一个时间点 | `items:[[文字, 秒, 图标?]]` |
| `chips` | 一排/一列小 Pill | `items`, `dir` |
| `shot` | **真实截图/录屏**，3D 倾斜 + 推近 + 标注框 | `img`/`video`, `width`, `crop`, `focus:[{at,x,y,s}]`, `boxes:[{at,x,y,w,h,label}]`（源像素） |
| `wall` | 多屏墙 | `mons: Mon[]` |
| `office` | 透明办公室 | `booths: Mon[]`, `sign` |
| `doors` | 黑屋子敲门（`at` = 开门时间） | `logos`, `knockAt`, `knockText` |
| `phone` | 3D 手机审批 | `notifyAt,tapAt,app,title,cmd,tasks,done` |
| `logos` | 一排品牌 Logo 方块 | `logos:['claude','codex','gemini','gpt']` |
| `ban` | 红色闪烁禁止符 | `x,y,size` |
| `note` | 「示意」小字 | `s,x,y` |
| `flyers` | 一串小卡片从 x0 飞到 x1（任务流动感） | `until,x0,x1,y,n,s,icon` |
| `flash` | 全屏闪白（拍照感） | `color` |

`Mon` = `{ logo, name, task, src(录屏mp4), poster?(首帧jpg), from?(录屏起点秒), done?(完成时间), elapsed?(起始计时秒), reveal? }`。

### 3.4 自动音效（`orangeCues`）

| 触发 | 音效 | 音量 |
|---|---|---|
| 每个场景开始 | `swoosh` | 0.14 |
| `title` | `whoosh` | 0.09 |
| `stamp`（`red: true` 时为 `stamp`） | `pop` | 0.11 / 0.13 |
| `card` / `cards` 每张 | `card-place` | 0.08 |
| `bignum` | `scroll` | 0.06 |
| `ticker` 每条 | `swish` | 0.07 |
| `chips` 每个 / `logos` | `pop` | 0.08 |
| `shot` 入场 / 每个框 | `whoosh` / `marker` | 0.07 / 0.06 |
| `wall` / 每台完成 | `whoosh-2` / `success` | 0.1 / 0.06 |
| `office` | `whoosh-long` + 1.1 s 后 `sparkle` | 0.12 / 0.09 |
| `doors` 开门 / 每次敲门 | `whoosh-2` / `hit` | 0.1 / 0.06 |
| `phone` 通知 / 点击 | `notify` / `mouse-click` | 0.1 / 0.2 |
| `ban` | `error` | 0.07 |
| `flash` | `camera-flash` | 0.14 |

0.28 s 内的音效只保留优先级最高的一个。
总音量用 `sfxGain` 调，完全关掉用 `sfx: false`，额外手动音效写在 `extraSfx: [[秒, '名字', 音量]]`。

---

## 4. 模板 B：黑白棋盘动态拼贴（CheckerVideo）

### 4.1 视觉规范

| 名称 | 值 | 用途 |
|---|---|---|
| 背景 | `#000` + `repeating-conic-gradient(#111 0 25%, #000 0 50%)` / 38px | 棋盘格 |
| `GREEN` | `#3EE83A` | 荧光绿：重点、正向 |
| `ORANGE` | `#FF6A00` | 橙：TIP 编号、数字 |
| `RED` | `#E8231C` | 红：痛点、禁止 |
| `YEL` | `#FFC21A` | 黄：贴纸、衬线大字 |
| `BLUE` | `#0B2BD8` | 整屏色块 `field` |
| `INK` | `#0b0b0b` | 贴纸上的黑字 |

- **字体**：英文大字 `Impact`（macOS/Linux 装 `Anton` 替代）、衬线斜体 `Georgia`、中文 `Noto Sans SC`（900 粗）、UI `Segoe UI`。
- **角标**：左上英文栏目名、右上中文栏目名，22px 白色粗体，全程常驻（`corners`）。
- **字幕**：底部居中白字 + 黑色硬描边，中文 48px（900 粗）/ 英文 25px，无底框。

### 4.2 动效语法

| 动效 | 实现 |
|---|---|
| 场景转场 `tr` | `cut` 硬切；`whip` / `whipL` 从右/左甩入 1920px，带 SVG 水平运动模糊（`#mbx70`→`#mbx40`）0.35 s；`zoom` 从 1.35 倍 + 16px 虚化冲入 |
| 字幕节拍 | `BEATS = [[0,0,1,0],[-14,6,1.025,-0.4],[12,-8,1.04,0.5],[-8,-4,1.015,0.2],[14,8,1.035,-0.5],[-10,-2,1.02,0.3]]`（x,y,缩放,旋转°），0.9 s |
| `Kin` 动态字 | `mode`：`slam`（从 2.4 倍砸下 + 震动）、`stretch`（纵向拉伸弹回）、`scatter`（字母从四周飞入）、`type`（打字） |
| `TipTag` | 「01 TIP 01 标题」在屏幕中央砸入，1.45 s 后缩小 0.3 倍停靠左上角 |
| `Card3D` | 3D 卡片（`ry/rx/rz` 倾斜），`enter`：up/left/right/drop/zoom/flip，`exit` 同理 |
| `Screen` | 录屏/截图窗口，`base` + `focus` 推近，`boxes` 绿框 |
| `Flood` | N 张英文标签卡/文件夹铺满屏幕（「看不懂」的压迫感） |
| `TV` | 复古电视机，内容带扫描线和雪花开机 |
| `Mat` + `Paper` | 绿色切割垫 + 定格动画式抖动的纸片（stop-motion） |
| `Shades` | 像素墨镜从天而降（deal with it） |

### 4.3 元素清单（`CEl`）

所有元素：`at` 出场、`out` 退场（可选）、`z` 层级。

| type | 作用 | 关键字段 |
|---|---|---|
| `kin` | 动态大字 | `lines[]`, `size`, `mode`, `font:'display'|'serif'|'zh'`, `color`/`colors[]`, `x,y,w,align`, `italic`, `weight`, `lh` |
| `tip` | 技巧编号大标签 | `n:'01'`, `title`, `color`, `end` |
| `card3d` | 3D 卡片容器 | `x,y,ry,rx,rz,enter,exit,scale`, `child`（任一元素） |
| `screen` | 截图/录屏窗口 | `w,h,img|video,srcW,srcH,base:{x,y,s},focus[],boxes[]` |
| `sticker` | 歪斜贴纸 | `s,x,y,bg,color,size,rot,display`（display=Impact 字体） |
| `emoji` | 大 emoji 弹入 | `e,x,y,size,rot` |
| `bubble` | 聊天气泡 | `s,x,y,color:'blue'|'green'|'white',tail,size` |
| `counter` | 数字滚动 | `from,to,dur,prefix,suffix,size,color` |
| `field` | 整屏色块 + 内部元素 | `color, from, els, out` |
| `flash` | 闪白 | `color` |
| `flood` | 卡片洪水 | `dur, n, kind:'label'|'folder', cards:[[标题, 副标题]]` |
| `folder` | 文件夹（`openAt` 打开） | `x,y,w,label,color,openAt` |
| `shades` | 像素墨镜 | `y, px, drop` |
| `ban` | 红色禁止符 | `x,y,size` |
| `cmd` | 大号命令输入（打字 + 光标） | `s,x,y,size` |
| `term` | 终端窗口逐行输出 | `lines:[[相对秒, 文本, 颜色?]]`, `title` |
| `toggle` | 开关打开 | `label` |
| `clicks` | 鼠标点击涟漪 | `pts:[[秒,x,y]]` |
| `tv` | 复古电视 | `x,y,w,label,child` |
| `mat` / `paper` | 切割垫背景 / 纸片 | `paper: x,y,w,h,rot,child` |
| `logo` | 品牌 Logo | `b,x,y,size` |
| `img` | 普通图片（多用于 child） | `src,x,y,w,h,r` |

### 4.4 自动音效（`checkerCues`）

`kin` slam→`impact`，其他→`swish`；`tip`→`impact`+`swish`；`card3d`→`whoosh`（`enter:'drop'` 为 `card-place`）；`screen` 每个框→`marker`；`sticker`→`pop`（红底为 `stamp`）；`emoji`→`pop`；`bubble`→`notify`；`counter`→`scroll`+结束`success`；`field`→`swoosh`；`flood`→`card-place`×最多 6；`shades`→`whoosh`+落地`hit`；`ban`→`error`；`cmd`/`term`→`typing`；`toggle`/`clicks`→`mouse-click`；`folder`→`card-place`；`flash`→`camera-flash`；`logo`→`pop`；`tv`→`glitch-2`；`paper`→`card-place`；转场 `whip`→`whip`，`zoom`→`whoosh-2`。0.2 s 内去重。

---

## 5. 模板 C：天空日落（SkyVideo，「背景2」风格）

模板 C 和模板 A **组件、元素类型、动效、自动音效完全相同**（§3.2–§3.4 全部适用，配置写法一模一样），区别只有配色和背景。`kit/sky.tsx` 就是把 `kit/orange.tsx` 的调色板换掉得到的。所以 A 的配置改两行 import 就能直接变成 C：

```ts
import { SkyConfig, S } from './SkyVideo';      // 原来是 OrangeConfig / './OrangeVideo'
import { SubT, Mon } from '../../kit/sky';       // 原来是 '../../kit/orange'
```

### 5.1 视觉规范

| 名称 | 值 | 用途 |
|---|---|---|
| `NAVY` | `#0A1C3C` | 深海军蓝底 |
| `OR` | `#FF7A3D` | 主橙：高亮框、Pill 渐变 |
| `OR2` | `#FF9A62` | 浅橙：关键词、图标 |
| `SKY` | `#86D8FF` | 天蓝：数字卡竖条、点缀 |
| `CREAM` | `#FFE9D8` | 次级文字 |
| `GLASS` | `linear-gradient(155deg, rgba(20,44,88,.82), rgba(8,22,48,.88))` | 深蓝玻璃卡片 |
| `EDGE` | `rgba(190,225,255,.22)` | 玻璃描边 |
| Pill | `linear-gradient(135deg, #FF9A62, #FF7A3D)` 白字 | 橙色胶囊（A 里是深棕描边胶囊） |
| 字幕底框 | `rgba(8,20,46,.62)` | 深蓝半透明 |

### 5.2 背景（纯 CSS 复刻，6 层叠加）

1. 竖向底色 `#0b2a58 0% → #0e3a70 20% → #1873bf 36% → #1f95d8 46% → #4aa6d6 54% → #b8968e 62% → #e48a70 69% → #f2703f 79% → #f05229 90% → #ea4620 100%`
2. 天蓝中心柱：`radial-gradient(760px 820px at 50% 24%, #80d8f6 …)`
3. 奶白光晕：`radial-gradient(780px 330px at 50% 56%, rgba(248,222,208,1) …)`
4. 橙色地平线：`radial-gradient(1300px 300px at 50% 72%, rgba(250,150,110,.6) …)`
5. 左上 / 右上深蓝压角：`radial-gradient(1000px 700px at -2% -6%, rgba(3,8,26,1) …)` ×2
6. 竖条纹玻璃：`repeating-linear-gradient(90deg, …)` 周期 8.6px，`mix-blend-mode: overlay`，再叠一层 1px 细亮线

**想用自己的背景图**：放到 `public/bg/xxx.jpg`（1920×1080），配置里加 `bg: 'bg/xxx.jpg'`，背景会原样铺满（不调色、不裁切）。

### 5.3 什么时候用 C 而不是 A
- 内容偏「明亮、清爽、讲方法」（工具技巧、实测），选 C；偏「深沉、高级、讲观点」，选 A。
- 同一个系列固定用一个模板。观众是靠配色认出你的。
- 示例 `sky/demo.config.ts` 是「3 个隐藏用法」结构：钩子（91%→50% 数字 + 红章）→ 三招各一段（标题编号 + 录屏推近 + 橙框 + 右侧数字卡/滚动条）→ 多屏墙并行 → 回顾 + 评论区提问。照这个结构换内容就是同款。

---

## 6. 完整制作流程（从一段配音到成片）

### Step 1 写稿 & 录音
- 稿子先定（开头 3 秒钩子、正文 3 段、结尾互动提问）。语速：中文约 4–4.5 字/秒。
- 录音存成 `voice_raw.wav`（48kHz 单声道最好）。

### Step 2 去气口（时长不变）
```bash
pip install numpy
python scripts/pipeline/debreath.py voice_raw.wav public/voice.wav
```
只把呼吸声和底噪静音，不剪掉任何时间，所以后面的时间戳一直有效。

### Step 3 语音识别（逐字时间戳）
```bash
pip install faster-whisper numpy
python scripts/pipeline/transcribe.py public/voice.wav asr.json medium "以下是普通话的句子。内容关于 Claude、Codex、Token。"
```

### Step 4 校对双语字幕 → 自动对齐
1. 把 `asr.json` 和你的原稿交给 AI（提示词见 §8.2），让它输出 `subs-src.json`：**每个 ASR 段落一个数组**，里面是 `[中文, 英文]` 短句（中文 ≤16 字/行）。关键词用 `【】` 标出（橙色模板会高亮）。
2. 运行：
```bash
node scripts/pipeline/subs.mjs asr.json subs-src.json src/data/subs.json
```
3. 在配置里 `import subs from '../../data/subs.json'`（tsconfig 已开 `resolveJsonModule`；如未开，直接把 JSON 粘贴到 `subs` 数组里）。`duration` = 最后一条 end + 0.4。

### Step 5 录屏（高清 + 隐私）
- 应用最大化，按 `Ctrl +` 放大 2–3 次（UI 字大，3D 倾斜/推近后依然清晰）。
- 关掉所有私人窗口；浏览器用干净的访客资料。
- Windows：`powershell -File scripts/pipeline/record-windows.ps1 -Seconds 30 -Out raw.mkv`；同时另开终端跑 `mouse-glide.ps1` 让鼠标平滑移动。
- macOS：`sh scripts/pipeline/record-mac.sh 30 raw.mkv 1`。
- **录 .mkv**（中途中断也不会坏），然后打码并转成干净 30fps mp4：
```bash
python scripts/pipeline/blur.py raw.mkv public/rec/a.mp4 "[[0,0,420,90,0,999],[1500,980,400,80,3,12]]"
```
- 每段录屏截一张首帧 jpg 作 poster：`ffmpeg -ss 2 -i public/rec/a.mp4 -frames:v 1 public/rec/a.jpg`。
- 网页截图可用 Playwright `deviceScaleFactor: 2` 截高清图。

### Step 6 写配置
复制 `demo.config.ts` 为 `my.config.ts`，按 §7 的对照表替换内容；在 `Root.tsx` 里加一个 `<Composition id="MyVideo" ... />`（复制现有的，改 `durationInFrames={Math.round(cfg.duration * FPS)}`）。
用 AI 生成初稿配置的提示词见 §8.3。

### Step 7 预览 → 审计 → 修补（循环）
```bash
npm run studio                                         # 实时调位置
node scripts/stills.mjs MyVideo out/st 2 5.5 9 12.5     # 静帧检查遮挡/溢出
node scripts/render.mjs MyVideo out/preview.mp4 --preview
pip install opencv-python numpy
python scripts/pipeline/audit.py out/preview.mp4       # 列出所有 ≥1.8 s 没新画面的区间
```
对每个报出的区间，在那段时间里加一个元素（stamp / card / box / ticker 条目 / 新 focus），直到 `gaps >=1.8s: 0`。注意：字幕区域（底部 17%）不算画面。

### Step 8 成片
```bash
node scripts/render.mjs MyVideo out/final.mp4     # CRF 16，H.264
```
背景音乐：`music: 'music.mp3', musicVolume: 0.06`（人声下约 -24 dB）。

---

## 7. 「替换内容 1:1 复刻」对照表

| 你要换的 | 改哪里 | 注意 |
|---|---|---|
| 配音 | `public/voice.wav` + 配置 `voice: 'voice.wav'` | 改完必须重新做 Step 3–4 |
| 字幕 | 配置 `subs` | 关键词 `【】`；每条 ≤2.8 s |
| 时长 | 配置 `duration` + Root 里的 `durationInFrames` | |
| 场景时间 | `scenes[].from/to` = 对应字幕的 start | 用 `S(subs,'关键词')` |
| 截图 / 录屏 | `public/` 下替换文件，配置里改 `img` / `video` / `src` / `poster` | 保持 16:9 或注明 `srcW/srcH` |
| 标注框位置 | `boxes[].x/y/w/h`（**源素材像素**） | 在截图上量坐标 |
| 推近位置 | `focus[].x/y/s`（源素材像素中心 + 倍数） | s 1.0–2.2 |
| AI / 品牌 | `logo: 'claude'|'codex'|'gemini'|'gpt'`；新增品牌在 `kit/core.tsx` 的 `BRAND` 加 SVG path | |
| 图标 | `icon: 'check'|'bug'|'code'|...`（`kit/core.tsx` 的 `IC` 表） | |
| 栏目名（B） | `corners: ['YOUR SERIES · 3 TIPS', '你的栏目名']` | |
| 背景（C） | 配置 `bg: 'bg/你的图.jpg'` | 不填就是 CSS 复刻的背景2 |
| 颜色 | `kit/orange.tsx` / `kit/checker.tsx` / `kit/sky.tsx` 顶部常量 | 改了就不是 1:1 了 |

**保持 1:1 的三个硬指标**：① 每 ≤1.8 s 一个新元素；② 每条字幕都有对应的视觉；③ 每个元素都有音效（默认自动）。

---

## 8. AI 提示词（直接复制给 Claude / ChatGPT / Gemini）

### 8.1 逐句画面规划（分镜）
```
你是一个擅长科技口播的动效导演。下面是我的口播字幕（带时间戳）。
请为【模板 A 橙色渐变 / 模板 B 黑白棋盘动态拼贴 / 模板 C 天空日落】做逐句分镜，要求：
1. 每条字幕对应至少 1 个视觉元素，画面必须是这句话在说的东西（不要泛泛的装饰）。
2. 任何 1.8 秒窗口内至少出现一个新元素（新卡片/标注框/数字跳动/贴纸/新录屏片段）；镜头运动不算。
3. 优先使用真实录屏/截图（写清楚需要录什么、在哪个页面、要框出哪个按钮），实在没有再用示意组件，并标注「示意」。
4. 只能使用这些元素类型：<粘贴 §3.3 或 §4.3 的 type 列表>。
5. 输出表格：时间 | 字幕 | 元素 type | 内容 | 需要的素材。
字幕：
<粘贴 subs.json>
```

### 8.2 双语字幕校对 → subs-src.json
```
下面是语音识别结果 asr.json（数组，每段有 text）和我的原稿。
请输出 subs-src.json：一个数组，长度必须与 asr.json 完全相同、顺序一一对应；
每个元素是该段的字幕切分 [[中文, English], ...]。规则：
- 中文以原稿为准修正错别字、专有名词（Claude、Codex、Token 等保持英文）；
- 每条中文 6–16 字，在语义停顿处切；不要句末标点；
- 每段里最重要的 1 个词用【】包住（会被高亮），不是每条都要；
- 英文自然口语、简洁，不超过 60 个字符，面向海外 YouTube 观众；
- 只输出 JSON，不要解释。
asr.json:
<粘贴>
原稿:
<粘贴>
```

### 8.3 生成视频配置（TypeScript）
```
你在为一个 Remotion 模板写配置文件。类型定义如下（不得发明新字段）：
<粘贴 OrangeVideo.tsx / CheckerVideo.tsx / SkyVideo.tsx 开头的类型定义>
参考示例配置：
<粘贴 demo.config.ts>
我的字幕：<粘贴 subs.json>
我的素材（public/ 下）：<列出文件名、尺寸、内容简介>
分镜：<粘贴 8.1 的结果>
要求：
- 输出完整的 my.config.ts，结构与示例一致；
- 所有 at 时间用 S(subs, '关键词', 偏移) 计算，关键词必须真实存在于某条字幕；
- 场景 from/to 首尾相接，覆盖 0 到 duration；
- 任意 1.8 s 内至少一个新元素的 at；元素放在 y<840；
- 坐标画布 1920×1080；shot/screen 的 boxes/focus 使用素材原始像素。
```

### 8.4 审计修补循环
```
这是 audit.py 的输出（无新画面的区间）和当前配置。
请在每个区间内补 1–2 个与当时字幕内容相关的新元素（优先：标注框、stamp、ticker 条目、bignum、focus 推近到新位置），
只输出需要插入/修改的配置片段，并说明各自对应哪句字幕。
audit 输出：<粘贴>
当前配置：<粘贴>
字幕：<粘贴>
```

### 8.5 静帧检查（多模态模型）
```
这是视频若干静帧（附时间）。逐张检查：文字是否溢出/被裁切、元素是否压住底部字幕、
是否有两层文字重叠、是否有隐私信息（头像/用户名/邮箱/路径/电脑名/Key）、画面是否与该时刻字幕相符。
输出：时间 | 问题 | 修改建议（给出配置字段和新数值）。
```

### 8.6 文生图（只在缺真实素材时用作背景元素）
```
A cinematic 3D render of <对象>, soft volumetric light, deep brown to warm orange gradient background (#120a06 → #ff6a1a → #f8f3ee),
glassmorphism, shallow depth of field, premium tech-keynote aesthetic, no text, no logos, 16:9, 4k
```
C 模板把背景色换成：`deep navy corners, sky-blue centre glow, cream horizon, orange-red bottom, vertical ribbed glass texture`。
B 模板用：`flat sticker-style illustration of <对象>, thick white outline, bold flat colors (#3EE83A, #FF6A00, #FFC21A), isolated on transparent background, meme aesthetic, no text`。

---

## 9. 常见问题

- **渲染报 `No frame found` / 卡住**：录屏时间戳不干净。重新编码：`ffmpeg -i in.mp4 -vf "setpts=N/(30*TB)" -r 30 -g 15 -c:v libx264 -crf 16 -pix_fmt yuv420p -an out.mp4`。
- **`moov atom not found`**：mp4 没写完（录屏被强制结束或还在生成）。录屏用 .mkv；等生成结束再渲染。
- **`subtitle not found: xxx`**：`S()` 的关键词不在任何字幕里（改字幕后忘了改配置）。
- **字体不一样**：安装 Noto Sans SC；B 模板在 macOS 安装 Anton 代替 Impact。
- **磁盘写满 / 写临时音频失败**：设置 `TEMP`/`TMPDIR` 到空间大的盘。
- **画面太空**：看 `audit.py` 输出；每段加 Ticker / Stamp / 新框。
- **太吵**：`sfxGain: 0.7`；某类不想要就在 `extraSfx` 外自行删改 `orangeCues/checkerCues`。

---

## 10. 素材与授权

- 代码：可自由使用、修改、商用（建议在仓库添加 MIT License）。
- 音效 `public/sfx/*.wav`：CC0（Kenney / Freesound CC0），来源见 `public/sfx/CREDITS.md`，可商用、无需署名。
- 图标：自绘简单 SVG。品牌 Logo 路径来自 simple-icons（CC0 收录），**但 Logo 本身是各公司商标**，仅限指称性使用（介绍/评测该产品），不要暗示官方合作。
- `public/demo/` 是自动生成的中性占位素材（虚构「Model A/B/C」界面），无版权问题。
- Pro 特效来自 Remotion 官方包 `@remotion/motion-blur`、`@remotion/effects`（写法参考 github.com/remotion-dev/skills）。使用这些包前，请先确认 Remotion 的许可条款（公司团队用可能需要购买许可）。
- 你自己的录屏请确保不含他人隐私和受版权保护的内容。

---

## 11. Pro 级：以「11.27 成片」为起点

> 前面 0–10 节保证**风格一致**。这一节保证**质量**：照着做，起点就是 11.27 那条成片的水平（示例 `ProDemo`，完整范例 `examples/d1127/`）。
> Pro 组件目前基于模板 C（天空日落），都在 `src/kit/pro/`，在配置里通过 `{ type: 'node', render }` 使用。

### 11.1 普通模板片和成片差在哪（先理解这 6 条）

| # | 模板样片 | 11.27 成片 | 怎么做到 |
|---|---|---|---|
| 1 | 占位素材 | **为这条稿子专门录的真实操作**（下拉列表逐个高亮、模板墙滚到底） | §11.4 跟着音频录 |
| 2 | 按句子出现 | **按字出现**：说到 Kimi 的那一帧，高亮就落在 Kimi | §11.3 逐字时间 |
| 3 | 通用元素 | **每个关键段落一个专门设计的视觉**（卡片墙、快切卡片、实景软件） | §11.2 Pro 组件 |
| 4 | 无运动模糊 | 快速运动都有**运动模糊**，繁忙的切换处用**漏光**遮住 | `MB` / `Leak` |
| 5 | 示意图夸张 | 「普通 AI」画面做得**平庸而熟悉**（观众刷到过的 AI 味），不是乱七八糟 | `VsHook` + `BlandAI` |
| 6 | 一次成型 | **多轮审片**：每轮用户挑出具体时间点，逐条修 | §11.7 质检清单 |

### 11.2 Pro 组件清单

全部是「时间驱动」组件：`t` 是配音时间轴上的绝对秒数。模板的场景**不使用带偏移的 `<Sequence>`**，所以 `useCurrentFrame()/30 === t`，运动模糊才能在亚帧时间重新渲染。

| 组件 | 文件 | 用在什么台词上 | 关键参数 |
|---|---|---|---|
| `MB` 运动模糊 | `pro/motion.tsx` | 任何快速运动的层（飞卡、快切、光标） | `samples` 5–6，`shutter` 200；**不要把视频层放进去**（渲染成本 ×samples） |
| `Leak` 漏光转场 | `pro/motion.tsx` | 繁忙画面之间的硬切 | 放在 `cfg.overlay`，在切点前 ~0.35 s 开始，全片 2–3 次 |
| `Glitch` 色差抖动 | `pro/motion.tsx` | 失败、翻车、「一坨」 | `at` 后 0.5 s 衰减 |
| `Mosaic` 打码 | `pro/motion.tsx` | 粗口、敏感词的俏皮处理 | `block` 58 |
| `BigWord` 大字砸入 | `pro/motion.tsx` | 段落的核心词（同质化、黑箱） | 配 `impact` + `glitch-2` 音效 |
| `CloneWall` 卡片墙 | `pro/clonewall.tsx` | 千篇一律 / 到处都是 / 同质化 | `at` 第一张，`same` 同步闪光，`word` 变灰 + 大字 |
| `WordCarousel` + `WordRail` 快切卡片 | `pro/carousel.tsx` | 一口气报出的一串（剪口播、找素材、加字幕…） | 每张卡的 `at` = 那个词的起始时间；`crop` 取 16:10；`box` 标重点 |
| `SyncList` 同步列表 | `pro/synclist.tsx` | 「不管你用 A、B，还是别的…」 | `[名字, 说到的时间]`；配一段同时间点 hover 的真实录屏 |
| `VsHook` 对比开头 | `pro/vshook.tsx` | 开头「普通 AI 剪出来就是…」 | `fail` = 贬义词的时间；`left: 'tech' \| 'ppt'`；`right` = 你的真实成片 |
| `AppSim` + `AppSimCursors` 实景软件 | `pro/appsim.tsx` | 「片子在轨道上一点点长出来」「每一步都看得见」「随时喊停」 | 见 §11.5 |

最小用法：

```tsx
// 场景里
{ type: 'node', at: 14.72, render: () => <MB render={(t) => <CloneWall t={t} at={14.78} same={16.24} word={17.22} />} />,
  cues: [[14.8, 'whoosh', 0.1], [16.24, 'camera-flash', 0.07], [17.22, 'impact', 0.16]] },
{ type: 'node', at: 17.1, render: (t) => <BigWord t={t} at={17.22} s="同质化" sub="千篇一律" /> },
// 配置顶层：漏光盖住两个繁忙切点；前一场景用 fade: 0.3 缩短交叉淡化
overlay: (t) => <><Leak t={t} at={14.4} seed={2} /><Leak t={t} at={65.0} seed={7} /></>,
```

`SkyVideo` 新增：`node` 元素（任意组件 + 自带音效 `cues`）、场景 `fade`（淡出时长，默认 0.8 s，繁忙切换用 0.3）、`overlay`（画在所有场景之上）。

### 11.3 逐字卡点（每个画面卡在字上）

```bash
python scripts/pipeline/transcribe.py voice.wav asr.json       # 逐字时间戳
node scripts/pipeline/words.mjs asr.json 42 46                  # 列出 42–46 s 的每个字/词的起始时间
node scripts/pipeline/words.mjs asr.json --find DeepSeek        # 找某个词（跨拆分片段，如 De+ep+S+ig）
```

- 识别结果可能是繁体、英文被拆开（`De ep S ig`）或听错（「外部知识大赏」其实是「vibe 知识大赏」），**时间照用，文字以校对后的字幕为准**。
- 规则：高亮 / 卡片 / 列表项的 `at` = 词的起始时间 −0.05~0.1 s（视觉略早于声音，更「跟手」）。
- 句子级元素继续用 `S(subs, '关键词')`；**一口气报的一串词**一定用逐字时间。

### 11.4 跟着音频录真实操作（不用后期对时间）

`scripts/pipeline/rec.mjs` 是无头录屏器：Chrome DevTools 截屏流 → 30 fps 2400×1350 MP4，**不碰你的鼠标和桌面**（录的时候你可以继续用电脑）。它还会把点击 / 悬停坐标写进 `<take>.json`，可以直接拿来画框。

做法（见 `takes-example.mjs`）：
1. 确定场景在配音里的起点 `S`，录屏多录 `LEAD = 1 s`。
2. 录屏时间 = 配音时间 − S + LEAD。用 `r.until(A(43.2))` 等到那个字再操作（hover、点击、滚动）。
3. 配置里：`{ type: 'shot', at: S, video: 'rec/take.mp4', from: LEAD }`，不用调速，天然对齐。
4. 原生 `<select>` 下拉在截屏流里录不到 → 用 App 自己画的下拉菜单，或临时把 `select.size` 设大。
5. **只录测试副本**：另起一个实例、另一个工作区。不要在用户正在用的软件 / 工程里搭演示（用户会看到、会误以为是成片，还可能被覆盖）。

### 11.5 实景软件（AppSim）配方

适合「AI 在软件里一步步干活」的段落。真实截图做外壳，时间轴用代码重建，让它能「长出来」。

1. **截一张干净的界面图**（`rec.mjs` 录一帧或 `page.screenshot`），缩放到 1920×1080 后就是 App 坐标系。没有截图时 `AppSim` 会画一个通用的深色剪辑软件外壳。
2. **量坐标**：把截图裁几块放大看，记下时间轴顶部 `top`、0 秒的 x（`x0`）、每秒像素（`pps`：相邻刻度差 ÷ 秒数）、每条轨道的 `y/h`。
3. **取色**：用 PIL 取轨道底色、各类片段颜色，填进 `tracks[].color`，看起来才像原软件。
4. **补丁**：`patches` 盖住截图上要改的字（项目名、模板名）。
5. **片段**：每个片段 `{ tr 轨道, a/b 秒, s 名字, at 落下时间, by 哪个光标 }`。字幕光标用 `sweep: true`（一条接一条铺），其它光标带着片段飞（抛物线 + 运动模糊）。
6. **日志面板 `log`**：用户的指令 + 逐步打勾的步骤 + 「■ 停止」按钮；`boxAt` 时框出「每一步都看得见」。
7. **用户光标**：`user.at` 出现，`stop` 时点「停止」，所有 AI 光标变灰「已暂停」，预览定格。
8. **镜头 `cam`**：`{at, s, x, y}` = 把 App 坐标 (x,y) 放到屏幕 (960,470)、缩放 s。节奏：全貌 0.62 → 推近时间轴 0.92 → 拉远看预览 0.72 → 推近日志 1.25 → 跟用户光标 1.1。
9. 两层：`AppSim`（不模糊）+ `<MB>` 包 `AppSimCursors`（模糊），音效用 `appSimCues`。

### 11.6 节奏与转场规则（Pro 补充）

- **繁忙 → 繁忙**的切换（卡片墙、实景软件）：前一场景 `fade: 0.3` + `Leak` 漏光；否则 0.8 s 交叉淡化会把两屏叠成一团。
- `Shot` 的 `focus` 推近要 1.0 s 才到位：**提前一个字**设关键帧，或者从场景开头就设好。
- 推近的边界：`halfW = cropW / (2s)`，焦点 x 必须在 `[crop.x + halfW, crop.x + crop.w − halfW]` 内，y 同理，否则露白边。
- 高亮框的标签放在框上方；框贴近底部时去掉标签或改 `below`，别被画面底边或字幕切掉。
- 停留在画面上的贴纸，只要会挡住后面出现的关键内容，就用 `phase` 让它及时退场。
- 运动模糊成本：全片 5 段 `MB` 时，渲染时间约为普通片的 1.3 倍（2 分钟片 ≈ 12–15 分钟）。

### 11.7 质检清单（每轮渲染后逐条过）

**内容真实**
- [ ] 每句字幕都有对应画面，`audit.py` 0 个 ≥1.8 s 的空档。
- [ ] 能用真实素材的地方不用示意；示意画面标「* 示意」。
- [ ] 「普通 / 对照组」画面要**平庸而熟悉**，不要乱七八糟（夸张的假画面没有共鸣）。
- [ ] 软件没有的功能（比如调色）只能做成标了「示意」的对比，不能假装是软件界面。

**卡点**
- [ ] 一口气报的列表：每一项都卡在逐字时间上。
- [ ] 推近、高亮在说到那个词时已经到位（不是说完才动）。

**字幕**
- [ ] 识别错的词全部人工核对（专有名词、英文、新词：Opus、DeepSeek、Kimi、vibe…）。
- [ ] 不确定的词**问作者**，不要猜。

**画面**
- [ ] 抽帧看所有新段落：没有露白边、没有被切掉的标签、主体不压字幕（y < 840）。
- [ ] 场景切换处单独抽 2–3 帧，看有没有两屏叠在一起。

**隐私**
- [ ] 录屏里的用户名、邮箱、路径、电脑名、API Key、会话标题全部打码。
- [ ] 测试副本里的项目名不要带真实客户 / 私人信息。

**声音**
- [ ] 人声平均约 −19 dB（volumedetect）、峰值 < −1 dB。
- [ ] 要和平台上的其它视频一样响：整体响度做到约 −14 LUFS（YouTube / B 站 / 抖音），峰值控制在 −1 dB 以内。

### 11.8 AI 提示词（Pro 版分镜）

```
你是视频导演。下面是口播的逐句字幕（带时间）和逐字时间戳（words.mjs 输出）。
请为每一句设计一个「具体到画面」的镜头：
1. 优先真实素材：需要录哪段软件操作、操作的每一步在第几秒（用逐字时间），输出成 takes 脚本的计划表；
2. 一口气报出的列表 → WordCarousel（每个词一张真实截图卡）；「A、B，还是别的」→ SyncList + 同步 hover 的录屏；
3. 抽象概念（同质化、黑箱、长出来）→ 从 CloneWall / BigWord / AppSim 里选，或者设计新的组件（写清楚运动方式）；
4. 开头钩子：对照组要平庸而熟悉，不要夸张；
5. 标出所有需要「示意」标注的画面，以及所有不确定的识别词（问作者）。
输出：表格（时间 | 台词 | 画面 | 组件/素材 | 音效）。
```

### 11.9 完整范例：`examples/d1127/`

11.27 那条 2 分 08 秒成片的全部源码（不含私有素材：配音、录屏、往期片段）：

| 文件 | 内容 |
|---|---|
| `D1127.tsx` | 完整配置：18 个场景、每个元素的出场时间、三种开头 `HOOKS`（A 原版 / B 对比 / C 打码，B1 为最终版） |
| `d1127fx.tsx` | 第一版做的专用组件：往期作品墙、输入框、气泡对话、座位、流程线、导出流向 |
| `fx2.tsx` | Pro 组件的原始版本（卡片墙、快切卡片、同步列表、实景工作台 + 多光标、漏光） |
| `fx3.tsx` / `fx4.tsx` | 开头的三个方案（对比钩子、大字打码）和两种「平庸 AI 成片」 |
| `data/subs.json` | 校对后的 69 条双语字幕 |

在模板项目里使用：把这些文件放进 `src/`，把 `'./sky/SkyVideo'` 改成 `'./templates/sky/SkyVideo'`、`'./kit/…'` 路径保持不变，素材按代码里的路径放进 `public/`。`kit/pro/` 是从 `fx2/fx3/fx4` 整理出来的通用版本，**新项目请用 `kit/pro/`**。

---

# 附录：全部源码

以下文件按目录顺序完整列出。新建同名文件、复制内容即可还原整个项目（音效 wav 和 demo 素材除外：音效见 CREDITS 下载，demo 素材可以换成任意截图/录屏）。

目录：
- `package.json`
- `tsconfig.json`
- `.gitignore`
- `src/index.ts`
- `src/Root.tsx`
- `src/kit/core.tsx`
- `src/kit/orange.tsx`
- `src/kit/checker.tsx`
- `src/kit/sky.tsx`
- `src/templates/orange/OrangeVideo.tsx`
- `src/templates/orange/demo.config.ts`
- `src/templates/checker/CheckerVideo.tsx`
- `src/templates/checker/demo.config.ts`
- `src/templates/sky/SkyVideo.tsx`
- `src/templates/sky/demo.config.ts`
- `src/kit/pro/motion.tsx`
- `src/kit/pro/clonewall.tsx`
- `src/kit/pro/carousel.tsx`
- `src/kit/pro/synclist.tsx`
- `src/kit/pro/vshook.tsx`
- `src/kit/pro/appsim.tsx`
- `src/templates/sky/pro.config.tsx`
- `scripts/render.mjs`
- `scripts/stills.mjs`
- `scripts/build-md.mjs`
- `scripts/make-sky-kit.py`
- `scripts/pipeline/debreath.py`
- `scripts/pipeline/transcribe.py`
- `scripts/pipeline/subs.mjs`
- `scripts/pipeline/blur.py`
- `scripts/pipeline/audit.py`
- `scripts/pipeline/record-windows.ps1`
- `scripts/pipeline/record-mac.sh`
- `scripts/pipeline/mouse-glide.ps1`
- `scripts/pipeline/make-demo-assets.mjs`
- `scripts/pipeline/rec.mjs`
- `scripts/pipeline/takes-example.mjs`
- `scripts/pipeline/words.mjs`
- `examples/d1127/D1127.tsx`
- `examples/d1127/d1127fx.tsx`
- `examples/d1127/fx2.tsx`
- `examples/d1127/fx3.tsx`
- `examples/d1127/fx4.tsx`

## `package.json`

````json
{
  "name": "viral-explainer-templates",
  "private": true,
  "type": "module",
  "scripts": {
    "studio": "remotion studio src/index.ts",
    "render:orange": "node scripts/render.mjs OrangeDemo out/orange-demo.mp4",
    "render:checker": "node scripts/render.mjs CheckerDemo out/checker-demo.mp4",
    "render:sky": "node scripts/render.mjs SkyDemo out/sky-demo.mp4",
    "stills": "node scripts/stills.mjs",
    "render:pro": "node scripts/render.mjs ProDemo out/pro-demo.mp4"
  },
  "dependencies": {
    "@remotion/bundler": "4.0.541",
    "@remotion/cli": "4.0.541",
    "@remotion/renderer": "4.0.541",
    "react": "19.1.0",
    "react-dom": "19.1.0",
    "remotion": "4.0.541",
    "@remotion/effects": "4.0.541",
    "@remotion/motion-blur": "4.0.541",
    "@remotion/transitions": "4.0.541"
  },
  "devDependencies": {
    "@types/react": "19.1.2",
    "typescript": "5.6.3"
  }
}
````

## `tsconfig.json`

````json
{
  "compilerOptions": {
    "target": "ES2020", "module": "ESNext", "moduleResolution": "Bundler", "jsx": "react-jsx",
    "strict": true, "esModuleInterop": true, "skipLibCheck": true, "resolveJsonModule": true, "noEmit": true
  },
  "include": ["src"]
}
````

## `.gitignore`

````
node_modules/
out/
*.log
.DS_Store
asr.json
extra/
````

## `src/index.ts`

````ts
import { registerRoot } from 'remotion';
import { Root } from './Root';
registerRoot(Root);
````

## `src/Root.tsx`

````tsx
import React from 'react';
import { Composition } from 'remotion';
import { OrangeVideo } from './templates/orange/OrangeVideo';
import { CheckerVideo } from './templates/checker/CheckerVideo';
import { orangeDemo } from './templates/orange/demo.config';
import { checkerDemo } from './templates/checker/demo.config';
import { SkyVideo } from './templates/sky/SkyVideo';
import { skyDemo } from './templates/sky/demo.config';
import { proDemo } from './templates/sky/pro.config';

const FPS = 30;
export const Root: React.FC = () => (
  <>
    <Composition id="OrangeDemo" component={() => <OrangeVideo cfg={orangeDemo} />} durationInFrames={Math.round(orangeDemo.duration * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="CheckerDemo" component={() => <CheckerVideo cfg={checkerDemo} />} durationInFrames={Math.round(checkerDemo.duration * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="ProDemo" component={() => <SkyVideo cfg={proDemo} />} durationInFrames={Math.round(proDemo.duration * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="SkyDemo" component={() => <SkyVideo cfg={skyDemo} />} durationInFrames={Math.round(skyDemo.duration * FPS)} fps={FPS} width={1920} height={1080} />
  </>
);
````

## `src/kit/core.tsx`

````tsx
// core.tsx — easing, timing helpers, stroke icons, brand logos, prohibition sign.
// Shared by both templates. Everything is time-driven: every component receives `t` (seconds) and an `at` (start time).
import React from 'react';
import { Easing, interpolate } from 'remotion';

export const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
/** ease-out (fast in, slow settle) — the default for every entrance */
export const EO = Easing.bezier(0.16, 1, 0.3, 1);
/** ease-in-out — camera moves, wipes, exits */
export const EIO = Easing.bezier(0.65, 0, 0.35, 1);
export const ramp = (t: number, a: number, b: number, from = 0, to = 1, easing = EO) => interpolate(t, [a, b], [from, to], { ...C, easing });
/** 0..1 progress of an animation that starts at `at` and lasts `dur` seconds */
export const fx = (t: number, at: number, dur = 0.8, e = EO) => ramp(t, at, at + dur, 0, 1, e);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** elastic pop 0→1 with overshoot */
export const pop = (t: number, at: number, dur = 0.45) => {
  const p = clamp01((t - at) / dur);
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  const c1 = 2.1, c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
/** soft rise + un-blur entrance (style object) */
export const rise = (t: number, at: number, o: { dy?: number; dur?: number; blur?: number; s?: number } = {}): React.CSSProperties => {
  const { dy = 34, dur = 0.9, blur = 10, s = 0.04 } = o;
  const p = fx(t, at, dur);
  return { opacity: p, transform: `translateY(${dy * (1 - p)}px) scale(${1 - s + s * p})`, filter: p < 0.999 ? `blur(${blur * (1 - p)}px)` : undefined };
};
/** typewriter: characters visible at time t */
export const typed = (s: string, t: number, at: number, cps = 9) => Array.from(s).slice(0, Math.max(0, Math.floor((t - at) * cps))).join('');
/** gentle 3D tilt with slow sway (use as CSS transform) */
export const tilt = (t: number, ry: number, rx = 0, sway = 1.1, ph = 0) => `perspective(1700px) rotateY(${ry + Math.sin(t * 0.33 + ph) * sway}deg) rotateX(${rx + Math.cos(t * 0.29 + ph) * sway * 0.5}deg)`;
/** decaying horizontal shake starting at `at` */
export const shake = (t: number, at: number, dur = 0.5, amp = 10) => (t > at && t < at + dur ? Math.sin((t - at) * 70) * amp * (1 - (t - at) / dur) : 0);

// ---------------- icons (stroke) ----------------
const IC: Record<string, string> = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  pen: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
  code: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
  bug: 'M8 7a4 4 0 0 1 8 0M6 10h12v4a6 6 0 0 1-12 0zM12 10v10M3 13h3M18 13h3M4 19l2.6-2M20 19l-2.6-2M4.5 7.5l2.2 1.8M19.5 7.5l-2.2 1.8',
  image: 'M3 5h18v14H3zM8.5 9.2a1.4 1.4 0 1 0 0 .01M21 15.5l-5-5L5 19',
  globe: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18',
  film: 'M3 4h18v16H3zM7 4v16M17 4v16M3 8h4M3 12h4M3 16h4M17 8h4M17 12h4M17 16h4',
  star: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
  user: 'M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8M4 21a8 8 0 0 1 16 0',
  folder: 'M3 6h6l2 2h10v11H3z',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  flame: 'M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 3 3 3 3 0-3 1-6 1-8z',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-4-4',
  calc: 'M5 3h14v18H5zM8 7h8M8 12h1.5M14.5 12H16M8 16h1.5M14.5 16H16',
  chart: 'M4 20V11M10 20V5M16 20v-7M2 20h20',
  ruler: 'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2',
  chat: 'M4 5h16v11H9l-5 4z',
  brief: 'M3 8h18v12H3zM9 8V5h6v3M3 13h18',
  video: 'M3 6h13v12H3zM16 10l5-3v10l-5-3',
  monitor: 'M3 4h18v12H3zM8 20h8M12 16v4',
  warn: 'M12 3l10 18H2zM12 10v5M12 18v.01',
  arrow: 'M4 12h15M13 6l6 6-6 6',
  loop: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7',
  hand: 'M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-12.5 4.3L2.5 15a1.5 1.5 0 0 1 2.3-1.9L8 16',
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 2',
  terminal: 'M3 4h18v16H3zM7 9l3 3-3 3M12 15h5',
  crown: 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z',
  plus: 'M12 5v14M5 12h14',
};
export const Icon: React.FC<{ n: string; size?: number; color?: string; w?: number }> = ({ n, size = 28, color = '#fff', w = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
    <path d={IC[n] ?? IC.star} />
  </svg>
);

// ---------------- brand logos (simple-icons, CC0) ----------------
const P = {
  claude: 'm4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z',
  gemini: 'M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81',
  openai: 'M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z',
};
export type Brand = 'claude' | 'codex' | 'gemini' | 'gpt';
export const BRAND: Record<Brand, { name: string; color: string; path: string }> = {
  claude: { name: 'Claude', color: '#D97757', path: P.claude },
  codex: { name: 'Codex', color: '#ffffff', path: P.openai },
  gpt: { name: 'GPT', color: '#ffffff', path: P.openai },
  gemini: { name: 'Gemini', color: 'url(#gemgrad)', path: P.gemini },
};
export const Logo: React.FC<{ b: Brand; size?: number }> = ({ b, size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none', overflow: 'visible' }}>
    <defs>
      <linearGradient id="gemgrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#4F8BFF" />
        <stop offset="0.55" stopColor="#9B72CB" />
        <stop offset="1" stopColor="#E9737E" />
      </linearGradient>
    </defs>
    <path d={BRAND[b].path} fill={BRAND[b].color} />
  </svg>
);
/** glass tile holding a logo, slight 3D */
export const LogoTile: React.FC<{ b: Brand; size?: number; glow?: number; style?: React.CSSProperties }> = ({ b, size = 120, glow = 0.5, style }) => {
  const c = b === 'claude' ? '217,119,87' : b === 'gemini' ? '120,130,255' : '255,255,255';
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.26, background: 'linear-gradient(150deg, rgba(60,60,64,0.95), rgba(22,22,24,0.95))', border: `1.5px solid rgba(255,255,255,0.14)`, boxShadow: `0 ${size * 0.15}px ${size * 0.4}px rgba(0,0,0,.55), 0 0 ${size * 0.5}px rgba(${c},${0.28 * glow}), inset 0 1px 0 rgba(255,255,255,.18)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', ...style }}>
      <Logo b={b} size={size * 0.52} />
    </div>
  );
};

// ---------------- red prohibition sign: blinks in, then keeps a pulsing glow ----------------
export const RED = '#FF3B30';
export const Ban: React.FC<{ t: number; at: number; size?: number; style?: React.CSSProperties }> = ({ t, at, size = 120, style }) => {
  if (t < at) return null;
  const lt = t - at;
  const blink = lt < 0.9 ? (Math.floor(lt / 0.15) % 2 === 0 ? 1 : 0.12) : 0.82 + 0.18 * Math.sin(lt * 7);
  const pop = fx(t, at, 0.35);
  const glow = 0.5 + 0.5 * Math.sin(lt * 7);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ opacity: blink, transform: `scale(${1.35 - 0.35 * pop})`, filter: `drop-shadow(0 0 ${8 + 14 * glow}px rgba(255,59,48,.9))`, overflow: 'visible', ...style }}>
      <circle cx={50} cy={50} r={42} fill="rgba(255,59,48,.16)" stroke={RED} strokeWidth={9} />
      <line x1={21} y1={21} x2={79} y2={79} stroke={RED} strokeWidth={9} strokeLinecap="round" />
    </svg>
  );
};
````

## `src/kit/orange.tsx`

````tsx
// orange.tsx — "Orange gradient" kit: dark-brown → bright orange → cream gradient, brown glass cards,
// amber accents, real screenshots/recordings with camera push-ins + highlight boxes, big swapping keyword ticker,
// stamps, counters, a 3-monitor "AI wall", a glass-office metaphor, a phone approval mock, bilingual subtitles.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { EIO, EO, fx, lerp, ramp, rise, Icon, Logo, LogoTile, Brand } from './core';

// ---------------- palette & fonts ----------------
export const OR = '#ff6a1a';      // orange (highlight boxes, gradient band)
export const OR2 = '#FFB23F';     // amber (keywords, icons, borders)
export const SKY = '#FFD08A';     // light amber
export const CREAM = '#FFE9D8';   // secondary text
export const NAVY = '#120a06';    // page base (darkest brown)
export const GREEN = '#3ddc84';
export const RED = '#ff5a4d';
export const ZH = '"Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif';
export const EN = '"Bahnschrift","Segoe UI","Noto Sans SC",sans-serif';
export const MONO = '"Cascadia Mono","Consolas",monospace';
export const GLASS = 'linear-gradient(155deg, rgba(46,20,8,.86), rgba(20,8,4,.9))';
export const EDGE = 'rgba(255,190,120,.26)';
export const GRADIENT = 'linear-gradient(180deg, #120a06 0%, #241005 18%, #4a1806 32%, #8a2a08 44%, #e2520f 54%, #ff6a1a 58%, #ff8a3a 63%, #f9c8a0 71%, #f8ebe0 78%, #f8f3ee 100%)';
/** resolve an asset path inside /public (absolute URLs pass through) */
export const asset = (p: string) => (/^(https?:|data:)/.test(p) ? p : staticFile(p));

// ---------------- text & containers ----------------
/** wrap keywords in 【】 to colour them amber */
export const Hi: React.FC<{ s: string; color?: string }> = ({ s, color = OR2 }) => (
  <>{s.split(/(【[^】]*】)/).map((p, i) => (p.startsWith('【') ? <span key={i} style={{ color }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>))}</>
);
export const Abs: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, ...style }}>{children}</div>
);
export const Row: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 16, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap, ...style }}>{children}</div>
);
export const T: React.FC<{ s: string; size?: number; w?: number; color?: string; style?: React.CSSProperties }> = ({ s, size = 40, w = 800, color = '#fff', style }) => (
  <div style={{ fontFamily: ZH, fontWeight: w, fontSize: size, color, lineHeight: 1.3, textShadow: '0 2px 16px rgba(30,10,2,.5)', ...style }}><Hi s={s} /></div>
);
export const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; r?: number }> = ({ children, style, r = 24 }) => (
  <div style={{ background: GLASS, border: `1px solid ${EDGE}`, borderRadius: r, boxShadow: '0 30px 70px rgba(30,10,0,.45), inset 0 1px 0 rgba(255,255,255,.16)', ...style }}>{children}</div>
);
export const Pill: React.FC<{ children: React.ReactNode; icon?: string; size?: number; glass?: boolean; style?: React.CSSProperties }> = ({ children, icon, size = 28, glass, style }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.35, padding: `${size * 0.36}px ${size * 0.8}px`, borderRadius: 999, background: glass ? GLASS : 'linear-gradient(135deg, #2a1206, #120804)', border: glass ? `1px solid ${EDGE}` : `2px solid ${OR2}`, color: '#fff', fontFamily: ZH, fontWeight: 800, fontSize: size, boxShadow: glass ? '0 10px 30px rgba(30,10,0,.4)' : '0 12px 34px rgba(255,140,40,.45)', whiteSpace: 'nowrap', ...style }}>
    {icon && <Icon n={icon} size={size * 1.05} color={OR2} w={2.6} />}
    {children}
  </div>
);
export const BigNum: React.FC<{ label: string; value: React.ReactNode; sub?: string; size?: number; style?: React.CSSProperties; color?: string }> = ({ label, value, sub, size = 92, style, color = OR2 }) => (
  <Glass style={{ padding: '24px 36px 24px 44px', position: 'relative', overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', left: 0, top: 18, bottom: 18, width: 7, borderRadius: 4, background: `linear-gradient(${OR2}, ${OR})` }} />
    <div style={{ fontFamily: ZH, fontWeight: 700, fontSize: 27, color: CREAM }}>{label}</div>
    <div style={{ fontFamily: EN, fontWeight: 800, fontSize: size, color, lineHeight: 1.08, marginTop: 6, whiteSpace: 'nowrap' }}>{value}</div>
    {sub && <div style={{ fontFamily: ZH, fontWeight: 500, fontSize: 21, color: 'rgba(255,230,210,.65)', marginTop: 8 }}>{sub}</div>}
  </Glass>
);
/** orange glowing highlight box (coordinates inside its positioned parent) */
export const HBox: React.FC<{ t: number; at: number; until?: number; x: number; y: number; w: number; h: number; label?: string; r?: number; below?: boolean }> = ({ t, at, until = 1e9, x, y, w, h, label, r = 12, below }) => {
  const p = fx(t, at, 0.55) * (1 - fx(t, until, 0.4));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, border: `4px solid ${OR}`, boxShadow: `0 0 26px rgba(255,122,61,.65), inset 0 0 18px rgba(255,122,61,.18)`, opacity: p, transform: `scale(${1.08 - 0.08 * p})` }}>
      {label && <div style={{ position: 'absolute', left: -4, [below ? 'bottom' : 'top']: -50, padding: '7px 15px', borderRadius: 10, background: OR, color: '#fff', fontFamily: ZH, fontWeight: 800, fontSize: 24, whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(255,110,50,.4)' } as React.CSSProperties}>{label}</div>}
    </div>
  );
};
/** white rounded frame around a screenshot / recording */
export const Frame: React.FC<{ w: number; h: number; children: React.ReactNode; style?: React.CSSProperties; label?: string }> = ({ w, h, children, style, label }) => (
  <div style={{ width: w, height: h, borderRadius: 20, padding: 8, background: 'rgba(255,255,255,.92)', boxShadow: '0 50px 100px rgba(4,14,36,.55), 0 0 0 1px rgba(255,255,255,.6)', position: 'relative', ...style }}>
    <div style={{ width: '100%', height: '100%', borderRadius: 13, overflow: 'hidden', position: 'relative', background: '#f7f7f8' }}>{children}</div>
    {label && <div style={{ position: 'absolute', left: 22, bottom: 22, padding: '8px 16px', borderRadius: 11, background: 'rgba(30,12,4,.9)', color: '#fff', fontFamily: ZH, fontWeight: 700, fontSize: 21 }}>{label}</div>}
  </div>
);

// ---------------- background & subtitles ----------------
export const Backdrop: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: GRADIENT, overflow: 'hidden' }}>
    <AbsoluteFill style={{ background: `radial-gradient(1100px 420px at ${50 + 14 * Math.sin(t * 0.09)}% 56%, rgba(255,200,120,.22), transparent 70%)` }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 30%, transparent 55%, rgba(10,4,2,.35) 100%)' }} />
  </AbsoluteFill>
);
export type SubT = { start: number; end: number; zh: string; en: string };
export const Subtitles: React.FC<{ t: number; subs: SubT[] }> = ({ t, subs }) => {
  const s = subs.find((x) => t >= x.start && t < x.end);
  if (!s) return null;
  const o = Math.min(ramp(t, s.start, s.start + 0.18, 0, 1, EIO), 1 - ramp(t, s.end - 0.12, s.end, 0, 1, EIO));
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 38, display: 'flex', justifyContent: 'center', opacity: o, zIndex: 90 }}>
      <div style={{ padding: '12px 34px 12px', borderRadius: 18, background: 'rgba(24,9,3,.62)', textAlign: 'center', boxShadow: '0 10px 30px rgba(30,10,0,.25)' }}>
        <div style={{ fontFamily: ZH, fontWeight: 800, fontSize: 46, color: '#fff', letterSpacing: '0.04em' }}><Hi s={s.zh} /></div>
        <div style={{ fontFamily: EN, fontWeight: 600, fontSize: 22, color: 'rgba(255,235,220,.82)', marginTop: 2 }}>{s.en}</div>
      </div>
    </div>
  );
};

// ---------------- scene wrapper: 3D push-in, per-subtitle camera "beat", dissolve forward ----------------
const BEATS: [number, number, number][] = [[0, 0, 1], [-12, 5, 1.014], [10, -6, 1.024], [-6, -4, 1.008], [12, 6, 1.018], [-10, -2, 1.012]];
export const beatAt = (t: number, a: number, b: number, subs: SubT[]) => {
  const idx = subs.filter((s) => s.start >= a - 0.05 && s.start <= Math.min(t, b)).map((s) => s.start);
  let c = { x: 0, y: 0, s: 1 };
  idx.forEach((st, i) => { const [x, y, s] = BEATS[(i + 1) % BEATS.length]; const p = fx(t, st, 1.1, EIO); c = { x: lerp(c.x, x, p), y: lerp(c.y, y, p), s: lerp(c.s, s, p) }; });
  return c;
};
export const Scene: React.FC<{ t: number; a: number; b: number; subs: SubT[]; children: React.ReactNode }> = ({ t, a, b, subs, children }) => {
  if (t < a - 0.02 || t > b + 0.85) return null;
  const pin = a === 0 ? 1 : fx(t, a, 1.0);
  const pout = ramp(t, b, b + 0.8, 0, 1, EIO);
  const bt = beatAt(t, a, b, subs);
  return (
    <AbsoluteFill style={{ opacity: pin * (1 - pout), transform: `perspective(1800px) translateZ(${-170 * (1 - pin) + 230 * pout}px) rotateX(${4 * (1 - pin) - 2 * pout}deg)`, filter: pout > 0.01 ? `blur(${pout * 8}px)` : pin < 0.99 ? `blur(${(1 - pin) * 6}px)` : undefined }}>
      <AbsoluteFill style={{ transform: `translate(${bt.x}px, ${bt.y}px) scale(${bt.s})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
/** sub-phase inside a scene: fades in at a, out at b */
export const Ph: React.FC<{ t: number; a: number; b?: number; children: React.ReactNode }> = ({ t, a, b = 1e9, children }) => {
  const o = fx(t, a, 0.6) * (1 - fx(t, b, 0.6));
  if (o <= 0.001) return null;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// ---------------- footage with camera push-ins ----------------
export type Key = { at: number; x: number; y: number; s: number };
export const cam = (t: number, base: { x: number; y: number; s: number }, keys: Key[], dur = 1.0) => {
  let c = { ...base };
  for (const k of keys) { const p = fx(t, k.at, dur, EIO); c = { x: lerp(c.x, k.x, p), y: lerp(c.y, k.y, p), s: lerp(c.s, k.s, p) }; }
  return c;
};
export type Box = { at: number; until?: number; x: number; y: number; w: number; h: number; label?: string; below?: boolean };
/**
 * Shot = a screenshot and/or screen recording inside a white frame.
 * All coordinates (crop, focus keys, boxes) are in SOURCE pixels (srcW × srcH), so you can read them straight
 * off the original screenshot. `crop` picks the visible region, `focus` keys push the camera onto a point.
 */
export const Shot: React.FC<{
  t: number; width: number; img?: string; video?: string; at?: number; from?: number; rate?: number; srcW?: number; srcH?: number;
  crop?: { x: number; y: number; w: number; h: number }; focus?: Key[]; boxes?: Box[];
}> = ({ t, width, img, video, at = 0, from = 0, rate = 1, srcW = 1920, srcH = 1080, crop, focus = [], boxes = [] }) => {
  const c0 = crop ?? { x: 0, y: 0, w: srcW, h: srcH };
  const k = width / c0.w, H = c0.h * k;
  const c = cam(t, { x: c0.x + c0.w / 2, y: c0.y + c0.h / 2, s: 1 }, focus);
  const px = (c.x - c0.x) * k, py = (c.y - c0.y) * k;
  return (
    <Frame w={width + 16} h={H + 16}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width, height: H, transformOrigin: '0 0', transform: `translate(${width / 2 - px * c.s}px, ${H / 2 - py * c.s}px) scale(${c.s})` }}>
          <div style={{ position: 'absolute', left: -c0.x * k, top: -c0.y * k, width: srcW * k, height: srcH * k }}>
            {img && <Img src={asset(img)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />}
            {video && (
              <Sequence from={Math.round(at * 30)} layout="none">
                <OffthreadVideo src={asset(video)} startFrom={Math.round(from * 30)} playbackRate={rate} muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
              </Sequence>
            )}
          </div>
          {boxes.map((b, i) => <HBox key={i} t={t} at={b.at} until={b.until} x={(b.x - c0.x) * k} y={(b.y - c0.y) * k} w={b.w * k} h={b.h * k} label={b.label} below={b.below} />)}
        </div>
      </div>
    </Frame>
  );
};
/** plain clip that fills its parent (used inside monitors/booths) */
export const Clip: React.FC<{ src: string; at: number; from?: number; rate?: number; fit?: 'cover' | 'contain' }> = ({ src, at, from = 0, rate = 1, fit = 'cover' }) => (
  <div style={{ position: 'absolute', inset: 0 }}>
    <Sequence from={Math.round(at * 30)} layout="none">
      <OffthreadVideo src={asset(src)} startFrom={Math.round(from * 30)} playbackRate={rate} muted style={{ width: '100%', height: '100%', objectFit: fit, objectPosition: 'top' }} />
    </Sequence>
  </div>
);
export const Src: React.FC<{ s: string; t: number; at: number }> = ({ s, t, at }) => (
  <div style={{ opacity: fx(t, at, 0.6), fontFamily: ZH, fontSize: 19, color: 'rgba(255,236,222,.88)', textShadow: '0 1px 6px rgba(30,10,2,.6)', marginTop: 10 }}>来源：{s}</div>
);
export const RecTag: React.FC<{ t: number; at: number; s: string }> = ({ t, at, s }) => (
  <div style={{ opacity: fx(t, at, 0.5), marginTop: 12 }}><Pill glass icon="video" size={22}>{s}</Pill></div>
);

// ---------------- headline pieces ----------------
export const Title: React.FC<{ t: number; at: number; s: string; n?: string }> = ({ t, at, s, n }) => (
  <Abs x={92} y={60} style={rise(t, at, { dy: 18 })}>
    <Row gap={18}>
      {n && <div style={{ width: 74, height: 74, borderRadius: 22, background: `linear-gradient(135deg, ${OR2}, ${OR})`, color: '#fff', fontFamily: EN, fontWeight: 800, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(255,110,50,.4)' }}>{n}</div>}
      <Glass r={18} style={{ padding: '12px 26px' }}><T s={s} size={42} w={900} /></Glass>
    </Row>
  </Abs>
);
/** pill that slams in with a slight rotation */
export const Stamp: React.FC<{ t: number; at: number; children: React.ReactNode; rot?: number; red?: boolean; size?: number; icon?: string; glass?: boolean }> = ({ t, at, children, rot = -6, red, size = 40, icon, glass }) => {
  const p = fx(t, at, 0.35);
  if (p <= 0) return null;
  return <div style={{ opacity: p, transform: `rotate(${rot}deg) scale(${1.5 - 0.5 * p})` }}><Pill glass={glass} icon={icon} size={size} style={red ? { background: 'linear-gradient(135deg,#ff6a4d,#e8401f)' } : undefined}>{children}</Pill></div>;
};
export const Card: React.FC<{ t: number; at: number; icon?: string; s: string; sub?: string; w?: number; size?: number; color?: string; children?: React.ReactNode }> = ({ t, at, icon, s, sub, w = 480, size = 34, color = OR2, children }) => (
  <div style={rise(t, at, { dy: 22 })}>
    <Glass r={20} style={{ width: w, padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
      {icon && <div style={{ width: 62, height: 62, borderRadius: 18, background: 'rgba(255,122,61,.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n={icon} size={36} color={color} /></div>}
      <div style={{ flex: 1 }}><T s={s} size={size} w={900} />{sub && <T s={sub} size={size * 0.62} w={500} color={CREAM} />}</div>
      {children}
    </Glass>
  </div>
);
export const Counter: React.FC<{ t: number; at: number; dur: number; to: number; from?: number; fmt?: (n: number) => string; size?: number; color?: string }> = ({ t, at, dur, to, from = 0, fmt = (n) => String(Math.round(n)), size = 60, color = OR2 }) => (
  <span style={{ fontFamily: EN, fontWeight: 800, fontSize: size, color }}>{fmt(lerp(from, to, fx(t, at, dur, EIO)))}</span>
);
/** big keyword card that swaps on each beat (pop + cream flash) — the main "new content every ~1s" tool */
export const Ticker: React.FC<{ t: number; items: [string, number, string?][]; x?: number; y?: number; w?: number; size?: number; until?: number }> = ({ t, items, x = 560, y = 700, w = 800, size = 64, until = 1e9 }) => {
  const cur = [...items].reverse().find(([, at]) => t >= at);
  if (!cur || t > until + 0.5) return null;
  const [s, at, ic] = cur;
  const p = fx(t, at, 0.45);
  return (
    <Abs x={x} y={y} style={{ width: w, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 2) * (1 - fx(t, until, 0.4)), transform: `perspective(900px) rotateX(${(1 - p) * -50}deg) scale(${1.25 - 0.25 * p})` }}>
      <Glass r={24} style={{ padding: '16px 38px', display: 'flex', alignItems: 'center', gap: 18, border: `2px solid ${OR2}`, boxShadow: `0 0 ${40 + 60 * (1 - p)}px rgba(255,178,63,${0.35 + 0.5 * (1 - p)})`, background: `linear-gradient(135deg, rgba(255,243,224,${0.95 * (1 - p)}), rgba(24,10,4,.92))` }}>
        {ic && <Icon n={ic} size={size * 0.8} color={OR2} />}
        <T s={s} size={size} w={900} />
      </Glass>
    </Abs>
  );
};
export const Chips: React.FC<{ t: number; items: [string, number, string?][]; size?: number; dir?: 'row' | 'column'; gap?: number }> = ({ t, items, size = 30, dir = 'row', gap = 14 }) => (
  <div style={{ display: 'flex', flexDirection: dir, gap, flexWrap: 'wrap' }}>
    {items.map(([s, at, ic]) => <div key={s} style={rise(t, at, { dy: 16 })}><Pill glass icon={ic} size={size}>{s}</Pill></div>)}
  </div>
);
/** little items flying along an arc (coins, clipboard chips, …) */
export const Flyers: React.FC<{ t: number; at: number; until: number; x0: number; x1: number; y: number; n?: number; children: (i: number) => React.ReactNode }> = ({ t, at, until, x0, x1, y, n = 6, children }) => (
  <>{t > at && t < until + 1 && Array.from({ length: n }, (_, i) => {
    const q = ((t - at) * 0.8 + i / n) % 1;
    return <Abs key={i} x={lerp(x0, x1, q)} y={y - Math.sin(q * Math.PI) * 80} style={{ opacity: Math.sin(q * Math.PI) * (1 - fx(t, until, 0.6)) }}>{children(i)}</Abs>;
  })}</>
);

// ---------------- the AI wall: three monitors with real recordings + live timers ----------------
export type Mon = { logo: Brand; name: string; task: string; src: string; poster?: string; from?: number; done?: number; elapsed?: number; reveal?: boolean };
export const Monitor: React.FC<{ t: number; m: Mon; at: number; w?: number }> = ({ t, m, at, w = 540 }) => {
  const h = w * 0.9;
  const sec = Math.max(0, Math.floor((m.elapsed ?? 0) + (t - at)));
  const isDone = t > (m.done ?? 1e9);
  const rv = m.reveal ? fx(t, at, 3.2, (x: number) => x) : 1;
  return (
    <Glass r={22} style={{ width: w, padding: 12, border: `1px solid ${isDone ? 'rgba(61,220,132,.6)' : EDGE}` }}>
      <Row gap={10} style={{ padding: '2px 6px 10px' }}>
        <Logo b={m.logo} size={28} />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 22, color: '#fff', whiteSpace: 'nowrap' }}>{m.name}</div>
          <div style={{ fontFamily: ZH, fontSize: 16, color: CREAM }}>{m.task}</div>
        </div>
        <span style={{ padding: '4px 10px', borderRadius: 999, background: isDone ? 'rgba(61,220,132,.2)' : 'rgba(255,122,61,.2)', color: isDone ? GREEN : OR2, fontFamily: ZH, fontWeight: 800, fontSize: 16 }}>
          {isDone ? '✓ 完成' : `● 运行中 ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`}
        </span>
      </Row>
      <div style={{ width: w - 24, height: h, borderRadius: 12, overflow: 'hidden', position: 'relative', background: '#fbfbfc' }}>
        {m.poster && <Img src={asset(m.poster)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />}
        <Clip src={m.src} at={at} from={m.from ?? 0} />
        {m.reveal && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: `${12 + rv * 88}%`, background: 'linear-gradient(180deg, rgba(251,251,252,.0), #fbfbfc 12%)' }} />}
        {m.reveal && rv < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: `${12 + rv * 88}%`, height: 3, background: OR2, boxShadow: `0 0 14px ${OR2}` }} />}
      </div>
    </Glass>
  );
};
export const Wall: React.FC<{ t: number; at: number; mons: Mon[]; w?: number; y?: number }> = ({ t, at, mons, w = 540, y = 200 }) => (
  <>
    {mons.map((m, i) => {
      const p = fx(t, at + i * 0.35, 0.9, EIO);
      const ry = (1 - i) * 16;
      return (
        <Abs key={i} x={960 - w * 1.5 - 40 + i * (w + 40)} y={y + (i === 1 ? -20 : 10)} style={{ opacity: p, transform: `perspective(1600px) rotateY(${ry + (1 - p) * 60 * (1 - i || 1)}deg) translateZ(${i === 1 ? 60 : 0}px) translateY(${(1 - p) * 60 + Math.sin(t * 1.1 + i) * 5}px)` }}>
          <Monitor t={t} m={m} at={at + i * 0.35} w={w} />
        </Abs>
      );
    })}
  </>
);

// ---------------- metaphor: dark doors → glass office ----------------
export const Doors: React.FC<{ t: number; logos: Brand[]; openAt: number; knockAt?: number; knockText?: string }> = ({ t, logos, openAt, knockAt, knockText = '咚咚 · 进度？' }) => {
  const open = fx(t, openAt, 0.8, EIO);
  return (
    <>
      {logos.map((b, i) => {
        const a = (knockAt ?? 1e9) + i * 0.6;
        const kx = t > a && t < a + 0.5 ? Math.sin((t - a) * 50) * 6 : 0;
        return (
          <Abs key={i} x={250 + i * 520} y={290} style={{ ...rise(t, openAt - 4.4 + i * 0.5, { dy: 40 }), transform: `translateX(${kx}px)` }}>
            <div style={{ width: 380, height: 480, perspective: 1200, position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: '24px 24px 6px 6px', background: 'linear-gradient(180deg,#fff3e6,#ffd2a8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><LogoTile b={b} size={130} glow={1} /></div>
              <div style={{ position: 'absolute', inset: 0, borderRadius: '24px 24px 6px 6px', background: 'linear-gradient(180deg,#141a28,#05070c)', border: '2px solid rgba(255,255,255,.12)', transformOrigin: 'left', transform: `rotateY(${-100 * open}deg)`, boxShadow: '0 40px 80px rgba(0,0,0,.5)' }}>
                <div style={{ position: 'absolute', right: 34, top: 230, width: 16, height: 16, borderRadius: 16, background: '#9aa3b5' }} />
              </div>
              {knockAt !== undefined && <div style={{ position: 'absolute', left: -40, top: 150, zIndex: 2 }}><Stamp t={t} at={a} size={24} rot={-8} glass>{knockText}</Stamp></div>}
            </div>
          </Abs>
        );
      })}
    </>
  );
};
export const GlassOffice: React.FC<{ t: number; at: number; booths: Mon[]; sign?: string }> = ({ t, at, booths, sign = '【透明办公室】' }) => {
  const fly = fx(t, at, 1.1, EIO);
  return (
    <AbsoluteFill style={{ transform: `scale(${1.6 - 0.6 * fly})`, transformOrigin: '50% 55%', opacity: Math.min(1, fly * 1.6) }}>
      <div style={{ position: 'absolute', left: -300, right: -300, top: 640, height: 520, transform: 'perspective(800px) rotateX(62deg)', backgroundImage: 'linear-gradient(rgba(255,220,180,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,220,180,.35) 1px, transparent 1px)', backgroundSize: '90px 90px', maskImage: 'linear-gradient(to top, #000 20%, transparent 95%)' }} />
      <Abs x={0} y={70} style={{ width: 1920, display: 'flex', justifyContent: 'center', ...rise(t, at + 0.3, { dy: -20 }) }}>
        <Glass r={22} style={{ padding: '14px 40px', display: 'flex', alignItems: 'center', gap: 18, border: `2px solid ${OR2}`, boxShadow: '0 0 50px rgba(255,178,63,.35)' }}>
          <Icon n="monitor" size={46} color={OR2} /><T s={sign} size={52} w={900} />
        </Glass>
      </Abs>
      {booths.map((m, i) => {
        const p = fx(t, at + 0.35 + i * 0.3, 0.9, EIO);
        const working = t > at + 1.0 + i * 0.45;
        const sweep = ((t - at) * 40 + i * 20) % 200;
        return (
          <Abs key={i} x={150 + i * 560} y={230} style={{ opacity: p, transform: `perspective(1600px) rotateY(${(1 - i) * 14}deg) translateY(${(1 - p) * 80}px)` }}>
            <div style={{ width: 500, height: 540, borderRadius: 26, position: 'relative', background: 'linear-gradient(150deg, rgba(255,255,255,.22), rgba(255,255,255,.06) 45%, rgba(255,255,255,.16))', border: '2px solid rgba(255,245,230,.7)', boxShadow: '0 40px 90px rgba(40,10,0,.45), inset 0 0 60px rgba(255,255,255,.12)', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 64, display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', background: 'rgba(24,10,4,.55)' }}>
                <LogoTile b={m.logo} size={44} glow={0.6} />
                <div style={{ flex: 1 }}><div style={{ fontFamily: EN, fontWeight: 800, fontSize: 22, color: '#fff' }}>{m.name}</div><div style={{ fontFamily: ZH, fontSize: 15, color: CREAM }}>{m.task}</div></div>
                <span style={{ opacity: working ? 1 : 0, padding: '4px 10px', borderRadius: 999, background: 'rgba(61,220,132,.2)', color: GREEN, fontFamily: ZH, fontWeight: 800, fontSize: 15 }}>● 正在干活</span>
              </div>
              <div style={{ position: 'absolute', left: 22, right: 22, top: 84, height: 330, borderRadius: 12, overflow: 'hidden', background: '#fbfbfc', boxShadow: '0 10px 30px rgba(0,0,0,.25)' }}>
                {m.poster && <Img src={asset(m.poster)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />}
                <Clip src={m.src} at={at} from={m.from ?? 0} />
              </div>
              <div style={{ position: 'absolute', left: 40, right: 40, bottom: 40, height: 60, borderRadius: 14, background: 'linear-gradient(180deg, rgba(60,26,10,.85), rgba(30,12,4,.9))', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                <Icon n="code" size={26} color={OR2} /><span style={{ fontFamily: ZH, fontWeight: 800, fontSize: 20, color: '#fff' }}>工位 {i + 1}</span>
              </div>
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${sweep - 60}%, rgba(255,255,255,.28) ${sweep - 50}%, transparent ${sweep - 40}%)`, pointerEvents: 'none' }} />
            </div>
          </Abs>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------- phone with an approval notification (UI mock) ----------------
export const Phone: React.FC<{ t: number; notifyAt: number; tapAt: number; ry?: number; scale?: number; app?: string; title?: string; done?: string; cmd?: string; tasks?: string[] }> = ({ t, notifyAt, tapAt, ry = -18, scale = 1, app = 'My Agent', title = '智能体需要你批准', done = '✓ 已批准，继续执行', cmd = 'npm run build', tasks = ['任务 A', '任务 B', '任务 C'] }) => {
  const n = fx(t, notifyAt, 0.6);
  const tapped = t > tapAt;
  const tp = fx(t, tapAt, 0.4);
  const sh = t > notifyAt + 0.3 && t < notifyAt + 0.9 ? Math.sin((t - notifyAt) * 70) * 6 * (1 - (t - notifyAt - 0.3) / 0.6) : 0;
  return (
    <div style={{ transform: `perspective(1400px) rotateY(${ry + Math.sin(t * 0.5) * 4}deg) rotateX(6deg) scale(${scale}) translateX(${sh}px)`, transformOrigin: 'center' }}>
      <div style={{ width: 330, height: 670, borderRadius: 52, background: 'linear-gradient(150deg,#2b2f3a,#0d0f14)', padding: 12, boxShadow: '0 50px 90px rgba(4,12,30,.6), inset 0 0 0 2px rgba(255,255,255,.18)' }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 42, overflow: 'hidden', position: 'relative', background: 'linear-gradient(180deg,#2a1206,#120804)' }}>
          <div style={{ position: 'absolute', left: '50%', top: 10, width: 100, height: 28, marginLeft: -50, borderRadius: 20, background: '#000' }} />
          <div style={{ position: 'absolute', left: 24, top: 60, fontFamily: EN, fontWeight: 300, fontSize: 64, color: '#fff' }}>21:08</div>
          <div style={{ position: 'absolute', left: 14, right: 14, top: 200, padding: 14, borderRadius: 20, background: 'rgba(255,255,255,.12)' }}>
            <Row gap={8}><span style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, color: '#fff' }}>{app}</span><span style={{ fontFamily: ZH, fontSize: 13, color: 'rgba(255,255,255,.6)' }}>· {tasks.length} 个智能体</span></Row>
            {tasks.map((s, i) => {
              const p = Math.min(1, Math.max(0, (t - notifyAt + 6 - i * 1.2) / 6));
              return <div key={s} style={{ marginTop: 8 }}><Row gap={6}><span style={{ fontFamily: ZH, fontSize: 13, color: '#ffeede', flex: 1 }}>{s}</span><span style={{ fontFamily: EN, fontSize: 12, color: p >= 1 ? GREEN : OR2 }}>{p >= 1 ? '✓' : Math.round(p * 100) + '%'}</span></Row><div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,.15)', marginTop: 4 }}><div style={{ width: `${p * 100}%`, height: '100%', borderRadius: 2, background: p >= 1 ? GREEN : OR2 }} /></div></div>;
            })}
          </div>
          <div style={{ position: 'absolute', left: 12, right: 12, top: 30 + (1 - n) * -140, opacity: n, padding: 14, borderRadius: 22, background: 'rgba(250,250,255,.97)', boxShadow: '0 12px 30px rgba(0,0,0,.35)' }}>
            <Row gap={8}><div style={{ width: 26, height: 26, borderRadius: 7, background: '#111', color: '#fff', fontFamily: EN, fontWeight: 900, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>AI</div><span style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, color: '#14213d' }}>{app}</span><span style={{ marginLeft: 'auto', fontFamily: ZH, fontSize: 12, color: '#777' }}>现在</span></Row>
            <div style={{ fontFamily: ZH, fontWeight: 800, fontSize: 17, color: '#14213d', marginTop: 8 }}>{tapped ? done : title}</div>
            <div style={{ fontFamily: MONO, fontSize: 13, color: '#555', marginTop: 4 }}>{cmd}</div>
            {!tapped && <Row gap={8} style={{ marginTop: 10 }}><span style={{ flex: 1, textAlign: 'center', padding: '7px 0', borderRadius: 10, background: '#eee', fontFamily: ZH, fontSize: 14 }}>拒绝</span><span style={{ flex: 1, textAlign: 'center', padding: '7px 0', borderRadius: 10, background: OR, color: '#fff', fontFamily: ZH, fontWeight: 800, fontSize: 14 }}>批准</span></Row>}
          </div>
          {t > tapAt - 0.4 && t < tapAt + 0.6 && <div style={{ position: 'absolute', left: 208, top: 146, width: 44, height: 44, borderRadius: 44, background: 'rgba(255,255,255,.55)', border: `3px solid ${OR2}`, transform: `scale(${0.6 + tp * 1.4})`, opacity: 1 - tp }} />}
        </div>
      </div>
    </div>
  );
};
export { EO };
````

## `src/kit/checker.tsx`

````tsx
// checker.tsx — "kinetic collage" kit: dark checker bg, kinetic display type, tip tags, 3D cards, card floods,
// chat bubbles, counters, stickers, emoji, pixel shades, CRT TVs, stop-motion paper, terminal, click ripples, subtitles.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, random, Sequence } from 'remotion';
import { EIO, EO, ramp } from './core';


export const GREEN = '#3EE83A';
export const ORANGE = '#FF6A00';
export const BLUE = '#0B2BD8';
export const RED = '#E8231C';
export const YEL = '#FFC21A';
export const PAPER = '#F4F1EA';
export const INK = '#0b0b0b';
export const DISP = 'Impact, "Haettenschweiler", "Anton", "Arial Narrow", sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';
export const ZH = '"Noto Sans SC","Microsoft YaHei","PingFang SC","Source Han Sans SC",sans-serif';
export const EN = '"Segoe UI","Bahnschrift","Inter",sans-serif';
export const MONO = '"Cascadia Mono","Consolas",monospace';

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const fx = (t: number, at: number, dur = 0.6, e = EO) => ramp(t, at, at + dur, 0, 1, e);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** elastic pop 0→1 with overshoot */
export const pop = (t: number, at: number, dur = 0.45) => {
  const p = clamp01((t - at) / dur);
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  const c1 = 2.1, c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
/** stop-motion time: quantised to 12 fps */
export const stepT = (t: number, fps = 12) => Math.floor(t * fps) / fps;
export const vis = (t: number, a: number, b = 1e9) => t >= a - 0.001 && t < b;

// ---------------- background: dark checker + corner labels ----------------
export const Checker: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <AbsoluteFill style={{ backgroundImage: 'repeating-conic-gradient(#111 0 25%, #000 0 50%)', backgroundSize: '38px 38px' }} />
  </AbsoluteFill>
);
export const Corners: React.FC<{ left: string; right: string }> = ({ left, right }) => (
  <>
    <div style={{ position: 'absolute', left: 34, top: 22, fontFamily: EN, fontWeight: 800, fontSize: 22, color: '#fff', letterSpacing: '0.04em' }}>{left}</div>
    <div style={{ position: 'absolute', right: 34, top: 22, fontFamily: ZH, fontWeight: 800, fontSize: 22, color: '#fff' }}>{right}</div>
  </>
);

// ---------------- motion-blur svg filters ----------------
export const BlurDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <defs>
      {[8, 20, 40, 70].map((d) => (
        <filter key={'x' + d} id={'mbx' + d} x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation={`${d} 0`} /></filter>
      ))}
      {[8, 20, 40, 70].map((d) => (
        <filter key={'y' + d} id={'mby' + d} x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation={`0 ${d}`} /></filter>
      ))}
    </defs>
  </svg>
);
const mb = (axis: 'x' | 'y', v: number) => {
  const a = Math.abs(v);
  if (a < 3) return undefined;
  const d = a < 14 ? 8 : a < 30 ? 20 : a < 55 ? 40 : 70;
  return `url(#mb${axis}${d})`;
};

// ---------------- kinetic display type ----------------
export type KinMode = 'scatter' | 'stretch' | 'slam' | 'type';
export const Kin: React.FC<{
  t: number; at: number; lines: string[]; size: number; color?: string; font?: string; mode?: KinMode; out?: number;
  x?: number; y?: number; w?: number; align?: 'left' | 'center' | 'right'; lh?: number; seed?: string; italic?: boolean; weight?: number;
  stagger?: number; dur?: number; shadow?: boolean; track?: number; colors?: string[]; z?: number;
}> = ({ t, at, lines, size, color = '#fff', font = DISP, mode = 'scatter', out = 1e9, x = 0, y = 0, w = 1920, align = 'center', lh = 0.92, seed = 'k', italic, weight = 400, stagger = 0.035, dur = 0.5, shadow = true, track = 0, colors, z = 15 }) => {
  if (t < at - 0.01 || t > out + 0.6) return null;
  let n = 0;
  return (
    <div style={{ position: 'absolute', zIndex: z, left: x, top: y, width: w, textAlign: align, fontFamily: font, fontSize: size, lineHeight: lh, color, fontWeight: weight, fontStyle: italic ? 'italic' : undefined, letterSpacing: track + 'em', whiteSpace: 'nowrap', textShadow: shadow ? '0 8px 30px rgba(0,0,0,.45)' : undefined }}>
      {lines.map((ln, li) => (
        <div key={li} style={{ color: colors?.[li] ?? color }}>
          {Array.from(ln).map((ch, ci) => {
            const k = n++;
            const r1 = random(seed + k), r2 = random(seed + k + 'b'), r3 = random(seed + k + 'c');
            const d = at + k * stagger;
            const p = clamp01((t - d) / dur);
            const e = EO(p);
            const po = clamp01((t - out - (k % 7) * 0.02) / 0.4);
            const eo = EIO(po);
            let tf = '', op = p > 0 ? 1 : 0, filter: string | undefined;
            if (mode === 'scatter') {
              const dx = (r1 - 0.5) * 900 * (1 - e), dy = (r2 - 0.5) * 520 * (1 - e), sc = lerp(0.2 + r3 * 2.4, 1, e), rot = (r1 - 0.5) * 70 * (1 - e);
              tf = `translate(${dx}px,${dy}px) scale(${sc}) rotate(${rot}deg)`;
              op = p > 0 ? Math.min(1, p * 4) : 0;
            } else if (mode === 'stretch') {
              const dy = (r1 < 0.5 ? -1 : 1) * (180 + r2 * 260) * (1 - e);
              tf = `translateY(${dy}px) scaleY(${lerp(2.6 + r3 * 2, 1, e)})`;
              filter = mb('y', (1 - e) * 60);
              op = p > 0 ? Math.min(1, p * 3) : 0;
            } else if (mode === 'slam') {
              tf = `scale(${lerp(3.2, 1, e)})`;
              filter = p < 1 ? `blur(${(1 - e) * 14}px)` : undefined;
              op = Math.min(1, p * 3);
            } else {
              op = p > 0 ? 1 : 0;
            }
            if (po > 0) { tf += ` translate(${(r2 - 0.5) * 700 * eo}px, ${(r1 - 0.5) * 400 * eo}px) scale(${1 - 0.8 * eo}) rotate(${(r3 - 0.5) * 80 * eo}deg)`; op *= 1 - eo; }
            return <span key={ci} style={{ display: 'inline-block', transform: tf, opacity: op, filter, whiteSpace: 'pre' }}>{ch}</span>;
          })}
        </div>
      ))}
    </div>
  );
};

// ---------------- tip tag: big number slam then docks top-left ----------------
export const TipTag: React.FC<{ t: number; at: number; n: string; title: string; color?: string; end: number }> = ({ t, at, n, title, color = ORANGE, end }) => {
  if (t < at || t > end + 0.4) return null;
  const dock = fx(t, at + 1.45, 0.55, EIO);
  const o = 1 - fx(t, end, 0.3);
  const s = lerp(1, 0.3, dock);
  const W = 330 + 26 + Math.max(280, Array.from(title).reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 78 : 40), 0));
  const x = lerp(960, 80 + (W * 0.3) / 2, dock), y = lerp(470, 150, dock);
  const slam = fx(t, at, 0.4);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s * lerp(2.4, 1, slam)})`, opacity: o * Math.min(1, slam * 3), filter: slam < 1 ? `blur(${(1 - slam) * 10}px)` : undefined, zIndex: 40, display: 'flex', alignItems: 'center', gap: 26 }}>
      <div style={{ fontFamily: DISP, fontSize: 330, lineHeight: 0.85, color, textShadow: '0 14px 0 rgba(0,0,0,.35)' }}>{n}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontFamily: DISP, fontSize: 70, color: '#fff', letterSpacing: '0.04em' }}>TIP {n}</div>
        <div style={{ whiteSpace: 'nowrap', fontFamily: ZH, fontWeight: 900, fontSize: 78, color: '#fff', background: color === YEL || color === GREEN ? INK : undefined, padding: color === YEL || color === GREEN ? '2px 14px' : 0, clipPath: `inset(0 ${100 - 100 * fx(t, at + 0.25, 0.5)}% 0 0)` }}>{title}</div>
      </div>
    </div>
  );
};

// ---------------- camera for footage (source px) ----------------
export type Key = { at: number; x: number; y: number; s: number; d?: number };
export const cam = (t: number, base: { x: number; y: number; s: number }, keys: Key[]) => {
  let c = { ...base };
  for (const k of keys) { const p = fx(t, k.at, k.d ?? 0.9, EIO); c = { x: lerp(c.x, k.x, p), y: lerp(c.y, k.y, p), s: lerp(c.s, k.s, p) }; }
  return c;
};
export type Box = { at: number; until?: number; x: number; y: number; w: number; h: number; label?: string; color?: string; below?: boolean };
export const HBox: React.FC<{ t: number; b: Box; k: number }> = ({ t, b, k }) => {
  if (t < b.at || t > (b.until ?? 1e9) + 0.3) return null;
  const p = fx(t, b.at, 0.35);
  const o = 1 - fx(t, b.until ?? 1e9, 0.3);
  const c = b.color ?? RED;
  return (
    <div style={{ position: 'absolute', left: b.x - 8, top: b.y - 8, width: b.w + 16, height: b.h + 16, opacity: o, transform: `scale(${lerp(1.25, 1, p)})`, transformOrigin: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, border: `${5 / k}px solid ${c}`, borderRadius: 12 / k, boxShadow: `0 0 ${20 / k}px ${c}`, clipPath: `inset(0 ${100 - 100 * p}% 0 0)` }} />
      {b.label && (
        <div style={{ position: 'absolute', left: -2 / k, [b.below ? 'top' : 'bottom']: `calc(100% + ${8 / k}px)`, background: c, color: '#fff', fontFamily: ZH, fontWeight: 900, fontSize: 34 / k, padding: `${4 / k}px ${16 / k}px`, borderRadius: 8 / k, whiteSpace: 'nowrap', opacity: fx(t, b.at + 0.15, 0.3), transform: `rotate(-2deg)` } as React.CSSProperties}>{b.label}</div>
      )}
    </div>
  );
};
/** real footage frame (video and/or still) shown inside w-wide window with push-in camera + boxes */
export const Screen: React.FC<{
  t: number; w: number; video?: string; img?: string; at?: number; from?: number; rate?: number; srcW?: number; srcH?: number;
  base?: { x: number; y: number; s: number }; focus?: Key[]; boxes?: Box[]; r?: number; children?: React.ReactNode; until?: number; h?: number;
}> = ({ t, w, video, img, at = 0, from = 0, rate = 1, srcW = 1920, srcH = 1040, base, focus = [], boxes = [], r = 18, children, until, h }) => {
  const k = w / srcW;
  const H = h ?? srcH * k;
  const c = cam(t, base ?? { x: srcW / 2, y: (h ? h / k : srcH) / 2, s: 1 }, focus);
  return (
    <div style={{ width: w, height: H, position: 'relative', overflow: 'hidden', borderRadius: r, background: '#fff' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: srcW * k, height: srcH * k, transformOrigin: '0 0', transform: `translate(${w / 2 - c.x * k * c.s}px, ${H / 2 - c.y * k * c.s}px) scale(${c.s})` }}>
        {img && <Img src={img} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />}
        {video && (
          <Sequence from={Math.round(at * 30)} durationInFrames={until ? Math.max(1, Math.round((until - at) * 30)) : undefined} layout="none">
            <OffthreadVideo src={video} startFrom={Math.max(0, Math.round(from * 30))} playbackRate={rate} muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
          </Sequence>
        )}
        <div style={{ position: 'absolute', left: 0, top: 0, width: srcW, height: srcH, transformOrigin: '0 0', transform: `scale(${k})` }}>
          {boxes.map((b, i) => <HBox key={i} t={t} b={b} k={k * c.s} />)}
          {children}
        </div>
      </div>
    </div>
  );
};

// ---------------- 3D card that flies in / out ----------------
export type Enter = 'up' | 'left' | 'right' | 'drop' | 'zoom' | 'flip' | 'none';
export const Card3D: React.FC<{
  t: number; at: number; out?: number; x: number; y: number; ry?: number; rx?: number; rz?: number; enter?: Enter; exit?: Enter; children: React.ReactNode; sway?: number; shadow?: boolean; z?: number; scale?: number;
}> = ({ t, at, out = 1e9, x, y, ry = 0, rx = 0, rz = 0, enter = 'up', exit = 'zoom', children, sway = 1, shadow = true, z = 1, scale = 1 }) => {
  if (t < at - 0.01 || t > out + 0.5) return null;
  const p = fx(t, at, 0.55);
  const q = fx(t, out, 0.4, EIO);
  let tx = 0, ty = 0, tz = 0, rY = ry, rX = rx, rZ = rz, s = scale, f: string | undefined;
  if (enter === 'up') { ty = 700 * (1 - p); rX += 35 * (1 - p); }
  if (enter === 'left') { tx = -1400 * (1 - p); rY -= 40 * (1 - p); f = mb('x', (1 - p) * 70); }
  if (enter === 'right') { tx = 1400 * (1 - p); rY += 40 * (1 - p); f = mb('x', (1 - p) * 70); }
  if (enter === 'drop') { ty = -900 * (1 - p); rZ += 18 * (1 - p); }
  if (enter === 'zoom') { tz = -900 * (1 - p); }
  if (enter === 'flip') { rY += 180 * (1 - p); }
  if (exit === 'zoom') { tz += 700 * q; }
  if (exit === 'left') { tx -= 1600 * q; rY -= 30 * q; f = q > 0 ? mb('x', q * 70) : f; }
  if (exit === 'right') { tx += 1600 * q; rY += 30 * q; f = q > 0 ? mb('x', q * 70) : f; }
  if (exit === 'drop') { ty += 1300 * q * q; rZ += 25 * q; }
  if (exit === 'up') { ty -= 1200 * q; }
  const o = Math.min(1, p * 2.5) * (exit === 'zoom' ? 1 - q : 1);
  const sw = Math.sin(t * 0.7 + x * 0.01) * 1.6 * sway;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) perspective(1800px) translate3d(${tx}px,${ty}px,${tz}px) rotateY(${rY + sw}deg) rotateX(${rX + sw * 0.4}deg) rotateZ(${rZ}deg) scale(${s})`, opacity: o, filter: f, zIndex: z }}>
      <div style={{ boxShadow: shadow ? '0 40px 90px rgba(0,0,0,.6), 0 0 0 2px rgba(255,255,255,.08)' : undefined, borderRadius: 18 }}>{children}</div>
    </div>
  );
};

// ---------------- flood of cards (transition / overwhelm) ----------------
export const Flood: React.FC<{ t: number; at: number; dur: number; out?: number; n?: number; seed?: string; render: (i: number) => React.ReactNode; cw?: number; ch?: number }> = ({ t, at, dur, out = 1e9, n = 18, seed = 'f', render, cw = 420, ch = 260 }) => {
  if (t < at || t > out + 1.2) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 30 }}>
      {Array.from({ length: n }, (_, i) => {
        const r1 = random(seed + i), r2 = random(seed + i + 'y'), r3 = random(seed + i + 'r');
        const d = at + (i / n) * dur;
        const p = fx(t, d, 0.38, EO);
        if (p <= 0) return null;
        const lx = r1 * 1920, ly = 80 + r2 * 900;
        const rot = (r3 - 0.5) * 50;
        const q = clamp01((t - out - r1 * 0.25) / 0.7);
        const fall = q * q * 1500;
        return (
          <div key={i} style={{ position: 'absolute', left: lx - cw / 2, top: ly - ch / 2 - 1100 * (1 - p) + fall, transform: `rotate(${rot + (1 - p) * 40 + q * 30}deg) scale(${lerp(1.3, 1, p)})`, width: cw, height: ch, filter: p < 0.9 ? mb('y', (1 - p) * 60) : undefined }}>
            {render(i)}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
export const LabelCard: React.FC<{ title: string; sub?: string; color?: string; w?: number; h?: number; dark?: boolean }> = ({ title, sub, color = '#29B6E8', w = 420, h = 260, dark }) => (
  <div style={{ width: w, height: h, borderRadius: 26, background: dark ? '#1a1a1a' : 'linear-gradient(180deg,#fff,#e9e9e9)', boxShadow: '0 20px 50px rgba(0,0,0,.55), inset 0 -6px 0 rgba(0,0,0,.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
    <div style={{ fontFamily: EN, fontWeight: 900, fontStyle: 'italic', fontSize: w * 0.13, color: dark ? '#fff' : '#111', letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>{title}</div>
    <div style={{ width: '74%', height: 2, background: dark ? '#555' : '#333', opacity: 0.6 }} />
    {sub && <div style={{ fontFamily: EN, fontStyle: 'italic', fontSize: w * 0.075, color, whiteSpace: 'nowrap' }}>{sub}</div>}
  </div>
);
export const Folder: React.FC<{ w?: number; color?: string; label?: string; children?: React.ReactNode; open?: number }> = ({ w = 420, color = ORANGE, label, children, open = 0 }) => {
  const h = w * 0.72;
  return (
    <div style={{ width: w, height: h, position: 'relative' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: w * 0.38, height: h * 0.2, background: color, borderRadius: '18px 18px 0 0', filter: 'brightness(.82)' }} />
      <div style={{ position: 'absolute', left: 0, top: h * 0.12, width: w, height: h * 0.88, background: color, borderRadius: 18, filter: 'brightness(.82)' }} />
      <div style={{ position: 'absolute', left: w * 0.06, top: h * 0.08 - open * 40, width: w * 0.88, height: h * 0.6, overflow: 'hidden', borderRadius: 10 }}>{children}</div>
      <div style={{ position: 'absolute', left: 0, top: h * 0.3, width: w, height: h * 0.7, background: color, borderRadius: 18, boxShadow: '0 -6px 20px rgba(0,0,0,.25)', transformOrigin: 'bottom', transform: `perspective(800px) rotateX(${-open * 25}deg)` }}>
        {label && <div style={{ position: 'absolute', left: 22, bottom: 16, fontFamily: EN, fontWeight: 800, fontSize: w * 0.05, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ width: w * 0.04, height: w * 0.04, borderRadius: '50%', background: GREEN, display: 'inline-block' }} />{label}</div>}
      </div>
    </div>
  );
};

// ---------------- chat bubble ----------------
export const Bubble: React.FC<{ t: number; at: number; text: string; color?: 'blue' | 'green' | 'white'; size?: number; tail?: 'left' | 'right'; out?: number; maxW?: number }> = ({ t, at, text, color = 'blue', size = 52, tail = 'left', out = 1e9, maxW = 900 }) => {
  if (t < at || t > out + 0.3) return null;
  const p = pop(t, at, 0.5);
  const o = 1 - fx(t, out, 0.25);
  const bg = color === 'blue' ? '#1463F3' : color === 'green' ? '#25C93E' : '#fff';
  const fg = color === 'white' ? '#111' : '#fff';
  return (
    <div style={{ display: 'inline-block', position: 'relative', transform: `scale(${p})`, transformOrigin: tail === 'left' ? 'bottom left' : 'bottom right', opacity: o }}>
      <div style={{ background: bg, color: fg, fontFamily: ZH, fontWeight: 900, fontSize: size, padding: `${size * 0.32}px ${size * 0.6}px`, borderRadius: size * 0.9, maxWidth: maxW, boxShadow: '0 16px 40px rgba(0,0,0,.45)', lineHeight: 1.2 }}>{text}</div>
      <div style={{ position: 'absolute', bottom: -4, [tail]: 6, width: size * 0.6, height: size * 0.6, background: bg, borderRadius: tail === 'left' ? '0 0 0 100%' : '0 0 100% 0', transform: tail === 'left' ? 'skewX(20deg)' : 'skewX(-20deg)', zIndex: -1 } as React.CSSProperties} />
    </div>
  );
};

// ---------------- red counter "x0 → x10" ----------------
export const Counter: React.FC<{ t: number; at: number; dur: number; from: number; to: number; prefix?: string; suffix?: string; size?: number; color?: string; out?: number; decimals?: number }> = ({ t, at, dur, from, to, prefix = 'x', suffix = '', size = 260, color = RED, out = 1e9, decimals = 0 }) => {
  if (t < at || t > out + 0.3) return null;
  const p = fx(t, at, dur, EIO);
  const v = lerp(from, to, p);
  const shown = decimals ? v.toFixed(decimals) : Math.round(v).toString();
  const tick = Math.floor((t - at) * 12) % 2;
  const done = p >= 0.999;
  const b = done ? 1 + 0.12 * Math.sin(clamp01((t - at - dur) / 0.3) * Math.PI) : 1 + tick * 0.03;
  return (
    <div style={{ fontFamily: DISP, fontStyle: 'italic', fontSize: size, color, lineHeight: 0.9, transform: `scale(${b}) rotate(-4deg)`, opacity: 1 - fx(t, out, 0.3), textShadow: '0 10px 0 rgba(0,0,0,.35)', whiteSpace: 'nowrap' }}>{prefix}{shown}{suffix}</div>
  );
};

// ---------------- sticker pop ----------------
export const Sticker: React.FC<{ t: number; at: number; children: React.ReactNode; rot?: number; out?: number; size?: number; bg?: string; color?: string; pad?: number; font?: string; border?: boolean }> = ({ t, at, children, rot = -6, out = 1e9, size = 46, bg = '#fff', color = INK, pad, font = ZH, border = true }) => {
  if (t < at || t > out + 0.3) return null;
  const p = pop(t, at, 0.5);
  const o = 1 - fx(t, out, 0.25);
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, transform: `scale(${p}) rotate(${rot + 3 * Math.sin(t * 2.2 + rot)}deg)`, opacity: o, background: bg, color, fontFamily: font, fontWeight: 900, fontSize: size, padding: pad ?? `${size * 0.18}px ${size * 0.45}px`, borderRadius: size * 0.35, border: border ? `${Math.max(4, size * 0.09)}px solid #fff` : undefined, boxShadow: '0 12px 30px rgba(0,0,0,.5)', whiteSpace: 'nowrap', lineHeight: 1.1 }}>{children}</div>
  );
};
export const Emoji: React.FC<{ t: number; at: number; e: string; size?: number; rot?: number; out?: number }> = ({ t, at, e, size = 140, rot = 0, out = 1e9 }) => {
  if (t < at || t > out + 0.3) return null;
  const p = pop(t, at, 0.55);
  return <div style={{ fontSize: size, lineHeight: 1, transform: `scale(${p}) rotate(${rot + 6 * Math.sin(t * 2 + size)}deg)`, opacity: 1 - fx(t, out, 0.25), filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.5))', fontFamily: '"Segoe UI Emoji","Apple Color Emoji",sans-serif' }}>{e}</div>;
};

// ---------------- pixel "deal with it" shades ----------------
const SH = [
  '1111111111111111111111',
  '0111111111001111111110',
  '0122111111001221111110',
  '0012211110000122111100',
  '0001111100000011111000',
];
export const Shades: React.FC<{ t: number; at: number; px?: number; drop?: number }> = ({ t, at, px = 18, drop = 500 }) => {
  if (t < at) return null;
  const p = stepT(clamp01((t - at) / 0.9), 10);
  const y = -drop * (1 - p);
  return (
    <div style={{ position: 'relative', width: SH[0].length * px, height: SH.length * px, transform: `translateY(${y}px)` }}>
      {SH.flatMap((row, r) => Array.from(row).map((c, i) => c === '0' ? null : <div key={r + '-' + i} style={{ position: 'absolute', left: i * px, top: r * px, width: px, height: px, background: c === '2' ? '#fff' : '#000' }} />))}
      {p >= 1 && <div style={{ position: 'absolute', left: px * 3, top: px, width: px * 3, height: px * 3, borderRadius: '50%', background: 'radial-gradient(circle,#fff 0,rgba(255,255,255,.6) 20%,transparent 60%)', opacity: 0.5 + 0.5 * Math.sin((t - at) * 9), transform: `scale(${1 + 0.6 * Math.sin((t - at) * 9)})` }} />}
    </div>
  );
};

// ---------------- prohibition sign ----------------
export const Ban: React.FC<{ t: number; at: number; size?: number; out?: number }> = ({ t, at, size = 160, out = 1e9 }) => {
  if (t < at || t > out + 0.3) return null;
  const lt = t - at;
  const blink = lt < 0.75 ? (Math.floor(lt / 0.12) % 2 === 0 ? 1 : 0.15) : 1;
  const p = fx(t, at, 0.3);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ opacity: blink * (1 - fx(t, out, 0.25)), transform: `scale(${1.4 - 0.4 * p})`, filter: 'drop-shadow(0 0 16px rgba(232,35,28,.9))', overflow: 'visible' }}>
      <circle cx={50} cy={50} r={42} fill="rgba(232,35,28,.18)" stroke={RED} strokeWidth={10} />
      <line x1={21} y1={21} x2={79} y2={79} stroke={RED} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

// ---------------- keycap / command chip ----------------
export const Cmd: React.FC<{ t: number; at: number; s: string; size?: number; color?: string; out?: number; typed?: boolean }> = ({ t, at, s, size = 120, color = '#fff', out = 1e9, typed = true }) => {
  if (t < at || t > out + 0.3) return null;
  const n = typed ? Math.min(s.length, Math.floor((t - at) * 16) + 1) : s.length;
  const p = pop(t, at, 0.45);
  const caret = Math.floor(t * 3) % 2 === 0;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', transform: `scale(${p})`, opacity: 1 - fx(t, out, 0.25), background: '#111', border: '3px solid #333', borderRadius: size * 0.28, padding: `${size * 0.1}px ${size * 0.34}px`, boxShadow: '0 14px 0 #2a2a2a, 0 30px 60px rgba(0,0,0,.6)', fontFamily: MONO, fontWeight: 700, fontSize: size, color }}>
      <span style={{ color: ORANGE }}>{s.slice(0, 1)}</span>{s.slice(1, n)}<span style={{ opacity: caret ? 1 : 0, color: ORANGE }}>▍</span>
    </div>
  );
};

// ---------------- full-screen color field (wipe) ----------------
export const Field: React.FC<{ t: number; at: number; out: number; color: string; from?: 'left' | 'right' | 'top' | 'bottom' | 'cut'; children?: React.ReactNode }> = ({ t, at, out, color, from = 'cut', children }) => {
  if (t < at || t > out + 0.35) return null;
  const p = from === 'cut' ? 1 : fx(t, at, 0.35, EIO);
  const q = fx(t, out, 0.3, EIO);
  const clip = from === 'left' ? `inset(0 ${100 - 100 * p}% 0 ${100 * q}%)` : from === 'right' ? `inset(0 ${100 * q}% 0 ${100 - 100 * p}%)` : from === 'top' ? `inset(0 0 ${100 - 100 * p}% 0)` : from === 'bottom' ? `inset(${100 - 100 * p}% 0 ${100 * q}% 0)` : q > 0 ? `inset(0 0 ${100 * q}% 0)` : undefined;
  return <AbsoluteFill style={{ background: color, clipPath: clip, zIndex: 5 }}>{children}</AbsoluteFill>;
};
export const Flash: React.FC<{ t: number; at: number; color?: string; dur?: number }> = ({ t, at, color = '#fff', dur = 0.12 }) => {
  if (t < at || t > at + dur + 0.15) return null;
  const o = t < at + dur ? 1 : 1 - (t - at - dur) / 0.15;
  return <AbsoluteFill style={{ background: color, opacity: o, zIndex: 60 }} />;
};

// ---------------- CRT TV ----------------
export const Noise: React.FC<{ t: number; w: number; h: number; seed?: string }> = ({ t, w, h, seed = 'n' }) => {
  const f = Math.floor(t * 30);
  return (
    <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
      <filter id={'nz' + seed + f}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={f % 97} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width={w} height={h} filter={`url(#nz${seed}${f})`} />
    </svg>
  );
};
export const TV: React.FC<{ t: number; w: number; children?: React.ReactNode; label?: string; on?: number; seed?: string }> = ({ t, w, children, label, on = 0, seed = 'a' }) => {
  const h = w * 0.78, sw = w * 0.8, shh = h * 0.78;
  const pw = fx(t, on, 0.35);
  return (
    <div style={{ width: w, height: h, borderRadius: w * 0.06, background: 'linear-gradient(160deg,#3a3a3a,#161616)', boxShadow: '0 30px 60px rgba(0,0,0,.7), inset 0 2px 0 rgba(255,255,255,.12)', position: 'relative' }}>
      <div style={{ position: 'absolute', left: w * 0.05, top: h * 0.08, width: sw, height: shh, borderRadius: w * 0.07, overflow: 'hidden', background: '#111', boxShadow: 'inset 0 0 40px rgba(0,0,0,.9)' }}>
        <Noise t={t} w={sw} h={shh} seed={seed} />
        <div style={{ position: 'absolute', inset: 0, transform: `scaleY(${pw < 1 ? Math.max(0.02, pw) : 1})`, opacity: pw }}>{children}</div>
        <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 2px, transparent 2px 4px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,.08), transparent 60%), radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,.55) 100%)' }} />
      </div>
      <div style={{ position: 'absolute', right: w * 0.035, top: h * 0.14, display: 'flex', flexDirection: 'column', gap: w * 0.035 }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: w * 0.06, height: w * 0.06, borderRadius: '50%', background: '#555', boxShadow: 'inset 0 -3px 0 #222' }} />)}
      </div>
      {label && <div style={{ position: 'absolute', left: w * 0.05, bottom: h * 0.025, fontFamily: MONO, fontSize: w * 0.045, color: GREEN, fontWeight: 700 }}>{label}</div>}
    </div>
  );
};

// ---------------- stop-motion cutting mat + paper ----------------
export const Mat: React.FC = () => (
  <AbsoluteFill style={{ background: '#1d5b44', backgroundImage: 'linear-gradient(rgba(255,255,255,.13) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.13) 1px, transparent 1px), linear-gradient(rgba(255,255,255,.22) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.22) 2px, transparent 2px)', backgroundSize: '40px 40px, 40px 40px, 200px 200px, 200px 200px' }}>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, transparent 40%, rgba(0,0,0,.5) 100%)' }} />
  </AbsoluteFill>
);
export const Paper: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; rot?: number; children?: React.ReactNode; seed?: string }> = ({ t, at, x, y, w, h, rot = 0, children, seed = 'p' }) => {
  if (t < at) return null;
  const st = stepT(t, 12);
  const p = clamp01((st - at) / 0.42);
  const jx = (random(seed + Math.floor(t * 12)) - 0.5) * 3, jy = (random(seed + 'y' + Math.floor(t * 12)) - 0.5) * 3;
  const dx = (1 - p) * 700, dr = (1 - p) * 25;
  return (
    <div style={{ position: 'absolute', left: x + dx + jx, top: y - (1 - p) * 200 + jy, width: w, height: h, transform: `rotate(${rot + dr}deg)`, background: PAPER, boxShadow: '0 18px 30px rgba(0,0,0,.45)', backgroundImage: 'linear-gradient(rgba(60,120,200,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(60,120,200,.12) 1px, transparent 1px)', backgroundSize: '22px 22px' }}>{children}</div>
  );
};

// ---------------- toggle pill ----------------
export const Toggle: React.FC<{ t: number; at: number; label: string; size?: number }> = ({ t, at, label, size = 44 }) => {
  const p = fx(t, at, 0.3);
  const vis0 = fx(t, at - 0.25, 0.3);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: vis0, transform: `translateX(${(1 - vis0) * 60}px)` }}>
      <div style={{ width: size * 2, height: size * 1.1, borderRadius: size, background: p > 0.5 ? GREEN : '#444', position: 'relative', boxShadow: p > 0.5 ? `0 0 24px ${GREEN}` : undefined }}>
        <div style={{ position: 'absolute', top: size * 0.1, left: lerp(size * 0.1, size * 1, p), width: size * 0.9, height: size * 0.9, borderRadius: '50%', background: '#fff' }} />
      </div>
      <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: size, color: '#fff' }}>{label}</div>
    </div>
  );
};

// ---------------- terminal (示意) ----------------
export const Term: React.FC<{ t: number; at: number; lines: [number, string, string?][]; w?: number; h?: number; title?: string }> = ({ t, at, lines, w = 900, h = 520, title = 'Terminal' }) => (
  <div style={{ width: w, height: h, borderRadius: 18, background: '#0d0f12', border: '2px solid #2a2d33', overflow: 'hidden', fontFamily: MONO, boxShadow: '0 40px 90px rgba(0,0,0,.6)' }}>
    <div style={{ height: 46, background: '#1b1e24', display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px' }}>
      {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: '50%', background: c }} />)}
      <div style={{ marginLeft: 14, color: '#9aa3ad', fontSize: 20 }}>{title}</div>
    </div>
    <div style={{ padding: '20px 26px', fontSize: 30, lineHeight: 1.5 }}>
      {lines.map(([a, s, c], i) => {
        if (t < at + a) return null;
        const isCmd = s.startsWith('$');
        const n = isCmd ? Math.min(s.length, Math.floor((t - at - a) * 22) + 1) : s.length;
        return <div key={i} style={{ color: c ?? (isCmd ? '#fff' : '#8fd18f'), whiteSpace: 'pre' }}>{s.slice(0, n)}{isCmd && n < s.length ? '▍' : ''}</div>;
      })}
    </div>
  </div>
);

// ---------------- click ripple cursor ----------------
export const Clicks: React.FC<{ t: number; pts: [number, number, number][] }> = ({ t, pts }) => (
  <>
    {pts.map(([at, x, y], i) => {
      if (t < at - 0.5 || t > at + 0.8) return null;
      const r = clamp01((t - at) / 0.5);
      const prev = pts[i - 1];
      const mv = fx(t, at - 0.45, 0.4, EIO);
      const cx = prev ? lerp(prev[1], x, mv) : x, cy = prev ? lerp(prev[2], y, mv) : y;
      return (
        <div key={i} style={{ position: 'absolute', left: 0, top: 0 }}>
          {t >= at && <div style={{ position: 'absolute', left: x - 60 * r, top: y - 60 * r, width: 120 * r, height: 120 * r, borderRadius: '50%', border: `6px solid ${ORANGE}`, opacity: 1 - r }} />}
          <svg width={54} height={54} viewBox="0 0 24 24" style={{ position: 'absolute', left: cx - 6, top: cy - 4, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.5))', transform: `scale(${t >= at && t < at + 0.12 ? 0.85 : 1})` }}><path d="M5 3l14 7-6 2-2 6z" fill="#111" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" /></svg>
        </div>
      );
    })}
  </>
);

// ---------------- subtitles: zh bold + en small ----------------
export type SubT = { start: number; end: number; zh: string; en: string };
export const Subs: React.FC<{ t: number; subs: SubT[] }> = ({ t, subs }) => {
  const s = subs.find((x) => t >= x.start && t < x.end);
  if (!s) return null;
  const o = Math.min(ramp(t, s.start, s.start + 0.12, 0, 1, EIO), 1 - ramp(t, s.end - 0.08, s.end, 0, 1, EIO));
  const sh = '0 0 6px rgba(0,0,0,.95), 0 3px 0 #000, 2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000';
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 36, textAlign: 'center', opacity: o, zIndex: 90 }}>
      <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: 48, color: '#fff', textShadow: sh, letterSpacing: '0.03em' }}>{s.zh}</div>
      <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 25, color: 'rgba(255,255,255,.9)', textShadow: sh, marginTop: 4 }}>{s.en}</div>
    </div>
  );
};
````

## `src/kit/sky.tsx`

````tsx
// sky.tsx — "Sky-to-sunset" kit (template C): navy corners → sky-blue centre → cream → orange-red bottom with vertical
// ribbed-glass stripes (pure CSS, or your own image), navy glass cards, orange accents. Same components as orange.tsx —
// generated from it by swapping the palette (see docs). Real recordings with push-ins + highlight boxes, tickers, stamps,
// counters, a 3-monitor "AI wall", a glass office, a phone approval mock, bilingual subtitles.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { EIO, EO, fx, lerp, ramp, rise, Icon, Logo, LogoTile, Brand } from './core';

// ---------------- palette & fonts ----------------
export const OR = '#FF7A3D';      // orange (highlight boxes, pills)
export const OR2 = '#FF9A62';     // light orange (keywords, icons, borders)
export const SKY = '#86D8FF';     // sky blue (accents, gradients)
export const CREAM = '#FFE9D8';   // secondary text
export const NAVY = '#0A1C3C';    // page base (deep navy)
export const GREEN = '#3ddc84';
export const RED = '#ff5a4d';
export const ZH = '"Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif';
export const EN = '"Bahnschrift","Segoe UI","Noto Sans SC",sans-serif';
export const MONO = '"Cascadia Mono","Consolas",monospace';
export const GLASS = 'linear-gradient(155deg, rgba(20,44,88,.82), rgba(8,22,48,.88))';
export const EDGE = 'rgba(190,225,255,.22)';
export const GRADIENT = 'linear-gradient(180deg,#0b2a58 0%,#0e3a70 20%,#1873bf 36%,#1f95d8 46%,#4aa6d6 54%,#b8968e 62%,#e48a70 69%,#f2703f 79%,#f05229 90%,#ea4620 100%)';
/** resolve an asset path inside /public (absolute URLs pass through) */
export const asset = (p: string) => (/^(https?:|data:)/.test(p) ? p : staticFile(p));

// ---------------- text & containers ----------------
/** wrap keywords in 【】 to colour them amber */
export const Hi: React.FC<{ s: string; color?: string }> = ({ s, color = OR2 }) => (
  <>{s.split(/(【[^】]*】)/).map((p, i) => (p.startsWith('【') ? <span key={i} style={{ color }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>))}</>
);
export const Abs: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, ...style }}>{children}</div>
);
export const Row: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 16, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap, ...style }}>{children}</div>
);
export const T: React.FC<{ s: string; size?: number; w?: number; color?: string; style?: React.CSSProperties }> = ({ s, size = 40, w = 800, color = '#fff', style }) => (
  <div style={{ fontFamily: ZH, fontWeight: w, fontSize: size, color, lineHeight: 1.3, textShadow: '0 2px 16px rgba(4,12,30,.5)', ...style }}><Hi s={s} /></div>
);
export const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; r?: number }> = ({ children, style, r = 24 }) => (
  <div style={{ background: GLASS, border: `1px solid ${EDGE}`, borderRadius: r, boxShadow: '0 30px 70px rgba(4,12,30,.45), inset 0 1px 0 rgba(255,255,255,.16)', ...style }}>{children}</div>
);
export const Pill: React.FC<{ children: React.ReactNode; icon?: string; size?: number; glass?: boolean; style?: React.CSSProperties }> = ({ children, icon, size = 28, glass, style }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.35, padding: `${size * 0.36}px ${size * 0.8}px`, borderRadius: 999, background: glass ? GLASS : `linear-gradient(135deg, ${OR2}, ${OR})`, border: glass ? `1px solid ${EDGE}` : 'none', color: '#fff', fontFamily: ZH, fontWeight: 800, fontSize: size, boxShadow: glass ? '0 10px 30px rgba(4,12,30,.4)' : '0 12px 34px rgba(255,110,50,.4)', whiteSpace: 'nowrap', ...style }}>
    {icon && <Icon n={icon} size={size * 1.05} color={glass ? OR2 : '#fff'} w={2.6} />}
    {children}
  </div>
);
export const BigNum: React.FC<{ label: string; value: React.ReactNode; sub?: string; size?: number; style?: React.CSSProperties; color?: string }> = ({ label, value, sub, size = 92, style, color = OR2 }) => (
  <Glass style={{ padding: '24px 36px 24px 44px', position: 'relative', overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', left: 0, top: 18, bottom: 18, width: 7, borderRadius: 4, background: `linear-gradient(${OR2}, ${OR})` }} />
    <div style={{ fontFamily: ZH, fontWeight: 700, fontSize: 27, color: CREAM }}>{label}</div>
    <div style={{ fontFamily: EN, fontWeight: 800, fontSize: size, color, lineHeight: 1.08, marginTop: 6, whiteSpace: 'nowrap' }}>{value}</div>
    {sub && <div style={{ fontFamily: ZH, fontWeight: 500, fontSize: 21, color: 'rgba(220,235,255,.65)', marginTop: 8 }}>{sub}</div>}
  </Glass>
);
/** orange glowing highlight box (coordinates inside its positioned parent) */
export const HBox: React.FC<{ t: number; at: number; until?: number; x: number; y: number; w: number; h: number; label?: string; r?: number; below?: boolean }> = ({ t, at, until = 1e9, x, y, w, h, label, r = 12, below }) => {
  const p = fx(t, at, 0.55) * (1 - fx(t, until, 0.4));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, border: `4px solid ${OR}`, boxShadow: `0 0 26px rgba(255,122,61,.65), inset 0 0 18px rgba(255,122,61,.18)`, opacity: p, transform: `scale(${1.08 - 0.08 * p})` }}>
      {label && <div style={{ position: 'absolute', left: -4, [below ? 'bottom' : 'top']: -50, padding: '7px 15px', borderRadius: 10, background: OR, color: '#fff', fontFamily: ZH, fontWeight: 800, fontSize: 24, whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(255,110,50,.4)' } as React.CSSProperties}>{label}</div>}
    </div>
  );
};
/** white rounded frame around a screenshot / recording */
export const Frame: React.FC<{ w: number; h: number; children: React.ReactNode; style?: React.CSSProperties; label?: string }> = ({ w, h, children, style, label }) => (
  <div style={{ width: w, height: h, borderRadius: 20, padding: 8, background: 'rgba(255,255,255,.92)', boxShadow: '0 50px 100px rgba(4,14,36,.55), 0 0 0 1px rgba(255,255,255,.6)', position: 'relative', ...style }}>
    <div style={{ width: '100%', height: '100%', borderRadius: 13, overflow: 'hidden', position: 'relative', background: '#f7f7f8' }}>{children}</div>
    {label && <div style={{ position: 'absolute', left: 22, bottom: 22, padding: '8px 16px', borderRadius: 11, background: 'rgba(8,22,48,.9)', color: '#fff', fontFamily: ZH, fontWeight: 700, fontSize: 21 }}>{label}</div>}
  </div>
);

// ---------------- background & subtitles ----------------
/** 背景2-style backdrop rebuilt in CSS (no image needed). Pass `img` to use your own picture instead, exactly as supplied. */
export const Backdrop: React.FC<{ t: number; img?: string }> = ({ img }) => (
  <AbsoluteFill style={{ background: img ? NAVY : GRADIENT, overflow: 'hidden' }}>
    {img ? <Img src={asset(img)} style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, objectFit: 'fill' }} /> : <>
      <AbsoluteFill style={{ background: 'radial-gradient(760px 820px at 50% 24%, rgba(128,216,246,1), rgba(128,216,246,.75) 38%, rgba(128,216,246,0) 76%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(780px 330px at 50% 56%, rgba(248,222,208,1), rgba(248,214,196,.7) 45%, rgba(248,214,196,0) 80%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(1300px 300px at 50% 72%, rgba(250,150,110,.6), transparent 75%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(1000px 700px at -2% -6%, rgba(3,8,26,1) 0%, rgba(3,8,26,.9) 38%, rgba(3,8,26,0) 74%), radial-gradient(1000px 700px at 102% -6%, rgba(3,8,26,1) 0%, rgba(3,8,26,.9) 38%, rgba(3,8,26,0) 74%)' }} />
      <AbsoluteFill style={{ background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.16) 0 2px, rgba(255,255,255,0) 2px 5px, rgba(0,0,0,.12) 5px 8.6px)', mixBlendMode: 'overlay' }} />
      <AbsoluteFill style={{ background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 1px, transparent 1px 8.6px)' }} />
    </>}
  </AbsoluteFill>
);
export type SubT = { start: number; end: number; zh: string; en: string };
export const Subtitles: React.FC<{ t: number; subs: SubT[] }> = ({ t, subs }) => {
  const s = subs.find((x) => t >= x.start && t < x.end);
  if (!s) return null;
  const o = Math.min(ramp(t, s.start, s.start + 0.18, 0, 1, EIO), 1 - ramp(t, s.end - 0.12, s.end, 0, 1, EIO));
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 38, display: 'flex', justifyContent: 'center', opacity: o, zIndex: 90 }}>
      <div style={{ padding: '12px 34px 12px', borderRadius: 18, background: 'rgba(8,20,46,.62)', textAlign: 'center', boxShadow: '0 10px 30px rgba(4,12,30,.25)' }}>
        <div style={{ fontFamily: ZH, fontWeight: 800, fontSize: 46, color: '#fff', letterSpacing: '0.04em' }}><Hi s={s.zh} /></div>
        <div style={{ fontFamily: EN, fontWeight: 600, fontSize: 22, color: 'rgba(230,240,255,.82)', marginTop: 2 }}>{s.en}</div>
      </div>
    </div>
  );
};

// ---------------- scene wrapper: 3D push-in, per-subtitle camera "beat", dissolve forward ----------------
const BEATS: [number, number, number][] = [[0, 0, 1], [-12, 5, 1.014], [10, -6, 1.024], [-6, -4, 1.008], [12, 6, 1.018], [-10, -2, 1.012]];
export const beatAt = (t: number, a: number, b: number, subs: SubT[]) => {
  const idx = subs.filter((s) => s.start >= a - 0.05 && s.start <= Math.min(t, b)).map((s) => s.start);
  let c = { x: 0, y: 0, s: 1 };
  idx.forEach((st, i) => { const [x, y, s] = BEATS[(i + 1) % BEATS.length]; const p = fx(t, st, 1.1, EIO); c = { x: lerp(c.x, x, p), y: lerp(c.y, y, p), s: lerp(c.s, s, p) }; });
  return c;
};
export const Scene: React.FC<{ t: number; a: number; b: number; fo?: number; subs: SubT[]; children: React.ReactNode }> = ({ t, a, b, fo = 0.8, subs, children }) => {
  if (t < a - 0.02 || t > b + fo + 0.05) return null;
  const pin = a === 0 ? 1 : fx(t, a, 1.0);
  const pout = ramp(t, b, b + fo, 0, 1, EIO);
  const bt = beatAt(t, a, b, subs);
  return (
    <AbsoluteFill style={{ opacity: pin * (1 - pout), transform: `perspective(1800px) translateZ(${-170 * (1 - pin) + 230 * pout}px) rotateX(${4 * (1 - pin) - 2 * pout}deg)`, filter: pout > 0.01 ? `blur(${pout * 8}px)` : pin < 0.99 ? `blur(${(1 - pin) * 6}px)` : undefined }}>
      <AbsoluteFill style={{ transform: `translate(${bt.x}px, ${bt.y}px) scale(${bt.s})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
/** sub-phase inside a scene: fades in at a, out at b */
export const Ph: React.FC<{ t: number; a: number; b?: number; children: React.ReactNode }> = ({ t, a, b = 1e9, children }) => {
  const o = fx(t, a, 0.6) * (1 - fx(t, b, 0.6));
  if (o <= 0.001) return null;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// ---------------- footage with camera push-ins ----------------
export type Key = { at: number; x: number; y: number; s: number };
export const cam = (t: number, base: { x: number; y: number; s: number }, keys: Key[], dur = 1.0) => {
  let c = { ...base };
  for (const k of keys) { const p = fx(t, k.at, dur, EIO); c = { x: lerp(c.x, k.x, p), y: lerp(c.y, k.y, p), s: lerp(c.s, k.s, p) }; }
  return c;
};
export type Box = { at: number; until?: number; x: number; y: number; w: number; h: number; label?: string; below?: boolean };
/**
 * Shot = a screenshot and/or screen recording inside a white frame.
 * All coordinates (crop, focus keys, boxes) are in SOURCE pixels (srcW × srcH), so you can read them straight
 * off the original screenshot. `crop` picks the visible region, `focus` keys push the camera onto a point.
 */
export const Shot: React.FC<{
  t: number; width: number; img?: string; video?: string; at?: number; from?: number; rate?: number; srcW?: number; srcH?: number;
  crop?: { x: number; y: number; w: number; h: number }; focus?: Key[]; boxes?: Box[];
}> = ({ t, width, img, video, at = 0, from = 0, rate = 1, srcW = 1920, srcH = 1080, crop, focus = [], boxes = [] }) => {
  const c0 = crop ?? { x: 0, y: 0, w: srcW, h: srcH };
  const k = width / c0.w, H = c0.h * k;
  const c = cam(t, { x: c0.x + c0.w / 2, y: c0.y + c0.h / 2, s: 1 }, focus);
  const px = (c.x - c0.x) * k, py = (c.y - c0.y) * k;
  return (
    <Frame w={width + 16} h={H + 16}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width, height: H, transformOrigin: '0 0', transform: `translate(${width / 2 - px * c.s}px, ${H / 2 - py * c.s}px) scale(${c.s})` }}>
          <div style={{ position: 'absolute', left: -c0.x * k, top: -c0.y * k, width: srcW * k, height: srcH * k }}>
            {img && <Img src={asset(img)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />}
            {video && (
              <Sequence from={Math.round(at * 30)} layout="none">
                <OffthreadVideo src={asset(video)} startFrom={Math.round(from * 30)} playbackRate={rate} muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
              </Sequence>
            )}
          </div>
          {boxes.map((b, i) => <HBox key={i} t={t} at={b.at} until={b.until} x={(b.x - c0.x) * k} y={(b.y - c0.y) * k} w={b.w * k} h={b.h * k} label={b.label} below={b.below} />)}
        </div>
      </div>
    </Frame>
  );
};
/** plain clip that fills its parent (used inside monitors/booths) */
export const Clip: React.FC<{ src: string; at: number; from?: number; rate?: number; fit?: 'cover' | 'contain' }> = ({ src, at, from = 0, rate = 1, fit = 'cover' }) => (
  <div style={{ position: 'absolute', inset: 0 }}>
    <Sequence from={Math.round(at * 30)} layout="none">
      <OffthreadVideo src={asset(src)} startFrom={Math.round(from * 30)} playbackRate={rate} muted style={{ width: '100%', height: '100%', objectFit: fit, objectPosition: 'top' }} />
    </Sequence>
  </div>
);
export const Src: React.FC<{ s: string; t: number; at: number }> = ({ s, t, at }) => (
  <div style={{ opacity: fx(t, at, 0.6), fontFamily: ZH, fontSize: 19, color: 'rgba(230,240,255,.88)', textShadow: '0 1px 6px rgba(4,12,30,.6)', marginTop: 10 }}>来源：{s}</div>
);
export const RecTag: React.FC<{ t: number; at: number; s: string }> = ({ t, at, s }) => (
  <div style={{ opacity: fx(t, at, 0.5), marginTop: 12 }}><Pill glass icon="video" size={22}>{s}</Pill></div>
);

// ---------------- headline pieces ----------------
export const Title: React.FC<{ t: number; at: number; s: string; n?: string }> = ({ t, at, s, n }) => (
  <Abs x={92} y={60} style={rise(t, at, { dy: 18 })}>
    <Row gap={18}>
      {n && <div style={{ width: 74, height: 74, borderRadius: 22, background: `linear-gradient(135deg, ${OR2}, ${OR})`, color: '#fff', fontFamily: EN, fontWeight: 800, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(255,110,50,.4)' }}>{n}</div>}
      <Glass r={18} style={{ padding: '12px 26px' }}><T s={s} size={42} w={900} /></Glass>
    </Row>
  </Abs>
);
/** pill that slams in with a slight rotation */
export const Stamp: React.FC<{ t: number; at: number; children: React.ReactNode; rot?: number; red?: boolean; size?: number; icon?: string; glass?: boolean }> = ({ t, at, children, rot = -6, red, size = 40, icon, glass }) => {
  const p = fx(t, at, 0.35);
  if (p <= 0) return null;
  return <div style={{ opacity: p, transform: `rotate(${rot}deg) scale(${1.5 - 0.5 * p})` }}><Pill glass={glass} icon={icon} size={size} style={red ? { background: 'linear-gradient(135deg,#ff6a4d,#e8401f)' } : undefined}>{children}</Pill></div>;
};
export const Card: React.FC<{ t: number; at: number; icon?: string; s: string; sub?: string; w?: number; size?: number; color?: string; children?: React.ReactNode }> = ({ t, at, icon, s, sub, w = 480, size = 34, color = OR2, children }) => (
  <div style={rise(t, at, { dy: 22 })}>
    <Glass r={20} style={{ width: w, padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
      {icon && <div style={{ width: 62, height: 62, borderRadius: 18, background: 'rgba(255,122,61,.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n={icon} size={36} color={color} /></div>}
      <div style={{ flex: 1 }}><T s={s} size={size} w={900} />{sub && <T s={sub} size={size * 0.62} w={500} color={CREAM} />}</div>
      {children}
    </Glass>
  </div>
);
export const Counter: React.FC<{ t: number; at: number; dur: number; to: number; from?: number; fmt?: (n: number) => string; size?: number; color?: string }> = ({ t, at, dur, to, from = 0, fmt = (n) => String(Math.round(n)), size = 60, color = OR2 }) => (
  <span style={{ fontFamily: EN, fontWeight: 800, fontSize: size, color }}>{fmt(lerp(from, to, fx(t, at, dur, EIO)))}</span>
);
/** big keyword card that swaps on each beat (pop + cream flash) — the main "new content every ~1s" tool */
export const Ticker: React.FC<{ t: number; items: [string, number, string?][]; x?: number; y?: number; w?: number; size?: number; until?: number }> = ({ t, items, x = 560, y = 700, w = 800, size = 64, until = 1e9 }) => {
  const cur = [...items].reverse().find(([, at]) => t >= at);
  if (!cur || t > until + 0.5) return null;
  const [s, at, ic] = cur;
  const p = fx(t, at, 0.45);
  return (
    <Abs x={x} y={y} style={{ width: w, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 2) * (1 - fx(t, until, 0.4)), transform: `perspective(900px) rotateX(${(1 - p) * -50}deg) scale(${1.25 - 0.25 * p})` }}>
      <Glass r={24} style={{ padding: '16px 38px', display: 'flex', alignItems: 'center', gap: 18, border: 'none', boxShadow: `0 0 ${40 + 60 * (1 - p)}px rgba(255,154,98,${0.35 + 0.5 * (1 - p)})`, background: `linear-gradient(135deg, rgba(255,243,224,${0.95 * (1 - p)}), rgba(8,20,46,.92))` }}>
        {ic && <Icon n={ic} size={size * 0.8} color={OR2} />}
        <T s={s} size={size} w={900} />
      </Glass>
    </Abs>
  );
};
export const Chips: React.FC<{ t: number; items: [string, number, string?][]; size?: number; dir?: 'row' | 'column'; gap?: number }> = ({ t, items, size = 30, dir = 'row', gap = 14 }) => (
  <div style={{ display: 'flex', flexDirection: dir, gap, flexWrap: 'wrap' }}>
    {items.map(([s, at, ic]) => <div key={s} style={rise(t, at, { dy: 16 })}><Pill glass icon={ic} size={size}>{s}</Pill></div>)}
  </div>
);
/** little items flying along an arc (coins, clipboard chips, …) */
export const Flyers: React.FC<{ t: number; at: number; until: number; x0: number; x1: number; y: number; n?: number; children: (i: number) => React.ReactNode }> = ({ t, at, until, x0, x1, y, n = 6, children }) => (
  <>{t > at && t < until + 1 && Array.from({ length: n }, (_, i) => {
    const q = ((t - at) * 0.8 + i / n) % 1;
    return <Abs key={i} x={lerp(x0, x1, q)} y={y - Math.sin(q * Math.PI) * 80} style={{ opacity: Math.sin(q * Math.PI) * (1 - fx(t, until, 0.6)) }}>{children(i)}</Abs>;
  })}</>
);

// ---------------- the AI wall: three monitors with real recordings + live timers ----------------
export type Mon = { logo: Brand; name: string; task: string; src: string; poster?: string; from?: number; done?: number; elapsed?: number; reveal?: boolean };
export const Monitor: React.FC<{ t: number; m: Mon; at: number; w?: number }> = ({ t, m, at, w = 540 }) => {
  const h = w * 0.9;
  const sec = Math.max(0, Math.floor((m.elapsed ?? 0) + (t - at)));
  const isDone = t > (m.done ?? 1e9);
  const rv = m.reveal ? fx(t, at, 3.2, (x: number) => x) : 1;
  return (
    <Glass r={22} style={{ width: w, padding: 12, border: `1px solid ${isDone ? 'rgba(61,220,132,.6)' : EDGE}` }}>
      <Row gap={10} style={{ padding: '2px 6px 10px' }}>
        <Logo b={m.logo} size={28} />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 22, color: '#fff', whiteSpace: 'nowrap' }}>{m.name}</div>
          <div style={{ fontFamily: ZH, fontSize: 16, color: CREAM }}>{m.task}</div>
        </div>
        <span style={{ padding: '4px 10px', borderRadius: 999, background: isDone ? 'rgba(61,220,132,.2)' : 'rgba(255,122,61,.2)', color: isDone ? GREEN : OR2, fontFamily: ZH, fontWeight: 800, fontSize: 16 }}>
          {isDone ? '✓ 完成' : `● 运行中 ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`}
        </span>
      </Row>
      <div style={{ width: w - 24, height: h, borderRadius: 12, overflow: 'hidden', position: 'relative', background: '#fbfbfc' }}>
        {m.poster && <Img src={asset(m.poster)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />}
        <Clip src={m.src} at={at} from={m.from ?? 0} />
        {m.reveal && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: `${12 + rv * 88}%`, background: 'linear-gradient(180deg, rgba(251,251,252,.0), #fbfbfc 12%)' }} />}
        {m.reveal && rv < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: `${12 + rv * 88}%`, height: 3, background: OR2, boxShadow: `0 0 14px ${OR2}` }} />}
      </div>
    </Glass>
  );
};
export const Wall: React.FC<{ t: number; at: number; mons: Mon[]; w?: number; y?: number }> = ({ t, at, mons, w = 540, y = 200 }) => (
  <>
    {mons.map((m, i) => {
      const p = fx(t, at + i * 0.35, 0.9, EIO);
      const ry = (1 - i) * 16;
      return (
        <Abs key={i} x={960 - w * 1.5 - 40 + i * (w + 40)} y={y + (i === 1 ? -20 : 10)} style={{ opacity: p, transform: `perspective(1600px) rotateY(${ry + (1 - p) * 60 * (1 - i || 1)}deg) translateZ(${i === 1 ? 60 : 0}px) translateY(${(1 - p) * 60 + Math.sin(t * 1.1 + i) * 5}px)` }}>
          <Monitor t={t} m={m} at={at + i * 0.35} w={w} />
        </Abs>
      );
    })}
  </>
);

// ---------------- metaphor: dark doors → glass office ----------------
export const Doors: React.FC<{ t: number; logos: Brand[]; openAt: number; knockAt?: number; knockText?: string }> = ({ t, logos, openAt, knockAt, knockText = '咚咚 · 进度？' }) => {
  const open = fx(t, openAt, 0.8, EIO);
  return (
    <>
      {logos.map((b, i) => {
        const a = (knockAt ?? 1e9) + i * 0.6;
        const kx = t > a && t < a + 0.5 ? Math.sin((t - a) * 50) * 6 : 0;
        return (
          <Abs key={i} x={250 + i * 520} y={290} style={{ ...rise(t, openAt - 4.4 + i * 0.5, { dy: 40 }), transform: `translateX(${kx}px)` }}>
            <div style={{ width: 380, height: 480, perspective: 1200, position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: '24px 24px 6px 6px', background: 'linear-gradient(180deg,#fff3e6,#ffd2a8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><LogoTile b={b} size={130} glow={1} /></div>
              <div style={{ position: 'absolute', inset: 0, borderRadius: '24px 24px 6px 6px', background: 'linear-gradient(180deg,#141a28,#05070c)', border: '2px solid rgba(255,255,255,.12)', transformOrigin: 'left', transform: `rotateY(${-100 * open}deg)`, boxShadow: '0 40px 80px rgba(0,0,0,.5)' }}>
                <div style={{ position: 'absolute', right: 34, top: 230, width: 16, height: 16, borderRadius: 16, background: '#9aa3b5' }} />
              </div>
              {knockAt !== undefined && <div style={{ position: 'absolute', left: -40, top: 150, zIndex: 2 }}><Stamp t={t} at={a} size={24} rot={-8} glass>{knockText}</Stamp></div>}
            </div>
          </Abs>
        );
      })}
    </>
  );
};
export const GlassOffice: React.FC<{ t: number; at: number; booths: Mon[]; sign?: string }> = ({ t, at, booths, sign = '【透明办公室】' }) => {
  const fly = fx(t, at, 1.1, EIO);
  return (
    <AbsoluteFill style={{ transform: `scale(${1.6 - 0.6 * fly})`, transformOrigin: '50% 55%', opacity: Math.min(1, fly * 1.6) }}>
      <div style={{ position: 'absolute', left: -300, right: -300, top: 640, height: 520, transform: 'perspective(800px) rotateX(62deg)', backgroundImage: 'linear-gradient(rgba(190,225,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(190,225,255,.35) 1px, transparent 1px)', backgroundSize: '90px 90px', maskImage: 'linear-gradient(to top, #000 20%, transparent 95%)' }} />
      <Abs x={0} y={70} style={{ width: 1920, display: 'flex', justifyContent: 'center', ...rise(t, at + 0.3, { dy: -20 }) }}>
        <Glass r={22} style={{ padding: '14px 40px', display: 'flex', alignItems: 'center', gap: 18, border: 'none', boxShadow: '0 0 50px rgba(255,154,98,.35)' }}>
          <Icon n="monitor" size={46} color={OR2} /><T s={sign} size={52} w={900} />
        </Glass>
      </Abs>
      {booths.map((m, i) => {
        const p = fx(t, at + 0.35 + i * 0.3, 0.9, EIO);
        const working = t > at + 1.0 + i * 0.45;
        const sweep = ((t - at) * 40 + i * 20) % 200;
        return (
          <Abs key={i} x={150 + i * 560} y={230} style={{ opacity: p, transform: `perspective(1600px) rotateY(${(1 - i) * 14}deg) translateY(${(1 - p) * 80}px)` }}>
            <div style={{ width: 500, height: 540, borderRadius: 26, position: 'relative', background: 'linear-gradient(150deg, rgba(255,255,255,.22), rgba(255,255,255,.06) 45%, rgba(255,255,255,.16))', border: '2px solid rgba(235,245,255,.7)', boxShadow: '0 40px 90px rgba(4,12,30,.45), inset 0 0 60px rgba(255,255,255,.12)', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 64, display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', background: 'rgba(8,20,46,.55)' }}>
                <LogoTile b={m.logo} size={44} glow={0.6} />
                <div style={{ flex: 1 }}><div style={{ fontFamily: EN, fontWeight: 800, fontSize: 22, color: '#fff' }}>{m.name}</div><div style={{ fontFamily: ZH, fontSize: 15, color: CREAM }}>{m.task}</div></div>
                <span style={{ opacity: working ? 1 : 0, padding: '4px 10px', borderRadius: 999, background: 'rgba(61,220,132,.2)', color: GREEN, fontFamily: ZH, fontWeight: 800, fontSize: 15 }}>● 正在干活</span>
              </div>
              <div style={{ position: 'absolute', left: 22, right: 22, top: 84, height: 330, borderRadius: 12, overflow: 'hidden', background: '#fbfbfc', boxShadow: '0 10px 30px rgba(0,0,0,.25)' }}>
                {m.poster && <Img src={asset(m.poster)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />}
                <Clip src={m.src} at={at} from={m.from ?? 0} />
              </div>
              <div style={{ position: 'absolute', left: 40, right: 40, bottom: 40, height: 60, borderRadius: 14, background: 'linear-gradient(180deg, rgba(20,44,88,.85), rgba(8,22,48,.9))', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                <Icon n="code" size={26} color={OR2} /><span style={{ fontFamily: ZH, fontWeight: 800, fontSize: 20, color: '#fff' }}>工位 {i + 1}</span>
              </div>
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${sweep - 60}%, rgba(255,255,255,.28) ${sweep - 50}%, transparent ${sweep - 40}%)`, pointerEvents: 'none' }} />
            </div>
          </Abs>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------- phone with an approval notification (UI mock) ----------------
export const Phone: React.FC<{ t: number; notifyAt: number; tapAt: number; ry?: number; scale?: number; app?: string; title?: string; done?: string; cmd?: string; tasks?: string[] }> = ({ t, notifyAt, tapAt, ry = -18, scale = 1, app = 'My Agent', title = '智能体需要你批准', done = '✓ 已批准，继续执行', cmd = 'npm run build', tasks = ['任务 A', '任务 B', '任务 C'] }) => {
  const n = fx(t, notifyAt, 0.6);
  const tapped = t > tapAt;
  const tp = fx(t, tapAt, 0.4);
  const sh = t > notifyAt + 0.3 && t < notifyAt + 0.9 ? Math.sin((t - notifyAt) * 70) * 6 * (1 - (t - notifyAt - 0.3) / 0.6) : 0;
  return (
    <div style={{ transform: `perspective(1400px) rotateY(${ry + Math.sin(t * 0.5) * 4}deg) rotateX(6deg) scale(${scale}) translateX(${sh}px)`, transformOrigin: 'center' }}>
      <div style={{ width: 330, height: 670, borderRadius: 52, background: 'linear-gradient(150deg,#2b2f3a,#0d0f14)', padding: 12, boxShadow: '0 50px 90px rgba(4,12,30,.6), inset 0 0 0 2px rgba(255,255,255,.18)' }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 42, overflow: 'hidden', position: 'relative', background: 'linear-gradient(180deg,#0e2348,#06122a)' }}>
          <div style={{ position: 'absolute', left: '50%', top: 10, width: 100, height: 28, marginLeft: -50, borderRadius: 20, background: '#000' }} />
          <div style={{ position: 'absolute', left: 24, top: 60, fontFamily: EN, fontWeight: 300, fontSize: 64, color: '#fff' }}>21:08</div>
          <div style={{ position: 'absolute', left: 14, right: 14, top: 200, padding: 14, borderRadius: 20, background: 'rgba(255,255,255,.12)' }}>
            <Row gap={8}><span style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, color: '#fff' }}>{app}</span><span style={{ fontFamily: ZH, fontSize: 13, color: 'rgba(255,255,255,.6)' }}>· {tasks.length} 个智能体</span></Row>
            {tasks.map((s, i) => {
              const p = Math.min(1, Math.max(0, (t - notifyAt + 6 - i * 1.2) / 6));
              return <div key={s} style={{ marginTop: 8 }}><Row gap={6}><span style={{ fontFamily: ZH, fontSize: 13, color: '#e6f0ff', flex: 1 }}>{s}</span><span style={{ fontFamily: EN, fontSize: 12, color: p >= 1 ? GREEN : OR2 }}>{p >= 1 ? '✓' : Math.round(p * 100) + '%'}</span></Row><div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,.15)', marginTop: 4 }}><div style={{ width: `${p * 100}%`, height: '100%', borderRadius: 2, background: p >= 1 ? GREEN : OR2 }} /></div></div>;
            })}
          </div>
          <div style={{ position: 'absolute', left: 12, right: 12, top: 30 + (1 - n) * -140, opacity: n, padding: 14, borderRadius: 22, background: 'rgba(250,250,255,.97)', boxShadow: '0 12px 30px rgba(0,0,0,.35)' }}>
            <Row gap={8}><div style={{ width: 26, height: 26, borderRadius: 7, background: '#111', color: '#fff', fontFamily: EN, fontWeight: 900, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>AI</div><span style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, color: '#14213d' }}>{app}</span><span style={{ marginLeft: 'auto', fontFamily: ZH, fontSize: 12, color: '#777' }}>现在</span></Row>
            <div style={{ fontFamily: ZH, fontWeight: 800, fontSize: 17, color: '#14213d', marginTop: 8 }}>{tapped ? done : title}</div>
            <div style={{ fontFamily: MONO, fontSize: 13, color: '#555', marginTop: 4 }}>{cmd}</div>
            {!tapped && <Row gap={8} style={{ marginTop: 10 }}><span style={{ flex: 1, textAlign: 'center', padding: '7px 0', borderRadius: 10, background: '#eee', fontFamily: ZH, fontSize: 14 }}>拒绝</span><span style={{ flex: 1, textAlign: 'center', padding: '7px 0', borderRadius: 10, background: OR, color: '#fff', fontFamily: ZH, fontWeight: 800, fontSize: 14 }}>批准</span></Row>}
          </div>
          {t > tapAt - 0.4 && t < tapAt + 0.6 && <div style={{ position: 'absolute', left: 208, top: 146, width: 44, height: 44, borderRadius: 44, background: 'rgba(255,255,255,.55)', border: `3px solid ${OR2}`, transform: `scale(${0.6 + tp * 1.4})`, opacity: 1 - tp }} />}
        </div>
      </div>
    </div>
  );
};
export { EO };
````

## `src/templates/orange/OrangeVideo.tsx`

````tsx
// OrangeVideo — renders an OrangeConfig (scenes → elements) with the orange kit, subtitles, voice, music and auto-SFX.
import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { Ban, Brand, LogoTile, rise, tilt } from '../../kit/core';
import {
  Abs, asset, Backdrop, BigNum, Box, Card, Chips, Counter, CREAM, Doors, Flyers, GlassOffice, Key, Mon, NAVY, Ph, Phone, Pill, RecTag, Row, Scene, Shot, Src, Stamp,
  Subtitles, SubT, T, Ticker, Title, Wall, ZH,
} from '../../kit/orange';

// ----------------------------------------------------------------------------------------------------
// Config types. Times are absolute seconds on the voice-over timeline (use S(subs, '关键词') to find them).
// ----------------------------------------------------------------------------------------------------
type Base = { at: number; z?: number };
export type OEl =
  | (Base & { type: 'phase'; out?: number; els: OEl[] })                                   // fade a group in at `at`, out at `out`
  | (Base & { type: 'title'; s: string; n?: string })                                       // numbered section title (top-left)
  | (Base & { type: 'headline'; s: string; y: number; size?: number; color?: string })      // centred big line
  | (Base & { type: 'text'; s: string; x: number; y: number; size?: number; w?: number; color?: string })
  | (Base & { type: 'stamp'; s: string; x: number; y: number; icon?: string; red?: boolean; glass?: boolean; size?: number; rot?: number })
  | (Base & { type: 'card'; s: string; x: number; y: number; sub?: string; icon?: string; w?: number; size?: number })
  | (Base & { type: 'cards'; x: number; y: number; items: { s: string; at: number; icon?: string; sub?: string }[]; w?: number; size?: number; gap?: number })
  | (Base & { type: 'bignum'; label: string; x: number; y: number; to: number; from?: number; dur?: number; prefix?: string; suffix?: string; decimals?: number; sub?: string; size?: number; w?: number })
  | (Base & { type: 'ticker'; items: [string, number, string?][]; x?: number; y?: number; w?: number; size?: number; until?: number })
  | (Base & { type: 'chips'; items: [string, number, string?][]; x: number; y: number; size?: number; dir?: 'row' | 'column' })
  | (Base & { type: 'shot'; x: number; y: number; width: number; img?: string; video?: string; from?: number; rate?: number; srcW?: number; srcH?: number;
      crop?: { x: number; y: number; w: number; h: number }; focus?: Key[]; boxes?: Box[]; ry?: number; rx?: number; tag?: string; source?: string })
  | (Base & { type: 'wall'; mons: Mon[]; w?: number; y?: number })
  | (Base & { type: 'office'; booths: Mon[]; sign?: string })
  | (Base & { type: 'doors'; logos: Brand[]; knockAt?: number; knockText?: string })   // `at` = door-open time
  | (Base & { type: 'phone'; x: number; y: number; notifyAt: number; tapAt: number; ry?: number; scale?: number; app?: string; title?: string; done?: string; cmd?: string; tasks?: string[] })
  | (Base & { type: 'logos'; logos: Brand[]; x: number; y: number; size?: number; gap?: number })
  | (Base & { type: 'ban'; x: number; y: number; size?: number })
  | (Base & { type: 'note'; s: string; x: number; y: number })                              // small 「示意」-style disclaimer
  | (Base & { type: 'flyers'; until: number; x0: number; x1: number; y: number; n?: number; s: string; icon?: string })
  | (Base & { type: 'flash'; color?: string });
export type OScene = { from: number; to: number; els: OEl[] };
export type OrangeConfig = {
  duration: number; subs: SubT[]; scenes: OScene[];
  voice?: string; music?: string; musicVolume?: number;
  sfx?: boolean;                               // auto sound design (default on)
  sfxGain?: number;                            // multiply all SFX volumes (default 1)
  extraSfx?: [number, string, number][];       // hand-placed cues [time, name, volume]
};
/** start time of the first subtitle containing `needle` (lets you key animations to words, survives re-recording) */
export const S = (subs: SubT[], needle: string, offset = 0) => {
  const s = subs.find((x) => x.zh.replace(/[【】]/g, '').includes(needle));
  if (!s) throw new Error(`subtitle not found: ${needle}`);
  return +(s.start + offset).toFixed(2);
};

// ----------------------------------------------------------------------------------------------------
const R: React.FC<{ e: OEl; t: number }> = ({ e, t }) => {
  const z = e.z;
  switch (e.type) {
    case 'phase': return <Ph t={t} a={e.at} b={e.out}>{e.els.map((c, i) => <R key={i} e={c} t={t} />)}</Ph>;
    case 'title': return <Title t={t} at={e.at} s={e.s} n={e.n} />;
    case 'headline': return <Abs x={0} y={e.y} style={{ width: 1920, textAlign: 'center', zIndex: z, ...rise(t, e.at) }}><T s={e.s} size={e.size ?? 56} w={900} color={e.color} /></Abs>;
    case 'text': return <Abs x={e.x} y={e.y} style={{ width: e.w, zIndex: z, ...rise(t, e.at) }}><T s={e.s} size={e.size ?? 40} color={e.color} /></Abs>;
    case 'stamp': return <Abs x={e.x} y={e.y} style={{ zIndex: z ?? 20 }}><Stamp t={t} at={e.at} icon={e.icon} red={e.red} glass={e.glass} size={e.size ?? 36} rot={e.rot ?? -4}>{e.s}</Stamp></Abs>;
    case 'card': return <Abs x={e.x} y={e.y} style={{ zIndex: z }}><Card t={t} at={e.at} s={e.s} sub={e.sub} icon={e.icon} w={e.w} size={e.size} /></Abs>;
    case 'cards': return <Abs x={e.x} y={e.y} style={{ display: 'flex', flexDirection: 'column', gap: e.gap ?? 16, zIndex: z }}>{e.items.map((c, i) => <Card key={i} t={t} at={c.at} s={c.s} sub={c.sub} icon={c.icon} w={e.w} size={e.size} />)}</Abs>;
    case 'bignum': {
      const fmt = (n: number) => `${e.prefix ?? ''}${e.decimals ? n.toFixed(e.decimals) : Math.round(n)}${e.suffix ?? ''}`;
      return <Abs x={e.x} y={e.y} style={{ zIndex: z, ...rise(t, e.at) }}><BigNum label={e.label} sub={e.sub} size={e.size} style={{ width: e.w ?? 560 }} value={<Counter t={t} at={e.at + 0.2} dur={e.dur ?? 1.4} from={e.from ?? 0} to={e.to} fmt={fmt} size={e.size ?? 92} />} /></Abs>;
    }
    case 'ticker': return <Ticker t={t} items={e.items} x={e.x} y={e.y} w={e.w} size={e.size} until={e.until} />;
    case 'chips': return <Abs x={e.x} y={e.y} style={{ zIndex: z }}><Chips t={t} items={e.items} size={e.size} dir={e.dir} /></Abs>;
    case 'shot': return (
      <Abs x={e.x} y={e.y} style={{ zIndex: z, transform: tilt(t, e.ry ?? 6, e.rx ?? 2) }}>
        <div style={rise(t, e.at, { dy: 50 })}>
          <Shot t={t} width={e.width} img={e.img} video={e.video} at={e.at} from={e.from} rate={e.rate} srcW={e.srcW} srcH={e.srcH} crop={e.crop} focus={e.focus} boxes={e.boxes} />
          {e.tag && <RecTag t={t} at={e.at + 0.4} s={e.tag} />}
          {e.source && <Src t={t} at={e.at + 0.4} s={e.source} />}
        </div>
      </Abs>
    );
    case 'wall': return <Wall t={t} at={e.at} mons={e.mons} w={e.w} y={e.y} />;
    case 'office': return <GlassOffice t={t} at={e.at} booths={e.booths} sign={e.sign} />;
    case 'doors': return <Doors t={t} logos={e.logos} openAt={e.at} knockAt={e.knockAt} knockText={e.knockText} />;
    case 'phone': return <Abs x={e.x} y={e.y} style={{ zIndex: z, ...rise(t, e.at, { dy: 80 }) }}><Phone t={t} notifyAt={e.notifyAt} tapAt={e.tapAt} ry={e.ry} scale={e.scale} app={e.app} title={e.title} done={e.done} cmd={e.cmd} tasks={e.tasks} /></Abs>;
    case 'logos': return <Abs x={e.x} y={e.y} style={{ zIndex: z }}><Row gap={e.gap ?? 14}>{e.logos.map((b, i) => <div key={i} style={rise(t, e.at + i * 0.3)}><LogoTile b={b} size={e.size ?? 80} /></div>)}</Row></Abs>;
    case 'ban': return <Abs x={e.x} y={e.y} style={{ zIndex: z ?? 30 }}><Ban t={t} at={e.at} size={e.size ?? 160} /></Abs>;
    case 'note': return <Abs x={e.x} y={e.y} style={{ opacity: 0.85 * Math.min(1, Math.max(0, (t - e.at) / 0.6)), fontFamily: ZH, fontSize: 18, color: CREAM, zIndex: z }}>{e.s}</Abs>;
    case 'flyers': return <Flyers t={t} at={e.at} until={e.until} x0={e.x0} x1={e.x1} y={e.y} n={e.n}>{() => <Pill glass icon={e.icon} size={20}>{e.s}</Pill>}</Flyers>;
    case 'flash': return t >= e.at && t < e.at + 0.4 ? <AbsoluteFill style={{ background: e.color ?? '#fff', opacity: 1 - (t - e.at) / 0.4, zIndex: 80 }} /> : null;
  }
  return null;
};

// ----------------------------------------------------------------------------------------------------
// Auto sound design: every visual beat gets a cue. De-duplicated within 0.28 s (higher priority wins).
// ----------------------------------------------------------------------------------------------------
type Cue = [number, string, number, number]; // time, sfx name, volume, priority
export const orangeCues = (cfg: OrangeConfig): [number, string, number][] => {
  const out: Cue[] = [];
  const add = (t: number, n: string, v: number, p: number) => out.push([t, n, v, p]);
  const walk = (e: OEl) => {
    switch (e.type) {
      case 'phase': e.els.forEach(walk); break;
      case 'title': add(e.at, 'whoosh', 0.09, 2); break;
      case 'stamp': add(e.at, e.red ? 'stamp' : 'pop', e.red ? 0.13 : 0.11, 3); break;
      case 'card': add(e.at, 'card-place', 0.08, 1); break;
      case 'cards': e.items.forEach((c) => add(c.at, 'card-place', 0.08, 1)); break;
      case 'bignum': add(e.at, 'scroll', 0.06, 1); break;
      case 'ticker': e.items.forEach(([, a]) => add(a, 'swish', 0.07, 2)); break;
      case 'chips': e.items.forEach(([, a]) => add(a, 'pop', 0.08, 1)); break;
      case 'shot': (e.boxes ?? []).forEach((b) => add(b.at, 'marker', 0.06, 1)); add(e.at, 'whoosh', 0.07, 1); break;
      case 'wall': add(e.at, 'whoosh-2', 0.1, 2); e.mons.forEach((m) => m.done && add(m.done, 'success', 0.06, 1)); break;
      case 'office': add(e.at, 'whoosh-long', 0.12, 3); add(e.at + 1.1, 'sparkle', 0.09, 2); break;
      case 'doors': add(e.at, 'whoosh-2', 0.1, 3); if (e.knockAt !== undefined) e.logos.forEach((_, i) => add(e.knockAt! + i * 0.6, 'hit', 0.06, 1)); break;
      case 'phone': add(e.notifyAt, 'notify', 0.1, 3); add(e.tapAt, 'mouse-click', 0.2, 3); break;
      case 'logos': add(e.at, 'pop', 0.08, 1); break;
      case 'ban': add(e.at, 'error', 0.07, 3); break;
      case 'flash': add(e.at, 'camera-flash', 0.14, 3); break;
    }
  };
  cfg.scenes.forEach((sc) => { add(sc.from, 'swoosh', 0.14, 2); sc.els.forEach(walk); });
  (cfg.extraSfx ?? []).forEach(([a, n, v]) => add(a, n, v, 4));
  out.sort((a, b) => a[0] - b[0] || b[3] - a[3]);
  const res: Cue[] = [];
  for (const c of out) {
    const last = res[res.length - 1];
    if (last && c[0] - last[0] < 0.28) { if (c[3] > last[3]) res[res.length - 1] = c; continue; }
    res.push(c);
  }
  const g = cfg.sfxGain ?? 1;
  return res.map(([a, n, v]) => [a, n, v * g]);
};

export const OrangeVideo: React.FC<{ cfg: OrangeConfig }> = ({ cfg }) => {
  const t = useCurrentFrame() / 30;
  const end = interpolate(t, [cfg.duration - 1.4, cfg.duration], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cues = cfg.sfx === false ? [] : orangeCues(cfg);
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Backdrop t={t} />
      <AbsoluteFill style={{ opacity: end, transform: `perspective(2400px) rotateY(${Math.sin(t * 0.13) * 1.1}deg) rotateX(${Math.cos(t * 0.11) * 0.7}deg)` }}>
        {cfg.scenes.map((sc, i) => (
          <Scene key={i} t={t} a={sc.from} b={sc.to} subs={cfg.subs}>{sc.els.map((e, k) => <R key={k} e={e} t={t} />)}</Scene>
        ))}
      </AbsoluteFill>
      <Subtitles t={t} subs={cfg.subs} />
      {cfg.voice && <Audio src={asset(cfg.voice)} />}
      {cfg.music && <Audio src={asset(cfg.music)} volume={(f) => interpolate(f / 30, [0, 2, cfg.duration - 3, cfg.duration], [0, cfg.musicVolume ?? 0.1, cfg.musicVolume ?? 0.1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />}
      {cues.map(([a, n, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(a * 30))} durationInFrames={90}><Audio src={asset(`sfx/${n}.wav`)} volume={v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
````

## `src/templates/orange/demo.config.ts`

````ts
// Demo content for the ORANGE template. Replace subs / assets / texts with yours — keep the structure.
// Times are seconds on the voice-over timeline. Tip: use S(subs, '关键词') instead of hard numbers.
import { OrangeConfig, S } from './OrangeVideo';
import { SubT, Mon } from '../../kit/orange';

const subs: SubT[] = [
  { start: 0.0, end: 2.8, zh: '电脑上同时开【三个 AI 员工】帮你干活', en: 'Three AI workers running on your computer at once' },
  { start: 2.8, end: 5.4, zh: '你躺沙发上，拿手机【点同意】就行', en: 'You lie on the sofa and just tap Approve' },
  { start: 5.4, end: 8.0, zh: '今天这个开源神器，让你当上【AI 老板】', en: 'This open-source tool makes you the AI boss' },
  { start: 8.0, end: 10.6, zh: '以前用 AI，像把员工关在【黑屋子】里', en: 'Using AI used to be like locking workers in dark rooms' },
  { start: 10.6, end: 13.0, zh: '你得一个个敲门问进度', en: 'You had to knock on each door to check progress' },
  { start: 13.0, end: 16.0, zh: '装上它，直接搬进【透明办公室】', en: 'With it, they move into a glass office' },
  { start: 16.0, end: 18.6, zh: '一个界面，同时派活', en: 'One screen to assign work' },
  { start: 18.6, end: 21.2, zh: '看进度，一眼收成果', en: 'Track progress and collect results at a glance' },
  { start: 21.2, end: 24.0, zh: '第一，【完全开源免费】', en: 'One: fully open source and free' },
  { start: 24.0, end: 26.8, zh: '直接调用你已经登录好的 AI 工具', en: "It uses the AI tools you're already signed in to" },
  { start: 26.8, end: 29.6, zh: '第二，改完之后【并排对比】给你看', en: 'Two: every change shown side by side' },
  { start: 29.6, end: 32.2, zh: '哪句改了，清清楚楚', en: 'Which line changed, crystal clear' },
  { start: 32.2, end: 35.0, zh: '第三，需要你确认时，【手机直接弹出】', en: 'Three: when it needs your OK, your phone pops up' },
  { start: 35.0, end: 37.4, zh: '点一下批准，它继续往下干', en: 'Tap Approve and it keeps going' },
  { start: 37.4, end: 40.6, zh: '真正拉开差距的，是会调动【一群 AI】', en: 'The real edge is running a whole team of AIs' },
  { start: 40.6, end: 43.6, zh: '评论区告诉我，你最想派给 AI 什么活？', en: "Tell me in the comments what you'd hand to AI" },
];
const at = (k: string, o = 0) => S(subs, k, o);

// three "AI workers" — each with a real screen recording (replace with yours)
const MONS: Mon[] = [
  { logo: 'claude', name: 'Model A', task: '写口播稿', src: 'demo/screen_a.mp4', poster: 'demo/screen_a.jpg', from: 0 },
  { logo: 'gemini', name: 'Model B', task: '写批量处理脚本', src: 'demo/screen_b.mp4', poster: 'demo/screen_b.jpg', from: 1 },
  { logo: 'gpt', name: 'Model C', task: '修 bug + 写测试', src: 'demo/screen_c.mp4', poster: 'demo/screen_c.jpg', from: 2 },
];
const end = 44.4;

export const orangeDemo: OrangeConfig = {
  duration: end,
  subs,
  // voice: 'voice.wav',            // ← your de-breathed voice-over in /public
  // music: 'music.mp3', musicVolume: 0.08,
  scenes: [
    // ---------------- HOOK: real "AI wall" + phone approval, then the product page ----------------
    { from: 0, to: 8.0, els: [
      { type: 'phase', at: -1, out: 5.4, els: [
        { type: 'stamp', at: -0.5, x: 760, y: 70, s: '实录 · 3 个模型同时干活', icon: 'video', glass: true, size: 24, rot: 0 },
        { type: 'wall', at: -0.4, mons: MONS.map((m, i) => ({ ...m, elapsed: [18, 40, 12][i] })), w: 560, y: 170 },
        { type: 'stamp', at: 1.7, x: 780, y: 830, s: '×3 同时运行', icon: 'loop', size: 34, rot: -3 },
      ] },
      { type: 'phone', at: 3.0, x: 1240, y: 130, notifyAt: 3.6, tapAt: 4.7, tasks: ['写口播稿', '批量脚本', '修 bug'] },
      { type: 'stamp', at: 4.0, x: 1200, y: 840, s: '躺沙发 · 点同意', icon: 'hand', size: 26, rot: 0 },
      { type: 'phase', at: 5.4, els: [
        { type: 'shot', at: 5.4, x: 160, y: 170, width: 1040, img: 'demo/web_landing.png', crop: { x: 120, y: 60, w: 1700, h: 760 },
          focus: [{ at: 5.9, x: 600, y: 300, s: 1.5 }], boxes: [{ at: 6.2, x: 170, y: 100, w: 600, h: 50, label: 'GitHub 开源' }], source: 'your-product.dev' },
        { type: 'cards', at: 0, x: 1330, y: 200, w: 460, items: [{ at: 6.0, s: 'GitHub 开源神器', icon: 'star' }, { at: 6.7, s: 'Your Product', icon: 'code' }] },
        { type: 'stamp', at: 7.0, x: 1360, y: 520, s: '当上 AI 老板', icon: 'crown', size: 44, rot: -8 },
        { type: 'logos', at: 7.4, x: 1380, y: 640, logos: ['claude', 'gemini', 'gpt'], size: 70 },
      ] },
    ] },
    // ---------------- METAPHOR: dark rooms → glass office (give it the full sentence) ----------------
    { from: 8.0, to: 16.0, els: [
      { type: 'phase', at: 8.0, out: 13.6, els: [
        { type: 'headline', at: 8.1, y: 140, s: '以前：每个 AI 关在【黑屋子】里', size: 56 },
        { type: 'doors', at: 13.0, logos: ['claude', 'gemini', 'gpt'], knockAt: at('敲门') + 0.1 },
        { type: 'ticker', items: [['咚咚 · 进度怎么样？', at('敲门') + 0.1, 'hand'], ['一个个敲门问…', at('敲门') + 1.0, 'loop']], at: 0, x: 460, y: 600, w: 1000, size: 50, until: 12.8 },
      ] },
      { type: 'phase', at: 13.5, els: [
        { type: 'office', at: 13.5, booths: MONS },
        { type: 'stamp', at: 14.7, x: 640, y: 830, s: '谁在干嘛 · 一眼看见', icon: 'star', size: 34, rot: -3 },
        { type: 'stamp', at: 15.3, x: 1080, y: 830, s: '不用再敲门', icon: 'check', glass: true, size: 34, rot: 3 },
      ] },
    ] },
    // ---------------- one screen, assign work → wall with results ----------------
    { from: 16.0, to: 21.2, els: [
      { type: 'phase', at: 16.0, out: 18.6, els: [
        { type: 'title', at: 16.0, s: '一个界面，同时【派活】' },
        { type: 'shot', at: 16.1, x: 120, y: 190, width: 1060, video: 'demo/app_chat.mp4', img: 'demo/app_chat.png', srcW: 1920, srcH: 1080, tag: '实录 · 依次派出 3 个任务',
          focus: [{ at: 16.5, x: 1000, y: 400, s: 1.3 }], boxes: [{ at: 16.9, x: 0, y: 70, w: 300, h: 260, label: '3 个任务' }] },
        { type: 'logos', at: 16.6, x: 1330, y: 300, logos: ['claude', 'gemini', 'gpt'], size: 110 },
        { type: 'stamp', at: 17.6, x: 1340, y: 480, s: '运行中 3', icon: 'loop', size: 40, rot: -3 },
      ] },
      { type: 'phase', at: 18.6, els: [
        { type: 'wall', at: 18.6, mons: MONS.map((m, i) => ({ ...m, from: 6, elapsed: [30, 70, 40][i], done: 19.6 + i * 0.4 })), w: 540, y: 180 },
        { type: 'stamp', at: 18.8, x: 760, y: 60, s: '看进度', icon: 'chart', glass: true, size: 30, rot: 0 },
        { type: 'stamp', at: 19.8, x: 980, y: 60, s: '一眼收成果', icon: 'check', size: 30, rot: 0 },
      ] },
    ] },
    // ---------------- feature 1: free / BYO subscription ----------------
    { from: 21.2, to: 26.8, els: [
      { type: 'title', at: 21.2, n: '1', s: '完全开源免费，【不割韭菜】' },
      { type: 'shot', at: 21.6, x: 100, y: 200, width: 1100, img: 'demo/web_landing.png', crop: { x: 120, y: 60, w: 1700, h: 760 },
        focus: [{ at: 22.6, x: 700, y: 470, s: 1.6 }, { at: 25.0, x: 600, y: 610, s: 1.6 }],
        boxes: [{ at: 22.9, x: 175, y: 445, w: 1350, h: 50, label: '自带订阅 · 不倒卖 Token' }, { at: 25.2, x: 175, y: 575, w: 560, h: 80, label: '开源免费', below: true }], source: 'your-product.dev' },
      { type: 'bignum', at: 22.2, x: 1320, y: 210, label: '要花的钱', to: 0, from: 99, prefix: '$', size: 110, w: 480 },
      { type: 'ticker', at: 0, items: [['Model A 已登录 ✓', 24.1, 'check'], ['Model B 已登录 ✓', 24.9, 'check'], ['Model C 已登录 ✓', 25.7, 'check']], x: 1240, y: 520, w: 640, size: 40 },
    ] },
    // ---------------- feature 2: side-by-side diff ----------------
    { from: 26.8, to: 32.2, els: [
      { type: 'title', at: 26.8, n: '2', s: '改完之后，【并排对比】' },
      { type: 'shot', at: 27.0, x: 90, y: 180, width: 1300, img: 'demo/app_diff.png', srcW: 1920, srcH: 1080,
        focus: [{ at: 27.8, x: 1100, y: 330, s: 1.55 }, { at: 30.0, x: 760, y: 260, s: 2.1 }],
        boxes: [{ at: 28.2, until: 29.8, x: 395, y: 95, w: 700, h: 290, label: '改之前' }, { at: 28.9, until: 29.8, x: 1120, y: 95, w: 700, h: 290, label: '改之后' }, { at: 30.0, x: 410, y: 160, w: 640, h: 36, label: '这句改了', below: true }] },
      { type: 'cards', at: 0, x: 1480, y: 230, w: 360, size: 30, items: [{ at: 28.3, s: '删掉的', icon: 'x' }, { at: 29.0, s: '新写的', icon: 'check' }] },
      { type: 'bignum', at: 29.8, x: 1480, y: 470, label: '改动行数', to: 22, prefix: '+', size: 80, w: 360 },
      { type: 'stamp', at: 31.0, x: 1480, y: 720, s: '不满意 · 一键撤回', icon: 'loop', size: 28, rot: -3 },
    ] },
    // ---------------- feature 3: phone approval ----------------
    { from: 32.2, to: 37.4, els: [
      { type: 'title', at: 32.2, n: '3', s: '需要确认时，【手机直接弹出】' },
      { type: 'shot', at: 32.4, x: 110, y: 200, width: 980, img: 'demo/app_settings.png', srcW: 1920, srcH: 1080,
        focus: [{ at: 33.0, x: 1480, y: 490, s: 1.8 }], boxes: [{ at: 33.4, x: 1122, y: 385, w: 718, h: 207, label: '多端同步 · 手机推送' }] },
      { type: 'phone', at: 32.8, x: 1260, y: 110, notifyAt: 33.9, tapAt: 35.4, tasks: ['写口播稿', '批量脚本', '修 bug'], scale: 1.1 },
      { type: 'stamp', at: 34.3, x: 200, y: 700, s: '手机弹出', icon: 'chat', glass: true, size: 30, rot: 0 },
      { type: 'stamp', at: 35.5, x: 480, y: 700, s: '点一下批准', icon: 'check', size: 30, rot: 0 },
      { type: 'stamp', at: 36.3, x: 790, y: 700, s: '继续往下干', icon: 'arrow', size: 30, rot: 0 },
      { type: 'note', at: 33.0, x: 1270, y: 840, s: '* 手机界面示意' },
    ] },
    // ---------------- ending: team of AIs + CTA ----------------
    { from: 37.4, to: end + 1, els: [
      { type: 'headline', at: 37.5, y: 60, s: '而是会调动【一群 AI 并行干活】', size: 52 },
      { type: 'wall', at: 37.6, mons: MONS.map((m, i) => ({ ...m, from: 7, elapsed: [38, 118, 60][i], done: 38.8 + i * 0.6 })), w: 530, y: 190 },
      { type: 'stamp', at: 39.6, x: 760, y: 600, s: '3 / 3 完成', icon: 'check', size: 46, rot: -4 },
      { type: 'ticker', at: 0, items: [['你最想派给 AI 什么活？', 40.7, 'chat'], ['评论区见 👇', 42.2, 'star']], x: 360, y: 760, w: 1200, size: 54 },
    ] },
  ],
};
````

## `src/templates/checker/CheckerVideo.tsx`

````tsx
// CheckerVideo — renders a CheckerConfig (scenes with transitions → elements) with the kinetic-collage kit.
import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Brand, EIO, LogoTile, fx, lerp } from '../../kit/core';
import {
  Ban, BlurDefs, Box, Bubble, Card3D, Checker, Clicks, Cmd, Corners, Counter, DISP, Emoji, Enter, Field, Flash, Flood, Folder, GREEN, INK, Key, Kin, KinMode, LabelCard,
  Mat, ORANGE, Paper, RED, Screen, SERIF, Shades, Sticker, Subs, SubT, Term, TipTag, Toggle, TV, YEL, ZH,
} from '../../kit/checker';

const asset = (p: string) => (/^(https?:|data:)/.test(p) ? p : staticFile(p));
export const COLORS = { GREEN, ORANGE, RED, YEL, INK, BLUE: '#0B2BD8', WHITE: '#fff' };

// ----------------------------------------------------------------------------------------------------
type Base = { at: number; out?: number; z?: number };
export type CEl =
  | (Base & { type: 'kin'; lines: string[]; size: number; mode?: KinMode; font?: 'display' | 'serif' | 'zh'; color?: string; colors?: string[]; x?: number; y?: number; w?: number; align?: 'left' | 'center' | 'right'; italic?: boolean; weight?: number; lh?: number; seed?: string })
  | (Base & { type: 'tip'; n: string; title: string; color?: string; end: number })
  | (Base & { type: 'card3d'; x: number; y: number; ry?: number; rx?: number; rz?: number; enter?: Enter; exit?: Enter; scale?: number; shadow?: boolean; child: CEl })
  | (Base & { type: 'screen'; w: number; h?: number; img?: string; video?: string; from?: number; rate?: number; srcW?: number; srcH?: number; base?: { x: number; y: number; s: number }; focus?: Key[]; boxes?: Box[] })
  | (Base & { type: 'sticker'; s: string; x: number; y: number; bg?: string; color?: string; size?: number; rot?: number; display?: boolean })
  | (Base & { type: 'emoji'; e: string; x: number; y: number; size?: number; rot?: number })
  | (Base & { type: 'bubble'; s: string; x: number; y: number; color?: 'blue' | 'green' | 'white'; tail?: 'left' | 'right'; size?: number; maxW?: number })
  | (Base & { type: 'counter'; x: number; y: number; from: number; to: number; dur: number; prefix?: string; suffix?: string; size?: number; color?: string; decimals?: number })
  | (Base & { type: 'field'; color: string; from?: 'left' | 'right' | 'top' | 'bottom' | 'cut'; els?: CEl[]; out: number })
  | (Base & { type: 'flash'; color?: string })
  | (Base & { type: 'flood'; dur: number; n?: number; kind?: 'label' | 'folder'; cards: [string, string?][]; seed?: string })
  | (Base & { type: 'folder'; x: number; y: number; w?: number; label?: string; color?: string; openAt?: number })
  | (Base & { type: 'shades'; x?: number; y: number; px?: number; drop?: number })
  | (Base & { type: 'ban'; x: number; y: number; size?: number })
  | (Base & { type: 'cmd'; s: string; x: number; y: number; size?: number })
  | (Base & { type: 'term'; x: number; y: number; lines: [number, string, string?][]; w?: number; h?: number; title?: string })
  | (Base & { type: 'toggle'; x: number; y: number; label: string; size?: number })
  | (Base & { type: 'clicks'; pts: [number, number, number][] })
  | (Base & { type: 'tv'; x: number; y: number; w: number; label?: string; child?: CEl; seed?: string })
  | (Base & { type: 'mat' })
  | (Base & { type: 'paper'; x: number; y: number; w: number; h: number; rot?: number; child?: CEl; seed?: string })
  | (Base & { type: 'logo'; b: Brand; x: number; y: number; size?: number })
  | (Base & { type: 'img'; src: string; x: number; y: number; w: number; h: number; r?: number });
export type Transition = 'cut' | 'whip' | 'whipL' | 'zoom';
export type CScene = { from: number; to: number; tr?: Transition; els: CEl[] };
export type CheckerConfig = {
  duration: number; subs: SubT[]; scenes: CScene[]; corners?: [string, string];
  voice?: string; music?: string; musicVolume?: number; sfx?: boolean; sfxGain?: number; extraSfx?: [number, string, number][];
};
export const S = (subs: SubT[], needle: string, offset = 0) => {
  const s = subs.find((x) => x.zh.includes(needle));
  if (!s) throw new Error(`subtitle not found: ${needle}`);
  return +(s.start + offset).toFixed(2);
};

const fontOf = (f?: string) => (f === 'serif' ? SERIF : f === 'zh' ? ZH : DISP);
const Abs: React.FC<{ x: number; y: number; z?: number; children: React.ReactNode }> = ({ x, y, z, children }) => <div style={{ position: 'absolute', left: x, top: y, zIndex: z }}>{children}</div>;

const R: React.FC<{ e: CEl; t: number }> = ({ e, t }) => {
  const vis = t >= e.at - 0.01 && t <= (e.out ?? 1e9) + 0.5;
  switch (e.type) {
    case 'kin': return <Kin t={t} at={e.at} out={e.out} lines={e.lines} size={e.size} mode={e.mode} font={fontOf(e.font)} weight={e.font === 'zh' ? 900 : e.weight ?? 400} color={e.color} colors={e.colors} x={e.x} y={e.y} w={e.w} align={e.align} italic={e.italic} lh={e.lh ?? (e.font === 'zh' ? 1.15 : undefined)} seed={e.seed ?? e.lines.join('')} z={e.z} />;
    case 'tip': return <TipTag t={t} at={e.at} n={e.n} title={e.title} color={e.color} end={e.end} />;
    case 'card3d': return <Card3D t={t} at={e.at} out={e.out} x={e.x} y={e.y} ry={e.ry} rx={e.rx} rz={e.rz} enter={e.enter} exit={e.exit} scale={e.scale} shadow={e.shadow} z={e.z}><R e={e.child} t={t} /></Card3D>;
    case 'screen': return <Screen t={t} w={e.w} h={e.h} img={e.img ? asset(e.img) : undefined} video={e.video ? asset(e.video) : undefined} at={e.at} from={e.from} rate={e.rate} srcW={e.srcW} srcH={e.srcH} base={e.base} focus={e.focus} boxes={e.boxes} until={e.out} />;
    case 'sticker': return <Abs x={e.x} y={e.y} z={e.z ?? 12}><Sticker t={t} at={e.at} out={e.out} bg={e.bg} color={e.color} size={e.size} rot={e.rot} font={e.display ? DISP : ZH}>{e.s}</Sticker></Abs>;
    case 'emoji': return <Abs x={e.x} y={e.y} z={e.z ?? 12}><Emoji t={t} at={e.at} out={e.out} e={e.e} size={e.size} rot={e.rot} /></Abs>;
    case 'bubble': return <Abs x={e.x} y={e.y} z={e.z ?? 14}><Bubble t={t} at={e.at} out={e.out} text={e.s} color={e.color} tail={e.tail} size={e.size} maxW={e.maxW} /></Abs>;
    case 'counter': return <Abs x={e.x} y={e.y} z={e.z ?? 12}><Counter t={t} at={e.at} out={e.out} from={e.from} to={e.to} dur={e.dur} prefix={e.prefix} suffix={e.suffix} size={e.size} color={e.color} decimals={e.decimals} /></Abs>;
    case 'field': return <Field t={t} at={e.at} out={e.out} color={e.color} from={e.from}>{(e.els ?? []).map((c, i) => <R key={i} e={c} t={t} />)}</Field>;
    case 'flash': return <Flash t={t} at={e.at} color={e.color} />;
    case 'flood': return <Flood t={t} at={e.at} dur={e.dur} out={e.out} n={e.n} seed={e.seed} cw={e.kind === 'folder' ? 420 : 420} ch={e.kind === 'folder' ? 300 : 260}
      render={(i) => { const [a, b] = e.cards[i % e.cards.length]; return e.kind === 'folder' ? <Folder w={420} label={a} /> : <LabelCard title={a} sub={b} />; }} />;
    case 'folder': return vis ? <Abs x={e.x} y={e.y} z={e.z}><div style={{ opacity: fx(t, e.at, 0.3) * (1 - fx(t, e.out ?? 1e9, 0.3)), transform: `translateY(${(1 - fx(t, e.at, 0.5)) * -300}px)` }}><Folder w={e.w} label={e.label} color={e.color} open={e.openAt ? fx(t, e.openAt, 0.4) : 0} /></div></Abs> : null;
    case 'shades': return <div style={{ position: 'absolute', left: e.x ?? 0, width: e.x === undefined ? 1920 : undefined, top: e.y, display: 'flex', justifyContent: 'center', zIndex: e.z ?? 20, opacity: 1 - fx(t, e.out ?? 1e9, 0.3) }}><Shades t={t} at={e.at} px={e.px} drop={e.drop} /></div>;
    case 'ban': return <Abs x={e.x} y={e.y} z={e.z ?? 20}><Ban t={t} at={e.at} out={e.out} size={e.size} /></Abs>;
    case 'cmd': return <Abs x={e.x} y={e.y} z={e.z ?? 12}><Cmd t={t} at={e.at} out={e.out} s={e.s} size={e.size} /></Abs>;
    case 'term': return vis ? <Abs x={e.x} y={e.y} z={e.z}><div style={{ opacity: fx(t, e.at, 0.3) * (1 - fx(t, e.out ?? 1e9, 0.3)) }}><Term t={t} at={e.at} lines={e.lines} w={e.w} h={e.h} title={e.title} /></div></Abs> : null;
    case 'toggle': return vis ? <Abs x={e.x} y={e.y} z={e.z}><Toggle t={t} at={e.at} label={e.label} size={e.size} /></Abs> : null;
    case 'clicks': return <AbsoluteFill style={{ zIndex: e.z ?? 50 }}><Clicks t={t} pts={e.pts} /></AbsoluteFill>;
    case 'tv': return vis ? <Abs x={e.x} y={e.y} z={e.z}><div style={{ opacity: 1 - fx(t, e.out ?? 1e9, 0.3) }}><TV t={t} w={e.w} label={e.label} on={e.at} seed={e.seed}>{e.child && <R e={e.child} t={t} />}</TV></div></Abs> : null;
    case 'mat': return vis ? <Mat /> : null;
    case 'paper': return vis ? <Paper t={t} at={e.at} x={e.x} y={e.y} w={e.w} h={e.h} rot={e.rot} seed={e.seed}>{e.child && <R e={e.child} t={t} />}</Paper> : null;
    case 'logo': return vis ? <Abs x={e.x} y={e.y} z={e.z}><div style={{ transform: `scale(${fx(t, e.at, 0.4)})`, opacity: 1 - fx(t, e.out ?? 1e9, 0.3) }}><LogoTile b={e.b} size={e.size ?? 200} /></div></Abs> : null;
    case 'img': return vis ? <Abs x={e.x} y={e.y} z={e.z}><Img src={asset(e.src)} style={{ width: e.w, height: e.h, objectFit: 'cover', borderRadius: e.r ?? 18 }} /></Abs> : null;
  }
  return null;
};

// ---------------- scene wrapper: transition + per-subtitle camera beat ----------------
const BEATS: [number, number, number, number][] = [[0, 0, 1, 0], [-14, 6, 1.025, -0.4], [12, -8, 1.04, 0.5], [-8, -4, 1.015, 0.2], [14, 8, 1.035, -0.5], [-10, -2, 1.02, 0.3]];
const beat = (t: number, a: number, subs: SubT[]) => {
  const idx = subs.filter((s) => s.start >= a - 0.05 && s.start <= t);
  let c = { x: 0, y: 0, s: 1, r: 0 };
  idx.forEach((s, i) => { const [x, y, sc, r] = BEATS[(i + 1) % BEATS.length]; const p = fx(t, s.start, 0.9, EIO); c = { x: lerp(c.x, x, p), y: lerp(c.y, y, p), s: lerp(c.s, sc, p), r: lerp(c.r, r, p) }; });
  return c;
};
const Sc: React.FC<{ t: number; a: number; b: number; kind: Transition; subs: SubT[]; children: React.ReactNode }> = ({ t, a, b, kind, subs, children }) => {
  if (t < a - 0.01 || t >= b) return null;
  const p = fx(t, a, 0.35, EIO);
  let tf = '';
  let filter: string | undefined;
  if (kind === 'whip' || kind === 'whipL') { const d = kind === 'whip' ? 1 : -1; tf = `translateX(${d * 1920 * (1 - p)}px)`; if (p < 0.98) filter = `url(#mbx${p < 0.5 ? 70 : 40})`; }
  if (kind === 'zoom') { tf = `scale(${lerp(1.35, 1, p)})`; if (p < 0.98) filter = `blur(${(1 - p) * 16}px)`; }
  const bt = beat(t, a, subs);
  return (
    <AbsoluteFill style={{ transform: tf, filter }}>
      <AbsoluteFill style={{ transform: `translate(${bt.x}px, ${bt.y}px) scale(${bt.s}) rotate(${bt.r}deg)` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- auto sound design ----------------
type Cue = [number, string, number, number];
export const checkerCues = (cfg: CheckerConfig): [number, string, number][] => {
  const out: Cue[] = [];
  const add = (t: number, n: string, v: number, p: number) => out.push([t, n, v, p]);
  const walk = (e: CEl) => {
    switch (e.type) {
      case 'kin': add(e.at, e.mode === 'slam' ? 'impact' : 'swish', e.mode === 'slam' ? 0.14 : 0.08, e.mode === 'slam' ? 3 : 2); break;
      case 'tip': add(e.at, 'impact', 0.17, 4); add(e.at + 0.25, 'swish', 0.08, 2); break;
      case 'card3d': add(e.at, e.enter === 'drop' ? 'card-place' : 'whoosh', 0.09, 2); walk(e.child); break;
      case 'screen': (e.boxes ?? []).forEach((b) => add(b.at, 'marker', 0.07, 1)); break;
      case 'sticker': add(e.at, e.bg === RED ? 'stamp' : 'pop', e.bg === RED ? 0.12 : 0.1, 3); break;
      case 'emoji': add(e.at, 'pop', 0.1, 2); break;
      case 'bubble': add(e.at, 'notify', 0.1, 3); break;
      case 'counter': add(e.at, 'scroll', 0.08, 2); add(e.at + e.dur, 'success', 0.08, 2); break;
      case 'field': add(e.at, 'swoosh', 0.13, 3); (e.els ?? []).forEach(walk); break;
      case 'flash': add(e.at, 'camera-flash', 0.14, 3); break;
      case 'flood': { const n = Math.min(6, e.n ?? 18); for (let i = 0; i < n; i++) add(e.at + (i / n) * e.dur, 'card-place', 0.08, 1); break; }
      case 'folder': add(e.at, 'card-place', 0.09, 2); break;
      case 'shades': add(e.at, 'whoosh', 0.08, 2); add(e.at + 0.9, 'hit', 0.13, 3); break;
      case 'ban': add(e.at, 'error', 0.09, 3); break;
      case 'cmd': add(e.at, 'typing', 0.07, 2); break;
      case 'term': add(e.at, 'typing', 0.06, 1); break;
      case 'toggle': add(e.at, 'mouse-click', 0.15, 2); break;
      case 'clicks': e.pts.forEach(([a]) => add(a, 'mouse-click', 0.18, 2)); break;
      case 'tv': add(e.at, 'glitch-2', 0.08, 2); if (e.child) walk(e.child); break;
      case 'paper': add(e.at, 'card-place', 0.09, 1); if (e.child) walk(e.child); break;
      case 'logo': add(e.at, 'pop', 0.09, 1); break;
    }
  };
  cfg.scenes.forEach((sc) => {
    if (sc.tr === 'whip' || sc.tr === 'whipL') add(sc.from, 'whip', 0.12, 3);
    if (sc.tr === 'zoom') add(sc.from, 'whoosh-2', 0.12, 3);
    sc.els.forEach(walk);
  });
  (cfg.extraSfx ?? []).forEach(([a, n, v]) => add(a, n, v, 5));
  out.sort((a, b) => a[0] - b[0] || b[3] - a[3]);
  const res: Cue[] = [];
  for (const c of out) {
    const last = res[res.length - 1];
    if (last && c[0] - last[0] < 0.2) { if (c[3] > last[3]) res[res.length - 1] = c; continue; }
    res.push(c);
  }
  const g = cfg.sfxGain ?? 1;
  return res.map(([a, n, v]) => [a, n, v * g]);
};

export const CheckerVideo: React.FC<{ cfg: CheckerConfig }> = ({ cfg }) => {
  const t = useCurrentFrame() / 30;
  const cues = cfg.sfx === false ? [] : checkerCues(cfg);
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <BlurDefs />
      <Checker />
      <AbsoluteFill style={{ opacity: interpolate(t, [cfg.duration - 1.0, cfg.duration - 0.1], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
        {cfg.scenes.map((sc, i) => <Sc key={i} t={t} a={sc.from} b={sc.to} kind={sc.tr ?? 'cut'} subs={cfg.subs}>{sc.els.map((e, k) => <R key={k} e={e} t={t} />)}</Sc>)}
      </AbsoluteFill>
      {cfg.corners && <Corners left={cfg.corners[0]} right={cfg.corners[1]} />}
      <Subs t={t} subs={cfg.subs} />
      {cfg.voice && <Audio src={asset(cfg.voice)} />}
      {cfg.music && <Audio src={asset(cfg.music)} volume={(f) => interpolate(f / 30, [0, 2, cfg.duration - 3, cfg.duration], [0, cfg.musicVolume ?? 0.1, cfg.musicVolume ?? 0.1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />}
      {cues.map(([a, n, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(a * 30))} durationInFrames={90}><Audio src={asset(`sfx/${n}.wav`)} volume={v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
````

## `src/templates/checker/demo.config.ts`

````ts
// Demo content for the CHECKER (kinetic collage) template. Replace subs / assets / texts with yours — keep the structure.
import { CheckerConfig, COLORS as K } from './CheckerVideo';
import { SubT } from '../../kit/checker';

const subs: SubT[] = [
  { start: 0.0, end: 2.6, zh: '新模型刚发布，评分直接刷爆', en: 'A brand-new model just dropped and topped the charts' },
  { start: 2.6, end: 5.0, zh: '限时优惠，只剩这两天', en: 'Limited-time deal, only two days left' },
  { start: 5.0, end: 7.6, zh: '千万别错过', en: "Don't miss it" },
  { start: 7.6, end: 10.4, zh: '很多人装完两天就劝退', en: 'Many people quit after two days' },
  { start: 10.4, end: 13.2, zh: '满屏英文，根本看不懂', en: "Screens full of English they can't read" },
  { start: 13.2, end: 16.0, zh: '今天 3 个用法，效率直接翻倍', en: 'Three tricks today to double your output' },
  { start: 16.0, end: 19.0, zh: '第一招：一句话把界面改成中文', en: 'Tip one: one sentence to switch the UI to Chinese' },
  { start: 19.0, end: 21.8, zh: '把汉化文件丢给它，它自己改', en: 'Hand it the translation file and it does the rest' },
  { start: 21.8, end: 24.6, zh: '第二招：多开几个智能体并行干活', en: 'Tip two: run several agents in parallel' },
  { start: 24.6, end: 27.4, zh: '一个写稿，一个写代码，一个修 bug', en: 'One writes, one codes, one fixes bugs' },
  { start: 27.4, end: 30.4, zh: '第三招：一行命令直接调起来', en: 'Tip three: launch it with a single command' },
  { start: 30.4, end: 33.2, zh: '敲完回车，结果自动出来', en: 'Hit enter and the results appear' },
  { start: 33.2, end: 36.0, zh: '顺眼又好用，效率翻倍', en: 'Cleaner, easier, twice as fast' },
  { start: 36.0, end: 39.4, zh: '评论区告诉我，你最想要哪一招？', en: 'Tell me in the comments which trick you want' },
];
const EN_WORDS: [string, string][] = [['Workspace', 'what?'], ['Customizations', '???'], ['Automations', 'huh'], ['Turbo', 'what?'], ['Request Review', '???'], ['Thinking effort', '???'], ['Marketplace', 'huh'], ['Notifications', 'what?']];

export const checkerDemo: CheckerConfig = {
  duration: 39.8,
  subs,
  corners: ['YOUR SERIES · 3 TIPS', '你的栏目名'],
  // voice: 'voice.wav',
  scenes: [
    // ---------------- HOOK ----------------
    { from: 0, to: 2.6, els: [
      { type: 'kin', at: 0.05, lines: ['NEW MODEL'], size: 150, x: 90, y: 150, w: 900, align: 'left', out: 2.4 },
      { type: 'kin', at: 0.3, lines: ['X-1'], size: 400, color: K.GREEN, x: 80, y: 290, w: 900, align: 'left', out: 2.4 },
      { type: 'card3d', at: 0.55, out: 2.45, x: 1390, y: 500, ry: -22, rx: 4, enter: 'right', child:
        { type: 'screen', at: 0.55, w: 820, h: 600, img: 'demo/app_chat.png', srcW: 1920, srcH: 1080, base: { x: 900, y: 420, s: 1.5 }, focus: [{ at: 1.1, x: 900, y: 330, s: 2.0 }],
          boxes: [{ at: 1.0, x: 400, y: 130, w: 940, h: 80, color: K.GREEN }] } },
      { type: 'sticker', at: 1.05, x: 760, y: 250, s: 'NEW', bg: K.GREEN, color: K.INK, size: 44, rot: -10, display: true },
      { type: 'sticker', at: 1.5, x: 120, y: 760, s: '评分刷爆', bg: K.ORANGE, color: '#fff', size: 50, rot: -4 },
      { type: 'emoji', at: 1.8, x: 560, y: 720, e: '🏆', size: 120, rot: 10 },
      { type: 'emoji', at: 2.1, x: 690, y: 690, e: '🔥', size: 110, rot: -8 },
    ] },
    { from: 2.6, to: 5.0, els: [
      { type: 'kin', at: 2.62, lines: ['LIMITED', 'OFFER'], size: 250, font: 'serif', italic: true, weight: 700, color: K.YEL, y: 110, mode: 'stretch', out: 4.85, lh: 0.95 },
      { type: 'sticker', at: 3.3, x: 720, y: 700, s: '只剩这两天', bg: K.RED, color: '#fff', size: 58, rot: -3 },
      { type: 'counter', at: 3.6, x: 1440, y: 560, from: 7, to: 2, dur: 0.9, prefix: '', suffix: ' DAYS', size: 130, color: '#fff', out: 4.9 },
      { type: 'emoji', at: 3.9, x: 250, y: 560, e: '⏰', size: 150, rot: -12, out: 4.9 },
    ] },
    { from: 5.0, to: 7.6, els: [
      { type: 'field', at: 5.0, out: 7.5, color: K.BLUE, els: [{ type: 'kin', at: 5.05, lines: ["DON'T", 'MISS IT'], size: 300, y: 150, mode: 'stretch', out: 7.2 }] },
    ] },
    // ---------------- PAIN ----------------
    { from: 7.6, to: 13.2, tr: 'whip', els: [
      { type: 'kin', at: 7.65, lines: ['TOO HARD?'], size: 150, y: 40, out: 9.2 },
      { type: 'card3d', at: 7.65, out: 10.3, x: 960, y: 560, rx: 6, enter: 'up', exit: 'drop', child:
        { type: 'screen', at: 7.65, w: 1240, h: 640, img: 'demo/app_settings.png', srcW: 1920, srcH: 1080, base: { x: 1100, y: 500, s: 1.05 }, focus: [{ at: 8.1, x: 1150, y: 460, s: 1.3, d: 3 }] } },
      { type: 'kin', at: 9.3, lines: ['两天劝退'], font: 'zh', size: 230, color: K.RED, y: 330, mode: 'slam', out: 10.3 },
      { type: 'ban', at: 9.45, x: 1500, y: 160, size: 200, out: 10.35 },
      { type: 'flood', at: 10.45, dur: 1.7, out: 13.15, n: 14, cards: EN_WORDS },
    ] },
    { from: 13.2, to: 16.0, tr: 'zoom', els: [
      { type: 'kin', at: 13.25, lines: ['3'], size: 620, color: K.ORANGE, x: 120, y: 160, w: 520, mode: 'slam', out: 15.8 },
      { type: 'kin', at: 13.5, lines: ['个用法', '效率翻倍'], font: 'zh', size: 140, x: 700, y: 240, w: 1100, align: 'left', out: 15.8 },
      { type: 'counter', at: 14.4, x: 760, y: 620, from: 1, to: 2, dur: 0.9, size: 230, out: 15.85 },
      { type: 'sticker', at: 15.0, x: 1240, y: 700, s: '3 个隐藏用法', bg: K.GREEN, color: K.INK, size: 52, rot: -5, out: 15.85 },
    ] },
    // ---------------- TIP 01 ----------------
    { from: 16.0, to: 21.8, els: [
      { type: 'tip', at: 16.0, n: '01', title: '一句话汉化', end: 21.7 },
      { type: 'bubble', at: 17.8, x: 980, y: 210, s: '把界面改成中文', color: 'blue', tail: 'right', size: 50, out: 21.6 },
      { type: 'folder', at: 19.0, x: 330, y: 380, w: 460, label: 'zh-CN 汉化包', openAt: 19.5, out: 21.6 },
      { type: 'bubble', at: 20.0, x: 1040, y: 560, s: '收到，开始自己改…', color: 'green', tail: 'left', size: 50, out: 21.6 },
      { type: 'sticker', at: 21.0, x: 1300, y: 790, s: 'EN → 中文', bg: K.GREEN, color: K.INK, size: 60, rot: -8, out: 21.7 },
    ] },
    // ---------------- TIP 02 ----------------
    { from: 21.8, to: 27.4, tr: 'whip', els: [
      { type: 'tip', at: 21.8, n: '02', title: '多开智能体', color: K.GREEN, end: 27.3 },
      ...(['a', 'b', 'c'] as const).map((k, i) => ({ type: 'tv' as const, at: 23.4 + i * 0.4, x: 140 + i * 580, y: 330, w: 520, label: ['写稿', '写代码', '修 bug'][i], seed: k,
        child: { type: 'img' as const, at: 23.4 + i * 0.4, src: `demo/screen_${k}.jpg`, x: 0, y: 0, w: 416, h: 316, r: 0 } })),
      { type: 'sticker', at: 24.8, x: 220, y: 800, s: '一个写稿', bg: K.YEL, color: K.INK, size: 44, rot: -5 },
      { type: 'sticker', at: 25.6, x: 800, y: 800, s: '一个写代码', bg: K.YEL, color: K.INK, size: 44, rot: 4 },
      { type: 'sticker', at: 26.4, x: 1380, y: 800, s: '一个修 bug', bg: K.YEL, color: K.INK, size: 44, rot: -4 },
    ] },
    // ---------------- TIP 03 ----------------
    { from: 27.4, to: 33.2, tr: 'whipL', els: [
      { type: 'tip', at: 27.4, n: '03', title: '一行命令', color: K.YEL, end: 33.1 },
      { type: 'cmd', at: 29.0, x: 640, y: 280, s: '/run report', size: 110, out: 30.3 },
      { type: 'term', at: 30.4, x: 510, y: 250, w: 900, h: 460, title: 'Terminal · 示意', lines: [[0, '$ agent run report'], [0.8, '✓ 读取 3 份资料'], [1.4, '✓ 生成汇总表 summary.md'], [2.0, '✓ 完成，用时 12s']], out: 33.1 },
      { type: 'toggle', at: 31.8, x: 600, y: 780, label: '自动执行', size: 44 },
      { type: 'clicks', at: 31.8, pts: [[31.8, 650, 800]] },
    ] },
    // ---------------- FINALE: stop-motion + deal-with-it ----------------
    { from: 33.2, to: 36.0, tr: 'zoom', els: [
      { type: 'mat', at: 33.2 },
      { type: 'paper', at: 33.3, x: 260, y: 300, w: 560, h: 360, rot: -6, seed: 'p1', child: { type: 'img', at: 33.3, src: 'demo/screen_a.jpg', x: 20, y: 20, w: 520, h: 320, r: 4 } },
      { type: 'paper', at: 33.6, x: 1100, y: 280, w: 560, h: 360, rot: 5, seed: 'p2', child: { type: 'img', at: 33.6, src: 'demo/screen_b.jpg', x: 20, y: 20, w: 520, h: 320, r: 4 } },
      { type: 'shades', at: 34.0, y: 120, px: 22, drop: 600 },
      { type: 'kin', at: 34.8, lines: ['顺眼一大半'], font: 'zh', size: 170, color: K.GREEN, y: 660, mode: 'slam', out: 35.9 },
      { type: 'emoji', at: 35.2, x: 1500, y: 300, e: '😎', size: 150, rot: 10, out: 35.9 },
    ] },
    // ---------------- CTA ----------------
    { from: 36.0, to: 40, els: [
      { type: 'kin', at: 36.05, lines: ['你选', '哪一招？'], font: 'zh', size: 170, x: 120, y: 200, w: 1000, align: 'left', mode: 'slam' },
      { type: 'bubble', at: 37.0, x: 1150, y: 260, s: '01 汉化', color: 'blue', size: 56 },
      { type: 'bubble', at: 37.5, x: 1250, y: 420, s: '02 多开', color: 'green', size: 56 },
      { type: 'bubble', at: 38.0, x: 1150, y: 580, s: '03 一行命令', color: 'white', size: 56 },
      { type: 'emoji', at: 38.5, x: 1600, y: 700, e: '👇', size: 140 },
    ] },
  ],
};
````

## `src/templates/sky/SkyVideo.tsx`

````tsx
// SkyVideo — template C (背景2 sky-to-sunset). Same element vocabulary as SkyVideo, rendered with kit/sky.
// Generated from SkyVideo.tsx; extra option `bg` = your own background image (otherwise the CSS backdrop).
import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { Ban, Brand, LogoTile, rise, tilt } from '../../kit/core';
import {
  Abs, asset, Backdrop, BigNum, Box, Card, Chips, Counter, CREAM, Doors, Flyers, GlassOffice, Key, Mon, NAVY, Ph, Phone, Pill, RecTag, Row, Scene, Shot, Src, Stamp,
  Subtitles, SubT, T, Ticker, Title, Wall, ZH,
} from '../../kit/sky';

// ----------------------------------------------------------------------------------------------------
// Config types. Times are absolute seconds on the voice-over timeline (use S(subs, '关键词') to find them).
// ----------------------------------------------------------------------------------------------------
type Base = { at: number; z?: number };
export type SEl =
  | (Base & { type: 'phase'; out?: number; els: SEl[] })                                   // fade a group in at `at`, out at `out`
  | (Base & { type: 'title'; s: string; n?: string })                                       // numbered section title (top-left)
  | (Base & { type: 'headline'; s: string; y: number; size?: number; color?: string })      // centred big line
  | (Base & { type: 'text'; s: string; x: number; y: number; size?: number; w?: number; color?: string })
  | (Base & { type: 'stamp'; s: string; x: number; y: number; icon?: string; red?: boolean; glass?: boolean; size?: number; rot?: number })
  | (Base & { type: 'card'; s: string; x: number; y: number; sub?: string; icon?: string; w?: number; size?: number })
  | (Base & { type: 'cards'; x: number; y: number; items: { s: string; at: number; icon?: string; sub?: string }[]; w?: number; size?: number; gap?: number })
  | (Base & { type: 'bignum'; label: string; x: number; y: number; to: number; from?: number; dur?: number; prefix?: string; suffix?: string; decimals?: number; sub?: string; size?: number; w?: number })
  | (Base & { type: 'ticker'; items: [string, number, string?][]; x?: number; y?: number; w?: number; size?: number; until?: number })
  | (Base & { type: 'chips'; items: [string, number, string?][]; x: number; y: number; size?: number; dir?: 'row' | 'column' })
  | (Base & { type: 'shot'; x: number; y: number; width: number; img?: string; video?: string; from?: number; rate?: number; srcW?: number; srcH?: number;
      crop?: { x: number; y: number; w: number; h: number }; focus?: Key[]; boxes?: Box[]; ry?: number; rx?: number; tag?: string; source?: string })
  | (Base & { type: 'wall'; mons: Mon[]; w?: number; y?: number })
  | (Base & { type: 'office'; booths: Mon[]; sign?: string })
  | (Base & { type: 'doors'; logos: Brand[]; knockAt?: number; knockText?: string })   // `at` = door-open time
  | (Base & { type: 'phone'; x: number; y: number; notifyAt: number; tapAt: number; ry?: number; scale?: number; app?: string; title?: string; done?: string; cmd?: string; tasks?: string[] })
  | (Base & { type: 'logos'; logos: Brand[]; x: number; y: number; size?: number; gap?: number })
  | (Base & { type: 'ban'; x: number; y: number; size?: number })
  | (Base & { type: 'note'; s: string; x: number; y: number })                              // small 「示意」-style disclaimer
  | (Base & { type: 'flyers'; until: number; x0: number; x1: number; y: number; n?: number; s: string; icon?: string })
  | (Base & { type: 'flash'; color?: string })
  | (Base & { type: 'node'; render: (t: number) => React.ReactNode; cues?: [number, string, number][] });   // custom component + its sfx cues
export type SScene = { from: number; to: number; els: SEl[]; fade?: number };
export type SkyConfig = {
  duration: number; subs: SubT[]; scenes: SScene[];
  voice?: string; music?: string; musicVolume?: number;
  bg?: string;                                 // optional background image in /public (default: CSS 背景2 look)
  sfx?: boolean;                               // auto sound design (default on)
  sfxGain?: number;                            // multiply all SFX volumes (default 1)
  extraSfx?: [number, string, number][];       // hand-placed cues [time, name, volume]
  overlay?: (t: number) => React.ReactNode;    // drawn above all scenes (e.g. light-leak transitions)
};
/** start time of the first subtitle containing `needle` (lets you key animations to words, survives re-recording) */
export const S = (subs: SubT[], needle: string, offset = 0) => {
  const s = subs.find((x) => x.zh.replace(/[【】]/g, '').includes(needle));
  if (!s) throw new Error(`subtitle not found: ${needle}`);
  return +(s.start + offset).toFixed(2);
};

// ----------------------------------------------------------------------------------------------------
const R: React.FC<{ e: SEl; t: number }> = ({ e, t }) => {
  const z = e.z;
  switch (e.type) {
    case 'phase': return <Ph t={t} a={e.at} b={e.out}>{e.els.map((c, i) => <R key={i} e={c} t={t} />)}</Ph>;
    case 'title': return <Title t={t} at={e.at} s={e.s} n={e.n} />;
    case 'headline': return <Abs x={0} y={e.y} style={{ width: 1920, textAlign: 'center', zIndex: z, ...rise(t, e.at) }}><T s={e.s} size={e.size ?? 56} w={900} color={e.color} /></Abs>;
    case 'text': return <Abs x={e.x} y={e.y} style={{ width: e.w, zIndex: z, ...rise(t, e.at) }}><T s={e.s} size={e.size ?? 40} color={e.color} /></Abs>;
    case 'stamp': return <Abs x={e.x} y={e.y} style={{ zIndex: z ?? 20 }}><Stamp t={t} at={e.at} icon={e.icon} red={e.red} glass={e.glass} size={e.size ?? 36} rot={e.rot ?? -4}>{e.s}</Stamp></Abs>;
    case 'card': return <Abs x={e.x} y={e.y} style={{ zIndex: z }}><Card t={t} at={e.at} s={e.s} sub={e.sub} icon={e.icon} w={e.w} size={e.size} /></Abs>;
    case 'cards': return <Abs x={e.x} y={e.y} style={{ display: 'flex', flexDirection: 'column', gap: e.gap ?? 16, zIndex: z }}>{e.items.map((c, i) => <Card key={i} t={t} at={c.at} s={c.s} sub={c.sub} icon={c.icon} w={e.w} size={e.size} />)}</Abs>;
    case 'bignum': {
      const fmt = (n: number) => `${e.prefix ?? ''}${e.decimals ? n.toFixed(e.decimals) : Math.round(n)}${e.suffix ?? ''}`;
      return <Abs x={e.x} y={e.y} style={{ zIndex: z, ...rise(t, e.at) }}><BigNum label={e.label} sub={e.sub} size={e.size} style={{ width: e.w ?? 560 }} value={<Counter t={t} at={e.at + 0.2} dur={e.dur ?? 1.4} from={e.from ?? 0} to={e.to} fmt={fmt} size={e.size ?? 92} />} /></Abs>;
    }
    case 'ticker': return <Ticker t={t} items={e.items} x={e.x} y={e.y} w={e.w} size={e.size} until={e.until} />;
    case 'chips': return <Abs x={e.x} y={e.y} style={{ zIndex: z }}><Chips t={t} items={e.items} size={e.size} dir={e.dir} /></Abs>;
    case 'shot': return (
      <Abs x={e.x} y={e.y} style={{ zIndex: z, transform: tilt(t, e.ry ?? 6, e.rx ?? 2) }}>
        <div style={rise(t, e.at, { dy: 50 })}>
          <Shot t={t} width={e.width} img={e.img} video={e.video} at={e.at} from={e.from} rate={e.rate} srcW={e.srcW} srcH={e.srcH} crop={e.crop} focus={e.focus} boxes={e.boxes} />
          {e.tag && <RecTag t={t} at={e.at + 0.4} s={e.tag} />}
          {e.source && <Src t={t} at={e.at + 0.4} s={e.source} />}
        </div>
      </Abs>
    );
    case 'wall': return <Wall t={t} at={e.at} mons={e.mons} w={e.w} y={e.y} />;
    case 'office': return <GlassOffice t={t} at={e.at} booths={e.booths} sign={e.sign} />;
    case 'doors': return <Doors t={t} logos={e.logos} openAt={e.at} knockAt={e.knockAt} knockText={e.knockText} />;
    case 'phone': return <Abs x={e.x} y={e.y} style={{ zIndex: z, ...rise(t, e.at, { dy: 80 }) }}><Phone t={t} notifyAt={e.notifyAt} tapAt={e.tapAt} ry={e.ry} scale={e.scale} app={e.app} title={e.title} done={e.done} cmd={e.cmd} tasks={e.tasks} /></Abs>;
    case 'logos': return <Abs x={e.x} y={e.y} style={{ zIndex: z }}><Row gap={e.gap ?? 14}>{e.logos.map((b, i) => <div key={i} style={rise(t, e.at + i * 0.3)}><LogoTile b={b} size={e.size ?? 80} /></div>)}</Row></Abs>;
    case 'ban': return <Abs x={e.x} y={e.y} style={{ zIndex: z ?? 30 }}><Ban t={t} at={e.at} size={e.size ?? 160} /></Abs>;
    case 'note': return <Abs x={e.x} y={e.y} style={{ opacity: 0.85 * Math.min(1, Math.max(0, (t - e.at) / 0.6)), fontFamily: ZH, fontSize: 18, color: CREAM, zIndex: z }}>{e.s}</Abs>;
    case 'flyers': return <Flyers t={t} at={e.at} until={e.until} x0={e.x0} x1={e.x1} y={e.y} n={e.n}>{() => <Pill glass icon={e.icon} size={20}>{e.s}</Pill>}</Flyers>;
    case 'node': return <>{e.render(t)}</>;
    case 'flash': return t >= e.at && t < e.at + 0.4 ? <AbsoluteFill style={{ background: e.color ?? '#fff', opacity: 1 - (t - e.at) / 0.4, zIndex: 80 }} /> : null;
  }
  return null;
};

// ----------------------------------------------------------------------------------------------------
// Auto sound design: every visual beat gets a cue. De-duplicated within 0.28 s (higher priority wins).
// ----------------------------------------------------------------------------------------------------
type Cue = [number, string, number, number]; // time, sfx name, volume, priority
export const skyCues = (cfg: SkyConfig): [number, string, number][] => {
  const out: Cue[] = [];
  const add = (t: number, n: string, v: number, p: number) => out.push([t, n, v, p]);
  const walk = (e: SEl) => {
    switch (e.type) {
      case 'phase': e.els.forEach(walk); break;
      case 'title': add(e.at, 'whoosh', 0.09, 2); break;
      case 'stamp': add(e.at, e.red ? 'stamp' : 'pop', e.red ? 0.13 : 0.11, 3); break;
      case 'card': add(e.at, 'card-place', 0.08, 1); break;
      case 'cards': e.items.forEach((c) => add(c.at, 'card-place', 0.08, 1)); break;
      case 'bignum': add(e.at, 'scroll', 0.06, 1); break;
      case 'ticker': e.items.forEach(([, a]) => add(a, 'swish', 0.07, 2)); break;
      case 'chips': e.items.forEach(([, a]) => add(a, 'pop', 0.08, 1)); break;
      case 'shot': (e.boxes ?? []).forEach((b) => add(b.at, 'marker', 0.06, 1)); add(e.at, 'whoosh', 0.07, 1); break;
      case 'wall': add(e.at, 'whoosh-2', 0.1, 2); e.mons.forEach((m) => m.done && add(m.done, 'success', 0.06, 1)); break;
      case 'office': add(e.at, 'whoosh-long', 0.12, 3); add(e.at + 1.1, 'sparkle', 0.09, 2); break;
      case 'doors': add(e.at, 'whoosh-2', 0.1, 3); if (e.knockAt !== undefined) e.logos.forEach((_, i) => add(e.knockAt! + i * 0.6, 'hit', 0.06, 1)); break;
      case 'phone': add(e.notifyAt, 'notify', 0.1, 3); add(e.tapAt, 'mouse-click', 0.2, 3); break;
      case 'logos': add(e.at, 'pop', 0.08, 1); break;
      case 'ban': add(e.at, 'error', 0.07, 3); break;
      case 'flash': add(e.at, 'camera-flash', 0.14, 3); break;
      case 'node': (e.cues ?? []).forEach(([a2, n, v]) => add(a2, n, v, 2)); break;
    }
  };
  cfg.scenes.forEach((sc) => { add(sc.from, 'swoosh', 0.14, 2); sc.els.forEach(walk); });
  (cfg.extraSfx ?? []).forEach(([a, n, v]) => add(a, n, v, 4));
  out.sort((a, b) => a[0] - b[0] || b[3] - a[3]);
  const res: Cue[] = [];
  for (const c of out) {
    const last = res[res.length - 1];
    if (last && c[0] - last[0] < 0.28) { if (c[3] > last[3]) res[res.length - 1] = c; continue; }
    res.push(c);
  }
  const g = cfg.sfxGain ?? 1;
  return res.map(([a, n, v]) => [a, n, v * g]);
};

export const SkyVideo: React.FC<{ cfg: SkyConfig }> = ({ cfg }) => {
  const t = useCurrentFrame() / 30;
  const end = interpolate(t, [cfg.duration - 1.4, cfg.duration], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cues = cfg.sfx === false ? [] : skyCues(cfg);
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Backdrop t={t} img={cfg.bg} />
      <AbsoluteFill style={{ opacity: end, transform: `perspective(2400px) rotateY(${Math.sin(t * 0.13) * 1.1}deg) rotateX(${Math.cos(t * 0.11) * 0.7}deg)` }}>
        {cfg.scenes.map((sc, i) => (
          <Scene key={i} t={t} a={sc.from} b={sc.to} fo={sc.fade} subs={cfg.subs}>{sc.els.map((e, k) => <R key={k} e={e} t={t} />)}</Scene>
        ))}
      </AbsoluteFill>
      {cfg.overlay?.(t)}
      <Subtitles t={t} subs={cfg.subs} />
      {cfg.voice && <Audio src={asset(cfg.voice)} />}
      {cfg.music && <Audio src={asset(cfg.music)} volume={(f) => interpolate(f / 30, [0, 2, cfg.duration - 3, cfg.duration], [0, cfg.musicVolume ?? 0.1, cfg.musicVolume ?? 0.1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />}
      {cues.map(([a, n, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(a * 30))} durationInFrames={90}><Audio src={asset(`sfx/${n}.wav`)} volume={v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
````

## `src/templates/sky/demo.config.ts`

````ts
// Demo content for the SKY template (背景2 sky-to-sunset). Replace subs / assets / texts with yours — keep the structure.
// Same element types as the orange template (see OrangeVideo docs). Tip: use at('关键词') instead of hard numbers.
import { SkyConfig, S } from './SkyVideo';
import { SubT, Mon } from '../../kit/sky';

const subs: SubT[] = [
  { start: 0.0, end: 2.8, zh: '这个 AI 工具，【90% 的人】只用了一半', en: 'Most people only use half of this AI tool' },
  { start: 2.8, end: 5.4, zh: '今天 3 个隐藏用法，一次讲清楚', en: 'Three hidden tricks, explained in one go' },
  { start: 5.4, end: 8.2, zh: '第一招：【额度分开算】', en: 'Trick one: separate quota pools' },
  { start: 8.2, end: 11.0, zh: '这个模型用完了，换另一个继续', en: 'When one model runs out, switch to another' },
  { start: 11.0, end: 13.8, zh: '设置里一眼就能看到【还剩多少】', en: 'Settings show exactly how much is left' },
  { start: 13.8, end: 16.6, zh: '第二招：调高【思考深度】', en: 'Trick two: raise the thinking depth' },
  { start: 16.6, end: 19.4, zh: '难题选 High，它会想得更久更细', en: 'Pick High for hard problems and it thinks longer' },
  { start: 19.4, end: 22.2, zh: '再让【第二个模型】帮你复查', en: 'Then have a second model review the work' },
  { start: 22.2, end: 25.0, zh: '改了哪几行，并排对比一清二楚', en: 'Every changed line, side by side' },
  { start: 25.0, end: 27.8, zh: '第三招：打开【自动执行】', en: 'Trick three: turn on auto-run' },
  { start: 27.8, end: 30.6, zh: '它不再每一步都来问你', en: 'It stops asking you at every step' },
  { start: 30.6, end: 33.4, zh: '三个任务同时跑，你去喝杯咖啡', en: 'Three tasks run at once, go grab a coffee' },
  { start: 33.4, end: 36.2, zh: '回来一看，【全部完成】', en: 'Come back and everything is done' },
  { start: 36.2, end: 39.0, zh: '额度、深度、自动，三招记住了吗？', en: 'Quota, depth, auto-run: got all three?' },
  { start: 39.0, end: 42.2, zh: '评论区告诉我，你最常用哪一招', en: 'Tell me in the comments which one you use most' },
];
const at = (k: string, o = 0) => S(subs, k, o);

const MONS: Mon[] = [
  { logo: 'claude', name: 'Model A', task: '写口播稿', src: 'demo/screen_a.mp4', poster: 'demo/screen_a.jpg', from: 0 },
  { logo: 'gemini', name: 'Model B', task: '批量处理脚本', src: 'demo/screen_b.mp4', poster: 'demo/screen_b.jpg', from: 1 },
  { logo: 'gpt', name: 'Model C', task: '修 bug + 测试', src: 'demo/screen_c.mp4', poster: 'demo/screen_c.jpg', from: 2 },
];
const end = 42.8;

export const skyDemo: SkyConfig = {
  duration: end,
  subs,
  // bg: 'bg/your-background.jpg',   // ← optional: your own 1920×1080 background image (default = CSS 背景2 look)
  // voice: 'voice.wav',
  // music: 'music.mp3', musicVolume: 0.08,
  scenes: [
    // ---------------- HOOK ----------------
    { from: 0, to: 5.4, els: [
      { type: 'phase', at: -1, out: 2.8, els: [
        { type: 'shot', at: -0.5, x: 110, y: 150, width: 1120, img: 'demo/app_chat.png', srcW: 1920, srcH: 1080, ry: 10,
          focus: [{ at: 0.3, x: 1100, y: 300, s: 1.35 }], boxes: [{ at: 0.6, x: 380, y: 223, w: 900, h: 179, label: '大多数人只用到这里' }] },
        { type: 'bignum', at: 0.9, x: 1330, y: 200, label: '功能用到', from: 100, to: 50, suffix: '%', size: 120, w: 480 },
        { type: 'stamp', at: 1.8, x: 1350, y: 520, s: '90% 的人', icon: 'warn', red: true, size: 44, rot: -6 },
      ] },
      { type: 'phase', at: 2.8, els: [
        { type: 'headline', at: 2.8, y: 120, s: '3 个【隐藏用法】', size: 92 },
        { type: 'cards', at: 0, x: 300, y: 330, w: 420, size: 34, items: [{ at: 3.1, s: '额度分开算', icon: 'chart' }, { at: 3.6, s: '调高思考深度', icon: 'search' }, { at: 4.1, s: '打开自动执行', icon: 'loop' }] },
        { type: 'logos', at: 3.4, x: 1060, y: 360, logos: ['claude', 'gemini', 'gpt'], size: 120 },
        { type: 'stamp', at: 4.6, x: 1100, y: 600, s: '一次讲清楚', icon: 'check', size: 40, rot: -4 },
      ] },
    ] },
    // ---------------- TRICK 1: separate quota pools ----------------
    { from: 5.4, to: 13.8, els: [
      { type: 'title', at: 5.4, n: '1', s: '额度【分开算】' },
      { type: 'shot', at: 5.6, x: 100, y: 200, width: 1120, img: 'demo/app_settings.png', srcW: 1920, srcH: 1080,
        focus: [{ at: 6.2, x: 1480, y: 230, s: 1.7 }, { at: 8.6, x: 1400, y: 236, s: 2.2 }, { at: 11.0, x: 1480, y: 280, s: 1.9 }],
        boxes: [{ at: 6.6, until: 10.8, x: 1147, y: 146, w: 668, h: 60, label: '剩余 62%' }, { at: 7.4, until: 10.8, x: 1147, y: 206, w: 668, h: 60, label: '还有 100%', below: true },
                { at: 11.3, x: 1147, y: 266, w: 668, h: 60, label: '本周用量' }] },
      { type: 'bignum', at: 6.0, x: 1330, y: 200, label: 'Model A 剩余', from: 100, to: 62, suffix: '%', size: 100, w: 480 },
      { type: 'ticker', at: 0, items: [['Model A 用完 → 换 B', at('换另一个'), 'loop'], ['额度互不影响', at('换另一个', 1.1), 'check'], ['继续干活 ✓', at('换另一个', 2.1), 'arrow']], x: 1240, y: 480, w: 640, size: 38 },
      { type: 'stamp', at: 9.7, x: 1300, y: 600, s: '自动换 Model B', icon: 'loop', glass: true, size: 32, rot: -3 },
      { type: 'stamp', at: 12.0, x: 1330, y: 700, s: '一眼看清还剩多少', icon: 'search', glass: true, size: 30, rot: 0 },
      { type: 'stamp', at: 12.9, x: 1380, y: 780, s: '不怕突然断档', icon: 'check', size: 30, rot: -3 },
    ] },
    // ---------------- TRICK 2: thinking depth + second-model review ----------------
    { from: 13.8, to: 25.0, els: [
      { type: 'title', at: 13.8, n: '2', s: '调高【思考深度】' },
      { type: 'phase', at: 13.8, out: 19.4, els: [
        { type: 'shot', at: 14.0, x: 100, y: 200, width: 1120, img: 'demo/app_chat.png', srcW: 1920, srcH: 1080,
          focus: [{ at: 14.6, x: 1500, y: 200, s: 1.9 }], boxes: [{ at: 14.9, x: 1696, y: 36, w: 142, h: 37, label: 'High 思考', below: true }] },
        { type: 'chips', at: 0, x: 1330, y: 230, dir: 'column', size: 34, items: [['Low', 15.6, 'clock'], ['Medium', 16.0, 'clock'], ['High ✓', 16.4, 'flame']] },
        { type: 'stamp', at: 17.2, x: 1330, y: 520, s: '想得更久更细', icon: 'search', size: 34, rot: -4 },
        { type: 'bignum', at: 18.0, x: 1330, y: 620, label: '思考时间', from: 3, to: 12, suffix: ' s', size: 80, w: 420 },
      ] },
      { type: 'phase', at: 19.4, els: [
        { type: 'shot', at: 19.4, x: 90, y: 190, width: 1260, img: 'demo/app_diff.png', srcW: 1920, srcH: 1080,
          focus: [{ at: 20.0, x: 1100, y: 330, s: 1.5 }, { at: 22.4, x: 760, y: 260, s: 2.0 }],
          boxes: [{ at: 20.4, until: 22.2, x: 395, y: 95, w: 700, h: 290, label: '改之前' }, { at: 21.1, until: 22.2, x: 1120, y: 95, w: 700, h: 290, label: '改之后' }, { at: 22.5, x: 410, y: 160, w: 640, h: 36, label: '这句改了', below: true }] },
        { type: 'logos', at: 19.7, x: 1460, y: 210, logos: ['claude', 'gemini'], size: 90 },
        { type: 'cards', at: 0, x: 1440, y: 340, w: 400, size: 30, items: [{ at: 20.3, s: 'Model A 写', icon: 'pen' }, { at: 21.0, s: 'Model B 复查', icon: 'search' }] },
        { type: 'bignum', at: 23.0, x: 1440, y: 560, label: '改动行数', to: 22, prefix: '+', size: 80, w: 400 },
        { type: 'stamp', at: 24.0, x: 1460, y: 780, s: '一清二楚', icon: 'check', size: 32, rot: -3 },
      ] },
    ] },
    // ---------------- TRICK 3: auto-run, three tasks in parallel ----------------
    { from: 25.0, to: 36.2, els: [
      { type: 'title', at: 25.0, n: '3', s: '打开【自动执行】' },
      { type: 'phase', at: 25.0, out: 30.6, els: [
        { type: 'shot', at: 25.2, x: 100, y: 200, width: 1120, img: 'demo/app_settings.png', srcW: 1920, srcH: 1080,
          focus: [{ at: 25.8, x: 740, y: 480, s: 1.9 }, { at: 28.0, x: 760, y: 490, s: 2.05 }], boxes: [{ at: 26.2, x: 405, y: 502, w: 668, h: 65, label: '自动接受修改', below: true }, { at: 27.0, x: 405, y: 437, w: 668, h: 65, label: '执行前不再询问' }] },
        { type: 'stamp', at: 29.0, x: 1300, y: 600, s: '全程自动', icon: 'loop', size: 36, rot: -4 },
        { type: 'ticker', at: 0, items: [['不再每步都问你', at('不再每一步'), 'hand'], ['自己往下做', at('不再每一步', 0.9), 'arrow'], ['做完再汇报', at('不再每一步', 1.8), 'check']], x: 1240, y: 260, w: 640, size: 40 },
      ] },
      { type: 'phase', at: 30.6, els: [
        { type: 'wall', at: 30.6, mons: MONS.map((m, i) => ({ ...m, from: 3, elapsed: [20, 44, 31][i], done: 33.6 + i * 0.4 })), w: 540, y: 190 },
        { type: 'stamp', at: 31.2, x: 700, y: 70, s: '×3 同时跑', icon: 'loop', size: 32, rot: 0 },
        { type: 'stamp', at: 32.2, x: 980, y: 70, s: '去喝杯咖啡 ☕', glass: true, size: 32, rot: 0 },
        { type: 'flash', at: 33.4 },
        { type: 'stamp', at: 34.9, x: 760, y: 640, s: '全部完成 ✓', icon: 'check', size: 52, rot: -4 },
      ] },
    ] },
    // ---------------- RECAP + CTA ----------------
    { from: 36.2, to: end + 1, els: [
      { type: 'headline', at: 36.3, y: 100, s: '额度 · 深度 · 【自动】', size: 80 },
      { type: 'cards', at: 0, x: 690, y: 260, w: 540, size: 36, items: [{ at: 36.7, s: '01 额度分开算', icon: 'chart' }, { at: 37.3, s: '02 调高思考深度', icon: 'search' }, { at: 37.9, s: '03 打开自动执行', icon: 'loop' }] },
      { type: 'logos', at: 38.5, x: 1380, y: 330, logos: ['claude', 'gemini', 'gpt'], size: 80, gap: 22 },
      { type: 'ticker', at: 0, items: [['你最常用哪一招？', 39.1, 'chat'], ['评论区见 👇', 40.6, 'star']], x: 360, y: 700, w: 1200, size: 50 },
    ] },
  ],
};
````

## `src/kit/pro/motion.tsx`

````tsx
// PRO · motion primitives built on the remotion-dev/skills effects (@remotion/motion-blur, @remotion/effects).
// Every component is time-driven: t = absolute seconds on the voice-over timeline.
// Rule: the template renders scenes WITHOUT offset <Sequence>s, so useCurrentFrame()/fps === t everywhere.
// That is what lets <MB> re-render a node at sub-frame times for real motion blur.
import React from 'react';
import { AbsoluteFill, HtmlInCanvas, Solid, useCurrentFrame } from 'remotion';
import { HtmlInCanvasMotionBlur } from '@remotion/motion-blur';
import { chromaticAberration } from '@remotion/effects/chromatic-aberration';
import { lightLeak } from '@remotion/effects/light-leak';
import { pixelate } from '@remotion/effects/pixelate';
import { EO, fx, lerp } from '../core';
import { CREAM, ZH } from '../sky';

export const FPS = 30;

/**
 * Motion blur for any time-driven node. Use for things that MOVE FAST (cards flying, carousels, cursors).
 * Cost: `samples`× render time for that layer → keep videos (OffthreadVideo) out of it where possible.
 * usage: { type: 'node', at, render: () => <MB render={(t) => <MyMovingThing t={t} />} /> }
 */
export const MB: React.FC<{ render: (t: number) => React.ReactNode; samples?: number; shutter?: number }> = ({ render, samples = 6, shutter = 200 }) => (
  <AbsoluteFill>
    <HtmlInCanvasMotionBlur width={1920} height={1080} samples={samples} shutterAngle={shutter}>
      <MBInner render={render} />
    </HtmlInCanvasMotionBlur>
  </AbsoluteFill>
);
const MBInner: React.FC<{ render: (t: number) => React.ReactNode }> = ({ render }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{render(f / FPS)}</AbsoluteFill>;
};

/**
 * Light-leak transition (screen-blended). Put it in cfg.overlay so it sits above BOTH scenes of a cut.
 * Peak brightness is at at + dur/2 → start it ~0.35 s before the cut. Use only on busy cuts (2–3 per video).
 */
export const Leak: React.FC<{ t: number; at: number; dur?: number; seed?: number; hue?: number; amt?: number }> = ({ t, at, dur = 0.8, seed = 0, hue = 0, amt = 0.85 }) => {
  if (t < at || t > at + dur) return null;
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: amt, pointerEvents: 'none' }}>
      <Solid width={1920} height={1080} color="black" effects={[lightLeak({ seed, hueShift: hue, progress: (t - at) / dur })]} />
    </AbsoluteFill>
  );
};

/** RGB-split glitch on its children, decaying over 0.5 s after `at` (punch for a key word / a failure moment) */
export const Glitch: React.FC<{ t: number; at: number; children: React.ReactNode; amount?: number; angle?: number; dur?: number }> = ({ t, at, children, amount = 26, angle = 10, dur = 0.5 }) => {
  const a = t >= at ? amount * (1 - fx(t, at, dur)) : 0;
  return (
    <AbsoluteFill>
      <HtmlInCanvas width={1920} height={1080} effects={a > 0.3 ? [chromaticAberration({ amount: a, angle })] : []}>
        <AbsoluteFill>{children}</AbsoluteFill>
      </HtmlInCanvas>
    </AbsoluteFill>
  );
};

/** Mosaic (pixelate) its children from `at` — "自动打码" gag for crude words */
export const Mosaic: React.FC<{ t: number; at: number; children: React.ReactNode; block?: number }> = ({ t, at, children, block = 58 }) => {
  const b = t < at ? 0 : lerp(6, block, fx(t, at, 0.16));
  return (
    <AbsoluteFill>
      <HtmlInCanvas width={1920} height={1080} effects={b > 1 ? [pixelate({ blockSize: b })] : []}>
        <AbsoluteFill>{children}</AbsoluteFill>
      </HtmlInCanvas>
    </AbsoluteFill>
  );
};

/** Giant word slamming in (2.6× → 1×) with an RGB-split punch. Pair with an 'impact' + 'glitch-2' cue. */
export const BigWord: React.FC<{ t: number; at: number; s: string; sub?: string; size?: number; y?: number }> = ({ t, at, s, sub, size = 230, y = 0 }) => {
  if (t < at) return null;
  const p = fx(t, at, 0.38, EO);
  const sc = lerp(2.6, 1, p) + Math.max(0, Math.sin((t - at) * 30) * 0.03 * (1 - fx(t, at, 0.5)));
  return (
    <Glitch t={t} at={at}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', paddingBottom: 120 - y * 2 }}>
        <div style={{ transform: `scale(${sc})`, opacity: Math.min(1, p * 2), fontFamily: ZH, fontWeight: 900, fontSize: size, letterSpacing: size * 0.08, color: '#fff', textShadow: '0 20px 80px rgba(0,0,0,.6), 0 0 40px rgba(255,122,61,.55)' }}>{s}</div>
        {sub && <div style={{ marginTop: 6, opacity: fx(t, at + 0.25, 0.4), fontFamily: ZH, fontWeight: 800, fontSize: size * 0.17, color: CREAM, letterSpacing: 6, textShadow: '0 4px 20px rgba(0,0,0,.6)' }}>{sub}</div>}
      </AbsoluteFill>
    </Glitch>
  );
};
````

## `src/kit/pro/clonewall.tsx`

````tsx
// PRO · CloneWall — one card clones itself in rings into an endless 3D wall ("千篇一律 / 同质化 / 到处都是").
// Wrap in <MB> for motion blur. Then slam a <BigWord> on top at `word`.
import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { EIO, fx, lerp } from '../core';
import { OR, ZH } from '../sky';

const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const iv = (t: number, a: number[], b: number[]) => interpolate(t, a, b, { ...C, easing: EIO });

/** default card: a bland "AI 一键成片" thumbnail. All copies play in sync (that's the point). */
export const GenCard: React.FC<{ t: number; flash: number; tag?: string; title?: string; sub?: string }> = ({ t, flash, tag = 'AI 一键成片', title = '震惊！3 个技巧', sub = '你一定要知道的……' }) => {
  const prog = ((t * 0.35) % 1) * 100;
  return (
    <div style={{ width: 300, height: 170, borderRadius: 14, overflow: 'hidden', position: 'relative', background: 'linear-gradient(160deg,#2b3446,#121722)', boxShadow: '0 14px 34px rgba(0,0,0,.45)', border: '1px solid rgba(255,255,255,.14)' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 70% 30%, rgba(90,150,255,.55), transparent 55%), radial-gradient(circle at 25% 85%, rgba(255,140,60,.45), transparent 50%)' }} />
      <div style={{ position: 'absolute', left: 10, top: 9, padding: '2px 8px', borderRadius: 6, background: OR, color: '#fff', fontFamily: ZH, fontWeight: 800, fontSize: 12 }}>{tag}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 52, textAlign: 'center', fontFamily: ZH, fontWeight: 900, fontSize: 30, color: '#ffd84a', WebkitTextStroke: '1.5px #111', textShadow: '0 3px 0 #111' }}>{title}</div>
      <div style={{ position: 'absolute', left: 40, right: 40, bottom: 22, padding: '3px 0', borderRadius: 5, background: 'rgba(0,0,0,.55)', textAlign: 'center', fontFamily: ZH, fontWeight: 700, fontSize: 12, color: '#fff' }}>{sub}</div>
      <div style={{ position: 'absolute', left: 0, bottom: 0, height: 4, width: `${prog}%`, background: OR }} />
      {flash > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(255,255,255,${flash * 0.75})` }} />}
    </div>
  );
};

/**
 * at   = first card appears (centre, close to camera)
 * same = synchronized flash sweeps the wall (e.g. on 「千篇一律」); wall has tilted away by then
 * word = wall greys out (put <BigWord at={word}> on top)
 * card = custom card renderer (300×170 box), default GenCard
 */
export const CloneWall: React.FC<{ t: number; at: number; same: number; word: number; card?: (t: number, flash: number, i: number) => React.ReactNode; cols?: number; rows?: number }> = ({
  t, at, same, word, card, cols = 13, rows = 9,
}) => {
  const SX = 330, SY = 200;
  const ringAt = (k: number) => (k === 0 ? at : k === 1 ? at + 0.5 : k === 2 ? at + 0.76 : at + 0.94 + (k - 3) * 0.07);
  const z = iv(t, [at, at + 0.42, same, word + 0.9], [820, 0, -620, -980]);
  const rx = iv(t, [at + 0.3, same], [0, 15]);
  const ry = iv(t, [at + 0.3, same], [0, -13]);
  const gray = fx(t, word, 0.5);
  const cards: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const dx = c - (cols - 1) / 2, dy = r - (rows - 1) / 2;
    const k = Math.max(Math.abs(dx), Math.abs(dy));
    const a = ringAt(k);
    if (t < a) continue;
    const p = fx(t, a, 0.42);
    const sweep = same + (dx + cols / 2) * 0.035;
    const flash = t > sweep ? Math.max(0, 1 - (t - sweep) / 0.28) : 0;
    cards.push(
      <div key={`${r}-${c}`} style={{ position: 'absolute', left: 960 + lerp(0, dx * SX, p) - 150, top: 540 + lerp(0, dy * SY, p) - 85, opacity: Math.min(1, p * 1.6), zIndex: 100 - Math.round(k) }}>
        {card ? card(t, flash, r * cols + c) : <GenCard t={t} flash={flash} />}
      </div>,
    );
  }
  return (
    <AbsoluteFill style={{ perspective: 1400, filter: gray > 0 ? `grayscale(${gray * 0.85}) brightness(${1 - gray * 0.45})` : undefined }}>
      <AbsoluteFill style={{ transformStyle: 'preserve-3d', transform: `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg)` }}>{cards}</AbsoluteFill>
    </AbsoluteFill>
  );
};
````

## `src/kit/pro/carousel.tsx`

````tsx
// PRO · WordCarousel — for a spoken list ("剪口播、找素材、加字幕……"): one real screenshot card per word,
// each sliding in exactly on its word onset (from the ASR word timestamps). Rail + label stay crisp outside the blur.
// usage:
//   { type: 'node', at: items[0].at - 0.4, render: () => <MB render={(t) => <WordCarousel t={t} items={ITEMS} end={END} />} /> },
//   { type: 'node', at: items[0].at - 0.3, render: (t) => <WordRail t={t} items={ITEMS} end={END} /> },
import React from 'react';
import { AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { EIO, fx, pop } from '../core';
import { EDGE, HBox, OR, OR2, Pill, ZH } from '../sky';

export type CarouselItem = {
  s: string; icon: string; at: number;                                  // label, icon name, word onset (s)
  img?: string; video?: string; srcW?: number; srcH?: number;           // screenshot / clip in /public
  crop?: { x: number; y: number; w: number; h: number };                // region of the source (source px), ~16:10 looks best
  box?: { x: number; y: number; w: number; h: number };                 // orange highlight on the active card (source px)
  grade?: boolean;                                                      // before/after colour split on `video` (marked 示意)
};
const CW = 1000, CH = 625;
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const ItemCard: React.FC<{ t: number; j: CarouselItem; active: boolean }> = ({ t, j, active }) => {
  const sw = j.srcW ?? 2400, sh = j.srcH ?? 1350;
  const c = j.crop ?? { x: 0, y: 0, w: sw, h: sh };
  const k = CW / c.w;
  const gp = j.grade ? interpolate(t, [j.at + 0.15, j.at + 0.6], [0.12, 0.88], { ...C, easing: EIO }) : 0;
  const vid = (filter: string) => (
    <Sequence from={Math.round((j.at - 0.6) * 30)} layout="none">
      <OffthreadVideo src={staticFile(j.video!)} muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter }} />
    </Sequence>
  );
  return (
    <div style={{ width: CW + 16, height: CH + 16, borderRadius: 20, padding: 8, background: 'rgba(255,255,255,.92)', boxShadow: '0 40px 90px rgba(4,14,36,.55)' }}>
      <div style={{ width: CW, height: CH, borderRadius: 13, overflow: 'hidden', position: 'relative', background: '#111' }}>
        {j.img && <Img src={staticFile(j.img)} style={{ position: 'absolute', left: -c.x * k, top: -c.y * k, width: sw * k, height: sh * k }} />}
        {j.video && !j.grade && vid('none')}
        {j.video && j.grade && (
          <>
            {vid('saturate(.35) brightness(.78) contrast(.88)')}
            <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${gp * 100}%)` }}>{vid('saturate(1.35) contrast(1.12) brightness(1.04)')}</div>
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${gp * 100}%`, width: 4, marginLeft: -2, background: '#fff', boxShadow: '0 0 18px rgba(255,255,255,.9)' }} />
            <div style={{ position: 'absolute', left: 18, top: 16, padding: '5px 12px', borderRadius: 8, background: 'rgba(0,0,0,.55)', color: '#fff', fontFamily: ZH, fontWeight: 700, fontSize: 20 }}>调色前</div>
            <div style={{ position: 'absolute', right: 18, top: 16, padding: '5px 12px', borderRadius: 8, background: OR, color: '#fff', fontFamily: ZH, fontWeight: 700, fontSize: 20 }}>调色后</div>
            <div style={{ position: 'absolute', right: 16, bottom: 12, color: 'rgba(255,255,255,.75)', fontFamily: ZH, fontSize: 18 }}>* 示意</div>
          </>
        )}
        {j.box && active && <HBox t={t} at={j.at + 0.12} x={(j.box.x - c.x) * k} y={(j.box.y - c.y) * k} w={j.box.w * k} h={j.box.h * k} r={10} />}
      </div>
    </div>
  );
};

/** cards slide right→left, one per word; neighbours shrink, tilt and fade */
export const WordCarousel: React.FC<{ t: number; items: CarouselItem[]; end: number; top?: number }> = ({ t, items, end, top = 168 }) => {
  let pos = 0;
  items.forEach((j, i) => { if (i > 0) pos += fx(t, j.at - 0.08, 0.34, EIO); });
  const inP = fx(t, items[0].at - 0.25, 0.45);
  const outP = fx(t, end - 0.25, 0.3, EIO);
  const cur = Math.round(pos);
  return (
    <AbsoluteFill style={{ perspective: 1800, opacity: 1 - outP }}>
      {items.map((j, i) => {
        const d = i - pos, ad = Math.abs(d);
        if (ad > 2.2) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 960 + d * 1010 + (1 - inP) * 900 - (CW + 16) / 2, top, transform: `rotateY(${-d * 22}deg) scale(${1 - Math.min(ad, 1.5) * 0.24})`, opacity: Math.max(0, 1 - ad * 0.55) * inP, zIndex: 10 - Math.round(ad) }}>
            <ItemCard t={t} j={j} active={i === cur} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** big label of the current word (top) + progress rail (bottom, ✓ for done) */
export const WordRail: React.FC<{ t: number; items: CarouselItem[]; end: number; labelY?: number; railY?: number }> = ({ t, items, end, labelY = 78, railY = 838 }) => {
  const cur = items.reduce((k, j, i) => (t >= j.at - 0.05 ? i : k), 0);
  const j = items[cur];
  const o = fx(t, items[0].at - 0.2, 0.3) * (1 - fx(t, end - 0.25, 0.3));
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: labelY, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${pop(t, j.at - 0.05, 0.35)})` }}><Pill icon={j.icon} size={52}>{j.s}</Pill></div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: railY, display: 'flex', justifyContent: 'center', gap: 12 }}>
        {items.map((x, i) => (
          <div key={i} style={{ padding: '6px 16px', borderRadius: 999, fontFamily: ZH, fontWeight: 800, fontSize: 22, color: '#fff', background: i === cur ? `linear-gradient(135deg, ${OR2}, ${OR})` : i < cur ? 'rgba(10,28,60,.72)' : 'rgba(10,28,60,.38)', border: `1px solid ${EDGE}`, opacity: i <= cur ? 1 : 0.55 }}>
            {i < cur ? '✓ ' : ''}{x.s}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
````

## `src/kit/pro/synclist.tsx`

````tsx
// PRO · SyncList — a glass list whose highlight jumps to each item exactly when it is spoken
// ("不管你用 DeepSeek、Kimi，还是别的任意大模型"). Spoken items get ✓, unspoken ones wait dimmed.
// Pair it with a real recording of the same list (e.g. an in-app dropdown hovered on the same times).
import React from 'react';
import { fx } from '../core';
import { CREAM, Glass, OR, OR2, ZH } from '../sky';

export const SyncList: React.FC<{ t: number; at: number; x: number; y: number; title?: string; items: [string, number][]; w?: number; size?: number }> = ({ t, at, x, y, title, items, w = 470, size = 28 }) => {
  const cur = items.reduce((k, [, a], i) => (t >= a ? i : k), -1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: fx(t, at, 0.4), transform: `translateY(${(1 - fx(t, at, 0.5)) * 30}px)` }}>
      <Glass r={22} style={{ width: w, padding: '16px 14px' }}>
        {title && <div style={{ fontFamily: ZH, fontWeight: 700, fontSize: 22, color: CREAM, padding: '0 12px 8px' }}>{title}</div>}
        {items.map(([s, a], i) => {
          const on = i === cur, seen = t >= a;
          return (
            <div key={s} style={{ padding: '7px 14px', borderRadius: 12, fontFamily: ZH, fontWeight: 800, fontSize: size, color: '#fff', opacity: seen ? 1 : 0.38, background: on ? `linear-gradient(135deg, ${OR2}, ${OR})` : 'transparent', transform: `scale(${on ? 1 + 0.06 * (1 - fx(t, a, 0.25)) : 1})`, transformOrigin: 'left center', display: 'flex', justifyContent: 'space-between' }}>
              <span>{s}</span>{seen && !on && <span style={{ color: '#7fe0a0', fontSize: size * 0.85 }}>✓</span>}
            </div>
          );
        })}
      </Glass>
    </div>
  );
};
````

## `src/kit/pro/vshook.tsx`

````tsx
// PRO · VsHook — opening hook "普通 AI 一键成片 VS 你的成片". The left side must look BLAND-BUT-FAMILIAR
// (the AI 味 people have scrolled past a thousand times), NOT chaotic: chaos reads as fake and gets no resonance.
// On the "fail" word the left glitches, greys out and gets a red ✕; the right glows and gets a ✓.
import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { fx, pop, shake } from '../core';
import { CREAM, Pill, ZH } from '../sky';
import { Glitch } from './motion';

const YAHEI = '"Microsoft YaHei","SimHei",sans-serif'; // default system font = "template" look

const PlayerChrome: React.FC<{ t: number; x: number; y: number; w: number; name: string; children: React.ReactNode }> = ({ t, x, y, w, name, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'perspective(1700px) rotateY(5deg)' }}>
    <div style={{ width: w, padding: 10, borderRadius: 20, background: '#0d0f14', boxShadow: '0 30px 80px rgba(4,12,30,.6)', border: '1px solid rgba(255,255,255,.12)' }}>
      <div style={{ width: w - 20, height: (w - 20) * 0.5625, position: 'relative', overflow: 'hidden', borderRadius: 12 }}>{children}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 8px 4px' }}>
        <div style={{ width: 0, height: 0, borderTop: '9px solid transparent', borderBottom: '9px solid transparent', borderLeft: '14px solid #aaa' }} />
        <div style={{ fontFamily: '"Segoe UI",sans-serif', fontSize: 19, color: '#bbb' }}>{name}</div>
        <div style={{ flex: 1, height: 6, borderRadius: 3, background: '#333', overflow: 'hidden' }}>
          <div style={{ width: `${Math.min(100, 8 + t * 9)}%`, height: '100%', background: '#888' }} />
        </div>
      </div>
    </div>
  </div>
);

/** 科技蓝模板味: particles, perspective grid floor, wireframe globe, glow title + light sweep, word-by-word yellow auto-captions */
export const TechBlue: React.FC<{ t: number; W: number; title?: string; words?: string[]; mark?: string }> = ({ t, W, title = 'AI 剪辑 · 改变未来', words = ['人工智能', '正在', '深刻', '改变', '我们的', '生活'], mark = 'AI科技说' }) => {
  const H = W * 0.5625;
  const wi = Math.max(0, Math.min(words.length - 1, Math.floor((t + 0.3) / 0.36)));
  const sweep = ((t * 0.8) % 1.4) - 0.2;
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, #1d5fd6 0%, #0a2a78 45%, #04113a 100%)' }}>
      <div style={{ position: 'absolute', left: -200, right: -200, bottom: -40, height: H * 0.55, transform: 'perspective(400px) rotateX(62deg)', backgroundImage: 'linear-gradient(rgba(90,180,255,.45) 1px, transparent 1px), linear-gradient(90deg, rgba(90,180,255,.45) 1px, transparent 1px)', backgroundSize: '48px 48px', backgroundPosition: `0 ${(t * 40) % 48}px` }} />
      {Array.from({ length: 40 }, (_, i) => {
        const px = (i * 137.5) % W, py = ((i * 71.3) % H + t * (10 + (i % 5) * 6)) % H;
        return <div key={i} style={{ position: 'absolute', left: px, top: H - py, width: 3 + (i % 3), height: 3 + (i % 3), borderRadius: '50%', background: 'rgba(140,210,255,.8)', boxShadow: '0 0 8px rgba(140,210,255,.9)' }} />;
      })}
      <svg width="220" height="220" viewBox="-110 -110 220 220" style={{ position: 'absolute', left: W / 2 - 110, top: H * 0.3 - 40, opacity: 0.55 }}>
        <circle r="100" fill="none" stroke="#7cc8ff" strokeWidth="1.5" />
        {[0, 1, 2, 3, 4, 5].map((k) => { const a = ((t * 0.6 + k / 6) % 1) * Math.PI; return <ellipse key={k} rx={Math.abs(Math.cos(a)) * 100} ry="100" fill="none" stroke="#7cc8ff" strokeWidth="1" />; })}
        {[-60, -30, 0, 30, 60].map((y) => <ellipse key={y} cy={y} rx={Math.sqrt(10000 - y * y)} ry={Math.sqrt(10000 - y * y) * 0.18} fill="none" stroke="#7cc8ff" strokeWidth="1" />)}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.2, textAlign: 'center', fontFamily: YAHEI, fontWeight: 700, fontSize: W * 0.08, color: '#fff', letterSpacing: 4, textShadow: '0 0 18px rgba(80,170,255,.95), 0 0 40px rgba(80,170,255,.6)', transform: `scale(${1 + t * 0.02})` }}>
        {title}
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(100deg, transparent ${sweep * 100 - 8}%, rgba(255,255,255,.55) ${sweep * 100}%, transparent ${sweep * 100 + 8}%)`, mixBlendMode: 'overlay' }} />
      </div>
      <div style={{ position: 'absolute', left: 16, top: 12, fontFamily: YAHEI, fontSize: 18, color: 'rgba(255,255,255,.55)' }}>{mark}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', fontFamily: YAHEI, fontWeight: 900, fontSize: W * 0.05 }}>
        {words.map((w, i) => (
          <span key={i} style={{ display: 'inline-block', margin: '0 4px', color: i === wi ? '#ffe600' : '#fff', WebkitTextStroke: '1.5px #000', transform: `scale(${i === wi ? 1.18 : 1})`, opacity: i <= wi ? 1 : 0 }}>{w}</span>
        ))}
      </div>
    </div>
  );
};

/** 图文幻灯片味: blue header, clip-art, bullets flying in, black caption bar, page number (text-to-video look) */
export const PptSlide: React.FC<{ t: number; title?: string; items?: string[]; caption?: string }> = ({ t, title = 'AI 剪辑的三大优势', items = ['① 高效便捷', '② 智能识别', '③ 一键生成'], caption = 'AI 剪辑具有高效便捷等优势' }) => (
  <div style={{ position: 'absolute', inset: 0, background: '#f4f6fa', fontFamily: YAHEI }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 92, background: 'linear-gradient(90deg,#1e63d6,#3a8bff)', color: '#fff', fontSize: 40, fontWeight: 700, lineHeight: '92px', paddingLeft: 36 }}>{title}</div>
    <div style={{ position: 'absolute', left: 60, top: 150, width: 210, height: 210, borderRadius: 30, background: 'linear-gradient(135deg,#6fb1ff,#2a6be0)', display: 'grid', placeItems: 'center', fontSize: 110 }}>💡</div>
    {items.map((s, i) => {
      const p = fx(t, -0.3 + i * 0.45, 0.4);
      return <div key={i} style={{ position: 'absolute', left: 330 + (1 - p) * -260, top: 160 + i * 72, opacity: p, fontSize: 40, color: '#222', fontWeight: 700 }}>{s}</div>;
    })}
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center' }}><span style={{ padding: '4px 14px', background: 'rgba(0,0,0,.75)', color: '#fff', fontSize: 28 }}>{caption}</span></div>
    <div style={{ position: 'absolute', right: 24, top: 104, fontSize: 20, color: '#888' }}>3 / 12</div>
  </div>
);

export const BlandAI: React.FC<{ t: number; kind: 'tech' | 'ppt'; x: number; y: number; w: number; name?: string }> = ({ t, kind, x, y, w, name }) => (
  <PlayerChrome t={t} x={x} y={y} w={w} name={name ?? (kind === 'tech' ? 'AI一键成片_科技风模板.mp4' : 'AI图文成片_第3页.mp4')}>
    {kind === 'tech' ? <TechBlue t={t} W={w - 20} /> : <PptSlide t={t} />}
  </PlayerChrome>
);

export type VsHookProps = {
  t: number;
  fail: number;                       // word where the left one "fails" (e.g. 「一坨」)
  start?: number;                     // when the hook starts (default 0)
  left?: 'tech' | 'ppt' | ((t: number) => React.ReactNode);   // bland AI output (or your own node, drawn at x 80 y 230 w 820)
  right: string; rightFrom?: number;  // your real finished clip in /public + start offset (s)
  leftLabel?: string; rightLabel?: string; winText?: string; note?: string;
};
export const VsHook: React.FC<VsHookProps> = ({ t, fail, start = 0, left = 'tech', right, rightFrom = 0.4, leftLabel = '普通模型 · 一键成片', rightLabel = '我 + AI 一起剪', winText = '有你的风格', note = '* 左：示意　右：往期成片' }) => {
  const s = start;
  const inL = fx(t, s - 0.05, 0.5), inR = fx(t, s + 0.2, 0.5);
  const g = fx(t, fail, 0.4);
  const sx = shake(t, fail, 0.5, 14);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: inL, transform: `translateX(${(1 - inL) * -320 + sx}px)`, filter: g > 0 ? `grayscale(${g * 0.75}) brightness(${1 - g * 0.3})` : undefined }}>
        <Glitch t={t} at={fail} amount={24} angle={0} dur={0.7}>
          {typeof left === 'function' ? left(t) : <BlandAI t={t - s} kind={left} x={80} y={230} w={820} />}
        </Glitch>
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 1010, top: 230, opacity: inR, transform: `translateX(${(1 - inR) * 320}px) perspective(1700px) rotateY(-5deg)` }}>
        <div style={{ width: 820, padding: 8, borderRadius: 20, background: 'rgba(255,255,255,.94)', boxShadow: `0 40px 90px rgba(4,14,36,.55), 0 0 ${60 * g}px rgba(255,140,70,${0.8 * g})` }}>
          <div style={{ width: 804, height: 452, borderRadius: 13, overflow: 'hidden', position: 'relative', background: '#000' }}>
            <Sequence from={Math.round((s - rightFrom) * 30)} layout="none"><OffthreadVideo src={staticFile(right)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></Sequence>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 90, top: 140, transform: `scale(${pop(t, s + 0.5)})`, transformOrigin: 'left center' }}><Pill glass size={34}>{leftLabel}</Pill></div>
      <div style={{ position: 'absolute', left: 1020, top: 140, transform: `scale(${pop(t, s + 0.9)})`, transformOrigin: 'left center' }}><Pill icon="star" size={34}>{rightLabel}</Pill></div>
      <div style={{ position: 'absolute', left: 905, top: 400, width: 110, height: 110, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'rgba(10,28,60,.85)', border: '2px solid rgba(255,255,255,.4)', fontFamily: ZH, fontWeight: 900, fontSize: 40, color: '#fff', transform: `scale(${pop(t, s + 0.35)})` }}>VS</div>
      {t >= fail && (
        <div style={{ position: 'absolute', left: 400, top: 340, width: 190, height: 190, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#ff6a4d,#e8401f)', boxShadow: '0 18px 50px rgba(232,64,31,.55)', color: '#fff', fontSize: 130, fontWeight: 900, fontFamily: ZH, lineHeight: 1, transform: `scale(${pop(t, fail + 0.02)}) rotate(-8deg)` }}>✕</div>
      )}
      {t >= fail + 0.25 && (
        <div style={{ position: 'absolute', left: 1560, top: 610, transform: `scale(${pop(t, fail + 0.28)}) rotate(-5deg)` }}><Pill icon="check" size={36}>{winText}</Pill></div>
      )}
      <div style={{ position: 'absolute', left: 90, top: 790, fontFamily: ZH, fontSize: 18, color: CREAM, opacity: 0.8 }}>{note}</div>
    </AbsoluteFill>
  );
};
/** cues to pass with the node: [[start+0.05,'whoosh',.1],[start+0.35,'pop',.07],[fail,'glitch-2',.1],[fail+0.02,'hit',.12],[fail+0.3,'success',.08]] */
export const vsHookCues = (fail: number, start = 0): [number, string, number][] => [[start + 0.05, 'whoosh', 0.1], [start + 0.35, 'pop', 0.07], [fail, 'glitch-2', 0.1], [fail + 0.02, 'hit', 0.12], [fail + 0.3, 'success', 0.08]];
````

## `src/kit/pro/appsim.tsx`

````tsx
// PRO · AppSim — "实景软件" recreation: a real app screenshot (or a generic editor chrome) whose timeline is REBUILT
// in React so it can grow live: several AI cursors fly clips onto the tracks, a log panel ticks steps off,
// the preview plays a real clip, and finally the user's cursor clicks 停止 and everything pauses.
// Everything is in APP coordinates (1920×1080 = the screenshot scaled to 1080p); a camera maps app → screen.
//
// usage (two layers: the app without blur, the cursors with motion blur — same props):
//   { type: 'node', at: A, render: (t) => <AppSim {...SIM} t={t} /> },
//   { type: 'node', at: A, render: () => <MB samples={5} render={(t) => <AppSimCursors {...SIM} t={t} />} />, cues: appSimCues(SIM) },
import React from 'react';
import { AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { EIO, EO, fx, lerp } from '../core';
import { EN, HBox, OR, ZH } from '../sky';

const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const iv = (t: number, a: number[], b: number[], easing = EIO) => interpolate(t, a, b, { ...C, easing });

export type CamK = { at: number; s: number; x: number; y: number };   // app point (x,y) shown at screen (960,470), scale s
export type AppTrack = { name: string; y: number; h: number; color: string };
export type AppClip = { tr: number; a: number; b: number; s: string; at: number; by: number; thumb?: boolean; wave?: boolean };
export type AppCursor = { name: string; color: string; from: [number, number]; sweep?: boolean };  // sweep = lays clips one after another (subtitles)
export type AppStep = { s: string; at: number; done: number };
export type AppSimProps = {
  t: number;
  at: number;                                                             // scene start (app fades in)
  base?: string;                                                          // real screenshot (any size, drawn at 1920×1080). Omit → generic chrome
  title?: string;                                                         // project name in the top bar
  patches?: { x: number; y: number; w: number; h: number; bg: string; text?: string; color?: string; size?: number }[];
  preview: { x: number; y: number; w: number; h: number; video: string; poster?: string; stopPoster?: string; bg?: string };
  timeline: { top: number; x0: number; pps: number; labelW?: number; ruler?: number; tracks: AppTrack[]; fixed?: AppClip[] };
  clips: AppClip[];
  cursors: AppCursor[];
  play: number;                                                           // preview + playhead start
  stop?: number;                                                          // user clicks 停止 here
  user?: { at: number; from: [number, number]; label?: string };
  log?: { x: number; y: number; w: number; h: number; prompt: string; intro?: string; steps: AppStep[]; boxAt?: number; boxLabel?: string };
  cam: CamK[];
};

const camAt = (t: number, ks: CamK[]) => {
  let k0 = ks[0];
  for (let i = 1; i < ks.length; i++) {
    const k1 = ks[i];
    if (t < k1.at) { const p = iv(t, [k0.at, k1.at], [0, 1]); return { s: lerp(k0.s, k1.s, p), x: lerp(k0.x, k1.x, p), y: lerp(k0.y, k1.y, p) }; }
    k0 = k1;
  }
  return k0;
};
const camStyle = (t: number, cam: CamK[]): React.CSSProperties => {
  const c = camAt(t, cam);
  return { position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${960 - c.x * c.s}px, ${470 - c.y * c.s}px) scale(${c.s})` };
};
const tc = (v: number) => `00:${String(Math.floor(v)).padStart(2, '0')}.${String(Math.floor((v % 1) * 100)).padStart(2, '0')}`;
const stopBtn = (p: AppSimProps): [number, number] => (p.log ? [p.log.x + p.log.w - 58, p.log.y + p.log.h - 27] : [1700, 60]);

/** generic dark editor chrome (used when no screenshot is given) */
const Chrome: React.FC<{ title: string; tl: number }> = ({ title, tl }) => (
  <>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 52, background: '#0f0f10', borderBottom: '1px solid #232325' }}>
      <div style={{ position: 'absolute', left: 20, top: 18, width: 14, height: 14, borderRadius: 3, background: OR }} />
      <div style={{ position: 'absolute', left: 44, top: 13, fontFamily: ZH, fontWeight: 700, fontSize: 18, color: '#eee' }}>剪辑工作台</div>
      <div style={{ position: 'absolute', left: 186, top: 15, fontFamily: ZH, fontSize: 16, color: '#a9a9ad' }}>{title}</div>
      {['剪辑师', 'AI 助手', '项目', '导出'].map((s, i) => <div key={s} style={{ position: 'absolute', right: 24 + (3 - i) * 118, top: 10, width: 104, height: 32, borderRadius: 8, border: '1px solid #333', background: i === 3 ? OR : '#1a1a1c', color: '#ddd', fontFamily: ZH, fontSize: 15, textAlign: 'center', lineHeight: '32px' }}>{s}</div>)}
    </div>
    <div style={{ position: 'absolute', left: 0, top: 52, width: 503, height: tl - 52 - 50, background: '#19191b', borderRight: '1px solid #232325' }}>
      <div style={{ display: 'flex', height: 48, borderBottom: '1px solid #232325' }}>
        {['素材', '动效库', '音效', 'AI'].map((s, i) => <div key={s} style={{ flex: 1, textAlign: 'center', lineHeight: '48px', fontFamily: ZH, fontSize: 16, color: i === 3 ? '#fff' : '#999', borderBottom: i === 3 ? `2px solid ${OR}` : 'none' }}>{s}</div>)}
      </div>
    </div>
    <div style={{ position: 'absolute', left: 1560, top: 52, width: 360, height: tl - 52 - 50, background: '#19191b', borderLeft: '1px solid #232325' }}>
      <div style={{ padding: '16px 20px', fontFamily: ZH, fontSize: 16, color: '#ddd' }}><span style={{ color: OR }}>●</span> 项目设置</div>
      {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ margin: '14px 20px', height: 30, borderRadius: 6, background: '#232326' }} />)}
    </div>
    <div style={{ position: 'absolute', left: 503, top: 52, width: 1057, height: tl - 52 - 50, background: '#141415' }} />
    <div style={{ position: 'absolute', left: 0, top: tl - 50, width: 1920, height: 50, background: '#171719', borderTop: '1px solid #232325', borderBottom: '1px solid #232325', fontFamily: ZH, fontSize: 15, color: '#9a9a9e', display: 'flex', alignItems: 'center', gap: 34, paddingLeft: 24 }}>
      {['撤销', '重做', '切开', '复制', '删除', '+ 动效轨', '整理轨道'].map((s) => <span key={s}>{s}</span>)}
      <span style={{ color: OR }}>剪辑师检查</span>
    </div>
  </>
);

/** the app (no blur): chrome/screenshot + patches + preview + AI log + rebuilt timeline */
export const AppSim: React.FC<AppSimProps> = (p) => {
  const { t, at, timeline: TL, play, stop = 1e9, log, preview: PV } = p;
  const enter = fx(t, at, 0.6);
  const cx = (sec: number) => TL.x0 + sec * TL.pps;
  const vt = t < play ? 0 : Math.min(t, stop) - play;
  const stopped = t >= stop;
  const ruler = TL.ruler ?? 32, labelW = TL.labelW ?? TL.x0 - 1;
  const bottom = 1080 - TL.top;
  const done = log ? log.steps.filter((s) => t >= s.done).length : 0;
  const [bx, by] = stopBtn(p);
  return (
    <AbsoluteFill style={{ opacity: enter }}>
      <div style={camStyle(t, p.cam)}>
        <div style={{ position: 'absolute', left: -10, top: -10, width: 1940, height: 1100, borderRadius: 22, background: 'rgba(255,255,255,.92)', boxShadow: '0 60px 120px rgba(4,14,36,.6)' }} />
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'hidden', borderRadius: 14, background: '#141415' }}>
          {p.base ? <Img src={staticFile(p.base)} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} /> : <Chrome title={p.title ?? '未命名项目'} tl={TL.top} />}
          {(p.patches ?? []).map((q, i) => (
            <div key={i} style={{ position: 'absolute', left: q.x, top: q.y, width: q.w, height: q.h, background: q.bg, fontFamily: ZH, fontSize: q.size ?? 16, color: q.color ?? '#e6e6e6', lineHeight: `${q.h}px`, paddingLeft: 6, boxSizing: 'border-box', whiteSpace: 'nowrap', overflow: 'hidden' }}>{q.text}</div>
          ))}
          {/* AI log panel with steps + stop button */}
          {log && (
            <div style={{ position: 'absolute', left: log.x, top: log.y, width: log.w, height: log.h, background: '#19181a', padding: '14px 16px', boxSizing: 'border-box', fontFamily: ZH }}>
              <div style={{ marginLeft: 70, padding: '9px 12px', borderRadius: 10, background: '#2c2a2e', color: '#ececec', fontSize: 15, lineHeight: 1.5 }}>{log.prompt}</div>
              <div style={{ marginTop: 12, color: '#9a9a9e', fontSize: 14 }}>{log.intro ?? '好的，我一步步来，你随时可以叫停 ↓'}</div>
              {log.steps.map((st, i) => {
                if (t < st.at) return null;
                const ok = t >= st.done, paused = stopped && !ok;
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 29, opacity: fx(t, st.at, 0.25), color: ok ? '#e6e6e6' : '#cfcfd3', fontSize: 15 }}>
                    <span style={{ width: 18, textAlign: 'center', color: ok ? '#3ddc84' : paused ? '#ffb020' : OR, fontWeight: 900 }}>{ok ? '✓' : paused ? 'Ⅱ' : ['◐', '◓', '◑', '◒'][Math.floor(t * 8) % 4]}</span>
                    <span>{st.s}</span>
                  </div>
                );
              })}
              <div style={{ position: 'absolute', left: 16, right: 16, bottom: 10, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #2a2a2c', paddingTop: 8 }}>
                <span style={{ fontSize: 14, color: stopped ? '#ffb020' : '#bdbdc2' }}>{stopped ? '⏸ 已暂停 · 等你的指令' : `● 正在剪辑… 已完成 ${done}/${log.steps.length}`}</span>
                <span style={{ padding: '4px 12px', borderRadius: 7, border: `1px solid ${stopped ? '#3ddc84' : '#ff5a4d'}`, color: stopped ? '#3ddc84' : '#ff6a5d', fontSize: 14, fontWeight: 700, background: t > stop - 0.08 && t < stop + 0.12 ? 'rgba(255,90,77,.3)' : 'transparent' }}>{stopped ? '▶ 继续' : '■ 停止'}</span>
              </div>
            </div>
          )}
          {/* preview */}
          <div style={{ position: 'absolute', left: PV.x, top: PV.y, width: PV.w, height: PV.h, background: PV.bg ?? '#0a1c3c', overflow: 'hidden' }}>
            {PV.poster && t < play && t >= (p.clips[0]?.at ?? play) && <Img src={staticFile(PV.poster)} style={{ width: '100%', height: '100%' }} />}
            {t >= play && t < stop && <Sequence from={Math.round(play * 30)} layout="none"><OffthreadVideo src={staticFile(PV.video)} muted style={{ width: '100%', height: '100%' }} /></Sequence>}
            {stopped && PV.stopPoster && <Img src={staticFile(PV.stopPoster)} style={{ width: '100%', height: '100%', filter: 'brightness(.8)' }} />}
            {stopped && <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', padding: '12px 26px', borderRadius: 14, background: 'rgba(0,0,0,.6)', color: '#fff', fontFamily: ZH, fontWeight: 800, fontSize: 30 }}>⏸ 已暂停</div>}
          </div>
          {/* timeline (rebuilt) */}
          <div style={{ position: 'absolute', left: 0, top: TL.top, width: 1920, height: bottom, background: '#141415' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: ruler, background: '#19191b', borderBottom: '1px solid #232325' }}>
              {Array.from({ length: Math.ceil((1920 - TL.x0) / TL.pps / 2) + 1 }, (_, i) => (
                <div key={i} style={{ position: 'absolute', left: cx(i * 2), top: 0, height: ruler, borderLeft: '1px solid #2c2c2e', paddingLeft: 5, fontFamily: EN, fontSize: 12, color: '#8a8a8e', lineHeight: `${ruler - 2}px` }}>{i ? `0:${String(i * 2).padStart(2, '0')}` : ''}</div>
              ))}
            </div>
            {TL.tracks.map((tr) => (
              <div key={tr.name} style={{ position: 'absolute', left: 0, top: tr.y - TL.top, width: 1920, height: tr.h, borderBottom: '1px solid #1e1e1f' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, width: labelW, height: tr.h, background: '#19191b', borderRight: '1px solid #232325', fontFamily: ZH, fontSize: 15, color: '#a6a6aa', lineHeight: `${tr.h}px`, paddingLeft: 14, boxSizing: 'border-box' }}>{tr.name}</div>
              </div>
            ))}
            {[...(TL.fixed ?? []).map((c) => ({ ...c, at: -1e9 })), ...p.clips].map((c, i) => {
              if (t < c.at) return null;
              const tr = TL.tracks[c.tr];
              const q = fx(t, c.at, 0.3);
              const full = cx(c.b) - cx(c.a) - 3;
              const sweep = p.cursors[c.by]?.sweep;
              const w = c.at < -1e8 ? full : sweep ? full * fx(t, c.at - 0.05, 0.22) : full * lerp(0.55, 1, q);
              const fl = c.at < -1e8 ? 0 : 1 - fx(t, c.at, 0.45);
              return (
                <div key={i} style={{ position: 'absolute', left: cx(c.a) + 1, top: tr.y - TL.top + 5, width: w, height: tr.h - 10, borderRadius: 5, background: tr.color, transform: c.at < -1e8 ? undefined : `scaleY(${lerp(0.5, 1, Math.min(1, q * 1.5))})`, boxShadow: fl > 0 ? `0 0 0 2px rgba(255,255,255,${fl}), 0 0 20px rgba(255,170,110,${fl})` : undefined, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', fontFamily: ZH, fontSize: 13.5, color: '#f2f2f2', lineHeight: `${tr.h - 10}px`, padding: '0 8px', boxSizing: 'border-box' }}>
                  {c.wave && (
                    <svg width={full} height={tr.h - 10} style={{ position: 'absolute', left: 0, top: 0 }}>
                      {Array.from({ length: Math.floor(full / 6) }, (_, k) => { const h = 4 + Math.abs(Math.sin(k * 0.7) * Math.cos(k * 0.23)) * (tr.h - 18); return <rect key={k} x={k * 6} y={(tr.h - 10 - h) / 2} width={3.4} height={h} fill="rgba(255,255,255,.35)" />; })}
                    </svg>
                  )}
                  {c.thumb && <span style={{ display: 'inline-block', width: 34, height: tr.h - 18, marginRight: 8, verticalAlign: 'middle', borderRadius: 3, background: 'linear-gradient(135deg,#2a5fa8,#ff8a4c)' }} />}
                  <span style={{ position: 'relative' }}>{c.s}</span>
                </div>
              );
            })}
            <div style={{ position: 'absolute', left: cx(vt) - 1, top: 0, width: 2, height: bottom, background: OR }} />
            <div style={{ position: 'absolute', left: cx(vt), top: 4, padding: '2px 6px', borderRadius: 4, background: OR, color: '#fff', fontFamily: EN, fontSize: 12, fontWeight: 700 }}>{tc(vt)}</div>
          </div>
          {log && log.boxAt !== undefined && <HBox t={t} at={log.boxAt} x={log.x + 8} y={log.y + 63} w={log.w - 16} h={log.h - 109} label={log.boxLabel ?? '每一步都看得见'} r={12} below />}
          {log && stopped && t < stop + 0.6 && <div style={{ position: 'absolute', left: bx - 40, top: by - 22, width: 80, height: 44, borderRadius: 10, boxShadow: `0 0 0 ${3 + fx(t, stop, 0.5) * 20}px rgba(255,90,77,${0.5 * (1 - fx(t, stop, 0.5))})` }} />}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Arrow: React.FC<{ color: string; label: string; gray?: number }> = ({ color, label, gray = 0 }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(1.25)', transformOrigin: '0 0', filter: gray ? `grayscale(${gray})` : undefined, opacity: 1 - gray * 0.35 }}>
    <svg width="30" height="38" viewBox="0 0 30 38" style={{ position: 'absolute', left: -3, top: -2, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.5))' }}>
      <path d="M3 2 L3 30 L10 23.5 L15 35 L20.5 32.6 L15.6 21.6 L25 21.6 Z" fill={color} stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
    <div style={{ position: 'absolute', left: 24, top: 30, padding: '4px 10px', borderRadius: 8, background: color, color: color === '#ffffff' ? '#111' : '#fff', fontFamily: ZH, fontWeight: 800, fontSize: 21, whiteSpace: 'nowrap', boxShadow: '0 6px 14px rgba(0,0,0,.35)' }}>{label}</div>
  </div>
);

function cursorAt(p: AppSimProps, id: number) {
  const { t, clips, timeline: TL } = p;
  const stop = p.stop ?? 1e9;
  const cx = (sec: number) => TL.x0 + sec * TL.pps;
  const tt = Math.min(t, stop);
  const cu = p.cursors[id];
  const mine = clips.filter((c) => c.by === id).sort((a, b) => a.at - b.at);
  if (!mine.length) return null;
  const mid = (tr: number) => TL.tracks[tr].y + TL.tracks[tr].h / 2;
  const pts = mine.map((c) => ({ at: c.at, x: Math.min(cx(c.b), cx(c.a) + 140) - 6, y: mid(c.tr) - 4, c }));
  const start = { at: mine[0].at - 0.7, x: cu.from[0], y: cu.from[1] };
  if (tt < start.at) return null;
  let prev = start;
  for (const q of pts) {
    if (tt < q.at) {
      const fly = cu.sweep ? 0.22 : 0.4;
      const a = Math.max(prev.at, q.at - fly);
      const k = iv(tt, [a, q.at], [0, 1], EO);
      const lift = cu.sweep ? 0 : Math.sin(k * Math.PI) * 120;
      return { x: lerp(prev.x, q.x, k), y: lerp(prev.y, q.y, k) - lift, carry: tt >= a && !cu.sweep ? q.c : null };
    }
    prev = q;
  }
  const idle = tt - prev.at;
  return { x: prev.x + Math.sin(idle * 2 + id) * 8 + idle * 6, y: prev.y + Math.cos(idle * 1.7 + id) * 6 - 10, carry: null };
}

/** cursors + clips in flight (wrap in <MB>) — same props as <AppSim> */
export const AppSimCursors: React.FC<AppSimProps> = (p) => {
  const { t, timeline: TL } = p;
  const stop = p.stop ?? 1e9;
  const cx = (sec: number) => TL.x0 + sec * TL.pps;
  const gray = fx(t, stop, 0.3);
  const [bx, by] = stopBtn(p);
  const u = p.user;
  const ux = u ? iv(t, [u.at, stop - 0.12], [u.from[0], bx], EO) : 0, uy = u ? iv(t, [u.at, stop - 0.12], [u.from[1], by], EO) : 0;
  const ring = t >= stop ? fx(t, stop, 0.5) : 0;
  return (
    <AbsoluteFill>
      <div style={camStyle(t, p.cam)}>
        {p.cursors.map((cu, id) => {
          const q = cursorAt(p, id);
          if (!q) return null;
          const tr = q.carry ? TL.tracks[q.carry.tr] : null;
          return (
            <div key={id} style={{ position: 'absolute', left: q.x, top: q.y }}>
              {q.carry && tr && (
                <div style={{ position: 'absolute', left: -6, top: -18, width: Math.min(240, cx(q.carry.b) - cx(q.carry.a)), height: tr.h - 10, borderRadius: 5, background: tr.color, opacity: 0.88, boxShadow: `0 12px 28px rgba(0,0,0,.5), 0 0 0 2px ${cu.color}`, fontFamily: ZH, fontSize: 13.5, color: '#fff', padding: '0 8px', lineHeight: `${tr.h - 10}px`, whiteSpace: 'nowrap', overflow: 'hidden', boxSizing: 'border-box' }}>{q.carry.s}</div>
              )}
              <Arrow color={cu.color} label={t >= stop ? '已暂停' : cu.name} gray={gray} />
            </div>
          );
        })}
        {u && t >= u.at && (
          <div style={{ position: 'absolute', left: ux, top: uy, transform: `scale(${t > stop - 0.05 && t < stop + 0.15 ? 0.85 : 1})` }}>
            {ring > 0 && ring < 1 && <div style={{ position: 'absolute', left: -40 * ring, top: -40 * ring, width: 80 * ring, height: 80 * ring, borderRadius: '50%', border: `3px solid rgba(255,255,255,${1 - ring})` }} />}
            <Arrow color="#ffffff" label={u.label ?? '你'} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** sfx: whoosh when cursors enter, a soft tick on every other landed clip (not the sweep cursor), click on stop */
export const appSimCues = (p: Omit<AppSimProps, 't'>): [number, string, number][] => {
  const first = Math.min(...p.clips.map((c) => c.at));
  const cues: [number, string, number][] = [[first - 0.6, 'whoosh', 0.1]];
  if (p.stop) cues.push([p.stop, 'mouse-click', 0.2]);
  p.clips.filter((c) => !p.cursors[c.by]?.sweep).sort((a, b) => a.at - b.at).forEach((c, i) => { if (i % 2 === 0) cues.push([c.at, i % 4 === 0 ? 'card-place' : 'tick', 0.06]); });
  return cues;
};
````

## `src/templates/sky/pro.config.tsx`

````tsx
// PRO demo (sky template) — every Pro component in one 32-second piece, built only from the bundled demo assets.
// This is the STARTING LEVEL: copy this file, swap subs/assets/texts for yours, keep the structure and the timing method.
// Times: in a real video every `at` comes from the ASR WORD timestamps (scripts/pipeline/words.mjs), not from guesses.
import React from 'react';
import { SkyConfig, S } from './SkyVideo';
import { SubT } from '../../kit/sky';
import { BigWord, Leak, MB } from '../../kit/pro/motion';
import { CloneWall } from '../../kit/pro/clonewall';
import { CarouselItem, WordCarousel, WordRail } from '../../kit/pro/carousel';
import { SyncList } from '../../kit/pro/synclist';
import { VsHook, vsHookCues } from '../../kit/pro/vshook';
import { AppClip, AppSim, AppSimCursors, appSimCues, AppSimProps } from '../../kit/pro/appsim';

const subs: SubT[] = [
  { start: 0.0, end: 2.4, zh: '普通 AI 一键剪出来的，就这水平……', en: 'This is what one-click AI editing gives you…' },
  { start: 2.4, end: 5.2, zh: '千篇一律，全是【同质化】', en: 'All the same, completely homogenised' },
  { start: 5.2, end: 8.0, zh: '这套 Pro 模板，靠的是【真实素材 + 逐字卡点】', en: 'This Pro kit runs on real footage and word-level timing' },
  { start: 8.0, end: 11.4, zh: '不管你用 DeepSeek、Kimi，还是别的任意模型', en: 'Whether you use DeepSeek, Kimi or any other model' },
  { start: 11.4, end: 17.0, zh: '剪口播、找素材、加字幕、配 B-roll、调色、配音效', en: 'Cutting, footage, subtitles, B-roll, grading, sound' },
  { start: 17.0, end: 19.8, zh: '片子会在轨道上【一点点长出来】', en: 'The video grows on the timeline bit by bit' },
  { start: 19.8, end: 22.0, zh: '整个过程不是黑箱', en: 'Nothing happens in a black box' },
  { start: 22.0, end: 23.4, zh: '每一步你都【看得见】', en: 'You can see every step' },
  { start: 23.4, end: 25.4, zh: '中途不满意，随时【喊停】', en: 'Not happy? Stop it any time' },
  { start: 25.4, end: 28.6, zh: '最后导出成片，或者带走【工程】接着改', en: 'Export the video, or take the project and keep editing' },
  { start: 28.6, end: 31.6, zh: '这，就是 Pro 模板的【起点】', en: 'This is where the Pro kit starts' },
];
const at = (k: string, o = 0) => S(subs, k, o);
const END = 32.2;

// ---- 一连串: one card per spoken word (here: evenly spaced; in a real video use the word onsets) ----
const ITEMS: CarouselItem[] = [
  { s: '剪口播', icon: 'film', at: 11.5, img: 'demo/app_chat.png', srcW: 1920, srcH: 1080, crop: { x: 0, y: 0, w: 1728, h: 1080 } },
  { s: '找素材', icon: 'search', at: 12.4, img: 'demo/web_landing.png', srcW: 1920, srcH: 1080, crop: { x: 96, y: 0, w: 1728, h: 1080 } },
  { s: '加字幕', icon: 'pen', at: 13.2, img: 'demo/app_diff.png', srcW: 1920, srcH: 1080, crop: { x: 192, y: 0, w: 1728, h: 1080 } },
  { s: '配 B-roll', icon: 'video', at: 14.0, video: 'demo/screen_a.mp4' },
  { s: '调色', icon: 'image', at: 14.9, video: 'demo/finished.mp4', grade: true },
  { s: '配音效', icon: 'chat', at: 15.8, img: 'demo/app_settings.png', srcW: 1920, srcH: 1080, crop: { x: 0, y: 0, w: 1728, h: 1080 } },
];

// ---- 实景软件: generic editor chrome (pass `base` = your app screenshot for the real thing) ----
const G = 17.6; // first clip lands
function demoClips(): AppClip[] {
  const c: AppClip[] = [];
  const lines: [number, number, string][] = [[0, 2.4, '普通 AI 一键剪出来的'], [2.4, 5.2, '千篇一律，全是同质化'], [5.2, 8, '这套 Pro 模板'], [8, 11.4, '不管你用 DeepSeek、Kimi'], [11.4, 17, '剪口播、找素材、加字幕'], [17, 19.8, '片子会在轨道上长出来'], [19.8, 22, '整个过程不是黑箱'], [22, 25, '每一步你都看得见']];
  lines.forEach(([a, b, s], i) => c.push({ tr: 2, a, b, s, at: G + 0.25 + i * 0.27, by: 0 }));
  [[0, 2.4, '开头对比.mp4'], [2.4, 5.2, '卡片墙.mp4'], [5.2, 11.4, '界面录屏.mp4'], [11.4, 17, '快切卡片.mp4'], [17, 25, '实景工作台.mp4']].forEach(([a, b, s], i) => c.push({ tr: 4, a: +a, b: +b, s: String(s), at: G + 0.45 + i * 0.45, by: 1, thumb: true }));
  [[1, 0.3, 2.3, '标题卡 · 对比'], [0, 4.2, 5.1, '大字 · 同质化'], [1, 8.1, 11.2, '列表 · 服务商'], [1, 11.5, 16.8, '快切 · 一连串'], [0, 17.2, 19.6, '关键词 · 长出来']].forEach(([tr, a, b, s], i) => c.push({ tr: +tr, a: +a, b: +b, s: String(s), at: G + 0.6 + i * 0.42, by: 2 }));
  [[5, 0, 25, '背景2 天空.jpg'], [3, 0, 5.2, '推拉镜头'], [3, 5.2, 11.4, '缓慢推进'], [3, 11.4, 17, '摇镜'], [3, 17, 25, '推拉镜头']].forEach(([tr, a, b, s], i) => c.push({ tr: +tr, a: +a, b: +b, s: String(s), at: G + 0.7 + i * 0.5, by: 3 }));
  return c;
}
const SIM: Omit<AppSimProps, 't'> = {
  at: 17.0, title: '示例项目 · Pro 模板', play: 19.8, stop: 24.6,
  user: { at: 23.4, from: [1300, 1060] },
  preview: { x: 563, y: 72, w: 938, h: 528, video: 'demo/finished.mp4', poster: 'demo/finished_0.jpg', stopPoster: 'demo/finished_stop.jpg' },
  timeline: {
    top: 728, x0: 92, pps: 72.5,
    tracks: [
      { name: '动效 2', y: 760, h: 40, color: '#73546c' }, { name: '动效 1', y: 800, h: 40, color: '#73546c' }, { name: '字幕', y: 840, h: 40, color: '#363436' },
      { name: '镜头', y: 880, h: 38, color: '#5f5786' }, { name: '视频', y: 918, h: 57, color: '#3a5573' }, { name: '背景', y: 975, h: 40, color: '#2f4a63' }, { name: '音频', y: 1015, h: 46, color: '#3b6450' },
    ],
    fixed: [{ tr: 6, a: 0, b: 25, s: '口播.wav', at: 0, by: -1, wave: true }],
  },
  clips: demoClips(),
  cursors: [
    { name: 'AI · 字幕', color: '#ff9a62', from: [-160, 640], sweep: true },
    { name: 'AI · 画面', color: '#4cc2ff', from: [2080, 1180] },
    { name: 'AI · 动效', color: '#c08cff', from: [2080, 420] },
    { name: 'AI · 镜头', color: '#3ddc84', from: [-160, 1180] },
  ],
  log: {
    x: 0, y: 110, w: 502, h: 420, prompt: '用这段口播做一条天空风格的讲解视频，节奏舒缓，重点词弹出', boxAt: 22.0,
    steps: [
      { s: '放上口播 · 口播.wav', at: 17.1, done: 17.3 }, { s: '写字幕 · 卡准每一句话', at: G + 0.2, done: G + 2.75 }, { s: '铺画面 · 5 段素材', at: G + 0.4, done: G + 3.0 },
      { s: '加动效 · 关键词 / 数字 / 转场', at: G + 0.55, done: G + 3.3 }, { s: '运镜 + 背景', at: G + 0.65, done: G + 2.9 }, { s: '剪辑师检查（逐条看节奏）', at: G + 3.5, done: 1e9 },
    ],
  },
  cam: [
    { at: 17.0, s: 0.62, x: 960, y: 540 }, { at: 17.6, s: 0.62, x: 960, y: 540 }, { at: 18.5, s: 0.92, x: 960, y: 800 }, { at: 19.8, s: 0.95, x: 990, y: 800 },
    { at: 20.5, s: 0.72, x: 950, y: 580 }, { at: 21.4, s: 0.72, x: 950, y: 580 }, { at: 22.0, s: 1.25, x: 300, y: 330 }, { at: 23.0, s: 1.25, x: 300, y: 330 }, { at: 23.8, s: 1.1, x: 400, y: 380 },
  ],
};

export const proDemo: SkyConfig = {
  duration: END,
  subs,
  // bg: 'bg/your-background.jpg', voice: 'voice.wav',
  overlay: (t) => <><Leak t={t} at={2.05} seed={2} /><Leak t={t} at={16.65} seed={7} /></>,   // light leaks over the 2 busy cuts
  scenes: [
    // HOOK — bland AI output VS your real finished clip; fails on the "一坨/就这水平" word
    { from: 0, to: 2.4, fade: 0.3, els: [
      { type: 'node', at: -1, render: (t) => <VsHook t={t} fail={1.6} left="tech" right="demo/finished.mp4" />, cues: vsHookCues(1.6) },
    ] },
    // 同质化 — clone wall (motion-blurred) + giant word
    { from: 2.4, to: 5.2, els: [
      { type: 'node', at: 2.4, render: () => <MB render={(tt) => <CloneWall t={tt} at={2.45} same={3.6} word={4.3} />} />,
        cues: [[2.5, 'whoosh', 0.1], [2.95, 'swish', 0.08], [3.2, 'swish', 0.07], [3.6, 'camera-flash', 0.07], [4.3, 'impact', 0.16], [4.33, 'glitch-2', 0.07]] },
      { type: 'node', at: 4.2, render: (t) => <BigWord t={t} at={4.3} s="同质化" sub="千篇一律" /> },
      { type: 'note', at: 2.6, x: 1730, y: 860, s: '* 示意' },
    ] },
    // real footage with focus push + boxes (classic shot)
    { from: 5.2, to: 8.0, els: [
      { type: 'title', at: 5.2, n: 'Pro', s: '【真实素材】+ 逐字卡点' },
      { type: 'shot', at: 5.3, x: 120, y: 170, width: 1180, img: 'demo/app_chat.png', srcW: 1920, srcH: 1080, ry: 6, focus: [{ at: 5.6, x: 960, y: 540, s: 1.3 }], boxes: [{ at: 6.4, x: 300, y: 260, w: 1300, h: 420, label: '真实界面' }] },
      { type: 'stamp', at: at('逐字卡点'), x: 1340, y: 360, s: '每个画面卡在字上', icon: 'clock', size: 40, rot: -4 },
    ] },
    // spoken list — highlight follows the voice
    { from: 8.0, to: 11.4, els: [
      { type: 'shot', at: 8.0, x: 110, y: 170, width: 1120, img: 'demo/app_settings.png', srcW: 1920, srcH: 1080, ry: 6, focus: [{ at: 8.0, x: 700, y: 500, s: 1.4 }] },
      { type: 'node', at: 8.05, render: (t) => <SyncList t={t} at={8.1} x={1340} y={160} title="服务商（任选一个）" items={[['DeepSeek', 8.7], ['Kimi', 9.4], ['智谱 GLM', 10.0], ['通义千问', 10.2], ['Gemini', 10.4], ['OpenAI', 10.6], ['任意兼容模型', 10.8]]} />,
        cues: [[8.7, 'tick', 0.08], [9.4, 'tick', 0.08], [10.0, 'tick', 0.06], [10.4, 'tick', 0.06], [10.8, 'pop', 0.08]] },
    ] },
    // 一连串 — word carousel
    { from: 11.4, to: 17.0, fade: 0.3, els: [
      { type: 'title', at: 11.4, s: '常见剪辑活，【都能接】' },
      { type: 'node', at: 11.1, render: () => <MB render={(tt) => <WordCarousel t={tt} items={ITEMS} end={17.0} />} />, cues: ITEMS.map((j) => [j.at, 'whip', 0.07] as [number, string, number]) },
      { type: 'node', at: 11.2, render: (t) => <WordRail t={t} items={ITEMS} end={17.0} /> },
    ] },
    // 实景软件 — timeline grows under several AI cursors, user clicks stop
    { from: 17.0, to: 25.4, els: [
      { type: 'node', at: 17.0, render: (t) => <AppSim {...SIM} t={t} /> },
      { type: 'node', at: 17.0, render: () => <MB samples={5} render={(tt) => <AppSimCursors {...SIM} t={tt} />} />, cues: appSimCues(SIM) },
      { type: 'phase', at: 18.6, out: 20.4, els: [{ type: 'stamp', at: 18.7, x: 640, y: 770, s: '片子一点点长出来', icon: 'star', size: 44, rot: -3 }] },
      { type: 'phase', at: 19.8, out: 21.6, els: [{ type: 'stamp', at: 19.9, x: 1600, y: 300, s: '不是黑箱', icon: 'search', size: 40, rot: 4 }] },
      { type: 'stamp', at: 24.7, x: 1090, y: 610, s: '随时喊停', red: true, size: 50, rot: -5 },
    ] },
    { from: 25.4, to: 28.6, els: [
      { type: 'chips', at: 0, x: 420, y: 330, size: 40, items: [['MP4 成片', 25.7, 'video'], ['透明 MOV', 26.2, 'film'], ['剪映工程', 26.8, 'folder'], ['PR / 达芬奇', 27.4, 'code']] },
      { type: 'stamp', at: at('工程', 0.2), x: 760, y: 560, s: '不锁死', icon: 'lock', size: 56, rot: -4 },
    ] },
    { from: 28.6, to: END + 1, els: [
      { type: 'headline', at: 28.7, y: 380, s: '这就是 Pro 模板的【起点】', size: 84 },
      { type: 'stamp', at: 29.6, x: 790, y: 540, s: '剩下的，交给你的内容', glass: true, size: 34, rot: 0 },
    ] },
  ],
};
````

## `scripts/render.mjs`

````js
// node scripts/render.mjs <CompositionId> <out.mp4> [--preview]   (--preview = quarter resolution, muted, fast)
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const [id = 'OrangeDemo', out = 'out/video.mp4', flag] = process.argv.slice(2);
const preview = flag === '--preview';
// optional local folder for extra packages (extra/node_modules); normal installs don't need it
const extra = path.resolve('extra/node_modules');
const webpackOverride = (c) => (fs.existsSync(extra) ? { ...c, resolve: { ...c.resolve, modules: [...(c.resolve?.modules ?? ['node_modules']), extra] } } : c);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public'), webpackOverride });
const composition = await selectComposition({ serveUrl, id });
let last = -1;
await renderMedia({
  composition, serveUrl, codec: 'h264', outputLocation: out, crf: preview ? 28 : 16, scale: preview ? 0.25 : 1, muted: preview,
  chromiumOptions: { gl: 'angle' }, timeoutInMilliseconds: 120000,
  onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; process.stdout.write(p * 10 + '% '); } },
});
console.log('\nOK', out);
````

## `scripts/stills.mjs`

````js
// node scripts/stills.mjs <CompositionId> <outDir> <second> [second ...]   — render preview stills (jpg)
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const [id, dir, ...secs] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
// optional local folder for extra packages (extra/node_modules); normal installs don't need it
const extra = path.resolve('extra/node_modules');
const webpackOverride = (c) => (fs.existsSync(extra) ? { ...c, resolve: { ...c.resolve, modules: [...(c.resolve?.modules ?? ['node_modules']), extra] } } : c);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public'), webpackOverride });
const composition = await selectComposition({ serveUrl, id });
for (const s of secs) {
  const frame = Math.round(Number(s) * 30);
  await renderStill({ composition, serveUrl, frame, output: path.join(dir, `t${String(s).padStart(6, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 82, chromiumOptions: { gl: 'angle' } });
  process.stdout.write(s + ' ');
}
console.log('OK');
````

## `scripts/build-md.mjs`

````js
// Builds TEMPLATES.md = docs/GUIDE.md + every source file as a code block (one file to share).
// usage: node scripts/build-md.mjs
import fs from 'node:fs';
const files = [
  'package.json', 'tsconfig.json', '.gitignore',
  'src/index.ts', 'src/Root.tsx',
  'src/kit/core.tsx', 'src/kit/orange.tsx', 'src/kit/checker.tsx', 'src/kit/sky.tsx',
  'src/templates/orange/OrangeVideo.tsx', 'src/templates/orange/demo.config.ts',
  'src/templates/checker/CheckerVideo.tsx', 'src/templates/checker/demo.config.ts',
  'src/templates/sky/SkyVideo.tsx', 'src/templates/sky/demo.config.ts',
  'src/kit/pro/motion.tsx', 'src/kit/pro/clonewall.tsx', 'src/kit/pro/carousel.tsx', 'src/kit/pro/synclist.tsx', 'src/kit/pro/vshook.tsx', 'src/kit/pro/appsim.tsx',
  'src/templates/sky/pro.config.tsx',
  'scripts/render.mjs', 'scripts/stills.mjs', 'scripts/build-md.mjs', 'scripts/make-sky-kit.py',
  'scripts/pipeline/debreath.py', 'scripts/pipeline/transcribe.py', 'scripts/pipeline/subs.mjs',
  'scripts/pipeline/blur.py', 'scripts/pipeline/audit.py',
  'scripts/pipeline/record-windows.ps1', 'scripts/pipeline/record-mac.sh', 'scripts/pipeline/mouse-glide.ps1',
  'scripts/pipeline/make-demo-assets.mjs',
  'scripts/pipeline/rec.mjs', 'scripts/pipeline/takes-example.mjs', 'scripts/pipeline/words.mjs',
  'examples/d1127/D1127.tsx', 'examples/d1127/d1127fx.tsx', 'examples/d1127/fx2.tsx', 'examples/d1127/fx3.tsx', 'examples/d1127/fx4.tsx',
];
const lang = { json: 'json', ts: 'ts', tsx: 'tsx', mjs: 'js', py: 'python', ps1: 'powershell', sh: 'bash' };
let md = fs.readFileSync('docs/GUIDE.md', 'utf8').trimEnd() + '\n\n';
md += '目录：\n' + files.map((f) => `- \`${f}\``).join('\n') + '\n\n';
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').trimEnd();
  const l = lang[f.split('.').pop()] ?? '';
  md += `## \`${f}\`\n\n\`\`\`\`${l}\n${src}\n\`\`\`\`\n\n`;
}
md += '## `public/sfx/` 音效清单（CC0）\n\n' + fs.readdirSync('public/sfx').filter((f) => f.endsWith('.wav')).map((f) => `- \`${f}\``).join('\n') + '\n\n来源与下载链接见 `public/sfx/CREDITS.md`。\n';
fs.writeFileSync('TEMPLATES.md', md);
console.log('TEMPLATES.md', (md.length / 1024).toFixed(0), 'KB,', md.split('\n').length, 'lines');
````

## `scripts/make-sky-kit.py`

````python
# Re-generates kit/sky.tsx + templates/sky/SkyVideo.tsx from the orange kit (same components, 背景2 palette + CSS backdrop).
# usage: python scripts/make-sky-kit.py   (run from the project root after editing kit/orange.tsx or OrangeVideo.tsx)
# Copy this script and change the palette lists to create your own colour variant of template A.
import re, pathlib
R = pathlib.Path('src')
s = (R/'kit/orange.tsx').read_text(encoding='utf-8')
head_old = s[:s.index('// ---------------- palette & fonts ----------------')]
s = s.replace(head_old, '''// sky.tsx — "Sky-to-sunset" kit (template C): navy corners → sky-blue centre → cream → orange-red bottom with vertical
// ribbed-glass stripes (pure CSS, or your own image), navy glass cards, orange accents. Same components as orange.tsx —
// generated from it by swapping the palette (see docs). Real recordings with push-ins + highlight boxes, tickers, stamps,
// counters, a 3-monitor "AI wall", a glass office, a phone approval mock, bilingual subtitles.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { EIO, EO, fx, lerp, ramp, rise, Icon, Logo, LogoTile, Brand } from './core';

''')
rep = [
 ("export const OR = '#ff6a1a';      // orange (highlight boxes, gradient band)", "export const OR = '#FF7A3D';      // orange (highlight boxes, pills)"),
 ("export const OR2 = '#FFB23F';     // amber (keywords, icons, borders)", "export const OR2 = '#FF9A62';     // light orange (keywords, icons, borders)"),
 ("export const SKY = '#FFD08A';     // light amber", "export const SKY = '#86D8FF';     // sky blue (accents, gradients)"),
 ("export const NAVY = '#120a06';    // page base (darkest brown)", "export const NAVY = '#0A1C3C';    // page base (deep navy)"),
 ("export const GLASS = 'linear-gradient(155deg, rgba(46,20,8,.86), rgba(20,8,4,.9))';", "export const GLASS = 'linear-gradient(155deg, rgba(20,44,88,.82), rgba(8,22,48,.88))';"),
 ("export const EDGE = 'rgba(255,190,120,.26)';", "export const EDGE = 'rgba(190,225,255,.22)';"),
 ("'linear-gradient(135deg, #2a1206, #120804)'", "`linear-gradient(135deg, ${OR2}, ${OR})`"),
 ("`2px solid ${OR2}`", "'none'"),
 ("color={OR2} w={2.6} />}\n    {children}", "color={glass ? OR2 : '#fff'} w={2.6} />}\n    {children}"),
 ("'0 12px 34px rgba(255,140,40,.45)'", "'0 12px 34px rgba(255,110,50,.4)'"),
 ("linear-gradient(180deg,#2a1206,#120804)", "linear-gradient(180deg,#0e2348,#06122a)"),
 ("#ffeede", "#e6f0ff"),
]
for a, b in rep:
    assert a in s, a
    s = s.replace(a, b)
# generic warm-dark → navy rgba swaps
for a, b in [('30,12,4', '8,22,48'), ('60,26,10', '20,44,88'), ('20,8,4', '8,22,48'), ('40,10,0', '4,12,30'), ('30,10,2', '4,12,30'), ('30,10,0', '4,12,30'),
             ('24,9,3', '8,20,46'), ('24,10,4', '8,20,46'), ('10,4,2', '4,10,26'), ('255,230,210', '220,235,255'), ('255,235,220', '230,240,255'),
             ('255,220,180', '190,225,255'), ('255,178,63', '255,154,98'), ('255,236,222', '230,240,255'), ('255,245,230', '235,245,255')]:
    s = s.replace(f'rgba({a},', f'rgba({b},')
# backdrop
g0 = s.index('export const GRADIENT'); g1 = s.index('\n', g0)
s = s[:g0] + "export const GRADIENT = 'linear-gradient(180deg,#0b2a58 0%,#0e3a70 20%,#1873bf 36%,#1f95d8 46%,#4aa6d6 54%,#b8968e 62%,#e48a70 69%,#f2703f 79%,#f05229 90%,#ea4620 100%)';" + s[g1:]
b0 = s.index('export const Backdrop'); b1 = s.index('\n);', b0) + 3
s = s[:b0] + '''/** 背景2-style backdrop rebuilt in CSS (no image needed). Pass `img` to use your own picture instead, exactly as supplied. */
export const Backdrop: React.FC<{ t: number; img?: string }> = ({ img }) => (
  <AbsoluteFill style={{ background: img ? NAVY : GRADIENT, overflow: 'hidden' }}>
    {img ? <Img src={asset(img)} style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, objectFit: 'fill' }} /> : <>
      <AbsoluteFill style={{ background: 'radial-gradient(760px 820px at 50% 24%, rgba(128,216,246,1), rgba(128,216,246,.75) 38%, rgba(128,216,246,0) 76%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(780px 330px at 50% 56%, rgba(248,222,208,1), rgba(248,214,196,.7) 45%, rgba(248,214,196,0) 80%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(1300px 300px at 50% 72%, rgba(250,150,110,.6), transparent 75%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(1000px 700px at -2% -6%, rgba(3,8,26,1) 0%, rgba(3,8,26,.9) 38%, rgba(3,8,26,0) 74%), radial-gradient(1000px 700px at 102% -6%, rgba(3,8,26,1) 0%, rgba(3,8,26,.9) 38%, rgba(3,8,26,0) 74%)' }} />
      <AbsoluteFill style={{ background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.16) 0 2px, rgba(255,255,255,0) 2px 5px, rgba(0,0,0,.12) 5px 8.6px)', mixBlendMode: 'overlay' }} />
      <AbsoluteFill style={{ background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 1px, transparent 1px 8.6px)' }} />
    </>}
  </AbsoluteFill>
);''' + s[b1:]
(R/'kit/sky.tsx').write_text(s, encoding='utf-8', newline='\n')

v = (R/'templates/orange/OrangeVideo.tsx').read_text(encoding='utf-8')
v = v.replace("// OrangeVideo — renders an OrangeConfig (scenes → elements) with the orange kit, subtitles, voice, music and auto-SFX.",
              "// SkyVideo — template C (背景2 sky-to-sunset). Same element vocabulary as OrangeVideo, rendered with kit/sky.\n// Generated from OrangeVideo.tsx; extra option `bg` = your own background image (otherwise the CSS backdrop).")
v = v.replace("from '../../kit/orange'", "from '../../kit/sky'")
v = re.sub(r'\bOrangeVideo\b', 'SkyVideo', v); v = re.sub(r'\bOrangeConfig\b', 'SkyConfig', v); v = re.sub(r'\borangeCues\b', 'skyCues', v)
v = re.sub(r'\bOEl\b', 'SEl', v); v = re.sub(r'\bOScene\b', 'SScene', v)
a = "  voice?: string; music?: string; musicVolume?: number;"
assert a in v; v = v.replace(a, a + "\n  bg?: string;                                 // optional background image in /public (default: CSS 背景2 look)")
assert '<Backdrop t={t} />' in v; v = v.replace('<Backdrop t={t} />', '<Backdrop t={t} img={cfg.bg} />')
(R/'templates/sky').mkdir(exist_ok=True)
(R/'templates/sky/SkyVideo.tsx').write_text(v, encoding='utf-8', newline='\n')
print('ok')
````

## `scripts/pipeline/debreath.py`

````python
# Mute breaths & room noise between phrases WITHOUT changing the duration (so subtitle timing stays valid).
# usage: python scripts/pipeline/debreath.py voice_raw.wav public/voice.wav
# pip install numpy   (ffmpeg on PATH). Tune: silence -45 dB, breath < -28 dB & unvoiced, 120-600 ms long.
import subprocess, sys, numpy as np
src, out = sys.argv[1], sys.argv[2]
SR=48000
raw = subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True,check=True).stdout
x = np.frombuffer(raw,np.int16).astype(np.float32)/32768
hop=int(0.01*SR); win=int(0.03*SR); n=(len(x)-win)//hop
E=np.zeros(n);P=np.zeros(n)
for i in range(n):
    f=x[i*hop:i*hop+win]; f=f-f.mean(); E[i]=20*np.log10(np.sqrt(np.mean(f**2))+1e-9)
    g=f[::3]; ac=np.correlate(g,g,'full')[len(g)-1:]; ac/=(ac[0]+1e-9); P[i]=ac[int(16000/400):int(16000/70)].max()
silent = E < -45
mute = silent.copy()
# breath: unvoiced, quiet-ish (< -28 dB), 120-600 ms, touching a silent run within 120 ms
cand = (E < -28) & (P < 0.45) & ~silent
i=0; nb=0; tb=0
while i<n:
    if cand[i]:
        j=i
        while j<n and cand[j]: j+=1
        L=j-i
        near = silent[max(0,i-12):i].any() or silent[j:min(n,j+12)].any()
        if 12<=L<=60 and near:
            mute[i:j]=True; nb+=1; tb+=L/100
        i=j
    else: i+=1
# never mute anything voiced or loud
mute &= ~((P>0.55)&(E>-38))
# smooth gain envelope (20ms fades), keep 30ms guard before speech onsets
g=np.where(mute,0.0,1.0)
for k in range(1,n):
    if g[k]==1 and g[k-1]==0:  # onset: open 3 frames early
        g[max(0,k-3):k]=1
gs=np.repeat(g,hop); gs=np.pad(gs,(0,len(x)-len(gs)),constant_values=1)
k=int(0.02*SR); ker=np.ones(k)/k; gs=np.convolve(gs,ker,'same')
y=x*gs
import wave; _w=wave.open(out,"wb"); _w.setnchannels(1); _w.setsampwidth(2); _w.setframerate(SR); _w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); _w.close()
print(f'breaths muted: {nb} ({tb:.1f}s); silence-gated total {(1-g).sum()/100:.1f}s; duration {len(x)/SR:.2f}s (unchanged)')
````

## `scripts/pipeline/transcribe.py`

````python
# Speech-to-text with word timestamps (faster-whisper, runs on CPU).
# usage: python scripts/pipeline/transcribe.py voice.wav asr.json [model] [hint]
#   model: tiny|base|small|medium|large-v3   (default medium — good Chinese accuracy)
#   hint : a short sentence with the proper nouns in your script, improves spelling
# pip install faster-whisper numpy   (ffmpeg must be on PATH)
import json, subprocess, sys, numpy as np
from faster_whisper import WhisperModel
f, out = sys.argv[1], sys.argv[2]
model = sys.argv[3] if len(sys.argv) > 3 else "medium"
hint = sys.argv[4] if len(sys.argv) > 4 else "以下是普通话的句子，使用简体中文和标点符号。"
wav = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(wav, dtype=np.int16).astype(np.float32) / 32768.0
m = WhisperModel(model, device="cpu", compute_type="int8")
segs, _ = m.transcribe(audio, language="zh", word_timestamps=True, vad_filter=True, initial_prompt=hint)
res = []
for s in segs:
    res.append({"start": s.start, "end": s.end, "text": s.text, "words": [[w.start, w.end, w.word] for w in s.words]})
    print(f"{s.start:7.2f}-{s.end:7.2f} {s.text}", flush=True)
json.dump(res, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("segments:", len(res), "->", out)
````

## `scripts/pipeline/subs.mjs`

````js
// Turn corrected bilingual subtitle chunks into timed subtitles using the ASR word timestamps.
// usage: node scripts/pipeline/subs.mjs asr.json subs-src.json src/data/subs.json
// subs-src.json = one array per ASR segment (same count & order as asr.json), each a list of [zh, en] chunks:
//   [ [["新模型刚发布", "A new model just dropped"], ["评分直接刷爆", "and topped the charts"]], [ ... ] ]
// Chunk text may differ from ASR text (you fix typos) — timing is distributed by character count.
import fs from 'node:fs';
import path from 'node:path';
const [asrPath, srcPath, outPath] = process.argv.slice(2);
const asr = JSON.parse(fs.readFileSync(asrPath, 'utf8'));
const SRC = JSON.parse(fs.readFileSync(srcPath, 'utf8'));
if (asr.length !== SRC.length) throw new Error(`asr has ${asr.length} segments but subs-src has ${SRC.length} — they must match 1:1`);
const clean = (s) => s.replace(/[【】\s，。,.!?！？、：:;；"“”'‘’]/g, '');
const out = [];
asr.forEach((seg, i) => {
  const pts = []; let n = 0;
  for (const [a, b, w] of seg.words) { const L = clean(w).length; if (!L) continue; pts.push([n, a]); n += L; pts.push([n, b]); }
  const tAt = (f) => { const x = f * n; for (let k = 1; k < pts.length; k++) if (pts[k][0] >= x) { const [x0, t0] = pts[k - 1], [x1, t1] = pts[k]; return x1 === x0 ? t1 : t0 + (t1 - t0) * (x - x0) / (x1 - x0); } return seg.end; };
  const chunks = SRC[i]; const tot = chunks.reduce((s, c) => s + clean(c[0]).length, 0); let acc = 0;
  chunks.forEach(([zh, en]) => { const L = clean(zh).length; const a = tAt(acc / tot), b = tAt((acc + L) / tot); acc += L; out.push({ start: +a.toFixed(2), end: +b.toFixed(2), zh, en }); });
});
// hold each subtitle until the next one starts (max +0.6 s), last one +0.8 s
for (let k = 0; k < out.length; k++) { const nx = out[k + 1]; out[k].end = +(nx ? Math.min(nx.start, out[k].end + 0.6) : out[k].end + 0.8).toFixed(2); }
fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(out, null, 1));
console.log(out.length, 'subs ->', outPath, '| video should last', (out.at(-1).end + 0.4).toFixed(1), 's');
````

## `scripts/pipeline/blur.py`

````python
# Privacy blur: blur rectangles in a screen recording during given time ranges.
# usage: python scripts/pipeline/blur.py in.mp4 out.mp4 '[[x,y,w,h,startSec,endSec], ...]' [ss] [to]
# example: python scripts/pipeline/blur.py raw.mkv public/rec/a.mp4 '[[0,0,420,90,0,999],[1500,980,400,80,3,12]]'
# Coordinates are in source pixels. Blur avatars, user names, e-mails, file paths, machine names, API keys, chat titles.
import sys, subprocess, json
src, out, regs = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
ss = sys.argv[4] if len(sys.argv) > 4 else None; to = sys.argv[5] if len(sys.argv) > 5 else None
f = []; last = '0:v'
for i, (x, y, w, h, a, b) in enumerate(regs):
    f.append(f"[{last}]split[m{i}][c{i}];[c{i}]crop={w}:{h}:{x}:{y},gblur=sigma=26:steps=4[b{i}];[m{i}][b{i}]overlay={x}:{y}:enable='between(t,{a},{b})'[o{i}]")
    last = f'o{i}'
cmd = ['ffmpeg', '-v', 'error', '-y']
if ss: cmd += ['-ss', ss]
if to: cmd += ['-to', to]
cmd += ['-i', src]
if f: cmd += ['-filter_complex', ';'.join(f), '-map', f'[{last}]']
cmd += ['-an', '-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', out]
subprocess.run(cmd, check=True); print('ok', out)
````

## `scripts/pipeline/audit.py`

````python
# usage: python scripts/pipeline/audit.py out/preview.mp4 [threshold=0.006] [maxGap=1.8]
# pip install opencv-python numpy. Render a fast preview first: node scripts/render.mjs OrangeDemo out/preview.mp4 --preview
# Rule: every gap it prints (no NEW visual content for >= 1.8 s; camera drift does not count) must get a new element.
# New-content audit: compensates global camera motion (similarity/affine) between frames 0.5s apart,
# then counts pixels that genuinely changed. Prints gaps with no new content.
import subprocess, sys, numpy as np, cv2
f = sys.argv[1]; thr = float(sys.argv[2]) if len(sys.argv) > 2 else 0.006; gapmin = float(sys.argv[3]) if len(sys.argv) > 3 else 1.8
FPS, W, H = 4, 480, 225  # top 83% of a 16:9 frame (subtitles excluded)
raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'fps={FPS},crop=iw:ih*0.833:0:0,scale={W}:{H},format=gray','-f','rawvideo','-'],capture_output=True,check=True).stdout
fr = np.frombuffer(raw,np.uint8).reshape(-1,H,W)
orb = cv2.ORB_create(800); k3 = np.ones((3,3),np.uint8)
score = np.zeros(len(fr))
for i in range(2, len(fr)):
    a, b = fr[i-2], fr[i]
    ka, da = orb.detectAndCompute(a, None); kb, db = orb.detectAndCompute(b, None)
    warped = a
    if da is not None and db is not None and len(ka) > 12 and len(kb) > 12:
        m = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(da, db)
        if len(m) > 12:
            pa = np.float32([ka[x.queryIdx].pt for x in m]); pb = np.float32([kb[x.trainIdx].pt for x in m])
            M, inl = cv2.estimateAffine2D(pa, pb, ransacReprojThreshold=2.0)
            if M is not None: warped = cv2.warpAffine(a, M, (W, H), borderMode=cv2.BORDER_REPLICATE)
    d = cv2.absdiff(cv2.GaussianBlur(warped,(3,3),0), cv2.GaussianBlur(b,(3,3),0))
    mask = cv2.erode((d > 28).astype(np.uint8), k3)
    score[i] = mask.mean()
ev = score > thr
times = np.where(ev)[0] / FPS
gaps = []; last = 0.0
for t in list(times) + [len(fr) / FPS]:
    if t - last >= gapmin: gaps.append((last, t))
    last = t
print(f'events {ev.sum()}  median score {np.median(score):.4f}')
for a, b in gaps: print(f'{a:6.1f}-{b:6.1f} ({b-a:.1f}s)')
print('gaps >=%.1fs:' % gapmin, len(gaps), ' total', round(sum(b - a for a, b in gaps), 1), 's')
````

## `scripts/pipeline/record-windows.ps1`

````powershell
# Record a crisp screen capture of one monitor on Windows (ffmpeg gdigrab).
# 1) Maximise the app, then press Ctrl+= two or three times so UI text is big (looks sharp after 3D tilt/zoom).
# 2) Close/hide anything private (mail, chats, desktop icons, browser profile name).
# 3) Run:  powershell -File scripts/pipeline/record-windows.ps1 -Seconds 30 -Out raw.mkv
# Record to .mkv (survives being killed); convert later with blur.py (it re-encodes to a clean 30 fps mp4).
param([int]$Seconds = 30, [string]$Out = "raw.mkv", [int]$X = 0, [int]$Y = 0, [int]$W = 1920, [int]$H = 1080)
ffmpeg -y -f gdigrab -framerate 30 -offset_x $X -offset_y $Y -video_size "${W}x${H}" -draw_mouse 1 -i desktop -t $Seconds -c:v libx264 -preset ultrafast -crf 12 -pix_fmt yuv420p $Out
````

## `scripts/pipeline/record-mac.sh`

````bash
#!/bin/sh
# macOS screen capture (ffmpeg avfoundation). List devices first: ffmpeg -f avfoundation -list_devices true -i ""
# usage: sh scripts/pipeline/record-mac.sh 30 raw.mkv 1    (seconds, output, screen index)
ffmpeg -y -f avfoundation -framerate 30 -capture_cursor 1 -i "${3:-1}:none" -t "${1:-30}" -c:v libx264 -preset ultrafast -crf 12 -pix_fmt yuv420p "${2:-raw.mkv}"
````

## `scripts/pipeline/mouse-glide.ps1`

````powershell
# Smooth, human-looking mouse moves + clicks for screen recordings (run in a 2nd terminal while recording).
# usage: powershell -File scripts/pipeline/mouse-glide.ps1
Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System; using System.Runtime.InteropServices;
public class M { [DllImport("user32.dll")] public static extern void mouse_event(int f,int x,int y,int d,int e); }
"@
function Move-Glide([int]$tx, [int]$ty, [int]$ms = 700) {
  $p = [System.Windows.Forms.Cursor]::Position; $n = [math]::Max(1, [int]($ms / 10))
  for ($i = 1; $i -le $n; $i++) { $k = $i / $n; $e = 1 - [math]::Pow(1 - $k, 3)   # ease-out cubic
    [System.Windows.Forms.Cursor]::Position = New-Object System.Drawing.Point([int]($p.X + ($tx - $p.X) * $e), [int]($p.Y + ($ty - $p.Y) * $e)); Start-Sleep -Milliseconds 10 }
}
function Click-Here { [M]::mouse_event(2,0,0,0,0); Start-Sleep -Milliseconds 60; [M]::mouse_event(4,0,0,0,0) }
# --- your choreography (screen pixels) ---
Start-Sleep 2
Move-Glide 960 540 900; Start-Sleep -Milliseconds 400
Move-Glide 1500 300 700; Click-Here; Start-Sleep 1
[System.Windows.Forms.SendKeys]::SendWait("Hello, please summarise this file{ENTER}")
````

## `scripts/pipeline/make-demo-assets.mjs`

````js
// Generates the neutral placeholder UI screenshots + short "screen recordings" in public/demo/ used by the demos.
// usage: npm i -D playwright-core && node scripts/pipeline/make-demo-assets.mjs   (needs Chrome + ffmpeg)
// Set CHROME=/path/to/chrome if Chrome is not in the default location.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';
const OUT = 'public/demo/';
fs.mkdirSync(OUT, { recursive: true });
const css = `*{box-sizing:border-box;margin:0;font-family:"Segoe UI","Microsoft YaHei",sans-serif}body{width:1920px;height:1080px;background:#f7f7f8;color:#1b1b1f;display:flex}
.side{width:300px;background:#efeff2;border-right:1px solid #e2e2e6;padding:24px}.side h3{font-size:22px;margin-bottom:24px}.item{padding:14px 16px;border-radius:12px;margin-bottom:10px;font-size:18px;background:#fff;border:1px solid #e6e6ea}.item small{display:block;color:#888;font-size:14px;margin-top:4px}
.main{flex:1;padding:40px 80px;display:flex;flex-direction:column}.bar{display:flex;justify-content:space-between;color:#666;font-size:18px;margin-bottom:30px}
.msg{max-width:900px;padding:18px 24px;border-radius:18px;font-size:22px;line-height:1.6;margin-bottom:18px}.me{align-self:flex-end;background:#e9e9ee}.ai{background:#fff;border:1px solid #e6e6ea}
.composer{margin-top:auto;border:1px solid #ddd;border-radius:20px;background:#fff;padding:22px 26px;font-size:20px;color:#999;display:flex;justify-content:space-between}
.btn{background:#1463F3;color:#fff;border-radius:999px;padding:6px 18px}.tag{display:inline-block;padding:4px 12px;border-radius:8px;background:#e8f2ff;color:#1463F3;font-size:16px;margin-right:8px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:24px}.panel{background:#fff;border:1px solid #e6e6ea;border-radius:16px;padding:24px;font-size:20px}
.row{display:flex;justify-content:space-between;align-items:center;padding:16px 0;border-bottom:1px solid #eee;font-size:20px}.sw{width:60px;height:32px;border-radius:20px;background:#3ddc84;position:relative}.sw:after{content:"";position:absolute;right:4px;top:4px;width:24px;height:24px;border-radius:50%;background:#fff}
.diff{font-family:Consolas,monospace;font-size:19px;line-height:1.7}.del{background:#ffe5e5;color:#a33}.add{background:#e4f8ea;color:#1f7a3d}
.typing span{opacity:0;animation:show .01s forwards}@keyframes show{to{opacity:1}}`;
const side = `<div class="side"><h3>My Agent App</h3><div class="item">写口播稿<small>运行中</small></div><div class="item">批量处理脚本<small>运行中</small></div><div class="item">修复 bug<small>已完成</small></div></div>`;
const pages = {
  app_chat: `${side}<div class="main"><div class="bar"><span>项目 / 新会话</span><span class="tag">Model A · High</span></div>
    <div class="msg me">帮我把这份草稿改写成一条 45 秒的短视频口播稿：开头 3 秒给钩子，正文 3 个小标题。</div>
    <div class="msg ai">已改写完成：<br/>· 开头钩子（0–3 秒）：用强反差抓住注意力<br/>· 正文（4–39 秒）：拆成 3 个小标题，每段一句画面建议<br/>· 结尾（40–45 秒）：自然引导关注</div>
    <div class="msg ai"><span class="tag">1 个文件已修改</span><span class="tag">+22 −7</span></div>
    <div class="composer"><span>想问什么都可以……</span><span class="btn">发送</span></div></div>`,
  app_settings: `${side}<div class="main"><div class="bar"><span>设置</span><span>账号 · Pro</span></div><div class="grid">
    <div class="panel"><b>通用</b><div class="row">界面语言<span>中文</span></div><div class="row">自动保存<div class="sw"></div></div><div class="row">桌面通知<div class="sw"></div></div></div>
    <div class="panel"><b>模型与用量</b><div class="row">Model A<span>剩余 62%</span></div><div class="row">Model B<span>剩余 100%</span></div><div class="row">本周 Token<span>1.2M</span></div></div>
    <div class="panel"><b>权限</b><div class="row">执行命令前询问<div class="sw"></div></div><div class="row">自动接受修改<div class="sw"></div></div></div>
    <div class="panel"><b>多端同步</b><div class="row">手机推送<div class="sw"></div></div><div class="row">网页端<div class="sw"></div></div></div></div></div>`,
  app_diff: `${side}<div class="main"><div class="bar"><span>改动对比 · script.md</span><span class="tag">+22 −7</span></div><div class="grid diff">
    <div class="panel"><div class="del">1 # 口播稿草稿</div><div>2</div><div class="del">3 开头：大家好今天给大家介绍一个工具</div><div>4</div><div class="del">5 正文：</div><div class="del">6 1. 它能自动加字幕</div><div class="del">7 2. 它可以帮你找素材</div><div class="del">8 3. 还能一键导出</div></div>
    <div class="panel"><div class="add">1 # 45 秒短视频口播稿</div><div>2</div><div class="add">3 &gt; 时长约 45 秒 | 约 185 字</div><div>4</div><div class="add">5 ## 开头钩子（0–3 秒）</div><div class="add">6 熬夜剪片？我用 AI 五分钟出片！</div><div class="add">7 ## 正文（4–39 秒）</div><div class="add">8 ### 1. 自动加字幕</div></div></div></div>`,
  web_landing: `<div style="width:1920px;height:1080px;background:#0a0a0c;color:#fff;padding:120px 180px;font-family:Segoe UI">
    <div style="color:#aaa;font-size:24px">Your Product · ★ 12.3k on GitHub</div>
    <div style="font-size:110px;font-weight:800;line-height:1.05;margin-top:40px">The open control<br/>panel for your AI agents.</div>
    <div style="font-size:32px;color:#bbb;margin-top:40px">Bring your own subscription · Run several agents at once · Free & open source</div>
    <div style="display:flex;gap:20px;margin-top:60px"><span style="background:#2f6bff;padding:18px 34px;border-radius:12px;font-size:26px">Download</span><span style="border:1px solid #444;padding:18px 34px;border-radius:12px;font-size:26px">View on GitHub</span></div></div>`,
};
const browser = await chromium.launch({ executablePath: process.env.CHROME || ({ win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe', darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }[process.platform] ?? '/usr/bin/google-chrome'), headless: true });
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
for (const [name, body] of Object.entries(pages)) {
  const p = await ctx.newPage();
  await p.setContent(`<html><head><style>${css}</style></head><body>${body}</body></html>`);
  await p.screenshot({ path: OUT + name + '.png' });
  await p.close();
  console.log('png', name);
}
// three "screen recordings": an agent streaming its answer line by line
const tasks = [['写口播稿', ['开头：用反差钩子抓住注意力', '第 1 段：字幕每行不超过 16 字', '第 2 段：双语字幕排版', '第 3 段：导出设置 1080p 30fps', '结尾：引导关注', '✓ 已写入 script_v2.md']],
  ['批量处理脚本', ['读取 assets/ 目录……', '统计每份资料字数', '生成 Markdown 汇总表', '运行 python tools/report.py', '| 文件 | 字数 | 要点 |', '✓ 已生成 summary.md']],
  ['修复 bug', ['定位问题：排序按字符串而不是时间', '修复：按毫秒时间排序', '修复：写文件指定 UTF-8', '修复：编号从 1 开始', '运行测试……', '✓ 3/3 测试通过']]];
for (let k = 0; k < 3; k++) {
  const [task, lines] = tasks[k];
  const vctx = await browser.newContext({ viewport: { width: 1280, height: 1152 }, recordVideo: { dir: OUT + 'tmp', size: { width: 1280, height: 1152 } } });
  const p = await vctx.newPage();
  const items = lines.map((l, i) => `<div class="msg ai" style="opacity:0;animation:show .3s ${1 + i * 1.6}s forwards">${l}</div>`).join('');
  await p.setContent(`<html><head><style>${css} body{width:1280px;height:1152px} @keyframes show{to{opacity:1}}</style></head><body><div class="main"><div class="bar"><span>${task}</span><span class="tag">运行中</span></div><div class="msg me">${task}：开始吧</div>${items}<div class="composer"><span>……</span><span class="btn">停止</span></div></div></body></html>`);
  await p.waitForTimeout(12500);
  const vp = await p.video().path();
  await vctx.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', vp, '-an', '-vf', 'fps=30', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT + `screen_${'abc'[k]}.mp4`]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', '9', '-i', OUT + `screen_${'abc'[k]}.mp4`, '-frames:v', '1', '-q:v', '3', OUT + `screen_${'abc'[k]}.jpg`]);
  console.log('mp4', k);
}
await browser.close();
fs.rmSync(OUT + 'tmp', { recursive: true, force: true });
// a pan over the chat screenshot as a stand-in "real recording"
execFileSync('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-t', '12', '-i', OUT + 'app_chat.png', '-vf', "zoompan=z='1+0.0008*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=360:s=1920x1080:fps=30", '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', OUT + 'app_chat.mp4']);
console.log('done');
````

## `scripts/pipeline/rec.mjs`

````js
// Headless screen recorder for any web app (never touches your real desktop / mouse — safe while you work).
// Chrome DevTools screencast → JPEG frames with real timestamps → constant 30 fps MP4 at 2400×1350 (viewport 1600×900 @1.5).
// Also logs click / hover points (in output pixels) to <name>.json so you can place boxes exactly.
//
// usage in a takes script (see takes-example.mjs):
//   import { open, record } from './rec.mjs';
//   const { browser, page } = await open('http://127.0.0.1:3000/');
//   await record(page, 'mytake', async (r) => { await r.click(page.getByText('导出'), 'export'); await r.wait(2); });
//
// env: REC_OUT (default public/rec), REC_TMP (frame dir, default .rec-frames), CHROME (path to chrome.exe / Google Chrome)
// needs: npm i -D playwright-core   ·   ffmpeg on PATH
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';

export const VW = 1600, VH = 900, DSF = 1.5;
const OUT = process.env.REC_OUT || 'public/rec';
const TMP = process.env.REC_TMP || '.rec-frames';
const CHROME = process.env.CHROME || (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  : process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/usr/bin/google-chrome');

export async function open(url) {
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DSF });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  return { browser, ctx, page };
}

export async function record(page, name, fn) {
  const dir = path.join(TMP, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  const events = [];
  let t0 = null;
  cdp.on('Page.screencastFrame', async (f) => {
    const t = f.metadata.timestamp;
    if (t0 === null) t0 = t;
    const file = path.resolve(dir, `f${String(frames.length).padStart(5, '0')}.jpg`).replace(/\\/g, '/');
    fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
    frames.push([t - t0, file]);
    try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {}
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: VW * DSF, maxHeight: VH * DSF, everyNthFrame: 1 });
  const start = Date.now() / 1000;
  const now = () => Date.now() / 1000 - start;
  const log = (type, extra = {}) => { events.push({ t: +now().toFixed(3), type, ...extra }); console.log(name, now().toFixed(2), type, JSON.stringify(extra).slice(0, 80)); };
  // the screencast only sends frames on repaint → nudge a CSS var so static moments still produce frames
  const keep = setInterval(() => page.evaluate(() => document.documentElement.style.setProperty('--rk', String(Math.random()))).catch(() => {}), 200);
  const center = async (loc) => { const b = await loc.boundingBox(); return b ? { x: Math.round((b.x + b.width / 2) * DSF), y: Math.round((b.y + b.height / 2) * DSF) } : null; };
  const api = {
    now, log, page,
    wait: (s) => page.waitForTimeout(s * 1000),
    /** wait until recording time t (seconds since record start) — use it to sync actions to the voice */
    until: async (t) => { const d = t - now(); if (d > 0) await page.waitForTimeout(d * 1000); },
    async click(loc, label = '') { const c = await center(loc); if (c) log('click', { ...c, label }); await loc.click(); },
    async hover(loc, label = '', steps = 6) { const b = await loc.boundingBox(); if (!b) return; await page.mouse.move(b.x + b.width * 0.45, b.y + b.height / 2, { steps }); log('hover', { x: Math.round((b.x + b.width / 2) * DSF), y: Math.round((b.y + b.height / 2) * DSF), label }); },
    async type(loc, text, cps = 9) { await loc.click(); for (const ch of text) { await page.keyboard.type(ch); await page.waitForTimeout(1000 / cps); } log('typed', { text }); },
    /** smooth-scroll the first scrollable element inside `selector` to the bottom over `ms` */
    async scrollToEnd(selector, ms = 3900) {
      const info = await page.evaluate(([sel, dur]) => {
        const root = document.querySelector(sel); if (!root) return 'nosel';
        const el = [root, ...root.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY));
        if (!el) return 'noscroll';
        const max = el.scrollHeight - el.clientHeight, t0 = performance.now();
        const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
        const step = () => { const p = Math.min(1, (performance.now() - t0) / dur); el.scrollTop = max * ease(p); if (p < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
        return { max };
      }, [selector, ms]);
      log('scroll', { info });
    },
  };
  try { await fn(api); } finally {
    clearInterval(keep);
    await page.waitForTimeout(300);
    await cdp.send('Page.stopScreencast').catch(() => {});
  }
  const end = now();
  const lines = [];
  for (let i = 0; i < frames.length; i++) {
    const d = i + 1 < frames.length ? frames[i + 1][0] - frames[i][0] : 0.5;
    lines.push(`file '${frames[i][1]}'`, `duration ${Math.max(0.001, d).toFixed(4)}`);
  }
  lines.push(`file '${frames[frames.length - 1][1]}'`);
  fs.writeFileSync(path.join(dir, 'list.txt'), lines.join('\n'));
  fs.mkdirSync(OUT, { recursive: true });
  const out = path.join(OUT, `${name}.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-vf', 'fps=30,scale=2400:1350:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-g', '15', '-movflags', '+faststart', out]);
  fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify({ frames: frames.length, dur: +end.toFixed(2), events }, null, 1));
  console.log('saved', out, frames.length, 'frames', end.toFixed(1), 's');
  return events;
}
````

## `scripts/pipeline/takes-example.mjs`

````js
// Example "takes" script: record UI actions TIMED TO THE VOICE, so the footage needs no re-timing in the edit.
// Pattern: decide the scene's audio start S (from the subtitles) and a LEAD (seconds recorded before S).
//          recording time = audio time − S + LEAD   →   in the config: { type: 'shot', at: S, video: 'rec/<take>.mp4', from: LEAD }
// Word times come from: node scripts/pipeline/words.mjs asr.json <S> <S+5>
// usage: node scripts/pipeline/takes-example.mjs [takeName ...]       (env APP_URL, default http://127.0.0.1:3000/)
// SAFETY: record a SCRATCH copy of your app/project — never your live workspace (your real projects would change).
import { open, record } from './rec.mjs';

const URL = process.env.APP_URL || 'http://127.0.0.1:3000/';
const want = process.argv.slice(2);
const LEAD = 1.0;

const TAKES = {
  // A dropdown whose highlight follows the voice: "不管你用的是 DeepSeek、Kimi，还是别的任意大模型"
  async providers(r, page) {
    const S = 42.34;                                    // scene start on the voice timeline
    const A = (audio) => audio - S + LEAD;              // audio time → recording time
    await r.click(page.locator('.picker-btn').first(), 'open');   // ← your app's dropdown button
    const plan = [[43.2, 'deepseek'], [43.9, 'kimi'], [44.5, 'glm'], [44.72, 'qwen'], [44.94, 'doubao'], [45.14, 'gemini'], [45.32, 'openai'], [45.5, 'claude'], [45.7, 'custom']];
    for (const [audio, id] of plan) {
      await r.until(A(audio) - 0.12);                   // arrive just before the word
      await r.hover(page.locator(`.picker-opt[data-id="${id}"]`).first(), id, 5);
    }
    await r.until(A(46.6));
  },
  // A gallery that slowly scrolls to the end ("模板很多")
  async gallery(r, page) {
    const S = 55.24, A = (audio) => audio - S + LEAD;
    await r.click(page.getByText('更换 ▾', { exact: false }).first(), 'open gallery');
    await r.until(A(55.55));
    await r.scrollToEnd('.tpl-gallery', 3900);         // ← the modal's selector
    await r.until(A(61.0));
  },
};

for (const name of Object.keys(TAKES)) {
  if (want.length && !want.includes(name)) continue;
  const { browser, page } = await open(URL);
  try { await record(page, name, (r) => TAKES[name](r, page)); } catch (e) { console.log('FAIL', name, e.message.slice(0, 160)); }
  await browser.close();
}
````

## `scripts/pipeline/words.mjs`

````js
// Print WORD timestamps from asr.json (transcribe.py output) so every visual can be keyed to the exact word.
// usage: node scripts/pipeline/words.mjs asr.json [from] [to]          e.g.  node scripts/pipeline/words.mjs asr.json 42 46
//        node scripts/pipeline/words.mjs asr.json --find DeepSeek      → onset of every word/phrase match
// Output: "43.28 De  43.42 ep  43.52 S ..." — use the first piece of a word as its `at`.
// Tip: whisper splits latin words ("De","ep","S","ig") and may output traditional characters — that's fine for timing.
import fs from 'node:fs';
const [file = 'asr.json', a = '0', b = '1e9'] = process.argv.slice(2);
const segs = JSON.parse(fs.readFileSync(file, 'utf8'));
const words = segs.flatMap((s) => (s.words ?? []).map(([st, en, w]) => ({ st, en, w: String(w).trim() })));
if (a === '--find') {
  // match across split pieces ("De"+"ep"+"S"+"eek"): join all words into one string and map char → word index
  const norm = (x) => x.toLowerCase().replace(/[\s,，。、！？…·]/g, '');
  let all = ''; const owner = [];
  words.forEach((x, i) => { const n = norm(x.w); all += n; for (let k = 0; k < n.length; k++) owner.push(i); });
  const q = norm(b);
  for (let p = all.indexOf(q); p >= 0; p = all.indexOf(q, p + 1)) {
    const i0 = owner[p], i1 = owner[p + q.length - 1];
    console.log(words[i0].st.toFixed(2), '→', words[i1].en.toFixed(2), words.slice(i0, i1 + 1).map((x) => x.w).join(''));
  }
} else {
  const lo = +a, hi = +b;
  console.log(words.filter((x) => x.st >= lo && x.st <= hi).map((x) => `${x.st.toFixed(2)} ${x.w}`).join('   '));
}
````

## `examples/d1127/D1127.tsx`

````tsx
// 11.27 — "我和大模型一起剪" · sky template (背景2) · real ThankCut engine recordings
import React from 'react';
import subsRaw from './data/subs.json';
import { SEl, SkyConfig, SkyVideo, S } from './sky/SkyVideo';
import { SplitHook, TypoHook } from './fx3';
import { SubT } from './kit/sky';
import { AskBar, Bubbles, FlowToJY, MessPlayer, PastGrid, Pipeline, Seat } from './d1127fx';
import { BigWord, HomogenWall, Job, Leak, JobsCarousel, JobsRail, MB, ProviderSync, WorkbenchApp, WorkbenchCursors, workbenchCues, WBProps } from './fx2';

const subs = subsRaw as SubT[];
const at = (k: string, o = 0) => S(subs, k, o);
const W = 2400, H = 1350; // recording size (source px)
const rec = (n: string) => `rec/${n}.mp4`;
const END = 128.4;

// 一连串的剪辑活 — one real UI card per word (times = word onsets from the ASR)
const JOBS: Job[] = [
  { s: '剪口播', icon: 'film', at: 51.06, img: 'rec/s_main.png', crop: { x: 0, y: 830, w: 830, h: 519 }, box: { x: 4, y: 1312, w: 822, h: 36 } },
  { s: '找素材', icon: 'search', at: 51.88, img: 'rec/s_media.png', crop: { x: 0, y: 40, w: 1280, h: 800 }, box: { x: 14, y: 415, w: 610, h: 390 } },
  { s: '加字幕', icon: 'pen', at: 52.52, img: 'rec/s_sub.png', crop: { x: 960, y: 40, w: 1440, h: 900 }, box: { x: 1050, y: 640, w: 480, h: 56 } },
  { s: '配 B-roll', icon: 'video', at: 53.0, img: 'rec/s_clip.png', crop: { x: 600, y: 450, w: 1440, h: 900 }, box: { x: 1020, y: 1200, w: 890, h: 56 } },
  { s: '调色', icon: 'image', at: 53.7, video: 'past/p2.mp4', grade: true },
  { s: '做动画', icon: 'star', at: 54.18, img: 'rec/s_fx.png', crop: { x: 0, y: 40, w: 1900, h: 1188 }, box: { x: 12, y: 300, w: 610, h: 560 } },
  { s: '配音效', icon: 'chat', at: 54.62, img: 'rec/s_sfx.png', crop: { x: 0, y: 40, w: 1900, h: 1188 }, box: { x: 12, y: 440, w: 610, h: 380 } },
];

// 实景工作台: app camera keys (app point x,y shown at screen 960,470 with scale s)
const WB = (t: number): WBProps => ({
  t, at: 65.36, grow: 66.0, play: 68.4, stop: 72.88, userAt: 71.7, logBox: 70.1,
  cam: [
    { at: 65.36, s: 0.62, x: 960, y: 540 }, { at: 66.0, s: 0.62, x: 960, y: 540 }, { at: 66.9, s: 0.92, x: 960, y: 800 }, { at: 68.2, s: 0.95, x: 990, y: 800 },
    { at: 68.9, s: 0.72, x: 950, y: 580 }, { at: 69.8, s: 0.72, x: 950, y: 580 }, { at: 70.5, s: 1.3, x: 330, y: 400 }, { at: 71.4, s: 1.3, x: 330, y: 400 }, { at: 72.2, s: 1.12, x: 430, y: 430 },
  ],
});

// alternative openings (0 – 2.14 s): A = original, B = 对比钩子, C = 大字打码
export const HOOKS: Record<string, SEl[]> = {
  A: [
    { type: 'node', at: 0, render: (t) => <MessPlayer t={t} at={-0.3} x={180} y={140} w={1000} />, cues: [[0.9, 'hit', 0.1]] },
    { type: 'stamp', at: 0.55, x: 1260, y: 300, s: '一坨……', red: true, size: 72, rot: -8 },
    { type: 'ban', at: 1.1, x: 1500, y: 480, size: 200 },
  ],
  B: [{ type: 'node', at: -1, render: (t) => <SplitHook t={t} />, cues: [[0.05, 'whoosh', 0.1], [0.35, 'pop', 0.07], [1.5, 'glitch-2', 0.1], [1.52, 'hit', 0.12], [1.8, 'success', 0.08]] }],
  B1: [{ type: 'node', at: -1, render: (t) => <SplitHook t={t} kind="tech" />, cues: [[0.05, 'whoosh', 0.1], [0.35, 'pop', 0.07], [1.5, 'glitch-2', 0.1], [1.52, 'hit', 0.12], [1.8, 'success', 0.08]] }],
  B2: [{ type: 'node', at: -1, render: (t) => <SplitHook t={t} kind="ppt" />, cues: [[0.05, 'whoosh', 0.1], [0.35, 'pop', 0.07], [1.5, 'glitch-2', 0.1], [1.52, 'hit', 0.12], [1.8, 'success', 0.08]] }],
  C: [{ type: 'node', at: -1, render: (t) => <TypoHook t={t} />, cues: [[0.02, 'impact', 0.12], [0.9, 'whip', 0.08], [1.5, 'hit', 0.12], [1.6, 'glitch-2', 0.08]] }],
};

export const makeCfg = (hook: string = 'A'): SkyConfig => ({
  duration: END,
  subs,
  voice: 'voice.wav',
  bg: 'bg2.jpg',
  sfxGain: 1,
  overlay: (t) => <><Leak t={t} at={14.4} seed={2} /><Leak t={t} at={65.0} seed={7} /></>,
  scenes: [
    // ================= HOOK =================
    { from: 0, to: 6.3, els: [
      { type: 'phase', at: -1, out: 2.14, els: HOOKS[hook] },
      { type: 'phase', at: 2.14, els: [
        { type: 'node', at: 2.14, render: (t) => <PastGrid t={t} at={2.14} dim={at('迷茫', 0.2)} />, cues: [[2.14, 'whoosh-2', 0.1], [at('迷茫', 0.25), 'glitch-2', 0.07]] },
        { type: 'stamp', at: 2.9, x: 700, y: 64, s: '每天用 Opus 5.5 剪', icon: 'video', glass: true, size: 32, rot: 0 },
        { type: 'stamp', at: at('迷茫', 0.5), x: 760, y: 700, s: '越剪越迷茫', size: 56, rot: -4 },
      ] },
    ] },
    { from: 6.3, to: 10.14, els: [
      { type: 'node', at: 6.3, render: (t) => <AskBar t={t} at={6.35} text="帮我一键剪一条百万爆款视频" x={260} y={200} w={1400} cps={11} sendAt={8.6} />, cues: [[6.8, 'typing', 0.07], [8.6, 'mouse-click', 0.18]] },
      { type: 'logos', at: 7.0, x: 330, y: 400, logos: ['claude', 'gemini', 'gpt'], size: 92 },
      { type: 'bignum', at: 8.3, x: 1060, y: 380, label: '一键剪出的播放量', from: 0, to: 100, dur: 1.2, suffix: ' 万', size: 96, w: 600 },
      { type: 'stamp', at: 9.3, x: 380, y: 620, s: '百万爆款？', icon: 'flame', size: 54, rot: -5 },
    ] },
    { from: 10.14, to: 14.72, fade: 0.3, els: [
      { type: 'node', at: 10.14, render: (t) => <MessPlayer t={t} at={10.2} x={160} y={150} w={1000} />, cues: [[11.1, 'hit', 0.1]] },
      { type: 'stamp', at: 11.15, x: 1240, y: 230, s: '剪出来一坨', red: true, size: 56, rot: -6 },
      { type: 'ban', at: 11.6, x: 1520, y: 360, size: 170 },
      { type: 'logos', at: 13.1, x: 1250, y: 560, logos: ['claude', 'gemini', 'gpt'], size: 96 },
      { type: 'stamp', at: 13.6, x: 1290, y: 700, s: '顶级模型也一样', icon: 'crown', glass: true, size: 32, rot: 0 },
    ] },
    { from: 14.72, to: 18.04, els: [
      { type: 'node', at: 14.72, render: () => <MB samples={6} render={(tt) => <HomogenWall t={tt} at={14.78} same={16.24} word={17.22} />} />,
        cues: [[14.8, 'whoosh', 0.1], [15.28, 'swish', 0.08], [15.54, 'swish', 0.07], [15.74, 'whoosh-2', 0.09], [16.24, 'camera-flash', 0.07], [17.22, 'impact', 0.16], [17.25, 'glitch-2', 0.07]] },
      { type: 'node', at: 17.1, render: (t) => <BigWord t={t} at={17.22} s="同质化" sub="千篇一律" /> },
      { type: 'note', at: 15.0, x: 1730, y: 860, s: '* 示意' },
    ] },
    // ================= 1 · WHY: collaborate =================
    { from: 18.04, to: 24.6, els: [
      { type: 'title', at: 18.04, n: '1', s: '想要【自己特色】' },
      { type: 'phase', at: 18.04, out: 21.04, els: [
        { type: 'shot', at: 18.3, x: 260, y: 170, width: 1100, video: 'past/p6.mp4', from: 0, srcW: 1280, srcH: 720, ry: 8 },
        { type: 'stamp', at: 19.8, x: 1360, y: 330, s: '有你的风格', icon: 'star', size: 46, rot: -6 },
        { type: 'stamp', at: 20.4, x: 1380, y: 470, s: '一眼认出是你', glass: true, size: 32, rot: 3 },
      ] },
      { type: 'phase', at: 21.04, els: [
        { type: 'node', at: 21.04, render: (t) => <Bubbles t={t} x={140} y={170} w={1100} items={[{ at: 21.2, s: '建议：开头 3 秒加个钩子', side: 'ai' }, { at: 21.9, s: '可以考虑多配点 B-roll', side: 'ai' }, { at: 22.6, s: '字幕建议再大一点', side: 'ai' }, { at: 23.2, s: '节奏可以更紧凑……', side: 'ai' }]} />,
          cues: [[21.2, 'notify', 0.09], [21.9, 'notify', 0.08], [22.6, 'notify', 0.08], [23.2, 'notify', 0.08]] },
        { type: 'stamp', at: 23.7, x: 1290, y: 300, s: '只出主意，不动手', red: true, size: 46, rot: -5 },
        { type: 'note', at: 21.3, x: 150, y: 790, s: '* 示意' },
      ] },
    ] },
    { from: 24.6, to: 26.24, els: [
      { type: 'shot', at: 24.6, x: 120, y: 170, width: 1100, img: 'rec/gallery.png', srcW: W, srcH: H, crop: { x: 384, y: 60, w: 1608, h: 905 }, ry: 6 },
      { type: 'stamp', at: 24.9, x: 1290, y: 260, s: '一键生成的模板', red: true, size: 44, rot: -5 },
      { type: 'ban', at: 25.3, x: 1420, y: 400, size: 220 },
    ] },
    { from: 26.24, to: 33.7, els: [
      { type: 'headline', at: 26.3, y: 70, s: '我和大模型，一起坐在【剪辑台】前', size: 60 },
      { type: 'shot', at: 26.5, x: 560, y: 210, width: 800, video: rec('play'), from: 1, srcW: W, srcH: H, ry: 0, rx: 6 },
      { type: 'node', at: 26.6, render: (t) => <Seat t={t} at={26.6} x={110} y={240} who="me" title="我" chips={[['创意', 30.4], ['方向', 30.8], ['审美', 31.2]]} />, cues: [[26.6, 'card-place', 0.08], [30.4, 'pop', 0.09], [30.8, 'pop', 0.08], [31.2, 'pop', 0.08]] },
      { type: 'node', at: 27.0, render: (t) => <Seat t={t} at={27.0} x={1420} y={240} who="ai" title="大模型" chips={[['剪口播', 31.9], ['字幕', 32.2], ['动画', 32.5], ['音效', 32.8], ['找素材', 33.1]]} />, cues: [[27.0, 'card-place', 0.08], [31.9, 'pop', 0.09], [32.5, 'pop', 0.08], [33.1, 'pop', 0.08]] },
      { type: 'stamp', at: 28.5, x: 700, y: 730, s: '一起坐在剪辑台前', icon: 'monitor', glass: true, size: 34, rot: 0 },
      { type: 'stamp', at: 30.4, x: 90, y: 690, s: '我：创意 + 方向', size: 40, rot: -4 },
      { type: 'stamp', at: 32.0, x: 1380, y: 690, s: '它：动手剪出来', size: 40, rot: 4 },
    ] },
    // ================= 2 · THE WORKBENCH =================
    { from: 33.7, to: 40.56, els: [
      { type: 'title', at: 33.7, n: '2', s: '于是有了这个【剪辑工作台】' },
      { type: 'phase', at: 33.7, out: 36.32, els: [
        { type: 'flash', at: 33.7 },
        { type: 'shot', at: 33.75, x: 300, y: 160, width: 1240, video: rec('play'), from: 4, srcW: W, srcH: H, ry: -6, focus: [{ at: 34.4, x: 1200, y: 600, s: 1.08 }] },
      ] },
      { type: 'phase', at: 36.32, els: [
        { type: 'node', at: 36.32, render: (t) => <Pipeline t={t} at={36.5} handAt={38.4} steps={['识别字幕', '剪口播', '找素材', '做动画', '配音效', '导出']} />,
          cues: [[36.5, 'swoosh', 0.08], [37.0, 'pop', 0.07], [37.5, 'pop', 0.07], [38.4, 'sparkle', 0.08], [39.0, 'pop', 0.07]] },
        { type: 'stamp', at: 36.5, x: 690, y: 640, s: '不是一成不变的模板', glass: true, size: 34, rot: 0 },
        { type: 'stamp', at: 39.3, x: 720, y: 720, s: '每个环节都能参与', size: 44, rot: -3 },
      ] },
    ] },
    { from: 40.56, to: 45.98, els: [
      { type: 'phase', at: 40.56, out: 42.34, els: [
        { type: 'bignum', at: 40.6, x: 420, y: 250, label: '要花的钱', from: 99, to: 0, prefix: '¥', dur: 0.9, size: 150, w: 520 },
        { type: 'stamp', at: 41.0, x: 1060, y: 280, s: '免费开源', icon: 'star', size: 72, rot: -6 },
        { type: 'stamp', at: 41.6, x: 1080, y: 460, s: '上手就能用', icon: 'check', glass: true, size: 40, rot: 0 },
      ] },
      { type: 'phase', at: 42.34, els: [
        { type: 'shot', at: 42.34, x: 90, y: 150, width: 1150, video: rec('providers'), from: 1.0, srcW: W, srcH: H, crop: { x: 0, y: 0, w: 1600, h: 900 }, ry: 6,
          focus: [{ at: 42.3, x: 457, y: 420, s: 1.75 }],
          boxes: [{ at: 43.15, until: 43.85, x: 22, y: 198, w: 450, h: 48, label: 'DeepSeek' }, { at: 43.85, until: 44.45, x: 22, y: 246, w: 450, h: 48, label: 'Kimi' }, { at: 44.5, x: 22, y: 294, w: 450, h: 336 }] },
        { type: 'node', at: 42.4, render: (t) => <ProviderSync t={t} at={42.5} x={1340} y={140} items={[['DeepSeek', 43.2], ['Kimi（月之暗面）', 43.9], ['智谱 GLM', 44.5], ['通义千问', 44.72], ['豆包（火山方舟）', 44.94], ['Gemini', 45.14], ['OpenAI', 45.32], ['Claude', 45.5], ['任意兼容模型', 45.7]]} />,
          cues: [[42.6, 'swish', 0.07], [43.2, 'tick', 0.08], [43.9, 'tick', 0.08], [44.5, 'tick', 0.06], [44.94, 'tick', 0.06], [45.32, 'tick', 0.06], [45.7, 'pop', 0.08]] },
      ] },
    ] },
    { from: 45.98, to: 48.88, els: [
      { type: 'shot', at: 45.98, x: 120, y: 150, width: 760, video: rec('plugin'), from: 2.2, rate: 0.6, srcW: W, srcH: H, crop: { x: 560, y: 40, w: 1300, h: 1260 }, ry: 7,
        boxes: [{ at: 46.6, x: 660, y: 336, w: 1090, h: 50, label: 'Claude Code 已装好' }] },
      { type: 'stamp', at: 46.3, x: 1000, y: 230, s: '变成你的专属剪辑师', icon: 'crown', size: 50, rot: -4 },
      { type: 'chips', at: 0, x: 1000, y: 400, size: 30, items: [['Claude Code', 46.9, 'terminal'], ['Codex', 47.2, 'code'], ['Antigravity', 47.5, 'star'], ['Cursor', 47.8, 'code'], ['Gemini CLI', 48.1, 'terminal'], ['WorkBuddy', 48.4, 'brief']] },
      { type: 'note', at: 46.5, x: 1000, y: 560, s: '一键装进 13 个 AI 平台' },
    ] },
    // ================= jobs it can take =================
    { from: 48.88, to: 55.24, els: [
      { type: 'title', at: 48.88, s: '常见剪辑活，【都能接】' },
      { type: 'phase', at: 48.88, out: 50.9, els: [
        { type: 'shot', at: 48.9, x: 90, y: 160, width: 1180, video: rec('library'), from: 0, rate: 1.1, srcW: W, srcH: H, ry: 7, focus: [{ at: 49.6, x: 780, y: 600, s: 1.55 }] },
        { type: 'stamp', at: 49.4, x: 1330, y: 330, s: '动效库 · 音效库 · 模板', glass: true, size: 30, rot: 0 },
        { type: 'stamp', at: 50.3, x: 1340, y: 470, s: '活儿都能接', icon: 'check', size: 50, rot: -4 },
      ] },
      { type: 'node', at: 50.6, render: () => <MB samples={6} render={(tt) => <JobsCarousel t={tt} jobs={JOBS} end={55.24} />} />, cues: JOBS.map((j) => [j.at, 'whip', 0.07] as [number, string, number]) },
      { type: 'node', at: 50.7, render: (t) => <JobsRail t={t} jobs={JOBS} end={55.24} /> },
    ] },
    { from: 55.24, to: 60.7, els: [
      { type: 'shot', at: 55.24, x: 90, y: 150, width: 1150, video: rec('gallery'), from: 1.0, srcW: W, srcH: H, crop: { x: 380, y: 60, w: 1640, h: 1025 }, ry: 6 },
      { type: 'chips', at: 0, x: 1320, y: 170, dir: 'column', size: 34, items: [['vibe 知识大赏', 56.84, 'star'], ['口播新闻', 58.1, 'globe'], ['音乐', 59.1, 'film'], ['MV', 59.42, 'video']] },
      { type: 'bignum', at: 58.4, x: 1330, y: 500, label: '风格模板', from: 0, to: 71, dur: 1.1, suffix: ' 套', size: 96, w: 440 },
      { type: 'stamp', at: 59.7, x: 1340, y: 745, s: '都能搞定', icon: 'check', size: 52, rot: -5 },
    ] },
    // ================= 3 · HOW: direction → grows on the timeline =================
    { from: 60.7, to: 65.36, fade: 0.3, els: [
      { type: 'title', at: 60.7, n: '3', s: '用起来也很【简单】' },
      { type: 'shot', at: 60.8, x: 90, y: 160, width: 1180, video: rec('direct'), from: 4.0, rate: 1.25, srcW: W, srcH: H, crop: { x: 0, y: 0, w: 1600, h: 900 }, ry: 7,
        focus: [{ at: 61.4, x: 425, y: 660, s: 1.9 }, { at: 64.3, x: 800, y: 470, s: 1.0 }],
        boxes: [{ at: 61.6, x: 132, y: 632, w: 264, h: 42, label: '选个风格' }, { at: 62.6, x: 17, y: 686, w: 506, h: 142, label: '告诉它你的方向', below: true }] },
      { type: 'ticker', at: 0, x: 1320, y: 330, w: 560, size: 46, items: [['先说方向', 61.9, 'chat'], ['你想做什么视频', at('你想做什么'), 'video']] },
      { type: 'stamp', at: 62.4, x: 1350, y: 560, s: '一句话就行', glass: true, size: 32, rot: 0 },
      { type: 'stamp', at: 63.5, x: 1340, y: 680, s: '说人话就行', icon: 'chat', size: 40, rot: -4 },
    ] },
    { from: 65.36, to: 73.52, els: [
      { type: 'node', at: 65.36, render: (t) => <WorkbenchApp {...WB(t)} /> },
      { type: 'node', at: 65.36, render: () => <MB samples={5} render={(tt) => <WorkbenchCursors {...WB(tt)} />} />, cues: workbenchCues(66.0, 72.88) },
      { type: 'phase', at: 67.3, out: 68.8, els: [{ type: 'stamp', at: 67.34, x: 640, y: 770, s: '片子一点点长出来', icon: 'star', size: 44, rot: -3 }] },
      { type: 'phase', at: 69.1, out: 70.3, els: [{ type: 'stamp', at: 69.15, x: 1600, y: 300, s: '不是黑箱', icon: 'search', size: 40, rot: 4 }] },
      { type: 'stamp', at: 72.95, x: 1090, y: 610, s: '随时喊停', red: true, size: 50, rot: -5 },
    ] },
    { from: 73.52, to: 81.14, els: [
      { type: 'title', at: 73.52, s: '也能【自己上手改】' },
      { type: 'shot', at: 73.52, x: 70, y: 160, width: 1200, video: rec('tweak'), from: 0, srcW: W, srcH: H, ry: 6,
        focus: [{ at: 74.2, x: 1470, y: 700, s: 1.3 }, { at: 76.0, x: 1300, y: 450, s: 1.5 }, { at: 78.9, x: 1350, y: 600, s: 1.15 }],
        boxes: [{ at: 74.4, until: 75.9, x: 1446, y: 1004, w: 272, h: 44, label: '点一下', below: false }, { at: 77.2, until: 78.9, x: 760, y: 200, w: 1060, h: 200, label: '改完立刻生效', below: true }, { at: 79.0, x: 1960, y: 120, w: 430, h: 900, label: '属性面板' }] },
      { type: 'chips', at: 0, x: 1330, y: 300, dir: 'column', size: 34, items: [['文字', at('不只是文字'), 'pen'], ['图形', at('不只是文字', 0.7), 'chart'], ['视频画面', at('甚至视频'), 'video']] },
      { type: 'stamp', at: at('点一下', 0.1), x: 1330, y: 600, s: '点一下就能调', icon: 'hand', size: 44, rot: -4 },
      { type: 'stamp', at: 80.0, x: 1350, y: 720, s: '字号 · 颜色 · 位置', glass: true, size: 28, rot: 0 },
    ] },
    { from: 81.14, to: 84.58, els: [
      { type: 'node', at: 81.14, render: (t) => <Bubbles t={t} x={260} y={190} w={1400} items={[{ at: 81.3, s: '这里总感觉不对……说不上来', side: 'me' }, { at: 82.5, s: '试试三个方向：放大重点词 / 换个颜色 / 加个音效？', side: 'ai' }, { at: 83.6, s: '第二个！', side: 'me' }]} />,
        cues: [[81.3, 'notify', 0.09], [82.5, 'notify', 0.09], [83.6, 'pop', 0.09]] },
      { type: 'stamp', at: 84.0, x: 760, y: 640, s: '说不清也没关系', icon: 'check', size: 44, rot: -3 },
      { type: 'note', at: 81.4, x: 270, y: 790, s: '* 示意' },
    ] },
    { from: 84.58, to: 93.34, els: [
      { type: 'title', at: 84.58, s: '你的【专属剪辑师】' },
      { type: 'shot', at: 84.6, x: 90, y: 170, width: 1150, video: rec('review'), from: 0, rate: 0.62, srcW: W, srcH: H, crop: { x: 560, y: 260, w: 1300, h: 731 }, ry: 7,
        boxes: [{ at: 86.6, x: 684, y: 590, w: 1040, h: 110, label: '用剪辑师的思维检查' }, { at: 89.4, x: 692, y: 924, w: 262, h: 48, label: '帮你补齐', below: true }] },
      { type: 'stamp', at: at('你出想法'), x: 1300, y: 220, s: '你出想法', icon: 'user', size: 44, rot: -4 },
      { type: 'cards', at: 0, x: 1290, y: 340, w: 560, size: 32, gap: 14, items: [{ at: 88.7, s: '开头有钩子吗？', icon: 'search' }, { at: 89.4, s: '画面停太久了？', icon: 'clock' }, { at: 90.1, s: '重点太密了？', icon: 'warn' }, { at: 90.8, s: '字幕压画面了？', icon: 'image' }] },
      { type: 'stamp', at: at('拓宽', 0.3), x: 420, y: 700, s: '拓宽更多可能', icon: 'star', size: 48, rot: -4 },
      { type: 'flash', at: 92.4, color: '#FFE9D8' },
      { type: 'stamp', at: 92.5, x: 900, y: 700, s: '片子补齐 ✓', size: 48, rot: 3 },
    ] },
    // ================= 4 · EXPORT =================
    { from: 93.34, to: 101.94, els: [
      { type: 'title', at: 93.34, n: '4', s: '剪完【不锁死】' },
      { type: 'shot', at: 93.5, x: 90, y: 160, width: 1180, video: rec('export'), from: 0.2, srcW: W, srcH: H, ry: 7,
        focus: [{ at: 95.3, x: 1200, y: 640, s: 1.45 }],
        boxes: [{ at: 96.4, until: 98.0, x: 1206, y: 394, w: 440, h: 126, label: '直接导出成片' }, { at: 99.4, x: 756, y: 436, w: 470, h: 40, label: '剪映专业版草稿' }, { at: 100.6, x: 790, y: 484, w: 226, h: 34, label: '装进草稿箱', below: true }] },
      { type: 'stamp', at: 93.7, x: 1330, y: 260, s: '不锁死', icon: 'lock', size: 52, rot: -5 },
      { type: 'chips', at: 0, x: 1330, y: 420, dir: 'column', size: 32, items: [['MP4 成片', 96.3, 'video'], ['透明 MOV', 96.9, 'film'], ['PR / 达芬奇', 98.2, 'code'], ['剪映工程', 98.8, 'folder']] },
    ] },
    { from: 101.94, to: 105.34, els: [
      { type: 'node', at: 101.94, render: (t) => <FlowToJY t={t} at={102.0} />, cues: [[102.0, 'card-place', 0.09], [102.6, 'card-place', 0.09], [102.9, 'swoosh', 0.08]] },
      { type: 'stamp', at: 104.0, x: 720, y: 640, s: '不用从头再搭', icon: 'check', size: 50, rot: -4 },
    ] },
    // ================= RECAP =================
    { from: 105.34, to: 109.46, els: [
      { type: 'node', at: 105.34, render: (t) => <AskBar t={t} at={105.4} text="一句话，片子自己长出来" x={260} y={230} w={1400} cps={14} />, cues: [[105.4, 'whoosh', 0.09], [105.9, 'typing', 0.06]] },
      { type: 'stamp', at: 107.2, x: 520, y: 470, s: '全交给 AI', glass: true, size: 40, rot: -3 },
      { type: 'stamp', at: 108.3, x: 1060, y: 470, s: '= 黑箱', red: true, size: 54, rot: 4 },
    ] },
    { from: 109.46, to: 116.9, els: [
      { type: 'cards', at: 0, x: 110, y: 200, w: 500, size: 40, gap: 22, items: [{ at: 109.6, s: '你能看见', icon: 'search', sub: '每一步都在轨道上' }, { at: 110.6, s: '你能打断', icon: 'hand', sub: '随时喊停 · Ctrl+Z' }, { at: 112.0, s: '你能动手改', icon: 'pen', sub: '点一下就能调' }] },
      { type: 'shot', at: 109.6, x: 700, y: 190, width: 1120, video: rec('play'), from: 0, srcW: W, srcH: H, ry: -7 },
      { type: 'stamp', at: 112.6, x: 820, y: 80, s: '协作过程', icon: 'loop', size: 44, rot: -3 },
      { type: 'stamp', at: 114.2, x: 1060, y: 680, s: '真正有你风格的片子', icon: 'star', size: 46, rot: -4 },
      { type: 'stamp', at: 115.6, x: 150, y: 690, s: '不再是 AI 味', red: true, size: 44, rot: -5 },
    ] },
    { from: 116.9, to: 120.28, els: [
      { type: 'shot', at: 116.9, x: 260, y: 150, width: 1240, video: rec('play'), from: 6, srcW: W, srcH: H, ry: 5,
        focus: [{ at: 117.4, x: 760, y: 430, s: 1.6 }], boxes: [{ at: 117.7, x: 225, y: 18, w: 170, h: 36, label: '就是这条视频', below: true }] },
      { type: 'stamp', at: 118.8, x: 1420, y: 520, s: '我 + AI 一起剪', icon: 'user', size: 40, rot: -4 },
    ] },
    { from: 120.28, to: END + 1, els: [
      { type: 'phase', at: 120.28, out: 124.34, els: [
        { type: 'bignum', at: 120.4, x: 380, y: 240, label: '已经更新到', from: 1, to: 2, decimals: 1, prefix: 'v', dur: 0.8, size: 160, w: 520 },
        { type: 'ticker', at: 0, x: 1000, y: 300, w: 640, size: 46, items: [['更多风格模板', 122.5, 'star'], ['更多 AI 平台', 123.1, 'code'], ['更多音效动效', 123.7, 'chat']] },
        { type: 'stamp', at: 122.6, x: 1040, y: 480, s: '还有很多功能在路上', glass: true, size: 32, rot: 0 },
      ] },
      { type: 'phase', at: 124.34, els: [
        { type: 'stamp', at: 124.4, x: 640, y: 260, s: '主页群里自取', icon: 'arrow', size: 70, rot: -4 },
        { type: 'headline', at: 126.0, y: 520, s: '我们【下期再见】', size: 84 },
        { type: 'logos', at: 126.6, x: 820, y: 650, logos: ['claude', 'gemini', 'gpt'], size: 76 },
        { type: 'stamp', at: 127.3, x: 1150, y: 660, s: '剪辑工作台 2.0', glass: true, size: 32, rot: 0 },
      ] },
    ] },
  ],
});
export const cfg = makeCfg('B1');

export const D1127: React.FC = () => <SkyVideo cfg={cfg} />;
````

## `examples/d1127/d1127fx.tsx`

````tsx
// Custom pieces for the 11.27 video (sky template). All time-driven (t = seconds).
import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { EIO, EO, fx, lerp, pop, rise, shake, tilt, typed, Icon, LogoTile, Ban, Brand } from './kit/core';
import { Abs, CREAM, EDGE, EN, GLASS, Glass, NAVY, OR, OR2, Pill, Row, SKY, T, ZH, RED, GREEN } from './kit/sky';

const sf = (p: string) => staticFile(p);

/** a glass card with a playing clip */
const Tile: React.FC<{ t: number; at: number; src: string; w: number; label?: string; from?: number; gray?: number }> = ({ t, at, src, w, label, from = 0, gray = 0 }) => (
  <div style={{ width: w, borderRadius: 18, padding: 8, background: GLASS, border: `1px solid ${EDGE}`, boxShadow: '0 24px 60px rgba(4,12,30,.5)' }}>
    <div style={{ width: w - 16, height: (w - 16) * 0.5625, borderRadius: 12, overflow: 'hidden', position: 'relative', filter: gray > 0 ? `grayscale(${gray}) brightness(${1 - gray * 0.35}) blur(${gray * 1.2}px)` : undefined }}>
      <Sequence from={Math.round(at * 30)} layout="none"><OffthreadVideo src={sf(src)} startFrom={Math.round(from * 30)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></Sequence>
    </div>
    {label && <div style={{ fontFamily: ZH, fontWeight: 700, fontSize: 19, color: CREAM, marginTop: 8, paddingLeft: 4 }}>{label}</div>}
  </div>
);

/** 3×2 wall of the creator's past videos; `dim` greys them out with floating question marks */
export const PastGrid: React.FC<{ t: number; at: number; dim?: number }> = ({ t, at, dim = 1e9 }) => {
  const g = fx(t, dim, 0.9, EIO);
  const labels = ['11.20 三个 AI', '11.22 反重力', '11.23 Codex', '11.24 T3 Code', '11.25 橙色版', '11.25 10 个技巧'];
  return (
    <Abs x={150} y={150} style={{ transform: tilt(t, 5, 3, 0.8) }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 520px)', gap: 26 }}>
        {labels.map((l, i) => (
          <div key={i} style={rise(t, at + i * 0.14, { dy: 40 })}><Tile t={t} at={at} src={`past/p${i + 1}.mp4`} w={520} label={l} gray={g} /></div>
        ))}
      </div>
      {g > 0 && [0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 120 + i * 330, top: 120 + (i % 2) * 260 - (t - dim) * 30, fontFamily: EN, fontWeight: 800, fontSize: 120 + (i % 3) * 30, color: OR2, opacity: g * 0.85 * Math.min(1, Math.max(0, (t - dim - i * 0.15) * 3)), textShadow: '0 10px 40px rgba(255,122,61,.6)' }}>?</div>
      ))}
    </Abs>
  );
};

/** big "one sentence to AI" input bar */
export const AskBar: React.FC<{ t: number; at: number; text: string; x?: number; y?: number; w?: number; cps?: number; sendAt?: number }> = ({ t, at, text, x = 260, y = 230, w = 1400, cps = 10, sendAt }) => {
  const s = typed(text, t, at + 0.4, cps);
  const sp = sendAt !== undefined ? pop(t, sendAt) : 1;
  return (
    <Abs x={x} y={y} style={rise(t, at, { dy: 30 })}>
      <Glass r={30} style={{ width: w, padding: '30px 36px', display: 'flex', alignItems: 'center', gap: 22, border: `2px solid ${OR2}`, boxShadow: '0 0 60px rgba(255,122,61,.35), 0 30px 70px rgba(4,12,30,.5)' }}>
        <Icon n="chat" size={46} color={OR2} />
        <div style={{ flex: 1, fontFamily: ZH, fontWeight: 800, fontSize: 52, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden' }}>
          {s}<span style={{ opacity: Math.floor(t * 2.2) % 2 ? 1 : 0, color: OR2 }}>|</span>
        </div>
        <div style={{ transform: `scale(${sendAt !== undefined && t > sendAt ? sp : 1})`, width: 78, height: 78, borderRadius: 39, background: `linear-gradient(135deg, ${OR2}, ${OR})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(255,110,50,.5)' }}>
          <Icon n="arrow" size={40} color="#fff" w={3} />
        </div>
      </Glass>
    </Abs>
  );
};

/** a deliberately messy "one-click AI edit" (illustration) */
export const MessPlayer: React.FC<{ t: number; at: number; x?: number; y?: number; w?: number }> = ({ t, at, x = 200, y = 150, w = 980 }) => {
  const h = w * 0.5625;
  const j = (i: number) => Math.sin(t * (7 + i) + i * 2) * 6;
  const junk: [string, number, number, number, string, number][] = [
    ['震惊！！', 40, 40, 74, '#ff3b3b', -8], ['家人们谁懂啊', 420, 70, 46, '#ffe600', 6], ['一定要看到最后', 160, 300, 52, '#00e1ff', -3],
    ['AI 太强了', 560, 250, 64, '#ff00c8', 9], ['点赞关注', 70, 430, 40, '#fff', 0], ['🔥🔥🔥', 700, 420, 56, '#fff', -12],
  ];
  return (
    <Abs x={x} y={y} style={{ ...rise(t, at, { dy: 30 }), transform: `translate(${shake(t, at + 0.9, 0.6, 12)}px,0) ${tilt(t, 4, 2)}` }}>
      <div style={{ width: w, padding: 10, borderRadius: 20, background: '#0d0f14', boxShadow: '0 30px 80px rgba(4,12,30,.6)', border: '1px solid rgba(255,255,255,.12)' }}>
        <div style={{ width: w - 20, height: h, position: 'relative', overflow: 'hidden', borderRadius: 12, background: 'linear-gradient(135deg,#5a4a3a,#2b3a55 50%,#4a2a4a)', filter: 'saturate(1.6) contrast(1.15)' }}>
          {junk.map(([s, xx, yy, sz, c, r], i) => (
            <div key={i} style={{ position: 'absolute', left: xx + j(i), top: yy + j(i + 3), fontFamily: ZH, fontWeight: 900, fontSize: sz, color: c, transform: `rotate(${r}deg)`, WebkitTextStroke: '2px #000', opacity: Math.min(1, Math.max(0, (t - at - i * 0.08) * 4)) }}>{s}</div>
          ))}
          <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.05) 0 2px, transparent 2px 5px)' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 8px 4px' }}>
          <Icon n="video" size={24} color="#aaa" />
          <div style={{ fontFamily: EN, fontSize: 20, color: '#bbb' }}>AI 一键成片_final_v1.mp4</div>
          <div style={{ flex: 1, height: 6, borderRadius: 3, background: '#333', overflow: 'hidden' }}><div style={{ width: `${(((t - at) * 12) % 100)}%`, height: '100%', background: '#888' }} /></div>
        </div>
      </div>
      <div style={{ fontFamily: ZH, fontSize: 18, color: CREAM, opacity: 0.8, marginTop: 8 }}>* 示意</div>
    </Abs>
  );
};

/** 3×3 identical "one-click" thumbnails (homogenised output, illustration) */
export const SameGrid: React.FC<{ t: number; at: number; mark?: number }> = ({ t, at, mark = 1e9 }) => {
  const m = fx(t, mark, 0.5);
  return (
    <Abs x={330} y={128}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 400px)', gap: 22 }}>
        {Array.from({ length: 9 }, (_, i) => {
          const p = pop(t, at + (i % 3) * 0.12 + Math.floor(i / 3) * 0.2);
          return (
            <div key={i} style={{ width: 400, height: 225, borderRadius: 16, overflow: 'hidden', position: 'relative', transform: `scale(${p})`, background: 'linear-gradient(135deg,#ff6a3d,#7a2bd8)', boxShadow: `0 16px 40px rgba(4,12,30,.45), 0 0 0 ${4 * m}px ${RED}` }}>
              <div style={{ position: 'absolute', left: 22, top: 22, fontFamily: ZH, fontWeight: 900, fontSize: 40, color: '#fff', WebkitTextStroke: '1.5px #000', lineHeight: 1.15 }}>震惊！<br />AI 一键成片</div>
              <div style={{ position: 'absolute', right: 20, bottom: 16, width: 64, height: 64, borderRadius: 32, background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n="video" size={34} /></div>
              <div style={{ position: 'absolute', left: 22, bottom: 14, fontFamily: EN, fontSize: 18, color: 'rgba(255,255,255,.8)' }}>#{i + 1}</div>
            </div>
          );
        })}
      </div>
      <div style={{ fontFamily: ZH, fontSize: 18, color: CREAM, opacity: 0.8, marginTop: 8 }}>* 示意</div>
    </Abs>
  );
};

/** chat bubbles; side 'ai' = left with model logo, 'me' = right */
export const Bubbles: React.FC<{ t: number; x: number; y: number; w?: number; items: { at: number; s: string; side: 'ai' | 'me' }[] }> = ({ t, x, y, w = 1000, items }) => (
  <Abs x={x} y={y} style={{ width: w, display: 'flex', flexDirection: 'column', gap: 20 }}>
    {items.map((b, i) => t >= b.at - 0.05 && (
      <div key={i} style={{ display: 'flex', justifyContent: b.side === 'me' ? 'flex-end' : 'flex-start', alignItems: 'center', gap: 16, ...rise(t, b.at, { dy: 24 }) }}>
        {b.side === 'ai' && <LogoTile b="claude" size={64} />}
        <div style={{ maxWidth: w - 120, padding: '20px 30px', borderRadius: 28, fontFamily: ZH, fontWeight: 700, fontSize: 38, color: '#fff', background: b.side === 'me' ? `linear-gradient(135deg, ${OR2}, ${OR})` : GLASS, border: b.side === 'me' ? 'none' : `1px solid ${EDGE}`, boxShadow: '0 16px 40px rgba(4,12,30,.4)' }}>{b.s}</div>
        {b.side === 'me' && <div style={{ width: 64, height: 64, borderRadius: 32, background: GLASS, border: `1px solid ${EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n="user" size={34} color={SKY} /></div>}
      </div>
    ))}
  </Abs>
);

/** a person card with chips (used for "me" and "the model" sitting at the desk) */
export const Seat: React.FC<{ t: number; at: number; x: number; y: number; who: 'me' | 'ai'; title: string; chips: [string, number][] }> = ({ t, at, x, y, who, title, chips }) => (
  <Abs x={x} y={y} style={rise(t, at, { dy: 40 })}>
    <Glass r={26} style={{ width: 380, padding: '30px 30px 34px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      {who === 'me'
        ? <div style={{ width: 120, height: 120, borderRadius: 60, background: `linear-gradient(135deg, ${OR2}, ${OR})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 34px rgba(255,110,50,.45)' }}><Icon n="user" size={64} w={2.4} /></div>
        : <Row gap={10}>{(['claude', 'gemini', 'gpt'] as Brand[]).map((b) => <LogoTile key={b} b={b} size={84} />)}</Row>}
      <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: 44, color: '#fff' }}>{title}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        {chips.map(([s, a]) => <div key={s} style={{ transform: `scale(${pop(t, a)})` }}><Pill size={26} glass={who === 'ai'}>{s}</Pill></div>)}
      </div>
    </Glass>
  </Abs>
);

/** pipeline of editing steps; each node gets a "你可介入" hand badge */
export const Pipeline: React.FC<{ t: number; at: number; steps: string[]; handAt: number; x?: number; y?: number }> = ({ t, at, steps, handAt, x = 110, y = 330 }) => {
  const gap = 1700 / steps.length;
  const line = fx(t, at, 1.4, EIO);
  return (
    <Abs x={x} y={y}>
      <div style={{ position: 'absolute', left: gap / 2, top: 78, width: (steps.length - 1) * gap * line, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${SKY}, ${OR})`, boxShadow: '0 0 20px rgba(255,154,98,.6)' }} />
      {steps.map((s, i) => {
        const a = at + i * 0.22;
        const h = handAt + i * 0.18;
        return (
          <div key={s} style={{ position: 'absolute', left: i * gap, width: gap, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, transform: `scale(${pop(t, a)})` }}>
            <div style={{ width: 160, height: 160, borderRadius: 40, background: GLASS, border: `2px solid ${t > h ? OR2 : EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: t > h ? '0 0 40px rgba(255,154,98,.5)' : '0 20px 50px rgba(4,12,30,.45)' }}>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 64, color: OR2 }}>{i + 1}</div>
            </div>
            <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: 36, color: '#fff', textShadow: '0 4px 16px rgba(4,12,30,.6)' }}>{s}</div>
            <div style={{ transform: `scale(${pop(t, h)})` }}><Pill size={22}><Icon n="hand" size={22} />你可介入</Pill></div>
          </div>
        );
      })}
    </Abs>
  );
};

/** list of providers popping in (real option list of the AI settings dropdown) */
export const ProviderList: React.FC<{ t: number; at: number; x: number; y: number; items: string[] }> = ({ t, at, x, y, items }) => (
  <Abs x={x} y={y} style={rise(t, at, { dy: 30 })}>
    <Glass r={22} style={{ width: 460, padding: '18px 14px' }}>
      <div style={{ fontFamily: ZH, fontWeight: 700, fontSize: 22, color: CREAM, padding: '0 12px 10px' }}>服务商（任选一个）</div>
      {items.map((s, i) => {
        const a = at + 0.2 + i * 0.28;
        const on = t >= a && t < a + 0.6;
        return (
          <div key={s} style={{ opacity: Math.min(1, Math.max(0, (t - a) * 4)), padding: '9px 14px', borderRadius: 12, fontFamily: ZH, fontWeight: 800, fontSize: 30, color: '#fff', background: on ? `linear-gradient(135deg, ${OR2}, ${OR})` : 'transparent', transform: `translateX(${(1 - Math.min(1, Math.max(0, (t - a) * 3))) * 30}px)` }}>{s}</div>
        );
      })}
    </Glass>
  </Abs>
);

/** workbench → Jianying draft flow */
export const FlowToJY: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const q = ((t - at - 0.8) * 0.7) % 1;
  const box = (title: string, sub: string, icon: string, a: number) => (
    <div style={{ transform: `scale(${pop(t, a)})` }}>
      <Glass r={30} style={{ width: 460, height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <Icon n={icon} size={84} color={OR2} />
        <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: 50, color: '#fff' }}>{title}</div>
        <div style={{ fontFamily: ZH, fontWeight: 600, fontSize: 26, color: CREAM }}>{sub}</div>
      </Glass>
    </div>
  );
  return (
    <Abs x={250} y={250} style={{ width: 1420, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      {box('工作台', '口播 · 字幕 · 动效 · 音效', 'monitor', at)}
      <div style={{ position: 'relative', width: 420, height: 120 }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 58, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${SKY}, ${OR})`, transform: `scaleX(${fx(t, at + 0.3, 0.8)})`, transformOrigin: 'left' }} />
        {t > at + 0.8 && <div style={{ position: 'absolute', left: lerp(0, 300, q), top: 30 - Math.sin(q * Math.PI) * 30, opacity: Math.sin(q * Math.PI) }}><Pill size={22}><Icon n="folder" size={22} />工程文件</Pill></div>}
      </div>
      {box('剪映', '草稿箱里接着打磨', 'film', at + 0.6)}
    </Abs>
  );
};
````

## `examples/d1127/fx2.tsx`

````tsx
// v2 pieces for 11.27, built with the remotion-dev/skills effects (@remotion/motion-blur, @remotion/effects).
// All time-driven: t = absolute seconds on the voice-over timeline. Nodes are not inside offset Sequences,
// so useCurrentFrame()/30 === t (that is what lets motion blur sample sub-frame times).
import React from 'react';
import { AbsoluteFill, HtmlInCanvas, Img, interpolate, OffthreadVideo, Sequence, Solid, staticFile, useCurrentFrame } from 'remotion';
import { HtmlInCanvasMotionBlur } from '@remotion/motion-blur';
import { chromaticAberration } from '@remotion/effects/chromatic-aberration';
import { lightLeak } from '@remotion/effects/light-leak';
import { EIO, EO, fx, lerp, pop, Icon } from './kit/core';
import { CREAM, EDGE, EN, GLASS, Glass, OR, OR2, Pill, ZH, HBox } from './kit/sky';

const sf = (p: string) => staticFile(p);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const iv = (t: number, a: number[], b: number[], easing = EIO) => interpolate(t, a, b, { ...C, easing });
const FPS = 30;

/** Motion blur for any time-driven node: children are re-rendered at sub-frame times. */
export const MB: React.FC<{ render: (t: number) => React.ReactNode; samples?: number; shutter?: number }> = ({ render, samples = 6, shutter = 200 }) => (
  <AbsoluteFill>
    <HtmlInCanvasMotionBlur width={1920} height={1080} samples={samples} shutterAngle={shutter}>
      <Inner render={render} />
    </HtmlInCanvasMotionBlur>
  </AbsoluteFill>
);
const Inner: React.FC<{ render: (t: number) => React.ReactNode }> = ({ render }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>{render(f / FPS)}</AbsoluteFill>;
};

/** chromatic-aberration text punch (amount decays after `at`) */
export const CAText: React.FC<{ t: number; at: number; children: React.ReactNode; amount?: number }> = ({ t, at, children, amount = 26 }) => {
  const a = amount * (1 - fx(t, at, 0.5));
  return (
    <AbsoluteFill>
      <HtmlInCanvas width={1920} height={1080} effects={a > 0.3 ? [chromaticAberration({ amount: a, angle: 10 })] : []}>
        <AbsoluteFill>{children}</AbsoluteFill>
      </HtmlInCanvas>
    </AbsoluteFill>
  );
};

/** light-leak transition (@remotion/effects) — screen-blended over the cut */
export const Leak: React.FC<{ t: number; at: number; dur?: number; seed?: number; hue?: number; amt?: number }> = ({ t, at, dur = 0.8, seed = 0, hue = 0, amt = 0.85 }) => {
  if (t < at || t > at + dur) return null;
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: amt, pointerEvents: 'none' }}>
      <Solid width={1920} height={1080} color="black" effects={[lightLeak({ seed, hueShift: hue, progress: (t - at) / dur })]} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// 1) 千篇一律的同质化 — one generic "AI 一键成片" card clones itself into an endless wall (示意)
// =====================================================================================================
const GenCard: React.FC<{ t: number; i: number; flash: number }> = ({ t, i, flash }) => {
  const prog = ((t * 0.35) % 1) * 100; // all copies play in perfect sync
  return (
    <div style={{ width: 300, height: 170, borderRadius: 14, overflow: 'hidden', position: 'relative', background: 'linear-gradient(160deg,#2b3446,#121722)', boxShadow: '0 14px 34px rgba(0,0,0,.45)', border: '1px solid rgba(255,255,255,.14)' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 70% 30%, rgba(90,150,255,.55), transparent 55%), radial-gradient(circle at 25% 85%, rgba(255,140,60,.45), transparent 50%)' }} />
      <div style={{ position: 'absolute', left: 10, top: 9, padding: '2px 8px', borderRadius: 6, background: OR, color: '#fff', fontFamily: ZH, fontWeight: 800, fontSize: 12 }}>AI 一键成片</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 52, textAlign: 'center', fontFamily: ZH, fontWeight: 900, fontSize: 30, color: '#ffd84a', WebkitTextStroke: '1.5px #111', textShadow: '0 3px 0 #111' }}>震惊！3 个技巧</div>
      <div style={{ position: 'absolute', left: 40, right: 40, bottom: 22, padding: '3px 0', borderRadius: 5, background: 'rgba(0,0,0,.55)', textAlign: 'center', fontFamily: ZH, fontWeight: 700, fontSize: 12, color: '#fff' }}>你一定要知道的……</div>
      <div style={{ position: 'absolute', left: 0, bottom: 0, height: 4, width: `${prog}%`, background: OR }} />
      {flash > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(255,255,255,${flash * 0.75})` }} />}
    </div>
  );
};

export const HomogenWall: React.FC<{ t: number; at: number; same: number; word: number }> = ({ t, at, same, word }) => {
  const cols = 13, rows = 9, SX = 330, SY = 200;
  const ringAt = (k: number) => (k === 0 ? at : k === 1 ? at + 0.5 : k === 2 ? at + 0.76 : at + 0.94 + (k - 3) * 0.07);
  const z = iv(t, [at, at + 0.42, same, word + 0.9], [820, 0, -620, -980]);
  const rx = iv(t, [at + 0.3, same], [0, 15]);
  const ry = iv(t, [at + 0.3, same], [0, -13]);
  const gray = fx(t, word, 0.5);
  const cards: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const dx = c - (cols - 1) / 2, dy = r - (rows - 1) / 2;
    const k = Math.max(Math.abs(dx), Math.abs(dy));
    const a = ringAt(k);
    if (t < a) continue;
    const p = fx(t, a, 0.42);
    const x = lerp(0, dx * SX, p), y = lerp(0, dy * SY, p);
    const sweep = same + (dx + 6) * 0.035; // 千篇一律: a synchronized flash sweeps the wall
    const flash = t > sweep ? Math.max(0, 1 - (t - sweep) / 0.28) : 0;
    cards.push(
      <div key={`${r}-${c}`} style={{ position: 'absolute', left: 960 + x - 150, top: 540 + y - 85, opacity: Math.min(1, p * 1.6), zIndex: 100 - Math.round(k) }}>
        <GenCard t={t} i={r * cols + c} flash={flash} />
      </div>,
    );
  }
  return (
    <AbsoluteFill style={{ perspective: 1400, filter: gray > 0 ? `grayscale(${gray * 0.85}) brightness(${1 - gray * 0.45})` : undefined }}>
      <AbsoluteFill style={{ transformStyle: 'preserve-3d', transform: `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg)` }}>{cards}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** the giant word that slams in over the wall */
export const BigWord: React.FC<{ t: number; at: number; s: string; sub?: string }> = ({ t, at, s, sub }) => {
  if (t < at) return null;
  const p = fx(t, at, 0.38, EO);
  const sc = lerp(2.6, 1, p) + Math.max(0, Math.sin((t - at) * 30) * 0.03 * (1 - fx(t, at, 0.5)));
  return (
    <CAText t={t} at={at}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', paddingBottom: 120 }}>
        <div style={{ transform: `scale(${sc})`, opacity: Math.min(1, p * 2), fontFamily: ZH, fontWeight: 900, fontSize: 230, letterSpacing: 18, color: '#fff', textShadow: '0 20px 80px rgba(0,0,0,.6), 0 0 40px rgba(255,122,61,.55)' }}>{s}</div>
        {sub && <div style={{ marginTop: 6, opacity: fx(t, at + 0.25, 0.4), fontFamily: ZH, fontWeight: 800, fontSize: 40, color: CREAM, letterSpacing: 6, textShadow: '0 4px 20px rgba(0,0,0,.6)' }}>{sub}</div>}
      </AbsoluteFill>
    </CAText>
  );
};

// =====================================================================================================
// 2) provider list synced to the voice (right-side glass list mirrors the real dropdown)
// =====================================================================================================
export const ProviderSync: React.FC<{ t: number; at: number; x: number; y: number; items: [string, number][] }> = ({ t, at, x, y, items }) => {
  const cur = items.reduce((k, [, a], i) => (t >= a ? i : k), -1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: fx(t, at, 0.4), transform: `translateY(${(1 - fx(t, at, 0.5)) * 30}px)` }}>
      <Glass r={22} style={{ width: 470, padding: '16px 14px' }}>
        <div style={{ fontFamily: ZH, fontWeight: 700, fontSize: 22, color: CREAM, padding: '0 12px 8px' }}>服务商（任选一个）</div>
        {items.map(([s, a], i) => {
          const on = i === cur;
          const seen = t >= a;
          return (
            <div key={s} style={{ padding: '7px 14px', borderRadius: 12, fontFamily: ZH, fontWeight: 800, fontSize: 28, color: '#fff', opacity: seen ? 1 : 0.38, background: on ? `linear-gradient(135deg, ${OR2}, ${OR})` : 'transparent', transform: `scale(${on ? 1 + 0.06 * (1 - fx(t, a, 0.25)) : 1})`, transformOrigin: 'left center', display: 'flex', justifyContent: 'space-between' }}>
              <span>{s}</span>{seen && !on && <span style={{ color: '#7fe0a0', fontSize: 24 }}>✓</span>}
            </div>
          );
        })}
      </Glass>
    </div>
  );
};

// =====================================================================================================
// 3) 一连串的剪辑活 — real UI cards slide through in sync with each word (motion-blurred carousel)
// =====================================================================================================
export type Job = { s: string; icon: string; at: number; img?: string; video?: string; crop?: { x: number; y: number; w: number; h: number }; box?: { x: number; y: number; w: number; h: number }; grade?: boolean };
const CW = 1000, CH = 625;
const JobCard: React.FC<{ t: number; j: Job; active: boolean }> = ({ t, j, active }) => {
  const c = j.crop ?? { x: 0, y: 0, w: 2400, h: 1500 };
  const k = CW / c.w;
  const gp = j.grade ? iv(t, [j.at + 0.15, j.at + 0.6], [0.12, 0.88]) : 0;
  return (
    <div style={{ width: CW + 16, height: CH + 16, borderRadius: 20, padding: 8, background: 'rgba(255,255,255,.92)', boxShadow: '0 40px 90px rgba(4,14,36,.55)' }}>
      <div style={{ width: CW, height: CH, borderRadius: 13, overflow: 'hidden', position: 'relative', background: '#111' }}>
        {j.img && <Img src={sf(j.img)} style={{ position: 'absolute', left: -c.x * k, top: -c.y * k, width: 2400 * k, height: 1350 * k }} />}
        {j.video && (
          <>
            <Sequence from={Math.round((j.at - 0.6) * FPS)} layout="none">
              <OffthreadVideo src={sf(j.video)} muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(.35) brightness(.78) contrast(.88)' }} />
            </Sequence>
            <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${gp * 100}%)` }}>
              <Sequence from={Math.round((j.at - 0.6) * FPS)} layout="none">
                <OffthreadVideo src={sf(j.video)} muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(1.35) contrast(1.12) brightness(1.04)' }} />
              </Sequence>
            </div>
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${gp * 100}%`, width: 4, marginLeft: -2, background: '#fff', boxShadow: '0 0 18px rgba(255,255,255,.9)' }} />
            <div style={{ position: 'absolute', left: 18, top: 16, padding: '5px 12px', borderRadius: 8, background: 'rgba(0,0,0,.55)', color: '#fff', fontFamily: ZH, fontWeight: 700, fontSize: 20 }}>调色前</div>
            <div style={{ position: 'absolute', right: 18, top: 16, padding: '5px 12px', borderRadius: 8, background: OR, color: '#fff', fontFamily: ZH, fontWeight: 700, fontSize: 20 }}>调色后</div>
            <div style={{ position: 'absolute', right: 16, bottom: 12, color: 'rgba(255,255,255,.75)', fontFamily: ZH, fontSize: 18 }}>* 示意</div>
          </>
        )}
        {j.box && active && <HBox t={t} at={j.at + 0.12} x={(j.box.x - c.x) * k} y={(j.box.y - c.y) * k} w={j.box.w * k} h={j.box.h * k} r={10} />}
      </div>
    </div>
  );
};

export const JobsCarousel: React.FC<{ t: number; jobs: Job[]; end: number }> = ({ t, jobs, end }) => {
  // continuous position: k + eased progress of the 0.34s slide that starts at each word
  let pos = 0;
  jobs.forEach((j, i) => { if (i > 0) pos += fx(t, j.at - 0.08, 0.34, EIO); });
  const inP = fx(t, jobs[0].at - 0.25, 0.45);
  const outP = fx(t, end - 0.25, 0.3, EIO);
  const cur = Math.round(pos);
  return (
    <AbsoluteFill style={{ perspective: 1800, opacity: 1 - outP }}>
      {jobs.map((j, i) => {
        const d = i - pos;
        if (Math.abs(d) > 2.2) return null;
        const ad = Math.abs(d);
        const x = 960 + d * 1010 + (1 - inP) * 900;
        return (
          <div key={i} style={{ position: 'absolute', left: x - (CW + 16) / 2, top: 168, transform: `rotateY(${-d * 22}deg) scale(${1 - Math.min(ad, 1.5) * 0.24})`, opacity: Math.max(0, 1 - ad * 0.55) * inP, zIndex: 10 - Math.round(ad) }}>
            <JobCard t={t} j={j} active={i === cur} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** label + rail for the carousel (kept outside the blur so text stays crisp) */
export const JobsRail: React.FC<{ t: number; jobs: Job[]; end: number }> = ({ t, jobs, end }) => {
  const cur = jobs.reduce((k, j, i) => (t >= j.at - 0.05 ? i : k), 0);
  const j = jobs[cur];
  const o = fx(t, jobs[0].at - 0.2, 0.3) * (1 - fx(t, end - 0.25, 0.3));
  const pp = pop(t, j.at - 0.05, 0.35);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 78, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${pp})` }}><Pill icon={j.icon} size={52}>{j.s}</Pill></div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 838, display: 'flex', justifyContent: 'center', gap: 12 }}>
        {jobs.map((x, i) => (
          <div key={i} style={{ padding: '6px 16px', borderRadius: 999, fontFamily: ZH, fontWeight: 800, fontSize: 22, color: '#fff', background: i === cur ? `linear-gradient(135deg, ${OR2}, ${OR})` : i < cur ? 'rgba(10,28,60,.72)' : 'rgba(10,28,60,.38)', border: `1px solid ${EDGE}`, opacity: i <= cur ? 1 : 0.55 }}>
            {i < cur ? '✓ ' : ''}{x.s}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// 4) 实景工作台 — the real workbench UI (screenshot chrome) with a rebuilt timeline that grows while
//    several AI cursors fly clips onto the tracks. Preview plays the creator's 11.23 Gemini Neon episode.
// =====================================================================================================
type Clip = { tr: number; a: number; b: number; s: string; at: number; by: number };
const TL = { x0: 92, pps: 72.5, top: 728 };
const ROWS: [string, number, number][] = [['动效 3', 760, 40], ['动效 2', 800, 40], ['动效 1', 840, 40], ['字幕', 880, 40], ['镜头', 920, 38], ['视频', 958, 57], ['背景', 1015, 40], ['音频', 1055, 46]];
const CLIP_COL = ['#73546c', '#73546c', '#73546c', '#363436', '#5f5786', '#3a5573', '#2f4a63', '#3b6450'];
const CUR: { name: string; color: string; from: [number, number] }[] = [
  { name: 'AI · 字幕', color: '#ff9a62', from: [-160, 640] },
  { name: 'AI · 画面', color: '#4cc2ff', from: [2080, 1180] },
  { name: 'AI · 动效', color: '#c08cff', from: [2080, 420] },
  { name: 'AI · 镜头', color: '#3ddc84', from: [-160, 1180] },
];

const SUBS: [number, number, string][] = [[0, 2.72, '下个月开始，我就不再续费Codex了'], [2.72, 6.02, '在 6.2 没出之前，很多人还是有很大期望的'], [6.02, 7.78, '结果期望越大，失望越大'], [7.78, 10.1, '甚至被国外版豆包秒了'], [10.1, 13.4, '我会把 OpenAI 最近的高管发言、12 月新政全扒一遍'], [13.4, 16.71, '同时也会把 Gemini Neon 刚爆出的缓存大坑'], [16.71, 20.38, '以及反重力客户端有多难用，放在一起对比'], [20.38, 22.68, '本期涉及的谷歌低价入口'], [22.68, 24.72, '以及反重力问题解决方案']];

export function buildClips(g0: number): Clip[] {
  const c: Clip[] = [];
  SUBS.forEach(([a, b, s], i) => c.push({ tr: 3, a, b, s, at: g0 + 0.25 + i * 0.27, by: 0 }));
  const vids: [number, number, string][] = [[0, 2.72, 'Codex Plus 卡片'], [2.72, 7.78, 'GPT-6.2 期望值'], [7.78, 10.1, '国外版豆包.png'], [10.1, 13.4, 'OpenAI 新闻截图.png'], [13.4, 16.71, 'Gemini Neon 博客.png'], [16.71, 20.38, '反重力 录屏.mp4'], [20.38, 25, '谷歌入口.png']];
  vids.forEach(([a, b, s], i) => c.push({ tr: 5, a, b, s, at: g0 + 0.45 + i * 0.42, by: 1 }));
  const fxs: [number, number, number, string][] = [[2, 0.2, 2.6, '标题卡 · 不续费 Codex'], [1, 2.9, 5.8, '数字 · 期望值'], [2, 7.8, 10, '关键词 · 国外版豆包'], [2, 10.2, 13.3, '关键词 · 12 月新政'], [1, 13.5, 16.6, '高亮框 · 缓存大坑'], [0, 20.1, 21, '转场'], [2, 20.5, 24.6, '章节 · 低价入口']];
  fxs.forEach(([tr, a, b, s], i) => c.push({ tr, a, b, s, at: g0 + 0.6 + i * 0.4, by: 2 }));
  const cams: [number, number, number, string][] = [[6, 0, 25, '背景2 天空.jpg'], [4, 0, 6, '推拉镜头'], [4, 6, 13.4, '缓慢推进'], [4, 13.4, 20.4, '摇镜'], [4, 20.4, 25, '推拉镜头']];
  cams.forEach(([tr, a, b, s], i) => c.push({ tr, a, b, s, at: g0 + 0.7 + i * 0.5, by: 3 }));
  return c;
}

const cx = (sec: number) => TL.x0 + sec * TL.pps;
const rowMid = (tr: number) => ROWS[tr][1] + ROWS[tr][2] / 2;

const Arrow: React.FC<{ color: string; label: string; gray?: number }> = ({ color, label, gray = 0 }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(1.25)', transformOrigin: '0 0', filter: gray ? `grayscale(${gray})` : undefined, opacity: 1 - gray * 0.35 }}>
    <svg width="30" height="38" viewBox="0 0 30 38" style={{ position: 'absolute', left: -3, top: -2, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.5))' }}>
      <path d="M3 2 L3 30 L10 23.5 L15 35 L20.5 32.6 L15.6 21.6 L25 21.6 Z" fill={color} stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
    <div style={{ position: 'absolute', left: 24, top: 30, padding: '4px 10px', borderRadius: 8, background: color, color: color === '#ffffff' ? '#111' : '#fff', fontFamily: ZH, fontWeight: 800, fontSize: 21, whiteSpace: 'nowrap', boxShadow: '0 6px 14px rgba(0,0,0,.35)' }}>{label}</div>
  </div>
);

/** camera: app point (c.x,c.y) shown at screen (960,470) with scale s */
type CamK = { at: number; s: number; x: number; y: number };
const camAt = (t: number, ks: CamK[]) => {
  let k0 = ks[0];
  for (let i = 1; i < ks.length; i++) {
    const k1 = ks[i];
    if (t < k1.at) {
      const p = iv(t, [k0.at, k1.at], [0, 1]);
      return { s: lerp(k0.s, k1.s, p), x: lerp(k0.x, k1.x, p), y: lerp(k0.y, k1.y, p) };
    }
    k0 = k1;
  }
  return k0;
};

export type WBProps = { t: number; at: number; grow: number; play: number; stop: number; cam: CamK[]; userAt: number; logBox: number };

const camStyle = (t: number, cam: CamK[]): React.CSSProperties => {
  const c = camAt(t, cam);
  return { position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${960 - c.x * c.s}px, ${470 - c.y * c.s}px) scale(${c.s})` };
};

/** cursor position for AI cursor `id` at time t, plus the clip it is carrying (if any) */
function cursorAt(t: number, id: number, clips: Clip[], stop: number) {
  const tt = Math.min(t, stop);
  const mine = clips.filter((c) => c.by === id).sort((a, b) => a.at - b.at);
  const pts = mine.map((c) => ({ at: c.at, x: Math.min(cx(c.b), cx(c.a) + 140) - 6, y: rowMid(c.tr) - 4, c }));
  const start = { at: mine[0].at - 0.7, x: CUR[id].from[0], y: CUR[id].from[1] };
  let prev = start;
  for (const p of pts) {
    if (tt < p.at) {
      const fly = id === 0 ? 0.22 : 0.4;
      const a = Math.max(prev.at, p.at - fly);
      const q = iv(tt, [a, p.at], [0, 1], EO);
      const lift = id === 0 ? 0 : Math.sin(q * Math.PI) * 120;
      return { x: lerp(prev.x, p.x, q), y: lerp(prev.y, p.y, q) - lift, carry: tt >= a && id !== 0 ? p.c : null, vis: tt >= start.at };
    }
    prev = p;
  }
  const idle = tt - prev.at;
  return { x: prev.x + Math.sin(idle * 2 + id) * 8 + idle * 6, y: prev.y + Math.cos(idle * 1.7 + id) * 6 - 10, carry: null, vis: true };
}

/** the app itself (no blur): screenshot chrome + rebuilt timeline, preview, AI chat log */
export const WorkbenchApp: React.FC<WBProps> = ({ t, at, grow, play, stop, cam, logBox }) => {
  const clips = buildClips(grow);
  const enter = fx(t, at, 0.6);
  const vt = t < play ? 0 : Math.min(t, stop) - play; // preview time
  const playX = cx(vt);
  const steps: [string, number, number][] = [['放上口播 · 11.23 口播.wav', at + 0.1, at + 0.3], ['写字幕 · 卡准每一句话', grow + 0.2, grow + 2.75], ['铺画面 · 7 段素材', grow + 0.4, grow + 3.3], ['加动效 · 关键词 / 数字 / 转场', grow + 0.55, grow + 3.3], ['运镜 + 背景2 天空', grow + 0.65, grow + 2.9], ['剪辑师检查（逐条看节奏）', grow + 3.5, 1e9]];
  const done = steps.filter((s) => t >= s[2]).length;
  const stopped = t >= stop;
  const row = (tr: number) => ROWS[tr];
  return (
    <AbsoluteFill style={{ opacity: enter }}>
      <div style={camStyle(t, cam)}>
        <div style={{ position: 'absolute', left: -10, top: -10, width: 1940, height: 1100, borderRadius: 22, background: 'rgba(255,255,255,.92)', boxShadow: '0 60px 120px rgba(4,14,36,.6)' }} />
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'hidden', borderRadius: 14, background: '#141415' }}>
          <Img src={sf('rec/s_ai.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} />
          {/* project title */}
          <div style={{ position: 'absolute', left: 180, top: 8, width: 250, height: 40, background: '#0f0f10' }} />
          <div style={{ position: 'absolute', left: 186, top: 16, fontFamily: ZH, fontSize: 17, color: '#a9a9ad' }}>11.23 Gemini Neon 口播</div>
          {/* AI chat log */}
          <div style={{ position: 'absolute', left: 0, top: 187, width: 502, height: 309, background: '#19181a', padding: '14px 16px', boxSizing: 'border-box', fontFamily: ZH }}>
            <div style={{ marginLeft: 70, padding: '9px 12px', borderRadius: 10, background: '#2c2a2e', color: '#ececec', fontSize: 15, lineHeight: 1.5 }}>用 11.23 口播，做成背景2天空风格的讲解视频，节奏舒缓，重点词弹出</div>
            <div style={{ marginTop: 12, color: '#9a9a9e', fontSize: 14 }}>好的，我一步步来，你随时可以叫停 ↓</div>
            {steps.map(([s, a, d], i) => {
              if (t < a) return null;
              const ok = t >= d;
              const paused = stopped && !ok;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 29, opacity: fx(t, a, 0.25), color: ok ? '#e6e6e6' : '#cfcfd3', fontSize: 15 }}>
                  <span style={{ width: 18, textAlign: 'center', color: ok ? '#3ddc84' : paused ? '#ffb020' : OR, fontWeight: 900 }}>{ok ? '✓' : paused ? 'Ⅱ' : ['◐', '◓', '◑', '◒'][Math.floor(t * 8) % 4]}</span>
                  <span>{s}</span>
                </div>
              );
            })}
            <div style={{ position: 'absolute', left: 16, right: 16, bottom: 10, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #2a2a2c', paddingTop: 8 }}>
              <span style={{ fontSize: 14, color: stopped ? '#ffb020' : '#bdbdc2' }}>{stopped ? '⏸ 已暂停 · 等你的指令' : `● 正在剪辑… 已完成 ${done}/6`}</span>
              <span style={{ padding: '4px 12px', borderRadius: 7, border: `1px solid ${stopped ? '#3ddc84' : '#ff5a4d'}`, color: stopped ? '#3ddc84' : '#ff6a5d', fontSize: 14, fontWeight: 700, background: t > stop - 0.08 && t < stop + 0.12 ? 'rgba(255,90,77,.3)' : 'transparent' }}>{stopped ? '▶ 继续' : '■ 停止'}</span>
            </div>
          </div>
          {/* template row */}
          <div style={{ position: 'absolute', left: 110, top: 511, width: 215, height: 25, background: '#19181a', fontFamily: ZH, fontSize: 15, color: '#e6e6e6', lineHeight: '25px' }}>天空日落</div>
          {/* preview */}
          <div style={{ position: 'absolute', left: 563, top: 72, width: 938, height: 528, background: '#0a1c3c', overflow: 'hidden' }}>
            {t >= grow + 0.5 && t < play && <Img src={sf('past/d1123_0.jpg')} style={{ width: '100%', height: '100%', opacity: fx(t, grow + 0.5, 0.4) }} />}
            {t >= play && t < stop && (
              <Sequence from={Math.round(play * FPS)} layout="none"><OffthreadVideo src={sf('past/d1123.mp4')} muted style={{ width: '100%', height: '100%' }} /></Sequence>
            )}
            {t >= stop && <Img src={sf('past/d1123_stop.jpg')} style={{ width: '100%', height: '100%', filter: 'brightness(.8)' }} />}
            {t >= stop && <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', padding: '12px 26px', borderRadius: 14, background: 'rgba(0,0,0,.6)', color: '#fff', fontFamily: ZH, fontWeight: 800, fontSize: 30 }}>⏸ 已暂停</div>}
          </div>
          {/* transport time */}
          <div style={{ position: 'absolute', left: 975, top: 637, width: 150, height: 24, background: '#19191b', fontFamily: EN, fontSize: 14, color: '#d8d8d8', lineHeight: '24px' }}>
            {`00:${String(Math.floor(vt)).padStart(2, '0')}.${String(Math.floor((vt % 1) * 100)).padStart(2, '0')} / 04:35.20`}
          </div>
          {/* timeline */}
          <div style={{ position: 'absolute', left: 0, top: TL.top, width: 1920, height: 1080 - TL.top, background: '#141415' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 32, background: '#19191b', borderBottom: '1px solid #232325' }}>
              {Array.from({ length: 13 }, (_, i) => (
                <div key={i} style={{ position: 'absolute', left: cx(i * 2), top: 0, height: 32, borderLeft: '1px solid #2c2c2e', paddingLeft: 5, fontFamily: EN, fontSize: 12, color: '#8a8a8e', lineHeight: '30px' }}>{i ? `0:${String(i * 2).padStart(2, '0')}` : ''}</div>
              ))}
            </div>
            {ROWS.map(([n, y, h], i) => (
              <div key={n} style={{ position: 'absolute', left: 0, top: y - TL.top, width: 1920, height: h, borderBottom: '1px solid #1e1e1f' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, width: 91, height: h, background: '#19191b', borderRight: '1px solid #232325', fontFamily: ZH, fontSize: 15, color: '#a6a6aa', lineHeight: `${h}px`, paddingLeft: 14, boxSizing: 'border-box' }}>{n}</div>
              </div>
            ))}
            {/* voice: already there */}
            <div style={{ position: 'absolute', left: cx(0), top: row(7)[1] - TL.top + 4, width: cx(25) - cx(0), height: row(7)[2] - 8, borderRadius: 5, background: CLIP_COL[7], overflow: 'hidden' }}>
              <svg width="1820" height="38" style={{ position: 'absolute', left: 0, top: 0 }}>
                {Array.from({ length: 300 }, (_, i) => { const h = 6 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 26; return <rect key={i} x={i * 6} y={19 - h / 2} width={3.4} height={h} fill="#7f998c" />; })}
              </svg>
              <div style={{ position: 'absolute', left: 8, top: 2, fontFamily: ZH, fontSize: 13, color: '#fff' }}>11.23 口播.wav</div>
            </div>
            {clips.map((c, i) => {
              if (t < c.at) return null;
              const p = fx(t, c.at, 0.3);
              const [, y, h] = row(c.tr);
              const full = cx(c.b) - cx(c.a) - 3;
              const w = c.tr === 3 ? full * fx(t, c.at - 0.05, 0.22) : full * lerp(0.55, 1, p);
              const fl = 1 - fx(t, c.at, 0.45);
              return (
                <div key={i} style={{ position: 'absolute', left: cx(c.a) + 1, top: y - TL.top + (c.tr === 5 ? 5 : 5), width: w, height: h - 10, borderRadius: 5, background: CLIP_COL[c.tr], transform: `scaleY(${lerp(0.5, 1, Math.min(1, p * 1.5))})`, boxShadow: fl > 0 ? `0 0 0 2px rgba(255,255,255,${fl}), 0 0 20px rgba(255,170,110,${fl})` : undefined, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', fontFamily: ZH, fontSize: 13.5, color: '#f2f2f2', lineHeight: `${h - 10}px`, padding: '0 8px', boxSizing: 'border-box' }}>
                  {c.tr === 5 && <span style={{ display: 'inline-block', width: 34, height: h - 18, marginRight: 8, verticalAlign: 'middle', borderRadius: 3, background: 'linear-gradient(135deg,#2a5fa8,#ff8a4c)' }} />}
                  {c.s}
                </div>
              );
            })}
            {/* playhead */}
            <div style={{ position: 'absolute', left: playX - 1, top: 0, width: 2, height: 400, background: OR }} />
            <div style={{ position: 'absolute', left: playX, top: 4, padding: '2px 6px', borderRadius: 4, background: OR, color: '#fff', fontFamily: EN, fontSize: 12, fontWeight: 700 }}>{`00:${String(Math.floor(vt)).padStart(2, '0')}.${String(Math.floor((vt % 1) * 100)).padStart(2, '0')}`}</div>
          </div>
          {/* highlight around the step log (每一步都看得见) */}
          <HBox t={t} at={logBox} x={8} y={250} w={486} h={200} label="每一步都看得见" r={12} below />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** cursors + clips in flight (motion-blurred layer, same camera) */
export const WorkbenchCursors: React.FC<WBProps> = ({ t, grow, stop, cam, userAt }) => {
  const clips = buildClips(grow);
  const gray = fx(t, stop, 0.3);
  // user cursor: enters, clicks 停止 at `stop`
  const ux = iv(t, [userAt, stop - 0.12], [1300, 452], EO), uy = iv(t, [userAt, stop - 0.12], [1060, 478], EO);
  const press = t > stop - 0.05 && t < stop + 0.15 ? 0.85 : 1;
  const ring = t >= stop ? fx(t, stop, 0.5) : 0;
  return (
    <AbsoluteFill>
      <div style={camStyle(t, cam)}>
        {CUR.map((cu, id) => {
          const p = cursorAt(t, id, clips, stop);
          if (!p.vis) return null;
          return (
            <div key={id} style={{ position: 'absolute', left: p.x, top: p.y }}>
              {p.carry && (
                <div style={{ position: 'absolute', left: -6, top: -18, width: Math.min(240, cx(p.carry.b) - cx(p.carry.a)), height: ROWS[p.carry.tr][2] - 10, borderRadius: 5, background: CLIP_COL[p.carry.tr], opacity: 0.88, boxShadow: `0 12px 28px rgba(0,0,0,.5), 0 0 0 2px ${cu.color}`, fontFamily: ZH, fontSize: 13.5, color: '#fff', padding: '0 8px', lineHeight: `${ROWS[p.carry.tr][2] - 10}px`, whiteSpace: 'nowrap', overflow: 'hidden', boxSizing: 'border-box' }}>{p.carry.s}</div>
              )}
              <Arrow color={cu.color} label={t >= stop ? '已暂停' : cu.name} gray={gray} />
            </div>
          );
        })}
        {t >= userAt && (
          <div style={{ position: 'absolute', left: ux, top: uy, transform: `scale(${press})` }}>
            {ring > 0 && ring < 1 && <div style={{ position: 'absolute', left: -40 * ring, top: -40 * ring, width: 80 * ring, height: 80 * ring, borderRadius: '50%', border: `3px solid rgba(255,255,255,${1 - ring})` }} />}
            <Arrow color="#ffffff" label="你" />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** sfx cues for the workbench scene: a soft tick per landed clip (thinned), whoosh on entry, click on stop */
export const workbenchCues = (grow: number, stop: number): [number, string, number][] => {
  const cues: [number, string, number][] = [[grow - 0.6, 'whoosh', 0.1], [stop, 'mouse-click', 0.2]];
  buildClips(grow).filter((c) => c.by !== 0).forEach((c, i) => { if (i % 2 === 0) cues.push([c.at, i % 4 === 0 ? 'card-place' : 'tick', 0.06]); });
  return cues;
};
````

## `examples/d1127/fx3.tsx`

````tsx
// Alternative openings for 「普通模型剪出来就是一坨……」 (0 – 2.14 s). Word times: 普通 0 · 模型 0.56 · 剪出来 0.9 · 就是 1.28 · 一坨 1.5 · …… 1.68
import React from 'react';
import { AbsoluteFill, HtmlInCanvas, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { chromaticAberration } from '@remotion/effects/chromatic-aberration';
import { pixelate } from '@remotion/effects/pixelate';
import { EIO, EO, fx, lerp, pop, shake } from './kit/core';
import { CREAM, OR, OR2, Pill, ZH } from './kit/sky';
import { MessPlayer } from './d1127fx';
import { MB } from './fx2';
import { BlandPlayer } from './fx4';

const sf = (p: string) => staticFile(p);

/** B · 对比钩子: one-click mess (left) vs. a real finished episode (right); the left one glitches out on 「一坨」 */
export const SplitHook: React.FC<{ t: number; kind?: 'mess' | 'tech' | 'ppt' }> = ({ t, kind = 'mess' }) => {
  const inL = fx(t, -0.05, 0.5), inR = fx(t, 0.2, 0.5);
  const g = fx(t, 1.5, 0.4);
  const ca = t >= 1.5 ? 24 * (1 - fx(t, 1.5, 0.7)) : 0;
  const sx = shake(t, 1.5, 0.5, 14);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: inL, transform: `translateX(${(1 - inL) * -320 + sx}px)`, filter: g > 0 ? `grayscale(${g * 0.75}) brightness(${1 - g * 0.3})` : undefined }}>
        <HtmlInCanvas width={1920} height={1080} effects={ca > 0.3 ? [chromaticAberration({ amount: ca, angle: 0 })] : []}>
          <AbsoluteFill>{kind === 'mess' ? <MessPlayer t={t} at={-0.5} x={80} y={230} w={820} /> : <BlandPlayer t={t} kind={kind} x={80} y={230} w={820} />}</AbsoluteFill>
        </HtmlInCanvas>
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 1010, top: 230, opacity: inR, transform: `translateX(${(1 - inR) * 320}px) perspective(1700px) rotateY(-5deg)` }}>
        <div style={{ width: 820, padding: 8, borderRadius: 20, background: 'rgba(255,255,255,.94)', boxShadow: `0 40px 90px rgba(4,14,36,.55), 0 0 ${60 * g}px rgba(255,140,70,${0.8 * g})` }}>
          <div style={{ width: 804, height: 452, borderRadius: 13, overflow: 'hidden', position: 'relative', background: '#000' }}>
            <Sequence from={-12} layout="none"><OffthreadVideo src={sf('past/p6.mp4')} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></Sequence>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 90, top: 140, transform: `scale(${pop(t, 0.5)})`, transformOrigin: 'left center' }}>
        <Pill glass size={34}>普通模型 · 一键成片</Pill>
      </div>
      <div style={{ position: 'absolute', left: 1020, top: 140, transform: `scale(${pop(t, 0.9)})`, transformOrigin: 'left center' }}>
        <Pill icon="star" size={34}>我 + AI 一起剪</Pill>
      </div>
      <div style={{ position: 'absolute', left: 905, top: 400, width: 110, height: 110, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'rgba(10,28,60,.85)', border: '2px solid rgba(255,255,255,.4)', fontFamily: ZH, fontWeight: 900, fontSize: 40, color: '#fff', transform: `scale(${pop(t, 0.35)})` }}>VS</div>
      {t >= 1.5 && (
        <div style={{ position: 'absolute', left: 400, top: 340, width: 190, height: 190, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#ff6a4d,#e8401f)', boxShadow: '0 18px 50px rgba(232,64,31,.55)', color: '#fff', fontSize: 130, fontWeight: 900, fontFamily: ZH, lineHeight: 1, transform: `scale(${pop(t, 1.52)}) rotate(-8deg)` }}>✕</div>
      )}
      {t >= 1.75 && (
        <div style={{ position: 'absolute', left: 1560, top: 610, transform: `scale(${pop(t, 1.78)}) rotate(-5deg)` }}>
          <Pill icon="check" size={36}>有你的风格</Pill>
        </div>
      )}
      <div style={{ position: 'absolute', left: 90, top: 790, fontFamily: ZH, fontSize: 18, color: CREAM, opacity: 0.8 }}>* 左：示意　右：往期成片</div>
    </AbsoluteFill>
  );
};

/** C · 大字打码: kinetic type, the crude word gets auto-mosaicked (pixelate effect) */
const Words: React.FC<{ t: number }> = ({ t }) => {
  const a = fx(t, 0.0, 0.32, EO);
  const up = fx(t, 0.88, 0.4, EIO);
  const b = fx(t, 0.9, 0.3, EO);
  return (
    <AbsoluteFill style={{ alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: lerp(330, 150, up), width: 1920, textAlign: 'center', fontFamily: ZH, fontWeight: 900, fontSize: lerp(200, 120, up), color: '#fff', letterSpacing: 10, opacity: Math.min(1, a * 2), transform: `scale(${lerp(2.4, 1, a)})`, textShadow: '0 16px 60px rgba(4,12,30,.55)' }}>普通模型</div>
      {t >= 0.9 && (
        <div style={{ position: 'absolute', top: 330, width: 1920, textAlign: 'center', fontFamily: ZH, fontWeight: 900, fontSize: 110, color: CREAM, letterSpacing: 8, opacity: b, transform: `translateX(${(1 - b) * 260}px)`, textShadow: '0 12px 40px rgba(4,12,30,.5)' }}>剪出来就是</div>
      )}
    </AbsoluteFill>
  );
};
export const TypoHook: React.FC<{ t: number }> = ({ t }) => {
  const c = fx(t, 1.5, 0.22, EO);
  const block = t < 1.58 ? 0 : lerp(6, 58, fx(t, 1.58, 0.16));
  const dots = Math.max(0, Math.min(6, Math.floor((t - 1.72) * 14)));
  return (
    <AbsoluteFill>
      <MB samples={6} render={(tt) => <Words t={tt} />} />
      {t >= 1.5 && (
        <AbsoluteFill>
          <HtmlInCanvas width={1920} height={1080} effects={block > 1 ? [pixelate({ blockSize: block })] : []}>
            <AbsoluteFill>
              <div style={{ position: 'absolute', top: 470, width: 1920, textAlign: 'center' }}>
                <span style={{ display: 'inline-block', fontFamily: ZH, fontWeight: 900, fontSize: 240, lineHeight: 1.1, background: `linear-gradient(135deg, ${OR2}, ${OR})`, WebkitBackgroundClip: 'text', color: 'transparent', transform: `scale(${lerp(1.8, 1, c)})`, opacity: c }}>一坨</span>
              </div>
            </AbsoluteFill>
          </HtmlInCanvas>
        </AbsoluteFill>
      )}
      {t >= 1.72 && (
        <div style={{ position: 'absolute', left: 1290, top: 600, fontFamily: ZH, fontWeight: 900, fontSize: 90, color: '#fff' }}>{'……'.slice(0, Math.ceil(dots / 3))}</div>
      )}
      {t >= 1.75 && (
        <div style={{ position: 'absolute', left: 1240, top: 500, transform: `scale(${pop(t, 1.75)}) rotate(6deg)` }}>
          <Pill glass size={28}>已自动打码</Pill>
        </div>
      )}
    </AbsoluteFill>
  );
};
````

## `examples/d1127/fx4.tsx`

````tsx
// The "ordinary model" output for the opening, made to look bland-but-familiar (the AI 味 everyone has scrolled past).
import React from 'react';
import { fx } from './kit/core';

const YAHEI = '"Microsoft YaHei","SimHei",sans-serif'; // default system font = template look

const PlayerChrome: React.FC<{ t: number; x: number; y: number; w: number; name: string; children: React.ReactNode }> = ({ t, x, y, w, name, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'perspective(1700px) rotateY(5deg)' }}>
    <div style={{ width: w, padding: 10, borderRadius: 20, background: '#0d0f14', boxShadow: '0 30px 80px rgba(4,12,30,.6)', border: '1px solid rgba(255,255,255,.12)' }}>
      <div style={{ width: w - 20, height: (w - 20) * 0.5625, position: 'relative', overflow: 'hidden', borderRadius: 12 }}>{children}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 8px 4px' }}>
        <div style={{ width: 0, height: 0, borderTop: '9px solid transparent', borderBottom: '9px solid transparent', borderLeft: '14px solid #aaa' }} />
        <div style={{ fontFamily: '"Segoe UI",sans-serif', fontSize: 19, color: '#bbb' }}>{name}</div>
        <div style={{ flex: 1, height: 6, borderRadius: 3, background: '#333', overflow: 'hidden' }}>
          <div style={{ width: `${Math.min(100, 8 + t * 9)}%`, height: '100%', background: '#888' }} />
        </div>
      </div>
    </div>
  </div>
);

/** 科技蓝模板: particles, wireframe globe, centred glow title, word-by-word yellow auto-captions */
const TechBlue: React.FC<{ t: number; W: number }> = ({ t, W }) => {
  const H = W * 0.5625;
  const words = ['人工智能', '正在', '深刻', '改变', '我们的', '生活'];
  const wi = Math.max(0, Math.min(words.length - 1, Math.floor((t + 0.3) / 0.36)));
  const sweep = ((t * 0.8) % 1.4) - 0.2;
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, #1d5fd6 0%, #0a2a78 45%, #04113a 100%)' }}>
      <div style={{ position: 'absolute', left: -200, right: -200, bottom: -40, height: H * 0.55, transform: 'perspective(400px) rotateX(62deg)', backgroundImage: 'linear-gradient(rgba(90,180,255,.45) 1px, transparent 1px), linear-gradient(90deg, rgba(90,180,255,.45) 1px, transparent 1px)', backgroundSize: '48px 48px', backgroundPosition: `0 ${(t * 40) % 48}px` }} />
      {Array.from({ length: 40 }, (_, i) => {
        const px = (i * 137.5) % W;
        const py = ((i * 71.3) % H + t * (10 + (i % 5) * 6)) % H;
        return <div key={i} style={{ position: 'absolute', left: px, top: H - py, width: 3 + (i % 3), height: 3 + (i % 3), borderRadius: '50%', background: 'rgba(140,210,255,.8)', boxShadow: '0 0 8px rgba(140,210,255,.9)' }} />;
      })}
      <svg width="220" height="220" viewBox="-110 -110 220 220" style={{ position: 'absolute', left: W / 2 - 110, top: H * 0.3 - 40, opacity: 0.55 }}>
        <circle r="100" fill="none" stroke="#7cc8ff" strokeWidth="1.5" />
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const a = ((t * 0.6 + k / 6) % 1) * Math.PI;
          return <ellipse key={k} rx={Math.abs(Math.cos(a)) * 100} ry="100" fill="none" stroke="#7cc8ff" strokeWidth="1" />;
        })}
        {[-60, -30, 0, 30, 60].map((y) => <ellipse key={y} cy={y} rx={Math.sqrt(10000 - y * y)} ry={Math.sqrt(10000 - y * y) * 0.18} fill="none" stroke="#7cc8ff" strokeWidth="1" />)}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.2, textAlign: 'center', fontFamily: YAHEI, fontWeight: 700, fontSize: 64, color: '#fff', letterSpacing: 4, textShadow: '0 0 18px rgba(80,170,255,.95), 0 0 40px rgba(80,170,255,.6)', transform: `scale(${1 + t * 0.02})` }}>
        AI 剪辑 · 改变未来
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(100deg, transparent ${sweep * 100 - 8}%, rgba(255,255,255,.55) ${sweep * 100}%, transparent ${sweep * 100 + 8}%)`, mixBlendMode: 'overlay' }} />
      </div>
      <div style={{ position: 'absolute', left: 16, top: 12, fontFamily: YAHEI, fontSize: 18, color: 'rgba(255,255,255,.55)' }}>AI科技说</div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', fontFamily: YAHEI, fontWeight: 900, fontSize: 40 }}>
        {words.map((w, i) => (
          <span key={i} style={{ display: 'inline-block', margin: '0 4px', color: i === wi ? '#ffe600' : '#fff', WebkitTextStroke: '1.5px #000', transform: `scale(${i === wi ? 1.18 : 1})`, opacity: i <= wi ? 1 : 0 }}>{w}</span>
        ))}
      </div>
    </div>
  );
};

/** 图文幻灯片: blue header, clip-art, bullets flying in one by one, page number — the text-to-video look */
const PptSlide: React.FC<{ t: number }> = ({ t }) => {
  const items = ['① 高效便捷', '② 智能识别', '③ 一键生成'];
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#f4f6fa', fontFamily: YAHEI }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 92, background: 'linear-gradient(90deg,#1e63d6,#3a8bff)', color: '#fff', fontSize: 40, fontWeight: 700, lineHeight: '92px', paddingLeft: 36 }}>AI 剪辑的三大优势</div>
      <div style={{ position: 'absolute', left: 60, top: 150, width: 210, height: 210, borderRadius: 30, background: 'linear-gradient(135deg,#6fb1ff,#2a6be0)', display: 'grid', placeItems: 'center', fontSize: 110 }}>💡</div>
      {items.map((s, i) => {
        const p = fx(t, -0.3 + i * 0.45, 0.4);
        return <div key={i} style={{ position: 'absolute', left: 330 + (1 - p) * -260, top: 160 + i * 72, opacity: p, fontSize: 40, color: '#222', fontWeight: 700 }}>{s}</div>;
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center' }}>
        <span style={{ padding: '4px 14px', background: 'rgba(0,0,0,.75)', color: '#fff', fontSize: 28 }}>AI 剪辑具有高效便捷等优势</span>
      </div>
      <div style={{ position: 'absolute', right: 24, top: 104, fontSize: 20, color: '#888' }}>3 / 12</div>
    </div>
  );
};

export const BlandPlayer: React.FC<{ t: number; kind: 'tech' | 'ppt'; x: number; y: number; w: number }> = ({ t, kind, x, y, w }) => (
  <PlayerChrome t={t} x={x} y={y} w={w} name={kind === 'tech' ? 'AI一键成片_科技风模板.mp4' : 'AI图文成片_第3页.mp4'}>
    {kind === 'tech' ? <TechBlue t={t} W={w - 20} /> : <PptSlide t={t} />}
  </PlayerChrome>
);
````

## `public/sfx/` 音效清单（CC0）

- `camera-flash.wav`
- `card-place.wav`
- `error.wav`
- `glitch-2.wav`
- `hit.wav`
- `impact.wav`
- `marker.wav`
- `mouse-click.wav`
- `notify.wav`
- `pop.wav`
- `scroll.wav`
- `sparkle.wav`
- `stamp.wav`
- `success.wav`
- `swish.wav`
- `swoosh.wav`
- `tick.wav`
- `typing.wav`
- `whip.wav`
- `whoosh-2.wav`
- `whoosh-long.wav`
- `whoosh.wav`

来源与下载链接见 `public/sfx/CREDITS.md`。
