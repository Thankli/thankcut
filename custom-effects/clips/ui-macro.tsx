// 界面微距：真实界面（截图或录屏）的超近景 + 3D 倾斜漂移 + 上下景深虚化 + 扫光。用来做产品片式的快切开场。
import React from 'react';
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '界面微距',
  icon: '🔬',
  seconds: 1,
  description: '真实界面的超近景镜头：3D 倾斜、缓慢漂移、景深虚化、扫光',
  fields: [
    { key: 'src', label: '截图或录屏', type: 'image' },
    { key: 'isVideo', label: '是录屏视频', type: 'bool', default: true },
    { key: 'vStart', label: '录屏从第几秒开始', type: 'number', min: 0, max: 3600, default: 0 },
    { key: 'vRate', label: '录屏倍速', type: 'number', min: 0.25, max: 40, default: 1 },
    { key: 'x1', label: '起始取景中心 X（界面坐标 0~1920）', type: 'number', min: 0, max: 1920, default: 960 },
    { key: 'y1', label: '起始取景中心 Y（0~1080）', type: 'number', min: 0, max: 1080, default: 540 },
    { key: 'w1', label: '起始取景宽度', type: 'number', min: 200, max: 1920, default: 700 },
    { key: 'x2', label: '结束取景中心 X', type: 'number', min: 0, max: 1920, default: 1000 },
    { key: 'y2', label: '结束取景中心 Y', type: 'number', min: 0, max: 1080, default: 540 },
    { key: 'w2', label: '结束取景宽度', type: 'number', min: 200, max: 1920, default: 640 },
    { key: 'rx1', label: '起始俯仰角', type: 'number', min: -60, max: 60, default: 18 },
    { key: 'ry1', label: '起始侧转角', type: 'number', min: -60, max: 60, default: -20 },
    { key: 'rx2', label: '结束俯仰角', type: 'number', min: -60, max: 60, default: 14 },
    { key: 'ry2', label: '结束侧转角', type: 'number', min: -60, max: 60, default: -12 },
    { key: 'dof', label: '景深虚化强度', type: 'number', min: 0, max: 30, default: 10 },
    { key: 'sweep', label: '扫光', type: 'bool', default: true },
    { key: 'flash', label: '开头白闪（快切用）', type: 'bool', default: false },
  ],
};

const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EIO = Easing.bezier(0.45, 0, 0.25, 1);

export default function UiMacro(p: any) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;
  const end = p.durationInFrames / fps;
  const e = interpolate(t, [0, end], [0, 1], { ...C, easing: EIO });
  const L = (a: number, b: number) => a + (b - a) * e;
  const cx = L(p.x1, p.x2), cy = L(p.y1, p.y2), w = L(p.w1, p.w2);
  const s = 1920 / w; // 界面放大倍数
  const rx = L(p.rx1, p.rx2), ry = L(p.ry1, p.ry2);
  // 平面：整张界面放大后，把取景中心移到画面中心
  const W = 1920 * s * k, H = 1080 * s * k;
  const left = width / 2 - cx * s * k, top = height / 2 - cy * s * k;
  const media = p.src ? (
    p.isVideo ? (
      <OffthreadVideo src={p.src} muted startFrom={Math.round(p.vStart * fps)} playbackRate={p.vRate} style={{ width: '100%', height: '100%', objectFit: 'fill' }} />
    ) : (
      <Img src={p.src} style={{ width: '100%', height: '100%', objectFit: 'fill' }} />
    )
  ) : null;
  const sweepX = interpolate(t, [0, end], [-0.4, 1.3], C);
  const flash = p.flash ? interpolate(t, [0, 0.12], [0.55, 0], C) : 0;
  const fadeIn = interpolate(t, [0, 0.08], [0.6, 1], C);
  return (
    <AbsoluteFill style={{ background: '#07080b', overflow: 'hidden' }}>
      <AbsoluteFill style={{ perspective: 1400 * k, perspectiveOrigin: '50% 50%' }}>
        <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg)`, transformOrigin: '50% 50%', opacity: fadeIn }}>
          <div style={{ position: 'absolute', left, top, width: W, height: H }}>{media}</div>
        </div>
      </AbsoluteFill>
      {/* 景深：上下两条渐变虚化 */}
      {p.dof > 0 ? (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '38%', backdropFilter: `blur(${p.dof * k}px)`, WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)', maskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '38%', backdropFilter: `blur(${p.dof * k}px)`, WebkitMaskImage: 'linear-gradient(to top, black 0%, transparent 100%)', maskImage: 'linear-gradient(to top, black 0%, transparent 100%)' }} />
        </>
      ) : null}
      {/* 暗角 + 扫光 */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)' }} />
      {p.sweep ? <AbsoluteFill style={{ background: `linear-gradient(105deg, transparent ${sweepX * 100 - 12}%, rgba(255,255,255,.10) ${sweepX * 100}%, transparent ${sweepX * 100 + 12}%)`, mixBlendMode: 'screen' }} /> : null}
      {flash > 0 ? <AbsoluteFill style={{ background: '#fff', opacity: flash }} /> : null}
    </AbsoluteFill>
  );
}
