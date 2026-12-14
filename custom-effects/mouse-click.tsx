import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// 鼠标移动 + 点击：画在画面正中间，用工作台的位置 X/Y 拖到要点击的地方。
export const meta = {
  name: '鼠标点击',
  icon: '🖱️',
  seconds: 1.8,
  fields: [
    { key: 'fromX', label: '从哪边移过来 X（相对点击点，%）', type: 'number', min: -60, max: 60, default: -12 },
    { key: 'fromY', label: '从哪边移过来 Y（相对点击点，%）', type: 'number', min: -60, max: 60, default: 14 },
    { key: 'moveSec', label: '移动用时（秒）', type: 'number', min: 0, max: 5, default: 0.6 },
    { key: 'clickSec', label: '第几秒点击', type: 'number', min: 0, max: 10, default: 0.7 },
    { key: 'size', label: '鼠标大小', type: 'number', min: 20, max: 120, default: 46 },
    { key: 'ring', label: '点击波纹颜色', type: 'color', default: '#ff7a45' },
  ],
};

export default function MouseClick({ fromX, fromY, moveSec, clickSec, size, ring, durationInFrames }: any) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;
  const end = durationInFrames / fps;
  const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  const m = interpolate(t, [0, Math.max(0.01, moveSec)], [0, 1], { ...C, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const x = width / 2 + ((fromX / 100) * width) * (1 - m);
  const y = height / 2 + ((fromY / 100) * height) * (1 - m);
  const vis = interpolate(t, [0, 0.12, end - 0.2, end], [0, 1, 1, 0], C);
  const dt = t - clickSec;
  const press = dt >= 0 ? interpolate(dt, [0, 0.08, 0.2], [1, 0.8, 1], C) : 1;
  const rip = dt >= 0 ? interpolate(dt, [0, 0.5], [0, 1], C) : -1;
  const s = size * k;
  return (
    <AbsoluteFill style={{ opacity: vis }}>
      {rip >= 0 && rip < 1 ? (
        <div style={{ position: 'absolute', left: width / 2 - 45 * k * rip, top: height / 2 - 45 * k * rip, width: 90 * k * rip, height: 90 * k * rip, borderRadius: '50%', border: `${4 * k}px solid ${ring}`, opacity: 1 - rip }} />
      ) : null}
      <svg style={{ position: 'absolute', left: x - s * 0.1, top: y - s * 0.05, width: s * 0.83, height: s, transform: `scale(${press})`, transformOrigin: '10% 5%', filter: `drop-shadow(0 ${3 * k}px ${5 * k}px rgba(0,0,0,.5))` }} viewBox="0 0 19 23">
        <path d="M2 1 L2 18 L6.2 14 L9 21 L12 19.8 L9.3 13 L15 13 Z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
}
