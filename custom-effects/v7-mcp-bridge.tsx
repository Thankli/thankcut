import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: 'v7实演·模板MCP接口热插拔组装',
  icon: '🔌',
  seconds: 6,
  fields: [
    { key: 'leftTitle', label: '左侧模块名', type: 'text', default: '通用视觉模板.md' },
    { key: 'centerPlug', label: '中间接口名', type: 'text', default: '标准 MCP 接口' },
    { key: 'rightTitle', label: '右侧工作台名', type: 'text', default: '本地多轨工作台' },
    { key: 'workbenchImg', label: '工作台截图', type: 'image' },
    { key: 'bottomTag', label: '底部强调条', type: 'text', default: '全程可视化 · 可微调 · 只消耗反重力常规额度' },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function V7McpBridge({
  leftTitle = '通用视觉模板.md',
  centerPlug = '标准 MCP 接口',
  rightTitle = '本地多轨工作台',
  workbenchImg = null,
  bottomTag = '全程可视化 · 可微调 · 只消耗反重力常规额度',
  durationInFrames = 360,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const enterL = spring({ frame, fps, config: { damping: 16, stiffness: 185, mass: 0.72 } });
  const enterR = spring({ frame: Math.max(0, frame - Math.round(fps * 0.25)), fps, config: { damping: 16, stiffness: 185, mass: 0.72 } });
  const plugIn = interpolate(t, [0.55, 1.15], [0, 1], { ...C, easing: EO });
  const connected = t >= 1.1;
  const spark = connected ? Math.max(0, 1 - (t - 1.1) / 0.45) : 0;
  const pulsePct = connected ? ((t - 1.1) * 0.85) % 1 : 0;

  const exitFrames = Math.max(8, Math.round(fps * 0.22));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], C);
  const floatY = Math.sin(t * 2.1) * 3.5 * k;

  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  const mono = "'JetBrains Mono', 'Consolas', monospace";

  const templateLines = [
    { k: '01 视觉系统', v: '天空竖纹 + 安全字幕带 y<82%' },
    { k: '02 组件封装', v: '对比卡 / 大字快切 / 运动模糊' },
    { k: '03 节奏红线', v: 'auto_audit: max_gap ≤ 1.8s' },
    { k: '04 逐字抢拍', v: 'whisper_lead = -0.10s + 脱敏录屏' },
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily, opacity: exit }}>
      <div
        style={{
          position: 'absolute',
          top: 138 * k,
          left: 72 * k,
          right: 72 * k,
          bottom: 204 * k,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 24 * k,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flex: 1, gap: 18 * k }}>
          {/* Left: Balanced Template Blueprint Card */}
          <div
            style={{
              flex: '0 0 38%',
              height: '92%',
              padding: `${24 * k}px ${26 * k}px`,
              borderRadius: 24 * k,
              background: 'linear-gradient(155deg, rgba(14,42,84,0.88), rgba(7,22,48,0.92))',
              border: `${Math.max(1.4, 2 * k)}px solid ${connected ? 'rgba(134,216,255,0.65)' : 'rgba(190,226,255,0.32)'}`,
              boxShadow: `0 ${22 * k}px ${54 * k}px rgba(4,14,38,0.44), inset 0 1px 0 rgba(255,255,255,0.24)`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 16 * k,
              opacity: enterL,
              transform: `translate3d(${((1 - enterL) * -80 * k).toFixed(2)}px, ${floatY.toFixed(2)}px, 0)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 * k }}>
                <div
                  style={{
                    width: 48 * k,
                    height: 48 * k,
                    borderRadius: 13 * k,
                    background: 'linear-gradient(135deg, #DF5117, #C43B0B)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontSize: 22 * k,
                    fontWeight: 800,
                  }}
                >
                  MD
                </div>
                <div>
                  <div style={{ color: '#FFFFFF', fontSize: 26 * k, fontWeight: 700 }}>{leftTitle}</div>
                  <div style={{ color: '#86D8FF', fontSize: 15 * k, fontWeight: 700 }}>CLAUDE 审美规范 · 四大模块已锁死</div>
                </div>
              </div>
              <div
                style={{
                  padding: `${5 * k}px ${12 * k}px`,
                  borderRadius: 99,
                  background: 'rgba(61,220,132,0.22)',
                  border: '1px solid rgba(61,220,132,0.55)',
                  color: '#C8FFE0',
                  fontSize: 14 * k,
                  fontWeight: 700,
                }}
              >
                READY
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 * k, flex: 1, justifyContent: 'space-between' }}>
              {templateLines.map((ln, idx) => {
                const rowP = spring({ frame: Math.max(0, frame - Math.round(fps * (0.2 + idx * 0.14))), fps, config: { damping: 18, stiffness: 200 } });
                return (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      padding: `${12 * k}px ${16 * k}px`,
                      borderRadius: 14 * k,
                      background: 'rgba(5,16,36,0.72)',
                      border: '1px solid rgba(134,216,255,0.24)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      gap: 4 * k,
                      opacity: rowP,
                      transform: `translate3d(${((1 - rowP) * -18 * k).toFixed(2)}px, 0, 0)`,
                    }}
                  >
                    <div style={{ color: '#FF9A62', fontSize: 15 * k, fontWeight: 800 }}>{ln.k}</div>
                    <div style={{ color: '#E8F6FF', fontFamily: mono, fontSize: 17 * k, fontWeight: 700 }}>{ln.v}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center: MCP Plug + Glowing Beam */}
          <div style={{ flex: '0 0 20%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 * k }}>
            <div style={{ width: '100%', height: 8 * k, borderRadius: 99, background: 'rgba(134,216,255,0.24)', position: 'relative', overflow: 'hidden' }}>
              {connected ? (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: `${(pulsePct * 120 - 20).toFixed(2)}%`,
                    width: '38%',
                    background: 'linear-gradient(90deg, transparent, #FF9A62, #FFFFFF, #86D8FF, transparent)',
                  }}
                />
              ) : null}
            </div>

            <div
              style={{
                padding: `${14 * k}px ${22 * k}px`,
                borderRadius: 18 * k,
                background: connected
                  ? 'linear-gradient(135deg, #DF5117, #C43B0B)'
                  : 'linear-gradient(155deg, rgba(16,44,86,0.90), rgba(8,24,52,0.94))',
                border: `${Math.max(1.5, 2 * k)}px solid ${connected ? 'rgba(255,226,204,0.72)' : 'rgba(134,216,255,0.45)'}`,
                boxShadow: connected
                  ? `0 0 ${(26 + spark * 40) * k}px rgba(255,122,61,${(0.55 + spark * 0.4).toFixed(2)})`
                  : `0 ${12 * k}px ${28 * k}px rgba(0,0,0,0.4)`,
                color: '#FFFFFF',
                fontSize: 22 * k,
                fontWeight: 800,
                whiteSpace: 'nowrap',
                transform: `translate3d(0, ${((1 - plugIn) * -72 * k).toFixed(2)}px, 0)`,
                opacity: plugIn,
              }}
            >
              ⚡ {centerPlug}
            </div>

            <div
              style={{
                padding: `${6 * k}px ${16 * k}px`,
                borderRadius: 99,
                background: connected ? 'rgba(61,220,132,0.24)' : 'rgba(255,255,255,0.08)',
                border: `1px solid ${connected ? 'rgba(61,220,132,0.65)' : 'rgba(255,255,255,0.2)'}`,
                color: connected ? '#C8FFE0' : '#BFDDFB',
                fontSize: 16 * k,
                fontWeight: 700,
              }}
            >
              {connected ? '● 已直连反重力 Neon' : '正在接入工作台…'}
            </div>
          </div>

          {/* Right: Live Local Multi-Track Workbench Card */}
          <div
            style={{
              flex: '0 0 38%',
              height: '92%',
              padding: `${22 * k}px ${24 * k}px`,
              borderRadius: 24 * k,
              background: 'linear-gradient(155deg, rgba(14,42,84,0.88), rgba(7,22,48,0.92))',
              border: `${Math.max(1.4, 2 * k)}px solid ${connected ? '#3DDC84' : 'rgba(190,226,255,0.32)'}`,
              boxShadow: connected
                ? `0 0 ${34 * k}px rgba(61,220,132,0.24), 0 ${22 * k}px ${54 * k}px rgba(4,14,38,0.44)`
                : `0 ${22 * k}px ${54 * k}px rgba(4,14,38,0.44)`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 14 * k,
              opacity: enterR,
              transform: `translate3d(${((1 - enterR) * 80 * k).toFixed(2)}px, ${(-floatY).toFixed(2)}px, 0)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ color: '#FFFFFF', fontSize: 25 * k, fontWeight: 700 }}>{rightTitle}</div>
              <div
                style={{
                  padding: `${5 * k}px ${12 * k}px`,
                  borderRadius: 99,
                  background: connected ? 'rgba(61,220,132,0.24)' : 'rgba(134,216,255,0.16)',
                  color: connected ? '#C8FFE0' : '#86D8FF',
                  fontSize: 14 * k,
                  fontWeight: 700,
                }}
              >
                {connected ? 'LIVE 60FPS' : 'WAITING'}
              </div>
            </div>

            <div style={{ flex: 1, borderRadius: 14 * k, overflow: 'hidden', border: '1px solid rgba(190,226,255,0.32)', position: 'relative' }}>
              {workbenchImg ? (
                <Img src={workbenchImg} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              ) : null}
              {connected ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 12 * k,
                    right: 12 * k,
                    bottom: 12 * k,
                    padding: `${8 * k}px ${14 * k}px`,
                    borderRadius: 10 * k,
                    background: 'rgba(8,22,46,0.90)',
                    border: '1px solid rgba(61,220,132,0.65)',
                    color: '#C8FFE0',
                    fontSize: 16 * k,
                    fontWeight: 700,
                  }}
                >
                  ✓ 字幕轨 · 动效轨 · 音效轨 实时同步刷新
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div
          style={{
            padding: `${16 * k}px ${28 * k}px`,
            borderRadius: 18 * k,
            background: 'linear-gradient(135deg, rgba(223,81,23,0.92), rgba(188,52,10,0.94))',
            border: '1.5px solid rgba(255,224,200,0.45)',
            boxShadow: `0 ${14 * k}px ${34 * k}px rgba(196,59,11,0.34)`,
            textAlign: 'center',
            color: '#FFFFFF',
            fontSize: 25 * k,
            fontWeight: 700,
            textShadow: '0 1px 2px rgba(0,0,0,0.35)',
          }}
        >
          {bottomTag}
        </div>
      </div>
    </AbsoluteFill>
  );
}
