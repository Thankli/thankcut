import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: 'v7实演·白纸盲改8-9轮跑偏',
  icon: '📄',
  seconds: 11.8,
  fields: [
    { key: 'paperAt', label: '切入白纸秒数', type: 'number', min: 1, max: 12, step: 0.1, default: 5.5 },
    { key: 'coordAt', label: '算坐标飞入秒', type: 'number', min: 1, max: 15, step: 0.1, default: 8.0 },
    { key: 'colorAt', label: '配颜色飞入秒', type: 'number', min: 1, max: 15, step: 0.1, default: 8.7 },
    { key: 'transAt', label: '写转场飞入秒', type: 'number', min: 1, max: 15, step: 0.1, default: 9.4 },
    { key: 'driftAt', label: '跑偏盖章秒', type: 'number', min: 1, max: 15, step: 0.1, default: 10.4 },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function V7BlankPaperChaos({
  paperAt = 5.5,
  coordAt = 8.0,
  colorAt = 8.7,
  transAt = 9.4,
  driftAt = 10.4,
  durationInFrames = 708,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const exitFrames = Math.max(8, Math.round(fps * 0.22));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], C);

  const isPaper = t >= Number(paperAt);
  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  const mono = "'JetBrains Mono', 'Consolas', monospace";

  // Phase 1: 1 -> 9 rounds chaotic rework counter
  const roundNum = Math.min(9, Math.max(1, Math.floor(interpolate(t, [0.3, 3.2], [1, 9.9], C))));
  const shake1 = t > 2.2 && t < 3.4 ? Math.sin(t * 48) * 8 * k : 0;

  // Phase 2: Blank white paper + 3 motion-blur flying tasks + physical drift off-axis
  const tp = Math.max(0, t - Number(paperAt));
  const paperEnter = spring({ frame: Math.max(0, frame - Math.round(Number(paperAt) * fps)), fps, config: { damping: 16, stiffness: 180, mass: 0.75 } });
  const drifted = t >= Number(driftAt);
  const driftProg = drifted ? interpolate(t, [Number(driftAt), Number(driftAt) + 0.45], [0, 1], { ...C, easing: EO }) : 0;
  const stampScale = drifted ? interpolate(t, [Number(driftAt), Number(driftAt) + 0.22], [2.4, 1], { ...C, easing: EO }) : 0;

  const flyBlocks = [
    { label: '从零算坐标', detail: 'x: ???  y: ???', at: Number(coordAt), fromX: -620, driftDeg: -8.5, driftY: -22, color: '#86D8FF' },
    { label: '重新配颜色', detail: '#FF00AA ↔ #00FF88', at: Number(colorAt), fromX: 620, driftDeg: 7.2, driftY: 18, color: '#FF9A62' },
    { label: '临场写转场', detail: 'ease: random()', at: Number(transAt), fromX: -620, driftDeg: -6.4, driftY: 26, color: '#FFE082' },
  ];

  const failedDrafts = [
    { r: '第 2 轮', note: '字体糊了', x: -340, y: -70, rot: -6 },
    { r: '第 4 轮', note: '字幕压字', x: 350, y: -60, rot: 7 },
    { r: '第 6 轮', note: '配色跑偏', x: -320, y: 120, rot: 5 },
    { r: '第 8 轮', note: '节奏像PPT', x: 330, y: 125, rot: -5 },
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily, opacity: exit }}>
      {!isPaper ? (
        /* PHASE 1: 8-9 ROUNDS REWORK COUNTER & CHAOTIC DRAFTS */
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 70 * k }}>
          {/* Floating tilted rejected drafts */}
          {failedDrafts.map((d, idx) => {
            const appear = t >= 0.6 + idx * 0.55;
            if (!appear) return null;
            const dP = spring({ frame: Math.max(0, frame - Math.round((0.6 + idx * 0.55) * fps)), fps, config: { damping: 14, stiffness: 190 } });
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  width: 310 * k,
                  padding: `${18 * k}px ${22 * k}px`,
                  borderRadius: 18 * k,
                  background: 'linear-gradient(155deg, rgba(16,40,78,0.88), rgba(8,22,46,0.92))',
                  border: '1.5px solid rgba(255,148,136,0.48)',
                  boxShadow: `0 ${18 * k}px ${44 * k}px rgba(4,12,32,0.46)`,
                  transform: `translate3d(${(d.x * k * dP).toFixed(2)}px, ${(d.y * k * dP).toFixed(2)}px, 0) rotate(${d.rot}deg)`,
                  opacity: dP,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ color: '#FFE2DC', fontSize: 16 * k, fontWeight: 700 }}>{d.r}</div>
                  <div style={{ color: '#FFFFFF', fontSize: 24 * k, fontWeight: 700, marginTop: 4 * k }}>{d.note}</div>
                </div>
                <div
                  style={{
                    width: 40 * k,
                    height: 40 * k,
                    borderRadius: 99,
                    background: 'rgba(220,52,40,0.86)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontSize: 22 * k,
                    fontWeight: 800,
                  }}
                >
                  ✕
                </div>
              </div>
            );
          })}

          {/* Center Giant Round Counter */}
          <div
            style={{
              padding: `${38 * k}px ${62 * k}px`,
              borderRadius: 28 * k,
              background: 'linear-gradient(155deg, rgba(14,40,80,0.92), rgba(7,22,48,0.96))',
              border: '2px solid rgba(255,154,98,0.58)',
              boxShadow: `0 ${28 * k}px ${70 * k}px rgba(4,12,32,0.55)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14 * k,
              transform: `translate3d(${shake1.toFixed(2)}px, 0, 0)`,
            }}
          >
            <div style={{ color: '#FFE2DC', fontSize: 22 * k, fontWeight: 700, letterSpacing: 2 * k }}>
              反重力盲改返工实况
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 * k }}>
              <span style={{ color: '#FFFFFF', fontSize: 44 * k, fontWeight: 700 }}>来回改了</span>
              <span
                style={{
                  color: '#FF9A62',
                  fontSize: 126 * k,
                  fontWeight: 800,
                  lineHeight: 1,
                  fontFamily: mono,
                  textShadow: `0 0 ${32 * k}px rgba(255,122,61,0.45)`,
                }}
              >
                {roundNum}
              </span>
              <span style={{ color: '#FFFFFF', fontSize: 44 * k, fontWeight: 700 }}>轮</span>
            </div>
            <div
              style={{
                padding: `${9 * k}px ${24 * k}px`,
                borderRadius: 99,
                background: 'rgba(218,54,40,0.34)',
                border: '1px solid rgba(255,160,145,0.62)',
                color: '#FFE2DC',
                fontSize: 23 * k,
                fontWeight: 700,
              }}
            >
              依然改不出想要的质感 · 原因只有一个 ↓
            </div>
          </div>
        </AbsoluteFill>
      ) : (
        /* PHASE 2: LITERAL BLANK PAPER + MOTION-BLUR FLYING TASKS + PHYSICAL DRIFT */
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 72 * k }}>
          {/* Blank White Sheet of Paper */}
          <div
            style={{
              position: 'relative',
              width: 1180 * k,
              height: 540 * k,
              borderRadius: 24 * k,
              background: 'linear-gradient(180deg, #FAFCFF 0%, #EDF3FA 100%)',
              border: '2px solid rgba(255,255,255,0.9)',
              boxShadow: `0 ${30 * k}px ${80 * k}px rgba(4,14,38,0.52)`,
              padding: `${32 * k}px ${42 * k}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              opacity: paperEnter,
              transform: `translate3d(0, ${((1 - paperEnter) * 70 * k).toFixed(2)}px, 0) rotate(${(driftProg * -2.2).toFixed(2)}deg)`,
            }}
          >
            {/* Paper Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px dashed #CBD7E6', paddingBottom: 16 * k }}>
              <div style={{ color: '#142642', fontSize: 32 * k, fontWeight: 800 }}>
                📄 一张空白画纸（无任何视觉规范）
              </div>
              <div
                style={{
                  padding: `${6 * k}px ${16 * k}px`,
                  borderRadius: 99,
                  background: '#E8EFF7',
                  color: '#4B6382',
                  fontSize: 18 * k,
                  fontWeight: 700,
                  fontFamily: mono,
                }}
              >
                canvas: 1920 × 1080 · EMPTY
              </div>
            </div>

            {/* 3 Kinetic Tasks Flying In With Motion Blur & Then Drifting Off-Axis */}
            <div style={{ display: 'flex', gap: 24 * k, flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              {flyBlocks.map((b, idx) => {
                const bt = t - b.at;
                if (bt < 0) {
                  return (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        height: 220 * k,
                        borderRadius: 18 * k,
                        border: '2px dashed #C3D2E4',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#8EA3BD',
                        fontSize: 22 * k,
                        fontWeight: 700,
                      }}
                    >
                      待 AI 从零盲猜…
                    </div>
                  );
                }
                const flyP = interpolate(bt, [0, 0.24], [0, 1], { ...C, easing: EO });
                const curX = (1 - flyP) * b.fromX * k;
                const blurPx = flyP < 0.92 ? (1 - flyP) * 14 * k : 0; // Real motion blur ONLY during flight!
                const rot = driftProg * b.driftDeg;
                const dy = driftProg * b.driftY * k;

                return (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      height: 220 * k,
                      padding: `${24 * k}px ${22 * k}px`,
                      borderRadius: 20 * k,
                      background: 'linear-gradient(155deg, rgba(14,40,80,0.94), rgba(7,22,48,0.96))',
                      border: `2px solid ${drifted ? '#FF6B5B' : b.color}`,
                      boxShadow: `0 ${16 * k}px ${38 * k}px rgba(8,22,48,0.34)`,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transform: `translate3d(${curX.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`,
                      filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
                    }}
                  >
                    <div style={{ color: b.color, fontSize: 18 * k, fontWeight: 700 }}>每次临场发散 #{idx + 1}</div>
                    <div style={{ color: '#FFFFFF', fontSize: 34 * k, fontWeight: 700 }}>{b.label}</div>
                    <div
                      style={{
                        padding: `${8 * k}px ${12 * k}px`,
                        borderRadius: 10 * k,
                        background: 'rgba(255,255,255,0.08)',
                        color: '#D5E9FF',
                        fontFamily: mono,
                        fontSize: 17 * k,
                        fontWeight: 700,
                      }}
                    >
                      {b.detail}
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ textAlign: 'center', color: '#536A87', fontSize: 21 * k, fontWeight: 700 }}>
              没有统一坐标、色板、节奏约束 → 每次生成全凭 AI 自由发挥
            </div>

            {/* Giant Red Stamp when Drifting */}
            {drifted ? (
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: `translate(-50%, -50%) scale(${stampScale.toFixed(3)}) rotate(-9deg)`,
                  padding: `${16 * k}px ${44 * k}px`,
                  borderRadius: 18 * k,
                  background: 'rgba(196,34,26,0.94)',
                  border: `${4 * k}px solid #FFE2DC`,
                  boxShadow: `0 ${20 * k}px ${50 * k}px rgba(180,24,18,0.52)`,
                  color: '#FFFFFF',
                  fontSize: 54 * k,
                  fontWeight: 800,
                  letterSpacing: 4 * k,
                  whiteSpace: 'nowrap',
                }}
              >
                ⚠ 当然容易跑偏！
              </div>
            ) : null}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}
