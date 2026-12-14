// 示例「视频片段」：整屏开场标题动画。
// clips 文件夹里的每个 .tsx 会被工作台渲染成一段真正的视频（MP4），放进素材库、拖到视频轨上用。
// 和「我的动效」写法一样：export const meta（参数）+ export default 组件；区别是这里要画满整个画面。
// 在工作台里选中这个片段，右侧就能改下面 fields 里的参数，点「重新渲染」即可。
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '开场标题动画',
  icon: '🎬',
  seconds: 5,
  description: '整屏开场：色块扫入 + 大标题弹出 + 副标题 + 角标，可放 logo',
  fields: [
    { key: 'kicker', label: '小标签', type: 'text', default: 'AI 速报' },
    { key: 'title', label: '大标题', type: 'textarea', default: 'ChatGPT Images 2.6' },
    { key: 'subtitle', label: '副标题', type: 'text', default: '一分钟看完这次更新' },
    { key: 'logo', label: 'Logo / 配图', type: 'image' },
    { key: 'accent', label: '强调色', type: 'color', default: '#a78bfa' },
    { key: 'ink', label: '文字颜色', type: 'color', default: '#111214' },
    { key: 'paper', label: '背景色', type: 'color', default: '#ffffff' },
  ],
};

type Props = { kicker: string; title: string; subtitle: string; logo: string | null; accent: string; ink: string; paper: string; durationInFrames: number };

export default function TitleIntro({ kicker, title, subtitle, logo, accent, ink, paper, durationInFrames }: Props) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const sweep = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  const sweepOut = interpolate(frame, [14, 26], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const titleIn = spring({ frame: frame - 16, fps, config: { damping: 14, stiffness: 160 } });
  const subIn = spring({ frame: frame - 26, fps, config: { damping: 18 } });
  const kickIn = spring({ frame: frame - 10, fps, config: { damping: 12, stiffness: 220 } });
  const logoIn = spring({ frame: frame - 30, fps, config: { damping: 16 } });
  const drift = interpolate(frame, [0, durationInFrames], [0, 1]);
  const out = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: paper, overflow: 'hidden', fontFamily: '"PingFang SC","Microsoft YaHei",sans-serif' }}>
      {/* soft accent blobs drifting in the background */}
      <div style={{ position: 'absolute', width: 900 * k, height: 900 * k, borderRadius: '50%', background: accent, opacity: 0.16, filter: `blur(${80 * k}px)`, left: (-200 + drift * 160) * k, top: (-300 + drift * 60) * k }} />
      <div style={{ position: 'absolute', width: 700 * k, height: 700 * k, borderRadius: '50%', background: accent, opacity: 0.1, filter: `blur(${90 * k}px)`, right: (-150 + drift * 120) * k, bottom: (-250 + drift * 40) * k }} />

      {/* colour bar sweeping across the screen */}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${sweepOut * 100}%`, width: `${(sweep - sweepOut) * 100}%`, background: ink }} />

      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: out }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 * k }}>
          {logo ? <Img src={logo} style={{ height: 140 * k, borderRadius: 24 * k, transform: `scale(${logoIn})`, boxShadow: `0 ${16 * k}px ${40 * k}px rgba(0,0,0,0.15)` }} /> : null}
          <div style={{ background: accent, color: '#fff', fontWeight: 900, fontSize: 36 * k, padding: `${8 * k}px ${26 * k}px`, borderRadius: 999, transform: `scale(${kickIn})` }}>{kicker}</div>
          <div style={{ color: ink, fontWeight: 900, fontSize: 150 * k, lineHeight: 1.05, textAlign: 'center', whiteSpace: 'pre-wrap', transform: `translateY(${(1 - titleIn) * 60 * k}px) scale(${0.9 + titleIn * 0.1})`, opacity: titleIn }}>{title}</div>
          <div style={{ color: ink, opacity: 0.6 * subIn, fontSize: 48 * k, fontWeight: 600, transform: `translateY(${(1 - subIn) * 30 * k}px)` }}>{subtitle}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
