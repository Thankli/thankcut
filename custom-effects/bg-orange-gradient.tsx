import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

// 橙色渐变 · 科技口播背景（深棕 → 橙 → 奶白竖向渐变 + 呼吸光）
export const meta = {
  name: '橙色渐变背景',
  icon: '🌅',
  seconds: 15,
  fields: [
    { key: 'glowIntensity', label: '呼吸光强度（0~1）', type: 'number', min: 0, max: 1, default: 0.55 },
    { key: 'glowSpeed', label: '呼吸频率', type: 'number', min: 0, max: 3, default: 0.7 },
    { key: 'vignette', label: '暗角压边（0~1）', type: 'number', min: 0, max: 1, default: 0.35 },
  ],
};

const GRADIENT =
  'linear-gradient(180deg, #120a06 0%, #241005 18%, #4a1806 32%, #8a2a08 44%, #e2520f 54%, #ff6a1a 58%, #ff8a3a 63%, #f9c8a0 71%, #f8ebe0 78%, #f8f3ee 100%)';

export default function BgOrangeGradient({ glowIntensity = 0.55, glowSpeed = 0.7, vignette = 0.35 }: any) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pulse = 0.88 + 0.12 * Math.sin(t * glowSpeed * 1.4);
  const gx = 50 + Math.sin(t * glowSpeed * 0.45) * 6;
  const gy = 54 + Math.cos(t * glowSpeed * 0.35) * 4;
  return (
    <AbsoluteFill style={{ background: GRADIENT, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(920px 520px at ${gx}% ${gy}%, rgba(255, 178, 63, ${0.42 * glowIntensity * pulse}), rgba(255, 106, 26, ${0.18 * glowIntensity}) 48%, transparent 76%)`,
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(120% 85% at 50% 42%, transparent 55%, rgba(18, 10, 6, ${0.65 * vignette}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
}
