import React from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { EO, HYBRID, SmoothCursor, ZH, fx, smoothstep, springVal } from './_rankkit';

export const meta = {
  name: '反重力+MCP工作台25秒生长与拖动实录',
  icon: '🎬',
  seconds: 25,
  fields: [],
};

const MEDIA = 'http://127.0.0.1:3001/media/';

export default function McpWorkbenchDemo25s() {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  // --- Phase 1: Left Chat Prompt Typing (0.15s -> 2.15s) & Send (2.35s) ---
  const promptText = '开始按我之前的 Lemo 模版风格剪这段视频吧';
  const sent = t >= 2.35;
  const typedCount = sent ? 0 : Math.min(promptText.length, Math.floor(Math.max(0, t - 0.25) * 14));
  const inputDisplay = sent ? '' : promptText.slice(0, typedCount);

  // --- Phase 2: 4 MCP Execution Steps (3.0s -> 18.8s) ---
  const steps = [
    { at: 3.0, doneAt: 5.8, txt: '读取本地 Lemo 动效模板与暖石视觉规范' },
    { at: 6.2, doneAt: 9.5, txt: '对齐口播人声波形 · 生成 56 条鸿蒙双语字幕' },
    { at: 9.8, doneAt: 15.0, txt: '实时铺设 6 幕原生 60fps 动效与 0.44s 叠化' },
    { at: 15.2, doneAt: 18.5, txt: '自动铺设 36 处转场音效并完成全片自检' },
  ];

  const logs = [
    { at: 3.1, txt: '> mcp.get_template("lemo-stone-v4")' },
    { at: 3.8, txt: '> mcp.apply_patch({ track: "fx1", clip: "rk34stoneb.png" })' },
    { at: 6.4, txt: '> mcp.apply_patch({ track: "sub", count: 56, font: "HarmonyOS" })' },
    { at: 10.0, txt: '> mcp.apply_patch({ track: "fx2/fx3/fx8", acts: 6, overlap: "0.44s" })' },
    { at: 15.4, txt: '> mcp.apply_patch({ track: "sfx", count: 36, bgm: false })' },
    { at: 18.6, txt: '✓ 全部 106 个时间轴片段同步完成 · 随时可微调' },
  ];

  // --- Right Workbench Growth Progress ---
  const bgTrackPct = fx(t, 3.2, 2.4, EO) * 100;
  const audioWavePct = fx(t, 6.2, 2.6, EO) * 100;
  const subCount = Math.round(fx(t, 6.6, 2.8, EO) * 56);
  const subChipsVisible = Math.floor(fx(t, 6.6, 2.9, EO) * 12);
  const sfxChipsVisible = Math.floor(fx(t, 15.4, 2.9, EO) * 11);

  const totalElements =
    t < 3.2
      ? 0
      : t < 6.2
      ? Math.round(fx(t, 3.2, 2.5, EO) * 4)
      : t < 9.8
      ? 4 + Math.round(fx(t, 6.2, 3.0, EO) * 56)
      : t < 15.2
      ? 60 + Math.round(fx(t, 9.8, 5.0, EO) * 10)
      : 70 + Math.round(fx(t, 15.2, 3.3, EO) * 36);

  // --- Phase 3: Final 6 Seconds Interactive Drag & Tweak (19.0s -> 25.0s) ---
  // 19.3 -> 20.9s: Drag blue clip "第2幕·拉完了网页黑盒" right (+74px) then slightly left (+34px)
  const dragClip1Active = t >= 19.35 && t <= 20.95;
  const dragClip1Dx =
    t < 19.35
      ? 0
      : t < 20.35
      ? smoothstep((t - 19.35) / 1.0) * 74
      : t < 20.95
      ? 74 - smoothstep((t - 20.35) / 0.6) * 38
      : 36;

  // 21.2 -> 22.8s: Stretch right edge of "第4幕·纯代码Remotion" (+66px wider!)
  const resizeClip2Active = t >= 21.25 && t <= 22.85;
  const resizeClip2Dw =
    t < 21.25 ? 0 : t < 22.55 ? smoothstep((t - 21.25) / 1.3) * 66 : 66;

  // 23.15 -> 24.45s: Drag preview overlay card slightly (+32, +16) then Ctrl+Z snap back at 24.45s!
  const previewDragActive = t >= 23.15 && t < 24.45;
  const undoFlash = t >= 24.45;
  const previewCardDx =
    t < 23.15
      ? 0
      : t < 24.15
      ? smoothstep((t - 23.15) / 1.0) * 34
      : t < 24.45
      ? 34
      : 34 * (1 - fx(t, 24.45, 0.25, EO));
  const previewCardDy =
    t < 23.15
      ? 0
      : t < 24.15
      ? smoothstep((t - 23.15) / 1.0) * 16
      : t < 24.45
      ? 16
      : 16 * (1 - fx(t, 24.45, 0.25, EO));

  // Playhead position across timeline (0..100%)
  const playheadPct =
    t < 3.2
      ? 2
      : t < 18.8
      ? 2 + fx(t, 3.2, 15.6, (x) => x) * 94
      : t < 21.0
      ? 26 + (dragClip1Dx / 74) * 8
      : t < 23.0
      ? 62 + (resizeClip2Dw / 66) * 6
      : 48;

  const timeSec = Math.round((playheadPct / 100) * 235.5);
  const timeStr = `${String(Math.floor(timeSec / 60)).padStart(2, '0')}:${String(timeSec % 60).padStart(2, '0')}.${String(Math.floor((t * 60) % 60)).padStart(2, '0')}`;

  // Active center preview image synced with timeline growth & dragging
  const previewImg =
    t < 3.2
      ? ''
      : t < 6.4
      ? `${MEDIA}rk34stoneb.png`
      : t < 11.2
      ? `${MEDIA}demo_prev_1.png`
      : t < 13.0
      ? `${MEDIA}demo_prev_2.png`
      : t < 14.8
      ? `${MEDIA}demo_prev_3.png`
      : t < 16.8
      ? `${MEDIA}demo_prev_4.png`
      : t < 21.1
      ? `${MEDIA}demo_prev_5.png`
      : t < 23.0
      ? `${MEDIA}demo_prev_3.png`
      : `${MEDIA}demo_prev_1.png`;

  const mediaThumbs = [
    { img: `${MEDIA}rk34stoneb.png`, label: '暖石灰石底', at: 3.1 },
    { img: `${MEDIA}demo_prev_2.png`, label: 'Fable 5.2', at: 4.0 },
    { img: `${MEDIA}demo_prev_1.png`, label: '四套横评卡', at: 4.6 },
    { img: `${MEDIA}demo_prev_3.png`, label: '天梯柱状图', at: 5.1 },
    { img: `${MEDIA}demo_prev_4.png`, label: '剪映 VIP墙', at: 5.5 },
    { img: `${MEDIA}demo_prev_5.png`, label: 'Lemo 模板库', at: 5.8 },
  ];

  const waveHeights = [22, 48, 36, 70, 52, 28, 80, 62, 34, 74, 46, 26, 68, 54, 38, 82, 50, 30, 64, 44, 72, 36, 58, 42, 76, 48, 32, 66, 52, 40, 70, 34, 56, 46, 62, 30, 74, 50, 38, 60];

  const inspectorStartSec = (30.84 + (dragClip1Dx / 74) * 1.56).toFixed(2);
  const inspectorDurSec = (45.96 + (resizeClip2Dw / 66) * 1.20).toFixed(2);

  return (
    <AbsoluteFill style={{ background: '#0B0E14', fontFamily: ZH, overflow: 'hidden', WebkitFontSmoothing: 'antialiased' }}>
      <style>{`
        @font-face { font-family: 'HarmonyOS Sans SC'; src: url('${MEDIA}HarmonyOS_Sans_SC_Regular.ttf') format('truetype'); font-weight: 400; font-style: normal; font-display: block; }
        @font-face { font-family: 'HarmonyOS Sans SC'; src: url('${MEDIA}HarmonyOS_Sans_SC_Medium.ttf') format('truetype'); font-weight: 500 600; font-style: normal; font-display: block; }
        @font-face { font-family: 'HarmonyOS Sans SC'; src: url('${MEDIA}HarmonyOS_Sans_SC_Bold.ttf') format('truetype'); font-weight: 700; font-style: normal; font-display: block; }
      `}</style>

      {/* Full-Screen 1920x1080 Split Layout: Left Antigravity (31%) + Right ThankCut Workbench (69%) */}
      <div style={{ width: '100%', height: '100%', display: 'grid', gridTemplateColumns: `${Math.round(594 * k)}px 1fr` }}>
        {/* ================= LEFT PANE: ANTIGRAVITY CHAT + STATUS BAR ================= */}
        <div style={{ background: '#F8FAFC', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
          {/* Top Header + MCP Status Bar */}
          <div style={{ height: Math.round(58 * k), padding: `0 ${Math.round(20 * k)}px`, borderBottom: '1px solid #E2E8F0', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(10 * k) }}>
              <span style={{ fontSize: Math.round(20 * k), color: '#2563EB' }}>✦</span>
              <span style={{ fontSize: Math.round(18 * k), fontWeight: 700, color: '#0F172A' }}>口播视频剪辑制作</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(6 * k), padding: `${Math.round(4 * k)}px ${Math.round(11 * k)}px`, borderRadius: 99, background: '#EFF6FF', border: '1px solid #BFDBFE', fontSize: Math.round(13 * k), fontWeight: 700, color: '#1D4ED8' }}>
              <span style={{ width: Math.round(7 * k), height: Math.round(7 * k), borderRadius: 99, background: '#22C55E', opacity: 0.65 + 0.35 * Math.sin(t * 5) }} />
              <span>MCP 已连接 · 127.0.0.1:3001</span>
            </div>
          </div>

          {/* Chat Feed */}
          <div style={{ flex: 1, padding: Math.round(20 * k), display: 'flex', flexDirection: 'column', gap: Math.round(16 * k), overflow: 'hidden' }}>
            {/* System Context Card */}
            <div style={{ padding: `${Math.round(14 * k)}px ${Math.round(16 * k)}px`, borderRadius: Math.round(14 * k), background: '#FFFFFF', border: '1px solid #E2E8F0', fontSize: Math.round(15 * k), lineHeight: 1.6, color: '#475569' }}>
              本地工作台已预装：<strong style={{ color: '#0F172A' }}>Lemo 动效模板库 + 暖石灰石视觉规范 + 鸿蒙双语字幕</strong>。直接说出剪辑需求，即可通过 MCP 实时编排右侧时间轴。
            </div>

            {/* User Sent Bubble (appears at 2.35s) */}
            {sent ? (
              <div
                style={{
                  alignSelf: 'flex-end',
                  maxWidth: '88%',
                  padding: `${Math.round(13 * k)}px ${Math.round(18 * k)}px`,
                  borderRadius: `${Math.round(16 * k)}px ${Math.round(16 * k)}px ${Math.round(4 * k)}px ${Math.round(16 * k)}px`,
                  background: '#EFF6FF',
                  border: '1px solid #BFDBFE',
                  fontSize: Math.round(17 * k),
                  fontWeight: 700,
                  color: '#0F172A',
                  transform: `translate3d(0, ${Math.round((1 - springVal(t, 2.35, 9)) * 16 * k)}px, 0)`,
                }}
              >
                {promptText}
              </div>
            ) : null}

            {/* AI Agent MCP Execution Steps */}
            {t >= 2.75 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: Math.round(11 * k) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(8 * k), fontSize: Math.round(15 * k), fontWeight: 700, color: '#2563EB' }}>
                  <span>✦</span>
                  <span>{t >= 18.6 ? 'Gemini 4 Neon 已通过 MCP 完成时间轴编排' : 'Gemini 4 Neon 正在通过 MCP 实时编排时间轴...'}</span>
                </div>

                {steps.map((st, idx) => {
                  if (t < st.at) return null;
                  const done = t >= st.doneAt;
                  const sp = springVal(t, st.at, 9);
                  return (
                    <div
                      key={idx}
                      style={{
                        padding: `${Math.round(11 * k)}px ${Math.round(14 * k)}px`,
                        borderRadius: Math.round(12 * k),
                        background: done ? '#ECFDF5' : '#FFFFFF',
                        border: done ? '1px solid #A7F3D0' : '1px solid #CBD5E1',
                        display: 'flex',
                        alignItems: 'center',
                        gap: Math.round(10 * k),
                        fontSize: Math.round(15 * k),
                        fontWeight: 700,
                        color: done ? '#065F46' : '#1E293B',
                        transform: `translate3d(${Math.round((1 - sp) * -14 * k)}px, 0, 0)`,
                      }}
                    >
                      <span
                        style={{
                          width: Math.round(22 * k),
                          height: Math.round(22 * k),
                          borderRadius: 99,
                          background: done ? '#10B981' : '#3B82F6',
                          color: '#FFFFFF',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: Math.round(12 * k),
                          flexShrink: 0,
                        }}
                      >
                        {done ? '✓' : '●'}
                      </span>
                      <span>{st.txt}</span>
                    </div>
                  );
                })}

                {/* Live Dark MCP Terminal Log */}
                {t >= 3.1 ? (
                  <div
                    style={{
                      marginTop: Math.round(4 * k),
                      padding: `${Math.round(14 * k)}px ${Math.round(16 * k)}px`,
                      borderRadius: Math.round(14 * k),
                      background: '#0F172A',
                      fontFamily: 'Consolas, monospace',
                      fontSize: Math.round(13 * k),
                      lineHeight: 1.72,
                      color: '#93C5FD',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: Math.round(2 * k),
                    }}
                  >
                    {logs.map((lg, i) =>
                      t >= lg.at ? (
                        <div key={i} style={{ color: lg.txt.startsWith('✓') ? '#4ADE80' : '#93C5FD', fontWeight: lg.txt.startsWith('✓') ? 700 : 400 }}>
                          {lg.txt}
                        </div>
                      ) : null
                    )}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Bottom Composer + Status Bar (User specifically requested!) */}
          <div style={{ padding: Math.round(16 * k), borderTop: '1px solid #E2E8F0', background: '#FFFFFF', flexShrink: 0 }}>
            <div style={{ borderRadius: Math.round(16 * k), border: '1.5px solid #CBD5E1', background: '#F8FAFC', padding: `${Math.round(12 * k)}px ${Math.round(14 * k)}px`, display: 'flex', flexDirection: 'column', gap: Math.round(12 * k) }}>
              <div style={{ minHeight: Math.round(36 * k), fontSize: Math.round(16 * k), color: inputDisplay ? '#0F172A' : '#94A3B8', fontWeight: inputDisplay ? 600 : 400 }}>
                {inputDisplay || (t >= 19.0 ? '继续输入微调指令，或直接在右侧鼠标拖动...' : '输入你的剪辑需求...')}
                {!sent ? <span style={{ color: '#2563EB', opacity: Math.sin(t * 10) > 0 ? 1 : 0 }}>|</span> : null}
              </div>

              {/* Bottom Model & Quota Status Bar */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: Math.round(8 * k), borderTop: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(10 * k) }}>
                  <span style={{ padding: `${Math.round(4 * k)}px ${Math.round(10 * k)}px`, borderRadius: 8, background: '#EFF6FF', color: '#1E40AF', fontSize: Math.round(13 * k), fontWeight: 700 }}>
                    + Gemini 4 Neon High
                  </span>
                  <span style={{ fontSize: Math.round(13 * k), color: '#64748B', fontWeight: 600 }}>常规额度 · 65% / 33%</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(8 * k) }}>
                  <span style={{ fontSize: Math.round(12 * k), color: '#10B981', fontWeight: 700 }}>MCP: 18</span>
                  <div style={{ width: Math.round(32 * k), height: Math.round(32 * k), borderRadius: 99, background: '#2563EB', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(16 * k), fontWeight: 700 }}>
                    ↑
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= RIGHT PANE: THANKCUT LOCAL MULTI-TRACK WORKBENCH ================= */}
        <div style={{ background: '#0B0E14', display: 'flex', flexDirection: 'column', height: '100%', color: '#E2E8F0', position: 'relative' }}>
          {/* Browser URL Bar */}
          <div style={{ height: Math.round(40 * k), background: '#12161F', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: `0 ${Math.round(18 * k)}px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(10 * k), fontSize: Math.round(14 * k), color: '#94A3B8', fontFamily: 'Consolas, monospace' }}>
              <span>↻</span>
              <span style={{ padding: `${Math.round(3 * k)}px ${Math.round(14 * k)}px`, borderRadius: 6, background: '#0B0E14', color: '#CBD5E1' }}>http://127.0.0.1:3001/</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(8 * k), fontSize: Math.round(13 * k), fontWeight: 700, color: t >= 19.0 ? '#FF7A45' : '#4ADE80' }}>
              <span style={{ width: 8, height: 8, borderRadius: 99, background: t >= 19.0 ? '#FF7A45' : '#4ADE80' }} />
              <span>{t >= 19.0 ? '鼠标自由微调模式 · 所见即所得' : t >= 3.0 ? 'MCP 实时同步写入中' : '工作台待命'}</span>
            </div>
          </div>

          {/* Workbench App Header */}
          <div style={{ height: Math.round(50 * k), background: '#141822', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: `0 ${Math.round(18 * k)}px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(14 * k) }}>
              <span style={{ fontSize: Math.round(17 * k), fontWeight: 700, color: '#FFFFFF' }}>■ 李谢谢动效工作台</span>
              <span style={{ fontSize: Math.round(14 * k), color: '#94A3B8' }}>四套AI一键剪辑方案从夯到拉横评</span>
              <span style={{ padding: `${Math.round(3 * k)}px ${Math.round(10 * k)}px`, borderRadius: 6, background: 'rgba(217,83,34,0.18)', color: '#FF7A45', fontSize: Math.round(13 * k), fontWeight: 700 }}>横屏 16:9 · 60fps</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(12 * k) }}>
              <span style={{ fontSize: Math.round(14 * k), color: '#94A3B8', fontFamily: 'Consolas, monospace' }}>元素：{totalElements}</span>
              <div style={{ padding: `${Math.round(6 * k)}px ${Math.round(16 * k)}px`, borderRadius: 8, background: HYBRID.orange, color: '#FFFFFF', fontSize: Math.round(14 * k), fontWeight: 700 }}>
                导出成片
              </div>
            </div>
          </div>

          {/* Middle 3-Column Studio: Media Bin | Center 16:9 Preview | Right Inspector */}
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: `${Math.round(218 * k)}px 1fr ${Math.round(210 * k)}px`, minHeight: 0 }}>
            {/* Left Media Bin */}
            <div style={{ background: '#11151E', borderRight: '1px solid rgba(255,255,255,0.06)', padding: Math.round(14 * k), display: 'flex', flexDirection: 'column', gap: Math.round(12 * k) }}>
              <div style={{ display: 'flex', gap: Math.round(14 * k), fontSize: Math.round(14 * k), fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: Math.round(8 * k) }}>
                <span style={{ color: '#FF7A45', borderBottom: '2px solid #FF7A45', paddingBottom: 4 }}>素材</span>
                <span style={{ color: '#64748B' }}>动效库</span>
                <span style={{ color: '#64748B' }}>音效</span>
                <span style={{ color: '#64748B' }}>AI</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: Math.round(10 * k) }}>
                {mediaThumbs.map((m) => {
                  const show = t >= m.at;
                  const sp = springVal(t, m.at, 9);
                  return (
                    <div
                      key={m.label}
                      style={{
                        borderRadius: 8,
                        overflow: 'hidden',
                        background: '#1B2130',
                        opacity: show ? Math.min(1, sp * 1.4) : 0.16,
                        transform: show ? `translate3d(0, ${Math.round((1 - sp) * 10 * k)}px, 0)` : 'none',
                      }}
                    >
                      <div style={{ height: Math.round(56 * k), overflow: 'hidden' }}>
                        {show ? <Img src={m.img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                      </div>
                      <div style={{ padding: `${Math.round(4 * k)}px ${Math.round(6 * k)}px`, fontSize: Math.round(11 * k), color: '#CBD5E1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {m.label}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: 'auto', padding: Math.round(10 * k), borderRadius: 10, background: 'rgba(255,255,255,0.04)', fontSize: Math.round(12 * k), color: '#94A3B8', lineHeight: 1.55 }}>
                所有轨道均支持鼠标直接点选拖拽微调与 Ctrl+Z 秒撤回
              </div>
            </div>

            {/* Center 16:9 Live Preview Canvas */}
            <div style={{ background: '#090C11', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: Math.round(20 * k), gap: Math.round(14 * k), position: 'relative' }}>
              <div
                style={{
                  width: Math.round(784 * k),
                  height: Math.round(441 * k),
                  borderRadius: Math.round(12 * k),
                  overflow: 'hidden',
                  background: '#141821',
                  boxShadow: '0 20px 50px rgba(0,0,0,0.65)',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {previewImg ? (
                  <Img src={previewImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: Math.round(10 * k), color: '#64748B' }}>
                    <span style={{ fontSize: Math.round(24 * k) }}>✦</span>
                    <span style={{ fontSize: Math.round(17 * k), fontWeight: 600 }}>等待左侧反重力通过 MCP 写入轨道...</span>
                  </div>
                )}

                {/* Interactive Draggable Selection Box during 23.15s -> 24.75s */}
                {t >= 23.0 ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: `${(18 + previewCardDx * 0.14).toFixed(2)}%`,
                      top: `${(22 + previewCardDy * 0.14).toFixed(2)}%`,
                      width: '64%',
                      height: '52%',
                      borderRadius: 10,
                      border: previewDragActive ? '2.5px solid #FF7A45' : '1.5px dashed rgba(255,122,69,0.55)',
                      background: previewDragActive ? 'rgba(217,83,34,0.10)' : 'transparent',
                      pointerEvents: 'none',
                    }}
                  >
                    {previewDragActive ? (
                      <div style={{ position: 'absolute', top: -30, left: 0, padding: '3px 10px', borderRadius: 6, background: HYBRID.orange, color: '#FFFFFF', fontSize: Math.round(13 * k), fontWeight: 700, fontFamily: 'Consolas, monospace' }}>
                        位置微调 X: +{Math.round(previewCardDx)}px  Y: +{Math.round(previewCardDy)}px
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {/* Ctrl+Z Undo HUD Toast at 24.45s */}
                {undoFlash ? (
                  <div
                    style={{
                      position: 'absolute',
                      top: Math.round(18 * k),
                      right: Math.round(18 * k),
                      padding: `${Math.round(8 * k)}px ${Math.round(16 * k)}px`,
                      borderRadius: 10,
                      background: 'rgba(15,23,42,0.92)',
                      border: '1.5px solid #4ADE80',
                      color: '#4ADE80',
                      fontSize: Math.round(15 * k),
                      fontWeight: 700,
                      boxShadow: '0 10px 26px rgba(0,0,0,0.45)',
                    }}
                  >
                    ⌘ Ctrl + Z · 已一键撤回微调
                  </div>
                ) : null}
              </div>

              {/* Transport Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(18 * k), fontSize: Math.round(15 * k), fontFamily: 'Consolas, monospace', color: '#CBD5E1' }}>
                <div style={{ width: Math.round(32 * k), height: Math.round(32 * k), borderRadius: 8, background: HYBRID.orange, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(14 * k) }}>▶</div>
                <span style={{ fontWeight: 700, color: '#FFFFFF' }}>{timeStr}</span>
                <span style={{ color: '#64748B' }}>/ 03:55.50</span>
                <span style={{ padding: '2px 10px', borderRadius: 6, background: '#161B26', color: '#94A3B8', fontSize: Math.round(13 * k), fontFamily: ZH }}>轨道元素：{totalElements}</span>
              </div>
            </div>

            {/* Right Inspector Panel (live updating during MCP build & final 6s drag!) */}
            <div style={{ background: '#11151E', borderLeft: '1px solid rgba(255,255,255,0.06)', padding: Math.round(16 * k), display: 'flex', flexDirection: 'column', gap: Math.round(14 * k) }}>
              <div style={{ fontSize: Math.round(14 * k), fontWeight: 700, color: '#FF7A45' }}>● 项目与片段属性</div>
              {[
                { k: '帧率', v: '60 fps' },
                { k: '分辨率', v: '1920 × 1080' },
                { k: '字体引擎', v: '鸿蒙黑体' },
                { k: '双语字幕', v: `${subCount} 条` },
                { k: '音频轨', v: '纯人声 + 音效' },
                { k: '背景音乐', v: '已关闭' },
              ].map((row) => (
                <div key={row.k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: Math.round(13 * k), paddingBottom: Math.round(8 * k), borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ color: '#64748B' }}>{row.k}</span>
                  <span style={{ color: '#E2E8F0', fontWeight: 700 }}>{row.v}</span>
                </div>
              ))}

              {/* Live Selected Clip Telemetry (lights up during 19-25s drag!) */}
              <div style={{ marginTop: 'auto', padding: Math.round(12 * k), borderRadius: 10, background: t >= 19.0 ? 'rgba(217,83,34,0.12)' : 'rgba(255,255,255,0.04)', border: t >= 19.0 ? '1px solid rgba(255,122,69,0.45)' : '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: Math.round(6 * k) }}>
                <div style={{ fontSize: Math.round(12 * k), fontWeight: 700, color: t >= 19.0 ? '#FF7A45' : '#64748B' }}>
                  {dragClip1Active ? '正在拖动：第2幕片段' : resizeClip2Active ? '正在拉长：第4幕片段' : previewDragActive ? '正在微调：画布元素' : '实时选中参数'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: Math.round(12 * k), fontFamily: 'Consolas, monospace' }}>
                  <span style={{ color: '#94A3B8' }}>起始</span>
                  <span style={{ color: '#FFFFFF', fontWeight: 700 }}>{inspectorStartSec}s</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: Math.round(12 * k), fontFamily: 'Consolas, monospace' }}>
                  <span style={{ color: '#94A3B8' }}>时长</span>
                  <span style={{ color: '#FFFFFF', fontWeight: 700 }}>{inspectorDurSec}s</span>
                </div>
              </div>
            </div>
          </div>

          {/* ================= BOTTOM MULTI-TRACK TIMELINE (GROWS STEP BY STEP + DRAGGABLE!) ================= */}
          <div style={{ height: Math.round(344 * k), background: '#0E121A', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', flexShrink: 0, position: 'relative' }}>
            {/* Timeline Toolbar */}
            <div style={{ height: Math.round(38 * k), padding: `0 ${Math.round(18 * k)}px`, borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: Math.round(13 * k) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(18 * k), color: '#94A3B8', fontWeight: 600 }}>
                <span style={{ color: '#FFFFFF', fontWeight: 700 }}>多轨时间轴 (所见即所得)</span>
                <span>撤销</span>
                <span>重做</span>
                <span>切开</span>
                <span style={{ color: '#4ADE80' }}>吸附 ✓</span>
              </div>
              <span style={{ color: t >= 18.6 ? '#4ADE80' : '#FF7A45', fontWeight: 700 }}>
                {t >= 19.0 ? '✎ 鼠标自由拖拽片段 / 边缘拉长 / 预览微调' : t >= 18.6 ? '✓ 全片 6 幕时间轴已铺满 · 随时可微调' : t >= 3.0 ? '正在从左到右自动铺设多轨动效与字幕...' : '空时间轴 · 等待 MCP 写入'}
              </span>
            </div>

            {/* Time Ruler */}
            <div style={{ height: Math.round(24 * k), paddingLeft: Math.round(88 * k), paddingRight: Math.round(24 * k), display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: Math.round(11 * k), color: '#475569', fontFamily: 'Consolas, monospace', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              {['00:00', '00:40', '01:20', '02:00', '02:40', '03:20', '03:55'].map((tm) => (
                <span key={tm}>{tm}</span>
              ))}
            </div>

            {/* 7 Growing Tracks */}
            <div style={{ flex: 1, padding: `${Math.round(8 * k)}px ${Math.round(20 * k)}px`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative' }}>
              {/* Track 1: 动效 8 (Chapter Headers) */}
              <div style={{ display: 'flex', alignItems: 'center', height: Math.round(30 * k) }}>
                <span style={{ width: Math.round(68 * k), fontSize: Math.round(12 * k), color: '#64748B', fontWeight: 600 }}>动效 8</span>
                <div style={{ flex: 1, height: '100%', background: '#131823', borderRadius: 6, position: 'relative', display: 'flex', gap: Math.round(4 * k), padding: 2 }}>
                  {[
                    { at: 10.2, w: '14%', txt: '01 评测标准' },
                    { at: 11.0, w: '13%', txt: '02 网页黑盒' },
                    { at: 11.8, w: '18%', txt: '03 剪映平替' },
                    { at: 12.6, w: '19%', txt: '04 代码剪辑' },
                    { at: 13.5, w: '24%', txt: '05 反重力MCP' },
                    { at: 14.3, w: '12%', txt: '06 客观总结' },
                  ].map((c) => {
                    const p = fx(t, c.at, 0.45, EO);
                    return (
                      <div key={c.txt} style={{ width: c.w, height: '100%', opacity: p, transform: `scaleX(${p.toFixed(3)})`, transformOrigin: 'left', borderRadius: 5, background: '#164E63', border: '1px solid #0891B2', padding: '0 8px', display: 'flex', alignItems: 'center', fontSize: Math.round(11 * k), fontWeight: 700, color: '#CFFAFE', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        {c.txt}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Track 2: 动效 3 (Blue Acts — DRAGGABLE & RESIZABLE IN 19-23s!) */}
              <div style={{ display: 'flex', alignItems: 'center', height: Math.round(32 * k) }}>
                <span style={{ width: Math.round(68 * k), fontSize: Math.round(12 * k), color: '#64748B', fontWeight: 600 }}>动效 3</span>
                <div style={{ flex: 1, height: '100%', background: '#131823', borderRadius: 6, position: 'relative' }}>
                  {/* Draggable Clip 1: 第2幕 */}
                  {t >= 10.8 ? (
                    <div
                      style={{
                        position: 'absolute',
                        left: `calc(14% + ${Math.round(dragClip1Dx * k)}px)`,
                        top: 2,
                        bottom: 2,
                        width: `${(16 * fx(t, 10.8, 0.5, EO)).toFixed(2)}%`,
                        borderRadius: 6,
                        background: dragClip1Active ? '#2563EB' : '#1E3A8A',
                        border: dragClip1Active ? '2px solid #FF7A45' : '1px solid #3B82F6',
                        boxShadow: dragClip1Active ? '0 0 18px rgba(255,122,69,0.55)' : 'none',
                        padding: '0 10px',
                        display: 'flex',
                        alignItems: 'center',
                        fontSize: Math.round(12 * k),
                        fontWeight: 700,
                        color: '#FFFFFF',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        zIndex: dragClip1Active ? 10 : 2,
                      }}
                    >
                      第2幕·拉完了网页黑盒
                    </div>
                  ) : null}

                  {/* Resizable Clip 2: 第4幕 */}
                  {t >= 12.2 ? (
                    <div
                      style={{
                        position: 'absolute',
                        left: '45%',
                        top: 2,
                        bottom: 2,
                        width: `calc(${(20 * fx(t, 12.2, 0.5, EO)).toFixed(2)}% + ${Math.round(resizeClip2Dw * k)}px)`,
                        borderRadius: 6,
                        background: resizeClip2Active ? '#2563EB' : '#1E3A8A',
                        border: resizeClip2Active ? '2px solid #FF7A45' : '1px solid #3B82F6',
                        boxShadow: resizeClip2Active ? '0 0 18px rgba(255,122,69,0.55)' : 'none',
                        padding: '0 10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: Math.round(12 * k),
                        fontWeight: 700,
                        color: '#FFFFFF',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        zIndex: resizeClip2Active ? 10 : 2,
                      }}
                    >
                      <span>第4幕·纯代码Remotion与Lemo模板</span>
                      {resizeClip2Active ? <span style={{ width: 4, height: '70%', borderRadius: 99, background: '#FACC15' }} /> : null}
                    </div>
                  ) : null}

                  {/* Clip 3: 第6幕 */}
                  {t >= 14.0 ? (
                    <div
                      style={{
                        position: 'absolute',
                        left: '87%',
                        top: 2,
                        bottom: 2,
                        width: `${(12 * fx(t, 14.0, 0.45, EO)).toFixed(2)}%`,
                        borderRadius: 6,
                        background: '#1E3A8A',
                        border: '1px solid #3B82F6',
                        padding: '0 8px',
                        display: 'flex',
                        alignItems: 'center',
                        fontSize: Math.round(11 * k),
                        fontWeight: 700,
                        color: '#DBEAFE',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                      }}
                    >
                      第6幕·客观总结
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Track 3: 动效 2 (Green Acts) */}
              <div style={{ display: 'flex', alignItems: 'center', height: Math.round(30 * k) }}>
                <span style={{ width: Math.round(68 * k), fontSize: Math.round(12 * k), color: '#64748B', fontWeight: 600 }}>动效 2</span>
                <div style={{ flex: 1, height: '100%', background: '#131823', borderRadius: 6, position: 'relative' }}>
                  {[
                    { at: 10.0, l: '0.5%', w: 14.5, txt: '第1幕·四套实测与三硬指标' },
                    { at: 11.4, l: '28%', w: 18, txt: '第3幕·豆包剪映与VIP特效墙' },
                    { at: 13.0, l: '63%', w: 25, txt: '第5幕·夯爆谷歌反重力+MCP工作台' },
                  ].map((c) => {
                    const p = fx(t, c.at, 0.5, EO);
                    if (p <= 0.01) return null;
                    return (
                      <div key={c.txt} style={{ position: 'absolute', left: c.l, top: 2, bottom: 2, width: `${(c.w * p).toFixed(2)}%`, borderRadius: 6, background: '#14532D', border: '1px solid #22C55E', padding: '0 10px', display: 'flex', alignItems: 'center', fontSize: Math.round(11 * k), fontWeight: 700, color: '#DCFCE7', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                        {c.txt}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Track 4: 动效 1 (Warm Limestone Background) */}
              <div style={{ display: 'flex', alignItems: 'center', height: Math.round(28 * k) }}>
                <span style={{ width: Math.round(68 * k), fontSize: Math.round(12 * k), color: '#64748B', fontWeight: 600 }}>动效 1</span>
                <div style={{ flex: 1, height: '100%', background: '#131823', borderRadius: 6, position: 'relative', overflow: 'hidden' }}>
                  {bgTrackPct > 0.5 ? (
                    <div style={{ width: `${bgTrackPct.toFixed(1)}%`, height: '100%', background: 'linear-gradient(90deg, #334155, #475569)', border: '1px solid #64748B', borderRadius: 6, padding: '0 10px', display: 'flex', alignItems: 'center', fontSize: Math.round(11 * k), fontWeight: 700, color: '#E2E8F0', whiteSpace: 'nowrap' }}>
                      方案 B 暖石灰石底图 · rk34stoneb.png (1080p 60fps)
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Track 5: 字幕 (Bilingual HarmonyOS Subtitle Chips) */}
              <div style={{ display: 'flex', alignItems: 'center', height: Math.round(26 * k) }}>
                <span style={{ width: Math.round(68 * k), fontSize: Math.round(12 * k), color: '#64748B', fontWeight: 600 }}>字幕</span>
                <div style={{ flex: 1, height: '100%', background: '#131823', borderRadius: 6, display: 'flex', gap: Math.round(5 * k), padding: 2 }}>
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        borderRadius: 4,
                        background: '#312E81',
                        border: '1px solid #6366F1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: Math.round(10 * k),
                        fontWeight: 700,
                        color: '#E0E7FF',
                        opacity: i < subChipsVisible ? 1 : 0,
                      }}
                    >
                      双语字幕 #{i + 1}
                    </div>
                  ))}
                </div>
              </div>

              {/* Track 6: 音效 (Orange SFX Chips) */}
              <div style={{ display: 'flex', alignItems: 'center', height: Math.round(24 * k) }}>
                <span style={{ width: Math.round(68 * k), fontSize: Math.round(12 * k), color: '#64748B', fontWeight: 600 }}>音效</span>
                <div style={{ flex: 1, height: '100%', background: '#131823', borderRadius: 6, display: 'flex', gap: Math.round(18 * k), padding: '2px 8px' }}>
                  {['whoosh', 'pop', 'whoosh', 'stamp', 'pop', 'whoosh', 'pop', 'stamp', 'whoosh', 'pop', 'stamp'].map((sf, i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        borderRadius: 4,
                        background: '#7C2D12',
                        border: '1px solid #F97316',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: Math.round(10 * k),
                        fontWeight: 700,
                        color: '#FFEDD5',
                        opacity: i < sfxChipsVisible ? 1 : 0,
                      }}
                    >
                      {sf}
                    </div>
                  ))}
                </div>
              </div>

              {/* Track 7: 口播原声 (Green Audio Waveform) */}
              <div style={{ display: 'flex', alignItems: 'center', height: Math.round(30 * k) }}>
                <span style={{ width: Math.round(68 * k), fontSize: Math.round(12 * k), color: '#64748B', fontWeight: 600 }}>口播原声</span>
                <div style={{ flex: 1, height: '100%', background: '#131823', borderRadius: 6, overflow: 'hidden', position: 'relative' }}>
                  {audioWavePct > 0.5 ? (
                    <div style={{ width: `${audioWavePct.toFixed(1)}%`, height: '100%', background: '#064E3B', border: '1px solid #10B981', borderRadius: 6, padding: '0 10px', display: 'flex', alignItems: 'center', gap: Math.round(4 * k), overflow: 'hidden' }}>
                      <span style={{ fontSize: Math.round(11 * k), fontWeight: 700, color: '#A7F3D0', whiteSpace: 'nowrap', marginRight: 8 }}>口播原声 · -11.9 LUFS</span>
                      <div style={{ flex: 1, height: '72%', display: 'flex', alignItems: 'center', gap: Math.round(3 * k) }}>
                        {waveHeights.map((h, i) => (
                          <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 99, background: '#34D399' }} />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Vertical Orange Playhead */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `calc(${Math.round(88 * k)}px + (100% - ${Math.round(108 * k)}px) * ${(playheadPct / 100).toFixed(4)})`,
                  width: 2,
                  background: '#FF7A45',
                  zIndex: 25,
                  pointerEvents: 'none',
                }}
              >
                <div style={{ position: 'absolute', top: -6, left: -5, width: 12, height: 12, borderRadius: 3, background: '#FF7A45' }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Global Silky 60fps Cursor guiding both Left Chat Send AND Final 6s Interactive Dragging! */}
      <SmoothCursor
        t={t}
        k={k}
        keys={[
          { t: 0.1, x: 14, y: 84 },
          { t: 2.25, x: 28.4, y: 94.0, click: true },
          { t: 3.5, x: 46, y: 50 },
          { t: 10.5, x: 56, y: 78 },
          { t: 18.8, x: 48, y: 76 },
          // Final 6s Drag 1: Grab & drag blue clip on track 动效 3
          { t: 19.35, x: 46.5, y: 79.2, click: true },
          { t: 20.35, x: 50.4, y: 79.2 },
          { t: 20.95, x: 48.4, y: 79.2 },
          // Final 6s Drag 2: Stretch right edge of 第4幕 clip
          { t: 21.25, x: 74.2, y: 79.2, click: true },
          { t: 22.55, x: 77.8, y: 79.2 },
          // Final 6s Drag 3: Drag element in preview canvas + Ctrl+Z
          { t: 23.15, x: 64.0, y: 38.0, click: true },
          { t: 24.15, x: 66.2, y: 40.0 },
          { t: 24.45, x: 66.2, y: 40.0, click: true },
        ]}
      />
    </AbsoluteFill>
  );
}
