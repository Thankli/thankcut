// Built-in sound effects: real CC0 recordings (Kenney + Freesound), prepared by
// scripts/import-sfx.mjs and scripts/import-sfx-extra.mjs into assets/sfx/<id>.wav
// (sources in assets/sfx/CREDITS.md and CREDITS-extra.md), served at /sfx/<id>.wav.
// 「我的音效」: the user's own files in my-sfx/, listed in custom/sfx.gen.ts by server/mysfx.mjs, served at /sfx/my/<id>.wav.
// Pure TypeScript with explicit .ts imports so the server, the CLI and the browser all share it.
import { isFxTrack, type Project, type TimelineItem } from './types.ts';
import { MY_SFX } from './custom/sfx.gen.ts';

export type SfxCategory = 'emphasis' | 'transition' | 'ui' | 'result' | 'fun' | 'foley' | 'mood' | 'mine';
export interface SfxDef {
  id: string;
  label: string;
  cat: SfxCategory;
  /** seconds */
  dur: number;
  hint: string;
  /** 我的音效: moments 自动配音效 may use it for (SfxRule or content cue, e.g. 'pill', 'money', 'buildup') */
  use?: string[];
  /** 我的音效: where the converted file is served */
  url?: string;
  /** 我的音效: path inside my-sfx/ */
  file?: string;
}

export const SFX_CATEGORIES: { id: SfxCategory; label: string }[] = [
  { id: 'emphasis', label: '强调' },
  { id: 'transition', label: '转场 / 运动' },
  { id: 'ui', label: '界面 / 操作' },
  { id: 'result', label: '数字 / 结果' },
  { id: 'fun', label: '综艺 / 搞笑' },
  { id: 'foley', label: '真实拟音' },
  { id: 'mood', label: '气氛 / 情绪' },
  { id: 'mine', label: '我的音效' },
];

const BUILTIN: SfxDef[] = [
  { id: 'pop', label: '弹出', cat: 'emphasis', dur: 0.11, hint: '关键词、胶囊弹出' },
  { id: 'pop-soft', label: '轻弹', cat: 'emphasis', dur: 0.1, hint: '小元素、标签出现' },
  { id: 'bubble', label: '气泡', cat: 'emphasis', dur: 0.24, hint: '卡片、气泡冒出来' },
  { id: 'pop-2', label: '弹入', cat: 'emphasis', dur: 0.21, hint: '元素弹入画面' },
  { id: 'ding', label: '叮', cat: 'emphasis', dur: 0.69, hint: '重点结论、灵光一闪' },
  { id: 'hit', label: '重击', cat: 'emphasis', dur: 0.55, hint: '急推、重点放大' },
  { id: 'impact', label: '冲击', cat: 'emphasis', dur: 2.5, hint: '震撼数据、标题砸入' },
  { id: 'boom', label: '低频爆', cat: 'emphasis', dur: 1.99, hint: '大揭晓、重磅消息' },
  { id: 'whoosh', label: '呼啸', cat: 'transition', dur: 0.42, hint: '图片飞入、章节切换' },
  { id: 'whoosh-2', label: '呼啸 2', cat: 'transition', dur: 0.59, hint: '大一点的元素飞过' },
  { id: 'swoosh', label: '快扫', cat: 'transition', dur: 0.28, hint: '小卡片滑入' },
  { id: 'whoosh-long', label: '长转场', cat: 'transition', dur: 2.14, hint: '大转场、换场景' },
  { id: 'chop', label: '快切', cat: 'transition', dur: 0.48, hint: '快速切换、甩镜' },
  { id: 'riser', label: '上升蓄力', cat: 'transition', dur: 2.01, hint: '揭晓之前的铺垫' },
  { id: 'riser-short', label: '短蓄力', cat: 'transition', dur: 2.46, hint: '短一点的铺垫' },
  { id: 'swipe-up', label: '上滑', cat: 'transition', dur: 0.38, hint: '图表、数字升起' },
  { id: 'swipe-down', label: '下滑', cat: 'transition', dur: 0.38, hint: '元素收起、下降' },
  { id: 'glitch', label: '故障', cat: 'transition', dur: 0.6, hint: '故障转场、科技感' },
  { id: 'glitch-2', label: '电子噪声', cat: 'transition', dur: 0.8, hint: '电脑、数据、黑客感' },
  { id: 'rewind', label: '倒带', cat: 'transition', dur: 1.5, hint: '回到过去、回顾' },
  { id: 'click', label: '点击', cat: 'ui', dur: 0.09, hint: '按钮、选择' },
  { id: 'tick', label: '滴答', cat: 'ui', dur: 0.07, hint: '标注、小提示' },
  { id: 'typing', label: '打字', cat: 'ui', dur: 3.8, hint: 'AI 对话框打字、键盘输入' },
  { id: 'typing-digital', label: '电子打字', cat: 'ui', dur: 1.0, hint: '数据显示、终端输出' },
  { id: 'notify', label: '通知', cat: 'ui', dur: 0.29, hint: '评论、消息弹出' },
  { id: 'question', label: '疑问', cat: 'ui', dur: 0.49, hint: '提问、悬念' },
  { id: 'error', label: '错误', cat: 'ui', dur: 0.5, hint: '反例、打叉' },
  { id: 'switch', label: '开关', cat: 'ui', dur: 0.61, hint: '切换、对比' },
  { id: 'scroll', label: '滚动', cat: 'ui', dur: 1.0, hint: '列表、页面滚动' },
  { id: 'counter', label: '数字滚动', cat: 'result', dur: 1.06, hint: '数字跳动' },
  { id: 'chime', label: '提示音', cat: 'result', dur: 2.0, hint: '小结、提示' },
  { id: 'success', label: '完成', cat: 'result', dur: 0.54, hint: '做成了、结论成立' },
  { id: 'sparkle', label: '清脆', cat: 'result', dur: 0.28, hint: '亮点、价格、收益' },
  { id: 'bong', label: '低音提示', cat: 'result', dur: 0.12, hint: '轻提示、换一条' },
  { id: 'correct', label: '答对', cat: 'result', dur: 0.41, hint: '答对了、说对了' },
  { id: 'tada', label: '当当当', cat: 'result', dur: 1.7, hint: '揭晓、完成、隆重登场' },
  { id: 'cash-register', label: '收银机', cat: 'result', dur: 2.67, hint: '赚钱、成交、价格' },
  { id: 'coin-drop', label: '硬币掉落', cat: 'result', dur: 1.8, hint: '花钱、省钱、一块钱' },
  { id: 'coins-handle', label: '一把硬币', cat: 'result', dur: 0.8, hint: '零钱、收益' },
  { id: 'chips-stack', label: '筹码', cat: 'result', dur: 0.21, hint: '下注、加码' },
  { id: 'jingle-pizzi', label: '俏皮小调', cat: 'result', dur: 0.49, hint: '轻松收尾、小结' },
  { id: 'jingle-steel', label: '钢鼓小调', cat: 'result', dur: 0.92, hint: '轻快收尾' },
  { id: 'jingle-hit', label: '管弦重音', cat: 'result', dur: 0.27, hint: '重点落定' },
  // 综艺 / 搞笑
  { id: 'record-scratch', label: '唱片急停', cat: 'fun', dur: 0.45, hint: '等等？画风突变、反转' },
  { id: 'boing', label: '弹簧', cat: 'fun', dur: 1.13, hint: '弹起来、蹦出来' },
  { id: 'slide-up', label: '滑哨上升', cat: 'fun', dur: 1.19, hint: '升上去、飙升' },
  { id: 'slide-down', label: '滑哨下降', cat: 'fun', dur: 1.17, hint: '掉下去、暴跌' },
  { id: 'rimshot', label: '冷笑话鼓点', cat: 'fun', dur: 1.07, hint: '梗、冷笑话（ba-dum-tss）' },
  { id: 'sad-trombone', label: '失败长号', cat: 'fun', dur: 3.2, hint: '翻车、失败、惨' },
  { id: 'crowd-wow', label: '观众「哇」', cat: 'fun', dur: 2.6, hint: '惊人数据、厉害' },
  { id: 'crowd-ooh', label: '观众「哦~」', cat: 'fun', dur: 2.92, hint: '意味深长、懂了' },
  { id: 'crowd-laugh', label: '观众笑', cat: 'fun', dur: 2.8, hint: '笑点' },
  { id: 'applause', label: '掌声', cat: 'fun', dur: 3.0, hint: '成功、致敬' },
  { id: 'gasp', label: '倒吸一口气', cat: 'fun', dur: 1.6, hint: '震惊、不敢相信' },
  { id: 'crickets', label: '冷场蟋蟀', cat: 'fun', dur: 2.83, hint: '尴尬、没人理' },
  { id: 'buzzer', label: '答错蜂鸣', cat: 'fun', dur: 0.49, hint: '错了、不对' },
  { id: 'censor-beep', label: '消音哔', cat: 'fun', dur: 0.5, hint: '不能说的、打码' },
  { id: 'clown-horn', label: '喇叭', cat: 'fun', dur: 1.01, hint: '滑稽、搞笑' },
  { id: 'cartoon-slip', label: '滑倒', cat: 'fun', dur: 1.0, hint: '失误、摔跤' },
  { id: 'magic', label: '魔法闪光', cat: 'fun', dur: 1.27, hint: '变出来、神奇' },
  { id: 'cartoon-pop', label: '卡通啵', cat: 'fun', dur: 0.35, hint: '冒出来、蹦出来' },
  { id: 'soft-pop', label: '软泡泡', cat: 'fun', dur: 0.26, hint: '小元素轻轻出现' },
  // 真实拟音
  { id: 'shutter', label: '拍照快门', cat: 'foley', dur: 0.34, hint: '截图、照片、定格' },
  { id: 'camera-flash', label: '闪光灯', cat: 'foley', dur: 1.14, hint: '拍照、曝光' },
  { id: 'page-turn', label: '翻页', cat: 'foley', dur: 0.65, hint: '下一页、文件、报告' },
  { id: 'book-flip', label: '翻书', cat: 'foley', dur: 0.7, hint: '书、资料' },
  { id: 'paper-crumple', label: '揉纸', cat: 'foley', dur: 0.55, hint: '作废、扔掉' },
  { id: 'stamp', label: '盖章', cat: 'foley', dur: 0.52, hint: '定了、认证、批准' },
  { id: 'pen-scribble', label: '写字', cat: 'foley', dur: 1.35, hint: '手写、记笔记' },
  { id: 'marker', label: '马克笔画圈', cat: 'foley', dur: 0.81, hint: '圈重点、标注' },
  { id: 'mouse-click', label: '鼠标点击', cat: 'foley', dur: 0.1, hint: '点按钮、操作电脑' },
  { id: 'key-enter', label: '回车键', cat: 'foley', dur: 0.18, hint: '发送、确认' },
  { id: 'phone-vibrate', label: '手机震动', cat: 'foley', dur: 1.51, hint: '来消息、来电' },
  { id: 'card-slide', label: '卡片滑入', cat: 'foley', dur: 0.5, hint: '卡片、图片滑进来' },
  { id: 'card-place', label: '卡片落下', cat: 'foley', dur: 0.61, hint: '卡片放下、摆出来' },
  { id: 'dice-throw', label: '掷骰子', cat: 'foley', dur: 0.6, hint: '运气、随机、赌一把' },
  { id: 'glass-break', label: '玻璃碎', cat: 'foley', dur: 0.8, hint: '破灭、打碎' },
  { id: 'zipper', label: '拉链', cat: 'foley', dur: 0.39, hint: '闭嘴、打包' },
  { id: 'light-switch', label: '开灯', cat: 'foley', dur: 0.23, hint: '开关、灵光一闪' },
  { id: 'door-slam', label: '摔门', cat: 'foley', dur: 1.0, hint: '关门、拒绝' },
  { id: 'printer', label: '小票打印', cat: 'foley', dur: 0.9, hint: '账单、清单' },
  { id: 'scanner', label: '扫码', cat: 'foley', dur: 1.22, hint: '扫码、支付' },
  { id: 'calculator', label: '计算器', cat: 'foley', dur: 0.5, hint: '算账、计算' },
  { id: 'typewriter-ding', label: '打字机铃', cat: 'foley', dur: 0.89, hint: '写完一行、结论' },
  { id: 'desk-bell', label: '前台铃', cat: 'foley', dur: 1.6, hint: '叮！下一位、有请' },
  { id: 'doorbell', label: '门铃', cat: 'foley', dur: 2.52, hint: '有人来了' },
  { id: 'elevator-ding', label: '电梯到达', cat: 'foley', dur: 0.67, hint: '到了、下一站' },
  { id: 'water-drop', label: '水滴', cat: 'foley', dur: 0.38, hint: '一点点、滴' },
  { id: 'cork-pop', label: '开香槟', cat: 'foley', dur: 0.25, hint: '庆祝、开启' },
  { id: 'balloon-pop', label: '气球爆', cat: 'foley', dur: 0.51, hint: '泡沫破裂' },
  { id: 'whip', label: '鞭子', cat: 'foley', dur: 0.49, hint: '甩出来、快速切换' },
  { id: 'fist', label: '出拳', cat: 'foley', dur: 0.27, hint: '打脸、一击' },
  { id: 'thud', label: '重物落地', cat: 'foley', dur: 0.74, hint: '砸下来、落定' },
  { id: 'wood-knock', label: '敲木头', cat: 'foley', dur: 0.33, hint: '敲一下、提醒' },
  { id: 'metal-hit', label: '金属撞击', cat: 'foley', dur: 0.16, hint: '硬核、铁证' },
  { id: 'bell-hit', label: '钟声', cat: 'foley', dur: 1.48, hint: '敲钟、警钟' },
  { id: 'clock-tick', label: '时钟滴答', cat: 'foley', dur: 3.96, hint: '时间流逝、倒计时' },
  { id: 'heartbeat', label: '心跳', cat: 'foley', dur: 1.29, hint: '紧张、关键时刻' },
  { id: 'swish', label: '挥动', cat: 'foley', dur: 0.85, hint: '快速划过' },
  { id: 'cloth-whoosh', label: '布料甩动', cat: 'foley', dur: 0.52, hint: '揭开、换装' },
  // 气氛 / 情绪
  { id: 'drumroll', label: '鼓点滚奏', cat: 'mood', dur: 1.71, hint: '揭晓之前' },
  { id: 'cymbal', label: '镲片', cat: 'mood', dur: 1.0, hint: '揭晓、亮相' },
  { id: 'reverse-cymbal', label: '反向镲', cat: 'mood', dur: 2.88, hint: '吸进去的蓄力、转场前' },
  { id: 'gong', label: '锣', cat: 'mood', dur: 2.48, hint: '开场、宣布' },
  { id: 'braam', label: '电影号角', cat: 'mood', dur: 3.25, hint: '大片感、重磅' },
  { id: 'suspense', label: '悬疑', cat: 'mood', dur: 3.0, hint: '不对劲、悬念' },
  { id: 'explosion', label: '爆炸', cat: 'mood', dur: 2.86, hint: '爆了、炸裂' },
  { id: 'tv-static', label: '电视雪花', cat: 'mood', dur: 1.53, hint: '信号中断、回忆' },
  { id: 'glitch-3', label: '数字故障', cat: 'mood', dur: 0.48, hint: '出 bug、卡住' },
  { id: 'zap', label: '电流', cat: 'mood', dur: 0.17, hint: '触电、闪一下' },
  { id: 'countdown', label: '倒计时', cat: 'mood', dur: 1.9, hint: '3、2、1' },
  { id: 'power-up', label: '能量上升', cat: 'mood', dur: 1.11, hint: '升级、增强' },
  { id: 'power-down', label: '能量下降', cat: 'mood', dur: 0.36, hint: '降级、失效' },
  { id: 'force-field', label: '科技护盾', cat: 'mood', dur: 0.95, hint: '科技感、防护' },
];

/** built-in sounds + the user's own (my-sfx/); the server swaps the latter in place with setMySfx */
export const SFX: SfxDef[] = [...BUILTIN, ...MY_SFX];
export const setMySfx = (list: SfxDef[]) => {
  SFX.splice(0, SFX.length, ...BUILTIN, ...list);
};

/** sounds that were renamed or replaced: older projects keep playing something close */
const ALIAS: Record<string, string> = { coin: 'sparkle' };
export const sfxById = (id: string) => SFX.find((s) => s.id === (ALIAS[id] ?? id));
export const sfxUrl = (id: string) => sfxById(id)?.url ?? (String(id).startsWith('my-') ? `/sfx/my/${id}.wav` : `/sfx/${ALIAS[id] ?? id}.wav`);

// ---------------- automatic sound effects ----------------
// Sound design rules, the way an editor would do it:
//  - each kind of moment has a POOL of sounds; the motion of the element and the words on screen pick
//    the best-fitting pool (a card that pops in → "pop" sounds, one that slides in → "swoosh", a question
//    → a questioning tone, a price → a sparkle)
//  - important moments first, minor ones only where there is room (density setting)
//  - never the same sound twice in a row, no sound dominating the video, every chapter its own palette
//  - a run of similar moments (a list, several cards) becomes a rising motif: same sound, pitch going up
//  - a short riser before the biggest moments, at most every 20 s
//  - every instance slightly different in volume and pitch, like real foley

export type SfxRule = 'pill' | 'title' | 'card' | 'fullImage' | 'agenda' | 'transition' | 'prompt' | 'quote' | 'counter' | 'chart' | 'annotate' | 'punch' | 'shake' | 'lowerThird';
export type SfxDensity = 'low' | 'normal' | 'high';
export interface AutoSfxOptions {
  density?: SfxDensity;
  /** another seed gives another arrangement ("换一组") */
  seed?: number;
}

/** sound pools per kind of moment (the first one is the most typical); templates override with `sfx: {...}` */
export const DEFAULT_SFX_MAP: Record<SfxRule, string[] | null> = {
  pill: ['pop', 'cartoon-pop', 'pop-2', 'sparkle', 'soft-pop'],
  title: ['swoosh', 'card-slide', 'pop-soft', 'whoosh', 'swish'],
  card: ['card-slide', 'swoosh', 'bubble', 'card-place', 'pop-2', 'soft-pop'],
  fullImage: ['whoosh-2', 'swish', 'whoosh', 'chop', 'cloth-whoosh'],
  agenda: ['page-turn', 'whoosh-2', 'book-flip', 'chop', 'switch'],
  transition: ['whoosh-long', 'reverse-cymbal', 'whip', 'chop', 'glitch', 'tv-static'],
  prompt: ['typing', 'typing-digital'],
  quote: ['notify', 'phone-vibrate', 'bong', 'pop-soft'],
  counter: ['counter'],
  chart: ['swipe-up', 'marker', 'scroll', 'power-up', 'typing-digital'],
  annotate: ['marker', 'tick', 'pen-scribble', 'stamp', 'click', 'pop-soft'],
  punch: ['hit', 'fist', 'thud', 'chop', 'whip'],
  shake: ['impact', 'braam', 'boom', 'explosion', 'metal-hit'],
  lowerThird: ['swoosh', 'card-slide', 'switch'],
};
/** build-ups before the biggest moments */
const BUILDUPS = ['riser', 'reverse-cymbal', 'drumroll', 'riser-short'];
const IMPORTANCE: Record<SfxRule, number> = { shake: 5, punch: 5, transition: 4, agenda: 4, counter: 4, pill: 3, prompt: 3, quote: 3, chart: 3, fullImage: 3, card: 2, title: 2, lowerThird: 2, annotate: 1 };
const DENSITY: Record<SfxDensity, { min: number; spacing: number }> = {
  low: { min: 1.4, spacing: 4.5 },
  normal: { min: 0.9, spacing: 2.8 },
  high: { min: 0.6, spacing: 1.6 },
};
/** sounds whose length is their content: never pitch-shift these */
const FIXED_PITCH = new Set(['typing', 'typing-digital', 'counter', 'riser', 'riser-short', 'scroll', 'clock-tick', 'countdown', 'drumroll', 'reverse-cymbal', 'applause', 'crowd-wow', 'crowd-ooh', 'crowd-laugh', 'gasp', 'crickets', 'tada', 'sad-trombone', 'jingle-pizzi', 'jingle-steel', 'jingle-hit', 'heartbeat', 'cash-register']);

const ruleOf = (it: TimelineItem, fps: number): SfxRule | null => {
  const p = it.props;
  switch (it.type) {
    case 'text':
      if (p.bg === 'pill') return 'pill';
      if (Number(p.size ?? 60) <= 28) return null; // source captions and other small print
      return 'title';
    case 'image':
      if (it.duration / fps >= 20 && Number(p.w ?? 40) <= 16) return null; // logo watermark
      if (it.duration / fps < 0.5) return null; // flip-book frames (blinks etc.): only the first, longer one gets a sound
      if (p.enter === 'none') return null; // a hard cut: no "arrival" to sound
      return Number(p.w ?? 40) >= 90 ? 'fullImage' : 'card';
    case 'agenda':
      return 'agenda';
    case 'transition':
      return 'transition';
    case 'promptBox':
      return 'prompt';
    case 'quoteCards':
      return 'quote';
    case 'counter':
      return 'counter';
    case 'bar':
    case 'line':
    case 'pie':
    case 'compare':
    case 'candles':
    case 'gauge':
      return 'chart';
    case 'annotate':
      return 'annotate';
    case 'crash':
      return 'punch';
    case 'zoom':
      return p.mode === 'ramp' && Number(p.to ?? 1) >= 1.3 ? 'punch' : null;
    case 'shake':
      return 'shake';
    case 'lowerThird':
      return 'lowerThird';
    default:
      return null;
  }
};

/** the sound follows how the element moves */
const motionPool = (it: TimelineItem): string[] | null => {
  const p = it.props;
  if (it.type === 'image')
    switch (p.enter) {
      case 'pop':
      case 'attention':
        return ['bubble', 'pop-2', 'pop'];
      case 'slideUp':
        return ['swipe-up', 'swoosh'];
      case 'slideLeft':
      case 'slideRight':
        return ['swoosh', 'whoosh', 'whoosh-2'];
      case 'drop':
        return ['pop-2', 'bong'];
      case 'wipe':
        return ['swoosh', 'scroll'];
      case 'fade':
        return ['pop-soft', 'sparkle'];
      default:
        return null;
    }
  if (it.type === 'text')
    switch (p.style) {
      case 'slam':
      case 'riso':
      case 'converge':
        return ['hit', 'pop'];
      case 'typewriter':
        return ['typing-digital', 'typing'];
      case 'scramble':
        return ['glitch-2', 'typing-digital', 'glitch'];
      case 'gradientSweep':
        return ['sparkle', 'swoosh'];
      case 'letterDrop':
      case 'splitStagger':
        return ['pop-2', 'bubble'];
      case 'beatPulse':
        return ['pop', 'bong'];
      case 'marker':
        return ['scroll', 'swoosh'];
      case 'paperCard':
      case 'titleDemote':
        return ['whoosh-2', 'chop'];
      case 'slotCycle':
        return ['click', 'switch'];
      case 'flyingWords':
      case 'leadZoom':
        return ['whoosh', 'swoosh'];
      default:
        return null;
    }
  return null;
};

/** the sound follows what the words say; `key` is also the my-sfx folder use (e.g. 金钱 → money) */
const CUES: { key: string; re: RegExp; pool: string[] }[] = [
  { key: 'question', re: /[?？]|为什么|怎么办|怎么|难道|吗$/, pool: ['question'] },
  { key: 'twist', re: /等等|等一下|没想到|反转|打脸|画风突变/, pool: ['record-scratch', 'glitch-3'] },
  { key: 'laugh', re: /哈哈|笑死|离谱|搞笑|尴尬|冷场|无语/, pool: ['rimshot', 'boing', 'crickets', 'crowd-laugh', 'clown-horn'] },
  { key: 'error', re: /错|坑|翻车|失败|太贵|别再|千万别|不要|没用|亏|骗|崩/, pool: ['buzzer', 'error', 'sad-trombone', 'bong'] },
  { key: 'wow', re: /哇|震惊|惊人|居然|竟然|天哪|暴涨|暴跌|翻倍|疯了|炸裂/, pool: ['crowd-wow', 'gasp', 'cymbal', 'crowd-ooh'] },
  { key: 'danger', re: /危险|风险|警告|小心|紧张|致命|危机/, pool: ['heartbeat', 'suspense'] },
  { key: 'time', re: /倒计时|来不及|截止|分钟内|秒内|最后\s*\d+\s*(天|小时|分钟)/, pool: ['clock-tick', 'countdown'] },
  { key: 'photo', re: /拍照|照片|截图|相机|快门/, pool: ['shutter', 'camera-flash'] },
  { key: 'phone', re: /手机|微信|消息|私信|来电/, pool: ['phone-vibrate', 'notify'] },
  { key: 'paper', re: /报告|论文|文件|合同|笔记|文档|这本书|一本书/, pool: ['page-turn', 'book-flip'] },
  { key: 'money', re: /[¥$￥]|\d+(\.\d+)?\s*(万|亿)?\s*(元|块|美元|美金|刀)|赚|收入|利润|工资|价格|成本|省钱|花钱|估值|市值/, pool: ['cash-register', 'coin-drop', 'coins-handle', 'sparkle'] },
  { key: 'number', re: /\d+(\.\d+)?\s*(%|％|倍|万|亿|秒|分钟|小时|天|年)/, pool: ['sparkle', 'ding', 'correct'] },
  { key: 'success', re: /免费|终于|成功|搞定|上线|发布|完成|做到|赢/, pool: ['success', 'tada', 'correct', 'sparkle', 'applause'] },
];
const contentCue = (it: TimelineItem): { key: string; pool: string[] } | null => {
  if (it.type !== 'text' && it.type !== 'lowerThird') return null;
  const t = String(it.props.text ?? it.props.title ?? '').replace(/[【】]/g, '');
  if (!t) return null;
  return CUES.find((c) => c.re.test(t)) ?? null;
};

/** the user's own sounds (my-sfx/) filed for this kind of moment come first */
const mineFor = (key: string) => SFX.filter((s) => s.cat === 'mine' && s.use?.includes(key)).map((s) => s.id);

/** small deterministic random generator, so the same seed gives the same arrangement */
const rng = (seed: number) => {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const SFX_TRACKS = ['sfx1', 'sfx2'] as const;

const asPool = (v: string | string[] | null | undefined) => (v == null ? null : (Array.isArray(v) ? v : [v]).filter((x) => sfxById(x)));

/**
 * Sound effects for the visual moments on the timeline. Effects added earlier by this function
 * (props.auto) are replaced; sounds the user placed by hand are kept and respected.
 */
export const autoSfx = (p: Project, map: Partial<Record<SfxRule, string | string[] | null>> = {}, opts: AutoSfxOptions = {}) => {
  const fps = p.fps;
  const sec = (f: number) => f / fps;
  const { min, spacing } = DENSITY[opts.density ?? 'normal'];
  const rand = rng(opts.seed ?? 7);
  const pools: Record<string, string[] | null> = { ...DEFAULT_SFX_MAP };
  for (const [k, v] of Object.entries(map)) pools[k] = asPool(v as any);
  const keep = p.items.filter((i) => !(i.type === 'sfx' && i.props.auto));
  const manual = keep.filter((i) => i.type === 'sfx');

  // chapters: every agenda / chapter tag / paper title opens a new section with its own palette
  const sectionStarts = keep.filter((i) => i.type === 'agenda' || i.type === 'chapterTag' || (i.type === 'text' && ['paperCard', 'titleDemote'].includes(i.props.style))).map((i) => i.start).sort((a, b) => a - b);
  const sectionOf = (f: number) => sectionStarts.filter((s) => s <= f).length;

  type M = { it: TimelineItem; rule: SfxRule; imp: number; pool: string[]; at: number; cue: boolean };
  const moments: M[] = [];
  for (const it of keep) {
    if (!(isFxTrack(it.track) || it.track === 'camera' || it.track === 'bg')) continue;
    const rule = ruleOf(it, fps);
    if (!rule || pools[rule] === null) continue;
    const cue = contentCue(it);
    const pool = [...new Set(asPool([...mineFor(cue?.key ?? rule), ...(cue?.pool ?? motionPool(it) ?? pools[rule] ?? [])]) ?? [])];
    if (!pool.length) continue;
    // the visual lands a moment after the item starts
    moments.push({ it, rule, imp: IMPORTANCE[rule] + (cue ? 1 : 0), pool, at: Math.max(0, it.start + Math.round(0.02 * fps)), cue: !!cue });
  }

  // 1) choose which moments sound: most important first, minor ones only where there is room
  const taken: number[] = manual.map((i) => i.start);
  const nearest = (f: number) => taken.reduce((m, t) => Math.min(m, Math.abs(t - f)), Infinity) / fps;
  const chosen: M[] = [];
  for (const m of [...moments].sort((a, b) => b.imp - a.imp || a.at - b.at)) {
    const need = m.imp >= 4 ? min : m.imp === 3 ? Math.max(min, spacing * 0.6) : spacing;
    if (nearest(m.at) < need) continue;
    chosen.push(m);
    taken.push(m.at);
  }
  chosen.sort((a, b) => a.at - b.at);

  // 2) pick the sounds
  const used: Record<string, number> = {};
  const lastForRule: Record<string, string> = {};
  const added: TimelineItem[] = [];
  let prev: { m: M; sound: string; rate: number; run: number } | null = null;
  let lastRiser = -Infinity;
  let seq = 0;
  const place = (start: number, sound: string, volume: number, rate: number, extra: Record<string, any> = {}, maxDur?: number) => {
    const s = sfxById(sound)!;
    let dur = Math.max(1, Math.round((s.dur / rate) * fps));
    if (maxDur) dur = Math.max(1, Math.min(dur, maxDur));
    const track = SFX_TRACKS.find((t) => !keep.concat(added).some((o) => o.track === t && o.start < start + dur && start < o.start + o.duration)) ?? 'sfx2';
    added.push({ id: `sfx${Date.now().toString(36)}${(seq++).toString(36)}`, track, type: 'sfx', start, duration: dur, props: { sound: s.id, volume: Math.round(volume * 100) / 100, rate: Math.round(rate * 1000) / 1000, auto: true, ...extra } });
    used[s.id] = (used[s.id] ?? 0) + 1;
  };

  for (const m of chosen) {
    // build-up before the biggest moments (at most every 20 s, never on top of another sound)
    if (['agenda', 'transition', 'punch', 'shake'].includes(m.rule) && sec(m.at) >= 2.2 && sec(m.at) - lastRiser >= 20) {
      // the user's own build-ups first, otherwise a different built-in one each time
      const options = [...mineFor('buildup'), ...BUILDUPS].filter((x) => sfxById(x));
      const fresh = options.filter((x) => !used[x]);
      const pick = (fresh.length ? fresh : options)[Math.floor(rand() * Math.min(2, (fresh.length ? fresh : options).length))] ?? 'riser';
      const rs = sfxById(pick)!;
      const startR = m.at - Math.round(rs.dur * fps);
      if (startR >= 0 && !taken.some((t) => t > startR && t < m.at)) {
        place(startR, pick, 0.32, 1, { buildUp: true });
        lastRiser = sec(m.at);
      }
    }
    // a run of similar moments → a rising motif
    const inRun = prev && prev.m.rule === m.rule && !m.cue && !prev.m.cue && sec(m.at - prev.m.at) <= 3.5 && prev.run < 5 && !FIXED_PITCH.has(prev.sound);
    let sound: string;
    let rate: number;
    let run = 0;
    if (inRun) {
      sound = prev!.sound;
      rate = Math.min(1.3, prev!.rate * 1.06);
      run = prev!.run + 1;
    } else {
      // this chapter's palette: rotate the pool, then a weighted pick that avoids repeats
      const sect = sectionOf(m.at);
      const rot = m.pool.map((_, i) => m.pool[(i + sect) % m.pool.length]);
      const total = chosen.length || 1;
      const weights = rot.map((x, i) => {
        let w = [3, 2, 1.5, 1, 1][i] ?? 1;
        if (rot.length > 1 && (x === prev?.sound || x === lastForRule[m.rule])) w *= 0.08;
        if ((used[x] ?? 0) > total * 0.3) w *= 0.2; // nothing dominates the video
        return w;
      });
      let r = rand() * weights.reduce((a, b) => a + b, 0);
      let k = 0;
      while (k < rot.length - 1 && (r -= weights[k]) > 0) k++;
      sound = rot[k];
      rate = FIXED_PITCH.has(sound) ? 1 : 0.95 + rand() * 0.1;
    }
    const base = m.imp >= 5 ? 0.8 : m.imp === 4 ? 0.7 : m.imp === 3 ? 0.6 : m.imp === 2 ? 0.5 : 0.42;
    const volume = base * (0.88 + rand() * 0.12);
    // typing lasts as long as the text takes to type (and never longer than the box is on screen)
    const maxDur = m.rule === 'prompt' || sound.startsWith('typing') ? Math.max(1, Math.min(m.it.duration, Math.round(Math.min(String(m.it.props.text ?? '').length / Number(m.it.props.cps ?? 14), 4) * fps))) : undefined;
    place(m.at, sound, volume, rate, {}, maxDur);
    lastForRule[m.rule] = sound;
    prev = { m, sound, rate, run };
  }

  const variety = Object.keys(used).length;
  const top = Object.entries(used).sort((a, b) => b[1] - a[1])[0];
  return { items: [...keep, ...added], count: added.length, removed: p.items.length - keep.length, variety, top: top ? { sound: sfxById(top[0])?.label ?? top[0], n: top[1] } : null };
};

/** volume of a music bed at an absolute frame: fades and ducking under speech (subtitles) */
export const musicVolume = (it: TimelineItem, abs: number, fps: number, speech: { start: number; end: number }[]) => {
  const base = it.props.muted ? 0 : Number(it.props.volume ?? 0.5);
  const local = abs - it.start;
  const fi = Number(it.props.fadeIn ?? 0) * fps;
  const fo = Number(it.props.fadeOut ?? 0) * fps;
  let v = base;
  if (fi > 0 && local < fi) v *= local / fi;
  if (fo > 0 && local > it.duration - fo) v *= Math.max(0, (it.duration - local) / fo);
  if (it.props.duck) {
    const level = Number(it.props.duckLevel ?? 0.3);
    const ramp = Math.round(0.3 * fps);
    // how far this frame is from speech, smoothed over the ramp
    let near = Infinity;
    for (const s of speech) {
      if (abs >= s.start && abs < s.end) {
        near = 0;
        break;
      }
      near = Math.min(near, abs < s.start ? s.start - abs : abs - s.end);
    }
    const k = near >= ramp ? 1 : near / ramp; // 0 under speech, 1 away from it
    v *= level + (1 - level) * k;
  }
  return Math.max(0, Math.min(2, v));
};

export const isSfxTrack = (t: string) => t === 'sfx1' || t === 'sfx2';
