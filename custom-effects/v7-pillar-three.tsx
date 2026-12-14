import React from 'react';
import { Img, interpolate, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlurReveal, C, ClipEnvelope, CREAM, CrossScene, EN, EO, fx, Glass, GlossyFrame, GREEN, Hi, Icon, MONO, OR2, Pill, SKY, WARN_FG } from './_v7kit';

export const meta = {
  name: 'v7核心三·抢拍对比波形与激光脱敏录屏',
  icon: '⚡',
  seconds: 35.25,
  fields: [
    { key: 'screenImg', label: '本地操作实拍图', type: 'image' },
    { key: 'recVid', label: '同步录屏实拍视频', type: 'image' },
    { key: 'demoVid', label: '抢拍演示实拍视频', type: 'image' },
  ],
};

export default function V7PillarThree({
  screenImg = null,
  recVid = null,
  demoVid = null,
  durationInFrames = 2115,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  // Exact 1-to-1 overlapping CrossScenes inside 105.90s -> 141.15s (1:45.9 -> 2:21.1):
  //   0.00  - 5.02s  (1:45.9-1:50.9): Animated Audio-to-Keyframe Magnet + LIVE PLAYING recVid AUTO-REC monitor!
  //   5.02  - 9.07s  (1:50.9-1:55.0): Animated Mouth-Wave -> Red Lag Stopwatch (+0.45s) -> Sluggish Late Video Popup!
  //   9.07  - 13.42s (1:55.0-1:59.3): Live Scrolling Audio Waveform + Cyan Laser Slicer dropping millisecond tags!
  //   13.42 - 19.58s (1:59.3-2:05.5): Live Playing demoVid Monitor with -0.10s Reticle Snap AHEAD of Waveform Peak!
  //   19.58 - 24.63s (2:05.5-2:10.5): Animated Neural Signal Race (Eye Photon vs Ear Photon colliding at Brain Sync Core!)
  //   24.63 - 35.25s (2:10.5-2:21.1): Pulsing REC Monitor -> Green Laser Privacy Blur -> True Material!

  return (
    <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k}>
      {/* SCENE 1 (0.00 - 5.02s / 1:46-1:51): ANIMATED MAGNET SYNC + LIVE PLAYING AUTO-REC MONITOR */}
      <CrossScene t={t} start={0} end={5.02} k={k} noEnter>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 * k }}>
          <Pill icon="clock" size={21 * k}>
            核心 03 · 提前做好的两大同步底座
          </Pill>
          <div style={{ display: 'flex', alignItems: 'center', gap: 32 * k }}>
            {/* Left: Animated Live Waveform Snapping to Keyframes */}
            <BlurReveal t={t} at={0.15} dur={0.4} k={k} x={-26} y={0}>
              <Glass r={24 * k} hi border={OR2} style={{ width: 560 * k, height: 340 * k, padding: `${26 * k}px ${30 * k}px`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: OR2, fontFamily: EN, fontSize: 26 * k, fontWeight: 800 }}>01 · 逐字时间戳抢拍</span>
                  <Pill size={15 * k}>-0.10s</Pill>
                </div>
                {/* Animated Audio Peaks + Snapping Orange Diamonds */}
                <div style={{ height: 140 * k, borderRadius: 14 * k, background: 'rgba(6,18,40,0.74)', border: '1px solid rgba(195,228,255,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: `0 ${18 * k}px`, position: 'relative' }}>
                  {Array.from({ length: 22 }).map((_, i) => {
                    const h = 22 + 74 * Math.abs(Math.sin(t * 4.5 + i * 0.55));
                    const isPeak = i === 5 || i === 12 || i === 18;
                    return (
                      <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 * k }}>
                        {isPeak ? <div style={{ width: 12 * k, height: 12 * k, background: OR2, transform: 'rotate(45deg)', boxShadow: `0 0 ${12 * k}px ${OR2}` }} /> : null}
                        <div style={{ width: 8 * k, height: (h * 0.85) * k, borderRadius: 99, background: isPeak ? OR2 : SKY }} />
                      </div>
                    );
                  })}
                </div>
                <div style={{ color: CREAM, fontSize: 19 * k, fontWeight: 700 }}>语音识别精确到每个字，画面提前 0.1s 抢拍弹出</div>
              </Glass>
            </BlurReveal>

            {/* Right: REAL LIVE PLAYING WORKBENCH AUTO-REC MONITOR! */}
            <BlurReveal t={t} at={2.1} dur={0.42} k={k} x={26} y={0}>
              <GlossyFrame w={600 * k} h={340 * k} k={k} tag="02 · 后台按配音同步录屏 (REC ●)">
                {recVid ? (
                  <Sequence from={Math.round(1.9 * fps)} layout="none">
                    <OffthreadVideo src={recVid} muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </Sequence>
                ) : screenImg ? <Img src={screenImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
              </GlossyFrame>
            </BlurReveal>
          </div>
        </div>
      </CrossScene>

      {/* SCENE 2 (5.02 - 9.07s / 1:51-1:55): ANIMATED VOICE WAVE -> RED LAG STOPWATCH (+0.45s) -> SLUGGISH LATE POPUP */}
      <CrossScene t={t} start={5.02} end={9.07} k={k}>
        {(() => {
          const dt = Math.max(0, t - 5.02);
          const loop = dt % 2.1;
          const spoken = loop >= 0.1 && loop < 0.85;
          const lagVal = loop < 0.85 ? 0 : Math.min(0.45, (loop - 0.85) * 0.9);
          const late = loop >= 1.35;
          const latePop = late ? fx(loop - 1.35, 0, 0.25, EO) : 0;
          return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 * k }}>
              <Pill red icon="clock" size={20 * k}>
                反面演示 · 为什么 AI 剪片总觉得迟钝？
              </Pill>
              <div style={{ display: 'flex', alignItems: 'center', gap: 28 * k }}>
                {/* Left: Pulsing Voice Speaking */}
                <Glass r={24 * k} hi={spoken} border={spoken ? SKY : undefined} style={{ width: 340 * k, height: 290 * k, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 * k }}>
                  <div style={{ position: 'relative', width: 92 * k, height: 92 * k, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {spoken ? (
                      <div style={{ position: 'absolute', inset: -14 * k, borderRadius: 99, border: `3px solid ${SKY}`, opacity: 0.7, transform: `scale(${(1 + Math.sin(dt * 18) * 0.14).toFixed(3)})` }} />
                    ) : null}
                    <div style={{ width: 78 * k, height: 78 * k, borderRadius: 99, background: spoken ? 'rgba(134,216,255,0.24)' : 'rgba(255,255,255,0.06)', border: `2px solid ${spoken ? SKY : 'rgba(255,255,255,0.2)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon n="mic" size={38 * k} color={spoken ? SKY : '#7A96B8'} />
                    </div>
                  </div>
                  <div style={{ color: spoken ? SKY : '#8CA8C8', fontSize: 19 * k, fontWeight: 700 }}>{spoken ? '正在念出关键词…' : '嘴已经说完了！'}</div>
                  <div style={{ color: '#FFFFFF', fontSize: 32 * k, fontWeight: 800 }}>“核心亮点”</div>
                </Glass>

                {/* Center: Ticking Red Lag Stopwatch */}
                <div style={{ width: 170 * k, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 * k }}>
                  <div style={{ padding: `${8 * k}px ${16 * k}px`, borderRadius: 12 * k, background: 'rgba(218,54,40,0.34)', border: '1.5px solid #FF6B5B', color: WARN_FG, fontFamily: MONO, fontSize: 26 * k, fontWeight: 800 }}>
                    +{lagVal.toFixed(2)}s
                  </div>
                  <div style={{ width: '100%', height: 8 * k, borderRadius: 99, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
                    <div style={{ width: `${((lagVal / 0.45) * 100).toFixed(1)}%`, height: '100%', background: '#FF5A4D' }} />
                  </div>
                  <span style={{ color: WARN_FG, fontSize: 16 * k, fontWeight: 700 }}>画面滞后延迟</span>
                </div>

                {/* Right: Miniature Video Screen with Sluggish Late Popup */}
                <GlossyFrame w={520 * k} h={292 * k} k={k} tag={late ? '迟钝：嘴说完画面才弹 ❌' : '等待中… 画面空着'}>
                  {demoVid ? (
                    <Sequence from={Math.round(4.8 * fps)} layout="none">
                      <OffthreadVideo src={demoVid} muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', opacity: 0.45 }} />
                    </Sequence>
                  ) : null}
                  {late ? (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(180,30,20,0.28)' }}>
                      <Glass r={18 * k} border="#FF5A4D" style={{ padding: `${18 * k}px ${30 * k}px`, transform: `scale(${(0.85 + 0.15 * latePop).toFixed(3)}) rotate(-3deg)` }}>
                        <div style={{ color: '#FF9A85', fontSize: 17 * k, fontWeight: 800 }}>滞后 +0.45s 才弹出</div>
                        <div style={{ color: '#FFFFFF', fontSize: 30 * k, fontWeight: 800, marginTop: 4 * k }}>体感迟钝 · 明显拖沓</div>
                      </Glass>
                    </div>
                  ) : null}
                </GlossyFrame>
              </div>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 3 (9.07 - 13.42s / 1:55-1:59): LIVE SCROLLING AUDIO WAVEFORM + CYAN LASER SLICER DROPPING TIMESTAMPS! */}
      <CrossScene t={t} start={9.07} end={13.42} k={k}>
        {(() => {
          const dt = Math.max(0, t - 9.07);
          const laserPct = interpolate(dt, [0.15, 3.6], [4, 96], C);
          const pins = [
            { pos: 12, w: '模', ts: '115.12s' },
            { pos: 26, w: '板', ts: '115.38s' },
            { pos: 41, w: '语', ts: '116.05s' },
            { pos: 55, w: '音', ts: '116.68s' },
            { pos: 71, w: '精', ts: '117.70s', hi: true },
            { pos: 86, w: '准', ts: '118.35s', hi: true },
          ];
          return (
            <Glass r={26 * k} border={SKY} style={{ width: 1320 * k, padding: `${30 * k}px ${36 * k}px`, display: 'flex', flexDirection: 'column', gap: 22 * k }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ color: SKY, fontFamily: MONO, fontSize: 16 * k, fontWeight: 800 }}>WHISPER ASR · REAL-TIME WORD SLICING</div>
                  <div style={{ color: '#FFFFFF', fontSize: 38 * k, fontWeight: 700, marginTop: 4 * k }}>
                    <Hi s="加入【语音识别】，激光切片算出每个字的精确时间" />
                  </div>
                </div>
                <Pill icon="mic" size={20 * k}>
                  毫秒级对齐
                </Pill>
              </div>

              {/* Animated Waveform + Laser Beam + Popping Timestamp Pins */}
              <div style={{ position: 'relative', height: 220 * k, borderRadius: 18 * k, background: 'rgba(6,18,40,0.80)', border: '1px solid rgba(134,216,255,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${24 * k}px`, overflow: 'hidden' }}>
                {Array.from({ length: 46 }).map((_, i) => {
                  const pct = (i / 45) * 100;
                  const passed = pct <= laserPct;
                  const amp = 18 + 68 * Math.abs(Math.sin(i * 0.58 + t * 4.8)) * (i % 7 === 0 ? 1.25 : 0.78);
                  return (
                    <div
                      key={i}
                      style={{
                        width: 9 * k,
                        height: `${Math.min(82, amp).toFixed(1)}%`,
                        borderRadius: 99,
                        background: passed ? (pct > 65 ? OR2 : SKY) : 'rgba(134,216,255,0.20)',
                      }}
                    />
                  );
                })}

                {/* Popping Word Timestamp Pins dropped right as laser passes! */}
                {pins.map((pin, idx) => {
                  const hit = laserPct >= pin.pos;
                  if (!hit) return null;
                  return (
                    <div
                      key={idx}
                      style={{
                        position: 'absolute',
                        left: `${pin.pos}%`,
                        top: idx % 2 === 0 ? 14 * k : undefined,
                        bottom: idx % 2 === 1 ? 14 * k : undefined,
                        transform: 'translate3d(-50%, 0, 0)',
                        padding: `${6 * k}px ${12 * k}px`,
                        borderRadius: 10 * k,
                        background: pin.hi ? 'rgba(223,81,23,0.92)' : 'rgba(12,34,74,0.94)',
                        border: `1.5px solid ${pin.hi ? '#FFE0C8' : SKY}`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8 * k,
                        boxShadow: `0 ${6 * k}px ${18 * k}px rgba(0,0,0,0.45)`,
                      }}
                    >
                      <span style={{ color: '#fff', fontSize: 22 * k, fontWeight: 800 }}>{pin.w}</span>
                      <span style={{ color: pin.hi ? '#FFE9D8' : SKY, fontFamily: MONO, fontSize: 14 * k, fontWeight: 700 }}>{pin.ts}</span>
                    </div>
                  );
                })}

                {/* Scanning Cyan Laser Beam */}
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${laserPct.toFixed(2)}%`, width: 4 * k, background: '#FFFFFF', boxShadow: `0 0 ${24 * k}px ${SKY}, 0 0 ${10 * k}px #FFFFFF` }} />
              </div>
            </Glass>
          );
        })()}
      </CrossScene>

      {/* SCENE 4 (13.42 - 19.58s / 1:59-2:05.5): LIVE VIDEO MONITOR WITH -0.10s RETICLE POPPING AHEAD OF WAVEFORM! */}
      <CrossScene t={t} start={13.42} end={19.58} k={k}>
        {(() => {
          const dt = Math.max(0, t - 13.42);
          const cyc = (dt % 2.2) / 2.2;
          const vAt = 0.34;
          const aAt = 0.48;
          const popOn = cyc >= vAt && cyc < 0.88;
          const voiceHit = cyc >= aAt && cyc < 0.88;
          const retSc = popOn ? interpolate(cyc, [vAt, vAt + 0.08], [1.22, 1.0], { ...C, easing: EO }) : 1;
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 * k, width: 1320 * k }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 28 * k }}>
                {/* Left: REAL PLAYING VIDEO MONITOR with Live Targeting Reticle snapping -0.10s early! */}
                <GlossyFrame w={680 * k} h={382 * k} k={k} tag="实拍抢拍演示 · 弹窗比嘴提前 0.1s 落位">
                  {demoVid ? (
                    <Sequence from={Math.round(13.2 * fps)} layout="none">
                      <OffthreadVideo src={demoVid} muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    </Sequence>
                  ) : null}
                  {popOn ? (
                    <div style={{ position: 'absolute', left: '16%', top: '20%', right: '16%', bottom: '22%', border: `3.5px solid ${OR2}`, borderRadius: 16 * k, boxShadow: `0 0 ${28 * k}px rgba(255,154,98,0.65)`, transform: `scale(${retSc.toFixed(3)})`, display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', padding: 12 * k }}>
                      <Pill size={17 * k}>⚡ 提前 0.10s 抢拍高亮框</Pill>
                    </div>
                  ) : null}
                </GlossyFrame>

                {/* Right: Live 2-Step Beat Counter (-0.10s -> 0.00s) */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 * k }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ color: '#FFFFFF', fontSize: 34 * k, fontWeight: 800 }}>精准抢拍法则</span>
                    <Pill size={28 * k}>-0.10s</Pill>
                  </div>

                  <Glass r={18 * k} hi={popOn && !voiceHit} border={popOn ? OR2 : undefined} style={{ padding: `${18 * k}px ${22 * k}px`, display: 'flex', alignItems: 'center', gap: 14 * k }}>
                    <div style={{ width: 40 * k, height: 40 * k, borderRadius: 10 * k, background: popOn ? '#DF5117' : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: EN, fontSize: 20 * k, fontWeight: 800 }}>1</div>
                    <div>
                      <div style={{ color: OR2, fontFamily: MONO, fontSize: 15 * k, fontWeight: 800 }}>T = -0.10s · 画面先行</div>
                      <div style={{ color: '#FFFFFF', fontSize: 22 * k, fontWeight: 700 }}>弹窗与高亮框提前落位</div>
                    </div>
                  </Glass>

                  <Glass r={18 * k} hi={voiceHit} border={voiceHit ? GREEN : undefined} style={{ padding: `${18 * k}px ${22 * k}px`, display: 'flex', alignItems: 'center', gap: 14 * k }}>
                    <div style={{ width: 40 * k, height: 40 * k, borderRadius: 10 * k, background: voiceHit ? '#15944E' : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: EN, fontSize: 20 * k, fontWeight: 800 }}>2</div>
                    <div>
                      <div style={{ color: voiceHit ? GREEN : SKY, fontFamily: MONO, fontSize: 15 * k, fontWeight: 800 }}>T = 0.00s · 语音到达</div>
                      <div style={{ color: '#FFFFFF', fontSize: 22 * k, fontWeight: 700 }}>嘴念出关键词，刚好严丝合缝 ✓</div>
                    </div>
                  </Glass>
                </div>
              </div>

              {/* Compact Synced Waveform Bar underneath */}
              <div style={{ position: 'relative', height: 74 * k, borderRadius: 14 * k, background: 'rgba(6,18,40,0.80)', border: '1px solid rgba(195,228,255,0.24)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${22 * k}px`, overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${vAt * 100}%`, width: 3 * k, background: OR2 }} />
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${aAt * 100}%`, width: 3 * k, background: SKY }} />
                {Array.from({ length: 48 }).map((_, i) => {
                  const pos = i / 47;
                  const amp = 22 + 56 * Math.abs(Math.sin(i * 0.6 + t * 4.5));
                  return <div key={i} style={{ width: 8 * k, height: `${amp.toFixed(1)}%`, borderRadius: 99, background: pos >= vAt && pos <= aAt ? OR2 : pos <= cyc ? SKY : 'rgba(134,216,255,0.22)' }} />;
                })}
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${(cyc * 100).toFixed(2)}%`, width: 3 * k, background: '#fff' }} />
              </div>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 5 (19.58 - 24.63s / 2:05.5-2:10.5): ANIMATED NEURAL SIGNAL RACE TO BRAIN SYNC CORE! */}
      <CrossScene t={t} start={19.58} end={24.63} k={k}>
        {(() => {
          const dt = Math.max(0, t - 19.58);
          const cyc = (dt % 2.4) / 2.4;
          // Eye launches earlier (0.10) on slower path; Ear launches later (0.28) on faster path -> BOTH arrive at 0.78!
          const eyeU = interpolate(cyc, [0.1, 0.78], [0, 1], C);
          const earU = interpolate(cyc, [0.28, 0.78], [0, 1], C);
          const hit = cyc >= 0.76;
          const ripple = hit ? interpolate(cyc, [0.76, 1.0], [0, 1], C) : 0;

          // Bezier curve positions for Eye (top curve -> center right) & Ear (bottom curve -> center right)
          const eyeX = 240 + eyeU * 620;
          const eyeY = 90 + (eyeU * eyeU) * 75;
          const earX = 240 + earU * 620;
          const earY = 240 - (earU * earU) * 75;

          return (
            <Glass r={28 * k} hi={hit} border={hit ? GREEN : SKY} style={{ width: 1280 * k, padding: `${30 * k}px ${38 * k}px`, display: 'flex', flexDirection: 'column', gap: 18 * k }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ color: '#FFFFFF', fontSize: 38 * k, fontWeight: 700 }}>
                  <Hi s="人眼反应比耳朵慢，微微【抢半拍】才同步" />
                </div>
                <Pill green={hit} glass={!hit} icon="check" size={20 * k}>
                  {hit ? '同时抵达大脑 · 体感最舒服 ✓' : '神经信号同步测算中'}
                </Pill>
              </div>

              {/* Animated SVG Neural Highway */}
              <div style={{ position: 'relative', height: 330 * k, borderRadius: 20 * k, background: 'rgba(6,18,40,0.78)', border: '1px solid rgba(195,228,255,0.22)', overflow: 'hidden' }}>
                <svg width="100%" height="100%" viewBox="0 0 1200 330">
                  {/* Top Neural Track (Eye - Orange) */}
                  <path d="M 240 90 Q 560 90 860 165" fill="none" stroke="rgba(255,154,98,0.34)" strokeWidth="8" strokeLinecap="round" />
                  {/* Bottom Neural Track (Ear - Cyan) */}
                  <path d="M 240 240 Q 560 240 860 165" fill="none" stroke="rgba(134,216,255,0.34)" strokeWidth="8" strokeLinecap="round" />

                  {/* Flying Orange Visual Photon */}
                  {cyc >= 0.1 && cyc <= 0.85 ? (
                    <g>
                      <circle cx={eyeX} cy={eyeY} r="20" fill="rgba(255,154,98,0.32)" />
                      <circle cx={eyeX} cy={eyeY} r="10" fill={OR2} stroke="#fff" strokeWidth="2.5" />
                    </g>
                  ) : null}

                  {/* Flying Cyan Audio Photon */}
                  {cyc >= 0.28 && cyc <= 0.85 ? (
                    <g>
                      <circle cx={earX} cy={earY} r="20" fill="rgba(134,216,255,0.32)" />
                      <circle cx={earX} cy={earY} r="10" fill={SKY} stroke="#fff" strokeWidth="2.5" />
                    </g>
                  ) : null}

                  {/* Brain Sync Core Shockwave */}
                  {hit ? (
                    <>
                      <circle cx="860" cy="165" r={48 + ripple * 90} fill="none" stroke={GREEN} strokeWidth="4" opacity={(1 - ripple) * 0.85} />
                      <circle cx="860" cy="165" r={42 + ripple * 48} fill="none" stroke="#FFFFFF" strokeWidth="2.5" opacity={(1 - ripple) * 0.6} />
                    </>
                  ) : null}
                </svg>

                {/* Left Top: Eye Source Node */}
                <div style={{ position: 'absolute', left: 26 * k, top: 46 * k, width: 220 * k, padding: `${12 * k}px ${16 * k}px`, borderRadius: 14 * k, background: 'rgba(223,81,23,0.22)', border: `1.5px solid ${OR2}`, display: 'flex', alignItems: 'center', gap: 10 * k }}>
                  <Icon n="eye" size={26 * k} color={OR2} />
                  <div>
                    <div style={{ color: '#fff', fontSize: 19 * k, fontWeight: 800 }}>人眼视觉</div>
                    <div style={{ color: OR2, fontFamily: MONO, fontSize: 14 * k, fontWeight: 700 }}>-0.10s 提前发车</div>
                  </div>
                </div>

                {/* Left Bottom: Ear Source Node */}
                <div style={{ position: 'absolute', left: 26 * k, bottom: 46 * k, width: 220 * k, padding: `${12 * k}px ${16 * k}px`, borderRadius: 14 * k, background: 'rgba(43,139,214,0.22)', border: `1.5px solid ${SKY}`, display: 'flex', alignItems: 'center', gap: 10 * k }}>
                  <Icon n="mic" size={26 * k} color={SKY} />
                  <div>
                    <div style={{ color: '#fff', fontSize: 19 * k, fontWeight: 800 }}>人耳听觉</div>
                    <div style={{ color: SKY, fontFamily: MONO, fontSize: 14 * k, fontWeight: 700 }}>0.00s 高速追平</div>
                  </div>
                </div>

                {/* Right: Brain Sync Hub */}
                <div style={{ position: 'absolute', right: 34 * k, top: '50%', transform: `translate3d(0, -50%, 0) scale(${(hit ? 1.07 : 1).toFixed(3)})`, width: 270 * k, padding: `${20 * k}px ${22 * k}px`, borderRadius: 20 * k, background: hit ? 'rgba(21,148,78,0.34)' : 'rgba(14,34,68,0.9)', border: `2px solid ${hit ? GREEN : 'rgba(195,228,255,0.38)'}`, textAlign: 'center' }}>
                  <div style={{ color: hit ? GREEN : SKY, fontFamily: MONO, fontSize: 15 * k, fontWeight: 800 }}>BRAIN SYNC POINT</div>
                  <div style={{ color: '#FFFFFF', fontSize: 28 * k, fontWeight: 800, marginTop: 6 * k }}>{hit ? '同时抵达 ✓' : '大脑感知中心'}</div>
                  <div style={{ color: CREAM, fontSize: 15 * k, fontWeight: 700, marginTop: 4 * k }}>音画严丝合缝</div>
                </div>
              </div>
            </Glass>
          );
        })()}
      </CrossScene>

      {/* SCENE 6 (24.63 - 35.25s): LIVE PULSING REC -> GREEN LASER PRIVACY BLUR -> TRUE MATERIAL */}
      <CrossScene t={t} start={24.63} end={42} k={k} noExit>
        {(() => {
          const dt = Math.max(0, t - 24.63);
          const recPct = Math.min(100, interpolate(dt, [0.2, 4.7], [0, 100], C));
          const scanPct = interpolate(dt, [4.95, 7.25], [-5, 105], { ...C, easing: EO });
          const scanning = dt >= 4.95 && dt <= 7.35;
          const pathDone = scanPct >= 14;
          const avDone = scanPct >= 80;
          const finalDone = dt >= 8.05;
          const recBlink = Math.floor(dt * 3) % 2 === 0;
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 36 * k }}>
              <GlossyFrame w={940 * k} h={530 * k} k={k} tag={`REC ${recBlink && !finalDone ? '●' : '○'} 00:0${Math.min(9, Math.floor(dt))}.${Math.floor((dt % 1) * 10)} · 按配音自动同步录制`}>
                {screenImg ? <Img src={screenImg} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 6 * k, background: 'rgba(10,24,52,0.7)' }}>
                  <div style={{ width: `${recPct.toFixed(1)}%`, height: '100%', background: finalDone ? GREEN : OR2 }} />
                </div>
                {pathDone ? (
                  <div style={{ position: 'absolute', top: 76 * k, left: 24 * k, padding: `${8 * k}px ${16 * k}px`, borderRadius: 10 * k, background: 'rgba(10,24,52,0.94)', border: `2px solid ${GREEN}`, color: '#C8FFE0', fontFamily: MONO, fontSize: 16 * k, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 * k }}>
                    <Icon n="lock" size={16 * k} color={GREEN} />
                    <span>C:\Users\██████\Project（路径已脱敏）</span>
                  </div>
                ) : null}
                {avDone ? (
                  <div style={{ position: 'absolute', bottom: 24 * k, right: 22 * k, padding: `${8 * k}px ${16 * k}px`, borderRadius: 10 * k, background: 'rgba(10,24,52,0.94)', border: `2px solid ${OR2}`, color: CREAM, fontSize: 16 * k, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 * k }}>
                    <Icon n="shield" size={16 * k} color={OR2} />
                    <span>个人头像已自动打码</span>
                  </div>
                ) : null}
                {scanning ? (
                  <div style={{ position: 'absolute', left: 0, right: 0, top: `${scanPct.toFixed(1)}%`, height: 5 * k, background: GREEN, boxShadow: `0 0 ${24 * k}px ${GREEN}` }} />
                ) : null}
              </GlossyFrame>

              <div style={{ width: 470 * k, display: 'flex', flexDirection: 'column', gap: 18 * k }}>
                {[
                  { ic: 'video', title: '按配音自动录屏', sub: `后台对齐时长录制 (${Math.round(recPct)}%)`, on: dt >= 0.3, active: dt < 4.95, at: 0.1 },
                  { ic: 'shield', title: '路径与头像脱敏打码', sub: '绿激光自动识别隐私区域上码', on: pathDone, active: dt >= 4.95 && !finalDone, at: 4.95 },
                  { ic: 'check', title: '严丝合缝的真素材', sub: '直接喂给 Neon，告别假图拼接', on: finalDone, active: finalDone, at: 8.05 },
                ].map((c, i) => (
                  <BlurReveal key={i} t={dt} at={c.at} dur={0.38} k={k} x={24} y={0}>
                    <Glass r={20 * k} hi={c.active} border={c.on ? GREEN : c.active ? OR2 : undefined} style={{ padding: `${22 * k}px ${26 * k}px`, display: 'flex', alignItems: 'center', gap: 16 * k }}>
                      <Icon n={c.ic} size={28 * k} color={c.on ? GREEN : OR2} />
                      <div>
                        <div style={{ color: '#FFFFFF', fontSize: 25 * k, fontWeight: 700 }}>{c.title}</div>
                        <div style={{ color: CREAM, fontSize: 18 * k, fontWeight: 700, marginTop: 4 * k }}>{c.sub}</div>
                      </div>
                    </Glass>
                  </BlurReveal>
                ))}
              </div>
            </div>
          );
        })()}
      </CrossScene>
    </ClipEnvelope>
  );
}
