// 桌面推镜：一张桌面场景照片，显示器屏幕里放工作台的真实画面（截图或录屏），
// 镜头慢慢推进直到屏幕铺满画面（开场）；把「推进」从 1 调到 0 就是反向拉远（回到开头 / 结尾）。
import React from 'react';
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '桌面推镜',
  icon: '🖥️',
  seconds: 6,
  description: '桌面场景照片 + 屏幕里的真实界面，镜头推进到屏幕铺满（或反向拉远）',
  fields: [
    { key: 'photo', label: '桌面照片', type: 'image' },
    { key: 'screen', label: '屏幕内容（截图或录屏）', type: 'image' },
    { key: 'isVideo', label: '屏幕内容是录屏', type: 'bool', default: false },
    { key: 'vStart', label: '录屏从第几秒开始', type: 'number', min: 0, max: 3600, default: 0 },
    { key: 'vRate', label: '录屏倍速', type: 'number', min: 0.25, max: 16, default: 1 },
    { key: 'sx1', label: '屏幕左(照片像素)', type: 'number', min: 0, max: 4000, default: 628 },
    { key: 'sy1', label: '屏幕上', type: 'number', min: 0, max: 4000, default: 214 },
    { key: 'sx2', label: '屏幕右', type: 'number', min: 0, max: 4000, default: 1408 },
    { key: 'sy2', label: '屏幕下', type: 'number', min: 0, max: 4000, default: 638 },
    { key: 'pw', label: '照片宽', type: 'number', min: 100, max: 8000, default: 2048 },
    { key: 'ph', label: '照片高', type: 'number', min: 100, max: 8000, default: 1152 },
    { key: 'keys', label: '推进关键帧 JSON [{t,z}]（z: 0=全景 1=屏幕铺满）', type: 'textarea', default: '[{"t":0,"z":0},{"t":3,"z":0.18},{"t":6,"z":1}]' },
    { key: 'glow', label: '屏幕亮度', type: 'number', min: 0, max: 1.5, default: 1 },
    { key: 'title', label: '画面文字', type: 'text', default: '' },
    { key: 'titleAt', label: '文字出现(秒)', type: 'number', min: 0, max: 60, default: 0 },
    { key: 'sub', label: '文字下方小字', type: 'text', default: '' },
  ],
};

const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EIO = Easing.bezier(0.6, 0, 0.3, 1);
const EO = Easing.bezier(0.22, 1, 0.36, 1);
const parse = <T,>(s: string, d: T): T => {
  try {
    return JSON.parse(s) ?? d;
  } catch {
    return d;
  }
};

type Props = {
  photo: string | null; screen: string | null; isVideo: boolean; vStart: number; vRate: number;
  sx1: number; sy1: number; sx2: number; sy2: number; pw: number; ph: number; keys: string; glow: number;
  title: string; titleAt: number; sub: string; durationInFrames: number;
};

export default function DeskCam(p: Props) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const keys = parse<{ t: number; z: number }[]>(p.keys, [{ t: 0, z: 0 }]).sort((a, b) => a.t - b.t);
  let z = keys[0]?.z ?? 0;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t >= a.t && t <= b.t) z = a.z + (b.z - a.z) * interpolate(t, [a.t, b.t], [0, 1], { ...C, easing: EIO });
    else if (t > b.t) z = b.z;
  }

  // 照片铺满画面时的比例（cover）
  const base = Math.max(width / p.pw, height / p.ph);
  const sw = (p.sx2 - p.sx1) * base, sh = (p.sy2 - p.sy1) * base;
  // 屏幕铺满时需要的放大倍数（按宽度铺满，高度多出的部分在画面外）
  // 让屏幕里 16:9 的界面正好铺满画面，最后才能和完整截图无缝衔接
  const full = width / sw;
  // 用对数插值让推进速度均匀
  const scale = Math.exp(Math.log(1) + (Math.log(full) - Math.log(1)) * z);
  // 镜头中心：从照片中心移到屏幕中心
  const pcx = (p.pw / 2) * base, pcy = (p.ph / 2) * base;
  const scx = ((p.sx1 + p.sx2) / 2) * base, scy = ((p.sy1 + p.sy2) / 2) * base;
  const ez = Math.min(1, z * 1.6);
  const fx = pcx + (scx - pcx) * ez, fy = pcy + (scy - pcy) * ez;
  const tx = width / 2 - fx * scale, ty = height / 2 - fy * scale;

  // 屏幕里的界面：16:9 按宽度贴进屏幕
  const uiW = sw, uiH = sw * (9 / 16);
  const uiTop = (p.sy1 * base) + (sh - uiH) / 2;
  // 推到最后，屏幕的裁切框从显示器屏幕扩展成完整的 16:9 界面（盖住上下边框），和下一个镜头无缝
  const grow = interpolate(z, [0.9, 1], [0, 1], C);
  const boxTop = p.sy1 * base + (uiTop - p.sy1 * base) * grow;
  const boxH = sh + (uiH - sh) * grow;

  const media = (style: React.CSSProperties) =>
    p.screen ? (
      p.isVideo ? (
        <OffthreadVideo src={p.screen} muted startFrom={Math.round(p.vStart * fps)} playbackRate={p.vRate} style={style} />
      ) : (
        <Img src={p.screen} style={style} />
      )
    ) : null;

  const tIn = interpolate(t, [p.titleAt, p.titleAt + 0.6], [0, 1], { ...C, easing: EO });

  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden', fontFamily: '"PingFang SC","Microsoft YaHei",sans-serif' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: p.pw * base, height: p.ph * base, transform: `translate(${tx}px, ${ty}px) scale(${scale})`, transformOrigin: '0 0' }}>
        {p.photo ? <Img src={p.photo} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} /> : null}
        {/* 屏幕 */}
        <div style={{ position: 'absolute', left: p.sx1 * base, top: boxTop, width: sw, height: boxH, overflow: 'hidden', background: '#000', filter: `brightness(${p.glow + (1 - p.glow) * grow})` }}>
          <div style={{ position: 'absolute', left: 0, top: uiTop - boxTop, width: uiW, height: uiH }}>{media({ width: '100%', height: '100%', objectFit: 'fill' })}</div>
          {/* 屏幕反光 */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,.07), transparent 40%)', opacity: 1 - grow }} />
        </div>
        {/* 屏幕光照到桌面和墙上 */}
        <div style={{ position: 'absolute', left: p.sx1 * base - sw * 0.25, top: p.sy1 * base - sh * 0.2, width: sw * 1.5, height: sh * 1.9, background: 'radial-gradient(ellipse at 50% 45%, rgba(150,170,255,.16), transparent 60%)', mixBlendMode: 'screen', pointerEvents: 'none', opacity: p.glow }} />
      </div>
      {p.title ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end', paddingBottom: height * 0.2 }}>
          <div style={{ opacity: tIn, transform: `translateY(${(1 - tIn) * 20}px)`, filter: `blur(${(1 - tIn) * 10}px)`, textAlign: 'center' }}>
            <div style={{ color: '#fff', fontSize: width * 0.04, fontWeight: 900, textShadow: '0 6px 30px rgba(0,0,0,.8)', letterSpacing: 4 }}>{p.title}</div>
            {p.sub ? <div style={{ color: 'rgba(255,255,255,.75)', fontSize: width * 0.017, fontWeight: 600, marginTop: 10, textShadow: '0 4px 20px rgba(0,0,0,.8)' }}>{p.sub}</div> : null}
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
}
