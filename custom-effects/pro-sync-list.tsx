import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// Pro 级 · 逐字同步高亮列表（说到哪一项，橙色高亮就跳到哪一项，说过的打绿勾 ✓）
export const meta = {
  name: 'Pro 同步高亮列表',
  icon: '📋',
  seconds: 4,
  fields: [
    { key: 'title', label: '卡片标题', type: 'text', default: '任意大模型直连' },
    {
      key: 'items',
      label: '条目（每行一项，支持「名称|相对秒数」）',
      type: 'textarea',
      default: 'DeepSeek|0.2\nKimi|0.9\nClaude|1.6\nGemini|2.3\nGPT / Codex|3.0',
    },
    { key: 'posX', label: '水平位置 %（0~100）', type: 'number', min: 5, max: 90, default: 76 },
    { key: 'posY', label: '垂直位置 %（0~100）', type: 'number', min: 10, max: 80, default: 44 },
    { key: 'cardWidth', label: '卡片宽度（px）', type: 'number', min: 280, max: 680, default: 450 },
    { key: 'accentColor', label: '高亮主色', type: 'color', default: '#ff7a3d' },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function ProSyncList({
  durationInFrames = 120,
  title = '任意大模型直连',
  items = 'DeepSeek|0.2\nKimi|0.9\nClaude|1.6\nGemini|2.3\nGPT / Codex|3.0',
  posX = 76,
  posY = 44,
  cardWidth = 450,
  accentColor = '#ff7a3d',
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  const totalSec = durationInFrames / fps;
  const k = width / 1920;
  const zh = '"Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif';

  const rawLines = String(items || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const parsed = rawLines.map((line, i) => {
    const parts = line.split(/[|｜]/);
    const label = parts[0].trim();
    const explicit = parts[1] != null ? Number(parts[1].trim()) : NaN;
    const at = Number.isFinite(explicit) ? explicit : (i / Math.max(1, rawLines.length)) * Math.max(0.8, totalSec - 0.6) + 0.15;
    return { label, at };
  });

  const cur = parsed.reduce((acc, item, i) => (t >= item.at ? i : acc), -1);
  const inP = interpolate(t, [0, 0.4], [0, 1], { ...C, easing: EO });
  const fadeOut = interpolate(frame, [Math.max(0, durationInFrames - 8), durationInFrames], [1, 0], C);
  const w = Math.round((Number(cardWidth) || 450) * k);
  const fontSize = Math.round(28 * k);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: `${posX}%`,
          top: `${posY}%`,
          transform: `translate(-50%, -50%) translateY(${(1 - inP) * 28 * k}px)`,
          opacity: inP * fadeOut,
          width: w,
          padding: `${16 * k}px ${14 * k}px`,
          borderRadius: 22 * k,
          background: 'linear-gradient(155deg, rgba(20,44,88,0.88), rgba(8,22,48,0.94))',
          border: '1px solid rgba(190,225,255,0.24)',
          boxShadow: `0 ${26 * k}px ${64 * k}px rgba(4,12,32,0.55)`,
          backdropFilter: 'blur(12px)',
        }}
      >
        {title ? (
          <div style={{ fontFamily: zh, fontWeight: 700, fontSize: 22 * k, color: '#FFE9D8', padding: `0 ${12 * k}px ${10 * k}px` }}>
            {title}
          </div>
        ) : null}
        {parsed.map((item, i) => {
          const on = i === cur;
          const seen = t >= item.at;
          const bump = on ? 1 + 0.055 * Math.max(0, 1 - (t - item.at) / 0.25) : 1;
          return (
            <div
              key={`${item.label}-${i}`}
              style={{
                padding: `${8 * k}px ${14 * k}px`,
                borderRadius: 12 * k,
                fontFamily: zh,
                fontWeight: 800,
                fontSize,
                color: '#ffffff',
                opacity: seen ? 1 : 0.36,
                background: on ? `linear-gradient(135deg, #FF9A62, ${accentColor})` : 'transparent',
                transform: `scale(${bump})`,
                transformOrigin: 'left center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: on ? `0 ${8 * k}px ${22 * k}px rgba(255,122,61,0.35)` : undefined,
              }}
            >
              <span>{item.label}</span>
              {seen && !on ? <span style={{ color: '#7fe0a0', fontSize: fontSize * 0.85 }}>✓</span> : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}
