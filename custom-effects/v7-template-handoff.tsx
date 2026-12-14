import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: 'v7实演·Claude定规范移交Neon流光',
  icon: '🔐',
  seconds: 7.2,
  fields: [
    { key: 'handoffAt', label: '移交发射秒数', type: 'number', min: 1, max: 12, step: 0.1, default: 3.4 },
    { key: 'leftName', label: '左侧制定者', type: 'text', default: 'Claude（审美标杆）' },
    { key: 'rightName', label: '右侧执行者', type: 'text', default: 'Gemini 4 Neon' },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function V7TemplateHandoff({
  handoffAt = 3.4,
  leftName = 'Claude（审美标杆）',
  rightName = 'Gemini 4 Neon',
  durationInFrames = 432,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.22));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], C);

  const hAt = Number(handoffAt) || 3.4;
  const beamProg = interpolate(t, [hAt, hAt + 1.1], [0, 1], { ...C, easing: EO });
  const received = t >= hAt + 0.95;
  const claudeDim = interpolate(t, [hAt + 0.2, hAt + 1.0], [1, 0.58], C);

  const locks = ['视觉规范 & 安全区', '常用动效组件封装', '逐字抢拍 & 录屏流'];
  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily, opacity: enter * exit }}>
      <div
        style={{
          position: 'absolute',
          top: 136 * k,
          left: 72 * k,
          right: 72 * k,
          bottom: 204 * k,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 20 * k,
        }}
      >
        {/* Left: Claude Blueprint Locker */}
        <div
          style={{
            flex: '0 0 36%',
            height: '86%',
            padding: `${28 * k}px ${30 * k}px`,
            borderRadius: 24 * k,
            background: 'linear-gradient(155deg, rgba(16,42,84,0.88), rgba(8,22,48,0.92))',
            border: '2px solid rgba(255,154,98,0.55)',
            boxShadow: `0 ${22 * k}px ${54 * k}px rgba(4,14,38,0.44)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            opacity: claudeDim,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ color: '#FF9A62', fontSize: 18 * k, fontWeight: 800 }}>STEP 01 · 一次性定死</div>
            <div style={{ padding: `${5 * k}px ${12 * k}px`, borderRadius: 99, background: 'rgba(255,154,98,0.18)', color: '#FFE9D8', fontSize: 15 * k, fontWeight: 700 }}>
              {received ? '就算抬走也不怕' : '定规范中'}
            </div>
          </div>
          <div style={{ color: '#FFFFFF', fontSize: 34 * k, fontWeight: 700 }}>{leftName}</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 * k }}>
            {locks.map((txt, idx) => {
              const lockP = spring({ frame: Math.max(0, frame - Math.round((0.4 + idx * 0.45) * fps)), fps, config: { damping: 14, stiffness: 210 } });
              return (
                <div
                  key={idx}
                  style={{
                    padding: `${15 * k}px ${18 * k}px`,
                    borderRadius: 14 * k,
                    background: 'rgba(255,154,98,0.12)',
                    border: '1px solid rgba(255,154,98,0.42)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#FFFFFF',
                    fontSize: 22 * k,
                    fontWeight: 700,
                    opacity: lockP,
                    transform: `translate3d(${((1 - lockP) * -24 * k).toFixed(2)}px, 0, 0)`,
                  }}
                >
                  <span>🔒 {txt}</span>
                  <span style={{ color: '#3DDC84', fontSize: 17 * k }}>已锁定</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center: Flying Universal Template Capsule */}
        <div style={{ flex: '0 0 24%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 * k, position: 'relative' }}>
          <div
            style={{
              width: '100%',
              height: 10 * k,
              borderRadius: 99,
              background: 'rgba(134,216,255,0.22)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${(beamProg * 100).toFixed(2)}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #FF9A62, #3DDC84)',
              }}
            />
          </div>

          <div
            style={{
              padding: `${18 * k}px ${26 * k}px`,
              borderRadius: 20 * k,
              background: 'linear-gradient(135deg, #DF5117, #C43B0B)',
              border: '2px solid rgba(255,226,204,0.68)',
              boxShadow: `0 ${16 * k}px ${42 * k}px rgba(223,81,23,0.44)`,
              color: '#FFFFFF',
              fontSize: 24 * k,
              fontWeight: 800,
              textAlign: 'center',
              transform: `translate3d(${((beamProg - 0.5) * 90 * k).toFixed(2)}px, 0, 0)`,
            }}
          >
            📦 通用模板胶囊
            <div style={{ fontSize: 15 * k, fontWeight: 700, color: '#FFE9D8', marginTop: 4 * k }}>
              {received ? '已注入 Neon 引擎 →' : '打包 3 大核心规范'}
            </div>
          </div>
        </div>

        {/* Right: Neon Execution Engine */}
        <div
          style={{
            flex: '0 0 36%',
            height: '86%',
            padding: `${28 * k}px ${30 * k}px`,
            borderRadius: 24 * k,
            background: received
              ? 'linear-gradient(155deg, rgba(16,58,108,0.94), rgba(8,28,58,0.96))'
              : 'linear-gradient(155deg, rgba(14,40,80,0.82), rgba(7,22,48,0.88))',
            border: `2px solid ${received ? '#3DDC84' : 'rgba(134,216,255,0.34)'}`,
            boxShadow: received
              ? `0 0 ${40 * k}px rgba(61,220,132,0.28), 0 ${22 * k}px ${54 * k}px rgba(4,14,38,0.44)`
              : `0 ${22 * k}px ${54 * k}px rgba(4,14,38,0.44)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ color: '#86D8FF', fontSize: 18 * k, fontWeight: 800 }}>STEP 02 · 按槽直出</div>
            <div
              style={{
                padding: `${5 * k}px ${14 * k}px`,
                borderRadius: 99,
                background: received ? 'rgba(61,220,132,0.26)' : 'rgba(255,255,255,0.08)',
                color: received ? '#C8FFE0' : '#9CC2E8',
                fontSize: 15 * k,
                fontWeight: 700,
              }}
            >
              {received ? '✓ 激活出片' : '待填入模板'}
            </div>
          </div>

          <div style={{ color: '#FFFFFF', fontSize: 34 * k, fontWeight: 700 }}>{rightName}</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 * k }}>
            {['自动套用天空竖纹质感', '直接拼接封装动效卡片', '跑出一模一样的丝滑成片'].map((txt, idx) => {
              const slotP = received
                ? spring({ frame: Math.max(0, frame - Math.round((hAt + 0.95 + idx * 0.22) * fps)), fps, config: { damping: 14, stiffness: 210 } })
                : 0.35;
              return (
                <div
                  key={idx}
                  style={{
                    padding: `${15 * k}px ${18 * k}px`,
                    borderRadius: 14 * k,
                    background: received ? 'rgba(61,220,132,0.16)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${received ? 'rgba(61,220,132,0.52)' : 'rgba(190,226,255,0.18)'}`,
                    color: received ? '#FFFFFF' : '#95B5D8',
                    fontSize: 22 * k,
                    fontWeight: 700,
                    opacity: slotP,
                  }}
                >
                  {received ? '✓ ' : '○ '}
                  {txt}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
