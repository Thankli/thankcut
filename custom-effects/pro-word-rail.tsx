import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// Pro 级 · 逐字快切词条轨道（上方弹跳当前大标签 + 下方进度胶囊条，适合一口气报出的一串功能/步骤）
export const meta = {
  name: 'Pro 快切词条轨道',
  icon: '⚡',
  seconds: 4,
  fields: [
    {
      key: 'items',
      label: '词条列表（每行一项，支持「词条|相对秒数」）',
      type: 'textarea',
      default: '剪口播|0.0\n找素材|0.7\n加字幕|1.4\n加动效|2.1\n配音效|2.8\n一键导出|3.4',
    },
    { key: 'accentColor', label: '当前词高亮色', type: 'color', default: '#ff7a3d' },
    { key: 'labelY', label: '上方大标签位置 %', type: 'number', min: 5, max: 35, default: 10 },
    { key: 'railY', label: '下方进度条位置 %', type: 'number', min: 65, max: 88, default: 77 },
  ],
};

const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function ProWordRail({
  durationInFrames = 120,
  items = '剪口播|0.0\n找素材|0.7\n加字幕|1.4\n加动效|2.1\n配音效|2.8\n一键导出|3.4',
  accentColor = '#ff7a3d',
  labelY = 10,
  railY = 77,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  const totalSec = durationInFrames / fps;
  const k = width / 1920;
  const zh = '"Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif';

  const lines = String(items || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!lines.length) return null;

  const parsed = lines.map((line, i) => {
    const parts = line.split(/[|｜]/);
    const label = parts[0].trim();
    const explicit = parts[1] != null ? Number(parts[1].trim()) : NaN;
    const at = Number.isFinite(explicit) ? explicit : (i / lines.length) * Math.max(0.6, totalSec - 0.3);
    return { label, at };
  });

  const cur = parsed.reduce((acc, item, i) => (t >= item.at - 0.04 ? i : acc), 0);
  const active = parsed[cur];
  const dt = Math.max(0, t - active.at);
  const pop = dt < 0.22 ? 0.72 + (dt / 0.22) * 0.34 : Math.max(1, 1.06 - ((dt - 0.22) / 0.14) * 0.06);
  const fade =
    interpolate(t, [0, 0.2], [0, 1], C) *
    interpolate(frame, [Math.max(0, durationInFrames - 8), durationInFrames], [1, 0], C);

  return (
    <AbsoluteFill style={{ opacity: fade, pointerEvents: 'none' }}>
      {/* 上方当前词大胶囊 */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: `${labelY}%`, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            transform: `scale(${pop})`,
            padding: `${12 * k}px ${34 * k}px`,
            borderRadius: 999,
            background: `linear-gradient(135deg, #FF9A62, ${accentColor})`,
            color: '#fff',
            fontFamily: zh,
            fontWeight: 900,
            fontSize: 48 * k,
            letterSpacing: 2 * k,
            boxShadow: `0 ${14 * k}px ${40 * k}px rgba(255,122,61,0.45)`,
          }}
        >
          {active.label}
        </div>
      </div>

      {/* 下方进度胶囊轨道 */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: `${railY}%`, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 12 * k, padding: `0 ${40 * k}px` }}>
        {parsed.map((item, i) => (
          <div
            key={`${item.label}-${i}`}
            style={{
              padding: `${7 * k}px ${18 * k}px`,
              borderRadius: 999,
              fontFamily: zh,
              fontWeight: 800,
              fontSize: 22 * k,
              color: '#fff',
              background:
                i === cur
                  ? `linear-gradient(135deg, #FF9A62, ${accentColor})`
                  : i < cur
                    ? 'rgba(10,28,60,0.78)'
                    : 'rgba(10,28,60,0.42)',
              border: '1px solid rgba(190,225,255,0.24)',
              opacity: i <= cur ? 1 : 0.55,
              boxShadow: i === cur ? `0 ${6 * k}px ${20 * k}px rgba(255,122,61,0.38)` : undefined,
            }}
          >
            {i < cur ? '✓ ' : ''}
            {item.label}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}
