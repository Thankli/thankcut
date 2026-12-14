import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// 黑白棋盘模板 · 章节大编号标签（CheckerDemo TipTag 风格，娓娓道来缓动版）
export const meta = {
  name: '棋盘章节卡',
  icon: '🏷️',
  seconds: 2.6,
  fields: [
    { key: 'num', label: '章节编号', type: 'text', default: '01' },
    { key: 'kicker', label: '英文小标', type: 'text', default: 'STEP 01' },
    { key: 'title', label: '中文标题', type: 'text', default: '解决每天最耗时的找素材' },
    { key: 'sub', label: '补充说明（可选）', type: 'text', default: '' },
    { key: 'accent', label: '主题色', type: 'color', default: '#FF6A00' },
  ],
};

export default function CheckerTip({
  num = '01',
  kicker = 'STEP 01',
  title = '解决每天最耗时的找素材',
  sub = '',
  accent = '#FF6A00',
  durationInFrames,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;
  const end = durationInFrames / fps;
  const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

  const enter = interpolate(t, [0, 0.45], [0, 1], { ...C, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  const titleReveal = interpolate(t, [0.15, 0.6], [0, 1], { ...C, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  const exit = interpolate(t, [end - 0.35, end], [1, 0], { ...C, easing: Easing.in(Easing.quad) });
  const op = enter * exit;
  const sc = interpolate(enter, [0, 1], [1.14, 1], C);
  const darkTextOnTag = ['#FFC21A', '#3EE83A', '#F4F1EA'].includes(String(accent).toUpperCase());

  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: op }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 34 * k,
          transform: `scale(${sc}) translateY(${(1 - enter) * 18 * k}px)`,
          padding: `${26 * k}px ${48 * k}px`,
          borderRadius: 24 * k,
          background: 'rgba(10, 10, 12, 0.78)',
          border: `${3 * k}px solid ${accent}66`,
          boxShadow: `0 ${24 * k}px ${70 * k}px rgba(0,0,0,0.65)`,
        }}
      >
        <div
          style={{
            fontFamily: 'Impact, "Arial Narrow", "Segoe UI", sans-serif',
            fontSize: 210 * k,
            lineHeight: 0.85,
            color: accent,
            textShadow: `0 ${10 * k}px 0 rgba(0,0,0,0.45)`,
          }}
        >
          {num}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 * k }}>
          {kicker ? (
            <div
              style={{
                display: 'inline-block',
                alignSelf: 'flex-start',
                fontFamily: 'Impact, "Segoe UI", sans-serif',
                fontSize: 34 * k,
                letterSpacing: 2 * k,
                color: darkTextOnTag ? '#0b0b0b' : '#ffffff',
                background: accent,
                padding: `${4 * k}px ${16 * k}px`,
                borderRadius: 8 * k,
              }}
            >
              {kicker}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
              fontWeight: 900,
              fontSize: 64 * k,
              color: '#ffffff',
              whiteSpace: 'nowrap',
              clipPath: `inset(0 ${(1 - titleReveal) * 100}% 0 0)`,
              textShadow: `0 ${4 * k}px ${18 * k}px rgba(0,0,0,0.55)`,
            }}
          >
            {title}
          </div>
          {sub ? (
            <div
              style={{
                fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
                fontWeight: 600,
                fontSize: 28 * k,
                color: 'rgba(255,255,255,0.78)',
                opacity: titleReveal,
              }}
            >
              {sub}
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
}
