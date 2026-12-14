import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// Pro 级 · 大字砸入 + RGB 色差冲击（适合段落核心词：同质化、黑箱、翻车等）
export const meta = {
  name: 'Pro 大字砸入·色差',
  icon: '💥',
  seconds: 2.2,
  fields: [
    { key: 'text', label: '主大字', type: 'text', default: '同质化' },
    { key: 'sub', label: '副标题（可选）', type: 'text', default: '千篇一律 · 没有风格' },
    { key: 'size', label: '字号', type: 'number', min: 90, max: 320, default: 210 },
    { key: 'accentColor', label: '外发光主色', type: 'color', default: '#ff7a3d' },
    { key: 'glitch', label: '色差冲击强度（0~40）', type: 'number', min: 0, max: 40, default: 24 },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);

export default function ProBigWord({
  durationInFrames = 66,
  text = '同质化',
  sub = '千篇一律 · 没有风格',
  size = 210,
  accentColor = '#ff7a3d',
  glitch = 24,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  const k = width / 1920;

  const p = interpolate(t, [0, 0.36], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EO });
  const vib = Math.sin(t * 32) * 0.03 * Math.max(0, 1 - t / 0.5);
  const sc = (2.6 - 1.6 * p) + Math.max(0, vib);
  const fadeOut = interpolate(frame, [Math.max(0, durationInFrames - 8), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const op = Math.min(1, p * 2.2) * fadeOut;

  // Decaying RGB split over first 0.5s
  const split = Math.max(0, (Number(glitch) || 0) * (1 - Math.min(1, t / 0.5))) * k;
  const subOp = interpolate(t, [0.22, 0.55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * fadeOut;
  const fontSize = Math.round((Number(size) || 210) * k);
  const zh = '"Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif';

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        paddingBottom: Math.round(100 * k),
        pointerEvents: 'none',
      }}
    >
      <div style={{ position: 'relative', transform: `scale(${sc})`, opacity: op }}>
        {split > 0.6 ? (
          <>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transform: `translate(${-split}px, ${-split * 0.25}px)`,
                fontFamily: zh,
                fontWeight: 900,
                fontSize,
                letterSpacing: fontSize * 0.08,
                color: 'rgba(255, 58, 74, 0.82)',
                mixBlendMode: 'screen',
                whiteSpace: 'nowrap',
              }}
            >
              {text}
            </div>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transform: `translate(${split}px, ${split * 0.25}px)`,
                fontFamily: zh,
                fontWeight: 900,
                fontSize,
                letterSpacing: fontSize * 0.08,
                color: 'rgba(64, 212, 255, 0.82)',
                mixBlendMode: 'screen',
                whiteSpace: 'nowrap',
              }}
            >
              {text}
            </div>
          </>
        ) : null}
        <div
          style={{
            position: 'relative',
            fontFamily: zh,
            fontWeight: 900,
            fontSize,
            letterSpacing: fontSize * 0.08,
            color: '#ffffff',
            whiteSpace: 'nowrap',
            textShadow: `0 ${Math.round(20 * k)}px ${Math.round(70 * k)}px rgba(0,0,0,0.65), 0 0 ${Math.round(42 * k)}px ${accentColor}`,
          }}
        >
          {text}
        </div>
      </div>
      {sub ? (
        <div
          style={{
            marginTop: Math.round(8 * k),
            opacity: subOp,
            fontFamily: zh,
            fontWeight: 800,
            fontSize: Math.max(18, Math.round(fontSize * 0.18)),
            color: '#FFE9D8',
            letterSpacing: Math.round(6 * k),
            textShadow: '0 4px 20px rgba(0,0,0,0.65)',
          }}
        >
          {sub}
        </div>
      ) : null}
    </AbsoluteFill>
  );
}
