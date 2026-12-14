// 实景剪映多光标素材飞入轨道动效（核心组件 v2 · 真实剪映截图 + 实景照片 4 角透视贴屏）
// 支持三种用法：
//   1) 实景贴屏模式（推荐）：传入「真实桌面/显示器照片」+「真实剪映全屏截图」，用精确 4 角单应性矩阵(matrix3d)把真实飞轨画面贴到实景显示器上 + 手持微晃 + 屏幕反光
//   2) 正面全屏模式（绿幕实拍专用）：不贴桌面照，直接输出 1920x1080 真实剪映截图飞轨视频，拖进剪映贴到手机实拍绿幕屏幕上
//   3) 3D斜拍模式（无桌面照时的备选）：用真实剪映截图直接做 3D 斜拍显示器透视推镜
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const SHARED_META_FIELDS = [
  {
    key: 'viewMode',
    label: '镜头模式',
    type: 'select',
    options: ['实景照片贴屏', '3D斜拍视角', '正面全屏（绿幕贴屏用）'],
    default: '实景照片贴屏',
  },
  { key: 'screenImg', label: '真实剪映全屏截图（必填最真实）', type: 'image' },
  { key: 'deskPhoto', label: '实景桌面/显示器照片（实景模式用）', type: 'image' },
  {
    key: 'screenCorners',
    label: '显示器屏幕四角 % (左上;右上;右下;左下)',
    type: 'text',
    default: '26.15,12.75; 78.25,4.90; 76.75,77.15; 24.85,67.90',
  },
  { key: 'calibrate', label: '显示四角校准十字（调坐标时打开）', type: 'bool', default: false },
  { key: 'speed', label: '飞入节奏倍速', type: 'number', min: 0.5, max: 2.5, step: 0.1, default: 1.0 },
  { key: 'cursorCount', label: '协作光标数量', type: 'number', min: 4, max: 18, step: 1, default: 14 },
  { key: 'showLines', label: '显示彩色牵引与对齐线', type: 'bool', default: true },
  { key: 'handheld', label: '真实手持微晃与缓慢推镜', type: 'bool', default: true },
  { key: 'glare', label: '真实屏幕微反光强度', type: 'number', min: 0, max: 1, step: 0.05, default: 0.35 },
  { key: 'trackBg', label: '未落轨遮罩底色（对齐剪映轨道底色）', type: 'color', default: '#111216' },
  { key: 'previewImg', label: '备用缩略图（仅未传剪映截图时生效）', type: 'image' },
  { key: 'subtitle', label: '备用字幕（仅未传剪映截图时生效）', type: 'text', default: '所有视频都可以用代码自动剪辑' },
];

export type JianyingSwarmProps = {
  viewMode: string;
  screenImg: string | null;
  deskPhoto: string | null;
  screenCorners: string;
  calibrate: boolean;
  speed: number;
  cursorCount: number;
  showLines: boolean;
  handheld: boolean;
  glare: number;
  trackBg: string;
  previewImg: string | null;
  subtitle: string;
  durationInFrames: number;
};

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EASE_FLY = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_SMOOTH = Easing.bezier(0.42, 0, 0.2, 1);

type Pt = { x: number; y: number };

// 解析 "x1,y1; x2,y2; x3,y3; x4,y4"（百分比 0~100）
const parseCorners = (raw: string, W: number, H: number): [Pt, Pt, Pt, Pt] => {
  const fallback: [Pt, Pt, Pt, Pt] = [
    { x: W * 0.2615, y: H * 0.1275 },
    { x: W * 0.7825, y: H * 0.049 },
    { x: W * 0.7675, y: H * 0.7715 },
    { x: W * 0.2485, y: H * 0.679 },
  ];
  const parts = String(raw || '')
    .split(/[;；\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length !== 4) return fallback;
  const pts = parts.map((p) => {
    const [xs, ys] = p.split(/[,，\s]+/).map(Number);
    if (!Number.isFinite(xs) || !Number.isFinite(ys)) return null;
    return { x: (xs / 100) * W, y: (ys / 100) * H };
  });
  if (pts.some((p) => !p)) return fallback;
  return pts as [Pt, Pt, Pt, Pt];
};

// 精确 2D 射影单应性矩阵：把 (0,0)-(srcW,srcH) 映射到任意四边形 [tl, tr, br, bl] 的 CSS matrix3d
const computeHomographyMatrix3d = (srcW: number, srcH: number, corners: [Pt, Pt, Pt, Pt]): string => {
  const [p0, p1, p2, p3] = corners;
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const dy3 = p0.y - p1.y + p2.y - p3.y;

  const det = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(det) < 1e-6) return 'none';

  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const h = (dx1 * dy3 - dx3 * dy1) / det;

  const a = p1.x - p0.x + g * p1.x;
  const b = p3.x - p0.x + h * p3.x;
  const c = p0.x;
  const d = p1.y - p0.y + g * p1.y;
  const e = p3.y - p0.y + h * p3.y;
  const f = p0.y;

  const A = a / srcW;
  const B = b / srcH;
  const D = d / srcW;
  const E = e / srcH;
  const G = g / srcW;
  const H_ = h / srcH;

  const n = (v: number) => (Math.abs(v) < 1e-10 ? '0' : v.toFixed(9));
  return `matrix3d(${n(A)},${n(D)},0,${n(G)},${n(B)},${n(E)},0,${n(H_)},0,0,1,0,${n(c)},${n(f)},0,1)`;
};

// 真实剪映专业版 1920x1080 布局坐标（精准对齐用户真实剪映界面）
const REAL_TABS: Record<string, { x: number; y: number }> = {
  media: { x: 38, y: 62 },
  audio: { x: 94, y: 62 },
  text: { x: 149, y: 62 },
  sticker: { x: 204, y: 62 },
  effect: { x: 259, y: 62 },
  transition: { x: 314, y: 62 },
  caption: { x: 369, y: 62 },
  smart: { x: 424, y: 62 },
  filter: { x: 479, y: 62 },
};

const REAL_BIN_CARDS: Record<string, { x: number; y: number; w: number; h: number }> = {
  b0: { x: 132, y: 162, w: 396, h: 66 },
  b1: { x: 132, y: 250, w: 396, h: 64 },
  b2: { x: 132, y: 340, w: 396, h: 64 },
  b3: { x: 132, y: 428, w: 396, h: 64 },
  b4: { x: 132, y: 508, w: 396, h: 38 },
};

type RealClipSlot = {
  id: string;
  // 真实剪映底图上对应的目标轨道矩形 (1920x1080)
  x: number;
  y: number;
  w: number;
  h: number;
  // 飞行起点（素材库或顶部工具栏）
  fromKind: 'bin' | 'tab';
  fromRef: string;
  // 动效时序 & 样式
  launchAt: number;
  flyDur: number;
  color: string;
  cursorTag: string;
  cursorIdx: number;
};

// 精准覆盖剪映底部 6 条真实轨道的 32 个真实片段（按真实位置分波次飞落并揭开真实轨道）
const REAL_SLOTS: RealClipSlot[] = [
  // Row 5 (主视频/背景 + 音频波形底轨 y=958..1058)
  { id: 'r5-1', x: 206, y: 958, w: 430, h: 98, fromKind: 'bin', fromRef: 'b0', launchAt: 0.06, flyDur: 0.56, color: '#38bdf8', cursorTag: '{audio}86', cursorIdx: 0 },
  { id: 'r5-2', x: 636, y: 958, w: 430, h: 98, fromKind: 'bin', fromRef: 'b1', launchAt: 0.34, flyDur: 0.58, color: '#22d3ee', cursorTag: '{music}96', cursorIdx: 1 },
  { id: 'r5-3', x: 1066, y: 958, w: 424, h: 98, fromKind: 'bin', fromRef: 'b2', launchAt: 0.72, flyDur: 0.58, color: '#60a5fa', cursorTag: '{audio}31', cursorIdx: 2 },
  { id: 'r5-4', x: 1490, y: 958, w: 416, h: 98, fromKind: 'bin', fromRef: 'b3', launchAt: 1.18, flyDur: 0.56, color: '#38bdf8', cursorTag: '{beat}08', cursorIdx: 3 },

  // Row 4 (fx2 录屏贴片条 y=926..956)
  { id: 'r4-1', x: 206, y: 924, w: 292, h: 32, fromKind: 'bin', fromRef: 'b0', launchAt: 0.16, flyDur: 0.52, color: '#2dd4bf', cursorTag: '{video}85', cursorIdx: 4 },
  { id: 'r4-2', x: 498, y: 924, w: 320, h: 32, fromKind: 'bin', fromRef: 'b1', launchAt: 0.46, flyDur: 0.54, color: '#34d399', cursorTag: '{video}42', cursorIdx: 5 },
  { id: 'r4-3', x: 818, y: 924, w: 332, h: 32, fromKind: 'bin', fromRef: 'b2', launchAt: 0.84, flyDur: 0.54, color: '#4ade80', cursorTag: '{auto}14', cursorIdx: 4 },
  { id: 'r4-4', x: 1150, y: 924, w: 368, h: 32, fromKind: 'bin', fromRef: 'b3', launchAt: 1.26, flyDur: 0.52, color: '#2dd4bf', cursorTag: '{video}19', cursorIdx: 5 },
  { id: 'r4-5', x: 1518, y: 924, w: 388, h: 32, fromKind: 'bin', fromRef: 'b4', launchAt: 1.66, flyDur: 0.54, color: '#34d399', cursorTag: '{scan}03', cursorIdx: 6 },

  // Row 3 (fx3 人像画中画长条 y=864..920)
  { id: 'r3-1', x: 206, y: 864, w: 430, h: 58, fromKind: 'bin', fromRef: 'b1', launchAt: 0.24, flyDur: 0.56, color: '#a855f7', cursorTag: '{pip}01', cursorIdx: 7 },
  { id: 'r3-2', x: 636, y: 864, w: 430, h: 58, fromKind: 'bin', fromRef: 'b2', launchAt: 0.58, flyDur: 0.56, color: '#c084fc', cursorTag: '{agent}01', cursorIdx: 8 },
  { id: 'r3-3', x: 1066, y: 864, w: 424, h: 58, fromKind: 'bin', fromRef: 'b3', launchAt: 1.02, flyDur: 0.56, color: '#e879f9', cursorTag: '{video}64', cursorIdx: 7 },
  { id: 'r3-4', x: 1490, y: 864, w: 416, h: 58, fromKind: 'bin', fromRef: 'b0', launchAt: 1.48, flyDur: 0.56, color: '#a855f7', cursorTag: '{auto}77', cursorIdx: 8 },

  // Row 2 (fx4 章节贴纸轨 y=802..858)
  { id: 'r2-1', x: 588, y: 800, w: 530, h: 60, fromKind: 'tab', fromRef: 'sticker', launchAt: 0.42, flyDur: 0.54, color: '#fb923c', cursorTag: '{sticker}61', cursorIdx: 9 },
  { id: 'r2-2', x: 1142, y: 800, w: 582, h: 60, fromKind: 'tab', fromRef: 'sticker', launchAt: 0.96, flyDur: 0.56, color: '#f97316', cursorTag: '{sticker}18', cursorIdx: 10 },
  { id: 'r2-3', x: 1746, y: 800, w: 160, h: 60, fromKind: 'tab', fromRef: 'caption', launchAt: 1.56, flyDur: 0.52, color: '#fbbf24', cursorTag: '{caption}08', cursorIdx: 9 },

  // Row 1 (fx5 界面高亮框碎片轨 y=740..796)
  { id: 'r1-1', x: 306, y: 738, w: 100, h: 58, fromKind: 'tab', fromRef: 'effect', launchAt: 0.52, flyDur: 0.48, color: '#facc15', cursorTag: '{effect}14', cursorIdx: 11 },
  { id: 'r1-2', x: 656, y: 738, w: 72, h: 58, fromKind: 'tab', fromRef: 'transition', launchAt: 0.78, flyDur: 0.48, color: '#f472b6', cursorTag: '{transition}05', cursorIdx: 12 },
  { id: 'r1-3', x: 816, y: 738, w: 112, h: 58, fromKind: 'tab', fromRef: 'effect', launchAt: 1.08, flyDur: 0.48, color: '#a3e635', cursorTag: '{sfx}75', cursorIdx: 11 },
  { id: 'r1-4', x: 1036, y: 738, w: 52, h: 58, fromKind: 'tab', fromRef: 'filter', launchAt: 1.32, flyDur: 0.48, color: '#38bdf8', cursorTag: '{filter}48', cursorIdx: 12 },
  { id: 'r1-5', x: 1532, y: 738, w: 186, h: 58, fromKind: 'tab', fromRef: 'smart', launchAt: 1.62, flyDur: 0.50, color: '#c084fc', cursorTag: '{box}35', cursorIdx: 13 },
  { id: 'r1-6', x: 1770, y: 738, w: 136, h: 58, fromKind: 'tab', fromRef: 'effect', launchAt: 1.94, flyDur: 0.50, color: '#fb7185', cursorTag: '{effect}88', cursorIdx: 13 },

  // Row 0 (fx6 顶层要点卡片密集轨 y=674..734)
  { id: 'r0-1', x: 206, y: 672, w: 196, h: 62, fromKind: 'tab', fromRef: 'text', launchAt: 0.30, flyDur: 0.52, color: '#38bdf8', cursorTag: '{text}93', cursorIdx: 14 },
  { id: 'r0-2', x: 404, y: 672, w: 186, h: 62, fromKind: 'tab', fromRef: 'caption', launchAt: 0.54, flyDur: 0.52, color: '#facc15', cursorTag: '{caption}44', cursorIdx: 15 },
  { id: 'r0-3', x: 592, y: 672, w: 186, h: 62, fromKind: 'tab', fromRef: 'text', launchAt: 0.76, flyDur: 0.52, color: '#fb923c', cursorTag: '{note}47', cursorIdx: 16 },
  { id: 'r0-4', x: 780, y: 672, w: 146, h: 62, fromKind: 'tab', fromRef: 'smart', launchAt: 0.98, flyDur: 0.52, color: '#4ade80', cursorTag: '{auto}52', cursorIdx: 17 },
  { id: 'r0-5', x: 928, y: 672, w: 184, h: 62, fromKind: 'tab', fromRef: 'text', launchAt: 1.20, flyDur: 0.52, color: '#c084fc', cursorTag: '{note}49', cursorIdx: 14 },
  { id: 'r0-6', x: 1114, y: 672, w: 142, h: 62, fromKind: 'tab', fromRef: 'filter', launchAt: 1.42, flyDur: 0.52, color: '#2dd4bf', cursorTag: '{filter}72', cursorIdx: 15 },
  { id: 'r0-7', x: 1258, y: 672, w: 202, h: 62, fromKind: 'tab', fromRef: 'caption', launchAt: 1.64, flyDur: 0.52, color: '#f472b6', cursorTag: '{note}53', cursorIdx: 16 },
  { id: 'r0-8', x: 1462, y: 672, w: 256, h: 62, fromKind: 'tab', fromRef: 'smart', launchAt: 1.84, flyDur: 0.52, color: '#38bdf8', cursorTag: '{note}54', cursorIdx: 17 },
  { id: 'r0-9', x: 1720, y: 672, w: 186, h: 62, fromKind: 'tab', fromRef: 'text', launchAt: 2.06, flyDur: 0.52, color: '#a3e635', cursorTag: '{text}58', cursorIdx: 14 },
];

const CURSOR_PALETTE = [
  '#38bdf8', '#22d3ee', '#60a5fa', '#38bdf8', '#2dd4bf', '#34d399',
  '#4ade80', '#a855f7', '#c084fc', '#fb923c', '#f97316', '#facc15',
  '#f472b6', '#fb7185', '#38bdf8', '#facc15', '#fb923c', '#4ade80',
];

const getRealSource = (slot: RealClipSlot) => {
  if (slot.fromKind === 'bin') {
    const r = REAL_BIN_CARDS[slot.fromRef] ?? REAL_BIN_CARDS.b0;
    return { x: r.x + r.w * 0.5, y: r.y + r.h * 0.5, w: Math.min(r.w, 260), h: r.h, rect: r };
  }
  const tab = REAL_TABS[slot.fromRef] ?? REAL_TABS.text;
  return { x: tab.x, y: tab.y, w: 124, h: 42, rect: null };
};

// Figma 风格协作指针
const SwarmCursor: React.FC<{ x: number; y: number; color: string; tag: string; scale?: number; opacity?: number }> = ({
  x,
  y,
  color,
  tag,
  scale = 1,
  opacity = 1,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      opacity,
      transform: `scale(${scale})`,
      transformOrigin: '0 0',
      pointerEvents: 'none',
      zIndex: 90,
    }}
  >
    <svg width="24" height="28" viewBox="0 0 24 28" style={{ display: 'block' }}>
      <path
        d="M2.5 2 L2.5 22 L8.2 16.8 L12.4 25 L15.5 23.4 L11.4 15.4 L18.5 15.2 Z"
        fill={color}
        stroke="#090b10"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
    <div
      style={{
        position: 'absolute',
        left: 16,
        top: 17,
        background: color,
        color: '#090b10',
        fontWeight: 800,
        fontSize: 13.5,
        lineHeight: 1,
        padding: '4px 8px',
        borderRadius: 6,
        whiteSpace: 'nowrap',
        letterSpacing: 0.2,
        boxShadow: `0 0 12px ${color}99`,
        fontFamily: '"JetBrains Mono","Consolas","PingFang SC",monospace',
      }}
    >
      {tag}
    </div>
  </div>
);

// 从真实剪映截图中精准裁切一块区域（复用底层已加载纹理，极大节省 GPU 显存）
const CroppedFromScreen: React.FC<{
  src: string;
  cropX: number;
  cropY: number;
  cropW: number;
  cropH: number;
  renderW: number;
  renderH: number;
}> = ({ src, cropX, cropY, cropW, cropH, renderW, renderH }) => {
  const sx = renderW / Math.max(1, cropW);
  const sy = renderH / Math.max(1, cropH);
  return (
    <div
      style={{
        width: renderW,
        height: renderH,
        backgroundImage: `url("${src}")`,
        backgroundSize: `${(1920 * sx).toFixed(2)}px ${(1080 * sy).toFixed(2)}px`,
        backgroundPosition: `${(-cropX * sx).toFixed(2)}px ${(-cropY * sy).toFixed(2)}px`,
        backgroundRepeat: 'no-repeat',
      }}
    />
  );
};

// 生成确定性波形高度（用于备用无截图模式）
const makeWave = (count: number, seed: number) => {
  const arr: number[] = [];
  for (let i = 0; i < count; i++) {
    arr.push(Math.abs(Math.sin((i + 1) * 0.73 + seed * 1.9) * Math.cos(i * 0.31 + seed)) * 0.8 + 0.18);
  }
  return arr;
};

// 备用内置剪映底图（仅在用户尚未上传真实剪映截图时显示提示+暗色界面）
const FallbackEditorBase: React.FC<{ previewImg: string | null; subtitle: string }> = ({ previewImg, subtitle }) => (
  <div style={{ width: 1920, height: 1080, position: 'relative', background: '#111216', color: '#cbd5e1', fontFamily: '"PingFang SC","Microsoft YaHei",sans-serif' }}>
    <div style={{ height: 84, background: '#16171d', borderBottom: '1px solid #242630', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px' }}>
      <div style={{ display: 'flex', gap: 22, fontSize: 14, color: '#94a3b8' }}>
        <span style={{ color: '#00d4c8', fontWeight: 700 }}>素材</span>
        <span>音频</span><span>文本</span><span>贴纸</span><span>特效</span><span>转场</span><span>字幕</span><span>智能包装</span><span>滤镜</span>
      </div>
      <div style={{ fontSize: 13, color: '#64748b' }}>上传「真实剪映全屏截图」即可替换此占位界面</div>
      <div style={{ background: '#00d4c8', color: '#041417', fontWeight: 800, fontSize: 13, padding: '5px 18px', borderRadius: 6 }}>导出</div>
    </div>
    <div style={{ display: 'flex', height: 470, borderBottom: '1px solid #242630' }}>
      <div style={{ width: 545, borderRight: '1px solid #242630', padding: '18px 18px 18px 132px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ height: 74, borderRadius: 8, background: '#142a46', border: '1px solid #23436b', display: 'flex', alignItems: 'flex-end', padding: '0 8px 6px', gap: 2 }}>
            {makeWave(46, i * 17 + 5).map((v, wi) => (
              <div key={wi} style={{ flex: 1, height: Math.round(v * 44), background: '#38bdf8', opacity: 0.75, borderRadius: 2 }} />
            ))}
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <div style={{ width: 760, height: 420, borderRadius: 10, overflow: 'hidden', background: '#0a0b0e', border: '1px solid #262936', position: 'relative' }}>
          {previewImg ? <Img src={previewImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
          {subtitle ? (
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center' }}>
              <span style={{ background: 'rgba(8,10,14,0.78)', color: '#fff', fontSize: 24, fontWeight: 800, padding: '6px 18px', borderRadius: 8 }}>{subtitle}</span>
            </div>
          ) : null}
        </div>
      </div>
      <div style={{ width: 520, borderLeft: '1px solid #242630', padding: 22, color: '#64748b', fontSize: 13 }}>草稿参数 · 1920×1080 · 30fps</div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 554, bottom: 0, background: '#111216' }}>
      {[672, 738, 800, 864, 924, 958].map((y, i) => (
        <div key={i} style={{ position: 'absolute', left: 206, right: 14, top: y - 554, height: i === 5 ? 98 : i === 4 ? 32 : 58, background: 'rgba(255,255,255,0.03)', borderRadius: 6, border: '1px solid rgba(255,255,255,0.05)' }} />
      ))}
    </div>
  </div>
);

export function JianyingSwarmCore(props: JianyingSwarmProps) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const durationInFrames = props.durationInFrames || 135;

  const speed = Math.max(0.4, Number(props.speed) || 1);
  const t = (frame / fps) * speed;
  const realSec = frame / fps;
  const totalSec = durationInFrames / fps;

  const showLines = props.showLines !== false;
  const handheld = props.handheld !== false;
  const glare = Math.max(0, Math.min(1, Number(props.glare ?? 0.35)));
  const maxCursors = Math.max(4, Math.min(18, Math.round(Number(props.cursorCount) || 14)));
  const trackBg = props.trackBg || '#111216';
  const hasRealScreen = Boolean(props.screenImg);

  const isRealDeskMode = props.viewMode === '实景照片贴屏' && Boolean(props.deskPhoto);
  const isFlatMode = props.viewMode === '正面全屏（绿幕贴屏用）';
  const isFallback3D = !isRealDeskMode && !isFlatMode;

  const introOp = interpolate(frame, [0, 6], [0, 1], CLAMP);
  const outroOp = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], CLAMP);

  // 播放头从真实位置 (x=240) 缓慢向右扫过
  const playheadX = interpolate(realSec, [0, totalSec], [240, 1780], CLAMP);

  // 计算 31 个真实轨道片段的起飞、飞行、落轨状态
  const slotStates = REAL_SLOTS.map((slot) => {
    const start = slot.launchAt;
    const end = slot.launchAt + slot.flyDur;
    const src = getRealSource(slot);
    const dstCenter = { x: slot.x + slot.w * 0.5, y: slot.y + slot.h * 0.5 };

    const rawP = interpolate(t, [start, end], [0, 1], CLAMP);
    const flyP = interpolate(t, [start, end], [0, 1], { ...CLAMP, easing: EASE_FLY });
    const isLaunched = t >= start;
    const isFlying = t >= start && t < end;
    const isLanded = t >= end;

    const landFrame = Math.max(0, (t - end) * (fps / speed));
    const landSpring = isLanded ? spring({ frame: landFrame, fps, config: { damping: 12, stiffness: 230 } }) : 0;
    const landFlash = isLanded ? interpolate(t - end, [0, 0.07, 0.45], [0, 1, 0], CLAMP) : 0;

    // 弧线飞行轨迹
    const arcLift = Math.sin(rawP * Math.PI) * -46;
    const curW = interpolate(flyP, [0, 1], [src.w, slot.w], CLAMP);
    const curH = interpolate(flyP, [0, 1], [src.h, slot.h], CLAMP);
    const curX = interpolate(flyP, [0, 1], [src.x - src.w * 0.5, slot.x], CLAMP);
    const curY = interpolate(flyP, [0, 1], [src.y - src.h * 0.5, slot.y], CLAMP) + arcLift;
    const curRot = Math.sin(rawP * Math.PI) * (dstCenter.x > src.x ? -4.2 : 4.2);

    return {
      slot,
      src,
      dstCenter,
      rawP,
      flyP,
      isLaunched,
      isFlying,
      isLanded,
      landSpring,
      landFlash,
      curX,
      curY,
      curW,
      curH,
      curRot,
    };
  });

  // 协作光标位置计算
  const cursorGroups: Record<number, typeof slotStates> = {};
  for (const st of slotStates) {
    const idx = st.slot.cursorIdx % maxCursors;
    if (!cursorGroups[idx]) cursorGroups[idx] = [];
    cursorGroups[idx].push(st);
  }

  const activeCursors = Array.from({ length: maxCursors }, (_, idx) => {
    const list = (cursorGroups[idx] ?? []).sort((a, b) => a.slot.launchAt - b.slot.launchAt);
    const fallbackColor = CURSOR_PALETTE[idx % CURSOR_PALETTE.length];
    if (!list.length) {
      const a = t * 1.4 + idx * 1.2;
      return {
        idx,
        x: 960 + Math.cos(a) * 440,
        y: 800 + Math.sin(a * 1.2) * 140,
        color: fallbackColor,
        tag: `{agent}${String(idx + 1).padStart(2, '0')}`,
        scale: 0.95,
        opacity: 0.85,
      };
    }

    let current = list[0];
    for (let i = 0; i < list.length; i++) {
      if (t >= list[i].slot.launchAt - 0.15) current = list[i];
    }

    const start = current.slot.launchAt;
    const end = start + current.slot.flyDur;
    let x = current.src.x;
    let y = current.src.y;
    let scale = 1;

    if (t < start) {
      const preP = interpolate(t, [Math.max(0, start - 0.32), start], [0, 1], { ...CLAMP, easing: EASE_SMOOTH });
      const prev = list.find((it) => it.slot.launchAt + it.slot.flyDur <= start);
      const fromX = prev ? prev.dstCenter.x : current.src.x + Math.sin(idx * 2.1) * 70;
      const fromY = prev ? prev.dstCenter.y : current.src.y + Math.cos(idx * 1.7) * 50;
      x = interpolate(preP, [0, 1], [fromX, current.src.x], CLAMP);
      y = interpolate(preP, [0, 1], [fromY, current.src.y], CLAMP);
    } else if (t <= end) {
      x = current.curX + current.curW * 0.56;
      y = current.curY + current.curH * 0.52;
      scale = 0.94;
    } else {
      const after = t - end;
      x = current.dstCenter.x + Math.sin(after * 2.1 + idx * 1.7) * 42 + Math.min(after * 24, 72);
      y = current.dstCenter.y + Math.cos(after * 1.7 + idx * 2.3) * 14;
      scale = interpolate(after, [0, 0.07, 0.18], [0.84, 1.06, 1], CLAMP);
    }

    const fadeIn = interpolate(t, [Math.max(0, list[0].slot.launchAt - 0.28), list[0].slot.launchAt + 0.05], [0, 1], CLAMP);

    return {
      idx,
      x: Math.max(18, Math.min(1845, x)),
      y: Math.max(30, Math.min(1030, y)),
      color: current.slot.color || fallbackColor,
      tag: current.slot.cursorTag,
      scale,
      opacity: fadeIn,
    };
  });

  // 内部 1920x1080 屏幕画面（真实剪映截图 + 未落地遮罩 + 飞入真实切片 + 彩色牵引线 + 协作光标）
  const renderScreenContent = () => (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden', background: trackBg }}>
      {/* 1. 底层：真实剪映专业版全屏截图（或备用底图） */}
      {hasRealScreen ? (
        <Img src={props.screenImg!} style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, objectFit: 'fill' }} />
      ) : (
        <FallbackEditorBase previewImg={props.previewImg} subtitle={props.subtitle} />
      )}

      {/* 2. 顶部工具栏发射高亮光晕 */}
      {Object.entries(REAL_TABS).map(([tabId, pos]) => {
        const hot = slotStates.some((st) => (st.isFlying || st.landFlash > 0.25) && st.slot.fromKind === 'tab' && st.slot.fromRef === tabId);
        if (!hot) return null;
        return (
          <div
            key={`glow-${tabId}`}
            style={{
              position: 'absolute',
              left: pos.x - 26,
              top: pos.y - 24,
              width: 52,
              height: 48,
              borderRadius: 8,
              border: '1.5px solid rgba(56,189,248,0.85)',
              background: 'rgba(56,189,248,0.18)',
              boxShadow: '0 0 18px rgba(56,189,248,0.55)',
              pointerEvents: 'none',
            }}
          />
        );
      })}

      {/* 3. 素材库卡片发射高亮框 */}
      {Object.entries(REAL_BIN_CARDS).map(([binId, r]) => {
        const hot = slotStates.find((st) => st.isFlying && st.slot.fromKind === 'bin' && st.slot.fromRef === binId);
        if (!hot) return null;
        return (
          <div
            key={`bin-${binId}`}
            style={{
              position: 'absolute',
              left: r.x,
              top: r.y,
              width: r.w,
              height: r.h,
              borderRadius: 6,
              border: `2px solid ${hot.slot.color}`,
              boxShadow: `0 0 22px ${hot.slot.color}88`,
              pointerEvents: 'none',
            }}
          />
        );
      })}

      {/* 4. 真实轨道未落轨区域遮罩：未落地的片段先被剪映轨道底色干净盖住，落地瞬间弹开显露真图！ */}
      {slotStates.map((st) => {
        if (st.isLanded) return null;
        return (
          <div
            key={`mask-${st.slot.id}`}
            style={{
              position: 'absolute',
              left: st.slot.x - 1,
              top: st.slot.y - 1,
              width: st.slot.w + 2,
              height: st.slot.h + 2,
              background: trackBg,
              borderTop: '1px solid rgba(255,255,255,0.035)',
              borderBottom: '1px solid rgba(255,255,255,0.025)',
              pointerEvents: 'none',
            }}
          />
        );
      })}

      {/* 5. 刚落地的片段：弹性回弹 + 发光选框（把真实截图切片原地弹一下再贴回真图） */}
      {slotStates.map((st) => {
        if (!st.isLanded || st.landFlash <= 0.01) return null;
        const settleScale = 1 + (1 - st.landSpring) * 0.055;
        return (
          <div
            key={`land-${st.slot.id}`}
            style={{
              position: 'absolute',
              left: st.slot.x,
              top: st.slot.y,
              width: st.slot.w,
              height: st.slot.h,
              borderRadius: 5,
              transform: `scale(${settleScale})`,
              border: `2px solid ${st.landFlash > 0.35 ? '#ffffff' : st.slot.color}`,
              boxShadow: `0 0 ${24 * st.landFlash}px ${st.slot.color}, inset 0 0 10px ${st.slot.color}66`,
              overflow: 'hidden',
              pointerEvents: 'none',
              zIndex: 35,
            }}
          >
            {hasRealScreen ? (
              <CroppedFromScreen
                src={props.screenImg!}
                cropX={st.slot.x}
                cropY={st.slot.y}
                cropW={st.slot.w}
                cropH={st.slot.h}
                renderW={st.slot.w}
                renderH={st.slot.h}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', background: `${st.slot.color}33` }} />
            )}
          </div>
        );
      })}

      {/* 6. 垂直彩色对齐/吸附辅助线（贯穿时间线） */}
      {showLines
        ? slotStates.map((st) => {
            const snapOp = st.isFlying
              ? interpolate(st.rawP, [0.5, 1], [0, 0.78], CLAMP)
              : st.landFlash * 0.85;
            if (snapOp <= 0.02) return null;
            return (
              <div
                key={`snap-${st.slot.id}`}
                style={{
                  position: 'absolute',
                  left: st.slot.x,
                  top: 598,
                  bottom: 12,
                  width: 1.8,
                  background: st.slot.color,
                  opacity: snapOp,
                  boxShadow: `0 0 10px ${st.slot.color}`,
                  pointerEvents: 'none',
                  zIndex: 42,
                }}
              />
            );
          })
        : null}

      {/* 7. 动态白色垂直播放头 */}
      <div
        style={{
          position: 'absolute',
          left: playheadX,
          top: 596,
          bottom: 12,
          width: 2,
          background: '#ffffff',
          boxShadow: '0 0 10px rgba(255,255,255,0.8)',
          pointerEvents: 'none',
          zIndex: 45,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: -5,
            top: 0,
            width: 12,
            height: 11,
            background: '#ffffff',
            clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
          }}
        />
      </div>

      {/* 8. 全屏 SVG 彩色牵引线层 */}
      {showLines ? (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60 }}>
          {slotStates.map((st) => {
            const lineOp = st.isFlying
              ? interpolate(st.rawP, [0, 0.14, 0.88, 1], [0, 0.92, 0.92, 0.45], CLAMP)
              : st.landFlash * 0.55;
            if (lineOp <= 0.02) return null;
            const tx = st.isFlying ? st.curX + st.curW * 0.5 : st.dstCenter.x;
            const ty = st.isFlying ? st.curY + st.curH * 0.5 : st.dstCenter.y;
            return (
              <g key={`line-${st.slot.id}`} opacity={lineOp}>
                <line x1={st.src.x} y1={st.src.y} x2={tx} y2={ty} stroke={st.slot.color} strokeWidth={4.5} opacity={0.25} />
                <line
                  x1={st.src.x}
                  y1={st.src.y}
                  x2={tx}
                  y2={ty}
                  stroke={st.slot.color}
                  strokeWidth={1.7}
                  strokeDasharray={st.isFlying ? 'none' : '5 4'}
                />
                <circle cx={st.src.x} cy={st.src.y} r={4} fill={st.slot.color} />
                <circle cx={st.dstCenter.x} cy={st.dstCenter.y} r={3.5} fill="none" stroke={st.slot.color} strokeWidth={1.7} opacity={0.8} />
              </g>
            );
          })}
        </svg>
      ) : null}

      {/* 9. 飞行中的真实剪映素材卡片（直接裁切自你的真实截图！） */}
      {slotStates.map((st) => {
        if (!st.isFlying) return null;
        return (
          <div
            key={`fly-${st.slot.id}`}
            style={{
              position: 'absolute',
              left: st.curX,
              top: st.curY,
              width: st.curW,
              height: st.curH,
              borderRadius: 6,
              transform: `rotate(${st.curRot}deg) scale(${1 + Math.sin(st.rawP * Math.PI) * 0.07})`,
              border: `2px solid ${st.slot.color}`,
              boxShadow: `0 18px 40px rgba(0,0,0,0.72), 0 0 24px ${st.slot.color}88`,
              overflow: 'hidden',
              zIndex: 75,
              pointerEvents: 'none',
            }}
          >
            {hasRealScreen ? (
              <CroppedFromScreen
                src={props.screenImg!}
                cropX={st.slot.x}
                cropY={st.slot.y}
                cropW={st.slot.w}
                cropH={st.slot.h}
                renderW={st.curW}
                renderH={st.curH}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', background: `${st.slot.color}44` }} />
            )}
          </div>
        );
      })}

      {/* 10. Figma 风格多智能体彩色光标集群 */}
      {activeCursors.map((c) => (
        <SwarmCursor key={c.idx} x={c.x} y={c.y} color={c.color} tag={c.tag} scale={c.scale} opacity={c.opacity} />
      ))}

      {/* 11. 实景屏幕物理质感：微反光 + 四边轻暗角（让屏幕自然融进真实显示器边框） */}
      {!isFlatMode && glare > 0 ? (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(122deg, rgba(255,255,255,${(0.14 * glare).toFixed(3)}) 0%, rgba(220,235,255,${(0.03 * glare).toFixed(3)}) 34%, transparent 56%)`,
              pointerEvents: 'none',
              zIndex: 96,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              boxShadow: `inset 0 0 38px rgba(0,0,0,${(0.45 * glare).toFixed(2)})`,
              pointerEvents: 'none',
              zIndex: 97,
            }}
          />
        </>
      ) : null}
    </div>
  );

  // ========= 模式 1：实景照片 4 角精确透视贴屏（最真实！） =========
  if (isRealDeskMode) {
    const corners = parseCorners(props.screenCorners, width, height);
    const matrix = computeHomographyMatrix3d(1920, 1080, corners);

    // 模拟真实手机手持呼吸微晃 + 极其克制的缓慢推进
    const camP = interpolate(realSec, [0, totalSec], [0, 1], { ...CLAMP, easing: EASE_SMOOTH });
    const camScale = handheld ? interpolate(camP, [0, 1], [1.025, 1.075], CLAMP) : 1.0;
    const shakeX = handheld ? (Math.sin(realSec * 1.45) * 4.5 + Math.cos(realSec * 2.8) * 1.8) * (width / 1920) : 0;
    const shakeY = handheld ? (Math.cos(realSec * 1.18) * 3.5 + Math.sin(realSec * 2.3) * 1.4) * (height / 1080) : 0;
    const shakeRot = handheld ? Math.sin(realSec * 0.95) * 0.32 : 0;

    return (
      <AbsoluteFill style={{ background: '#0b0c10', overflow: 'hidden', opacity: introOp * outroOp }}>
        <AbsoluteFill
          style={{
            transform: `translate3d(${shakeX}px, ${shakeY}px, 0) scale(${camScale}) rotate(${shakeRot}deg)`,
            transformOrigin: '50% 50%',
          }}
        >
          {/* 真实拍摄的桌面与显示器照片 */}
          <Img src={props.deskPhoto!} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />

          {/* 通过精确 4 角单应性矩阵贴入真实显示器内屏 */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1920,
              height: 1080,
              transformOrigin: '0 0',
              transform: matrix,
            }}
          >
            {renderScreenContent()}
          </div>

          {/* 校准十字辅助层（帮用户 10 秒对齐自己拍的桌面照片） */}
          {props.calibrate ? (
            <svg width={width} height={height} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 120 }}>
              <polygon
                points={corners.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke="#00ff88"
                strokeWidth={2.5}
                strokeDasharray="10 6"
              />
              {corners.map((p, i) => (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r={10} fill="none" stroke="#ff3b30" strokeWidth={3} />
                  <line x1={p.x - 18} y1={p.y} x2={p.x + 18} y2={p.y} stroke="#ff3b30" strokeWidth={2} />
                  <line x1={p.x} y1={p.y - 18} x2={p.x} y2={p.y + 18} stroke="#ff3b30" strokeWidth={2} />
                  <text x={p.x + 14} y={p.y - 10} fill="#00ff88" fontSize={22} fontWeight={800}>
                    {['左上', '右上', '右下', '左下'][i]} ({((p.x / width) * 100).toFixed(1)}, {((p.y / height) * 100).toFixed(1)})
                  </text>
                </g>
              ))}
            </svg>
          ) : null}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // ========= 模式 2：正面全屏（供用户在剪映里贴到真实绿幕实拍视频） =========
  const baseScale = Math.min(width / 1920, height / 1080);
  if (isFlatMode) {
    return (
      <AbsoluteFill style={{ background: trackBg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', opacity: introOp * outroOp }}>
        <div style={{ width: 1920, height: 1080, transform: `scale(${baseScale})`, transformOrigin: 'center center' }}>
          {renderScreenContent()}
        </div>
      </AbsoluteFill>
    );
  }

  // ========= 模式 3：3D 斜拍备选视角（未传实景桌面照时） =========
  const camP = interpolate(realSec, [0, totalSec], [0, 1], { ...CLAMP, easing: EASE_SMOOTH });
  const rotY = interpolate(camP, [0, 1], handheld ? [-12, -6] : [-10, -10], CLAMP);
  const rotX = interpolate(camP, [0, 1], handheld ? [3.8, 1.8] : [3.2, 3.2], CLAMP);
  const rotZ = interpolate(camP, [0, 1], handheld ? [-1.2, -0.3] : [-0.9, -0.9], CLAMP);
  const panX = handheld ? interpolate(camP, [0, 1], [10, -40], CLAMP) : 0;
  const camScale = interpolate(camP, [0, 1], handheld ? [0.91, 0.98] : [0.92, 0.92], CLAMP);

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse at 52% 44%, #1e2330 0%, #0c0e14 68%, #06070a 100%)',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        opacity: introOp * outroOp,
      }}
    >
      <div
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${baseScale * camScale}) perspective(1850px) translate3d(${panX}px, 0, 0) rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${rotZ}deg)`,
          borderRadius: 20,
          padding: 15,
          background: 'linear-gradient(145deg, #242731 0%, #0e1015 58%, #07080b 100%)',
          boxShadow: '0 45px 120px rgba(0,0,0,0.85), 0 0 0 2px rgba(255,255,255,0.08)',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ width: '100%', height: '100%', borderRadius: 9, overflow: 'hidden' }}>
          {renderScreenContent()}
        </div>
      </div>
    </AbsoluteFill>
  );
}
