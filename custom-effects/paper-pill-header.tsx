import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '混搭极简·左上轻字章节标',
  icon: '🏷️',
  seconds: 30,
  fields: [
    { key: 'badge', label: '序号', type: 'text', default: '01' },
    { key: 'title', label: '短标题', type: 'text', default: 'AI 剪辑横评' },
    { key: 'accent', label: '强调色', type: 'color', default: '#E2571E' },
  ],
};

/** Crisp top-left chapter eyebrow with subtle pill that reads cleanly on BOTH Plan B Stone and Starry Night */
export default function PaperPillHeader({
  badge = '01',
  title = 'AI 剪辑横评',
  accent = '#E2571E',
  durationInFrames = 1800,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;

  const enter = spring({ frame, fps, config: { damping: 20, stiffness: 180, mass: 0.7 } });
  const exitFrames = Math.max(6, Math.round(fps * 0.22));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const op = Math.max(0, Math.min(1, enter * exit));
  const cleanTitle = String(title || '').replace(/[【】]/g, '');

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily: "'Noto Sans SC', 'PingFang SC', 'Segoe UI', sans-serif" }}>
      <div
        style={{
          position: 'absolute',
          top: Math.round(22 * k),
          left: Math.round(48 * k),
          display: 'inline-flex',
          alignItems: 'center',
          gap: Math.round(9 * k),
          padding: `${Math.round(5 * k)}px ${Math.round(14 * k)}px ${Math.round(5 * k)}px ${Math.round(7 * k)}px`,
          borderRadius: Math.round(9 * k),
          background: 'rgba(26, 25, 23, 0.86)',
          border: '1px solid rgba(255,255,255,0.12)',
          opacity: op,
        }}
      >
        <span
          style={{
            padding: `${Math.round(1 * k)}px ${Math.round(7 * k)}px`,
            borderRadius: Math.round(5 * k),
            background: accent,
            color: '#FFFFFF',
            fontSize: Math.round(14 * k),
            fontWeight: 700,
          }}
        >
          {badge}
        </span>
        <span style={{ fontSize: Math.round(16 * k), fontWeight: 700, color: '#F6F3EE', letterSpacing: '0.03em' }}>
          {cleanTitle}
        </span>
      </div>
    </AbsoluteFill>
  );
}
