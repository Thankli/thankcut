import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '天空Pro·安全区与视觉规范蓝图',
  icon: '📐',
  seconds: 12,
  fields: [
    { key: 'heading', label: '蓝图标题', type: 'text', default: '核心 01 · 视觉设计系统 & 安全区红线' },
    { key: 'rule1', label: '规范1', type: 'text', default: '背景统一质感 · 竖纹天空日落玻璃' },
    { key: 'rule2', label: '规范2', type: 'text', default: '卡片统一留白 · 16:9 标准边距网格' },
    { key: 'rule3', label: '规范3', type: 'text', default: '底部安全字幕带 · y ≥ 84% 严禁压字' },
    { key: 'rule4', label: '规范4', type: 'text', default: '口播微推拉镜头 · 画面呼吸感' },
  ],
};

export default function SkySafezoneBlueprint({
  heading = '核心 01 · 视觉设计系统 & 安全区红线',
  rule1 = '背景统一质感 · 竖纹天空日落玻璃',
  rule2 = '卡片统一留白 · 16:9 标准边距网格',
  rule3 = '底部安全字幕带 · y ≥ 84% 严禁压字',
  rule4 = '口播微推拉镜头 · 画面呼吸感',
  durationInFrames = 720,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 170, mass: 0.75 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.25));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const op = Math.max(0, Math.min(1, enter * exit));

  // Timed step highlights matching voiceover pacing (~12s span)
  const sec = frame / fps;
  const activeStep = sec < 2.8 ? 1 : sec < 5.5 ? 2 : sec < 9.0 ? 3 : 4;
  const pulse = 0.5 + 0.5 * Math.sin(frame / (fps * 0.35));
  const breathePx = activeStep === 4 ? Math.sin(frame / (fps * 0.45)) * 7 * k : 0;

  const rules = [
    { n: '01', text: rule1, tag: '质感' },
    { n: '02', text: rule2, tag: '留白' },
    { n: '03', text: rule3, tag: '红线' },
    { n: '04', text: rule4, tag: '呼吸感' },
  ];

  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily }}>
      <div
        style={{
          position: 'absolute',
          top: 126 * k,
          left: 70 * k,
          right: 70 * k,
          bottom: 204 * k,
          display: 'flex',
          gap: 30 * k,
          opacity: op,
          transform: `translate3d(0, ${((1 - enter) * 24 * k).toFixed(2)}px, 0)`,
        }}
      >
        {/* Left: Live 16:9 Safe-Zone Blueprint Canvas */}
        <div
          style={{
            flex: '0 0 58%',
            padding: 26 * k,
            borderRadius: 24 * k,
            background: 'linear-gradient(155deg, rgba(14,40,80,0.84), rgba(7,22,48,0.90))',
            border: `${Math.max(1, 1.2 * k)}px solid rgba(190,226,255,0.30)`,
            boxShadow: `0 ${22 * k}px ${54 * k}px rgba(4,14,38,0.42), inset 0 1px 0 rgba(255,255,255,0.22)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 16 * k,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ color: '#FFFFFF', fontSize: 24 * k, fontWeight: 700 }}>{heading}</div>
            <div
              style={{
                padding: `${5 * k}px ${14 * k}px`,
                borderRadius: 10 * k,
                background: 'rgba(134,216,255,0.16)',
                border: '1px solid rgba(134,216,255,0.42)',
                color: '#86D8FF',
                fontSize: 16 * k,
                fontWeight: 700,
              }}
            >
              1920 × 1080 · 60fps
            </div>
          </div>

          {/* Miniature 16:9 Viewport Schematic */}
          <div
            style={{
              position: 'relative',
              flex: 1,
              borderRadius: 18 * k,
              overflow: 'hidden',
              background: 'linear-gradient(180deg, #0D2D66 0%, #1B6AA8 52%, #E27A43 100%)',
              border: `${Math.max(1.5, 2 * k)}px solid rgba(255,255,255,0.28)`,
            }}
          >
            {/* Subtle vertical glass flutes */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 6px, transparent 6px, transparent 14px)',
              }}
            />

            {/* Top Header Safe Zone */}
            <div
              style={{
                position: 'absolute',
                top: 16 * k,
                left: 24 * k,
                right: 24 * k,
                height: 30 * k,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ width: 160 * k, height: 22 * k, borderRadius: 7 * k, background: 'rgba(10,28,60,0.82)', border: '1px solid rgba(190,226,255,0.32)' }} />
              <div style={{ width: 250 * k, height: 22 * k, borderRadius: 7 * k, background: 'rgba(10,28,60,0.82)', border: '1px solid rgba(190,226,255,0.32)' }} />
            </div>

            {/* Content Margin Frame (highlights at step 2) */}
            <div
              style={{
                position: 'absolute',
                top: 64 * k,
                left: 38 * k,
                right: 38 * k,
                bottom: 92 * k,
                borderRadius: 16 * k,
                border: `${Math.max(1.5, 2 * k)}px dashed ${activeStep === 2 ? '#86D8FF' : 'rgba(255,255,255,0.35)'}`,
                background: 'rgba(10,28,60,0.62)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 22 * k,
                padding: 20 * k,
                transform: `translate3d(0, ${breathePx.toFixed(2)}px, 0)`,
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: '78%',
                  borderRadius: 14 * k,
                  background: 'rgba(16,44,86,0.86)',
                  border: '1px solid rgba(195,228,255,0.32)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8 * k,
                }}
              >
                <div style={{ color: '#86D8FF', fontSize: 20 * k, fontWeight: 700 }}>主图表 / 弹窗安全区</div>
                <div style={{ color: '#D5E9FF', fontSize: 16 * k, fontWeight: 700 }}>y: 12% – 80% · 自动留白对齐</div>
              </div>
              <div
                style={{
                  flex: 1,
                  height: '78%',
                  borderRadius: 14 * k,
                  background: 'rgba(16,44,86,0.86)',
                  border: '1px solid rgba(195,228,255,0.32)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8 * k,
                }}
              >
                <div style={{ color: '#FF9A62', fontSize: 20 * k, fontWeight: 700 }}>
                  {activeStep === 4 ? '↔ 镜头推拉呼吸感' : '✓ 卡片统一边距'}
                </div>
                <div style={{ color: '#FFE9D8', fontSize: 16 * k, fontWeight: 700 }}>
                  {activeStep === 4 ? '每跳一句口播微幅呼吸' : '绝不越线侵占字幕带'}
                </div>
              </div>
            </div>

            {/* Bottom Safe Subtitle Band (y >= 84%) */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 78 * k,
                background: activeStep === 3 ? `rgba(218,54,40,${(0.32 + pulse * 0.14).toFixed(2)})` : 'rgba(8,20,46,0.72)',
                borderTop: `${Math.max(2, 2.5 * k)}px dashed ${activeStep === 3 ? '#FFE2DC' : '#FF9A62'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 14 * k,
              }}
            >
              <span
                style={{
                  padding: `${4 * k}px ${12 * k}px`,
                  borderRadius: 8 * k,
                  background: 'linear-gradient(135deg, #DF5117, #C43B0B)',
                  color: '#FFFFFF',
                  fontSize: 16 * k,
                  fontWeight: 700,
                }}
              >
                红线 y ≥ 84%
              </span>
              <span style={{ color: '#FFFFFF', fontSize: 20 * k, fontWeight: 700 }}>
                安全字幕带 · 图表弹窗一律不准越线压字
              </span>
            </div>
          </div>
        </div>

        {/* Right: 4 Step Checklist Cards */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 * k }}>
          {rules.map((r, idx) => {
            const isActive = activeStep === idx + 1;
            const rEnter = spring({
              frame: Math.max(0, frame - Math.round(fps * (0.1 + idx * 0.12))),
              fps,
              config: { damping: 17, stiffness: 185, mass: 0.7 },
            });
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  padding: `${18 * k}px ${24 * k}px`,
                  borderRadius: 20 * k,
                  background: isActive
                    ? 'linear-gradient(155deg, rgba(24,64,120,0.92), rgba(12,34,72,0.94))'
                    : 'linear-gradient(155deg, rgba(14,40,80,0.76), rgba(7,22,48,0.84))',
                  border: `${Math.max(1.2, 1.6 * k)}px solid ${isActive ? 'rgba(255,154,98,0.78)' : 'rgba(190,226,255,0.22)'}`,
                  boxShadow: isActive
                    ? `0 ${14 * k}px ${34 * k}px rgba(223,81,23,0.22), inset 0 1px 0 rgba(255,255,255,0.26)`
                    : `0 ${10 * k}px ${26 * k}px rgba(4,14,38,0.32)`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18 * k,
                  opacity: rEnter,
                  transform: `translate3d(${((1 - rEnter) * 28 * k).toFixed(2)}px, 0, 0)`,
                }}
              >
                <div
                  style={{
                    width: 52 * k,
                    height: 52 * k,
                    borderRadius: 14 * k,
                    background: isActive ? 'linear-gradient(135deg, #DF5117, #C43B0B)' : 'rgba(134,216,255,0.14)',
                    border: isActive ? '1px solid rgba(255,220,196,0.45)' : '1px solid rgba(134,216,255,0.32)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    fontSize: 22 * k,
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  {r.n}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 * k }}>
                  <div style={{ color: isActive ? '#FF9A62' : '#86D8FF', fontSize: 16 * k, fontWeight: 700 }}>
                    规范 · {r.tag}
                  </div>
                  <div style={{ color: '#FFFFFF', fontSize: 23 * k, fontWeight: 700, lineHeight: 1.3 }}>
                    {r.text}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}
