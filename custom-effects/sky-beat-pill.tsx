import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '天空Pro·顶部节奏微提示胶囊',
  icon: '⚡',
  seconds: 2.8,
  fields: [
    { key: 'text', label: '提示文案', type: 'text', default: '⚡ 提前 0.10s 抢拍' },
    { key: 'tone', label: '风格', type: 'select', options: ['橙光', '青蓝', '警示红', '成功绿'], default: '橙光' },
  ],
};

export default function SkyBeatPill({
  text = '⚡ 提前 0.10s 抢拍',
  tone = '橙光',
  durationInFrames = 168,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 220, mass: 0.65 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.22));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const op = Math.max(0, Math.min(1, enter * exit));
  const dy = (1 - enter) * -14 * k;

  const palette =
    tone === '警示红'
      ? { bg: 'rgba(186,38,28,0.88)', border: 'rgba(255,180,168,0.62)', fg: '#FFFFFF' }
      : tone === '成功绿'
        ? { bg: 'rgba(18,120,74,0.88)', border: 'rgba(116,242,174,0.62)', fg: '#E8FFF2' }
        : tone === '青蓝'
          ? { bg: 'rgba(14,58,108,0.88)', border: 'rgba(134,216,255,0.62)', fg: '#EBF8FF' }
          : { bg: 'linear-gradient(135deg, #DF5117, #C43B0B)', border: 'rgba(255,222,196,0.52)', fg: '#FFFFFF' };

  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily }}>
      <div
        style={{
          position: 'absolute',
          top: 41 * k,
          left: 560 * k,
          width: 560 * k,
          height: 48 * k,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: op,
          transform: `translate3d(0, ${dy.toFixed(2)}px, 0)`,
        }}
      >
        <div
          style={{
            height: 46 * k,
            padding: `0 ${20 * k}px`,
            borderRadius: 999,
            background: palette.bg,
            border: `${Math.max(1, 1.2 * k)}px solid ${palette.border}`,
            boxShadow: `0 ${10 * k}px ${26 * k}px rgba(4,14,38,0.34)`,
            display: 'flex',
            alignItems: 'center',
            color: palette.fg,
            fontSize: 19 * k,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            textShadow: '0 1px 2px rgba(0,0,0,0.32)',
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
}
