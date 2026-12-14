import React from 'react';
import { AbsoluteFill, Easing, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// 口播人像画中画：支持开场大画幅 → 平滑缩小停靠右下角 → 结尾平滑放大回大画幅
export const meta = {
  name: '人像平滑缩放停靠',
  icon: '🎥',
  seconds: 190.6,
  fields: [
    { key: 'video', label: '人像视频素材', type: 'image' },
    { key: 'heroX', label: '开场/结尾 X（%）', type: 'number', min: 10, max: 95, default: 82 },
    { key: 'heroY', label: '开场/结尾 Y（%）', type: 'number', min: 10, max: 90, default: 54 },
    { key: 'heroW', label: '开场/结尾 宽度（%）', type: 'number', min: 8, max: 45, default: 19 },
    { key: 'dockX', label: '停靠位置 X（%）', type: 'number', min: 5, max: 95, default: 88.6 },
    { key: 'dockY', label: '停靠位置 Y（%）', type: 'number', min: 5, max: 95, default: 76.9 },
    { key: 'dockW', label: '停靠宽度（%）', type: 'number', min: 6, max: 30, default: 12.6 },
    { key: 'shrinkAt', label: '开始缩小秒数', type: 'number', min: 0, max: 60, default: 3.35 },
    { key: 'expandAt', label: '结尾放大秒数', type: 'number', min: 10, max: 600, default: 185.7 },
    { key: 'animSec', label: '缩放动画时长（秒）', type: 'number', min: 0.2, max: 2.0, default: 0.6 },
    { key: 'radius', label: '圆角', type: 'number', min: 0, max: 40, default: 20 },
    { key: 'borderColor', label: '边框颜色', type: 'color', default: '#ffffff' },
  ],
};

export default function HostPip({
  video,
  heroX = 82,
  heroY = 54,
  heroW = 19,
  dockX = 88.6,
  dockY = 76.9,
  dockW = 12.6,
  shrinkAt = 3.35,
  expandAt = 185.7,
  animSec = 0.6,
  radius = 20,
  borderColor = '#ffffff',
}: any) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const k = width / 1920;
  const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  const ease = Easing.bezier(0.22, 1, 0.36, 1);

  const d = Math.max(0.15, Number(animSec) || 0.6);
  const shrinkP = interpolate(t, [shrinkAt, shrinkAt + d], [0, 1], { ...C, easing: ease });
  const expandP = interpolate(t, [expandAt, expandAt + d], [0, 1], { ...C, easing: ease });
  // dockAmount: 0 = hero size (opening & closing), 1 = docked bottom-right small PIP
  const dockAmount = shrinkP * (1 - expandP);

  const cxPct = heroX + (dockX - heroX) * dockAmount;
  const cyPct = heroY + (dockY - heroY) * dockAmount;
  const wPct = heroW + (dockW - heroW) * dockAmount;

  const boxW = (wPct / 100) * width;
  const boxH = boxW * (4 / 3); // exact 3:4 portrait aspect ratio
  const left = (cxPct / 100) * width - boxW / 2;
  const top = (cyPct / 100) * height - boxH / 2;
  const r = Math.round(radius * k);
  const bw = Math.max(3, Math.round((4.5 - 1.2 * dockAmount) * k));

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width: boxW,
          height: boxH,
          borderRadius: r,
          overflow: 'hidden',
          border: `${bw}px solid ${borderColor}`,
          boxShadow: `0 ${14 * k}px ${40 * k}px rgba(0,0,0,0.55)`,
          background: '#111111',
          boxSizing: 'border-box',
        }}
      >
        {video ? (
          <OffthreadVideo
            src={video}
            volume={0}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : null}
      </div>
    </AbsoluteFill>
  );
}
