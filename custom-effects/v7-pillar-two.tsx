import React from 'react';
import { AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlurReveal, C, ClipEnvelope, CREAM, CrossScene, EIO, EN, EO, fx, Glass, GlossyFrame, GREEN, Hi, Icon, MONO, OR2, Pill, RingGauge, SKY, WARN_FG } from './_v7kit';

export const meta = {
  name: 'v7核心二·悬浮拼图四连实演与1.8s节奏审计',
  icon: '🧩',
  seconds: 34.2,
  fields: [
    { key: 'img1', label: '拼图实证图1', type: 'image' },
    { key: 'img2', label: '拼图实证图2', type: 'image' },
    { key: 'vid1', label: '60fps动效实拍视频1', type: 'image' },
    { key: 'vid2', label: 'D1123动效实拍视频2', type: 'image' },
  ],
};

export default function V7PillarTwo({
  img1 = null,
  img2 = null,
  vid1 = null,
  vid2 = null,
  durationInFrames = 2052,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  // Exact 1-to-1 overlapping CrossScenes inside 71.70s -> 105.90s (-0.10s lead!):
  //   0.00  - 7.03s  (71.70-78.73s): 2x2 puzzle kit + live B-roll preview box gliding up at 4.23s (1:16)
  //   7.03  - 9.80s  (78.73-81.50s): "吐槽同质化就出对比卡" -> Ugly PPT mockup VS REAL PLAYING 60fps vid1!
  //   9.80  - 12.53s (81.50-84.23s): "报亮点就用大字快切" -> 3-beat rapid-fire kinetic montage with speed-lines!
  //   12.53 - 15.00s (84.23-86.70s): "快速飞入就加运动模糊" -> Real playing vid2 + img1 streaking in with speed trails!
  //   15.00 - 18.92s (86.70-90.62s): "画面元素太密直接硬切，并自动配音效" -> Clutter overload -> Flash HARD CUT + 3D sonic rings & EQ!
  //   18.92 - 26.97s (90.62-98.67s): "自动脚本检测卡节奏 / 不到两秒有新画面" -> Real Filmstrip Auto-Audit + Animated Laser Slice & B-roll Drop!
  //   26.97 - 34.20s (98.67-105.90s): Dual glossy proof stills with smooth alternating spotlight!
  const floatY = 0;

  return (
    <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k}>
      {/* SCENE 1 (0.00 - 7.03s): 2x2 PUZZLE KIT + LIVE MINI VIDEO PREVIEW STRIP */}
      <CrossScene t={t} start={0} end={7.03} k={k} noEnter>
        {(() => {
          const boxP = fx(t, 4.23, 0.52, EIO); // 75.93s: "相当于有一箱拼图去给 Neon 拼"
          const scanIdx = t < 1.2 ? 0 : t < 2.1 ? 1 : t < 3.0 ? 2 : t < 4.1 ? 3 : -1;
          return (
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 * k, transform: `translate3d(0, ${(-boxP * 44 * k).toFixed(2)}px, 0)` }}>
              <Pill icon="layers" size={20 * k}>
                核心 02 · 一箱封装好的动效拼图
              </Pill>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 * k, width: 1020 * k }}>
                {[
                  { ic: 'sliders', k: '吐槽同质化', v: '直接出双栏对比卡' },
                  { ic: 'zap', k: '口播报亮点', v: '大字快切强聚焦' },
                  { ic: 'sparkles', k: '元素快速飞入', v: '瞬时运动模糊拖影' },
                  { ic: 'mic', k: '元素过密切换', v: '干脆硬切 + 自动配音效' },
                ].map((c, idx) => {
                  const lit = scanIdx === idx || boxP > 0.4;
                  return (
                    <BlurReveal key={idx} t={t} at={0.15 + idx * 0.35} dur={0.4} k={k} y={18}>
                      <Glass r={22 * k} hi={scanIdx === idx} border={lit ? OR2 : undefined} style={{ padding: `${22 * k}px ${26 * k}px`, display: 'flex', alignItems: 'center', gap: 18 * k }}>
                        <div style={{ width: 52 * k, height: 52 * k, borderRadius: 15 * k, background: 'rgba(134,216,255,0.14)', border: '1px solid rgba(134,216,255,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Icon n={c.ic} size={26 * k} color={OR2} />
                        </div>
                        <div>
                          <div style={{ color: SKY, fontSize: 18 * k, fontWeight: 700 }}>{c.k}</div>
                          <div style={{ color: '#FFFFFF', fontSize: 26 * k, fontWeight: 700, marginTop: 4 * k }}>{c.v}</div>
                        </div>
                      </Glass>
                    </BlurReveal>
                  );
                })}
              </div>

              {/* At 75.93s ("有一箱拼图去给 Neon 拼"): Live playing preview strip rises cleanly underneath */}
              <div style={{ position: 'absolute', left: '50%', top: '100%', marginTop: 22 * k, opacity: boxP, transform: `translate3d(-50%, ${((1 - boxP) * 30 * k).toFixed(2)}px, 0) scale(${(0.92 + 0.08 * boxP).toFixed(3)})` }}>
                <Glass r={18 * k} hi border={GREEN} style={{ padding: `${10 * k}px ${18 * k}px`, display: 'flex', alignItems: 'center', gap: 18 * k, whiteSpace: 'nowrap' }}>
                  <div style={{ width: 148 * k, height: 84 * k, borderRadius: 10 * k, overflow: 'hidden', border: `1.5px solid ${GREEN}`, flexShrink: 0 }}>
                    {vid1 ? (
                      <Sequence from={Math.round(4.0 * fps)} layout="none">
                        <OffthreadVideo src={vid1} muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      </Sequence>
                    ) : img1 ? <Img src={img1} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                  </div>
                  <div>
                    <div style={{ color: GREEN, fontFamily: MONO, fontSize: 14 * k, fontWeight: 800 }}>LIVE MOTION KIT · READY FOR NEON</div>
                    <div style={{ color: '#FFFFFF', fontSize: 24 * k, fontWeight: 700, marginTop: 2 * k }}>现成一箱动效拼图 · 直接交给 Neon 拼</div>
                  </div>
                </Glass>
              </div>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 2 (7.03 - 9.80s / 1:18.7-1:21.5): REAL VISUAL CONTRAST — Dull Gray PPT VS LIVE PLAYING 60FPS VIDEO! */}
      <CrossScene t={t} start={7.03} end={9.8} k={k} fade={0.42}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 * k }}>
          {/* Left: Intentionally Boring Flat PPT Slide Mockup */}
          <BlurReveal t={t} at={7.0} dur={0.36} k={k} x={-38} y={0}>
            <div style={{ width: 520 * k, borderRadius: 22 * k, background: '#EDF1F6', border: '3px solid rgba(255,107,91,0.75)', boxShadow: `0 ${26 * k}px ${60 * k}px rgba(4,14,38,0.45)`, overflow: 'hidden' }}>
              <div style={{ height: 54 * k, background: '#2E6BD9', padding: `0 ${20 * k}px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: '#fff', fontSize: 20 * k, fontWeight: 700 }}>AI 剪辑的三大优势（PPT味）</span>
                <Pill red icon="x" size={14 * k}>秒划</Pill>
              </div>
              <div style={{ height: 274 * k, padding: `${24 * k}px ${28 * k}px`, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16 * k, color: '#2B3A4E', fontSize: 24 * k, fontWeight: 700 }}>
                <div>• ① 高效便捷（千篇一律白底）</div>
                <div>• ② 智能识别（无节奏无动效）</div>
                <div>• ③ 观众 1 秒就划走</div>
              </div>
            </div>
          </BlurReveal>

          <div style={{ width: 68 * k, height: 68 * k, borderRadius: 99, background: 'linear-gradient(135deg, #DF5117, #C43B0B)', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: EN, fontSize: 26 * k, fontWeight: 800, flexShrink: 0, boxShadow: `0 0 ${24 * k}px rgba(255,122,61,0.6)` }}>
            VS
          </div>

          {/* Right: REAL LIVE PLAYING 60FPS MOTION VIDEO! */}
          <BlurReveal t={t} at={7.3} dur={0.38} k={k} x={38} y={0}>
            <GlossyFrame w={660 * k} h={372 * k} k={k} tag="双栏对比卡实拍 · 60fps 质感拉满 ✓">
              {vid1 ? (
                <Sequence from={Math.round(6.8 * fps)} layout="none">
                  <OffthreadVideo src={vid1} muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </Sequence>
              ) : img1 ? <Img src={img1} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
            </GlossyFrame>
          </BlurReveal>
        </div>
      </CrossScene>

      {/* SCENE 3 (9.80 - 12.53s / 1:21.5-1:24.2): TRUE 3-BEAT RAPID-FIRE KINETIC MONTAGE WITH SPEED LINES! */}
      <CrossScene t={t} start={9.8} end={12.53} k={k} fade={0.34} style={{ paddingBottom: 72 * k }}>
        {(() => {
          const dt = Math.max(0, t - 9.8);
          const beat = dt < 0.85 ? 0 : dt < 1.68 ? 1 : 2;
          const bT = beat === 0 ? dt : beat === 1 ? dt - 0.85 : dt - 1.68;
          const p = fx(bT, 0, 0.22, EO);
          const sc = 1.48 - 0.48 * p;
          const cfg = [
            { tag: 'BEAT 01 · 亮指标', word: '60FPS 丝滑', accent: SKY, bg: 'rgba(14,42,88,0.82)' },
            { tag: 'BEAT 02 · 强反差', word: '逐字抢拍', accent: OR2, bg: 'rgba(54,24,18,0.84)' },
            { tag: 'BEAT 03 · 爆核心', word: '大字快切', accent: GREEN, bg: 'rgba(10,34,54,0.86)' },
          ][beat];
          const rot = beat * 24 + bT * 18;
          return (
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 1380 * k, height: 560 * k }}>
              {/* Animated Radial Kinetic Speed-Lines behind the slam text! */}
              <svg width={900 * k} height={540 * k} viewBox="0 0 900 540" style={{ position: 'absolute', opacity: 0.42, transform: `rotate(${rot.toFixed(1)}deg)` }}>
                {Array.from({ length: 16 }).map((_, i) => {
                  const ang = (i * 22.5 * Math.PI) / 180;
                  const r1 = 150 + (i % 3) * 28;
                  const r2 = 410;
                  return (
                    <line
                      key={i}
                      x1={450 + Math.cos(ang) * r1}
                      y1={270 + Math.sin(ang) * r1}
                      x2={450 + Math.cos(ang) * r2}
                      y2={270 + Math.sin(ang) * r2}
                      stroke={i % 2 === 0 ? cfg.accent : '#FFFFFF'}
                      strokeWidth={i % 3 === 0 ? 4 : 2}
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>

              {/* Background Live Translucent Video Frame pulsing behind text */}
              <div style={{ position: 'absolute', width: 880 * k, height: 495 * k, borderRadius: 26 * k, overflow: 'hidden', opacity: 0.28, border: `2px solid ${cfg.accent}`, transform: `scale(${(1.06 - 0.06 * p).toFixed(4)})` }}>
                {vid2 ? (
                  <Sequence from={Math.round(9.6 * fps)} layout="none">
                    <OffthreadVideo src={vid2} muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </Sequence>
                ) : null}
              </div>

              <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 * k, transform: `scale(${sc.toFixed(3)})` }}>
                <Pill icon="zap" size={22 * k}>
                  {cfg.tag}
                </Pill>
                <div style={{ padding: `${16 * k}px ${56 * k}px`, borderRadius: 24 * k, background: cfg.bg, border: `2.5px solid ${cfg.accent}`, boxShadow: `0 ${20 * k}px ${60 * k}px rgba(4,14,38,0.58)` }}>
                  <div style={{ color: '#FFFFFF', fontSize: 138 * k, fontWeight: 800, letterSpacing: 10 * k, lineHeight: 1.08 }}>
                    {cfg.word}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 4 (12.53 - 15.00s / 1:24.2-1:26.7): REAL LIVE VIDEO + VISUAL CARDS WHIPPING IN WITH MOTION BLUR & SPEED TRAILS! */}
      <CrossScene t={t} start={12.53} end={15.0} k={k} fade={0.4}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 * k }}>
          {[
            { isVid: true, tag: '运动模糊飞入 · 落地 0px 锐利', from: -820, at: 0.02, color: OR2 },
            { isVid: false, tag: '60fps 惯性定格 · 拒绝生硬平移', from: 820, at: 0.48, color: SKY },
          ].map((item, idx) => {
            const dt = t - 12.53 - item.at;
            const p = fx(Math.max(0, dt), 0, 0.3, EO);
            const x = (1 - p) * item.from * k;
            const blur = p < 0.9 ? (1 - p) * 20 * k : 0;
            const trailOp = p > 0.05 && p < 0.85 ? (1 - p) * 0.85 : 0;
            return (
              <div key={idx} style={{ position: 'relative', opacity: dt < 0 ? 0 : p, transform: `translate3d(${x.toFixed(2)}px, 0, 0)` }}>
                {/* Directional Speed Streaks visible during flight! */}
                {trailOp > 0.05 ? (
                  <div style={{ position: 'absolute', top: '20%', bottom: '20%', left: idx === 0 ? -140 * k : undefined, right: idx === 1 ? -140 * k : undefined, width: 150 * k, opacity: trailOp, display: 'flex', flexDirection: 'column', justifyContent: 'space-around' }}>
                    {[0, 1, 2, 3].map((li) => (
                      <div key={li} style={{ height: 4 * k, borderRadius: 99, background: `linear-gradient(${idx === 0 ? '90deg' : '270deg'}, transparent, ${item.color})` }} />
                    ))}
                  </div>
                ) : null}
                <div style={{ filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined }}>
                  <GlossyFrame w={650 * k} h={368 * k} k={k} tag={item.tag}>
                    {item.isVid && vid2 ? (
                      <Sequence from={Math.round(12.3 * fps)} layout="none">
                        <OffthreadVideo src={vid2} muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      </Sequence>
                    ) : img1 ? (
                      <Img src={img1} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    ) : null}
                  </GlossyFrame>
                </div>
              </div>
            );
          })}
        </div>
      </CrossScene>

      {/* SCENE 5 (15.00 - 18.92s / 1:26.7-1:30.6): CHAOTIC UI CLUTTER -> FLASH HARD CUT -> 3D SONIC RINGS + EQ VISUALIZER! */}
      <CrossScene t={t} start={15.0} end={18.92} k={k} fade={0.42}>
        {(() => {
          const dt = Math.max(0, t - 15.0);
          const cut = dt >= 1.48;
          const flash = cut && dt < 1.72 ? 1 - (dt - 1.48) / 0.24 : 0;
          const cutT = Math.max(0, dt - 1.48);
          return !cut ? (
            <div style={{ position: 'relative', width: 1120 * k, height: 460 * k }}>
              {[
                { x: 20, y: 15, w: 360, h: 190, rot: -4, s: '数据图表 A · 堆叠过密', at: 0.0, img: img1 },
                { x: 340, y: 0, w: 380, h: 200, rot: 3, s: '悬浮弹窗 B · 相互遮挡', at: 0.16, img: img2 },
                { x: 690, y: 35, w: 350, h: 185, rot: -3, s: '多行卡片 C · 看不清', at: 0.32 },
                { x: 140, y: 190, w: 380, h: 170, rot: 4, s: '进度条 D · 信息过载', at: 0.48 },
                { x: 480, y: 175, w: 430, h: 190, rot: -2, s: '⚠️ 画面元素太密！立即硬切', at: 0.68, warn: true },
              ].map((c, i) => {
                const p = fx(dt, c.at, 0.2, EO);
                if (p <= 0) return null;
                const wob = Math.sin(dt * 24 + i * 2) * 3 * k;
                return (
                  <Glass
                    key={i}
                    r={18 * k}
                    border={c.warn ? '#FF5A4D' : OR2}
                    style={{
                      position: 'absolute',
                      left: c.x * k,
                      top: c.y * k,
                      width: c.w * k,
                      height: c.h * k,
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      padding: `${16 * k}px ${22 * k}px`,
                      opacity: p,
                      transform: `translate3d(${wob.toFixed(1)}px, 0, 0) rotate(${c.rot}deg) scale(${(0.88 + 0.12 * p).toFixed(3)})`,
                    }}
                  >
                    {c.img ? <Img src={c.img} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 }} /> : null}
                    <div style={{ position: 'relative', zIndex: 2, color: c.warn ? '#FFE2DC' : '#fff', fontSize: 24 * k, fontWeight: 800 }}>{c.s}</div>
                  </Glass>
                );
              })}
            </div>
          ) : (
            <>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {/* Expanding Concentric Audio Ripple Rings */}
                {[0, 0.55, 1.1].map((off, ri) => {
                  const prog = ((cutT + off) % 1.65) / 1.65;
                  return (
                    <div
                      key={ri}
                      style={{
                        position: 'absolute',
                        width: (460 + prog * 560) * k,
                        height: (260 + prog * 300) * k,
                        borderRadius: 999,
                        border: `3px solid ${ri % 2 === 0 ? OR2 : SKY}`,
                        opacity: (1 - prog) * 0.65,
                      }}
                    />
                  );
                })}

                <Glass r={28 * k} hi border={OR2} style={{ position: 'relative', zIndex: 2, padding: `${34 * k}px ${56 * k}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 * k }}>
                  <div style={{ color: OR2, fontFamily: EN, fontSize: 20 * k, fontWeight: 800, letterSpacing: 2 * k }}>HARD CUT + AUTO SFX ENGINE</div>
                  <div style={{ color: '#FFFFFF', fontSize: 54 * k, fontWeight: 800 }}>干脆硬切 · 自动配音效</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 * k, height: 74 * k }}>
                    {Array.from({ length: 24 }).map((_, i) => (
                      <div key={i} style={{ width: 11 * k, height: (14 + 58 * Math.abs(Math.sin(t * 16 + i * 0.65))) * k, borderRadius: 99, background: i % 3 === 0 ? OR2 : i % 3 === 1 ? SKY : GREEN }} />
                    ))}
                  </div>
                </Glass>
              </div>
              {flash > 0 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${(flash * 0.85).toFixed(2)})` }} /> : null}
            </>
          );
        })()}
      </CrossScene>

      {/* SCENE 6 (18.92 - 26.97s / 1:30.6-1:38.7): REAL VIDEO FILMSTRIP AUTO-AUDIT + LASER SLICE & B-ROLL INSERT! */}
      <CrossScene t={t} start={18.92} end={26.97} k={k} fade={0.46}>
        {(() => {
          const dt = Math.max(0, t - 18.92);
          const sliceP = fx(dt, 3.4, 0.45, EO); // 94.02s: auto-script catches gap & drops real B-roll!
          const fixed = dt >= 3.65;
          const val = fixed ? 1.7 - ((dt - 3.65) % 1.7) * 0.4 : 2.4 - Math.min(0.6, dt * 0.16);
          const scanPct = (dt * 26) % 100;
          return (
            <div style={{ width: 1360 * k, display: 'flex', flexDirection: 'column', gap: 20 * k }}>
              {/* Top: Live Real Video Filmstrip with 4 Real Visual Clips + Animated Auto-Slice! */}
              <Glass r={24 * k} border={fixed ? GREEN : OR2} style={{ padding: `${22 * k}px ${26 * k}px`, display: 'flex', flexDirection: 'column', gap: 14 * k }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ color: '#FFFFFF', fontSize: 30 * k, fontWeight: 700 }}>
                    <Hi s="自动脚本检测时间轴：不到【两秒】必须有新画面" />
                  </div>
                  <Pill green={fixed} red={!fixed} icon={fixed ? 'check' : 'warn'} size={18 * k}>
                    {fixed ? '已自动切入补镜 · 全片 ≤ 1.8s ✓' : '检测到 2.4s 静态空档 ⚠️'}
                  </Pill>
                </div>

                {/* 4-Clip Real Filmstrip Strip */}
                <div style={{ position: 'relative', display: 'flex', gap: 14 * k, height: 176 * k }}>
                  {[
                    { ts: '00:00 · 对比卡', ok: true, isVid: false, img: img1 },
                    { ts: '00:01.6 · 实拍画面', ok: true, isVid: true, vid: vid2 },
                    { ts: fixed ? '00:03.3 · 自动补镜 ✓' : '00:03.3 · 静态 2.4s ❌', ok: fixed, isVid: fixed, vid: vid1 },
                    { ts: '00:05.0 · 切页收束', ok: true, isVid: false, img: img2 },
                  ].map((seg, i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        borderRadius: 14 * k,
                        overflow: 'hidden',
                        position: 'relative',
                        border: `2.5px solid ${seg.ok ? GREEN : '#FF5A4D'}`,
                        background: seg.ok ? 'rgba(10,24,52,0.85)' : 'rgba(180,35,24,0.38)',
                      }}
                    >
                      {seg.isVid && seg.vid ? (
                        <Sequence from={Math.round(18.7 * fps)} layout="none">
                          <OffthreadVideo src={seg.vid} muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        </Sequence>
                      ) : seg.img ? (
                        <Img src={seg.img} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 * k, color: WARN_FG }}>
                          <Icon n="warn" size={34 * k} color="#FF8A7A" />
                          <span style={{ fontSize: 18 * k, fontWeight: 800 }}>静态停滞 2.4s</span>
                        </div>
                      )}
                      <div style={{ position: 'absolute', left: 8 * k, bottom: 8 * k, padding: `${3 * k}px ${10 * k}px`, borderRadius: 7 * k, background: 'rgba(8,20,44,0.88)', color: seg.ok ? '#C8FFE0' : '#FFE2DC', fontFamily: MONO, fontSize: 13 * k, fontWeight: 800 }}>
                        {seg.ts}
                      </div>
                    </div>
                  ))}
                  {/* Sweeping White Playhead + Orange Auto-Slice Flash on Slot 3 */}
                  <div style={{ position: 'absolute', top: -6 * k, bottom: -6 * k, left: `${scanPct.toFixed(1)}%`, width: 3 * k, borderRadius: 99, background: '#FFFFFF', boxShadow: `0 0 ${14 * k}px #FFFFFF` }} />
                  {sliceP > 0 && sliceP < 0.98 ? (
                    <div style={{ position: 'absolute', left: '62%', top: -12 * k, bottom: -12 * k, width: 6 * k, borderRadius: 99, background: OR2, boxShadow: `0 0 ${26 * k}px ${OR2}`, opacity: 1 - sliceP }} />
                  ) : null}
                </div>
              </Glass>

              {/* Bottom: Compact RingGauge + Live Script Terminal */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 22 * k }}>
                <Glass r={22 * k} border={fixed ? GREEN : OR2} style={{ padding: `${16 * k}px ${28 * k}px`, display: 'flex', alignItems: 'center', gap: 20 * k }}>
                  <RingGauge pct={Math.min(1, val / 2.4)} size={120 * k} stroke={11 * k} color={fixed ? GREEN : OR2} label={`${val.toFixed(1)}s`} sub="红线＜2s" />
                  <div>
                    <div style={{ color: fixed ? GREEN : OR2, fontFamily: MONO, fontSize: 15 * k, fontWeight: 800 }}>PACING GUARD</div>
                    <div style={{ color: '#FFFFFF', fontSize: 24 * k, fontWeight: 700, marginTop: 4 * k }}>{fixed ? '绝不让观众发呆 ✓' : '自动脚本巡检中…'}</div>
                  </div>
                </Glass>

                <Glass r={22 * k} style={{ flex: 1, padding: `${18 * k}px ${26 * k}px`, fontFamily: MONO, fontSize: 16 * k, fontWeight: 700, display: 'flex', flexDirection: 'column', gap: 8 * k }}>
                  <div style={{ color: SKY }}>$ python audit_pacing.py --max-hold 2.0s</div>
                  <div style={{ color: fixed ? '#86EFAC' : '#FCA5A5' }}>
                    {fixed ? '[AUTO-FIX] 03.3s 已自动切入 60fps 实拍补镜 → 最长静态 1.7s (PASS)' : '[WARN] 03.3s 发现 2.4s 静态画面 → 正在触发自动补镜…'}
                  </div>
                </Glass>
              </div>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 7 (26.97 - 34.20s): Dual Floating Proof Stills with Smooth Alternating Spotlight Focus */}
      <CrossScene t={t} start={26.97} end={40} k={k} noExit>
        {(() => {
          const dt = Math.max(0, t - 26.97);
          const focusR = fx(dt, 3.2, 0.52, EIO);
          return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 * k }}>
              <div style={{ display: 'flex', gap: 36 * k, alignItems: 'center' }}>
                <div style={{ transform: `translate3d(0, ${floatY.toFixed(2)}px, 0) scale(${(1.03 - 0.05 * focusR).toFixed(4)})`, opacity: 1 - 0.18 * focusR }}>
                  <GlossyFrame w={770 * k} h={434 * k} k={k} tag="拼图位 #01 · 精准聚焦高亮框">
                    {img1 ? <Img src={img1} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
                  </GlossyFrame>
                </div>
                <div style={{ transform: `translate3d(0, ${(-floatY).toFixed(2)}px, 0) scale(${(0.98 + 0.05 * focusR).toFixed(4)})`, opacity: 0.82 + 0.18 * focusR }}>
                  <GlossyFrame w={770 * k} h={434 * k} k={k} tag="拼图位 #02 · 同款质感 1:1 复刻">
                    {img2 ? <Img src={img2} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
                  </GlossyFrame>
                </div>
              </div>
              <Pill green={focusR > 0.5} glass={focusR <= 0.5} icon={focusR > 0.5 ? 'check' : 'sparkles'} size={21 * k}>
                {focusR > 0.5 ? '找到对应位置的卡片就行 · 质感一模一样 ✓' : 'Neon 根本不用瞎发明特效 · 就像拼图'}
              </Pill>
            </div>
          );
        })()}
      </CrossScene>
    </ClipEnvelope>
  );
}
