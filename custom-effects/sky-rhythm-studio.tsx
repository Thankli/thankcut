import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '天空Pro·拼图组件箱与节奏红线',
  icon: '🧩',
  seconds: 15,
  fields: [
    { key: 'heading', label: '主标题', type: 'text', default: '核心 02 · 常用特效组件封装 & 节奏红线' },
    { key: 'cards', label: '4个拼图卡（标题:说明|分隔）', type: 'textarea', default: '吐槽同质化:直接出双栏对比卡|口播报亮点:大字快切强冲击|元素快速飞入:叠加运动模糊|画面元素太密:硬切 + 自动配音效' },
    { key: 'rhythmRule', label: '节奏红线文案', type: 'text', default: '自动检测脚本卡红线：不到 2 秒必须有新画面，绝不让观众发呆' },
    { key: 't1', label: '卡1点亮秒', type: 'number', min: 0, max: 30, default: 2.0 },
    { key: 't2', label: '卡2点亮秒', type: 'number', min: 0, max: 30, default: 5.0 },
    { key: 't3', label: '卡3点亮秒', type: 'number', min: 0, max: 30, default: 7.5 },
    { key: 't4', label: '卡4点亮秒', type: 'number', min: 0, max: 30, default: 10.0 },
  ],
};

export default function SkyRhythmStudio({
  heading = '核心 02 · 常用特效组件封装 & 节奏红线',
  cards = '吐槽同质化:直接出双栏对比卡|口播报亮点:大字快切强冲击|元素快速飞入:叠加运动模糊|画面元素太密:硬切 + 自动配音效',
  rhythmRule = '自动检测脚本卡红线：不到 2 秒必须有新画面，绝不让观众发呆',
  t1 = 2.0,
  t2 = 5.0,
  t3 = 7.5,
  t4 = 10.0,
  durationInFrames = 900,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const sec = frame / fps;

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 175, mass: 0.75 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.25));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const op = Math.max(0, Math.min(1, enter * exit));

  const triggers = [Number(t1) || 0, Number(t2) || 3, Number(t3) || 6, Number(t4) || 9];
  const icons = ['⚖️', '⚡', '💨', '🔊'];
  const list = String(cards || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4)
    .map((item, idx) => {
      const [top, desc] = item.split(':');
      return { top: (top || '').trim(), desc: (desc || '').trim(), icon: icons[idx % 4], at: triggers[idx] ?? idx * 2 };
    });

  // Smooth 60fps looping scan playhead across the rhythm ruler
  const loopSec = 4.2;
  const playheadPct = ((sec % loopSec) / loopSec) * 100;
  const segments = ['0.0s 对比卡', '1.6s 大字快切', '3.3s 飞入模糊', '4.9s 硬切+SFX', '6.5s 新画面'];

  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily }}>
      <div
        style={{
          position: 'absolute',
          top: 126 * k,
          left: 72 * k,
          right: 72 * k,
          bottom: 204 * k,
          display: 'flex',
          flexDirection: 'column',
          gap: 24 * k,
          opacity: op,
          transform: `translate3d(0, ${((1 - enter) * 24 * k).toFixed(2)}px, 0)`,
        }}
      >
        {/* Top Header Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: `${16 * k}px ${28 * k}px`,
            borderRadius: 18 * k,
            background: 'linear-gradient(155deg, rgba(14,40,80,0.84), rgba(7,22,48,0.90))',
            border: `${Math.max(1, 1.2 * k)}px solid rgba(190,226,255,0.28)`,
          }}
        >
          <div style={{ color: '#FFFFFF', fontSize: 28 * k, fontWeight: 700 }}>{heading}</div>
          <div
            style={{
              padding: `${7 * k}px ${18 * k}px`,
              borderRadius: 999,
              background: 'linear-gradient(135deg, #DF5117, #C43B0B)',
              color: '#FFFFFF',
              fontSize: 18 * k,
              fontWeight: 700,
            }}
          >
            像拼图一样选卡片 · 质感一模一样
          </div>
        </div>

        {/* Middle: 4 Puzzle-Piece Cards */}
        <div style={{ display: 'flex', gap: 22 * k, flex: 1 }}>
          {list.map((c, idx) => {
            const isLit = sec >= c.at;
            const isCurrent = isLit && (idx === list.length - 1 || sec < (list[idx + 1]?.at ?? 999));
            const cEnter = spring({
              frame: Math.max(0, frame - Math.round(fps * (0.12 + idx * 0.12))),
              fps,
              config: { damping: 16, stiffness: 190, mass: 0.7 },
            });
            const popY = isCurrent ? Math.sin(frame / (fps * 0.4)) * 3.5 * k : 0;

            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  padding: `${26 * k}px ${24 * k}px`,
                  borderRadius: 22 * k,
                  background: isCurrent
                    ? 'linear-gradient(155deg, rgba(24,66,126,0.94), rgba(11,34,74,0.95))'
                    : 'linear-gradient(155deg, rgba(14,40,80,0.82), rgba(7,22,48,0.88))',
                  border: `${Math.max(1.2, 1.8 * k)}px solid ${isCurrent ? '#FF9A62' : isLit ? 'rgba(134,216,255,0.44)' : 'rgba(190,226,255,0.22)'}`,
                  boxShadow: isCurrent
                    ? `0 ${18 * k}px ${42 * k}px rgba(223,81,23,0.28), inset 0 1px 0 rgba(255,255,255,0.28)`
                    : `0 ${14 * k}px ${34 * k}px rgba(4,14,38,0.36)`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  opacity: cEnter,
                  transform: `translate3d(0, ${(((1 - cEnter) * 28 * k) + popY).toFixed(2)}px, 0)`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div
                    style={{
                      width: 56 * k,
                      height: 56 * k,
                      borderRadius: 16 * k,
                      background: isCurrent ? 'linear-gradient(135deg, #DF5117, #C43B0B)' : 'rgba(134,216,255,0.14)',
                      border: '1px solid rgba(255,255,255,0.24)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 28 * k,
                    }}
                  >
                    {c.icon}
                  </div>
                  <div
                    style={{
                      padding: `${5 * k}px ${12 * k}px`,
                      borderRadius: 999,
                      background: isLit ? 'rgba(61,220,132,0.22)' : 'rgba(255,255,255,0.08)',
                      border: `1px solid ${isLit ? 'rgba(61,220,132,0.52)' : 'rgba(255,255,255,0.18)'}`,
                      color: isLit ? '#B8FFD6' : '#A9CBEB',
                      fontSize: 15 * k,
                      fontWeight: 700,
                    }}
                  >
                    {isLit ? '✓ 已匹配' : `拼图 0${idx + 1}`}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 * k, marginTop: 14 * k }}>
                  <div style={{ color: '#86D8FF', fontSize: 19 * k, fontWeight: 700 }}>{c.top}</div>
                  <div style={{ color: '#FFFFFF', fontSize: 28 * k, fontWeight: 700, lineHeight: 1.3 }}>{c.desc}</div>
                </div>

                <div
                  style={{
                    height: 6 * k,
                    borderRadius: 999,
                    background: isCurrent ? 'linear-gradient(90deg, #DF5117, #FF9A62)' : 'rgba(134,216,255,0.22)',
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Bottom: < 2.0s Rhythm Audit Scanner Bar */}
        <div
          style={{
            padding: `${22 * k}px ${28 * k}px`,
            borderRadius: 22 * k,
            background: 'linear-gradient(155deg, rgba(12,34,70,0.88), rgba(7,20,44,0.92))',
            border: `${Math.max(1, 1.3 * k)}px solid rgba(134,216,255,0.34)`,
            boxShadow: `0 ${18 * k}px ${44 * k}px rgba(4,14,38,0.40)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 16 * k,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 * k }}>
              <span
                style={{
                  padding: `${5 * k}px ${14 * k}px`,
                  borderRadius: 10 * k,
                  background: 'rgba(61,220,132,0.22)',
                  border: '1px solid rgba(61,220,132,0.55)',
                  color: '#C8FFE0',
                  fontSize: 17 * k,
                  fontWeight: 800,
                }}
              >
                AUTO AUDIT · PASS
              </span>
              <span style={{ color: '#FFFFFF', fontSize: 23 * k, fontWeight: 700 }}>{rhythmRule}</span>
            </div>
            <span style={{ color: '#FF9A62', fontSize: 20 * k, fontWeight: 800 }}>MAX GAP ≤ 1.8s</span>
          </div>

          <div
            style={{
              position: 'relative',
              height: 58 * k,
              borderRadius: 14 * k,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(190,226,255,0.20)',
              display: 'flex',
              alignItems: 'center',
              padding: `0 ${10 * k}px`,
              gap: 10 * k,
              overflow: 'hidden',
            }}
          >
            {segments.map((seg, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 38 * k,
                  borderRadius: 10 * k,
                  background: i % 2 === 0 ? 'rgba(58,155,220,0.26)' : 'rgba(223,81,23,0.26)',
                  border: `1px solid ${i % 2 === 0 ? 'rgba(134,216,255,0.45)' : 'rgba(255,154,98,0.48)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  fontSize: 17 * k,
                  fontWeight: 700,
                }}
              >
                {seg}
              </div>
            ))}

            {/* Glowing 60fps Scan Playhead */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${playheadPct.toFixed(2)}%`,
                width: 4 * k,
                background: '#FF9A62',
                boxShadow: `0 0 ${14 * k}px rgba(255,154,98,0.85)`,
              }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
