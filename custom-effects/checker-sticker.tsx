import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// 黑白棋盘模板 · 撞色歪斜贴纸（CheckerDemo Sticker 风格）
export const meta = {
  name: '棋盘贴纸标签',
  icon: '📌',
  seconds: 3.5,
  fields: [
    { key: 'text', label: '文字内容', type: 'text', default: '零软件费用 · 全程本机' },
    { key: 'bg', label: '底色', type: 'color', default: '#FFC21A' },
    { key: 'fg', label: '字色', type: 'color', default: '#0b0b0b' },
    { key: 'size', label: '字号', type: 'number', min: 20, max: 110, default: 42 },
    { key: 'rot', label: '倾斜角度（度）', type: 'number', min: -15, max: 15, default: -2.5 },
  ],
};

export default function CheckerSticker({
  text = '零软件费用 · 全程本机',
  bg = '#FFC21A',
  fg = '#0b0b0b',
  size = 42,
  rot = -2.5,
  durationInFrames,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;
  const end = durationInFrames / fps;
  const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

  const enter = interpolate(t, [0, 0.35], [0, 1], { ...C, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  const exit = interpolate(t, [end - 0.3, end], [1, 0], C);
  const sc = interpolate(enter, [0, 1], [0.82, 1], C);

  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
      <div
        style={{
          background: bg,
          color: fg,
          fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          fontWeight: 900,
          fontSize: size * k,
          padding: `${Math.round(size * 0.26 * k)}px ${Math.round(size * 0.65 * k)}px`,
          borderRadius: Math.round(size * 0.32 * k),
          border: `${Math.max(2, Math.round(2.5 * k))}px solid rgba(0,0,0,0.22)`,
          boxShadow: `0 ${14 * k}px ${34 * k}px rgba(0,0,0,0.48)`,
          transform: `rotate(${rot}deg) scale(${sc})`,
          opacity: enter * exit,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
}
