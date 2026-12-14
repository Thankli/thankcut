import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// 黑白棋盘模板 · 右上侧栏要点卡（专为「左侧工作台 + 右下角人像」布局设计，绝不遮挡主画面）
export const meta = {
  name: '棋盘侧栏要点卡',
  icon: '🗂️',
  seconds: 8,
  fields: [
    { key: 'badge', label: '顶部小标签', type: 'text', default: 'STEP 01' },
    { key: 'title', label: '核心关键词', type: 'text', default: '极简灵感收件箱' },
    { key: 'line1', label: '要点 1', type: 'text', default: '录音 · 飞书文档' },
    { key: 'line2', label: '要点 2', type: 'text', default: '本机离线自动转写' },
    { key: 'accent', label: '撞色主题', type: 'color', default: '#3EE83A' },
  ],
};

export default function CheckerNote({
  badge = 'STEP 01',
  title = '极简灵感收件箱',
  line1 = '录音 · 飞书文档',
  line2 = '本机离线自动转写',
  accent = '#3EE83A',
  durationInFrames,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;
  const end = durationInFrames / fps;
  const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  const ease = Easing.bezier(0.22, 1, 0.36, 1);

  const enter = interpolate(t, [0, 0.4], [0, 1], { ...C, easing: ease });
  const exit = interpolate(t, [end - 0.3, end], [1, 0], C);
  const op = enter * exit;
  const ty = (1 - enter) * 20 * k;
  const darkOnAccent = ['#FFC21A', '#3EE83A', '#F4F1EA'].includes(String(accent).toUpperCase());

  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', opacity: op }}>
      <div
        style={{
          width: 316 * k,
          padding: `${22 * k}px ${22 * k}px`,
          borderRadius: 18 * k,
          background: 'rgba(14, 14, 17, 0.90)',
          border: `${2.5 * k}px solid ${accent}`,
          boxShadow: `0 ${16 * k}px ${40 * k}px rgba(0,0,0,0.55), inset 0 ${1 * k}px 0 rgba(255,255,255,0.08)`,
          transform: `translateY(${ty}px)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 12 * k,
          fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
        }}
      >
        {badge ? (
          <div
            style={{
              alignSelf: 'flex-start',
              background: accent,
              color: darkOnAccent ? '#0b0b0b' : '#ffffff',
              fontFamily: 'Impact, "Segoe UI", "Microsoft YaHei", sans-serif',
              fontWeight: 900,
              fontSize: 20 * k,
              letterSpacing: 1 * k,
              padding: `${4 * k}px ${12 * k}px`,
              borderRadius: 8 * k,
            }}
          >
            {badge}
          </div>
        ) : null}
        <div
          style={{
            color: '#ffffff',
            fontWeight: 900,
            fontSize: 32 * k,
            lineHeight: 1.25,
          }}
        >
          {title}
        </div>
        <div style={{ width: '100%', height: 2 * k, background: `${accent}55` }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 * k }}>
          {line1 ? (
            <div style={{ color: 'rgba(255,255,255,0.88)', fontSize: 21 * k, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 * k }}>
              <span style={{ color: accent, fontWeight: 900 }}>▸</span>
              <span>{line1}</span>
            </div>
          ) : null}
          {line2 ? (
            <div style={{ color: 'rgba(255,255,255,0.82)', fontSize: 21 * k, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 * k }}>
              <span style={{ color: accent, fontWeight: 900 }}>▸</span>
              <span>{line2}</span>
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
}
