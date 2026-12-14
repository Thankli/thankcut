import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: 'v7实演·安全区激光拦截与镜头呼吸',
  icon: '📐',
  seconds: 12,
  fields: [
    { key: 'title', label: '标题', type: 'text', default: '核心 01 · 视觉设计系统 & 安全区红线实演' },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function V7SafezoneLive({
  title = '核心 01 · 视觉设计系统 & 安全区红线实演',
  durationInFrames = 720,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.22));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], C);

  // Synced to 59.6s -> 71.6s voiceover:
  // 0.0-2.6s: 背景统一质感
  // 2.6-4.8s: 卡片统一留白
  // 4.8-8.6s: 最底下划出安全字幕带，图表弹窗一律不准越线压字 (Popup tries to cross & BOUNCES back!)
  // 8.6-12.0s: 每跳一句口播，镜头跟着推拉，画面才有呼吸感 (Viewfinder brackets breathe!)
  const step = t < 2.6 ? 1 : t < 4.8 ? 2 : t < 8.6 ? 3 : 4;

  // Step 2: Laser margin ruler reveal
  const marginProg = interpolate(t, [2.6, 3.3], [0, 1], { ...C, easing: EO });

  // Step 3: Red laser line sweeps left-to-right, popup drops toward y=84% then BOUNCES UP!
  const laserProg = interpolate(t, [4.6, 5.4], [0, 1], { ...C, easing: EO });
  const dropAttempt =
    t >= 5.8 && t < 6.45
      ? interpolate(t, [5.8, 6.45], [0, 118 * k], { ...C, easing: Easing.quad })
      : t >= 6.45
        ? interpolate(t, [6.45, 7.0], [118 * k, 0], { ...C, easing: EO })
        : 0;
  const hitBarrier = t >= 6.38 && t < 7.2;
  const hitFlash = hitBarrier ? Math.max(0, 1 - Math.abs(t - 6.5) / 0.35) : 0;

  // Step 4: Camera breathing viewfinder animation
  const breath = step === 4 ? Math.sin((t - 8.6) * 3.8) : 0;
  const bracketExpand = breath * 14 * k;

  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  const mono = "'JetBrains Mono', 'Consolas', monospace";

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily, opacity: enter * exit }}>
      <div
        style={{
          position: 'absolute',
          top: 126 * k,
          left: 72 * k,
          right: 72 * k,
          bottom: 204 * k,
          display: 'flex',
          gap: 28 * k,
        }}
      >
        {/* Left: Live Animated 16:9 Canvas Stage */}
        <div
          style={{
            flex: '0 0 64%',
            padding: 24 * k,
            borderRadius: 24 * k,
            background: 'linear-gradient(155deg, rgba(14,40,80,0.86), rgba(7,22,48,0.92))',
            border: '1.5px solid rgba(190,226,255,0.32)',
            boxShadow: `0 ${24 * k}px ${58 * k}px rgba(4,14,38,0.45)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 14 * k,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ color: '#FFFFFF', fontSize: 24 * k, fontWeight: 700 }}>{title}</div>
            <div style={{ color: '#86D8FF', fontSize: 16 * k, fontFamily: mono, fontWeight: 700 }}>
              LIVE CANVAS SIM · 60FPS
            </div>
          </div>

          {/* Interactive Miniature 16:9 Viewport */}
          <div
            style={{
              position: 'relative',
              flex: 1,
              borderRadius: 18 * k,
              overflow: 'hidden',
              background: 'linear-gradient(180deg, #0D2D66 0%, #1C72B8 52%, #E8763C 100%)',
              border: '2px solid rgba(255,255,255,0.30)',
            }}
          >
            {/* Fluted Glass Sweep (Step 1 highlight) */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 5px, transparent 5px, transparent 13px)',
              }}
            />

            {/* Step 2: Cyan Margin Guides */}
            {marginProg > 0 ? (
              <div
                style={{
                  position: 'absolute',
                  top: 30 * k,
                  left: 44 * k,
                  right: 44 * k,
                  bottom: 102 * k,
                  border: `2px dashed rgba(134,216,255,${(0.85 * marginProg).toFixed(2)})`,
                  borderRadius: 14 * k,
                  pointerEvents: 'none',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: -14 * k,
                    left: 16 * k,
                    padding: `${2 * k}px ${10 * k}px`,
                    borderRadius: 6 * k,
                    background: '#0A224A',
                    color: '#86D8FF',
                    fontSize: 14 * k,
                    fontFamily: mono,
                    fontWeight: 700,
                  }}
                >
                  SAFE MARGIN · 64px 统一留白
                </div>
              </div>
            ) : null}

            {/* Simulated Floating Popup Card that tries to cross y=84% and BOUNCES BACK */}
            <div
              style={{
                position: 'absolute',
                top: 90 * k,
                left: 140 * k,
                right: 140 * k,
                height: 220 * k,
                borderRadius: 18 * k,
                background: 'linear-gradient(155deg, rgba(14,40,80,0.92), rgba(7,22,48,0.96))',
                border: `2px solid ${hitBarrier ? '#FF6B5B' : step === 4 ? '#FF9A62' : '#86D8FF'}`,
                boxShadow: `0 ${18 * k}px ${42 * k}px rgba(0,0,0,0.44)`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10 * k,
                transform: `translate3d(0, ${(dropAttempt + breath * -8 * k).toFixed(2)}px, 0)`,
              }}
            >
              <div style={{ color: hitBarrier ? '#FFE2DC' : '#86D8FF', fontSize: 20 * k, fontWeight: 700 }}>
                {hitBarrier ? '⚡ 触发安全线拦截 · 自动回弹！' : step === 4 ? '🎥 口播微推拉 · 镜头呼吸感' : '📊 模拟图表 / 弹窗卡片'}
              </div>
              <div style={{ color: '#FFFFFF', fontSize: 28 * k, fontWeight: 700 }}>
                {step === 1
                  ? '天空日落竖纹质感 · 全片统一'
                  : step === 2
                    ? '统一边距对齐 · 视觉清爽不拥挤'
                    : step === 3
                      ? '绝对禁止越过底部 y=84% 红线'
                      : '每跳一句口播 · 柔和推拉呼吸'}
              </div>
            </div>

            {/* Step 4: Glowing Cinema Viewfinder Breathing Brackets */}
            {step === 4 ? (
              <>
                {[
                  { top: 22 * k - bracketExpand, left: 26 * k - bracketExpand, bt: true, bl: true },
                  { top: 22 * k - bracketExpand, right: 26 * k - bracketExpand, bt: true, br: true },
                  { bottom: 96 * k - bracketExpand, left: 26 * k - bracketExpand, bb: true, bl: true },
                  { bottom: 96 * k - bracketExpand, right: 26 * k - bracketExpand, bb: true, br: true },
                ].map((b, i) => (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      top: b.top,
                      left: b.left,
                      right: b.right,
                      bottom: b.bottom,
                      width: 44 * k,
                      height: 44 * k,
                      borderTop: b.bt ? `4px solid #FF9A62` : undefined,
                      borderBottom: b.bb ? `4px solid #FF9A62` : undefined,
                      borderLeft: b.bl ? `4px solid #FF9A62` : undefined,
                      borderRight: b.br ? `4px solid #FF9A62` : undefined,
                    }}
                  />
                ))}
              </>
            ) : null}

            {/* Red Laser Safety Line at y = 84% */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                bottom: 84 * k,
                width: `${(laserProg * 100).toFixed(2)}%`,
                height: 4 * k,
                background: hitFlash > 0 ? '#FFFFFF' : '#FF5B4D',
                boxShadow: `0 0 ${(18 + hitFlash * 26) * k}px #FF5B4D`,
              }}
            />

            {/* Bottom Safe Subtitle Band */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: 84 * k,
                background: hitFlash > 0 ? 'rgba(218,54,40,0.48)' : 'rgba(8,20,46,0.78)',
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
                  fontWeight: 800,
                }}
              >
                安全字幕带 y ≥ 84%
              </span>
              <span style={{ color: '#FFFFFF', fontSize: 20 * k, fontWeight: 700 }}>
                {hitBarrier ? '✓ 弹窗越线已被弹回 · 零压字' : '字幕专属保护区 · 永不被遮挡'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: 4 Active Step Indicators */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 * k }}>
          {[
            { n: '01', k: '质感', v: '背景统一天空竖纹玻璃' },
            { n: '02', k: '留白', v: '卡片统一 64px 边距网格' },
            { n: '03', k: '红线', v: '安全字幕带 · 越线自动弹回' },
            { n: '04', k: '呼吸', v: '每句口播镜头微推拉呼吸感' },
          ].map((item, idx) => {
            const active = step === idx + 1;
            const done = step > idx + 1;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  padding: `${16 * k}px ${22 * k}px`,
                  borderRadius: 20 * k,
                  background: active
                    ? 'linear-gradient(155deg, rgba(24,66,126,0.94), rgba(11,34,74,0.95))'
                    : 'linear-gradient(155deg, rgba(14,40,80,0.80), rgba(7,22,48,0.86))',
                  border: `2px solid ${active ? '#FF9A62' : done ? 'rgba(61,220,132,0.45)' : 'rgba(190,226,255,0.22)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16 * k,
                }}
              >
                <div
                  style={{
                    width: 48 * k,
                    height: 48 * k,
                    borderRadius: 14 * k,
                    background: active ? 'linear-gradient(135deg, #DF5117, #C43B0B)' : done ? 'rgba(61,220,132,0.24)' : 'rgba(134,216,255,0.14)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    fontSize: 21 * k,
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  {done ? '✓' : item.n}
                </div>
                <div>
                  <div style={{ color: active ? '#FF9A62' : '#86D8FF', fontSize: 16 * k, fontWeight: 700 }}>{item.k}</div>
                  <div style={{ color: '#FFFFFF', fontSize: 22 * k, fontWeight: 700, marginTop: 3 * k }}>{item.v}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}
