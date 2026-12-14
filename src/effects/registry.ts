// Every effect / clip type the workbench knows about.
// `fields` drives the right-hand property panel automatically.
import { CUSTOM_META } from '../custom/meta.gen.ts';
import { SFX } from '../sfx.ts';
import type { CustomMeta } from '../custom/types.ts';

export type Field =
  | { key: string; label: string; kind: 'number'; min: number; max: number; step?: number; unit?: string }
  | { key: string; label: string; kind: 'text' }
  | { key: string; label: string; kind: 'textarea'; hint?: string }
  | { key: string; label: string; kind: 'color' }
  | { key: string; label: string; kind: 'bool' }
  | { key: string; label: string; kind: 'image' }
  | { key: string; label: string; kind: 'select'; options: { value: string; label: string }[] };

export type Category = 'camera' | 'text' | 'scene' | 'image' | 'chart' | 'effect' | 'custom' | 'sound';
export type Lane = 'camera' | 'fx' | 'video' | 'audio' | 'subtitle' | 'sfx';

export interface EffectDef {
  type: string;
  label: string;
  lane: Lane;
  color: string; // timeline block color
  fields: Field[];
}

export interface Preset {
  id: string;
  label: string;
  icon: string;
  category: Category;
  type: string;
  seconds: number;
  props: Record<string, any>;
}

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'camera', label: '镜头' },
  { id: 'text', label: '文字' },
  { id: 'scene', label: '画面 / 转场' },
  { id: 'image', label: '图片 / 插画' },
  { id: 'chart', label: '数据图表' },
  { id: 'effect', label: '特效 / 节奏' },
  { id: 'custom', label: '我的动效（Remotion 组件）' },
];

const opt = (...pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }));

const POS: Field[] = [
  { key: 'x', label: '水平位置', kind: 'number', min: 0, max: 100, unit: '%' },
  { key: 'y', label: '垂直位置', kind: 'number', min: 0, max: 100, unit: '%' },
  { key: 'w', label: '宽度', kind: 'number', min: 5, max: 100, unit: '%' },
];

const CHART_COMMON: Field[] = [
  { key: 'title', label: '标题', kind: 'text' },
  { key: 'unit', label: '单位', kind: 'text' },
  { key: 'color', label: '主色', kind: 'color' },
  { key: 'card', label: '白色卡片底', kind: 'bool' },
  { key: 'animSec', label: '动画时长', kind: 'number', min: 0.2, max: 4, step: 0.1, unit: '秒' },
  ...POS,
];

const ENTER = opt(
  ['pop', '弹出'],
  ['fade', '淡入'],
  ['slideUp', '从下滑入'],
  ['slideLeft', '从左滑入'],
  ['slideRight', '从右滑入'],
  ['drop', '从上掉落'],
  ['wipe', '擦除显现'],
  ['attention', '求关注弹跳'],
  ['none', '无'],
);

const TEXT_STYLES = opt(
  ['blurSlide', '逐词虚焦浮现'],
  ['marker', '马克笔划重点'],
  ['typewriter', '打字机'],
  ['slotCycle', '词槽轮换'],
  ['outlineFill', '空心字填色'],
  ['leadZoom', '首词放大集结'],
  ['flyingWords', '关键词飞入'],
  ['scramble', '乱码解码'],
  ['gradientSweep', '渐变扫光'],
  ['splitStagger', '逐字裂升'],
  ['letterDrop', '字符坠落弹跳'],
  ['beatPulse', '节拍脉冲'],
  ['converge', '双词对撞合拢'],
  ['titleDemote', '大标题降为角标'],
  ['paperCard', '纸面标题卡'],
  ['slam', '重击砸入'],
  ['riso', '套印错位冲击'],
  ['letterspace', '字距收拢显影'],
  ['braceExpand', '花括号展开'],
);

const IMG_POS: Field[] = [
  { key: 'x', label: '中心 X', kind: 'number', min: 0, max: 100, unit: '%' },
  { key: 'y', label: '中心 Y', kind: 'number', min: 0, max: 100, unit: '%' },
  { key: 'w', label: '宽', kind: 'number', min: 2, max: 100, unit: '%' },
  { key: 'h', label: '高', kind: 'number', min: 2, max: 100, unit: '%' },
];

export const DEFS: Record<string, EffectDef> = {
  // ---------- base clips ----------
  clip: {
    type: 'clip',
    label: '视频片段',
    lane: 'video',
    color: '#3b6fd8',
    fields: [
      { key: 'volume', label: '音量', kind: 'number', min: 0, max: 2, step: 0.05 },
      { key: 'fit', label: '填充方式', kind: 'select', options: opt(['cover', '铺满裁切'], ['contain', '完整显示']) },
    ],
  },
  audioClip: {
    type: 'audioClip',
    label: '音频片段',
    lane: 'audio',
    color: '#2f9e6e',
    fields: [
      { key: 'volume', label: '音量', kind: 'number', min: 0, max: 2, step: 0.05 },
      { key: 'fadeIn', label: '淡入', kind: 'number', min: 0, max: 10, step: 0.1, unit: '秒' },
      { key: 'fadeOut', label: '淡出', kind: 'number', min: 0, max: 10, step: 0.1, unit: '秒' },
      { key: 'duck', label: '自动闪避（说话时变小）', kind: 'bool' },
      { key: 'duckLevel', label: '闪避时的音量比例', kind: 'number', min: 0, max: 1, step: 0.05 },
    ],
  },
  sfx: {
    type: 'sfx',
    label: '音效',
    lane: 'sfx',
    color: '#4f6b78',
    fields: [
      { key: 'sound', label: '音效', kind: 'select', options: SFX.map((s) => ({ value: s.id, label: `${s.label}（${s.hint}）` })) },
      { key: 'volume', label: '音量', kind: 'number', min: 0, max: 2, step: 0.05 },
      { key: 'rate', label: '音调 / 速度（1 = 原样，大于 1 更高更快）', kind: 'number', min: 0.5, max: 2, step: 0.01 },
    ],
  },
  subtitle: {
    type: 'subtitle',
    label: '字幕',
    lane: 'subtitle',
    color: '#8a8f98',
    fields: [{ key: 'text', label: '字幕文字', kind: 'textarea' }],
  },

  // ---------- camera ----------
  zoom: {
    type: 'zoom',
    label: '推拉镜头',
    lane: 'camera',
    color: '#d9822b',
    fields: [
      { key: 'from', label: '起始缩放', kind: 'number', min: 1, max: 3, step: 0.01 },
      { key: 'to', label: '目标缩放', kind: 'number', min: 1, max: 3, step: 0.01 },
      { key: 'focusX', label: '焦点 X', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'focusY', label: '焦点 Y', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'mode', label: '运动方式', kind: 'select', options: opt(['ramp', '快速推到位后保持'], ['linear', '全程缓慢运动']) },
      { key: 'rampSec', label: '推进时长', kind: 'number', min: 0.1, max: 3, step: 0.05, unit: '秒' },
      { key: 'returnOut', label: '结束时回到原样', kind: 'bool' },
    ],
  },
  pan: {
    type: 'pan',
    label: '平移镜头',
    lane: 'camera',
    color: '#d9822b',
    fields: [
      { key: 'scale', label: '放大倍数', kind: 'number', min: 1.05, max: 2.5, step: 0.01 },
      { key: 'direction', label: '方向', kind: 'select', options: opt(['left', '向左'], ['right', '向右'], ['up', '向上'], ['down', '向下']) },
    ],
  },
  shake: {
    type: 'shake',
    label: '镜头抖动',
    lane: 'camera',
    color: '#d9822b',
    fields: [
      { key: 'intensity', label: '强度', kind: 'number', min: 1, max: 40 },
      { key: 'zoom', label: '同时放大', kind: 'number', min: 1, max: 1.5, step: 0.01 },
    ],
  },
  pip: {
    type: 'pip',
    label: '画中画',
    lane: 'camera',
    color: '#c9672e',
    fields: [
      { key: 'corner', label: '位置', kind: 'select', options: opt(['br', '右下'], ['bl', '左下'], ['tr', '右上'], ['tl', '左上']) },
      { key: 'size', label: '大小', kind: 'number', min: 15, max: 60, unit: '%' },
      { key: 'shape', label: '形状', kind: 'select', options: opt(['rounded', '圆角'], ['circle', '圆形'], ['square', '直角']) },
      { key: 'bgColor', label: '背景色', kind: 'color' },
      { key: 'bgImage', label: '背景图', kind: 'image' },
    ],
  },
  split: {
    type: 'split',
    label: '分屏',
    lane: 'camera',
    color: '#c9672e',
    fields: [
      { key: 'side', label: '视频在', kind: 'select', options: opt(['left', '左/上'], ['right', '右/下']) },
      { key: 'ratio', label: '视频占比', kind: 'number', min: 20, max: 80, unit: '%' },
      { key: 'image', label: '另一侧图片', kind: 'image' },
      { key: 'bgColor', label: '另一侧底色', kind: 'color' },
    ],
  },

  // ---------- scene ----------
  transition: {
    type: 'transition',
    label: '转场',
    lane: 'fx',
    color: '#9b59b6',
    fields: [
      {
        key: 'style',
        label: '样式',
        kind: 'select',
        options: opt(
          ['wipe', '色块划过'],
          ['flash', '白闪'],
          ['flashTriple', '三连白闪'],
          ['circle', '圆形遮罩'],
          ['iris', '光圈（可定圆心）'],
          ['blur', '模糊过渡'],
          ['zoomBurst', '推进流白'],
          ['stripes', '条纹划过'],
          ['blinds', '百叶窗'],
          ['barnDoor', '对开门'],
          ['pushUp', '底边上推'],
          ['inkBleed', '墨渗'],
          ['glitchTear', '故障撕裂'],
          ['mosaic', '瓦片翻转'],
          ['lineCarry', '线条接力'],
        ),
      },
      { key: 'color', label: '颜色', kind: 'color' },
      { key: 'color2', label: '第二颜色（百叶窗/瓦片）', kind: 'color' },
      { key: 'x', label: '光圈圆心 X', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'y', label: '光圈圆心 Y', kind: 'number', min: 0, max: 100, unit: '%' },
    ],
  },

  // ---------- text ----------
  text: {
    type: 'text',
    label: '文字',
    lane: 'fx',
    color: '#d94f8a',
    fields: [
      { key: 'text', label: '文字（空格分词，【】标重点）', kind: 'textarea' },
      { key: 'style', label: '动效风格', kind: 'select', options: TEXT_STYLES },
      { key: 'words', label: '轮换词（仅词槽轮换，用 | 分隔）', kind: 'text' },
      { key: 'sub', label: '副标题', kind: 'text' },
      { key: 'subColor', label: '副标题颜色', kind: 'color' },
      { key: 'size', label: '字号', kind: 'number', min: 24, max: 320 },
      { key: 'color', label: '文字颜色', kind: 'color' },
      { key: 'accent', label: '重点色', kind: 'color' },
      { key: 'font', label: '字体', kind: 'select', options: opt(['sans', '黑体'], ['serif', '宋体/衬线'], ['mono', '等宽']) },
      { key: 'weight', label: '字重', kind: 'select', options: opt(['400', '常规'], ['600', '中粗'], ['800', '粗'], ['900', '特粗']) },
      { key: 'align', label: '对齐', kind: 'select', options: opt(['center', '居中'], ['left', '左对齐']) },
      { key: 'x', label: '位置 X', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'y', label: '位置 Y', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'bg', label: '背景', kind: 'select', options: opt(['none', '无（叠在画面上）'], ['pill', '黑色胶囊'], ['card', '白色卡片'], ['paper', '全屏纸面'], ['dark', '全屏暗场']) },
      { key: 'speed', label: '速度', kind: 'number', min: 0.3, max: 3, step: 0.05 },
      { key: 'joinSpaces', label: '词之间留空格', kind: 'bool' },
      { key: 'pill', label: '词槽用胶囊底', kind: 'bool' },
      { key: 'italicAccent', label: '重点词斜体', kind: 'bool' },
      { key: 'shadow', label: '文字阴影', kind: 'bool' },
      { key: 'beatSec', label: '节拍间隔（仅节拍脉冲）', kind: 'number', min: 0.2, max: 2, step: 0.05, unit: '秒' },
      { key: 'exitSec', label: '淡出时长', kind: 'number', min: 0, max: 1.5, step: 0.05, unit: '秒' },
    ],
  },

  // ---------- effects / rhythm ----------
  spotlight: {
    type: 'spotlight',
    label: '聚光灯',
    lane: 'fx',
    color: '#5b6cff',
    fields: [
      { key: 'mode', label: '方式', kind: 'select', options: opt(['focus', '收拢到目标'], ['sweep', '从左扫到右']) },
      { key: 'x', label: '光心 X', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'y', label: '光心 Y', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'radius', label: '光圈大小', kind: 'number', min: 4, max: 60, unit: '%' },
      { key: 'darkness', label: '周围暗度', kind: 'number', min: 0.2, max: 1, step: 0.02 },
    ],
  },
  sheen: {
    type: 'sheen',
    label: '扫光',
    lane: 'fx',
    color: '#5b6cff',
    fields: [...IMG_POS, { key: 'angle', label: '角度', kind: 'number', min: 0, max: 180, unit: '°' }, { key: 'repeat', label: '次数', kind: 'number', min: 1, max: 6 }, { key: 'radius', label: '圆角', kind: 'number', min: 0, max: 200 }, { key: 'color', label: '光的颜色', kind: 'color' }],
  },
  reticle: {
    type: 'reticle',
    label: '准星锁定',
    lane: 'fx',
    color: '#5b6cff',
    fields: [...IMG_POS, { key: 'label', label: '标签文字', kind: 'text' }, { key: 'color', label: '颜色', kind: 'color' }, { key: 'crosshair', label: '中心十字', kind: 'bool' }],
  },
  scanline: {
    type: 'scanline',
    label: '扫描线',
    lane: 'fx',
    color: '#5b6cff',
    fields: [{ key: 'color', label: '颜色', kind: 'color' }, { key: 'trail', label: '拖尾', kind: 'bool' }, { key: 'tint', label: '扫过处着色', kind: 'bool' }],
  },
  ripple: {
    type: 'ripple',
    label: '波纹',
    lane: 'fx',
    color: '#5b6cff',
    fields: [
      { key: 'x', label: '中心 X', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'y', label: '中心 Y', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'size', label: '扩散范围', kind: 'number', min: 5, max: 100, unit: '%' },
      { key: 'count', label: '圈数', kind: 'number', min: 1, max: 8 },
      { key: 'periodSec', label: '周期', kind: 'number', min: 0.4, max: 4, step: 0.1, unit: '秒' },
      { key: 'color', label: '颜色', kind: 'color' },
      { key: 'filled', label: '填充', kind: 'bool' },
    ],
  },
  frameSnap: {
    type: 'frameSnap',
    label: '品牌画框',
    lane: 'fx',
    color: '#5b6cff',
    fields: [{ key: 'color', label: '颜色', kind: 'color' }, { key: 'thickness', label: '粗细', kind: 'number', min: 1, max: 12, step: 0.5, unit: '%' }, { key: 'radius', label: '内圆角', kind: 'number', min: 0, max: 120 }],
  },
  ambient: {
    type: 'ambient',
    label: '氛围背景',
    lane: 'fx',
    color: '#6c757d',
    fields: [
      { key: 'style', label: '样式', kind: 'select', options: opt(['aurora', '极光柔焦（浅底）'], ['orbs', '暗场光斑']) },
      { key: 'base', label: '底色', kind: 'color' },
      { key: 'c1', label: '颜色 1', kind: 'color' },
      { key: 'c2', label: '颜色 2', kind: 'color' },
      { key: 'c3', label: '颜色 3', kind: 'color' },
      { key: 'opacity', label: '不透明度', kind: 'number', min: 0.1, max: 1, step: 0.05 },
    ],
  },
  quadSplit: {
    type: 'quadSplit',
    label: '四宫格',
    lane: 'fx',
    color: '#5b6cff',
    fields: [
      { key: 'img1', label: '左上', kind: 'image' },
      { key: 'img2', label: '右上', kind: 'image' },
      { key: 'img3', label: '左下', kind: 'image' },
      { key: 'img4', label: '右下', kind: 'image' },
      { key: 'stagger', label: '依次闪现', kind: 'bool' },
      { key: 'gap', label: '间隙', kind: 'number', min: 0, max: 5, step: 0.1, unit: '%' },
      { key: 'radius', label: '圆角', kind: 'number', min: 0, max: 60 },
      { key: 'bgColor', label: '底色', kind: 'color' },
    ],
  },
  parallax: {
    type: 'parallax',
    label: '分层视差',
    lane: 'fx',
    color: '#1f9bb5',
    fields: [
      { key: 'bg', label: '远景（铺满）', kind: 'image' },
      { key: 'mid', label: '中景（透明PNG）', kind: 'image' },
      { key: 'fg', label: '近景（透明PNG）', kind: 'image' },
      { key: 'direction', label: '方向', kind: 'select', options: opt(['left', '向左'], ['right', '向右']) },
      { key: 'amount', label: '移动幅度', kind: 'number', min: 2, max: 20, unit: '%' },
    ],
  },

  // ---------- tech-explainer blocks ----------
  focus: {
    type: 'focus',
    label: '聚焦模糊',
    lane: 'fx',
    color: '#5b6cff',
    fields: [
      { key: 'blur', label: '模糊程度', kind: 'number', min: 2, max: 40 },
      { key: 'dim', label: '蒙版浓度', kind: 'number', min: 0, max: 0.9, step: 0.05 },
      { key: 'color', label: '蒙版颜色', kind: 'select', options: opt(['white', '白（浅色画面）'], ['black', '黑（深色画面）']) },
      { key: 'inSec', label: '模糊过渡时长', kind: 'number', min: 0.05, max: 1.5, step: 0.05, unit: '秒' },
    ],
  },
  chapterTag: {
    type: 'chapterTag',
    label: '章节角标',
    lane: 'fx',
    color: '#d94f8a',
    fields: [
      { key: 'num', label: '序号', kind: 'text' },
      { key: 'label', label: '章节名', kind: 'text' },
      { key: 'position', label: '位置', kind: 'select', options: opt(['tl', '左上'], ['tr', '右上']) },
      { key: 'color', label: '底色', kind: 'color' },
      { key: 'scale', label: '大小', kind: 'number', min: 0.5, max: 2, step: 0.05 },
    ],
  },
  agenda: {
    type: 'agenda',
    label: '章节目录卡',
    lane: 'fx',
    color: '#d94f8a',
    fields: [
      { key: 'items', label: '全部章节（每行一个）', kind: 'textarea' },
      { key: 'current', label: '当前是第几章', kind: 'number', min: 1, max: 20 },
      { key: 'accent', label: '序号颜色', kind: 'color' },
      { key: 'y', label: '高度位置', kind: 'number', min: 10, max: 90, unit: '%' },
      { key: 'scale', label: '大小', kind: 'number', min: 0.4, max: 1.6, step: 0.05 },
    ],
  },
  promptBox: {
    type: 'promptBox',
    label: 'AI 对话框打字',
    lane: 'fx',
    color: '#d94f8a',
    fields: [
      { key: 'text', label: '要打出来的话', kind: 'textarea' },
      { key: 'placeholder', label: '空白时的提示语', kind: 'text' },
      { key: 'cps', label: '打字速度（字/秒）', kind: 'number', min: 3, max: 40 },
      { key: 'theme', label: '样式', kind: 'select', options: opt(['light', '浅色'], ['dark', '深色']) },
      { key: 'accent', label: '光标颜色', kind: 'color' },
      ...POS,
    ],
  },
  quoteCards: {
    type: 'quoteCards',
    label: '评论卡',
    lane: 'fx',
    color: '#d94f8a',
    fields: [
      { key: 'title', label: '标题', kind: 'text' },
      { key: 'data', label: '评论（每行：原话|作者|点赞数）', kind: 'textarea' },
      { key: 'dark', label: '深色卡片', kind: 'bool' },
      ...POS,
    ],
  },

  // ---------- data (new) ----------
  gauge: {
    type: 'gauge',
    label: '仪表盘',
    lane: 'fx',
    color: '#e0a526',
    fields: [
      { key: 'title', label: '标题', kind: 'text' },
      { key: 'label', label: '读数说明', kind: 'text' },
      { key: 'min', label: '最小值', kind: 'number', min: -1000, max: 1000 },
      { key: 'max', label: '最大值', kind: 'number', min: -1000, max: 100000 },
      { key: 'value', label: '读数', kind: 'number', min: -1000, max: 100000, step: 0.1 },
      { key: 'decimals', label: '小数位', kind: 'number', min: 0, max: 3 },
      { key: 'unit', label: '单位', kind: 'text' },
      { key: 'selftest', label: '先满弧自检再回落', kind: 'bool' },
      ...CHART_COMMON.filter((f) => f.key !== 'title' && f.key !== 'unit'),
    ],
  },
  beforeAfter: {
    type: 'beforeAfter',
    label: '前后对比拉杆',
    lane: 'fx',
    color: '#e0a526',
    fields: [
      { key: 'before', label: '之前（左）', kind: 'image' },
      { key: 'after', label: '之后（右）', kind: 'image' },
      { key: 'beforeLabel', label: '左标签', kind: 'text' },
      { key: 'afterLabel', label: '右标签', kind: 'text' },
      { key: 'final', label: '拉杆停在', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'aspect', label: '高宽比', kind: 'number', min: 30, max: 150, unit: '%' },
      ...POS,
    ],
  },
  timelineTravel: {
    type: 'timelineTravel',
    label: '时间轴横移',
    lane: 'fx',
    color: '#e0a526',
    fields: [
      { key: 'data', label: '节点（每行：时间,事件）', kind: 'textarea' },
      { key: 'color', label: '高亮色', kind: 'color' },
      { key: 'ink', label: '文字颜色', kind: 'color' },
      { key: 'bg', label: '背景色（留空=透明）', kind: 'text' },
      { key: 'y', label: '高度位置', kind: 'number', min: 10, max: 90, unit: '%' },
    ],
  },
  liveLine: {
    type: 'liveLine',
    label: '实时走势线',
    lane: 'fx',
    color: '#e0a526',
    fields: [
      { key: 'label', label: '名称', kind: 'text' },
      { key: 'from', label: '起始值', kind: 'number', min: -100000, max: 100000, step: 0.1 },
      { key: 'to', label: '结束值', kind: 'number', min: -100000, max: 100000, step: 0.1 },
      { key: 'volatility', label: '波动', kind: 'number', min: 0, max: 2, step: 0.05 },
      { key: 'decimals', label: '小数位', kind: 'number', min: 0, max: 3 },
      { key: 'unit', label: '单位', kind: 'text' },
      { key: 'color', label: '线条颜色', kind: 'color' },
      { key: 'card', label: '白色卡片底', kind: 'bool' },
      ...POS,
    ],
  },

  // ---------- camera (new) ----------
  crash: {
    type: 'crash',
    label: '急推特写',
    lane: 'camera',
    color: '#d9822b',
    fields: [
      { key: 'to', label: '推到', kind: 'number', min: 1.1, max: 4, step: 0.05 },
      { key: 'focusX', label: '焦点 X', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'focusY', label: '焦点 Y', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'punchSec', label: '急推时长', kind: 'number', min: 0.05, max: 1, step: 0.01, unit: '秒' },
      { key: 'overshoot', label: '过冲回弹', kind: 'bool' },
      { key: 'returnOut', label: '结束时拉回', kind: 'bool' },
    ],
  },
  whip: {
    type: 'whip',
    label: '甩镜',
    lane: 'camera',
    color: '#d9822b',
    fields: [
      { key: 'direction', label: '方向', kind: 'select', options: opt(['left', '向左甩'], ['right', '向右甩']) },
      { key: 'blur', label: '动态模糊', kind: 'number', min: 0, max: 80 },
    ],
  },
  tilt3d: {
    type: 'tilt3d',
    label: '3D 侧立',
    lane: 'camera',
    color: '#d9822b',
    fields: [
      { key: 'side', label: '近的一侧', kind: 'select', options: opt(['right', '右近左远'], ['left', '左近右远']) },
      { key: 'angle', label: '侧转角度', kind: 'number', min: 5, max: 70, unit: '°' },
      { key: 'tiltX', label: '俯仰角度', kind: 'number', min: -30, max: 30, unit: '°' },
      { key: 'scale', label: '缩放', kind: 'number', min: 0.4, max: 1.2, step: 0.01 },
    ],
  },
  orbit: {
    type: 'orbit',
    label: '环绕',
    lane: 'camera',
    color: '#d9822b',
    fields: [{ key: 'angle', label: '环绕角度', kind: 'number', min: 2, max: 40, unit: '°' }],
  },
  jumpcut: {
    type: 'jumpcut',
    label: '跳切推近',
    lane: 'camera',
    color: '#d9822b',
    fields: [
      { key: 'steps', label: '级数', kind: 'number', min: 2, max: 5 },
      { key: 'to', label: '最终放大', kind: 'number', min: 1.1, max: 3, step: 0.05 },
      { key: 'focusX', label: '焦点 X', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'focusY', label: '焦点 Y', kind: 'number', min: 0, max: 100, unit: '%' },
    ],
  },
  freeze: {
    type: 'freeze',
    label: '定格',
    lane: 'camera',
    color: '#c9672e',
    fields: [
      { key: 'label', label: '定格标签', kind: 'text' },
      { key: 'color', label: '标签颜色', kind: 'color' },
      { key: 'labelX', label: '标签 X', kind: 'number', min: 0, max: 90, unit: '%' },
      { key: 'labelY', label: '标签 Y', kind: 'number', min: 0, max: 90, unit: '%' },
      { key: 'desaturate', label: '变黑白', kind: 'bool' },
      { key: 'zoom', label: '轻推', kind: 'number', min: 1, max: 1.4, step: 0.01 },
    ],
  },
  lowerThird: {
    type: 'lowerThird',
    label: '信息条',
    lane: 'fx',
    color: '#9b59b6',
    fields: [
      { key: 'title', label: '主标题', kind: 'text' },
      { key: 'subtitle', label: '副标题', kind: 'text' },
      { key: 'color', label: '强调色', kind: 'color' },
      { key: 'position', label: '位置', kind: 'select', options: opt(['bl', '左下'], ['br', '右下'], ['tl', '左上'], ['tr', '右上']) },
      { key: 'scale', label: '大小', kind: 'number', min: 0.5, max: 2, step: 0.05 },
    ],
  },
  annotate: {
    type: 'annotate',
    label: '手绘标注',
    lane: 'fx',
    color: '#e05d5d',
    fields: [
      { key: 'shape', label: '形状', kind: 'select', options: opt(['circle', '圈出'], ['underline', '下划线'], ['arrow', '箭头'], ['box', '方框'], ['check', '对勾'], ['cross', '叉']) },
      { key: 'x', label: '中心 X', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'y', label: '中心 Y', kind: 'number', min: 0, max: 100, unit: '%' },
      { key: 'w', label: '宽', kind: 'number', min: 2, max: 100, unit: '%' },
      { key: 'h', label: '高', kind: 'number', min: 2, max: 100, unit: '%' },
      { key: 'rotate', label: '旋转（箭头方向）', kind: 'number', min: -180, max: 180, unit: '°' },
      { key: 'color', label: '颜色', kind: 'color' },
      { key: 'stroke', label: '线宽', kind: 'number', min: 2, max: 30 },
      { key: 'drawSec', label: '画出时长', kind: 'number', min: 0.1, max: 3, step: 0.05, unit: '秒' },
    ],
  },
  backdrop: {
    type: 'backdrop',
    label: '背景板',
    lane: 'fx',
    color: '#6c757d',
    fields: [
      { key: 'color', label: '颜色', kind: 'color' },
      { key: 'pattern', label: '纹理', kind: 'select', options: opt(['none', '纯色'], ['grid', '方格纸'], ['dots', '点阵'], ['lines', '横线本']) },
      { key: 'opacity', label: '不透明度', kind: 'number', min: 0.1, max: 1, step: 0.05 },
    ],
  },

  // ---------- image ----------
  image: {
    type: 'image',
    label: '图片/视频贴片',
    lane: 'fx',
    color: '#1f9bb5',
    fields: [
      { key: 'mediaId', label: '图片或视频', kind: 'image' },
      { key: 'volume', label: '视频音量（0 = 静音）', kind: 'number', min: 0, max: 2, step: 0.05 },
      ...POS,
      { key: 'enter', label: '入场', kind: 'select', options: ENTER },
      { key: 'exit', label: '出场', kind: 'select', options: opt(['fade', '淡出'], ['pop', '缩小消失'], ['none', '无']) },
      { key: 'kenBurns', label: '缓慢放大', kind: 'number', min: 0, max: 0.4, step: 0.01 },
      { key: 'float', label: '轻微浮动', kind: 'bool' },
      { key: 'rotate', label: '旋转', kind: 'number', min: -30, max: 30, unit: '°' },
      { key: 'radius', label: '圆角', kind: 'number', min: 0, max: 80 },
      { key: 'shadow', label: '阴影', kind: 'bool' },
      { key: 'border', label: '白色相框', kind: 'bool' },
      { key: 'caption', label: '下方标签', kind: 'text' },
      { key: 'captionDark', label: '标签用黑底', kind: 'bool' },
    ],
  },

  // ---------- charts ----------
  bar: {
    type: 'bar',
    label: '柱状图',
    lane: 'fx',
    color: '#e0a526',
    fields: [
      { key: 'data', label: '数据（每行：标签,数值）', kind: 'textarea' },
      { key: 'horizontal', label: '横向条形', kind: 'bool' },
      { key: 'highlightLast', label: '只高亮最后一个', kind: 'bool' },
      ...CHART_COMMON,
    ],
  },
  line: {
    type: 'line',
    label: '折线图',
    lane: 'fx',
    color: '#e0a526',
    fields: [
      { key: 'data', label: '数据（每行：标签,数值）', kind: 'textarea' },
      { key: 'area', label: '填充面积', kind: 'bool' },
      ...CHART_COMMON,
    ],
  },
  pie: {
    type: 'pie',
    label: '饼图',
    lane: 'fx',
    color: '#e0a526',
    fields: [
      { key: 'data', label: '数据（每行：标签,数值[,颜色]）', kind: 'textarea' },
      { key: 'donut', label: '环形', kind: 'bool' },
      { key: 'centerText', label: '中心文字', kind: 'text' },
      ...CHART_COMMON,
    ],
  },
  compare: {
    type: 'compare',
    label: '对比柱',
    lane: 'fx',
    color: '#e0a526',
    fields: [
      { key: 'leftLabel', label: '左边名称', kind: 'text' },
      { key: 'leftValue', label: '左边数值', kind: 'number', min: 0, max: 1000000, step: 0.1 },
      { key: 'leftColor', label: '左边颜色', kind: 'color' },
      { key: 'rightLabel', label: '右边名称', kind: 'text' },
      { key: 'rightValue', label: '右边数值', kind: 'number', min: 0, max: 1000000, step: 0.1 },
      { key: 'rightColor', label: '右边颜色', kind: 'color' },
      { key: 'decimals', label: '小数位', kind: 'number', min: 0, max: 3 },
      ...CHART_COMMON.filter((f) => f.key !== 'color'),
    ],
  },
  candles: {
    type: 'candles',
    label: 'K线图',
    lane: 'fx',
    color: '#e0a526',
    fields: [
      { key: 'data', label: '数据（每行：开,高,低,收）', kind: 'textarea' },
      { key: 'upColor', label: '涨的颜色', kind: 'color' },
      { key: 'downColor', label: '跌的颜色', kind: 'color' },
      ...CHART_COMMON.filter((f) => f.key !== 'color' && f.key !== 'unit'),
    ],
  },
  counter: {
    type: 'counter',
    label: '数字跳动',
    lane: 'fx',
    color: '#e0a526',
    fields: [
      { key: 'from', label: '起始值', kind: 'number', min: -1000000, max: 1000000, step: 0.1 },
      { key: 'to', label: '目标值', kind: 'number', min: -1000000, max: 1000000, step: 0.1 },
      { key: 'decimals', label: '小数位', kind: 'number', min: 0, max: 3 },
      { key: 'prefix', label: '前缀', kind: 'text' },
      { key: 'suffix', label: '后缀', kind: 'text' },
      { key: 'label', label: '说明文字', kind: 'text' },
      { key: 'size', label: '字号', kind: 'number', min: 40, max: 400 },
      ...CHART_COMMON.filter((f) => f.key !== 'title' && f.key !== 'unit' && f.key !== 'w'),
    ],
  },
};

const chartBase = { unit: '', color: '#ff7a45', card: true, animSec: 1.2, x: 50, y: 50, w: 60 };
const imgBase = { mediaId: '', x: 50, y: 50, w: 40, enter: 'pop', exit: 'fade', kenBurns: 0, float: false, rotate: 0, radius: 12, shadow: true, border: false };

export const PRESETS: Preset[] = [
  // camera
  { id: 'zoom-in', label: '推近', icon: '🔍', category: 'camera', type: 'zoom', seconds: 3, props: { from: 1, to: 1.3, focusX: 50, focusY: 40, mode: 'ramp', rampSec: 0.5, returnOut: false } },
  { id: 'zoom-out', label: '拉远', icon: '🔭', category: 'camera', type: 'zoom', seconds: 3, props: { from: 1.3, to: 1, focusX: 50, focusY: 40, mode: 'ramp', rampSec: 0.6, returnOut: false } },
  { id: 'zoom-slow', label: '缓慢推进', icon: '🎞️', category: 'camera', type: 'zoom', seconds: 6, props: { from: 1, to: 1.12, focusX: 50, focusY: 45, mode: 'linear', rampSec: 0.5, returnOut: false } },
  { id: 'zoom-punch', label: '重点放大', icon: '💥', category: 'camera', type: 'zoom', seconds: 2, props: { from: 1, to: 1.45, focusX: 50, focusY: 40, mode: 'ramp', rampSec: 0.18, returnOut: true } },
  { id: 'pan', label: '平移', icon: '↔️', category: 'camera', type: 'pan', seconds: 5, props: { scale: 1.2, direction: 'left' } },
  { id: 'shake', label: '抖动', icon: '📳', category: 'camera', type: 'shake', seconds: 0.6, props: { intensity: 12, zoom: 1.05 } },
  { id: 'pip', label: '画中画', icon: '🖼️', category: 'camera', type: 'pip', seconds: 6, props: { corner: 'br', size: 30, shape: 'rounded', bgColor: '#f4efe6', bgImage: '' } },
  { id: 'pip-circle', label: '圆形小窗', icon: '⭕', category: 'camera', type: 'pip', seconds: 6, props: { corner: 'bl', size: 24, shape: 'circle', bgColor: '#f4efe6', bgImage: '' } },
  { id: 'split', label: '分屏', icon: '◧', category: 'camera', type: 'split', seconds: 6, props: { side: 'left', ratio: 45, image: '', bgColor: '#f4efe6' } },

  // scene
  { id: 'tr-wipe', label: '色块转场', icon: '▶', category: 'scene', type: 'transition', seconds: 0.7, props: { style: 'wipe', color: '#ffcf33' } },
  { id: 'tr-flash', label: '白闪', icon: '⚡', category: 'scene', type: 'transition', seconds: 0.4, props: { style: 'flash', color: '#ffffff' } },
  { id: 'tr-circle', label: '圆形转场', icon: '◯', category: 'scene', type: 'transition', seconds: 0.8, props: { style: 'circle', color: '#222222' } },
  { id: 'tr-blur', label: '模糊转场', icon: '🌫️', category: 'scene', type: 'transition', seconds: 0.6, props: { style: 'blur', color: '#ffffff' } },
  { id: 'tr-stripes', label: '条纹转场', icon: '▤', category: 'scene', type: 'transition', seconds: 0.8, props: { style: 'stripes', color: '#ff7a45' } },
  { id: 'lower', label: '信息条', icon: '🏷️', category: 'scene', type: 'lowerThird', seconds: 4, props: { title: '小林', subtitle: '财经知识博主', color: '#ff7a45', position: 'bl', scale: 1 } },
  { id: 'ann-circle', label: '手绘圈', icon: '⭕', category: 'scene', type: 'annotate', seconds: 2.5, props: { shape: 'circle', x: 50, y: 50, w: 22, h: 18, rotate: 0, color: '#e8382f', stroke: 9, drawSec: 0.5 } },
  { id: 'ann-under', label: '手绘下划线', icon: '〰️', category: 'scene', type: 'annotate', seconds: 2.5, props: { shape: 'underline', x: 50, y: 60, w: 30, h: 4, rotate: 0, color: '#e8382f', stroke: 9, drawSec: 0.4 } },
  { id: 'ann-arrow', label: '手绘箭头', icon: '➚', category: 'scene', type: 'annotate', seconds: 2.5, props: { shape: 'arrow', x: 50, y: 50, w: 22, h: 10, rotate: -20, color: '#e8382f', stroke: 9, drawSec: 0.45 } },
  { id: 'ann-box', label: '手绘方框', icon: '▢', category: 'scene', type: 'annotate', seconds: 2.5, props: { shape: 'box', x: 50, y: 50, w: 30, h: 20, rotate: 0, color: '#e8382f', stroke: 8, drawSec: 0.6 } },
  { id: 'ann-check', label: '对勾 / 叉', icon: '✔️', category: 'scene', type: 'annotate', seconds: 2, props: { shape: 'check', x: 50, y: 50, w: 12, h: 12, rotate: 0, color: '#2fa84f', stroke: 12, drawSec: 0.35 } },
  { id: 'backdrop', label: '方格纸背景', icon: '📓', category: 'scene', type: 'backdrop', seconds: 6, props: { color: '#f7f3ea', pattern: 'grid', opacity: 1 } },

  // image
  { id: 'img-pop', label: '插画弹出', icon: '✨', category: 'image', type: 'image', seconds: 4, props: { ...imgBase, enter: 'pop', float: true } },
  { id: 'img-up', label: '从下滑入', icon: '⬆️', category: 'image', type: 'image', seconds: 4, props: { ...imgBase, enter: 'slideUp' } },
  { id: 'img-left', label: '从左滑入', icon: '➡️', category: 'image', type: 'image', seconds: 4, props: { ...imgBase, enter: 'slideLeft', x: 30 } },
  { id: 'img-drop', label: '掉落弹跳', icon: '⬇️', category: 'image', type: 'image', seconds: 4, props: { ...imgBase, enter: 'drop' } },
  { id: 'img-wipe', label: '擦除显现', icon: '🖌️', category: 'image', type: 'image', seconds: 4, props: { ...imgBase, enter: 'wipe', w: 55 } },
  { id: 'img-full', label: '全屏插画', icon: '🏞️', category: 'image', type: 'image', seconds: 5, props: { ...imgBase, shadow: false, radius: 0, enter: 'fade', w: 100, kenBurns: 0.08 } },
  { id: 'img-photo', label: '照片卡片', icon: '📷', category: 'image', type: 'image', seconds: 4, props: { ...imgBase, border: true, enter: 'drop', w: 35, rotate: -4, radius: 14, shadow: true } },

  // charts
  { id: 'bar', label: '柱状图', icon: '📊', category: 'chart', type: 'bar', seconds: 5, props: { ...chartBase, title: '美国通胀率', unit: '%', data: '2020,1.2\n2021,4.7\n2022,8.0\n2023,4.1\n2024,2.9', horizontal: false, highlightLast: false } },
  { id: 'hbar', label: '排名条形图', icon: '📶', category: 'chart', type: 'bar', seconds: 5, props: { ...chartBase, title: '全球GDP排名（万亿美元）', unit: '', data: '美国,27.4\n中国,17.8\n德国,4.5\n日本,4.2\n印度,3.6', horizontal: true, highlightLast: false, color: '#3b82f6' } },
  { id: 'line', label: '折线图', icon: '📈', category: 'chart', type: 'line', seconds: 5, props: { ...chartBase, title: '联邦基金利率', unit: '%', data: '2019,2.4\n2020,0.1\n2021,0.1\n2022,4.3\n2023,5.3\n2024,4.5', area: true } },
  { id: 'pie', label: '饼图', icon: '🥧', category: 'chart', type: 'pie', seconds: 5, props: { ...chartBase, title: '收入构成', unit: '%', data: '工资,55\n投资,25\n其他,20', donut: true, centerText: '100%', w: 55 } },
  { id: 'compare', label: '对比柱', icon: '⚖️', category: 'chart', type: 'compare', seconds: 4, props: { ...chartBase, title: '房价收入比', unit: '倍', leftLabel: '北京', leftValue: 32.1, leftColor: '#e8382f', rightLabel: '纽约', rightValue: 9.4, rightColor: '#3b82f6', decimals: 1, w: 45 } },
  { id: 'candles', label: 'K线图', icon: '🕯️', category: 'chart', type: 'candles', seconds: 5, props: { ...chartBase, title: '某股票走势', data: '10,12,9,11\n11,13,10.5,12.6\n12.6,13,11,11.4\n11.4,12,10,10.3\n10.3,11.8,10.1,11.5\n11.5,14,11.2,13.8\n13.8,15,13,14.6\n14.6,14.9,12.8,13.1', upColor: '#e8382f', downColor: '#2fa84f' } },
  { id: 'counter', label: '数字跳动', icon: '🔢', category: 'chart', type: 'counter', seconds: 3, props: { ...chartBase, from: 0, to: 31.4, decimals: 1, prefix: '', suffix: '万亿', label: '美国国债总额（美元）', size: 180, card: false, color: '#e8382f' } },

  // ===== adapted from video-shotcraft recipe cards (Apache-2.0) =====
  // text
  ...(
    [
      ['t-blur', '逐词虚焦浮现', '🌫️', 'blurSlide', '美联储 又 【加息】 了', { seconds: 4 }],
      ['t-marker', '马克笔划重点', '🖍️', 'marker', '通胀 才是 【真正的敌人】', { color: '#1b1b1b', bg: 'card', size: 84 }],
      ['t-type', '打字机', '⌨️', 'typewriter', '如果 利率 一直 不降 会发生 【什么】？', { size: 72, joinSpaces: false }],
      ['t-slot', '词槽轮换', '🎰', 'slotCycle', '下一个 危机 会是', { words: '房地产|地方债|银行业|美债', seconds: 5 }],
      ['t-outline', '空心字填色', '🅾️', 'outlineFill', '【降息】 周期', { size: 150 }],
      ['t-lead', '首词放大集结', '🔎', 'leadZoom', '【通胀】 正在 吃掉 你的 工资', {}],
      ['t-fly', '关键词飞入', '🛸', 'flyingWords', '利率 汇率 【通胀】 就业 增长', {}],
      ['t-scramble', '乱码解码', '🔣', 'scramble', 'GDP 增速 【5.2%】', { font: 'mono' }],
      ['t-gradient', '渐变扫光', '🌈', 'gradientSweep', '这是 一个 【新时代】', { bg: 'dark', size: 120 }],
      ['t-split', '逐字裂升', '🧱', 'splitStagger', '经济 周期 的 秘密', { size: 110 }],
      ['t-drop', '字符坠落弹跳', '🪂', 'letterDrop', '崩 盘 了', { size: 160, accent: '#e8382f' }],
      ['t-beat', '节拍脉冲', '🥁', 'beatPulse', '买 【房】 还是 买 【股】？', { beatSec: 0.5 }],
      ['t-converge', '双词对撞合拢', '💥', 'converge', '【中国】 【美国】', { size: 140, accent: '#e8382f' }],
      ['t-demote', '大标题降为角标', '🏷️', 'titleDemote', '第一章 什么是 【通胀】', { seconds: 4 }],
      ['t-paper', '纸面标题卡', '📰', 'paperCard', '一场 【静悄悄】 的 危机', { bg: 'paper', color: '#1b1b1b', accent: '#c8321f', font: 'serif', weight: '400', italicAccent: true, size: 110, subColor: '#666' }],
      ['t-slam', '重击砸入', '🔨', 'slam', '【暴跌】 30%', { size: 170, accent: '#e8382f', shadow: true }],
      ['t-riso', '套印错位冲击', '🖨️', 'riso', '大 放 水', { bg: 'paper', size: 180 }],
      ['t-space', '字距收拢显影', '✨', 'letterspace', '全球 经济', { size: 120, weight: '600' }],
      ['t-brace', '花括号展开', '{ }', 'braceExpand', '【关键变量】', { size: 120 }],
    ] as [string, string, string, string, string, Record<string, any>][]
  ).map(([id, label, icon, style, text, extra]): Preset => {
    const { seconds, ...rest } = extra;
    return {
      id,
      label,
      icon,
      category: 'text',
      type: 'text',
      seconds: seconds ?? 3,
      props: {
        text,
        style,
        words: '',
        sub: '',
        size: 110,
        color: '#ffffff',
        accent: '#ff7a45',
        font: 'sans',
        weight: '800',
        align: 'center',
        x: 50,
        y: 50,
        bg: 'none',
        speed: 1,
        joinSpaces: true,
        pill: true,
        italicAccent: false,
        shadow: true,
        beatSec: 0.5,
        exitSec: 0.35,
        ...rest,
      },
    };
  }),

  // transitions
  { id: 'tr-blinds', label: '百叶窗', icon: '🪟', category: 'scene', type: 'transition', seconds: 0.9, props: { style: 'blinds', color: '#ff7a45', color2: '#1b1b1b', x: 50, y: 50 } },
  { id: 'tr-barn', label: '对开门', icon: '🚪', category: 'scene', type: 'transition', seconds: 0.9, props: { style: 'barnDoor', color: '#1b1b1b', color2: '#1b1b1b', x: 50, y: 50 } },
  { id: 'tr-push', label: '底边上推', icon: '⏫', category: 'scene', type: 'transition', seconds: 0.8, props: { style: 'pushUp', color: '#3b82f6', color2: '#ffffff', x: 50, y: 50 } },
  { id: 'tr-iris', label: '光圈切', icon: '🎯', category: 'scene', type: 'transition', seconds: 0.8, props: { style: 'iris', color: '#111111', color2: '#1b1b1b', x: 50, y: 50 } },
  { id: 'tr-ink', label: '墨渗', icon: '🖋️', category: 'scene', type: 'transition', seconds: 1.2, props: { style: 'inkBleed', color: '#141414', color2: '#1b1b1b', x: 50, y: 50 } },
  { id: 'tr-glitch', label: '故障撕裂', icon: '📺', category: 'scene', type: 'transition', seconds: 0.6, props: { style: 'glitchTear', color: '#111111', color2: '#1b1b1b', x: 50, y: 50 } },
  { id: 'tr-mosaic', label: '瓦片翻转', icon: '🔲', category: 'scene', type: 'transition', seconds: 1, props: { style: 'mosaic', color: '#ff7a45', color2: '#ffcf33', x: 50, y: 50 } },
  { id: 'tr-line', label: '线条接力', icon: '➖', category: 'scene', type: 'transition', seconds: 0.9, props: { style: 'lineCarry', color: '#ff7a45', color2: '#1b1b1b', x: 50, y: 50 } },
  { id: 'tr-zoomburst', label: '推进流白', icon: '💫', category: 'scene', type: 'transition', seconds: 0.6, props: { style: 'zoomBurst', color: '#ffffff', color2: '#1b1b1b', x: 50, y: 50 } },

  // camera
  { id: 'cam-crash', label: '急推特写', icon: '🎯', category: 'camera', type: 'crash', seconds: 2, props: { to: 1.8, focusX: 50, focusY: 40, punchSec: 0.2, overshoot: true, returnOut: false } },
  { id: 'cam-whip', label: '甩镜', icon: '💨', category: 'camera', type: 'whip', seconds: 0.5, props: { direction: 'left', blur: 40 } },
  { id: 'cam-tilt', label: '3D 侧立', icon: '📐', category: 'camera', type: 'tilt3d', seconds: 5, props: { side: 'right', angle: 35, tiltX: 6, scale: 0.78 } },
  { id: 'cam-orbit', label: '环绕', icon: '🔄', category: 'camera', type: 'orbit', seconds: 5, props: { angle: 14 } },
  { id: 'cam-jump', label: '跳切推近', icon: '⏩', category: 'camera', type: 'jumpcut', seconds: 1.5, props: { steps: 3, to: 1.6, focusX: 50, focusY: 40 } },
  { id: 'cam-freeze', label: '定格标注', icon: '⏸️', category: 'camera', type: 'freeze', seconds: 2.5, props: { label: '就是这一刻', color: '#ff7a45', labelX: 8, labelY: 10, desaturate: true, zoom: 1.05 } },
  { id: 'cam-pullback', label: '拉远孤立', icon: '🔙', category: 'camera', type: 'zoom', seconds: 4, props: { from: 1.6, to: 1, focusX: 50, focusY: 50, mode: 'linear', rampSec: 0.5, returnOut: false } },

  // effects / rhythm
  { id: 'fx-spot', label: '聚光收拢', icon: '🔦', category: 'effect', type: 'spotlight', seconds: 3, props: { mode: 'focus', x: 50, y: 45, radius: 16, darkness: 0.8 } },
  { id: 'fx-spot-sweep', label: '聚光扫过', icon: '🎭', category: 'effect', type: 'spotlight', seconds: 3, props: { mode: 'sweep', x: 50, y: 50, radius: 22, darkness: 0.85 } },
  { id: 'fx-sheen', label: '扫光', icon: '✨', category: 'effect', type: 'sheen', seconds: 1.5, props: { x: 50, y: 50, w: 50, h: 30, angle: 110, repeat: 1, radius: 20, color: '#ffffff' } },
  { id: 'fx-reticle', label: '准星锁定', icon: '⌖', category: 'effect', type: 'reticle', seconds: 2.5, props: { x: 50, y: 50, w: 30, h: 24, label: 'TARGET', color: '#3cf0a0', crosshair: true } },
  { id: 'fx-scan', label: '扫描线', icon: '📡', category: 'effect', type: 'scanline', seconds: 2.5, props: { color: '#3cf0ff', trail: true, tint: true } },
  { id: 'fx-ripple', label: '波纹扩散', icon: '🌊', category: 'effect', type: 'ripple', seconds: 4, props: { x: 50, y: 50, size: 45, count: 4, periodSec: 1.8, color: '#ffffff', filled: false } },
  { id: 'fx-frame', label: '品牌画框', icon: '🖼️', category: 'effect', type: 'frameSnap', seconds: 4, props: { color: '#ff7a45', thickness: 3, radius: 0 } },
  { id: 'fx-aurora', label: '极光背景', icon: '🌌', category: 'effect', type: 'ambient', seconds: 6, props: { style: 'aurora', base: '#eef0f4', c1: '#7c5cff', c2: '#ff7a45', c3: '#22d3ee', opacity: 1 } },
  { id: 'fx-orbs', label: '暗场光斑', icon: '🔮', category: 'effect', type: 'ambient', seconds: 6, props: { style: 'orbs', base: '#07080c', c1: '#7c5cff', c2: '#ff7a45', c3: '#22d3ee', opacity: 1 } },
  { id: 'fx-flash3', label: '三连白闪', icon: '📸', category: 'effect', type: 'transition', seconds: 0.6, props: { style: 'flashTriple', color: '#ffffff', color2: '#1b1b1b', x: 50, y: 50 } },
  { id: 'fx-quad', label: '四宫格', icon: '⊞', category: 'effect', type: 'quadSplit', seconds: 3, props: { img1: '', img2: '', img3: '', img4: '', stagger: true, gap: 0.6, radius: 0, bgColor: '#111111' } },
  { id: 'fx-parallax', label: '分层视差', icon: '🏔️', category: 'effect', type: 'parallax', seconds: 6, props: { bg: '', mid: '', fg: '', direction: 'left', amount: 8 } },

  // data
  { id: 'd-gauge', label: '仪表盘', icon: '⏲️', category: 'chart', type: 'gauge', seconds: 4, props: { ...chartBase, title: '恐慌指数', label: 'VIX', min: 0, max: 80, value: 37.5, decimals: 1, unit: '', selftest: true, w: 45, animSec: 1 } },
  { id: 'd-ba', label: '前后对比拉杆', icon: '↔️', category: 'chart', type: 'beforeAfter', seconds: 4, props: { before: '', after: '', beforeLabel: '2019', afterLabel: '2024', final: 50, aspect: 56.25, x: 50, y: 50, w: 70 } },
  { id: 'd-timeline', label: '时间轴横移', icon: '🗓️', category: 'chart', type: 'timelineTravel', seconds: 8, props: { data: '2008,次贷危机\n2015,股灾\n2020,疫情冲击\n2022,激进加息\n2024,开始降息', color: '#ff7a45', ink: '#ffffff', bg: '', y: 55 } },
  // tech-explainer (white cards, black pills)
  { id: 'x-pill', label: '黑胶囊关键词', icon: '💊', category: 'text', type: 'text', seconds: 2.5, props: { text: '存一次，【反复用】', style: 'blurSlide', words: '', sub: '', size: 96, color: '#ffffff', accent: '#a78bfa', font: 'sans', weight: '900', align: 'center', x: 50, y: 50, bg: 'pill', speed: 1.4, joinSpaces: false, pill: true, italicAccent: false, shadow: false, beatSec: 0.5, exitSec: 0.25 } },
  { id: 'x-focus', label: '聚焦模糊', icon: '🌫️', category: 'effect', type: 'focus', seconds: 2.5, props: { blur: 14, dim: 0.35, color: 'white', inSec: 0.25 } },
  { id: 'x-tag', label: '章节角标', icon: '🔖', category: 'scene', type: 'chapterTag', seconds: 20, props: { num: '1', label: 'GIF 动图', position: 'tl', color: '#111214', scale: 1 } },
  { id: 'x-agenda', label: '章节目录卡', icon: '📑', category: 'scene', type: 'agenda', seconds: 2.5, props: { items: 'GIF 动图\n参考图能存\n改图更稳\nCodex 和 API', current: 1, accent: '#a78bfa', y: 50, scale: 1 } },
  { id: 'x-prompt', label: 'AI 对话框打字', icon: '💬', category: 'scene', type: 'promptBox', seconds: 4, props: { text: '帮我做一个戴着耳机疯狂敲键盘的橘猫程序员 GIF', placeholder: '问问 ChatGPT', cps: 14, theme: 'light', accent: '#e8382f', x: 50, y: 30, w: 62 } },
  { id: 'x-quote', label: '评论卡', icon: '🗨️', category: 'scene', type: 'quoteCards', seconds: 5, props: { title: '网友怎么说', data: '生图太脏怎么办？|Master Lu|2561\n改了几次图片后，画面就很脏，又油又腻！|Crane|616', dark: false, x: 32, y: 50, w: 52 } },
  { id: 'x-source', label: '来源小字', icon: '🔗', category: 'text', type: 'text', seconds: 4, props: { text: '来源：OpenAI · 官方发布页', style: 'blurSlide', words: '', sub: '', size: 24, color: '#8a8f98', accent: '#8a8f98', font: 'sans', weight: '400', align: 'left', x: 2.5, y: 96, bg: 'none', speed: 2, joinSpaces: false, pill: false, italicAccent: false, shadow: false, beatSec: 0.5, exitSec: 0.2 } },
  { id: 'img-card', label: '图片卡片+标签', icon: '🏷️', category: 'image', type: 'image', seconds: 4, props: { mediaId: '', x: 50, y: 46, w: 42, enter: 'pop', exit: 'fade', kenBurns: 0, float: false, rotate: 0, radius: 22, shadow: true, caption: '原图', captionDark: false } },
  { id: 'img-logo', label: '角落 Logo 水印', icon: '©️', category: 'image', type: 'image', seconds: 60, props: { mediaId: '', x: 91, y: 5.5, w: 13, enter: 'fade', exit: 'none', kenBurns: 0, float: false, rotate: 0, radius: 0, shadow: false } },
  { id: 'd-live', label: '实时走势线', icon: '📉', category: 'chart', type: 'liveLine', seconds: 5, props: { label: '纳斯达克指数', from: 15000, to: 12100, volatility: 0.6, decimals: 0, unit: '', color: '#22d3ee', card: false, x: 50, y: 50, w: 70 } },
];

export const laneOfTrack = (track: string): Lane =>
  track === 'video' ? 'video' : track === 'audio' || track === 'music' ? 'audio' : track === 'sfx1' || track === 'sfx2' ? 'sfx' : track === 'sub' ? 'subtitle' : track === 'camera' ? 'camera' : 'fx';

// one preset per sound effect: {"preset": "sfx-pop", "at": 3.2}; re-run when the my-sfx folder changes
export const registerSfxPresets = () => {
  for (let i = PRESETS.length - 1; i >= 0; i--) if (PRESETS[i].category === 'sound') PRESETS.splice(i, 1);
  for (const s of SFX) PRESETS.push({ id: `sfx-${s.id}`, label: s.label, icon: '', category: 'sound', type: 'sfx', seconds: s.dur, props: { sound: s.id, volume: 0.6 } });
  const f = DEFS.sfx.fields.find((x) => x.key === 'sound');
  if (f && f.kind === 'select') f.options = SFX.map((s) => ({ value: s.id, label: `${s.label}（${s.hint}）` }));
};
registerSfxPresets();

// ---------------- custom effects (custom-effects/*.tsx) ----------------

/** position / size fields every custom effect gets (the component itself is drawn full-frame) */
export const CUSTOM_AUTO_FIELDS: Field[] = [
  { key: 'x', label: '水平位置', kind: 'number', min: -50, max: 150, unit: '%' },
  { key: 'y', label: '垂直位置', kind: 'number', min: -50, max: 150, unit: '%' },
  { key: 'scale', label: '整体缩放', kind: 'number', min: 0.1, max: 4, step: 0.05 },
  { key: 'opacity', label: '不透明度', kind: 'number', min: 0, max: 1, step: 0.05 },
];
export const CUSTOM_AUTO_DEFAULTS = { x: 50, y: 50, scale: 1, opacity: 1 };

export const isCustomType = (type: string) => type.startsWith('c-');

/** (re)register the custom effects; called at startup and whenever the custom-effects folder changes */
export const registerCustomEffects = (metas: CustomMeta[]) => {
  for (const k of Object.keys(DEFS)) if (isCustomType(k)) delete DEFS[k];
  for (let i = PRESETS.length - 1; i >= 0; i--) if (PRESETS[i].category === 'custom') PRESETS.splice(i, 1);
  for (const m of metas) {
    if (m.kind === 'clip') continue; // video clips are rendered into media, not used as effects
    const own = new Set(m.fields.map((f) => f.key));
    DEFS[m.type] = { type: m.type, label: m.label, lane: 'fx', color: '#0f9d8a', fields: [...m.fields, ...CUSTOM_AUTO_FIELDS.filter((f) => !own.has(f.key))] };
    PRESETS.push({ id: m.type, label: m.label, icon: m.icon || '🧩', category: 'custom', type: m.type, seconds: m.seconds, props: { ...CUSTOM_AUTO_DEFAULTS, ...m.defaults } });
  }
};
registerCustomEffects(CUSTOM_META);
