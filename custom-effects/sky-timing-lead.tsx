import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '天空Pro·抢拍波形与脱敏录屏',
  icon: '⏱️',
  seconds: 16,
  fields: [
    { key: 'heading', label: '主标题', type: 'text', default: '核心 03 · 逐字 -0.1s 抢拍 & 自动脱敏录屏' },
    { key: 'leadLabel', label: '抢拍数值', type: 'text', default: '-0.10s' },
    { key: 'leadSub', label: '抢拍原理', type: 'text', default: '人眼反应略慢于耳朵 · 弹窗高亮框提前 0.1 秒抢半拍才舒服' },
    { key: 'recTitle', label: '右侧录屏标题', type: 'text', default: '后台同步录屏 · 自动隐私打码' },
    { key: 'recImage', label: '录屏实拍图（可选）', type: 'image' },
    { key: 'recBadges', label: '右侧亮点（|分隔）', type: 'text', default: '按配音时间自动录制|头像 & 电脑路径脱敏|严丝合缝真素材' },
  ],
};

export default function SkyTimingLead({
  heading = '核心 03 · 逐字 -0.1s 抢拍 & 自动脱敏录屏',
  leadLabel = '-0.10s',
  leadSub = '人眼反应略慢于耳朵 · 弹窗高亮框提前 0.1 秒抢半拍才舒服',
  recTitle = '后台同步录屏 · 自动隐私打码',
  recImage = null,
  recBadges = '按配音时间自动录制|头像 & 电脑路径脱敏|严丝合缝真素材',
  durationInFrames = 960,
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

  const bars = 28;
  const loopCycle = (sec % 3.2) / 3.2; // 0..1 smooth playhead
  const visualTriggerPct = 42; // Visual pops at 42%
  const audioWordPct = 54;     // Spoken word at 54% (-0.10s visual lead!)
  const headPct = loopCycle * 100;
  const visualFired = headPct >= visualTriggerPct;
  const audioFired = headPct >= audioWordPct;

  const rightHighlights = String(recBadges || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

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
          flexDirection: 'column',
          gap: 22 * k,
          opacity: op,
          transform: `translate3d(0, ${((1 - enter) * 24 * k).toFixed(2)}px, 0)`,
        }}
      >
        {/* Top Title */}
        <div
          style={{
            padding: `${16 * k}px ${26 * k}px`,
            borderRadius: 18 * k,
            background: 'linear-gradient(155deg, rgba(14,40,80,0.84), rgba(7,22,48,0.90))',
            border: `${Math.max(1, 1.2 * k)}px solid rgba(190,226,255,0.28)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ color: '#FFFFFF', fontSize: 27 * k, fontWeight: 700 }}>{heading}</div>
          <div
            style={{
              padding: `${6 * k}px ${16 * k}px`,
              borderRadius: 999,
              background: 'rgba(134,216,255,0.16)',
              border: '1px solid rgba(134,216,255,0.44)',
              color: '#86D8FF',
              fontSize: 17 * k,
              fontWeight: 700,
            }}
          >
            Whisper 逐字时间戳驱动
          </div>
        </div>

        {/* Main 2-Column Stage */}
        <div style={{ display: 'flex', gap: 26 * k, flex: 1 }}>
          {/* Left Panel: -0.1s Audio-Visual Lead Engine */}
          <div
            style={{
              flex: '0 0 54%',
              padding: `${26 * k}px ${28 * k}px`,
              borderRadius: 24 * k,
              background: 'linear-gradient(155deg, rgba(14,40,80,0.84), rgba(7,22,48,0.90))',
              border: `${Math.max(1, 1.3 * k)}px solid rgba(255,154,98,0.42)`,
              boxShadow: `0 ${20 * k}px ${50 * k}px rgba(4,14,38,0.42)`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 18 * k,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ color: '#86D8FF', fontSize: 18 * k, fontWeight: 700 }}>逐字时间轴抢拍引擎</div>
                <div style={{ color: '#FFFFFF', fontSize: 32 * k, fontWeight: 700, marginTop: 4 * k }}>
                  画面比口播提前 <span style={{ color: '#FF9A62' }}>{leadLabel}</span>
                </div>
              </div>
              <div
                style={{
                  padding: `${10 * k}px ${20 * k}px`,
                  borderRadius: 16 * k,
                  background: 'linear-gradient(135deg, #DF5117, #C43B0B)',
                  color: '#FFFFFF',
                  fontSize: 28 * k,
                  fontWeight: 800,
                  textShadow: '0 1px 2px rgba(0,0,0,0.35)',
                }}
              >
                {leadLabel}
              </div>
            </div>

            {/* Waveform + Dual Markers */}
            <div
              style={{
                position: 'relative',
                padding: `${46 * k}px ${18 * k}px ${26 * k}px`,
                borderRadius: 18 * k,
                background: 'rgba(6,18,40,0.72)',
                border: '1px solid rgba(190,226,255,0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                height: 210 * k,
                overflow: 'hidden',
              }}
            >
              {/* Visual Lead Marker (-0.1s) */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${visualTriggerPct}%`,
                  width: 3 * k,
                  background: '#FF9A62',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 10 * k,
                    left: -62 * k,
                    padding: `${4 * k}px ${10 * k}px`,
                    borderRadius: 8 * k,
                    background: visualFired ? 'linear-gradient(135deg, #DF5117, #C43B0B)' : 'rgba(223,81,23,0.45)',
                    color: '#FFFFFF',
                    fontSize: 15 * k,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}
                >
                  ⚡ 弹窗先弹 (-0.1s)
                </div>
              </div>

              {/* Spoken Keyword Marker (0.0s) */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${audioWordPct}%`,
                  width: 3 * k,
                  background: '#86D8FF',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    bottom: 10 * k,
                    left: 8 * k,
                    padding: `${4 * k}px ${10 * k}px`,
                    borderRadius: 8 * k,
                    background: audioFired ? 'rgba(58,155,220,0.90)' : 'rgba(58,155,220,0.35)',
                    color: '#FFFFFF',
                    fontSize: 15 * k,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}
                >
                  🎙 嘴念关键词 (0.0s)
                </div>
              </div>

              {/* Animated Audio Bars */}
              {Array.from({ length: bars }).map((_, idx) => {
                const posPct = (idx / (bars - 1)) * 100;
                const amp = 24 + 54 * Math.abs(Math.sin(idx * 0.72 + sec * 3.2)) * (posPct > 38 && posPct < 72 ? 1.35 : 0.75);
                const passed = posPct <= headPct;
                return (
                  <div
                    key={idx}
                    style={{
                      width: 11 * k,
                      height: `${Math.min(115, amp).toFixed(2)}%`,
                      maxHeight: 110 * k,
                      borderRadius: 999,
                      background:
                        posPct >= visualTriggerPct && posPct <= audioWordPct
                          ? '#FF9A62'
                          : passed
                            ? '#86D8FF'
                            : 'rgba(134,216,255,0.26)',
                    }}
                  />
                );
              })}

              {/* Moving Playhead */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${headPct.toFixed(2)}%`,
                  width: 3 * k,
                  background: '#FFFFFF',
                  boxShadow: `0 0 ${12 * k}px rgba(255,255,255,0.85)`,
                }}
              />
            </div>

            <div
              style={{
                padding: `${14 * k}px ${18 * k}px`,
                borderRadius: 14 * k,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(190,226,255,0.18)',
                color: '#EBF6FF',
                fontSize: 21 * k,
                fontWeight: 700,
                lineHeight: 1.4,
              }}
            >
              👁 {leadSub}
            </div>
          </div>

          {/* Right Panel: Automated Sync Recording + Privacy Blur */}
          <div
            style={{
              flex: 1,
              padding: `${26 * k}px ${26 * k}px`,
              borderRadius: 24 * k,
              background: 'linear-gradient(155deg, rgba(14,40,80,0.84), rgba(7,22,48,0.90))',
              border: `${Math.max(1, 1.3 * k)}px solid rgba(134,216,255,0.34)`,
              boxShadow: `0 ${20 * k}px ${50 * k}px rgba(4,14,38,0.42)`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 16 * k,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ color: '#FFFFFF', fontSize: 25 * k, fontWeight: 700 }}>{recTitle}</div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8 * k,
                  padding: `${5 * k}px ${12 * k}px`,
                  borderRadius: 999,
                  background: 'rgba(218,54,40,0.34)',
                  border: '1px solid rgba(255,160,145,0.58)',
                  color: '#FFE2DC',
                  fontSize: 15 * k,
                  fontWeight: 700,
                }}
              >
                <span>●</span> REC 同步录制
              </div>
            </div>

            {/* Real Screenshot Preview with Privacy Desensitization Masks */}
            <div
              style={{
                position: 'relative',
                flex: 1,
                borderRadius: 16 * k,
                overflow: 'hidden',
                background: 'rgba(7,18,40,0.85)',
                border: '1px solid rgba(190,226,255,0.28)',
              }}
            >
              {recImage ? (
                <Img src={recImage} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              ) : null}

              {/* Privacy Mask Badge 1: Path */}
              <div
                style={{
                  position: 'absolute',
                  top: 16 * k,
                  left: 16 * k,
                  padding: `${7 * k}px ${14 * k}px`,
                  borderRadius: 10 * k,
                  background: 'rgba(10,24,52,0.92)',
                  border: '1.5px solid #3DDC84',
                  color: '#C8FFE0',
                  fontSize: 16 * k,
                  fontWeight: 700,
                }}
              >
                🔒 路径已脱敏：C:\Users\████\Project
              </div>

              {/* Privacy Mask Badge 2: Avatar */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 16 * k,
                  right: 16 * k,
                  padding: `${7 * k}px ${14 * k}px`,
                  borderRadius: 10 * k,
                  background: 'rgba(10,24,52,0.92)',
                  border: '1.5px solid #FF9A62',
                  color: '#FFE9D8',
                  fontSize: 16 * k,
                  fontWeight: 700,
                }}
              >
                🛡 头像自动打码 · 零隐私泄露
              </div>
            </div>

            {/* 3 Feature Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 * k }}>
              {rightHighlights.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: `${9 * k}px ${15 * k}px`,
                    borderRadius: 12 * k,
                    background: 'rgba(61,220,132,0.14)',
                    border: '1px solid rgba(61,220,132,0.42)',
                    color: '#D8FFE9',
                    fontSize: 18 * k,
                    fontWeight: 700,
                  }}
                >
                  ✓ {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
