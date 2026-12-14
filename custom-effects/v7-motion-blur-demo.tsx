import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: 'v7实演·运动模糊飞入硬切与1.8s雷达',
  icon: '⚡',
  seconds: 14.6,
  fields: [
    { key: 'hardCutAt', label: '硬切爆发秒数', type: 'number', min: 1, max: 12, step: 0.1, default: 2.6 },
    { key: 'radarAt', label: '切入1.8s雷达秒数', type: 'number', min: 2, max: 14, step: 0.1, default: 6.5 },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function V7MotionBlurDemo({
  hardCutAt = 2.6,
  radarAt = 6.5,
  durationInFrames = 876,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const exitFrames = Math.max(8, Math.round(fps * 0.2));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], C);

  const hc = Number(hardCutAt) || 2.6;
  const rd = Number(radarAt) || 6.5;
  const phase = t < hc ? 1 : t < rd ? 2 : 3;

  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  const mono = "'JetBrains Mono', 'Consolas', monospace";

  // Phase 2: Crowd burst -> Hard Cut white flash at hc + 1.55s
  const cutFlashAt = hc + 1.55;
  const isAfterHardCut = t >= cutFlashAt;
  const flashAlpha = t >= cutFlashAt && t < cutFlashAt + 0.22 ? 1 - (t - cutFlashAt) / 0.22 : 0;

  // Phase 3: < 1.8s Rhythm Audit Countdown Ring
  const rt = Math.max(0, t - rd);
  const gapFixed = rt >= 3.2;
  const countVal = gapFixed ? (1.8 - ((rt - 3.2) % 1.8)).toFixed(1) : (2.4 - Math.min(0.6, rt * 0.2)).toFixed(1);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily, opacity: exit }}>
      {phase === 1 ? (
        /* PHASE 1: LIVE MOTION-BLUR HIGH-SPEED CARD FLY-INS (84.2s - 86.8s) */
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 70 * k }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 * k, width: 1380 * k }}>
            {[
              { txt: '⚡ 极速飞入 · 动态模糊拖影', sub: 'MOTION BLUR · 仅在高速位移瞬间开启，落地瞬间 0px 锐利清晰', from: -960, at: 0.05 },
              { txt: '💨 丝滑惯性回弹 · 60fps 零卡顿', sub: 'SPRING CURVE · 速度越快模糊越强，节奏干脆利落', from: 960, at: 0.55 },
              { txt: '🎯 Neon 直接调用现成飞入参数', sub: 'REUSABLE PRESET · 无需手算关键帧，质感自动对齐', from: -960, at: 1.05 },
            ].map((item, idx) => {
              const dt = t - item.at;
              if (dt < 0) return null;
              const p = interpolate(dt, [0, 0.28], [0, 1], { ...C, easing: EO });
              const x = (1 - p) * item.from * k;
              const blur = p < 0.9 ? (1 - p) * 20 * k : 0; // REAL motion blur during flight!
              return (
                <div
                  key={idx}
                  style={{
                    padding: `${26 * k}px ${38 * k}px`,
                    borderRadius: 22 * k,
                    background: 'linear-gradient(155deg, rgba(14,42,84,0.92), rgba(7,22,48,0.96))',
                    border: `2px solid ${idx === 0 ? '#FF9A62' : '#86D8FF'}`,
                    boxShadow: `0 ${18 * k}px ${44 * k}px rgba(4,14,38,0.48)`,
                    transform: `translate3d(${x.toFixed(2)}px, 0, 0)`,
                    filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
                  }}
                >
                  <div style={{ color: '#FFFFFF', fontSize: 38 * k, fontWeight: 700 }}>{item.txt}</div>
                  <div style={{ color: '#C8E4FF', fontSize: 21 * k, fontWeight: 700, marginTop: 6 * k }}>{item.sub}</div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      ) : phase === 2 ? (
        /* PHASE 2: CROWD OVERLOAD -> CRISP HARD CUT + AUTO SFX WAVEFORM (86.8s - 90.7s) */
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 70 * k }}>
          {!isAfterHardCut ? (
            <div style={{ position: 'relative', width: 1400 * k, height: 520 * k }}>
              {[
                { x: 60, y: 30, txt: '图表 A' },
                { x: 460, y: 15, txt: '弹窗 B' },
                { x: 880, y: 40, txt: '标注 C' },
                { x: 220, y: 190, txt: '大字幕 D' },
                { x: 620, y: 170, txt: '对比卡 E' },
                { x: 960, y: 210, txt: '角标 F' },
                { x: 380, y: 320, txt: '数据条 G' },
                { x: 760, y: 310, txt: '画面元素太密！' },
              ].map((c, idx) => {
                const dt = t - (hc + idx * 0.14);
                if (dt < 0) return null;
                const s = spring({ frame: Math.max(0, frame - Math.round((hc + idx * 0.14) * fps)), fps, config: { damping: 12, stiffness: 260 } });
                return (
                  <div
                    key={idx}
                    style={{
                      position: 'absolute',
                      left: c.x * k,
                      top: c.y * k,
                      padding: `${22 * k}px ${38 * k}px`,
                      borderRadius: 18 * k,
                      background: idx === 7 ? 'rgba(208,38,30,0.94)' : 'rgba(14,40,80,0.92)',
                      border: `2px solid ${idx === 7 ? '#FFE2DC' : '#FF9A62'}`,
                      color: '#FFFFFF',
                      fontSize: 30 * k,
                      fontWeight: 800,
                      transform: `scale(${s.toFixed(3)}) rotate(${(idx % 2 === 0 ? -4 : 4)}deg)`,
                    }}
                  >
                    {c.txt}
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              style={{
                padding: `${46 * k}px ${74 * k}px`,
                borderRadius: 28 * k,
                background: 'linear-gradient(155deg, rgba(14,42,84,0.92), rgba(7,22,48,0.96))',
                border: '2.5px solid #FF9A62',
                boxShadow: `0 ${28 * k}px ${70 * k}px rgba(223,81,23,0.34)`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 22 * k,
              }}
            >
              <div style={{ color: '#FF9A62', fontSize: 24 * k, fontWeight: 800, letterSpacing: 3 * k }}>
                INSTANT HARD CUT + AUTO SFX
              </div>
              <div style={{ color: '#FFFFFF', fontSize: 72 * k, fontWeight: 800 }}>直接硬切 · 自动配音效</div>
              {/* Animated Audio EQ Bars */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 * k, height: 74 * k }}>
                {Array.from({ length: 24 }).map((_, i) => {
                  const h = 16 + 56 * Math.abs(Math.sin(t * 14 + i * 0.65));
                  return (
                    <div
                      key={i}
                      style={{
                        width: 12 * k,
                        height: h * k,
                        borderRadius: 99,
                        background: i % 2 === 0 ? '#FF9A62' : '#86D8FF',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
          {flashAlpha > 0 ? (
            <AbsoluteFill style={{ background: `rgba(255,255,255,${(flashAlpha * 0.85).toFixed(2)})` }} />
          ) : null}
        </AbsoluteFill>
      ) : (
        /* PHASE 3: AUTO RHYTHM SCRIPT RADAR (< 2.0s MAX GAP) (90.7s - 98.8s) */
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 70 * k }}>
          <div
            style={{
              width: 1520 * k,
              padding: `${34 * k}px ${42 * k}px`,
              borderRadius: 26 * k,
              background: 'linear-gradient(155deg, rgba(14,42,84,0.90), rgba(7,22,48,0.94))',
              border: `2px solid ${gapFixed ? '#3DDC84' : '#FF9A62'}`,
              boxShadow: `0 ${26 * k}px ${64 * k}px rgba(4,14,38,0.48)`,
              display: 'flex',
              alignItems: 'center',
              gap: 44 * k,
            }}
          >
            {/* Left: Glowing Countdown Ring */}
            <div
              style={{
                width: 280 * k,
                height: 280 * k,
                borderRadius: 999,
                border: `${12 * k}px solid ${gapFixed ? 'rgba(61,220,132,0.24)' : 'rgba(255,154,98,0.24)'}`,
                background: 'rgba(6,18,40,0.75)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: `0 0 ${38 * k}px ${gapFixed ? 'rgba(61,220,132,0.32)' : 'rgba(255,122,61,0.34)'}`,
              }}
            >
              <div style={{ color: gapFixed ? '#3DDC84' : '#FF9A62', fontSize: 18 * k, fontWeight: 800 }}>
                {gapFixed ? 'MAX GAP PASS' : 'SCANNING GAP'}
              </div>
              <div style={{ color: '#FFFFFF', fontSize: 82 * k, fontWeight: 800, fontFamily: mono, lineHeight: 1.05 }}>
                {countVal}s
              </div>
              <div style={{ color: '#BFDDFB', fontSize: 17 * k, fontWeight: 700 }}>红线：＜ 2.0 秒</div>
            </div>

            {/* Right: Timeline Audit Visualizer */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20 * k }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ color: '#FFFFFF', fontSize: 38 * k, fontWeight: 700 }}>
                  自动节奏检测脚本 · 绝不让观众发呆
                </div>
                <div
                  style={{
                    padding: `${7 * k}px ${18 * k}px`,
                    borderRadius: 99,
                    background: gapFixed ? 'rgba(61,220,132,0.24)' : 'rgba(218,54,40,0.34)',
                    border: `1.5px solid ${gapFixed ? '#3DDC84' : '#FF9A85'}`,
                    color: gapFixed ? '#C8FFE0' : '#FFE2DC',
                    fontSize: 18 * k,
                    fontWeight: 800,
                  }}
                >
                  {gapFixed ? '✓ 全部 ≤ 1.8s 达标' : '⚠ 发现 2.4s 空白段'}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12 * k, height: 82 * k }}>
                {[
                  { txt: '0.0s 对比卡', ok: true },
                  { txt: '1.6s 大字快切', ok: true },
                  { txt: gapFixed ? '3.3s 自动补画面 ✓' : '3.3s 空白 2.4s ✕', ok: gapFixed },
                  { txt: '5.0s 硬切+SFX', ok: true },
                ].map((seg, idx) => (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      borderRadius: 14 * k,
                      background: seg.ok ? 'rgba(61,220,132,0.20)' : 'rgba(218,54,40,0.32)',
                      border: `2px solid ${seg.ok ? '#3DDC84' : '#FF6B5B'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                      fontSize: 20 * k,
                      fontWeight: 700,
                    }}
                  >
                    {seg.txt}
                  </div>
                ))}
              </div>

              <div style={{ color: '#D6EBFF', fontSize: 23 * k, fontWeight: 700 }}>
                不到 2 秒必须有新画面进来 → Neon 直接按拼图位选卡，质感一模一样
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}
