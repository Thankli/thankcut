import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: 'v7实演·后台同步录屏激光脱敏打码',
  icon: '🔒',
  seconds: 10.2,
  fields: [
    { key: 'screenImg', label: '实拍软件界面图', type: 'image' },
    { key: 'scanAt', label: '激光扫描脱敏秒数', type: 'number', min: 0.5, max: 8, step: 0.1, default: 3.2 },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function V7PrivacyRecorder({
  screenImg = null,
  scanAt = 3.2,
  durationInFrames = 612,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.22));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], C);

  const sAt = Number(scanAt) || 3.2;
  const scanPct = interpolate(t, [sAt, sAt + 2.4], [-5, 105], { ...C, easing: EO });
  const scanning = t >= sAt && t <= sAt + 2.5;
  const pathMasked = scanPct >= 14;
  const avatarMasked = scanPct >= 82;
  const recBlink = Math.floor(t * 2) % 2 === 0;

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
        {/* Left: Real Software Monitor with Live Laser Privacy Scanner */}
        <div
          style={{
            flex: '0 0 65%',
            padding: 18 * k,
            borderRadius: 24 * k,
            background: 'linear-gradient(155deg, rgba(14,40,80,0.88), rgba(7,22,48,0.94))',
            border: '2px solid rgba(134,216,255,0.42)',
            boxShadow: `0 ${24 * k}px ${58 * k}px rgba(4,14,38,0.46)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 12 * k,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: `0 ${8 * k}px` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 * k }}>
              <div style={{ width: 13 * k, height: 13 * k, borderRadius: 99, background: recBlink ? '#FF4D4F' : 'rgba(255,77,79,0.28)' }} />
              <span style={{ color: '#FFFFFF', fontSize: 20 * k, fontWeight: 700, fontFamily: mono }}>
                REC 00:{String(Math.floor(t)).padStart(2, '0')}.{String(Math.floor((t % 1) * 60)).padStart(2, '0')} · 按配音自动录制
              </span>
            </div>
            <div style={{ color: '#3DDC84', fontSize: 17 * k, fontWeight: 700 }}>
              {avatarMasked ? '✓ 隐私脱敏 100% 完成' : scanning ? '🔍 正在扫描敏感区域…' : '自动同步配音时长'}
            </div>
          </div>

          <div style={{ position: 'relative', flex: 1, borderRadius: 16 * k, overflow: 'hidden', border: '1px solid rgba(190,226,255,0.30)' }}>
            {screenImg ? (
              <Img src={screenImg} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            ) : null}

            {/* Animated Mosaic Block 1: Computer Path (top-left/center) */}
            {pathMasked ? (
              <div
                style={{
                  position: 'absolute',
                  top: 22 * k,
                  left: 24 * k,
                  padding: `${10 * k}px ${18 * k}px`,
                  borderRadius: 12 * k,
                  background: 'rgba(10,24,52,0.95)',
                  border: '2px solid #3DDC84',
                  boxShadow: `0 0 ${24 * k}px rgba(61,220,132,0.42)`,
                  color: '#C8FFE0',
                  fontSize: 18 * k,
                  fontWeight: 800,
                  fontFamily: mono,
                }}
              >
                🔒 C:\Users\████████\Project（已自动脱敏）
              </div>
            ) : null}

            {/* Animated Mosaic Block 2: Avatar / Account (bottom-right) */}
            {avatarMasked ? (
              <div
                style={{
                  position: 'absolute',
                  bottom: 22 * k,
                  right: 24 * k,
                  padding: `${10 * k}px ${18 * k}px`,
                  borderRadius: 12 * k,
                  background: 'rgba(10,24,52,0.95)',
                  border: '2px solid #FF9A62',
                  boxShadow: `0 0 ${24 * k}px rgba(255,154,98,0.42)`,
                  color: '#FFE9D8',
                  fontSize: 18 * k,
                  fontWeight: 800,
                }}
              >
                🛡 个人头像 & 账号已自动打码
              </div>
            ) : null}

            {/* Green Laser Scan Beam */}
            {scanning ? (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${scanPct.toFixed(2)}%`,
                  height: 6 * k,
                  background: '#3DDC84',
                  boxShadow: `0 0 ${28 * k}px #3DDC84, 0 ${-24 * k}px ${36 * k}px rgba(61,220,132,0.35)`,
                }}
              />
            ) : null}
          </div>
        </div>

        {/* Right: 3 Real-Asset Guarantees */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 * k }}>
          {[
            { icon: '🎬', title: '按配音时间自动录屏', desc: '后台按音频段精准起止，无需手动剪录屏', lit: t >= 0.4 },
            { icon: '🔒', title: '路径与头像自动打码', desc: '自动识别本地路径、用户名与个人头像脱敏', lit: pathMasked },
            { icon: '✨', title: '给 Neon 全是真素材', desc: '严丝合缝贴合每一句口播，绝不靠假图凑数', lit: avatarMasked },
          ].map((c, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                padding: `${22 * k}px ${26 * k}px`,
                borderRadius: 22 * k,
                background: c.lit
                  ? 'linear-gradient(155deg, rgba(18,56,106,0.92), rgba(9,28,60,0.95))'
                  : 'linear-gradient(155deg, rgba(14,40,80,0.80), rgba(7,22,48,0.86))',
                border: `2px solid ${c.lit ? '#3DDC84' : 'rgba(190,226,255,0.22)'}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 8 * k,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 * k }}>
                <span style={{ fontSize: 30 * k }}>{c.icon}</span>
                <span style={{ color: '#FFFFFF', fontSize: 27 * k, fontWeight: 700 }}>{c.title}</span>
              </div>
              <div style={{ color: '#D2E8FF', fontSize: 20 * k, fontWeight: 700, lineHeight: 1.4 }}>{c.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
}
