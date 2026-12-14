import React from 'react';
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlurReveal, C, CartoonClaude, ClipEnvelope, CREAM, CrossScene, EIO, EO, fx, Glass, GlossyFrame, GREEN, Icon, lerp, LogoTile, MONO, OR2, Pill, SKY, ZH } from './_v7kit';

export const meta = {
  name: 'v7开场·锁住Claude与真实模板文档接MCP工作台',
  icon: '🔒',
  seconds: 11.4,
  fields: [
    { key: 'lockAt', label: '笼子落下上锁秒数', type: 'number', min: 0.2, max: 4, step: 0.1, default: 0.75 },
    { key: 'phase2At', label: '切换真实模板文档秒数', type: 'number', min: 3, max: 9, step: 0.1, default: 5.42 },
    { key: 'mcpAt', label: '说到MCP滑入工作台秒数', type: 'number', min: 6, max: 11, step: 0.1, default: 8.57 },
    { key: 'proofImg', label: '上期实证截图', type: 'image' },
    { key: 'workbenchImg', label: '工作台实拍图', type: 'image' },
  ],
};

export default function V7ClaudeLockHook({
  lockAt = 0.75,
  phase2At = 5.42,
  mcpAt = 8.57,
  proofImg = null,
  workbenchImg = null,
  durationInFrames = 684,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const lAt = Number(lockAt) || 0.75;
  const p2At = Number(phase2At) || 5.42;
  const mAt = Number(mcpAt) || 8.57;

  // Phase 1 (0.00 - 5.42s):
  //   0.00-3.20s ("不需要 Claude，照样能用谷歌 Gemini 4 Neon"): Clawd caged & padlocked -> Neon header reveals at 1.65s
  //   3.20-5.42s ("跑出这种丝滑的科技感动效"): Glossy proof frame blur-dissolves in right on cue!
  const cageDrop = fx(t, lAt, 0.36, EO);
  const locked = t >= lAt + 0.32;
  const lockShake = locked && t < lAt + 0.7 ? Math.sin((t - lAt - 0.32) * 60) * 6 * (1 - (t - lAt - 0.32) / 0.38) * k : 0;
  const switchOff = fx(t, lAt + 0.18, 0.35, EO);

  // Phase 2 (5.42 - 11.40s, overlapping CrossScene with Phase 1!):
  //   5.42-8.57s ("看完这条视频，直接获得一份通用模板"): Centered REAL 口播视频模板-TEMPLATES.md
  //   8.57-11.40s ("且搭配多轨工作台的 MCP 接口"): Pure GPU slide-left -> MCP cable pops -> Workbench glides in right!
  const splitP = fx(t, mAt, 0.6, EIO);
  const mcpIn = fx(t, mAt + 0.34, 0.32, EO);
  const docX = lerp(550, 82, splitP) * k;
  const docY = lerp(158, 192, splitP) * k;
  const docScale = lerp(1.0, 0.76, splitP);
  const wbX = (1 - splitP) * 260 * k;
  const pulse = (Math.max(0, t - mAt) * 0.9) % 1;
  const floatA = 0;

  return (
    <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k} noEnter>
      {/* SCENE 1 (0.00 - 5.42s): CLAWD CAGED + GEMINI 4 NEON TAKEOVER */}
      <CrossScene t={t} start={0} end={p2At} k={k} noEnter style={{ paddingBottom: 0 }}>
        <AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              left: 118 * k,
              top: 175 * k,
              width: 460 * k,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18 * k,
              transform: `translate3d(${lockShake.toFixed(2)}px, ${floatA.toFixed(2)}px, 0)`,
            }}
          >
            <Glass r={28 * k} border={locked ? 'rgba(255,120,110,0.58)' : 'rgba(255,154,98,0.45)'} style={{ width: 410 * k, height: 390 * k, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 * k }}>
              <div style={{ position: 'absolute', top: 18 * k, left: 22 * k, right: 22 * k, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: '#FFFFFF', fontSize: 22 * k, fontWeight: 800 }}>Claude</span>
                <div style={{ width: 64 * k, height: 32 * k, borderRadius: 99, background: locked ? 'rgba(255,90,77,0.34)' : 'rgba(61,220,132,0.85)', border: '1.5px solid rgba(255,255,255,0.45)', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: 3 * k, left: (34 - switchOff * 30) * k, width: 23 * k, height: 23 * k, borderRadius: 99, background: '#fff' }} />
                </div>
              </div>

              <div style={{ marginTop: 6 * k, opacity: locked ? 0.88 : 1 }}>
                <CartoonClaude size={196 * k} locked={locked} t={t} />
              </div>

              <div style={{ color: locked ? '#FF9A85' : CREAM, fontSize: 19 * k, fontWeight: 700, marginTop: 14 * k }}>
                {locked ? '已物理上锁 · 全程关停' : 'Claude 正在线'}
              </div>

              {cageDrop > 0 ? (
                <div style={{ position: 'absolute', inset: 0, transform: `translate3d(0, ${((1 - cageDrop) * -390 * k).toFixed(2)}px, 0)` }}>
                  <svg width="100%" height="100%" viewBox="0 0 410 390" preserveAspectRatio="none">
                    {[62, 114, 166, 218, 270, 322, 374].map((x) => (
                      <rect key={x} x={x} y={60} width={8} height={316} rx={4} fill="rgba(185,205,230,0.44)" stroke="rgba(18,32,58,0.68)" strokeWidth="1.5" />
                    ))}
                    <rect x={28} y={56} width={354} height={13} rx={6} fill="#6F86A8" stroke="#182C4C" strokeWidth="2" />
                    <rect x={28} y={292} width={354} height={14} rx={6} fill="#6F86A8" stroke="#182C4C" strokeWidth="2" />
                  </svg>
                </div>
              ) : null}

              {locked ? (
                <div style={{ position: 'absolute', bottom: 48 * k, transform: `scale(${interpolate(t, [lAt + 0.32, lAt + 0.56], [1.7, 1], { ...C, easing: EO }).toFixed(3)})` }}>
                  <div style={{ width: 64 * k, height: 64 * k, borderRadius: 16 * k, background: 'linear-gradient(135deg, #E23B2D, #B52014)', border: '2.5px solid #fff', boxShadow: `0 ${12 * k}px ${28 * k}px rgba(180,20,10,0.58)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon n="lock" size={32 * k} color="#fff" w={2.4} />
                  </div>
                </div>
              ) : null}
            </Glass>

            <Pill red={locked} glass={!locked} icon={locked ? 'lock' : 'x'} size={22 * k}>
              {locked ? '不需要 Claude · 锁进小黑屋' : '正在关闭 Claude…'}
            </Pill>
          </div>

          <BlurReveal t={t} at={1.6} dur={0.42} k={k} x={-20} y={0} style={{ position: 'absolute', left: 590 * k, top: 375 * k, width: 110 * k, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width={104 * k} height={36 * k} viewBox="0 0 104 36">
              <line x1="4" y1="18" x2="88" y2="18" stroke={OR2} strokeWidth="3.5" strokeDasharray="8 6" />
              <path d="M80 8 L96 18 L80 28" fill="none" stroke={OR2} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </BlurReveal>

          <div style={{ position: 'absolute', left: 720 * k, top: 175 * k, width: 1080 * k, display: 'flex', flexDirection: 'column', gap: 20 * k }}>
            {/* Revealed on cue: "照样能用谷歌 Gemini 4 Neon" (~1.65s) */}
            <BlurReveal t={t} at={1.65} dur={0.45} k={k} y={24}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 * k }}>
                <LogoTile b="gemini" size={76 * k} uid="hook_gem" />
                <Glass r={18 * k} style={{ padding: `${12 * k}px ${26 * k}px`, display: 'flex', alignItems: 'center', gap: 18 * k }}>
                  <div>
                    <div style={{ color: '#FFFFFF', fontSize: 30 * k, fontWeight: 700 }}>
                      谷歌 <span style={{ color: SKY }}>Gemini 4 Neon</span> 接管
                    </div>
                    <div style={{ color: CREAM, fontSize: 18 * k, fontWeight: 700, marginTop: 2 * k }}>
                      套用通用模板 · 60fps 丝滑科技感动效直出
                    </div>
                  </div>
                  <Pill green icon="check" size={18 * k}>
                    60FPS 实测
                  </Pill>
                </Glass>
              </div>
            </BlurReveal>

            {/* Revealed right on cue: "跑出这种丝滑的科技感动效" (3.20s = 3.30 - 0.10s!) */}
            <BlurReveal t={t} at={3.2} dur={0.45} k={k} y={26}>
              <div style={{ transform: `translate3d(0, ${floatA.toFixed(2)}px, 0)` }}>
                <GlossyFrame w={920 * k} h={495 * k} k={k} tag="上期成片实录 · Gemini 4 Neon 全篇直出">
                  {proofImg ? <Img src={proofImg} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
                </GlossyFrame>
              </div>
            </BlurReveal>
          </div>
        </AbsoluteFill>
      </CrossScene>

      {/* SCENE 2 (5.42 - 11.40s): REAL 口播视频模板-TEMPLATES.md -> SLIDES LEFT ON MCP CUE (8.57s)! */}
      <CrossScene t={t} start={p2At} end={15} k={k} noExit style={{ paddingBottom: 0 }}>
        <AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 820 * k,
              transformOrigin: 'left top',
              transform: `translate3d(${docX.toFixed(2)}px, ${(docY + floatA).toFixed(2)}px, 0) scale(${docScale.toFixed(4)})`,
            }}
          >
            <Glass r={24 * k} border="rgba(195,228,255,0.34)" style={{ overflow: 'hidden' }}>
              <div style={{ height: 50 * k, padding: `0 ${22 * k}px`, background: 'rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(195,228,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 * k }}>
                  <span style={{ width: 11 * k, height: 11 * k, borderRadius: 99, background: '#FF5F56' }} />
                  <span style={{ width: 11 * k, height: 11 * k, borderRadius: 99, background: '#FFBD2E' }} />
                  <span style={{ width: 11 * k, height: 11 * k, borderRadius: 99, background: '#27C93F' }} />
                  <span style={{ color: '#FFFFFF', fontFamily: MONO, fontSize: 17 * k, fontWeight: 700, marginLeft: 8 * k }}>
                    口播视频模板-TEMPLATES.md
                  </span>
                </div>
                <span style={{ color: GREEN, fontFamily: MONO, fontSize: 15 * k, fontWeight: 700 }}>5,511 行完整源码</span>
              </div>

              <div style={{ padding: `${24 * k}px ${28 * k}px`, display: 'flex', flexDirection: 'column', gap: 16 * k }}>
                <div>
                  <div style={{ color: OR2, fontFamily: MONO, fontSize: 15 * k, fontWeight: 700 }}># 现有通用模板 ×3 + §11 Pro 级组件</div>
                  <div style={{ color: '#FFFFFF', fontSize: 28 * k, fontWeight: 700, marginTop: 6 * k }}>
                    改一个配置文件，1:1 渲染同款科技感成片
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 * k }}>
                  {[
                    { name: '模板 A · 橙色渐变', en: 'OrangeDemo', desc: '沉稳 · 缓缓道来科技解说', swatch: 'linear-gradient(135deg, #2D1810, #E86A2C)' },
                    { name: '模板 B · 黑白棋盘', en: 'CheckerDemo', desc: '快节奏 · 大字冲击拼贴', swatch: 'linear-gradient(135deg, #111318, #3A4252)' },
                    { name: '模板 C · 天空日落', en: 'SkyDemo · 本期同款', desc: '明亮通透 · 竖条纹玻璃', swatch: 'linear-gradient(135deg, #1668B8, #EC7038)', active: true },
                  ].map((tpl, idx) => (
                    <BlurReveal key={idx} t={t} at={p2At + 0.18 + idx * 0.28} dur={0.38} k={k} y={14}>
                      <div
                        style={{
                          padding: `${13 * k}px ${18 * k}px`,
                          borderRadius: 15 * k,
                          background: tpl.active ? 'rgba(255,154,98,0.14)' : 'rgba(6,18,40,0.62)',
                          border: `1.5px solid ${tpl.active ? OR2 : 'rgba(195,228,255,0.22)'}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 14 * k,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 * k }}>
                          <div style={{ width: 42 * k, height: 42 * k, borderRadius: 10 * k, background: tpl.swatch, border: '1px solid rgba(255,255,255,0.35)', flexShrink: 0 }} />
                          <div>
                            <div style={{ color: '#FFFFFF', fontSize: 20 * k, fontWeight: 700 }}>{tpl.name}</div>
                            <div style={{ color: tpl.active ? OR2 : SKY, fontFamily: MONO, fontSize: 13 * k, fontWeight: 700 }}>{tpl.en}</div>
                          </div>
                        </div>
                        <div style={{ color: CREAM, fontSize: 16 * k, fontWeight: 700 }}>{tpl.desc}</div>
                      </div>
                    </BlurReveal>
                  ))}
                </div>

                <div style={{ padding: `${12 * k}px ${16 * k}px`, borderRadius: 12 * k, background: 'rgba(6,18,40,0.68)', border: '1px solid rgba(134,216,255,0.24)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 * k }}>
                  <span style={{ color: SKY, fontFamily: MONO, fontSize: 16 * k, fontWeight: 700 }}>§11 Pro 级组件规范</span>
                  <span style={{ color: '#E8F6FF', fontSize: 16 * k, fontWeight: 700 }}>运动模糊 · 漏光转场 · 多光标 AppSim · 自动录屏质检</span>
                </div>
              </div>
            </Glass>
          </div>

          {splitP > 0.01 ? (
            <>
              <div
                style={{
                  position: 'absolute',
                  left: 720 * k,
                  top: 392 * k,
                  width: 242 * k,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 14 * k,
                  opacity: mcpIn,
                  transform: `scale(${(0.9 + 0.1 * mcpIn).toFixed(3)})`,
                }}
              >
                <div style={{ width: '100%', height: 6 * k, borderRadius: 99, background: 'rgba(255,255,255,0.24)', overflow: 'hidden', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${(pulse * 120 - 20).toFixed(2)}%`, width: '40%', background: 'linear-gradient(90deg, transparent, #FF9A62, #fff, #86D8FF, transparent)' }} />
                </div>
                <Pill icon="plug" size={21 * k}>
                  标准 MCP 接口
                </Pill>
              </div>

              <div
                style={{
                  position: 'absolute',
                  right: 88 * k,
                  top: 196 * k,
                  opacity: splitP,
                  transform: `translate3d(${wbX.toFixed(2)}px, ${(-floatA).toFixed(2)}px, 0)`,
                }}
              >
                <GlossyFrame w={840 * k} h={472 * k} k={k} tag="本地多轨工作台 · MCP 直连">
                  {workbenchImg ? <Img src={workbenchImg} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
                </GlossyFrame>
              </div>
            </>
          ) : null}

          <div style={{ position: 'absolute', left: 0, right: 0, top: 734 * k, display: 'flex', justifyContent: 'center' }}>
            <Pill glass icon={splitP > 0.4 ? 'plug' : 'sparkles'} size={22 * k}>
              {splitP > 0.4 ? (
                <>搭配 <span style={{ color: OR2 }}>本地多轨工作台</span> 标准 MCP 接口</>
              ) : (
                <>看完直接拿走现成 <span style={{ color: OR2 }}>通用视觉模板</span></>
              )}
            </Pill>
          </div>
        </AbsoluteFill>
      </CrossScene>
    </ClipEnvelope>
  );
}
