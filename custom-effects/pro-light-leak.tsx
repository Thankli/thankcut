import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

// Pro 级 · 漏光转场（screen 混合，用于繁忙画面切换处遮挡叠影，全片 2-3 次）
export const meta = {
  name: 'Pro 漏光转场',
  icon: '✨',
  seconds: 0.9,
  fields: [
    { key: 'hueShift', label: '色相偏移（-60~60）', type: 'number', min: -60, max: 60, default: 0 },
    { key: 'intensity', label: '亮度强度（0.3~1.2）', type: 'number', min: 0.3, max: 1.2, step: 0.05, default: 0.9 },
    {
      key: 'direction',
      label: '扫光方向',
      type: 'select',
      default: 'ltr',
      options: [
        { value: 'ltr', label: '从左向右扫过' },
        { value: 'rtl', label: '从右向左扫过' },
        { value: 'center', label: '中心爆发' },
      ],
    },
  ],
};

export default function ProLightLeak({ durationInFrames = 27, hueShift = 0, intensity = 0.9, direction = 'ltr' }: any) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const p = Math.max(0, Math.min(1, frame / Math.max(1, durationInFrames - 1)));
  // Smooth bell curve peaking at p = 0.5
  const env = Math.sin(p * Math.PI);
  const peak = Math.pow(env, 0.72) * Math.max(0.2, Math.min(1.2, Number(intensity) || 0.9));
  const sweepX = direction === 'rtl' ? 115 - p * 130 : direction === 'center' ? 50 : -15 + p * 130;
  const subX = direction === 'rtl' ? 95 - p * 90 : direction === 'center' ? 50 + (p - 0.5) * 30 : 5 + p * 90;
  const scale = direction === 'center' ? 0.55 + env * 0.9 : 0.85 + env * 0.35;

  return (
    <AbsoluteFill
      style={{
        mixBlendMode: 'screen',
        opacity: Math.min(1, peak),
        filter: hueShift ? `hue-rotate(${hueShift}deg)` : undefined,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {/* 主暖橙光斑 */}
      <div
        style={{
          position: 'absolute',
          inset: -Math.round(width * 0.1),
          transform: `scale(${scale})`,
          background: `radial-gradient(${Math.round(width * 0.62)}px ${Math.round(height * 0.85)}px at ${sweepX}% 46%, rgba(255,244,218,0.95) 0%, rgba(255,154,72,0.78) 28%, rgba(255,82,28,0.42) 56%, transparent 78%)`,
        }}
      />
      {/* 次级金黄折射晕 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(${Math.round(width * 0.45)}px ${Math.round(height * 0.65)}px at ${subX}% 64%, rgba(255,212,130,0.72) 0%, rgba(255,120,56,0.34) 45%, transparent 74%)`,
        }}
      />
      {/* 柔和镜头炫光带 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '36%',
          height: '28%',
          opacity: env * 0.65,
          background: `linear-gradient(90deg, transparent ${Math.max(0, sweepX - 42)}%, rgba(255,235,195,0.6) ${sweepX}%, transparent ${Math.min(100, sweepX + 42)}%)`,
          filter: 'blur(26px)',
        }}
      />
    </AbsoluteFill>
  );
}
