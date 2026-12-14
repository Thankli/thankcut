import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: 'v7实演·双柱领奖台对比(Claude×Neon)',
  icon: '🏆',
  seconds: 13.3,
  fields: [
    { key: 'neonAt', label: '点亮右侧Neon日更秒数', type: 'number', min: 1, max: 12, step: 0.1, default: 7.8 },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function V7PodiumFinale({
  neonAt = 7.8,
  durationInFrames = 798,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.22));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], C);

  const nAt = Number(neonAt) || 7.8;
  const focusNeon = t >= nAt;
  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  const mono = "'JetBrains Mono', 'Consolas', monospace";

  const metrics = [
    { label: '0 → 1 发明全新脑洞', claude: 99, neon: 74 },
    { label: '按模板稳定出片质感', claude: 96, neon: 95 },
    { label: '可视化多轨可编辑', claude: 45, neon: 98 },
    { label: '低成本日常持续更新', claude: 40, neon: 99 },
  ];

  const scoreP = interpolate(t, [0.3, 1.4], [0, 1], { ...C, easing: EO });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily, opacity: enter * exit }}>
      <div
        style={{
          position: 'absolute',
          top: 128 * k,
          left: 72 * k,
          right: 72 * k,
          bottom: 204 * k,
          display: 'flex',
          gap: 28 * k,
        }}
      >
        {/* Left: Balanced Dual-Score Summary + 4 Animated Comparison Bars */}
        <div
          style={{
            flex: '0 0 54%',
            padding: `${26 * k}px ${32 * k}px`,
            borderRadius: 24 * k,
            background: 'linear-gradient(155deg, rgba(14,42,84,0.90), rgba(7,22,48,0.95))',
            border: '2px solid rgba(190,226,255,0.32)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 18 * k,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ color: '#FFFFFF', fontSize: 30 * k, fontWeight: 700 }}>说句实在话 · 能力象限实测</div>
            <div style={{ display: 'flex', gap: 16 * k, fontSize: 17 * k, fontWeight: 700 }}>
              <span style={{ color: '#FF9A62' }}>■ Claude</span>
              <span style={{ color: '#3DDC84' }}>■ Neon + 模板工作台</span>
            </div>
          </div>

          {/* Dual Score Tiles filling upper-middle cleanly */}
          <div style={{ display: 'flex', gap: 16 * k }}>
            <div style={{ flex: 1, padding: `${16 * k}px ${22 * k}px`, borderRadius: 16 * k, background: 'rgba(223,81,23,0.16)', border: '1.5px solid rgba(255,154,98,0.45)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ color: '#FF9A62', fontSize: 16 * k, fontWeight: 800 }}>CLAUDE 原创脑洞</div>
                <div style={{ color: '#FFE9D8', fontSize: 19 * k, fontWeight: 700, marginTop: 3 * k }}>0→1 定规范天花板</div>
              </div>
              <div style={{ color: '#FFFFFF', fontSize: 48 * k, fontWeight: 800, fontFamily: mono }}>{Math.round(99 * scoreP)}</div>
            </div>
            <div style={{ flex: 1, padding: `${16 * k}px ${22 * k}px`, borderRadius: 16 * k, background: 'rgba(61,220,132,0.16)', border: '1.5px solid rgba(61,220,132,0.48)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ color: '#3DDC84', fontSize: 16 * k, fontWeight: 800 }}>NEON 日更性价比</div>
                <div style={{ color: '#D8FFE9', fontSize: 19 * k, fontWeight: 700, marginTop: 3 * k }}>常规额度稳定出片</div>
              </div>
              <div style={{ color: '#FFFFFF', fontSize: 48 * k, fontWeight: 800, fontFamily: mono }}>{Math.round(99 * scoreP)}</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 * k, flex: 1, justifyContent: 'space-between' }}>
            {metrics.map((m, idx) => {
              const barP = interpolate(t, [0.4 + idx * 0.25, 1.3 + idx * 0.25], [0, 1], { ...C, easing: EO });
              const cW = m.claude * barP;
              const nW = m.neon * barP;
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 8 * k }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#EBF6FF', fontSize: 21 * k, fontWeight: 700 }}>
                    <span>{m.label}</span>
                    <span style={{ fontFamily: mono, fontSize: 19 * k }}>
                      <span style={{ color: '#FF9A62' }}>{Math.round(cW)}</span>
                      <span style={{ color: '#6E8FB5', margin: `0 ${8 * k}px` }}>vs</span>
                      <span style={{ color: '#3DDC84' }}>{Math.round(nW)}</span>
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 * k }}>
                    <div style={{ height: 13 * k, borderRadius: 99, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                      <div style={{ width: `${cW.toFixed(1)}%`, height: '100%', background: 'linear-gradient(90deg, #DF5117, #FF9A62)' }} />
                    </div>
                    <div style={{ height: 13 * k, borderRadius: 99, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                      <div style={{ width: `${nW.toFixed(1)}%`, height: '100%', background: 'linear-gradient(90deg, #1E9E63, #3DDC84)' }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Dual Positioning Verdict Cards */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20 * k }}>
          <div
            style={{
              flex: 1,
              padding: `${26 * k}px ${30 * k}px`,
              borderRadius: 24 * k,
              background: !focusNeon
                ? 'linear-gradient(155deg, rgba(26,64,122,0.94), rgba(12,32,68,0.96))'
                : 'linear-gradient(155deg, rgba(14,40,80,0.80), rgba(7,22,48,0.86))',
              border: `2px solid ${!focusNeon ? '#FF9A62' : 'rgba(190,226,255,0.22)'}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 10 * k,
            }}
          >
            <div style={{ color: '#FF9A62', fontSize: 19 * k, fontWeight: 800 }}>🧠 CLAUDE · 创意天花板</div>
            <div style={{ color: '#FFFFFF', fontSize: 34 * k, fontWeight: 700 }}>从零发明新脑洞，依然独一档</div>
            <div style={{ color: '#D5E9FF', fontSize: 21 * k, fontWeight: 700 }}>适合用来一次性定初始审美规范、攻克 0→1 奇观创意</div>
          </div>

          <div
            style={{
              flex: 1,
              padding: `${26 * k}px ${30 * k}px`,
              borderRadius: 24 * k,
              background: focusNeon
                ? 'linear-gradient(155deg, rgba(18,68,116,0.95), rgba(9,34,64,0.96))'
                : 'linear-gradient(155deg, rgba(14,40,80,0.80), rgba(7,22,48,0.86))',
              border: `2px solid ${focusNeon ? '#3DDC84' : 'rgba(190,226,255,0.22)'}`,
              boxShadow: focusNeon ? `0 0 ${38 * k}px rgba(61,220,132,0.26)` : undefined,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 10 * k,
            }}
          >
            <div style={{ color: '#3DDC84', fontSize: 19 * k, fontWeight: 800 }}>🚀 GEMINI 4 NEON + 本地工作台</div>
            <div style={{ color: '#FFFFFF', fontSize: 34 * k, fontWeight: 700 }}>稳定 · 有质感 · 低成本持续出片</div>
            <div style={{ color: '#D8FFE9', fontSize: 21 * k, fontWeight: 700 }}>日常更新主力组合：60fps 稳交付 + 拖轨可微调 + 常规额度</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
