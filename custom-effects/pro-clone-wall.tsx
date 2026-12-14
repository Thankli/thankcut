import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// Pro 级 · 3D 同质化卡片墙（一张卡环形裂变成无尽 3D 墙 + 同步扫光 + 变灰铺底）
export const meta = {
  name: 'Pro 3D 同质化卡片墙',
  icon: '🧱',
  seconds: 4.5,
  fields: [
    { key: 'tag', label: '角标文字', type: 'text', default: 'AI 一键成片' },
    { key: 'title', label: '卡片标题', type: 'text', default: '震惊！3 个技巧' },
    { key: 'sub', label: '卡片字幕', type: 'text', default: '你一定要知道的……' },
    { key: 'accentColor', label: '强调橙色', type: 'color', default: '#ff7a3d' },
    { key: 'sameSec', label: '同步闪光秒数', type: 'number', min: 0.4, max: 10, step: 0.1, default: 1.5 },
    { key: 'graySec', label: '变灰压暗秒数（接大字）', type: 'number', min: 0.8, max: 12, step: 0.1, default: 2.5 },
  ],
};

const EIO = Easing.bezier(0.45, 0, 0.55, 1);
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function ProCloneWall({
  durationInFrames = 135,
  tag = 'AI 一键成片',
  title = '震惊！3 个技巧',
  sub = '你一定要知道的……',
  accentColor = '#ff7a3d',
  sameSec = 1.5,
  graySec = 2.5,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const k = width / 1920;
  const zh = '"Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif';

  const same = Math.max(0.5, Number(sameSec) || 1.5);
  const grayAt = Math.max(same + 0.3, Number(graySec) || 2.5);

  const cols = 9;
  const rows = 7;
  const cw = 300 * k;
  const ch = 170 * k;
  const sx = 330 * k;
  const sy = 200 * k;

  const ringAt = (ring: number) => (ring === 0 ? 0 : ring === 1 ? 0.45 : ring === 2 ? 0.72 : 0.9 + (ring - 3) * 0.08);
  const z = interpolate(t, [0, 0.4, same, grayAt + 0.9], [720 * k, 0, -560 * k, -880 * k], { ...C, easing: EIO });
  const rx = interpolate(t, [0.28, same], [0, 15], { ...C, easing: EIO });
  const ry = interpolate(t, [0.28, same], [0, -13], { ...C, easing: EIO });
  const gray = interpolate(t, [grayAt, grayAt + 0.5], [0, 1], C);
  const fadeOut = interpolate(frame, [Math.max(0, durationInFrames - 10), durationInFrames], [1, 0], C);
  const prog = ((t * 0.35) % 1) * 100;

  const cards: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dx = c - (cols - 1) / 2;
      const dy = r - (rows - 1) / 2;
      const ring = Math.max(Math.abs(dx), Math.abs(dy));
      const a = ringAt(ring);
      if (t < a) continue;
      const p = interpolate(t, [a, a + 0.42], [0, 1], { ...C, easing: EO });
      const sweep = same + (dx + cols / 2) * 0.04;
      const flash = t > sweep ? Math.max(0, 1 - (t - sweep) / 0.28) : 0;

      cards.push(
        <div
          key={`${r}-${c}`}
          style={{
            position: 'absolute',
            left: width / 2 + dx * sx * p - cw / 2,
            top: height / 2 + dy * sy * p - ch / 2,
            width: cw,
            height: ch,
            borderRadius: 14 * k,
            overflow: 'hidden',
            opacity: Math.min(1, p * 1.6),
            zIndex: 100 - Math.round(ring),
            background: 'linear-gradient(160deg,#2b3446,#121722)',
            boxShadow: `0 ${14 * k}px ${34 * k}px rgba(0,0,0,0.45)`,
            border: '1px solid rgba(255,255,255,0.14)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 70% 30%, rgba(90,150,255,0.55), transparent 55%), radial-gradient(circle at 25% 85%, rgba(255,140,60,0.45), transparent 50%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 10 * k,
              top: 9 * k,
              padding: `${2 * k}px ${8 * k}px`,
              borderRadius: 6 * k,
              background: accentColor,
              color: '#fff',
              fontFamily: zh,
              fontWeight: 800,
              fontSize: 12 * k,
            }}
          >
            {tag}
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 52 * k,
              textAlign: 'center',
              fontFamily: zh,
              fontWeight: 900,
              fontSize: 28 * k,
              color: '#ffd84a',
              WebkitTextStroke: `${1.4 * k}px #111`,
              textShadow: `0 ${3 * k}px 0 #111`,
            }}
          >
            {title}
          </div>
          <div
            style={{
              position: 'absolute',
              left: 36 * k,
              right: 36 * k,
              bottom: 20 * k,
              padding: `${3 * k}px 0`,
              borderRadius: 5 * k,
              background: 'rgba(0,0,0,0.55)',
              textAlign: 'center',
              fontFamily: zh,
              fontWeight: 700,
              fontSize: 12 * k,
              color: '#fff',
            }}
          >
            {sub}
          </div>
          <div style={{ position: 'absolute', left: 0, bottom: 0, height: 4 * k, width: `${prog}%`, background: accentColor }} />
          {flash > 0 ? <div style={{ position: 'absolute', inset: 0, background: `rgba(255,255,255,${flash * 0.72})` }} /> : null}
        </div>,
      );
    }
  }

  return (
    <AbsoluteFill
      style={{
        perspective: 1400 * k,
        opacity: fadeOut,
        filter: gray > 0 ? `grayscale(${gray * 0.85}) brightness(${1 - gray * 0.45})` : undefined,
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill style={{ transformStyle: 'preserve-3d', transform: `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg)` }}>
        {cards}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
