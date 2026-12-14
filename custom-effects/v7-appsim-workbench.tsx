import React from 'react';
import { AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlurReveal, C, ClipEnvelope, CREAM, CrossScene, EIO, EN, EO, fx, Glass, GlossyFrame, GREEN, Icon, lerp, LogoTile, MONO, OR2, Pill, SKY, WARN_FG } from './_v7kit';

export const meta = {
  name: 'v7第4幕·真实对话改片与多光标工作台CtrlZ',
  icon: '🎛️',
  seconds: 48.1,
  fields: [
    { key: 'workbenchImg', label: '真实对话+工作台分屏图', type: 'image' },
    { key: 'shot1', label: '自检抽帧1', type: 'image' },
    { key: 'shot2', label: '自检抽帧2', type: 'image' },
    { key: 'shot3', label: '自检抽帧3', type: 'image' },
    { key: 'dragVid', label: '真实拖轨改参录屏', type: 'image' },
  ],
};

export default function V7AppsimWorkbench({
  workbenchImg = null,
  shot1 = null,
  shot2 = null,
  shot3 = null,
  dragVid = null,
  durationInFrames = 2886,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  // 8 overlapping D1123 CrossScenes strictly synced (-0.10s lead!) to every sentence inside 175.65 -> 223.75s:
  //   0.00  - 6.85s  (2:55.6-3:02.5): 1A Real Antigravity + Workbench Split-Screen + MCP bridge at 3.78s
  //   6.85  - 9.05s  (3:02.5-3:04.7): 1B "把可视化和可编辑一次打穿" Kinetic 2-pillar slam
  //   9.05  - 14.42s (3:04.7-3:10.1): 1C "不额外浪费钱 · 只需反重力常规额度" Quota Reality Card
  //   14.42 - 27.38s (3:10.1-3:23.0): 2  Authentic Antigravity Live Typing + 4-Cursor Multi-Track Workbench AppSim
  //   27.38 - 32.75s (3:23.0-3:28.4): 3  Round 2 Camera Shutter + 3 Glossy Self-Check Frames + Green Scanner
  //   32.75 - 40.75s (3:28.4-3:36.4): 4A 100% REAL LIVE RECORDED WORKBENCH DRAG + RIGHT-PANEL SLIDER + CTRL+Z FOOTAGE!
  //   40.75 - 44.25s (3:36.4-3:39.9): 4B Real Left Chat Typing Patch + Mechanical Ctrl+Z Undo Slam
  //   44.25 - 48.10s (3:39.9-3:43.7): 4C Clean Regular Quota Summary Badge
  const floatY = 0;

  return (
    <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k}>
      {/* SCENE 1A (0.00 - 6.85s): REAL ANTIGRAVITY CHAT + WORKBENCH SPLIT-SCREEN */}
      <CrossScene t={t} start={0} end={6.85} k={k} noEnter>
        {(() => {
          const mcpIn = fx(t, 3.78, 0.52, EIO);
          const imgScale = lerp(1.03, 1.07, fx(t, 0.4, 2.8, EIO)) - lerp(0, 0.04, mcpIn);
          const imgPanX = lerp(-18, 16, mcpIn) * k;
          const pulse = (Math.max(0, t - 3.78) * 0.95) % 1;
          return (
            <div style={{ transform: `translate3d(0, ${(floatY * 0.6).toFixed(2)}px, 0)` }}>
              <GlossyFrame w={1220 * k} h={610 * k} k={k} tag="实拍工作流 · 左边反重力对话 × 右边本地多轨工作台">
                {workbenchImg ? (
                  <Img src={workbenchImg} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transform: `scale(${imgScale.toFixed(4)}) translate3d(${imgPanX.toFixed(2)}px, 0, 0)` }} />
                ) : null}

                <div style={{ position: 'absolute', left: 12 * k, top: 56 * k, width: 392 * k, bottom: 12 * k, borderRadius: 12 * k, border: `3px solid rgba(134,216,255,${(0.95 * mcpIn).toFixed(2)})`, boxShadow: `0 0 ${24 * k}px rgba(134,216,255,${(0.45 * mcpIn).toFixed(2)})`, opacity: mcpIn }}>
                  <div style={{ position: 'absolute', top: 10 * k, left: 10 * k, padding: `${5 * k}px ${12 * k}px`, borderRadius: 8 * k, background: 'rgba(10,24,52,0.92)', border: `1px solid ${SKY}`, color: SKY, fontSize: 16 * k, fontWeight: 700 }}>
                    左：反重力对话（Gemini 4 Neon）
                  </div>
                </div>

                <div style={{ position: 'absolute', left: 416 * k, top: 56 * k, right: 12 * k, bottom: 12 * k, borderRadius: 12 * k, border: '3px solid rgba(255,154,98,0.92)', boxShadow: `0 0 ${24 * k}px rgba(255,154,98,0.35)` }}>
                  <div style={{ position: 'absolute', top: 10 * k, right: 10 * k, padding: `${5 * k}px ${12 * k}px`, borderRadius: 8 * k, background: 'rgba(10,24,52,0.92)', border: `1px solid ${OR2}`, color: OR2, fontSize: 16 * k, fontWeight: 700 }}>
                    右：本地多轨动效工作台
                  </div>
                </div>

                <div style={{ position: 'absolute', left: 332 * k, top: '48%', opacity: mcpIn, transform: `translate3d(0, -50%, 0) scale(${(0.86 + 0.14 * mcpIn).toFixed(3)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 * k }}>
                  <div style={{ width: 170 * k, height: 6 * k, borderRadius: 99, background: 'rgba(255,255,255,0.28)', overflow: 'hidden', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${(pulse * 120 - 20).toFixed(1)}%`, width: '42%', background: 'linear-gradient(90deg, transparent, #FF9A62, #fff, #86D8FF, transparent)' }} />
                  </div>
                  <Pill icon="plug" size={19 * k}>标准 MCP 直连</Pill>
                </div>
              </GlossyFrame>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 1B (6.85 - 9.05s): "把可视化和可编辑一次打穿" */}
      <CrossScene t={t} start={6.85} end={9.05} k={k} fade={0.4}>
        {(() => {
          const dt = Math.max(0, t - 6.85);
          return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 * k }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 36 * k }}>
                <BlurReveal t={dt} at={0.0} dur={0.34} k={k} x={-120} y={0}>
                  <Glass r={26 * k} hi border={SKY} style={{ width: 500 * k, padding: `${36 * k}px ${42 * k}px` }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ color: SKY, fontFamily: EN, fontSize: 22 * k, fontWeight: 800 }}>01 VISUAL</span>
                      <Icon n="eye" size={32 * k} color={SKY} />
                    </div>
                    <div style={{ color: '#FFFFFF', fontSize: 56 * k, fontWeight: 800, marginTop: 10 * k }}>可视化</div>
                    <div style={{ color: CREAM, fontSize: 21 * k, fontWeight: 700, marginTop: 8 * k }}>每条轨道每一帧实时所见即所得</div>
                  </Glass>
                </BlurReveal>

                <BlurReveal t={dt} at={0.55} dur={0.3} k={k} y={0}>
                  <div style={{ color: GREEN, fontSize: 48 * k, fontWeight: 800 }}>+</div>
                </BlurReveal>

                <BlurReveal t={dt} at={0.22} dur={0.34} k={k} x={120} y={0}>
                  <Glass r={26 * k} hi border={OR2} style={{ width: 500 * k, padding: `${36 * k}px ${42 * k}px` }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ color: OR2, fontFamily: EN, fontSize: 22 * k, fontWeight: 800 }}>02 EDITABLE</span>
                      <Icon n="sliders" size={32 * k} color={OR2} />
                    </div>
                    <div style={{ color: '#FFFFFF', fontSize: 56 * k, fontWeight: 800, marginTop: 10 * k }}>可编辑</div>
                    <div style={{ color: CREAM, fontSize: 21 * k, fontWeight: 700, marginTop: 8 * k }}>鼠标拖轨或对话单改，拒绝推倒重跑</div>
                  </Glass>
                </BlurReveal>
              </div>

              <BlurReveal t={dt} at={0.65} dur={0.34} k={k} y={14}>
                <Pill green icon="check" size={28 * k}>两大死穴 · 一次彻底打穿</Pill>
              </BlurReveal>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 1C (9.05 - 14.42s): "不额外浪费钱 · 只需反重力常规额度" */}
      <CrossScene t={t} start={9.05} end={14.42} k={k}>
        {(() => {
          const dt = Math.max(0, t - 9.05);
          const strikeP = fx(dt, 0.7, 0.45, EO);
          const quotaIn = fx(dt, 2.75, 0.45, EIO);
          const barW = lerp(4, 18, fx(dt, 2.8, 2.2, EO));
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 38 * k }}>
              <Glass r={24 * k} border="rgba(255,120,110,0.42)" style={{ width: 450 * k, padding: `${32 * k}px ${36 * k}px`, position: 'relative', opacity: 1 - quotaIn * 0.28 }}>
                <Pill red icon="x" size={18 * k}>传统外接 API</Pill>
                <div style={{ color: '#FFFFFF', fontSize: 38 * k, fontWeight: 700, marginTop: 18 * k }}>额外烧高价 Token</div>
                <div style={{ color: WARN_FG, fontSize: 20 * k, fontWeight: 700, marginTop: 10 * k }}>每改一轮都在额外扣钱</div>
                <div style={{ position: 'absolute', left: 28 * k, top: '54%', width: `${(strikeP * 86).toFixed(1)}%`, height: 6 * k, borderRadius: 99, background: '#FF5A4D', transform: 'rotate(-6deg)', boxShadow: `0 0 ${14 * k}px rgba(255,90,77,0.75)` }} />
              </Glass>

              <BlurReveal t={dt} at={2.6} dur={0.35} k={k} y={0}>
                <svg width={64 * k} height={28 * k} viewBox="0 0 64 28">
                  <line x1="4" y1="14" x2="50" y2="14" stroke={GREEN} strokeWidth="3.5" strokeDasharray="6 5" />
                  <path d="M44 6 L56 14 L44 22" fill="none" stroke={GREEN} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </BlurReveal>

              <BlurReveal t={dt} at={2.75} dur={0.42} k={k} x={28} y={0}>
                <Glass r={26 * k} hi border={GREEN} style={{ width: 650 * k, padding: `${34 * k}px ${38 * k}px`, display: 'flex', flexDirection: 'column', gap: 18 * k, transform: `translate3d(0, ${(floatY * 0.5).toFixed(2)}px, 0)` }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 * k }}>
                      <LogoTile b="gemini" size={58 * k} uid="quota_g" />
                      <div>
                        <div style={{ color: GREEN, fontFamily: MONO, fontSize: 16 * k, fontWeight: 800 }}>ANTIGRAVITY · REGULAR QUOTA</div>
                        <div style={{ color: '#FFFFFF', fontSize: 34 * k, fontWeight: 800 }}>只需反重力常规额度</div>
                      </div>
                    </div>
                    <Pill green icon="check" size={18 * k}>0 额外花费</Pill>
                  </div>

                  <div style={{ padding: `${14 * k}px ${18 * k}px`, borderRadius: 14 * k, background: 'rgba(6,18,40,0.76)', border: '1px solid rgba(134,216,255,0.28)', display: 'flex', flexDirection: 'column', gap: 10 * k }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: MONO, fontSize: 16 * k, fontWeight: 700 }}>
                      <span style={{ color: '#FFFFFF' }}>Gemini 4 Neon High</span>
                      <span style={{ color: GREEN }}>常规额度占用 {Math.round(barW)}% · 20.1 tok/s</span>
                    </div>
                    <div style={{ height: 10 * k, borderRadius: 99, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
                      <div style={{ width: `${barW.toFixed(1)}%`, height: '100%', borderRadius: 99, background: `linear-gradient(90deg, ${SKY}, ${GREEN})` }} />
                    </div>
                  </div>
                </Glass>
              </BlurReveal>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 2 (14.42 - 27.38s): AUTHENTIC ANTIGRAVITY LIVE TYPING + 4-CURSOR LIVE WORKBENCH */}
      <CrossScene t={t} start={14.42} end={27.38} k={k} style={{ paddingBottom: 62 * k }}>
        {(() => {
          const dt = Math.max(0, t - 14.42);
          const camX = dt < 4.5 ? lerp(0, 18, fx(dt, 0.4, 1.0, EIO)) : dt < 8.5 ? lerp(18, -14, fx(dt, 4.5, 1.0, EIO)) : lerp(-14, 0, fx(dt, 8.5, 1.0, EIO));
          const promptFull = '按通用模板，通过 MCP 把字幕、动效和音效铺到多轨工作台';
          const typedLen = Math.min(promptFull.length, Math.floor(interpolate(dt, [0.25, 2.2], [0, promptFull.length], C)));
          const isTyping = dt >= 0.25 && dt < 2.3;
          const sent = dt >= 2.3;
          const activeShot = dt < 4.8 ? (shot1 || workbenchImg) : dt < 8.8 ? (shot2 || shot1) : (shot3 || shot1);
          const activeTs = dt < 4.8 ? '00:12.40' : dt < 8.8 ? '01:08.15' : '03:02.00';
          const playheadPct = interpolate(dt, [0.5, 12.2], [4, 96], C);
          const cursors = [
            { name: 'MCP · 字幕轨', color: '#FF9A62', x: 560 + Math.sin(dt * 2.1) * 230, y: 472 + Math.cos(dt * 1.9) * 14, at: 2.5 },
            { name: 'MCP · 动效模板', color: '#C08CFF', x: 860 + Math.cos(dt * 2.4) * 260, y: 394 + Math.sin(dt * 2.0) * 14, at: 3.4 },
            { name: 'MCP · 画面轨', color: '#4CC2FF', x: 1020 + Math.sin(dt * 1.8) * 200, y: 434 + Math.cos(dt * 2.2) * 14, at: 4.3 },
            { name: 'MCP · 音效轨', color: '#3DDC84', x: 740 + Math.cos(dt * 2.6) * 270, y: 514 + Math.sin(dt * 2.1) * 12, at: 5.2 },
          ];
          return (
            <div style={{ width: 1520 * k, height: 646 * k, borderRadius: 22 * k, background: 'linear-gradient(155deg, rgba(14,32,62,0.95), rgba(8,18,38,0.98))', border: '1.5px solid rgba(195,228,255,0.36)', boxShadow: `0 ${36 * k}px ${86 * k}px rgba(4,12,30,0.58)`, overflow: 'hidden', position: 'relative', display: 'flex', transform: `translate3d(${(camX * k).toFixed(2)}px, 0, 0)` }}>
              <div style={{ width: 495 * k, background: 'linear-gradient(180deg, #F8FAFD 0%, #EDF3FA 100%)', borderRight: '2px solid rgba(134,216,255,0.35)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: `${16 * k}px ${18 * k}px` }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 * k }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 10 * k, borderBottom: '1px solid #D7E2EF' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 * k }}>
                      <LogoTile b="gemini" size={28 * k} uid="chat_g" />
                      <span style={{ color: '#142642', fontSize: 17 * k, fontWeight: 800 }}>Antigravity · 对话剪片</span>
                    </div>
                    <span style={{ padding: `${3 * k}px ${9 * k}px`, borderRadius: 99, background: '#E5F2FF', color: '#1B66B8', fontFamily: MONO, fontSize: 12 * k, fontWeight: 800 }}>ROUND 1</span>
                  </div>

                  <div style={{ alignSelf: 'flex-end', maxWidth: '92%', padding: `${11 * k}px ${14 * k}px`, borderRadius: 14 * k, background: '#FFFFFF', border: '1px solid #CFDCEB', boxShadow: '0 4px 12px rgba(15,35,70,0.06)', color: '#182A44', fontSize: 16 * k, fontWeight: 700, lineHeight: 1.45 }}>
                    {promptFull.slice(0, typedLen)}
                    {isTyping && Math.floor(dt * 8) % 2 === 0 ? <span style={{ color: '#2563EB' }}>|</span> : null}
                  </div>

                  {sent ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 * k, marginTop: 4 * k }}>
                      <div style={{ color: '#4B6584', fontSize: 13 * k, fontWeight: 700 }}>Gemini 4 Neon 正在通过 MCP 调用工作台…</div>
                      {[
                        { tool: 'apply_patch', desc: '铺好 77 条逐字对齐双语字幕', at: 2.4 },
                        { tool: 'write_custom_effect', desc: '写入 60fps 悬浮玻璃动效组件', at: 4.0 },
                        { tool: 'auto_sfx', desc: '自动匹配 16 处转场与重点音效', at: 5.6 },
                        { tool: 'vite build', desc: '右边多轨工作台实时刷新预览', at: 7.2 },
                      ].map((st, i) => {
                        const done = dt >= st.at + 1.1;
                        return (
                          <BlurReveal key={i} t={dt} at={st.at} dur={0.32} k={k} y={10}>
                            <div style={{ padding: `${9 * k}px ${12 * k}px`, borderRadius: 10 * k, background: done ? '#EAFBF1' : '#FFF4EC', border: `1px solid ${done ? '#3DDC84' : '#FF9A62'}`, display: 'flex', alignItems: 'center', gap: 9 * k }}>
                              <Icon n={done ? 'check' : 'zap'} size={15 * k} color={done ? '#15944E' : '#DF5117'} />
                              <div style={{ flex: 1 }}>
                                <div style={{ color: done ? '#117A40' : '#C43B0B', fontFamily: MONO, fontSize: 12 * k, fontWeight: 800 }}>{st.tool}</div>
                                <div style={{ color: '#1B2E4B', fontSize: 14 * k, fontWeight: 700 }}>{st.desc}</div>
                              </div>
                            </div>
                          </BlurReveal>
                        );
                      })}
                    </div>
                  ) : null}
                </div>

                <div style={{ padding: `${10 * k}px ${12 * k}px`, borderRadius: 12 * k, background: '#FFFFFF', border: '1px solid #D0DCEB', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ color: '#334E68', fontFamily: MONO, fontSize: 13 * k, fontWeight: 700 }}>Gemini 4 Neon High · 常规额度</span>
                  <span style={{ padding: `${3 * k}px ${10 * k}px`, borderRadius: 99, background: '#2563EB', color: '#fff', fontSize: 12 * k, fontWeight: 700 }}>MCP 已连接</span>
                </div>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
                <div style={{ height: 44 * k, padding: `0 ${18 * k}px`, background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(195,228,255,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ color: '#FFFFFF', fontSize: 16 * k, fontWeight: 700 }}>李谢谢动效工作台 · 实时所见即所得</span>
                  <span style={{ color: GREEN, fontFamily: MONO, fontSize: 14 * k, fontWeight: 800 }}>PLAYHEAD {activeTs} · 60FPS</span>
                </div>

                <div style={{ height: 326 * k, padding: `${14 * k}px ${22 * k}px`, borderBottom: '1px solid rgba(195,228,255,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: 540 * k, height: 296 * k, borderRadius: 12 * k, overflow: 'hidden', border: '1.5px solid rgba(195,228,255,0.36)', position: 'relative', boxShadow: `0 ${14 * k}px ${36 * k}px rgba(0,0,0,0.45)` }}>
                    {activeShot ? <Img src={activeShot} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
                    <div style={{ position: 'absolute', left: 10 * k, top: 10 * k, padding: `${3 * k}px ${10 * k}px`, borderRadius: 7 * k, background: 'rgba(10,24,52,0.88)', color: OR2, fontFamily: MONO, fontSize: 13 * k, fontWeight: 700 }}>LIVE PREVIEW</div>
                    <div style={{ position: 'absolute', right: 10 * k, top: 10 * k, padding: `${3 * k}px ${10 * k}px`, borderRadius: 7 * k, background: 'rgba(10,24,52,0.88)', color: GREEN, fontFamily: MONO, fontSize: 13 * k, fontWeight: 700 }}>所见即所得 · 实时刷新</div>
                  </div>
                </div>

                <div style={{ flex: 1, padding: `${14 * k}px ${18 * k}px`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative' }}>
                  {[
                    { name: '动效轨 FX', bg: '#73546c', bd: '#c08cff', at: 3.4, clips: ['封锁Claude', '白纸跑偏', '安全区弹回', '大字快切', 'MCP实演'] },
                    { name: '画面轨 VID', bg: '#3a5573', bd: '#4cc2ff', at: 4.1, clips: ['上期60fps实录', '反重力分屏实拍', '工作台拖轨'] },
                    { name: '字幕轨 SUB', bg: '#364446', bd: '#ff9a62', at: 2.5, clips: ['双语玻璃 01', '双语玻璃 02', '双语玻璃 03', '双语玻璃 04'] },
                    { name: '音效轨 SFX', bg: '#3b6450', bd: '#3ddc84', at: 5.0, clips: ['Lock', 'Whoosh', 'Impact', 'Shutter', 'Pop'] },
                  ].map((tr, ti) => (
                    <div key={ti} style={{ display: 'flex', alignItems: 'center', gap: 10 * k }}>
                      <div style={{ width: 98 * k, color: '#B4D4F5', fontFamily: MONO, fontSize: 14 * k, fontWeight: 700 }}>{tr.name}</div>
                      <div style={{ flex: 1, height: 42 * k, borderRadius: 8 * k, background: 'rgba(255,255,255,0.04)', display: 'flex', gap: 7 * k, padding: `${4 * k}px 6px` }}>
                        {tr.clips.map((c, ci) => {
                          const p = fx(dt, tr.at + ci * 0.42, 0.35, EO);
                          return (
                            <div key={ci} style={{ flex: 1, borderRadius: 6 * k, background: tr.bg, border: `1px solid ${tr.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 13 * k, fontWeight: 700, opacity: p, transform: `translate3d(0, ${((1 - p) * 14 * k).toFixed(2)}px, 0)` }}>
                              {c}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <div style={{ position: 'absolute', top: 6 * k, bottom: 6 * k, left: `calc(${114 * k}px + ${(playheadPct * 0.85).toFixed(2)}%)`, width: 2.5 * k, background: OR2, boxShadow: `0 0 ${10 * k}px ${OR2}` }} />
                </div>
              </div>

              {cursors.map((cu, i) => {
                const p = fx(dt, cu.at, 0.4, EO);
                if (p <= 0) return null;
                return (
                  <div key={i} style={{ position: 'absolute', left: 0, top: 0, opacity: p, transform: `translate3d(${(cu.x * k).toFixed(2)}px, ${(cu.y * k).toFixed(2)}px, 0)`, display: 'flex', alignItems: 'flex-start', gap: 4 * k }}>
                    <svg width={22 * k} height={24 * k} viewBox="0 0 19 23">
                      <path d="M2 1 L2 18 L6.2 14 L9 21 L12 19.8 L9.3 13 L15 13 Z" fill={cu.color} stroke="#08142a" strokeWidth="1.5" />
                    </svg>
                    <div style={{ padding: `${3 * k}px ${10 * k}px`, borderRadius: 99, background: cu.color, color: '#08142a', fontSize: 13 * k, fontWeight: 800, whiteSpace: 'nowrap', marginTop: 12 * k }}>
                      {cu.name}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 3 (27.38 - 32.75s): ROUND 2 SHUTTER + 3 GLOSSY INSPECTION CARDS + GREEN SCANNER */}
      <CrossScene t={t} start={27.38} end={32.75} k={k}>
        {(() => {
          const dt = Math.max(0, t - 27.38);
          const flash = dt < 0.25 ? 1 - dt / 0.25 : 0;
          const items = [
            { img: shot1, ts: '00:19 抽帧', ok: '零裁边', scanAt: 0.9 },
            { img: shot2, ts: '01:06 抽帧', ok: '零压字', scanAt: 2.0 },
            { img: shot3, ts: '03:18 抽帧', ok: '60fps 锐利', scanAt: 3.1 },
          ];
          return (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 * k }}>
                <Pill icon="camera" size={22 * k}>第二轮 · 交付前自动截屏视觉自检</Pill>
                <div style={{ display: 'flex', gap: 28 * k }}>
                  {items.map((it, i) => {
                    const scanP = fx(dt, it.scanAt, 0.82, EO);
                    const scanning = dt >= it.scanAt && dt <= it.scanAt + 0.88;
                    const verified = dt >= it.scanAt + 0.68;
                    return (
                      <BlurReveal key={i} t={dt} at={0.1 + i * 0.24} dur={0.4} k={k} y={24}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 * k }}>
                          <GlossyFrame w={460 * k} h={262 * k} k={k} tag={it.ts}>
                            {it.img ? <Img src={it.img} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
                            {scanning ? <div style={{ position: 'absolute', left: 0, right: 0, top: `${(scanP * 100).toFixed(1)}%`, height: 4 * k, background: GREEN, boxShadow: `0 0 ${18 * k}px ${GREEN}` }} /> : null}
                          </GlossyFrame>
                          <Pill green={verified} glass={!verified} icon={verified ? 'check' : 'eye'} size={18 * k}>
                            {verified ? `${it.ok} · 质检通过` : '视觉自检中…'}
                          </Pill>
                        </div>
                      </BlurReveal>
                    );
                  })}
                </div>
              </div>
              {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${(flash * 0.82).toFixed(2)})` }} /> : null}
            </>
          );
        })()}
      </CrossScene>

      {/* SCENE 4A (32.75 - 40.75s / 3:28.4 - 3:36.4): 100% REAL LIVE WORKBENCH DRAG + SLIDER + CTRL+Z RECORDING! */}
      <CrossScene t={t} start={32.75} end={40.75} k={k} style={{ paddingBottom: 62 * k }}>
        {(() => {
          const dt = Math.max(0, t - 32.75);
          const stageLabel =
            dt < 2.2
              ? '实拍验收 · 点选时间轴片段，可编辑优势立现'
              : dt < 5.0
                ? '实拍操作 · 鼠标直接拖轨微调，不用推倒重跑'
                : '实拍操作 · 右侧滑块实时改参数，所见即所得 ✓';
          return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 * k, transform: `translate3d(0, ${(floatY * 0.5).toFixed(2)}px, 0)` }}>
              <GlossyFrame w={1160 * k} h={652 * k} k={k} tag="100% 真实操作录屏 · 李谢谢动效工作台实拍">
                {dragVid ? (
                  <Sequence from={Math.round(32.52 * fps)} layout="none">
                    <OffthreadVideo src={dragVid} muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </Sequence>
                ) : workbenchImg ? (
                  <Img src={workbenchImg} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                ) : null}

                {/* Subtle Live Status Pill pinned cleanly at top-right */}
                <div style={{ position: 'absolute', right: 16 * k, top: 14 * k }}>
                  <Pill green={dt >= 5.0} icon={dt >= 5.0 ? 'check' : 'sliders'} size={17 * k}>
                    {stageLabel}
                  </Pill>
                </div>
              </GlossyFrame>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 4B (40.75 - 44.25s): REAL LEFT CHAT TYPING PATCH + MECHANICAL CTRL+Z UNDO */}
      <CrossScene t={t} start={40.75} end={44.25} k={k} fade={0.42}>
        {(() => {
          const dt = Math.max(0, t - 40.75);
          const msg = '这个往上移动加个丝滑移动动效，只改这一段';
          const typed = Math.min(msg.length, Math.floor(interpolate(dt, [0.1, 1.35], [0, msg.length], C)));
          const replied = dt >= 1.45;
          const pressed = dt >= 2.05 && dt <= 2.95;
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 36 * k }}>
              <div style={{ width: 640 * k, borderRadius: 24 * k, background: 'linear-gradient(180deg, #F8FAFD 0%, #EAF1F9 100%)', boxShadow: `0 ${32 * k}px ${74 * k}px rgba(4,14,38,0.52)`, padding: `${24 * k}px ${28 * k}px`, display: 'flex', flexDirection: 'column', gap: 16 * k }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #D5E0ED', paddingBottom: 12 * k }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 * k }}>
                    <LogoTile b="gemini" size={32 * k} uid="patch_g" />
                    <span style={{ color: '#142642', fontSize: 20 * k, fontWeight: 800 }}>左边发一句 · 单改这一段</span>
                  </div>
                  <span style={{ color: '#1B66B8', fontFamily: MONO, fontSize: 14 * k, fontWeight: 800 }}>LOCAL PATCH</span>
                </div>

                <div style={{ alignSelf: 'flex-end', padding: `${14 * k}px ${18 * k}px`, borderRadius: 16 * k, background: '#FFFFFF', border: '1.5px solid #2563EB', color: '#142642', fontSize: 22 * k, fontWeight: 700, minHeight: 62 * k }}>
                  “{msg.slice(0, typed)}”
                  {dt < 1.4 && Math.floor(dt * 10) % 2 === 0 ? <span style={{ color: '#2563EB' }}>|</span> : null}
                </div>

                <div style={{ padding: `${14 * k}px ${18 * k}px`, borderRadius: 14 * k, background: '#EAFBF1', border: '1.5px solid #3DDC84', color: '#10763D', fontSize: 19 * k, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 * k, opacity: replied ? 1 : 0.15 }}>
                  <Icon n="check" size={20 * k} color="#15944E" />
                  <span>已仅局部微调当前 1 段 · 其余 9 段零改动</span>
                </div>
              </div>

              <BlurReveal t={dt} at={1.55} dur={0.36} k={k} x={24} y={0}>
                <Glass r={26 * k} hi={pressed} border={pressed ? OR2 : SKY} style={{ width: 520 * k, height: 280 * k, padding: `${28 * k}px ${32 * k}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 * k }}>
                  <div style={{ color: pressed ? OR2 : SKY, fontSize: 22 * k, fontWeight: 700 }}>
                    {pressed ? '已一键撤回 · 瞬间还原上一版' : '改完不满意怎么办？'}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 * k }}>
                    {['Ctrl', '+', 'Z'].map((key, idx) =>
                      key === '+' ? (
                        <span key={idx} style={{ color: OR2, fontSize: 34 * k, fontWeight: 800 }}>+</span>
                      ) : (
                        <div key={idx} style={{ padding: `${14 * k}px ${28 * k}px`, borderRadius: 14 * k, background: pressed ? 'linear-gradient(135deg, #DF5117, #C43B0B)' : 'linear-gradient(180deg, #27487A, #142C52)', border: '2px solid rgba(255,255,255,0.52)', boxShadow: pressed ? 'none' : `0 ${7 * k}px 0 #091730`, transform: `translate3d(0, ${(pressed ? 6 : 0) * k}px, 0)`, color: '#fff', fontFamily: MONO, fontSize: 32 * k, fontWeight: 800 }}>
                          {key}
                        </div>
                      ),
                    )}
                  </div>
                  <Pill green={pressed} glass={!pressed} icon="check" size={19 * k}>
                    {pressed ? '零风险撤回完成' : '直接撤回 · 绝不翻车'}
                  </Pill>
                </Glass>
              </BlurReveal>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 4C (44.25 - 48.10s): "全程只消耗反重力常规额度，不额外烧 Token" */}
      <CrossScene t={t} start={44.25} end={54} k={k} noExit>
        <Glass r={28 * k} hi border={GREEN} style={{ width: 920 * k, padding: `${38 * k}px ${48 * k}px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', transform: `translate3d(0, ${floatY.toFixed(2)}px, 0)` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 * k }}>
            <LogoTile b="gemini" size={88 * k} glow={1.2} uid="sum_g" />
            <div>
              <div style={{ color: GREEN, fontFamily: MONO, fontSize: 18 * k, fontWeight: 800 }}>REGULAR QUOTA ONLY · ZERO EXTRA API</div>
              <div style={{ color: '#FFFFFF', fontSize: 40 * k, fontWeight: 800, marginTop: 6 * k }}>全程仅用反重力常规额度</div>
              <div style={{ color: CREAM, fontSize: 21 * k, fontWeight: 700, marginTop: 6 * k }}>不额外烧高价 API Token · 改再多轮也不心疼</div>
            </div>
          </div>
          <Pill green icon="check" size={24 * k}>0 额外消耗</Pill>
        </Glass>
      </CrossScene>
    </ClipEnvelope>
  );
}
