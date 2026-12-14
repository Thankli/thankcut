import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '逐帧编辑演示',
  icon: '🎞️',
  seconds: 6,
  fields: [
    { key: 'tag', label: '顶部标签', type: 'text', default: '逐帧编辑' },
    { key: 'selected', label: '选中的帧号', type: 'number', min: 1, max: 16, default: 12 },
    { key: 'total', label: '总帧数', type: 'number', min: 6, max: 16, default: 16 },
    { key: 'pill', label: '关键词', type: 'text', default: '只改【这一帧】' },
    { key: 'frameLabel', label: '预览卡标签', type: 'text', default: '第 12 帧' },
    { key: 'accent', label: '强调色', type: 'color', default: '#a78bfa' },
    { key: 'ink', label: '文字/线条色', type: 'color', default: '#111214' },
    { key: 'catColor', label: '角色颜色', type: 'color', default: '#f0a35e' },
    { key: 'circleColor', label: '手绘圈颜色', type: 'color', default: '#e8382f' },
    { key: 'bg', label: '背景色', type: 'color', default: '#ffffff' },
  ],
};

const Cat = ({ size, eye, color, ink }: { size: number; eye: number; color: string; ink: string }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <polygon points="20,33 28,5 47,25" fill={color} />
    <polygon points="80,33 72,5 53,25" fill={color} />
    <circle cx="50" cy="55" r="33" fill={color} />
    <ellipse cx="38" cy="49" rx="6.5" ry={Math.max(1, 6.5 * eye)} fill={ink} />
    <ellipse cx="62" cy="49" rx="6.5" ry={Math.max(1, 6.5 * eye)} fill={ink} />
    <polygon points="50,59 55.5,64 44.5,64" fill="#e07a5f" />
    <path d="M50 64 q-6 8 -12 3" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <path d="M50 64 q6 8 12 3" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />
  </svg>
);

const Rich = ({ text, accent, color, size }: any) => {
  const parts = String(text || '').split(/【|】/);
  return (
    <span style={{ color, fontSize: size, fontWeight: 800, letterSpacing: 0.5 }}>
      {parts.map((p: string, i: number) => (
        <span key={i} style={i % 2 === 1 ? { color: accent } : undefined}>{p}</span>
      ))}
    </span>
  );
};

export default function FrameEdit({
  tag, selected, total, pill, frameLabel, accent, ink, catColor, circleColor, bg,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const k = width / 1920;

  const totalN = Math.max(2, Math.round(total));
  const selIndex = Math.min(totalN - 1, Math.max(0, Math.round(selected) - 1));

  const stripW = 1400 * k;
  const gap = 12 * k;
  const cell = (stripW - gap * (totalN - 1)) / totalN;
  const stripLeft = (width - stripW) / 2;
  const stripTop = height * 0.575;
  const selCenterX = stripLeft + selIndex * (cell + gap) + cell / 2;

  const fadeOut = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  // 播放头扫到选中帧
  const sweep = interpolate(frame, [1.2 * fps, 2.3 * fps], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.ease),
  });
  const headX = stripLeft + sweep * (selCenterX - stripLeft);

  const previewIn = spring({ frame: frame - 0.15 * fps, fps, config: { damping: 14 } });
  const cellPop = (i: number) => spring({ frame: frame - 0.5 * fps - i * 1.1, fps, config: { damping: 15 } });
  const settleAt = 2.3 * fps;
  const settle = spring({ frame: frame - settleAt, fps, config: { damping: 12, stiffness: 140 } });
  const pillIn = spring({ frame: frame - 2.9 * fps, fps, config: { damping: 14 } });

  const blink = interpolate(frame, [4.4 * fps, 4.6 * fps, 5.0 * fps, 5.2 * fps], [1, 0, 0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  const circleStart = 2.9 * fps;
  const circleP = interpolate(frame, [circleStart, circleStart + 0.65 * fps], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.ease),
  });

  const accentColor = accent || '#a78bfa';
  const inkColor = ink || '#111214';
  const catW = 280 * k;

  return (
    <AbsoluteFill style={{ backgroundColor: bg || '#ffffff', fontFamily: 'sans-serif' }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>

        {/* 右上标签 */}
        <div style={{
          position: 'absolute', right: 60 * k, top: height * 0.075,
          fontSize: 30 * k, fontWeight: 600, color: '#8a8f98', letterSpacing: 2 * k,
        }}>{tag}</div>

        {/* 预览卡 */}
        <div style={{
          position: 'absolute', left: '50%', top: height * 0.12,
          transform: `translate(-50%, 0) scale(${0.86 + 0.14 * previewIn})`,
          transformOrigin: '50% 0%',
          opacity: previewIn,
          width: 420 * k, padding: `${24 * k}px`, borderRadius: 26 * k, backgroundColor: '#ffffff',
          boxShadow: `0 ${18 * k}px ${48 * k}px rgba(17,18,20,0.14)`,
          border: `${1.5 * k}px solid #e7e8eb`,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}>
          <Cat size={catW} eye={blink} color={catColor || '#f0a35e'} ink={inkColor} />
          <div style={{
            marginTop: 10 * k, fontSize: 26 * k, fontWeight: 800, color: '#ffffff',
            background: accentColor, padding: `${6 * k}px ${22 * k}px`, borderRadius: 999,
          }}>{frameLabel}</div>
        </div>

        {/* 帧条 */}
        {new Array(totalN).fill(0).map((_, i) => {
          const own = cellPop(i);
          const isSel = i === selIndex;
          const size = cell * (isSel ? 1 + 0.07 * settle : 1);
          const left = stripLeft + i * (cell + gap) + cell / 2;
          return (
            <div key={i} style={{
              position: 'absolute', left, top: stripTop + cell / 2,
              width: size, height: size,
              transform: `translate(-50%, -50%) scale(${0.4 + 0.6 * own})`,
              opacity: own,
              borderRadius: 12 * k,
              backgroundColor: '#ffffff',
              border: `${(isSel ? 3.5 : 1.5) * k}px solid ${isSel ? accentColor : '#e7e8eb'}`,
              boxShadow: isSel ? `0 ${10 * k}px ${26 * k}px rgba(167,139,250,0.35)` : 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Cat size={cell * 0.72} eye={isSel ? blink : 1} color={catColor || '#f0a35e'} ink={inkColor} />
            </div>
          );
        })}

        {/* 播放头 */}
        <div style={{
          position: 'absolute', left: headX, top: stripTop - 22 * k,
          width: 4 * k, height: cell + 44 * k, backgroundColor: accentColor,
          transform: 'translateX(-50%)', borderRadius: 2 * k, opacity: 0.9,
        }} />
        <div style={{
          position: 'absolute', left: headX, top: stripTop - 40 * k,
          width: 15 * k, height: 15 * k, backgroundColor: accentColor,
          transform: 'translateX(-50%) rotate(45deg)', opacity: 0.9,
        }} />

        {/* 手绘圈 */}
        <svg style={{
          position: 'absolute', left: selCenterX - cell * 1.05, top: stripTop - cell * 0.55,
          width: cell * 2.1, height: cell * 2.1, overflow: 'visible',
        }}>
          <ellipse
            cx={cell * 1.05} cy={cell * 1.05}
            rx={cell * 0.82} ry={cell * 0.76}
            fill="none" stroke={circleColor || '#e8382f'} strokeWidth={5 * k}
            strokeDasharray={2 * Math.PI * cell * 0.79}
            strokeDashoffset={(1 - circleP) * 2 * Math.PI * cell * 0.79}
            strokeLinecap="round"
            transform={`rotate(-8 ${cell * 1.05} ${cell * 1.05})`}
          />
        </svg>

        {/* 黑胶囊关键词 */}
        <div style={{
          position: 'absolute', left: '50%', top: height * 0.785,
          transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * pillIn})`,
          opacity: pillIn,
          backgroundColor: '#111214', padding: `${11 * k}px ${32 * k}px`, borderRadius: 999,
          whiteSpace: 'nowrap',
        }}>
          <Rich text={pill} accent={accentColor} color="#ffffff" size={50 * k} />
        </div>

      </AbsoluteFill>
    </AbsoluteFill>
  );
}
