import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: 'v7实演·迟钝反例对比-0.1s抢拍引擎',
  icon: '⏱️',
  seconds: 21,
  fields: [
    { key: 'switchAt', label: '切换-0.1s正例秒数', type: 'number', min: 1, max: 18, step: 0.1, default: 6.0 },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function V7TimingCompare({
  switchAt = 6.0,
  durationInFrames = 1260,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.22));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], C);

  const sw = Number(switchAt) || 6.0;
  const isPro = t >= sw;
  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  const mono = "'JetBrains Mono', 'Consolas', monospace";

  // Phase 1: Laggy Anti-Example loop every 2.8s (mouth speaks at 0.3s, popup awkwardly pops late at 1.45s!)
  const lagLoop = t % 2.8;
  const mouthSpeaking = lagLoop >= 0.3 && lagLoop < 1.3;
  const lagPopped = lagLoop >= 1.45;

  // Phase 2: -0.10s Lead Engine + Eye vs Ear Dual-Channel Arrival Sync
  const pt = Math.max(0, t - sw);
  const proLoop = (pt % 3.2) / 3.2; // 0..1
  const visualAt = 0.38; // -0.10s ahead!
  const audioAt = 0.48;  // 0.00s spoken keyword
  const visualOn = proLoop >= visualAt;
  const audioOn = proLoop >= audioAt;

  const eyeTravel = interpolate(proLoop, [visualAt, 0.82], [0, 100], C);
  const earTravel = interpolate(proLoop, [audioAt, 0.82], [0, 100], C);
  const syncedBrain = proLoop >= 0.80;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily, opacity: enter * exit }}>
      {!isPro ? (
        /* PHASE 1: LIVE SLUGGISH ANTI-EXAMPLE (嘴说完画面才弹) */
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 70 * k }}>
          <div
            style={{
              width: 1460 * k,
              padding: `${38 * k}px ${48 * k}px`,
              borderRadius: 26 * k,
              background: 'linear-gradient(155deg, rgba(14,40,80,0.90), rgba(7,22,48,0.94))',
              border: '2px solid rgba(255,148,136,0.52)',
              boxShadow: `0 ${26 * k}px ${64 * k}px rgba(4,14,38,0.48)`,
              display: 'flex',
              flexDirection: 'column',
              gap: 30 * k,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ color: '#FFFFFF', fontSize: 38 * k, fontWeight: 700 }}>
                ❌ 为什么很多 AI 剪片看起来很「迟钝」？
              </div>
              <div
                style={{
                  padding: `${8 * k}px ${20 * k}px`,
                  borderRadius: 99,
                  background: 'rgba(218,54,40,0.34)',
                  border: '1.5px solid rgba(255,160,145,0.65)',
                  color: '#FFE2DC',
                  fontSize: 20 * k,
                  fontWeight: 800,
                }}
              >
                延迟 +0.45s · 音画脱节
              </div>
            </div>

            <div style={{ display: 'flex', gap: 30 * k, alignItems: 'stretch', height: 270 * k }}>
              {/* Mouth Audio Channel */}
              <div
                style={{
                  flex: 1,
                  padding: 28 * k,
                  borderRadius: 20 * k,
                  background: mouthSpeaking ? 'rgba(58,155,220,0.22)' : 'rgba(255,255,255,0.05)',
                  border: `2px solid ${mouthSpeaking ? '#86D8FF' : 'rgba(190,226,255,0.2)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 14 * k,
                }}
              >
                <div style={{ fontSize: 54 * k }}>🎙️</div>
                <div style={{ color: '#86D8FF', fontSize: 22 * k, fontWeight: 700 }}>
                  {mouthSpeaking ? '嘴里正在念关键词…' : '嘴已经说完了！'}
                </div>
                <div style={{ color: '#FFFFFF', fontSize: 34 * k, fontWeight: 800 }}>“核心亮点！”</div>
              </div>

              {/* Awkward Lag Arrow */}
              <div style={{ width: 170 * k, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 * k }}>
                <div style={{ color: '#FF9A85', fontSize: 24 * k, fontWeight: 800, fontFamily: mono }}>+0.45s 延迟</div>
                <div style={{ color: '#FF9A85', fontSize: 42 * k }}>➔</div>
                <div style={{ color: '#FFE2DC', fontSize: 17 * k, fontWeight: 700 }}>观众干等半拍</div>
              </div>

              {/* Late Popup Channel */}
              <div
                style={{
                  flex: 1,
                  padding: 28 * k,
                  borderRadius: 20 * k,
                  background: lagPopped ? 'rgba(218,54,40,0.26)' : 'rgba(255,255,255,0.04)',
                  border: `2px dashed ${lagPopped ? '#FF6B5B' : 'rgba(255,255,255,0.2)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 14 * k,
                }}
              >
                {lagPopped ? (
                  <>
                    <div style={{ fontSize: 48 * k }}>🐌</div>
                    <div style={{ color: '#FFE2DC', fontSize: 22 * k, fontWeight: 700 }}>画面慢半拍才弹出来</div>
                    <div style={{ color: '#FFFFFF', fontSize: 32 * k, fontWeight: 800 }}>体感迟钝 · 出戏！</div>
                  </>
                ) : (
                  <div style={{ color: '#7D9EC2', fontSize: 24 * k, fontWeight: 700 }}>画面还没反应…</div>
                )}
              </div>
            </div>
          </div>
        </AbsoluteFill>
      ) : (
        /* PHASE 2: LIVE -0.10s WHISPER LEAD ENGINE + EYE vs EAR SYNC */
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 68 * k }}>
          <div
            style={{
              width: 1580 * k,
              padding: `${32 * k}px ${40 * k}px`,
              borderRadius: 26 * k,
              background: 'linear-gradient(155deg, rgba(14,42,84,0.90), rgba(7,22,48,0.94))',
              border: '2px solid rgba(255,154,98,0.55)',
              boxShadow: `0 ${26 * k}px ${64 * k}px rgba(4,14,38,0.48)`,
              display: 'flex',
              flexDirection: 'column',
              gap: 24 * k,
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ color: '#86D8FF', fontSize: 19 * k, fontWeight: 700 }}>Whisper 逐字毫秒识别 · 抢拍引擎</div>
                <div style={{ color: '#FFFFFF', fontSize: 38 * k, fontWeight: 700, marginTop: 4 * k }}>
                  弹窗与高亮框一律比关键词提前 <span style={{ color: '#FF9A62' }}>0.10 秒</span> 出现
                </div>
              </div>
              <div
                style={{
                  padding: `${12 * k}px ${26 * k}px`,
                  borderRadius: 16 * k,
                  background: 'linear-gradient(135deg, #DF5117, #C43B0B)',
                  color: '#FFFFFF',
                  fontSize: 34 * k,
                  fontWeight: 800,
                  fontFamily: mono,
                }}
              >
                -0.10s
              </div>
            </div>

            {/* Word-Level Waveform Timeline */}
            <div
              style={{
                position: 'relative',
                height: 175 * k,
                borderRadius: 18 * k,
                background: 'rgba(6,18,40,0.78)',
                border: '1.5px solid rgba(190,226,255,0.24)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: `${36 * k}px ${24 * k}px ${20 * k}px`,
                overflow: 'hidden',
              }}
            >
              {/* Visual Lead Line */}
              <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${visualAt * 100}%`, width: 3 * k, background: '#FF9A62' }}>
                <div
                  style={{
                    position: 'absolute',
                    top: 8 * k,
                    left: -76 * k,
                    padding: `${4 * k}px ${12 * k}px`,
                    borderRadius: 8 * k,
                    background: visualOn ? 'linear-gradient(135deg, #DF5117, #C43B0B)' : 'rgba(223,81,23,0.4)',
                    color: '#fff',
                    fontSize: 16 * k,
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                  }}
                >
                  ⚡ 画面先弹 (-0.10s)
                </div>
              </div>
              {/* Audio Word Line */}
              <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${audioAt * 100}%`, width: 3 * k, background: '#86D8FF' }}>
                <div
                  style={{
                    position: 'absolute',
                    bottom: 8 * k,
                    left: 8 * k,
                    padding: `${4 * k}px ${12 * k}px`,
                    borderRadius: 8 * k,
                    background: audioOn ? 'rgba(58,155,220,0.92)' : 'rgba(58,155,220,0.35)',
                    color: '#fff',
                    fontSize: 16 * k,
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                  }}
                >
                  🎙 嘴念关键词 (0.00s)
                </div>
              </div>

              {Array.from({ length: 42 }).map((_, i) => {
                const pos = i / 41;
                const amp = 22 + 64 * Math.abs(Math.sin(i * 0.65 + t * 3.8)) * (pos > 0.34 && pos < 0.72 ? 1.3 : 0.7);
                return (
                  <div
                    key={i}
                    style={{
                      width: 11 * k,
                      height: `${Math.min(100, amp).toFixed(1)}%`,
                      maxHeight: 92 * k,
                      borderRadius: 99,
                      background:
                        pos >= visualAt && pos <= audioAt
                          ? '#FF9A62'
                          : pos <= proLoop
                            ? '#86D8FF'
                            : 'rgba(134,216,255,0.22)',
                    }}
                  />
                );
              })}

              {/* Playhead */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${(proLoop * 100).toFixed(2)}%`,
                  width: 3 * k,
                  background: '#FFFFFF',
                  boxShadow: `0 0 ${14 * k}px #FFFFFF`,
                }}
              />
            </div>

            {/* Eye vs Ear Sync Race Bars arriving at Brain simultaneously! */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 * k }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 * k }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 * k }}>
                  <div style={{ width: 220 * k, color: '#FF9A62', fontSize: 21 * k, fontWeight: 700 }}>👁 人眼视觉（略慢）</div>
                  <div style={{ flex: 1, height: 18 * k, borderRadius: 99, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                    <div style={{ width: `${eyeTravel.toFixed(1)}%`, height: '100%', background: 'linear-gradient(90deg, #DF5117, #FF9A62)' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 * k }}>
                  <div style={{ width: 220 * k, color: '#86D8FF', fontSize: 21 * k, fontWeight: 700 }}>👂 人耳听觉（更快）</div>
                  <div style={{ flex: 1, height: 18 * k, borderRadius: 99, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                    <div style={{ width: `${earTravel.toFixed(1)}%`, height: '100%', background: 'linear-gradient(90deg, #2B8BD6, #86D8FF)' }} />
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: `${18 * k}px ${28 * k}px`,
                  borderRadius: 18 * k,
                  background: syncedBrain ? 'rgba(34,170,104,0.34)' : 'rgba(255,255,255,0.06)',
                  border: `2px solid ${syncedBrain ? '#3DDC84' : 'rgba(190,226,255,0.22)'}`,
                  color: syncedBrain ? '#D8FFE9' : '#B5D4F4',
                  fontSize: 23 * k,
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                }}
              >
                {syncedBrain ? '🧠 ✓ 同时到达大脑 · 抢半拍最舒服！' : '🧠 等待音画同步抵达…'}
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}
