# 动效目录（自动生成）

## 效果类型（type）与参数（props）

### 视频轨 video

**clip** — 视频片段
- volume: 数字 0~2 — 音量
- fit: "cover"(铺满裁切) | "contain"(完整显示) — 填充方式

### 音频轨 audio

**audioClip** — 音频片段
- volume: 数字 0~2 — 音量
- fadeIn: 数字 0~10 秒 — 淡入
- fadeOut: 数字 0~10 秒 — 淡出
- duck: true/false — 自动闪避（说话时变小）
- duckLevel: 数字 0~1 — 闪避时的音量比例

### sfx

**sfx** — 音效
- sound: "pop"(弹出（关键词、胶囊弹出）) | "pop-soft"(轻弹（小元素、标签出现）) | "bubble"(气泡（卡片、气泡冒出来）) | "pop-2"(弹入（元素弹入画面）) | "ding"(叮（重点结论、灵光一闪）) | "hit"(重击（急推、重点放大）) | "impact"(冲击（震撼数据、标题砸入）) | "boom"(低频爆（大揭晓、重磅消息）) | "whoosh"(呼啸（图片飞入、章节切换）) | "whoosh-2"(呼啸 2（大一点的元素飞过）) | "swoosh"(快扫（小卡片滑入）) | "whoosh-long"(长转场（大转场、换场景）) | "chop"(快切（快速切换、甩镜）) | "riser"(上升蓄力（揭晓之前的铺垫）) | "riser-short"(短蓄力（短一点的铺垫）) | "swipe-up"(上滑（图表、数字升起）) | "swipe-down"(下滑（元素收起、下降）) | "glitch"(故障（故障转场、科技感）) | "glitch-2"(电子噪声（电脑、数据、黑客感）) | "rewind"(倒带（回到过去、回顾）) | "click"(点击（按钮、选择）) | "tick"(滴答（标注、小提示）) | "typing"(打字（AI 对话框打字、键盘输入）) | "typing-digital"(电子打字（数据显示、终端输出）) | "notify"(通知（评论、消息弹出）) | "question"(疑问（提问、悬念）) | "error"(错误（反例、打叉）) | "switch"(开关（切换、对比）) | "scroll"(滚动（列表、页面滚动）) | "counter"(数字滚动（数字跳动）) | "chime"(提示音（小结、提示）) | "success"(完成（做成了、结论成立）) | "sparkle"(清脆（亮点、价格、收益）) | "bong"(低音提示（轻提示、换一条）) | "correct"(答对（答对了、说对了）) | "tada"(当当当（揭晓、完成、隆重登场）) | "cash-register"(收银机（赚钱、成交、价格）) | "coin-drop"(硬币掉落（花钱、省钱、一块钱）) | "coins-handle"(一把硬币（零钱、收益）) | "chips-stack"(筹码（下注、加码）) | "jingle-pizzi"(俏皮小调（轻松收尾、小结）) | "jingle-steel"(钢鼓小调（轻快收尾）) | "jingle-hit"(管弦重音（重点落定）) | "record-scratch"(唱片急停（等等？画风突变、反转）) | "boing"(弹簧（弹起来、蹦出来）) | "slide-up"(滑哨上升（升上去、飙升）) | "slide-down"(滑哨下降（掉下去、暴跌）) | "rimshot"(冷笑话鼓点（梗、冷笑话（ba-dum-tss））) | "sad-trombone"(失败长号（翻车、失败、惨）) | "crowd-wow"(观众「哇」（惊人数据、厉害）) | "crowd-ooh"(观众「哦~」（意味深长、懂了）) | "crowd-laugh"(观众笑（笑点）) | "applause"(掌声（成功、致敬）) | "gasp"(倒吸一口气（震惊、不敢相信）) | "crickets"(冷场蟋蟀（尴尬、没人理）) | "buzzer"(答错蜂鸣（错了、不对）) | "censor-beep"(消音哔（不能说的、打码）) | "clown-horn"(喇叭（滑稽、搞笑）) | "cartoon-slip"(滑倒（失误、摔跤）) | "magic"(魔法闪光（变出来、神奇）) | "cartoon-pop"(卡通啵（冒出来、蹦出来）) | "soft-pop"(软泡泡（小元素轻轻出现）) | "shutter"(拍照快门（截图、照片、定格）) | "camera-flash"(闪光灯（拍照、曝光）) | "page-turn"(翻页（下一页、文件、报告）) | "book-flip"(翻书（书、资料）) | "paper-crumple"(揉纸（作废、扔掉）) | "stamp"(盖章（定了、认证、批准）) | "pen-scribble"(写字（手写、记笔记）) | "marker"(马克笔画圈（圈重点、标注）) | "mouse-click"(鼠标点击（点按钮、操作电脑）) | "key-enter"(回车键（发送、确认）) | "phone-vibrate"(手机震动（来消息、来电）) | "card-slide"(卡片滑入（卡片、图片滑进来）) | "card-place"(卡片落下（卡片放下、摆出来）) | "dice-throw"(掷骰子（运气、随机、赌一把）) | "glass-break"(玻璃碎（破灭、打碎）) | "zipper"(拉链（闭嘴、打包）) | "light-switch"(开灯（开关、灵光一闪）) | "door-slam"(摔门（关门、拒绝）) | "printer"(小票打印（账单、清单）) | "scanner"(扫码（扫码、支付）) | "calculator"(计算器（算账、计算）) | "typewriter-ding"(打字机铃（写完一行、结论）) | "desk-bell"(前台铃（叮！下一位、有请）) | "doorbell"(门铃（有人来了）) | "elevator-ding"(电梯到达（到了、下一站）) | "water-drop"(水滴（一点点、滴）) | "cork-pop"(开香槟（庆祝、开启）) | "balloon-pop"(气球爆（泡沫破裂）) | "whip"(鞭子（甩出来、快速切换）) | "fist"(出拳（打脸、一击）) | "thud"(重物落地（砸下来、落定）) | "wood-knock"(敲木头（敲一下、提醒）) | "metal-hit"(金属撞击（硬核、铁证）) | "bell-hit"(钟声（敲钟、警钟）) | "clock-tick"(时钟滴答（时间流逝、倒计时）) | "heartbeat"(心跳（紧张、关键时刻）) | "swish"(挥动（快速划过）) | "cloth-whoosh"(布料甩动（揭开、换装）) | "drumroll"(鼓点滚奏（揭晓之前）) | "cymbal"(镲片（揭晓、亮相）) | "reverse-cymbal"(反向镲（吸进去的蓄力、转场前）) | "gong"(锣（开场、宣布）) | "braam"(电影号角（大片感、重磅）) | "suspense"(悬疑（不对劲、悬念）) | "explosion"(爆炸（爆了、炸裂）) | "tv-static"(电视雪花（信号中断、回忆）) | "glitch-3"(数字故障（出 bug、卡住）) | "zap"(电流（触电、闪一下）) | "countdown"(倒计时（3、2、1）) | "power-up"(能量上升（升级、增强）) | "power-down"(能量下降（降级、失效）) | "force-field"(科技护盾（科技感、防护）) — 音效
- volume: 数字 0~2 — 音量
- rate: 数字 0.5~2 — 音调 / 速度（1 = 原样，大于 1 更高更快）

### 字幕轨 sub

**subtitle** — 字幕
- text: 文本 — 字幕文字

### 镜头轨 camera（作用在视频画面上，同一时间只生效一个）

**zoom** — 推拉镜头
- from: 数字 1~3 — 起始缩放
- to: 数字 1~3 — 目标缩放
- focusX: 数字 0~100 % — 焦点 X
- focusY: 数字 0~100 % — 焦点 Y
- mode: "ramp"(快速推到位后保持) | "linear"(全程缓慢运动) — 运动方式
- rampSec: 数字 0.1~3 秒 — 推进时长
- returnOut: true/false — 结束时回到原样

**pan** — 平移镜头
- scale: 数字 1.05~2.5 — 放大倍数
- direction: "left"(向左) | "right"(向右) | "up"(向上) | "down"(向下) — 方向

**shake** — 镜头抖动
- intensity: 数字 1~40 — 强度
- zoom: 数字 1~1.5 — 同时放大

**pip** — 画中画
- corner: "br"(右下) | "bl"(左下) | "tr"(右上) | "tl"(左上) — 位置
- size: 数字 15~60 % — 大小
- shape: "rounded"(圆角) | "circle"(圆形) | "square"(直角) — 形状
- bgColor: 颜色 "#RRGGBB" — 背景色
- bgImage: 图片素材 id 或文件名 — 背景图

**split** — 分屏
- side: "left"(左/上) | "right"(右/下) — 视频在
- ratio: 数字 20~80 % — 视频占比
- image: 图片素材 id 或文件名 — 另一侧图片
- bgColor: 颜色 "#RRGGBB" — 另一侧底色

**crash** — 急推特写
- to: 数字 1.1~4 — 推到
- focusX: 数字 0~100 % — 焦点 X
- focusY: 数字 0~100 % — 焦点 Y
- punchSec: 数字 0.05~1 秒 — 急推时长
- overshoot: true/false — 过冲回弹
- returnOut: true/false — 结束时拉回

**whip** — 甩镜
- direction: "left"(向左甩) | "right"(向右甩) — 方向
- blur: 数字 0~80 — 动态模糊

**tilt3d** — 3D 侧立
- side: "right"(右近左远) | "left"(左近右远) — 近的一侧
- angle: 数字 5~70 ° — 侧转角度
- tiltX: 数字 -30~30 ° — 俯仰角度
- scale: 数字 0.4~1.2 — 缩放

**orbit** — 环绕
- angle: 数字 2~40 ° — 环绕角度

**jumpcut** — 跳切推近
- steps: 数字 2~5 — 级数
- to: 数字 1.1~3 — 最终放大
- focusX: 数字 0~100 % — 焦点 X
- focusY: 数字 0~100 % — 焦点 Y

**freeze** — 定格
- label: 文本 — 定格标签
- color: 颜色 "#RRGGBB" — 标签颜色
- labelX: 数字 0~90 % — 标签 X
- labelY: 数字 0~90 % — 标签 Y
- desaturate: true/false — 变黑白
- zoom: 数字 1~1.4 — 轻推

### 动效轨 fx1、fx2、fx3…（数字大的在上层；同一时间重叠的动效会自动分到不同轨道，不够时自动加轨）

**transition** — 转场
- style: "wipe"(色块划过) | "flash"(白闪) | "flashTriple"(三连白闪) | "circle"(圆形遮罩) | "iris"(光圈（可定圆心）) | "blur"(模糊过渡) | "zoomBurst"(推进流白) | "stripes"(条纹划过) | "blinds"(百叶窗) | "barnDoor"(对开门) | "pushUp"(底边上推) | "inkBleed"(墨渗) | "glitchTear"(故障撕裂) | "mosaic"(瓦片翻转) | "lineCarry"(线条接力) — 样式
- color: 颜色 "#RRGGBB" — 颜色
- color2: 颜色 "#RRGGBB" — 第二颜色（百叶窗/瓦片）
- x: 数字 0~100 % — 光圈圆心 X
- y: 数字 0~100 % — 光圈圆心 Y

**text** — 文字
- text: 文本 — 文字（空格分词，【】标重点）
- style: "blurSlide"(逐词虚焦浮现) | "marker"(马克笔划重点) | "typewriter"(打字机) | "slotCycle"(词槽轮换) | "outlineFill"(空心字填色) | "leadZoom"(首词放大集结) | "flyingWords"(关键词飞入) | "scramble"(乱码解码) | "gradientSweep"(渐变扫光) | "splitStagger"(逐字裂升) | "letterDrop"(字符坠落弹跳) | "beatPulse"(节拍脉冲) | "converge"(双词对撞合拢) | "titleDemote"(大标题降为角标) | "paperCard"(纸面标题卡) | "slam"(重击砸入) | "riso"(套印错位冲击) | "letterspace"(字距收拢显影) | "braceExpand"(花括号展开) — 动效风格
- words: 文本 — 轮换词（仅词槽轮换，用 | 分隔）
- sub: 文本 — 副标题
- subColor: 颜色 "#RRGGBB" — 副标题颜色
- size: 数字 24~320 — 字号
- color: 颜色 "#RRGGBB" — 文字颜色
- accent: 颜色 "#RRGGBB" — 重点色
- font: "sans"(黑体) | "serif"(宋体/衬线) | "mono"(等宽) — 字体
- weight: "400"(常规) | "600"(中粗) | "800"(粗) | "900"(特粗) — 字重
- align: "center"(居中) | "left"(左对齐) — 对齐
- x: 数字 0~100 % — 位置 X
- y: 数字 0~100 % — 位置 Y
- bg: "none"(无（叠在画面上）) | "pill"(黑色胶囊) | "card"(白色卡片) | "paper"(全屏纸面) | "dark"(全屏暗场) — 背景
- speed: 数字 0.3~3 — 速度
- joinSpaces: true/false — 词之间留空格
- pill: true/false — 词槽用胶囊底
- italicAccent: true/false — 重点词斜体
- shadow: true/false — 文字阴影
- beatSec: 数字 0.2~2 秒 — 节拍间隔（仅节拍脉冲）
- exitSec: 数字 0~1.5 秒 — 淡出时长

**spotlight** — 聚光灯
- mode: "focus"(收拢到目标) | "sweep"(从左扫到右) — 方式
- x: 数字 0~100 % — 光心 X
- y: 数字 0~100 % — 光心 Y
- radius: 数字 4~60 % — 光圈大小
- darkness: 数字 0.2~1 — 周围暗度

**sheen** — 扫光
- x: 数字 0~100 % — 中心 X
- y: 数字 0~100 % — 中心 Y
- w: 数字 2~100 % — 宽
- h: 数字 2~100 % — 高
- angle: 数字 0~180 ° — 角度
- repeat: 数字 1~6 — 次数
- radius: 数字 0~200 — 圆角
- color: 颜色 "#RRGGBB" — 光的颜色

**reticle** — 准星锁定
- x: 数字 0~100 % — 中心 X
- y: 数字 0~100 % — 中心 Y
- w: 数字 2~100 % — 宽
- h: 数字 2~100 % — 高
- label: 文本 — 标签文字
- color: 颜色 "#RRGGBB" — 颜色
- crosshair: true/false — 中心十字

**scanline** — 扫描线
- color: 颜色 "#RRGGBB" — 颜色
- trail: true/false — 拖尾
- tint: true/false — 扫过处着色

**ripple** — 波纹
- x: 数字 0~100 % — 中心 X
- y: 数字 0~100 % — 中心 Y
- size: 数字 5~100 % — 扩散范围
- count: 数字 1~8 — 圈数
- periodSec: 数字 0.4~4 秒 — 周期
- color: 颜色 "#RRGGBB" — 颜色
- filled: true/false — 填充

**frameSnap** — 品牌画框
- color: 颜色 "#RRGGBB" — 颜色
- thickness: 数字 1~12 % — 粗细
- radius: 数字 0~120 — 内圆角

**ambient** — 氛围背景
- style: "aurora"(极光柔焦（浅底）) | "orbs"(暗场光斑) — 样式
- base: 颜色 "#RRGGBB" — 底色
- c1: 颜色 "#RRGGBB" — 颜色 1
- c2: 颜色 "#RRGGBB" — 颜色 2
- c3: 颜色 "#RRGGBB" — 颜色 3
- opacity: 数字 0.1~1 — 不透明度

**quadSplit** — 四宫格
- img1: 图片素材 id 或文件名 — 左上
- img2: 图片素材 id 或文件名 — 右上
- img3: 图片素材 id 或文件名 — 左下
- img4: 图片素材 id 或文件名 — 右下
- stagger: true/false — 依次闪现
- gap: 数字 0~5 % — 间隙
- radius: 数字 0~60 — 圆角
- bgColor: 颜色 "#RRGGBB" — 底色

**parallax** — 分层视差
- bg: 图片素材 id 或文件名 — 远景（铺满）
- mid: 图片素材 id 或文件名 — 中景（透明PNG）
- fg: 图片素材 id 或文件名 — 近景（透明PNG）
- direction: "left"(向左) | "right"(向右) — 方向
- amount: 数字 2~20 % — 移动幅度

**focus** — 聚焦模糊
- blur: 数字 2~40 — 模糊程度
- dim: 数字 0~0.9 — 蒙版浓度
- color: "white"(白（浅色画面）) | "black"(黑（深色画面）) — 蒙版颜色
- inSec: 数字 0.05~1.5 秒 — 模糊过渡时长

**chapterTag** — 章节角标
- num: 文本 — 序号
- label: 文本 — 章节名
- position: "tl"(左上) | "tr"(右上) — 位置
- color: 颜色 "#RRGGBB" — 底色
- scale: 数字 0.5~2 — 大小

**agenda** — 章节目录卡
- items: 文本 — 全部章节（每行一个）
- current: 数字 1~20 — 当前是第几章
- accent: 颜色 "#RRGGBB" — 序号颜色
- y: 数字 10~90 % — 高度位置
- scale: 数字 0.4~1.6 — 大小

**promptBox** — AI 对话框打字
- text: 文本 — 要打出来的话
- placeholder: 文本 — 空白时的提示语
- cps: 数字 3~40 — 打字速度（字/秒）
- theme: "light"(浅色) | "dark"(深色) — 样式
- accent: 颜色 "#RRGGBB" — 光标颜色
- x: 数字 0~100 % — 水平位置
- y: 数字 0~100 % — 垂直位置
- w: 数字 5~100 % — 宽度

**quoteCards** — 评论卡
- title: 文本 — 标题
- data: 文本 — 评论（每行：原话|作者|点赞数）
- dark: true/false — 深色卡片
- x: 数字 0~100 % — 水平位置
- y: 数字 0~100 % — 垂直位置
- w: 数字 5~100 % — 宽度

**gauge** — 仪表盘
- title: 文本 — 标题
- label: 文本 — 读数说明
- min: 数字 -1000~1000 — 最小值
- max: 数字 -1000~100000 — 最大值
- value: 数字 -1000~100000 — 读数
- decimals: 数字 0~3 — 小数位
- unit: 文本 — 单位
- selftest: true/false — 先满弧自检再回落
- color: 颜色 "#RRGGBB" — 主色
- card: true/false — 白色卡片底
- animSec: 数字 0.2~4 秒 — 动画时长
- x: 数字 0~100 % — 水平位置
- y: 数字 0~100 % — 垂直位置
- w: 数字 5~100 % — 宽度

**beforeAfter** — 前后对比拉杆
- before: 图片素材 id 或文件名 — 之前（左）
- after: 图片素材 id 或文件名 — 之后（右）
- beforeLabel: 文本 — 左标签
- afterLabel: 文本 — 右标签
- final: 数字 0~100 % — 拉杆停在
- aspect: 数字 30~150 % — 高宽比
- x: 数字 0~100 % — 水平位置
- y: 数字 0~100 % — 垂直位置
- w: 数字 5~100 % — 宽度

**timelineTravel** — 时间轴横移
- data: 文本 — 节点（每行：时间,事件）
- color: 颜色 "#RRGGBB" — 高亮色
- ink: 颜色 "#RRGGBB" — 文字颜色
- bg: 文本 — 背景色（留空=透明）
- y: 数字 10~90 % — 高度位置

**liveLine** — 实时走势线
- label: 文本 — 名称
- from: 数字 -100000~100000 — 起始值
- to: 数字 -100000~100000 — 结束值
- volatility: 数字 0~2 — 波动
- decimals: 数字 0~3 — 小数位
- unit: 文本 — 单位
- color: 颜色 "#RRGGBB" — 线条颜色
- card: true/false — 白色卡片底
- x: 数字 0~100 % — 水平位置
- y: 数字 0~100 % — 垂直位置
- w: 数字 5~100 % — 宽度

**lowerThird** — 信息条
- title: 文本 — 主标题
- subtitle: 文本 — 副标题
- color: 颜色 "#RRGGBB" — 强调色
- position: "bl"(左下) | "br"(右下) | "tl"(左上) | "tr"(右上) — 位置
- scale: 数字 0.5~2 — 大小

**annotate** — 手绘标注
- shape: "circle"(圈出) | "underline"(下划线) | "arrow"(箭头) | "box"(方框) | "check"(对勾) | "cross"(叉) — 形状
- x: 数字 0~100 % — 中心 X
- y: 数字 0~100 % — 中心 Y
- w: 数字 2~100 % — 宽
- h: 数字 2~100 % — 高
- rotate: 数字 -180~180 ° — 旋转（箭头方向）
- color: 颜色 "#RRGGBB" — 颜色
- stroke: 数字 2~30 — 线宽
- drawSec: 数字 0.1~3 秒 — 画出时长

**backdrop** — 背景板
- color: 颜色 "#RRGGBB" — 颜色
- pattern: "none"(纯色) | "grid"(方格纸) | "dots"(点阵) | "lines"(横线本) — 纹理
- opacity: 数字 0.1~1 — 不透明度

**image** — 图片/视频贴片
- mediaId: 图片素材 id 或文件名 — 图片或视频
- volume: 数字 0~2 — 视频音量（0 = 静音）
- x: 数字 0~100 % — 水平位置
- y: 数字 0~100 % — 垂直位置
- w: 数字 5~100 % — 宽度
- enter: "pop"(弹出) | "fade"(淡入) | "slideUp"(从下滑入) | "slideLeft"(从左滑入) | "slideRight"(从右滑入) | "drop"(从上掉落) | "wipe"(擦除显现) | "attention"(求关注弹跳) | "none"(无) — 入场
- exit: "fade"(淡出) | "pop"(缩小消失) | "none"(无) — 出场
- kenBurns: 数字 0~0.4 — 缓慢放大
- float: true/false — 轻微浮动
- rotate: 数字 -30~30 ° — 旋转
- radius: 数字 0~80 — 圆角
- shadow: true/false — 阴影
- border: true/false — 白色相框
- caption: 文本 — 下方标签
- captionDark: true/false — 标签用黑底

**bar** — 柱状图
- data: 文本 — 数据（每行：标签,数值）
- horizontal: true/false — 横向条形
- highlightLast: true/false — 只高亮最后一个
- title: 文本 — 标题
- unit: 文本 — 单位
- color: 颜色 "#RRGGBB" — 主色
- card: true/false — 白色卡片底
- animSec: 数字 0.2~4 秒 — 动画时长
- x: 数字 0~100 % — 水平位置
- y: 数字 0~100 % — 垂直位置
- w: 数字 5~100 % — 宽度

**line** — 折线图
- data: 文本 — 数据（每行：标签,数值）
- area: true/false — 填充面积
- title: 文本 — 标题
- unit: 文本 — 单位
- color: 颜色 "#RRGGBB" — 主色
- card: true/false — 白色卡片底
- animSec: 数字 0.2~4 秒 — 动画时长
- x: 数字 0~100 % — 水平位置
- y: 数字 0~100 % — 垂直位置
- w: 数字 5~100 % — 宽度

**pie** — 饼图
- data: 文本 — 数据（每行：标签,数值[,颜色]）
- donut: true/false — 环形
- centerText: 文本 — 中心文字
- title: 文本 — 标题
- unit: 文本 — 单位
- color: 颜色 "#RRGGBB" — 主色
- card: true/false — 白色卡片底
- animSec: 数字 0.2~4 秒 — 动画时长
- x: 数字 0~100 % — 水平位置
- y: 数字 0~100 % — 垂直位置
- w: 数字 5~100 % — 宽度

**compare** — 对比柱
- leftLabel: 文本 — 左边名称
- leftValue: 数字 0~1000000 — 左边数值
- leftColor: 颜色 "#RRGGBB" — 左边颜色
- rightLabel: 文本 — 右边名称
- rightValue: 数字 0~1000000 — 右边数值
- rightColor: 颜色 "#RRGGBB" — 右边颜色
- decimals: 数字 0~3 — 小数位
- title: 文本 — 标题
- unit: 文本 — 单位
- card: true/false — 白色卡片底
- animSec: 数字 0.2~4 秒 — 动画时长
- x: 数字 0~100 % — 水平位置
- y: 数字 0~100 % — 垂直位置
- w: 数字 5~100 % — 宽度

**candles** — K线图
- data: 文本 — 数据（每行：开,高,低,收）
- upColor: 颜色 "#RRGGBB" — 涨的颜色
- downColor: 颜色 "#RRGGBB" — 跌的颜色
- title: 文本 — 标题
- card: true/false — 白色卡片底
- animSec: 数字 0.2~4 秒 — 动画时长
- x: 数字 0~100 % — 水平位置
- y: 数字 0~100 % — 垂直位置
- w: 数字 5~100 % — 宽度

**counter** — 数字跳动
- from: 数字 -1000000~1000000 — 起始值
- to: 数字 -1000000~1000000 — 目标值
- decimals: 数字 0~3 — 小数位
- prefix: 文本 — 前缀
- suffix: 文本 — 后缀
- label: 文本 — 说明文字
- size: 数字 40~400 — 字号
- color: 颜色 "#RRGGBB" — 主色
- card: true/false — 白色卡片底
- animSec: 数字 0.2~4 秒 — 动画时长
- x: 数字 0~100 % — 水平位置
- y: 数字 0~100 % — 垂直位置

**c-bg-checker-grid** — 黑白棋盘背景
- leftCorner: 文本 — 左上角英文栏目名
- rightCorner: 文本 — 右上角中文栏目名
- cellSize: 数字 16~80 — 棋盘格尺寸（px）
- drift: 数字 0~20 — 轻微缓慢漂移
- x: 数字 -50~150 % — 水平位置
- y: 数字 -50~150 % — 垂直位置
- scale: 数字 0.1~4 — 整体缩放
- opacity: 数字 0~1 — 不透明度

**c-bg-orange-gradient** — 橙色渐变背景
- glowIntensity: 数字 0~1 — 呼吸光强度（0~1）
- glowSpeed: 数字 0~3 — 呼吸频率
- vignette: 数字 0~1 — 暗角压边（0~1）
- x: 数字 -50~150 % — 水平位置
- y: 数字 -50~150 % — 垂直位置
- scale: 数字 0.1~4 — 整体缩放
- opacity: 数字 0~1 — 不透明度

**c-bg-sky-sunset** — 天空日落玻璃背景
- ribbedGlass: 数字 0~1 — 竖条纹玻璃强度（0~1）
- glowBreath: 数字 0~1 — 中心光晕呼吸幅度
- x: 数字 -50~150 % — 水平位置
- y: 数字 -50~150 % — 垂直位置
- scale: 数字 0.1~4 — 整体缩放
- opacity: 数字 0~1 — 不透明度

**c-checker-note** — 棋盘侧栏要点卡
- badge: 文本 — 顶部小标签
- title: 文本 — 核心关键词
- line1: 文本 — 要点 1
- line2: 文本 — 要点 2
- accent: 颜色 "#RRGGBB" — 撞色主题
- x: 数字 -50~150 % — 水平位置
- y: 数字 -50~150 % — 垂直位置
- scale: 数字 0.1~4 — 整体缩放
- opacity: 数字 0~1 — 不透明度

**c-checker-sticker** — 棋盘贴纸标签
- text: 文本 — 文字内容
- bg: 颜色 "#RRGGBB" — 底色
- fg: 颜色 "#RRGGBB" — 字色
- size: 数字 20~110 — 字号
- rot: 数字 -15~15 — 倾斜角度（度）
- x: 数字 -50~150 % — 水平位置
- y: 数字 -50~150 % — 垂直位置
- scale: 数字 0.1~4 — 整体缩放
- opacity: 数字 0~1 — 不透明度

**c-checker-tip** — 棋盘章节卡
- num: 文本 — 章节编号
- kicker: 文本 — 英文小标
- title: 文本 — 中文标题
- sub: 文本 — 补充说明（可选）
- accent: 颜色 "#RRGGBB" — 主题色
- x: 数字 -50~150 % — 水平位置
- y: 数字 -50~150 % — 垂直位置
- scale: 数字 0.1~4 — 整体缩放
- opacity: 数字 0~1 — 不透明度

**c-host-pip** — 人像平滑缩放停靠
- video: 图片素材 id 或文件名 — 人像视频素材
- heroX: 数字 10~95 — 开场/结尾 X（%）
- heroY: 数字 10~90 — 开场/结尾 Y（%）
- heroW: 数字 8~45 — 开场/结尾 宽度（%）
- dockX: 数字 5~95 — 停靠位置 X（%）
- dockY: 数字 5~95 — 停靠位置 Y（%）
- dockW: 数字 6~30 — 停靠宽度（%）
- shrinkAt: 数字 0~60 — 开始缩小秒数
- expandAt: 数字 10~600 — 结尾放大秒数
- animSec: 数字 0.2~2 — 缩放动画时长（秒）
- radius: 数字 0~40 — 圆角
- borderColor: 颜色 "#RRGGBB" — 边框颜色
- x: 数字 -50~150 % — 水平位置
- y: 数字 -50~150 % — 垂直位置
- scale: 数字 0.1~4 — 整体缩放
- opacity: 数字 0~1 — 不透明度

**c-jianying-swarm** — 剪映多光标飞轨
- viewMode: "实景照片贴屏"(实景照片贴屏) | "3D斜拍视角"(3D斜拍视角) | "正面全屏（绿幕贴屏用）"(正面全屏（绿幕贴屏用）) — 镜头模式
- screenImg: 图片素材 id 或文件名 — 真实剪映全屏截图（必填最真实）
- deskPhoto: 图片素材 id 或文件名 — 实景桌面/显示器照片（实景模式用）
- screenCorners: 文本 — 显示器屏幕四角 % (左上;右上;右下;左下)
- calibrate: true/false — 显示四角校准十字（调坐标时打开）
- speed: 数字 0.5~2.5 — 飞入节奏倍速
- cursorCount: 数字 4~18 — 协作光标数量
- showLines: true/false — 显示彩色牵引与对齐线
- handheld: true/false — 真实手持微晃与缓慢推镜
- glare: 数字 0~1 — 真实屏幕微反光强度
- trackBg: 颜色 "#RRGGBB" — 未落轨遮罩底色（对齐剪映轨道底色）
- previewImg: 图片素材 id 或文件名 — 备用缩略图（仅未传剪映截图时生效）
- subtitle: 文本 — 备用字幕（仅未传剪映截图时生效）
- x: 数字 -50~150 % — 水平位置
- y: 数字 -50~150 % — 垂直位置
- scale: 数字 0.1~4 — 整体缩放
- opacity: 数字 0~1 — 不透明度

**c-mouse-click** — 鼠标点击
- fromX: 数字 -60~60 — 从哪边移过来 X（相对点击点，%）
- fromY: 数字 -60~60 — 从哪边移过来 Y（相对点击点，%）
- moveSec: 数字 0~5 — 移动用时（秒）
- clickSec: 数字 0~10 — 第几秒点击
- size: 数字 20~120 — 鼠标大小
- ring: 颜色 "#RRGGBB" — 点击波纹颜色
- x: 数字 -50~150 % — 水平位置
- y: 数字 -50~150 % — 垂直位置
- scale: 数字 0.1~4 — 整体缩放
- opacity: 数字 0~1 — 不透明度

**c-news-card** — 新闻快讯卡
- tag: 文本 — 标签
- title: 文本 — 标题
- source: 文本 — 来源
- image: 图片素材 id 或文件名 — 配图
- accent: 颜色 "#RRGGBB" — 标签颜色
- dark: true/false — 深色卡片
- cps: 数字 4~40 — 打字速度（字/秒）
- x: 数字 -50~150 % — 水平位置
- y: 数字 -50~150 % — 垂直位置
- scale: 数字 0.1~4 — 整体缩放
- opacity: 数字 0~1 — 不透明度

**c-ui-box** — 界面高亮框
- w: 数字 1~100 — 框宽（画面 %）
- h: 数字 1~100 — 框高（画面 %）
- label: 文本 — 标签文字
- labelPos: "左上"(左上) | "上方居中"(上方居中) | "左下"(左下) — 标签位置
- color: 颜色 "#RRGGBB" — 颜色
- dim: 数字 0~0.9 — 框外压暗
- radius: 数字 0~40 — 圆角
- labelSize: 数字 14~80 — 标签字号
- x: 数字 -50~150 % — 水平位置
- y: 数字 -50~150 % — 垂直位置
- scale: 数字 0.1~4 — 整体缩放
- opacity: 数字 0~1 — 不透明度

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

## 预设默认参数
- **zoom-in**: `{"from":1,"to":1.3,"focusX":50,"focusY":40,"mode":"ramp","rampSec":0.5,"returnOut":false}`
- **zoom-out**: `{"from":1.3,"to":1,"focusX":50,"focusY":40,"mode":"ramp","rampSec":0.6,"returnOut":false}`
- **zoom-slow**: `{"from":1,"to":1.12,"focusX":50,"focusY":45,"mode":"linear","rampSec":0.5,"returnOut":false}`
- **zoom-punch**: `{"from":1,"to":1.45,"focusX":50,"focusY":40,"mode":"ramp","rampSec":0.18,"returnOut":true}`
- **pan**: `{"scale":1.2,"direction":"left"}`
- **shake**: `{"intensity":12,"zoom":1.05}`
- **pip**: `{"corner":"br","size":30,"shape":"rounded","bgColor":"#f4efe6","bgImage":""}`
- **pip-circle**: `{"corner":"bl","size":24,"shape":"circle","bgColor":"#f4efe6","bgImage":""}`
- **split**: `{"side":"left","ratio":45,"image":"","bgColor":"#f4efe6"}`
- **tr-wipe**: `{"style":"wipe","color":"#ffcf33"}`
- **tr-flash**: `{"style":"flash","color":"#ffffff"}`
- **tr-circle**: `{"style":"circle","color":"#222222"}`
- **tr-blur**: `{"style":"blur","color":"#ffffff"}`
- **tr-stripes**: `{"style":"stripes","color":"#ff7a45"}`
- **lower**: `{"title":"小林","subtitle":"财经知识博主","color":"#ff7a45","position":"bl","scale":1}`
- **ann-circle**: `{"shape":"circle","x":50,"y":50,"w":22,"h":18,"rotate":0,"color":"#e8382f","stroke":9,"drawSec":0.5}`
- **ann-under**: `{"shape":"underline","x":50,"y":60,"w":30,"h":4,"rotate":0,"color":"#e8382f","stroke":9,"drawSec":0.4}`
- **ann-arrow**: `{"shape":"arrow","x":50,"y":50,"w":22,"h":10,"rotate":-20,"color":"#e8382f","stroke":9,"drawSec":0.45}`
- **ann-box**: `{"shape":"box","x":50,"y":50,"w":30,"h":20,"rotate":0,"color":"#e8382f","stroke":8,"drawSec":0.6}`
- **ann-check**: `{"shape":"check","x":50,"y":50,"w":12,"h":12,"rotate":0,"color":"#2fa84f","stroke":12,"drawSec":0.35}`
- **backdrop**: `{"color":"#f7f3ea","pattern":"grid","opacity":1}`
- **img-pop**: `{"mediaId":"","x":50,"y":50,"w":40,"enter":"pop","exit":"fade","kenBurns":0,"float":true,"rotate":0,"radius":12,"shadow":true,"border":false}`
- **img-up**: `{"mediaId":"","x":50,"y":50,"w":40,"enter":"slideUp","exit":"fade","kenBurns":0,"float":false,"rotate":0,"radius":12,"shadow":true,"border":false}`
- **img-left**: `{"mediaId":"","x":30,"y":50,"w":40,"enter":"slideLeft","exit":"fade","kenBurns":0,"float":false,"rotate":0,"radius":12,"shadow":true,"border":false}`
- **img-drop**: `{"mediaId":"","x":50,"y":50,"w":40,"enter":"drop","exit":"fade","kenBurns":0,"float":false,"rotate":0,"radius":12,"shadow":true,"border":false}`
- **img-wipe**: `{"mediaId":"","x":50,"y":50,"w":55,"enter":"wipe","exit":"fade","kenBurns":0,"float":false,"rotate":0,"radius":12,"shadow":true,"border":false}`
- **img-full**: `{"mediaId":"","x":50,"y":50,"w":100,"enter":"fade","exit":"fade","kenBurns":0.08,"float":false,"rotate":0,"radius":0,"shadow":false,"border":false}`
- **img-photo**: `{"mediaId":"","x":50,"y":50,"w":35,"enter":"drop","exit":"fade","kenBurns":0,"float":false,"rotate":-4,"radius":14,"shadow":true,"border":true}`
- **bar**: `{"unit":"%","color":"#ff7a45","card":true,"animSec":1.2,"x":50,"y":50,"w":60,"title":"美国通胀率","data":"2020,1.2\n2021,4.7\n2022,8.0\n2023,4.1\n2024,2.9","horizontal":false,"highlightLast":false}`
- **hbar**: `{"unit":"","color":"#3b82f6","card":true,"animSec":1.2,"x":50,"y":50,"w":60,"title":"全球GDP排名（万亿美元）","data":"美国,27.4\n中国,17.8\n德国,4.5\n日本,4.2\n印度,3.6","horizontal":true,"highlightLast":false}`
- **line**: `{"unit":"%","color":"#ff7a45","card":true,"animSec":1.2,"x":50,"y":50,"w":60,"title":"联邦基金利率","data":"2019,2.4\n2020,0.1\n2021,0.1\n2022,4.3\n2023,5.3\n2024,4.5","area":true}`
- **pie**: `{"unit":"%","color":"#ff7a45","card":true,"animSec":1.2,"x":50,"y":50,"w":55,"title":"收入构成","data":"工资,55\n投资,25\n其他,20","donut":true,"centerText":"100%"}`
- **compare**: `{"unit":"倍","color":"#ff7a45","card":true,"animSec":1.2,"x":50,"y":50,"w":45,"title":"房价收入比","leftLabel":"北京","leftValue":32.1,"leftColor":"#e8382f","rightLabel":"纽约","rightValue":9.4,"rightColor":"#3b82f6","decimals":1}`
- **candles**: `{"unit":"","color":"#ff7a45","card":true,"animSec":1.2,"x":50,"y":50,"w":60,"title":"某股票走势","data":"10,12,9,11\n11,13,10.5,12.6\n12.6,13,11,11.4\n11.4,12,10,10.3\n10.3,11.8,10.1,11.5\n11.5,14,11.2,13.8\n13.8,15,13,14.6\n14.6,14.9,12.8,13.1","upColor":"#e8382f","downColor":"#2fa84f"}`
- **counter**: `{"unit":"","color":"#e8382f","card":false,"animSec":1.2,"x":50,"y":50,"w":60,"from":0,"to":31.4,"decimals":1,"prefix":"","suffix":"万亿","label":"美国国债总额（美元）","size":180}`
- **t-blur**: `{"text":"美联储 又 【加息】 了","style":"blurSlide","words":"","sub":"","size":110,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-marker**: `{"text":"通胀 才是 【真正的敌人】","style":"marker","words":"","sub":"","size":84,"color":"#1b1b1b","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"card","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-type**: `{"text":"如果 利率 一直 不降 会发生 【什么】？","style":"typewriter","words":"","sub":"","size":72,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":false,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-slot**: `{"text":"下一个 危机 会是","style":"slotCycle","words":"房地产|地方债|银行业|美债","sub":"","size":110,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-outline**: `{"text":"【降息】 周期","style":"outlineFill","words":"","sub":"","size":150,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-lead**: `{"text":"【通胀】 正在 吃掉 你的 工资","style":"leadZoom","words":"","sub":"","size":110,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-fly**: `{"text":"利率 汇率 【通胀】 就业 增长","style":"flyingWords","words":"","sub":"","size":110,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-scramble**: `{"text":"GDP 增速 【5.2%】","style":"scramble","words":"","sub":"","size":110,"color":"#ffffff","accent":"#ff7a45","font":"mono","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-gradient**: `{"text":"这是 一个 【新时代】","style":"gradientSweep","words":"","sub":"","size":120,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"dark","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-split**: `{"text":"经济 周期 的 秘密","style":"splitStagger","words":"","sub":"","size":110,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-drop**: `{"text":"崩 盘 了","style":"letterDrop","words":"","sub":"","size":160,"color":"#ffffff","accent":"#e8382f","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-beat**: `{"text":"买 【房】 还是 买 【股】？","style":"beatPulse","words":"","sub":"","size":110,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-converge**: `{"text":"【中国】 【美国】","style":"converge","words":"","sub":"","size":140,"color":"#ffffff","accent":"#e8382f","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-demote**: `{"text":"第一章 什么是 【通胀】","style":"titleDemote","words":"","sub":"","size":110,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-paper**: `{"text":"一场 【静悄悄】 的 危机","style":"paperCard","words":"","sub":"","size":110,"color":"#1b1b1b","accent":"#c8321f","font":"serif","weight":"400","align":"center","x":50,"y":50,"bg":"paper","speed":1,"joinSpaces":true,"pill":true,"italicAccent":true,"shadow":true,"beatSec":0.5,"exitSec":0.35,"subColor":"#666"}`
- **t-slam**: `{"text":"【暴跌】 30%","style":"slam","words":"","sub":"","size":170,"color":"#ffffff","accent":"#e8382f","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-riso**: `{"text":"大 放 水","style":"riso","words":"","sub":"","size":180,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"paper","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-space**: `{"text":"全球 经济","style":"letterspace","words":"","sub":"","size":120,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"600","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **t-brace**: `{"text":"【关键变量】","style":"braceExpand","words":"","sub":"","size":120,"color":"#ffffff","accent":"#ff7a45","font":"sans","weight":"800","align":"center","x":50,"y":50,"bg":"none","speed":1,"joinSpaces":true,"pill":true,"italicAccent":false,"shadow":true,"beatSec":0.5,"exitSec":0.35}`
- **tr-blinds**: `{"style":"blinds","color":"#ff7a45","color2":"#1b1b1b","x":50,"y":50}`
- **tr-barn**: `{"style":"barnDoor","color":"#1b1b1b","color2":"#1b1b1b","x":50,"y":50}`
- **tr-push**: `{"style":"pushUp","color":"#3b82f6","color2":"#ffffff","x":50,"y":50}`
- **tr-iris**: `{"style":"iris","color":"#111111","color2":"#1b1b1b","x":50,"y":50}`
- **tr-ink**: `{"style":"inkBleed","color":"#141414","color2":"#1b1b1b","x":50,"y":50}`
- **tr-glitch**: `{"style":"glitchTear","color":"#111111","color2":"#1b1b1b","x":50,"y":50}`
- **tr-mosaic**: `{"style":"mosaic","color":"#ff7a45","color2":"#ffcf33","x":50,"y":50}`
- **tr-line**: `{"style":"lineCarry","color":"#ff7a45","color2":"#1b1b1b","x":50,"y":50}`
- **tr-zoomburst**: `{"style":"zoomBurst","color":"#ffffff","color2":"#1b1b1b","x":50,"y":50}`
- **cam-crash**: `{"to":1.8,"focusX":50,"focusY":40,"punchSec":0.2,"overshoot":true,"returnOut":false}`
- **cam-whip**: `{"direction":"left","blur":40}`
- **cam-tilt**: `{"side":"right","angle":35,"tiltX":6,"scale":0.78}`
- **cam-orbit**: `{"angle":14}`
- **cam-jump**: `{"steps":3,"to":1.6,"focusX":50,"focusY":40}`
- **cam-freeze**: `{"label":"就是这一刻","color":"#ff7a45","labelX":8,"labelY":10,"desaturate":true,"zoom":1.05}`
- **cam-pullback**: `{"from":1.6,"to":1,"focusX":50,"focusY":50,"mode":"linear","rampSec":0.5,"returnOut":false}`
- **fx-spot**: `{"mode":"focus","x":50,"y":45,"radius":16,"darkness":0.8}`
- **fx-spot-sweep**: `{"mode":"sweep","x":50,"y":50,"radius":22,"darkness":0.85}`
- **fx-sheen**: `{"x":50,"y":50,"w":50,"h":30,"angle":110,"repeat":1,"radius":20,"color":"#ffffff"}`
- **fx-reticle**: `{"x":50,"y":50,"w":30,"h":24,"label":"TARGET","color":"#3cf0a0","crosshair":true}`
- **fx-scan**: `{"color":"#3cf0ff","trail":true,"tint":true}`
- **fx-ripple**: `{"x":50,"y":50,"size":45,"count":4,"periodSec":1.8,"color":"#ffffff","filled":false}`
- **fx-frame**: `{"color":"#ff7a45","thickness":3,"radius":0}`
- **fx-aurora**: `{"style":"aurora","base":"#eef0f4","c1":"#7c5cff","c2":"#ff7a45","c3":"#22d3ee","opacity":1}`
- **fx-orbs**: `{"style":"orbs","base":"#07080c","c1":"#7c5cff","c2":"#ff7a45","c3":"#22d3ee","opacity":1}`
- **fx-flash3**: `{"style":"flashTriple","color":"#ffffff","color2":"#1b1b1b","x":50,"y":50}`
- **fx-quad**: `{"img1":"","img2":"","img3":"","img4":"","stagger":true,"gap":0.6,"radius":0,"bgColor":"#111111"}`
- **fx-parallax**: `{"bg":"","mid":"","fg":"","direction":"left","amount":8}`
- **d-gauge**: `{"unit":"","color":"#ff7a45","card":true,"animSec":1,"x":50,"y":50,"w":45,"title":"恐慌指数","label":"VIX","min":0,"max":80,"value":37.5,"decimals":1,"selftest":true}`
- **d-ba**: `{"before":"","after":"","beforeLabel":"2019","afterLabel":"2024","final":50,"aspect":56.25,"x":50,"y":50,"w":70}`
- **d-timeline**: `{"data":"2008,次贷危机\n2015,股灾\n2020,疫情冲击\n2022,激进加息\n2024,开始降息","color":"#ff7a45","ink":"#ffffff","bg":"","y":55}`
- **x-pill**: `{"text":"存一次，【反复用】","style":"blurSlide","words":"","sub":"","size":96,"color":"#ffffff","accent":"#a78bfa","font":"sans","weight":"900","align":"center","x":50,"y":50,"bg":"pill","speed":1.4,"joinSpaces":false,"pill":true,"italicAccent":false,"shadow":false,"beatSec":0.5,"exitSec":0.25}`
- **x-focus**: `{"blur":14,"dim":0.35,"color":"white","inSec":0.25}`
- **x-tag**: `{"num":"1","label":"GIF 动图","position":"tl","color":"#111214","scale":1}`
- **x-agenda**: `{"items":"GIF 动图\n参考图能存\n改图更稳\nCodex 和 API","current":1,"accent":"#a78bfa","y":50,"scale":1}`
- **x-prompt**: `{"text":"帮我做一个戴着耳机疯狂敲键盘的橘猫程序员 GIF","placeholder":"问问 ChatGPT","cps":14,"theme":"light","accent":"#e8382f","x":50,"y":30,"w":62}`
- **x-quote**: `{"title":"网友怎么说","data":"生图太脏怎么办？|Master Lu|2561\n改了几次图片后，画面就很脏，又油又腻！|Crane|616","dark":false,"x":32,"y":50,"w":52}`
- **x-source**: `{"text":"来源：OpenAI · 官方发布页","style":"blurSlide","words":"","sub":"","size":24,"color":"#8a8f98","accent":"#8a8f98","font":"sans","weight":"400","align":"left","x":2.5,"y":96,"bg":"none","speed":2,"joinSpaces":false,"pill":false,"italicAccent":false,"shadow":false,"beatSec":0.5,"exitSec":0.2}`
- **img-card**: `{"mediaId":"","x":50,"y":46,"w":42,"enter":"pop","exit":"fade","kenBurns":0,"float":false,"rotate":0,"radius":22,"shadow":true,"caption":"原图","captionDark":false}`
- **img-logo**: `{"mediaId":"","x":91,"y":5.5,"w":13,"enter":"fade","exit":"none","kenBurns":0,"float":false,"rotate":0,"radius":0,"shadow":false}`
- **d-live**: `{"label":"纳斯达克指数","from":15000,"to":12100,"volatility":0.6,"decimals":0,"unit":"","color":"#22d3ee","card":false,"x":50,"y":50,"w":70}`
- **sfx-pop**: `{"sound":"pop","volume":0.6}`
- **sfx-pop-soft**: `{"sound":"pop-soft","volume":0.6}`
- **sfx-bubble**: `{"sound":"bubble","volume":0.6}`
- **sfx-pop-2**: `{"sound":"pop-2","volume":0.6}`
- **sfx-ding**: `{"sound":"ding","volume":0.6}`
- **sfx-hit**: `{"sound":"hit","volume":0.6}`
- **sfx-impact**: `{"sound":"impact","volume":0.6}`
- **sfx-boom**: `{"sound":"boom","volume":0.6}`
- **sfx-whoosh**: `{"sound":"whoosh","volume":0.6}`
- **sfx-whoosh-2**: `{"sound":"whoosh-2","volume":0.6}`
- **sfx-swoosh**: `{"sound":"swoosh","volume":0.6}`
- **sfx-whoosh-long**: `{"sound":"whoosh-long","volume":0.6}`
- **sfx-chop**: `{"sound":"chop","volume":0.6}`
- **sfx-riser**: `{"sound":"riser","volume":0.6}`
- **sfx-riser-short**: `{"sound":"riser-short","volume":0.6}`
- **sfx-swipe-up**: `{"sound":"swipe-up","volume":0.6}`
- **sfx-swipe-down**: `{"sound":"swipe-down","volume":0.6}`
- **sfx-glitch**: `{"sound":"glitch","volume":0.6}`
- **sfx-glitch-2**: `{"sound":"glitch-2","volume":0.6}`
- **sfx-rewind**: `{"sound":"rewind","volume":0.6}`
- **sfx-click**: `{"sound":"click","volume":0.6}`
- **sfx-tick**: `{"sound":"tick","volume":0.6}`
- **sfx-typing**: `{"sound":"typing","volume":0.6}`
- **sfx-typing-digital**: `{"sound":"typing-digital","volume":0.6}`
- **sfx-notify**: `{"sound":"notify","volume":0.6}`
- **sfx-question**: `{"sound":"question","volume":0.6}`
- **sfx-error**: `{"sound":"error","volume":0.6}`
- **sfx-switch**: `{"sound":"switch","volume":0.6}`
- **sfx-scroll**: `{"sound":"scroll","volume":0.6}`
- **sfx-counter**: `{"sound":"counter","volume":0.6}`
- **sfx-chime**: `{"sound":"chime","volume":0.6}`
- **sfx-success**: `{"sound":"success","volume":0.6}`
- **sfx-sparkle**: `{"sound":"sparkle","volume":0.6}`
- **sfx-bong**: `{"sound":"bong","volume":0.6}`
- **sfx-correct**: `{"sound":"correct","volume":0.6}`
- **sfx-tada**: `{"sound":"tada","volume":0.6}`
- **sfx-cash-register**: `{"sound":"cash-register","volume":0.6}`
- **sfx-coin-drop**: `{"sound":"coin-drop","volume":0.6}`
- **sfx-coins-handle**: `{"sound":"coins-handle","volume":0.6}`
- **sfx-chips-stack**: `{"sound":"chips-stack","volume":0.6}`
- **sfx-jingle-pizzi**: `{"sound":"jingle-pizzi","volume":0.6}`
- **sfx-jingle-steel**: `{"sound":"jingle-steel","volume":0.6}`
- **sfx-jingle-hit**: `{"sound":"jingle-hit","volume":0.6}`
- **sfx-record-scratch**: `{"sound":"record-scratch","volume":0.6}`
- **sfx-boing**: `{"sound":"boing","volume":0.6}`
- **sfx-slide-up**: `{"sound":"slide-up","volume":0.6}`
- **sfx-slide-down**: `{"sound":"slide-down","volume":0.6}`
- **sfx-rimshot**: `{"sound":"rimshot","volume":0.6}`
- **sfx-sad-trombone**: `{"sound":"sad-trombone","volume":0.6}`
- **sfx-crowd-wow**: `{"sound":"crowd-wow","volume":0.6}`
- **sfx-crowd-ooh**: `{"sound":"crowd-ooh","volume":0.6}`
- **sfx-crowd-laugh**: `{"sound":"crowd-laugh","volume":0.6}`
- **sfx-applause**: `{"sound":"applause","volume":0.6}`
- **sfx-gasp**: `{"sound":"gasp","volume":0.6}`
- **sfx-crickets**: `{"sound":"crickets","volume":0.6}`
- **sfx-buzzer**: `{"sound":"buzzer","volume":0.6}`
- **sfx-censor-beep**: `{"sound":"censor-beep","volume":0.6}`
- **sfx-clown-horn**: `{"sound":"clown-horn","volume":0.6}`
- **sfx-cartoon-slip**: `{"sound":"cartoon-slip","volume":0.6}`
- **sfx-magic**: `{"sound":"magic","volume":0.6}`
- **sfx-cartoon-pop**: `{"sound":"cartoon-pop","volume":0.6}`
- **sfx-soft-pop**: `{"sound":"soft-pop","volume":0.6}`
- **sfx-shutter**: `{"sound":"shutter","volume":0.6}`
- **sfx-camera-flash**: `{"sound":"camera-flash","volume":0.6}`
- **sfx-page-turn**: `{"sound":"page-turn","volume":0.6}`
- **sfx-book-flip**: `{"sound":"book-flip","volume":0.6}`
- **sfx-paper-crumple**: `{"sound":"paper-crumple","volume":0.6}`
- **sfx-stamp**: `{"sound":"stamp","volume":0.6}`
- **sfx-pen-scribble**: `{"sound":"pen-scribble","volume":0.6}`
- **sfx-marker**: `{"sound":"marker","volume":0.6}`
- **sfx-mouse-click**: `{"sound":"mouse-click","volume":0.6}`
- **sfx-key-enter**: `{"sound":"key-enter","volume":0.6}`
- **sfx-phone-vibrate**: `{"sound":"phone-vibrate","volume":0.6}`
- **sfx-card-slide**: `{"sound":"card-slide","volume":0.6}`
- **sfx-card-place**: `{"sound":"card-place","volume":0.6}`
- **sfx-dice-throw**: `{"sound":"dice-throw","volume":0.6}`
- **sfx-glass-break**: `{"sound":"glass-break","volume":0.6}`
- **sfx-zipper**: `{"sound":"zipper","volume":0.6}`
- **sfx-light-switch**: `{"sound":"light-switch","volume":0.6}`
- **sfx-door-slam**: `{"sound":"door-slam","volume":0.6}`
- **sfx-printer**: `{"sound":"printer","volume":0.6}`
- **sfx-scanner**: `{"sound":"scanner","volume":0.6}`
- **sfx-calculator**: `{"sound":"calculator","volume":0.6}`
- **sfx-typewriter-ding**: `{"sound":"typewriter-ding","volume":0.6}`
- **sfx-desk-bell**: `{"sound":"desk-bell","volume":0.6}`
- **sfx-doorbell**: `{"sound":"doorbell","volume":0.6}`
- **sfx-elevator-ding**: `{"sound":"elevator-ding","volume":0.6}`
- **sfx-water-drop**: `{"sound":"water-drop","volume":0.6}`
- **sfx-cork-pop**: `{"sound":"cork-pop","volume":0.6}`
- **sfx-balloon-pop**: `{"sound":"balloon-pop","volume":0.6}`
- **sfx-whip**: `{"sound":"whip","volume":0.6}`
- **sfx-fist**: `{"sound":"fist","volume":0.6}`
- **sfx-thud**: `{"sound":"thud","volume":0.6}`
- **sfx-wood-knock**: `{"sound":"wood-knock","volume":0.6}`
- **sfx-metal-hit**: `{"sound":"metal-hit","volume":0.6}`
- **sfx-bell-hit**: `{"sound":"bell-hit","volume":0.6}`
- **sfx-clock-tick**: `{"sound":"clock-tick","volume":0.6}`
- **sfx-heartbeat**: `{"sound":"heartbeat","volume":0.6}`
- **sfx-swish**: `{"sound":"swish","volume":0.6}`
- **sfx-cloth-whoosh**: `{"sound":"cloth-whoosh","volume":0.6}`
- **sfx-drumroll**: `{"sound":"drumroll","volume":0.6}`
- **sfx-cymbal**: `{"sound":"cymbal","volume":0.6}`
- **sfx-reverse-cymbal**: `{"sound":"reverse-cymbal","volume":0.6}`
- **sfx-gong**: `{"sound":"gong","volume":0.6}`
- **sfx-braam**: `{"sound":"braam","volume":0.6}`
- **sfx-suspense**: `{"sound":"suspense","volume":0.6}`
- **sfx-explosion**: `{"sound":"explosion","volume":0.6}`
- **sfx-tv-static**: `{"sound":"tv-static","volume":0.6}`
- **sfx-glitch-3**: `{"sound":"glitch-3","volume":0.6}`
- **sfx-zap**: `{"sound":"zap","volume":0.6}`
- **sfx-countdown**: `{"sound":"countdown","volume":0.6}`
- **sfx-power-up**: `{"sound":"power-up","volume":0.6}`
- **sfx-power-down**: `{"sound":"power-down","volume":0.6}`
- **sfx-force-field**: `{"sound":"force-field","volume":0.6}`
- **c-bg-checker-grid**: `{"x":50,"y":50,"scale":1,"opacity":1,"leftCorner":"AI WORKFLOW · TIPS","rightCorner":"实用技巧合集","cellSize":38,"drift":6}`
- **c-bg-orange-gradient**: `{"x":50,"y":50,"scale":1,"opacity":1,"glowIntensity":0.55,"glowSpeed":0.7,"vignette":0.35}`
- **c-bg-sky-sunset**: `{"x":50,"y":50,"scale":1,"opacity":1,"ribbedGlass":0.7,"glowBreath":0.35}`
- **c-checker-note**: `{"x":50,"y":50,"scale":1,"opacity":1,"badge":"STEP 01","title":"极简灵感收件箱","line1":"录音 · 飞书文档","line2":"本机离线自动转写","accent":"#3EE83A"}`
- **c-checker-sticker**: `{"x":50,"y":50,"scale":1,"opacity":1,"text":"零软件费用 · 全程本机","bg":"#FFC21A","fg":"#0b0b0b","size":42,"rot":-2.5}`
- **c-checker-tip**: `{"x":50,"y":50,"scale":1,"opacity":1,"num":"01","kicker":"STEP 01","title":"解决每天最耗时的找素材","sub":"","accent":"#FF6A00"}`
- **c-host-pip**: `{"x":50,"y":50,"scale":1,"opacity":1,"video":"","heroX":82,"heroY":54,"heroW":19,"dockX":88.6,"dockY":76.9,"dockW":12.6,"shrinkAt":3.35,"expandAt":185.7,"animSec":0.6,"radius":20,"borderColor":"#ffffff"}`
- **c-jianying-swarm**: `{"x":50,"y":50,"scale":1,"opacity":1,"viewMode":"实景照片贴屏","screenImg":"","deskPhoto":"","screenCorners":"26.15,12.75; 78.25,4.90; 76.75,77.15; 24.85,67.90","calibrate":false,"speed":1,"cursorCount":14,"showLines":true,"handheld":true,"glare":0.35,"trackBg":"#111216","previewImg":"","subtitle":"所有视频都可以用代码自动剪辑"}`
- **c-mouse-click**: `{"x":50,"y":50,"scale":1,"opacity":1,"fromX":-12,"fromY":14,"moveSec":0.6,"clickSec":0.7,"size":46,"ring":"#ff7a45"}`
- **c-news-card**: `{"x":50,"y":50,"scale":1,"opacity":1,"tag":"突发","title":"英伟达发布新一代 AI 芯片","source":"来源：路透社 · 2026-11-09","image":"","accent":"#e8382f","dark":false,"cps":16}`
- **c-ui-box**: `{"x":50,"y":50,"scale":1,"opacity":1,"w":20,"h":8,"label":"","labelPos":"左上","color":"#ff7a45","dim":0.45,"radius":10,"labelSize":28}`