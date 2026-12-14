import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: 'v7实演·MCP实时刷轨与拖轨CtrlZ撤回',
  icon: '🎛️',
  seconds: 18.4,
  fields: [
    { key: 'mode', label: '演示模式', type: 'select', options: ['两轮跑片·刷轨+快门自检', '人工验收·拖轨+CtrlZ撤回'], default: '两轮跑片·刷轨+快门自检' },
    { key: 'round2At', label: '切入第二轮自检秒数', type: 'number', min: 2, max: 20, step: 0.1, default: 12.9 },
    { key: 'sampleImg', label: '自检截图1', type: 'image' },
    { key: 'sampleImg2', label: '自检截图2', type: 'image' },
    { key: 'sampleImg3', label: '自检截图3', type: 'image' },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function V7McpLiveDemo({
  mode = '两轮跑片·刷轨+快门自检',
  round2At = 12.9,
  sampleImg = null,
  sampleImg2 = null,
  sampleImg3 = null,
  durationInFrames = 1104,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.22));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], C);

  const isDragMode = mode === '人工验收·拖轨+CtrlZ撤回';
  const r2At = Number(round2At) || 12.9;
  const isRound2 = !isDragMode && t >= r2At;
  const shutterFlash = isRound2 && t < r2At + 0.25 ? 1 - (t - r2At) / 0.25 : 0;

  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  const mono = "'JetBrains Mono', 'Consolas', monospace";

  const dragX = isDragMode
    ? t < 5.6
      ? interpolate(t, [0.8, 2.5], [0, 175 * k], { ...C, easing: EO })
      : interpolate(t, [5.8, 6.25], [175 * k, 0], { ...C, easing: EO })
    : 0;
  const ctrlPressed = isDragMode && t >= 5.5 && t <= 6.2;

  const shots = [
    { ts: '00:19.5 抽帧检查', check: '✓ 边距完整 · 零裁边', delay: 0.2, img: sampleImg },
    { ts: '01:06.5 抽帧检查', check: '✓ 字幕区干净 · 零压字', delay: 0.6, img: sampleImg2 || sampleImg },
    { ts: '03:18.0 抽帧检查', check: '✓ 文字锐利 · 60fps 达标', delay: 1.0, img: sampleImg3 || sampleImg },
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily, opacity: enter * exit }}>
      {!isDragMode ? (
        !isRound2 ? (
          <div style={{ position: 'absolute', top: 128 * k, left: 72 * k, right: 72 * k, bottom: 204 * k, display: 'flex', gap: 26 * k }}>
            <div
              style={{
                flex: '0 0 36%',
                padding: `${26 * k}px ${28 * k}px`,
                borderRadius: 24 * k,
                background: 'linear-gradient(155deg, rgba(14,40,80,0.90), rgba(7,22,48,0.95))',
                border: '2px solid rgba(255,154,98,0.52)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ padding: `${6 * k}px ${16 * k}px`, borderRadius: 99, background: 'linear-gradient(135deg, #DF5117, #C43B0B)', color: '#fff', fontSize: 17 * k, fontWeight: 800, display: 'inline-block' }}>
                  第一轮 · MCP 自动铺轨
                </div>
                <div style={{ color: '#FFFFFF', fontSize: 32 * k, fontWeight: 700, marginTop: 14 * k }}>Gemini 4 Neon 实时发指令</div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 * k, fontFamily: mono, fontSize: 16 * k, fontWeight: 700 }}>
                {[
                  { cmd: 'transcribe_media() → 77 条逐字字幕', at: 0.6 },
                  { cmd: 'apply_patch(fx) → 天空Pro动效铺轨', at: 2.2 },
                  { cmd: 'auto_sfx(orange-sunset-pro) → 节奏音效对齐', at: 4.0 },
                  { cmd: 'ws://127.0.0.1:3001 → 实时热刷新 ✓', at: 5.8 },
                ].map((item, idx) => {
                  const on = t >= item.at;
                  return (
                    <div
                      key={idx}
                      style={{
                        padding: `${12 * k}px ${14 * k}px`,
                        borderRadius: 12 * k,
                        background: on ? 'rgba(61,220,132,0.16)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${on ? '#3DDC84' : 'rgba(190,226,255,0.18)'}`,
                        color: on ? '#D8FFE9' : '#7D9EC2',
                      }}
                    >
                      {on ? '✓ ' : '… '}
                      {item.cmd}
                    </div>
                  );
                })}
              </div>

              <div style={{ color: '#FFE9D8', fontSize: 20 * k, fontWeight: 700 }}>⚡ 每条轨道实时刷新 · 所见即所得</div>
            </div>

            <div
              style={{
                flex: 1,
                padding: `${26 * k}px ${30 * k}px`,
                borderRadius: 24 * k,
                background: 'linear-gradient(155deg, rgba(12,32,66,0.92), rgba(7,18,40,0.96))',
                border: '2px solid rgba(134,216,255,0.45)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 16 * k,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ color: '#FFFFFF', fontSize: 28 * k, fontWeight: 700 }}>右侧多轨工作台 · 实时铺满轨道</div>
                <div style={{ color: '#3DDC84', fontSize: 18 * k, fontWeight: 800, fontFamily: mono }}>WYSIWYG · LIVE</div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 * k, flex: 1, justifyContent: 'center' }}>
                {[
                  { name: '动效轨 FX', color: '#DF5117', border: '#FF9A62', start: 2.0, clips: ['开场VS', '白纸跑偏', '安全区', '大字快切', 'MCP实演'] },
                  { name: '实拍轨 CAM', color: '#2B7AC2', border: '#86D8FF', start: 3.0, clips: ['上期60fps', '反重力实拍', '工作台拖轨'] },
                  { name: '字幕轨 SUB', color: '#1F8E5B', border: '#3DDC84', start: 0.8, clips: ['逐字校对 01', '逐字校对 02', '逐字校对 03', '逐字校对 04'] },
                  { name: '音效轨 SFX', color: '#8C4BB8', border: '#D4A5FF', start: 4.2, clips: ['Whoosh', 'Impact', 'Shutter', 'Pop', 'Ding'] },
                ].map((tr, ti) => (
                  <div key={ti} style={{ display: 'flex', alignItems: 'center', gap: 14 * k }}>
                    <div style={{ width: 132 * k, color: '#BFDDFB', fontSize: 18 * k, fontWeight: 700, fontFamily: mono }}>{tr.name}</div>
                    <div
                      style={{
                        flex: 1,
                        height: 62 * k,
                        borderRadius: 12 * k,
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(190,226,255,0.16)',
                        padding: `0 ${10 * k}px`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10 * k,
                      }}
                    >
                      {tr.clips.map((c, ci) => {
                        const appearAt = tr.start + ci * 0.32;
                        const sp = t >= appearAt ? spring({ frame: Math.max(0, frame - Math.round(appearAt * fps)), fps, config: { damping: 14, stiffness: 220 } }) : 0;
                        return (
                          <div
                            key={ci}
                            style={{
                              flex: 1,
                              height: 44 * k,
                              borderRadius: 9 * k,
                              background: tr.color,
                              border: `1.5px solid ${tr.border}`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#FFFFFF',
                              fontSize: 16 * k,
                              fontWeight: 700,
                              opacity: sp,
                              transform: `translate3d(0, ${((1 - sp) * 18 * k).toFixed(2)}px, 0)`,
                            }}
                          >
                            {c}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 68 * k }}>
            <div
              style={{
                width: 1560 * k,
                padding: `${32 * k}px ${38 * k}px`,
                borderRadius: 26 * k,
                background: 'linear-gradient(155deg, rgba(14,42,84,0.92), rgba(7,22,48,0.96))',
                border: '2px solid #3DDC84',
                boxShadow: `0 ${26 * k}px ${64 * k}px rgba(4,14,38,0.48)`,
                display: 'flex',
                flexDirection: 'column',
                gap: 24 * k,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 * k }}>
                  <span style={{ padding: `${7 * k}px ${18 * k}px`, borderRadius: 99, background: 'linear-gradient(135deg, #DF5117, #C43B0B)', color: '#fff', fontSize: 19 * k, fontWeight: 800 }}>
                    第二轮 · 自动视觉自检
                  </span>
                  <span style={{ color: '#FFFFFF', fontSize: 34 * k, fontWeight: 700 }}>交付前自动截屏 → 修掉裁边与压字</span>
                </div>
                <div style={{ color: '#3DDC84', fontSize: 21 * k, fontWeight: 800, fontFamily: mono }}>render_still() ✓ PASS</div>
              </div>

              <div style={{ display: 'flex', gap: 22 * k, height: 340 * k }}>
                {shots.map((shot, idx) => {
                  const sp = spring({ frame: Math.max(0, frame - Math.round((r2At + shot.delay) * fps)), fps, config: { damping: 14, stiffness: 200 } });
                  return (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        padding: 16 * k,
                        borderRadius: 18 * k,
                        background: 'rgba(8,22,46,0.9)',
                        border: '2px solid rgba(61,220,132,0.55)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 12 * k,
                        opacity: sp,
                        transform: `translate3d(0, ${((1 - sp) * 32 * k).toFixed(2)}px, 0)`,
                      }}
                    >
                      <div style={{ color: '#86D8FF', fontSize: 18 * k, fontWeight: 700, fontFamily: mono }}>📸 {shot.ts}</div>
                      <div style={{ flex: 1, borderRadius: 12 * k, overflow: 'hidden', border: '1px solid rgba(190,226,255,0.25)' }}>
                        {shot.img ? (
                          <Img src={shot.img} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        ) : null}
                      </div>
                      <div
                        style={{
                          padding: `${9 * k}px ${14 * k}px`,
                          borderRadius: 10 * k,
                          background: 'rgba(61,220,132,0.22)',
                          color: '#C8FFE0',
                          fontSize: 20 * k,
                          fontWeight: 800,
                          textAlign: 'center',
                        }}
                      >
                        {shot.check}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {shutterFlash > 0 ? (
              <AbsoluteFill style={{ background: `rgba(255,255,255,${(shutterFlash * 0.85).toFixed(2)})` }} />
            ) : null}
          </AbsoluteFill>
        )
      ) : (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 68 * k }}>
          <div
            style={{
              width: 1560 * k,
              padding: `${32 * k}px ${40 * k}px`,
              borderRadius: 26 * k,
              background: 'linear-gradient(155deg, rgba(14,42,84,0.92), rgba(7,22,48,0.96))',
              border: '2px solid rgba(134,216,255,0.48)',
              boxShadow: `0 ${26 * k}px ${64 * k}px rgba(4,14,38,0.48)`,
              display: 'flex',
              flexDirection: 'column',
              gap: 24 * k,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ color: '#FFFFFF', fontSize: 36 * k, fontWeight: 700 }}>可编辑优势：像用剪映一样拖轨 · 单改一段 · 一键撤回</div>
              <div style={{ padding: `${8 * k}px ${20 * k}px`, borderRadius: 99, background: 'rgba(61,220,132,0.24)', border: '1.5px solid #3DDC84', color: '#C8FFE0', fontSize: 20 * k, fontWeight: 800 }}>
                仅耗反重力常规额度 · ¥0 额外 Token
              </div>
            </div>

            <div style={{ position: 'relative', padding: `${26 * k}px ${28 * k}px`, borderRadius: 18 * k, background: 'rgba(6,18,40,0.84)', border: '1.5px solid rgba(190,226,255,0.26)', display: 'flex', flexDirection: 'column', gap: 14 * k }}>
              <div style={{ color: '#86D8FF', fontSize: 18 * k, fontWeight: 700, fontFamily: mono }}>FX-2 动效轨 · 鼠标直接拖轨微调（无需推倒重跑）</div>
              <div style={{ position: 'relative', height: 78 * k, borderRadius: 12 * k, background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', padding: `0 ${18 * k}px`, gap: 18 * k }}>
                <div style={{ width: 260 * k, height: 54 * k, borderRadius: 10 * k, background: 'rgba(58,155,220,0.45)', border: '1px solid #86D8FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 19 * k, fontWeight: 700 }}>
                  片段 01（不受影响）
                </div>
                <div
                  style={{
                    position: 'relative',
                    width: 340 * k,
                    height: 58 * k,
                    borderRadius: 10 * k,
                    background: 'linear-gradient(135deg, #DF5117, #C43B0B)',
                    border: '2px solid #FFFFFF',
                    boxShadow: `0 ${12 * k}px ${28 * k}px rgba(223,81,23,0.48)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontSize: 20 * k,
                    fontWeight: 800,
                    transform: `translate3d(${dragX.toFixed(2)}px, 0, 0)`,
                  }}
                >
                  🎯 40s 弹窗微调（鼠标拖动中）
                  <div style={{ position: 'absolute', right: 20 * k, bottom: -22 * k, fontSize: 34 * k }}>👆</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 24 * k, alignItems: 'stretch' }}>
              <div style={{ flex: 1, padding: `${20 * k}px ${26 * k}px`, borderRadius: 18 * k, background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(134,216,255,0.34)', display: 'flex', flexDirection: 'column', gap: 8 * k }}>
                <div style={{ color: '#86D8FF', fontSize: 18 * k, fontWeight: 700 }}>💬 左边发一句单改这段</div>
                <div style={{ color: '#FFFFFF', fontSize: 24 * k, fontWeight: 700 }}>“把 40 秒的弹窗往左挪 20px，其它不动” → 3 秒精准生效</div>
              </div>

              <div
                style={{
                  flex: '0 0 38%',
                  padding: `${20 * k}px ${26 * k}px`,
                  borderRadius: 18 * k,
                  background: ctrlPressed ? 'rgba(223,81,23,0.28)' : 'rgba(255,255,255,0.06)',
                  border: `2px solid ${ctrlPressed ? '#FF9A62' : 'rgba(190,226,255,0.30)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 16 * k,
                }}
              >
                {['Ctrl', '+', 'Z'].map((key, idx) =>
                  key === '+' ? (
                    <span key={idx} style={{ color: '#FF9A62', fontSize: 30 * k, fontWeight: 800 }}>+</span>
                  ) : (
                    <div
                      key={idx}
                      style={{
                        padding: `${12 * k}px ${24 * k}px`,
                        borderRadius: 12 * k,
                        background: ctrlPressed ? 'linear-gradient(135deg, #DF5117, #C43B0B)' : 'linear-gradient(180deg, #27487A, #142C52)',
                        border: '2px solid rgba(255,255,255,0.45)',
                        boxShadow: ctrlPressed ? 'none' : `0 ${6 * k}px 0 #091730`,
                        transform: `translate3d(0, ${(ctrlPressed ? 5 : 0) * k}px, 0)`,
                        color: '#FFFFFF',
                        fontSize: 26 * k,
                        fontWeight: 800,
                        fontFamily: mono,
                      }}
                    >
                      {key}
                    </div>
                  )
                )}
                <div style={{ color: '#FFE9D8', fontSize: 22 * k, fontWeight: 700, marginLeft: 8 * k }}>
                  {ctrlPressed ? '✓ 已一键撤回' : '不满意直接撤回'}
                </div>
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}
