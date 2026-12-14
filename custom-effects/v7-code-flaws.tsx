import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlurReveal, C, ClipEnvelope, CREAM, CrossScene, EIO, EN, EO, fx, Glass, GREEN, Icon, MONO, OR2, Pill, RingGauge, SKY, Stamp, WARN_FG } from './_v7kit';

export const meta = {
  name: 'v7第3幕·纯代码不可视化与95%归零崩盘',
  icon: '💻',
  seconds: 34.5,
  fields: [],
};

export default function V7CodeFlaws({ durationInFrames = 2070 }: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  // Exact synced CrossScenes inside 141.15s -> 175.65s (-0.10s lead!):
  //   0.00 - 8.38s  (141.15-149.53s): Warning pill -> Two monoliths glide in (3.05s) -> 01 & 02 highlight (6.63s / 7.48s)
  //   8.38 - 19.47s (149.53-160.62s): Flaw 01 Blindbox (Code + 00:30 "?" -> Crash Stamp at dt 5.9s -> Wait Clock at dt 9.2s)
  //   19.47 - 34.50s (160.62-175.65s): Flaw 02 95% RingGauge -> Word-synced chain cards -> 95%->0% shatter with silky upward glide!

  const codeRows = [
    'const frame30s = 1800; // 第 30 秒偏没偏？看不到',
    '<Card style={{ left: 912, top: 382, opacity }} />',
    'const shift = interpolate(f, [2400, 2460], [0, -40]);',
    '// 40s 错别字 → 被迫重写整份 700 行代码',
    'npx remotion render src/index.ts Main out.mp4',
  ];

  return (
    <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k}>
      {/* SCENE 1 (0.00 - 8.38s): PROGRESSIVE WARNING -> TWO MONOLITHS -> 01 & 02 SEQUENTIAL LIFT */}
      <CrossScene t={t} start={0} end={8.38} k={k} noEnter>
        {(() => {
          const cardsIn = fx(t, 3.05, 0.55, EIO); // 144.2s (-0.10s before "因为纯代码剪辑的视频有两个绕不开的死穴")
          const lift1 = fx(t, 6.63, 0.35, EO);    // 147.78s ("不可视化")
          const lift2 = fx(t, 7.48, 0.35, EO);    // 148.63s ("不可编辑")
          return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 * k }}>
              <div style={{ transform: `translate3d(0, ${((1 - cardsIn) * 65 * k).toFixed(2)}px, 0) scale(${(1.12 - 0.12 * cardsIn).toFixed(3)})` }}>
                <Pill red icon="warn" size={23 * k}>
                  {cardsIn < 0.35 ? '说句实在话 · 光拿到通用模板还不行' : '纯代码剪辑 · 两个绕不开的死穴'}
                </Pill>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 36 * k, opacity: cardsIn }}>
                {[
                  { n: '01', ic: 'eyeOff', title: '不可视化', sub: '满屏代码，第 30 秒长什么样根本看不见', lift: lift1, from: -60 },
                  { n: '02', ic: 'lock', title: '不可编辑', sub: '95% 满意但 40 秒错别字，被迫全部重来', lift: lift2, from: 60 },
                ].map((m, i) => {
                  const hi = m.lift > 0.3;
                  return (
                    <Glass
                      key={i}
                      r={26 * k}
                      hi={hi}
                      border={hi ? '#FF6B5B' : 'rgba(255,155,145,0.38)'}
                      style={{
                        width: 520 * k,
                        padding: `${36 * k}px ${40 * k}px`,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 16 * k,
                        transform: `translate3d(${((1 - cardsIn) * m.from * k).toFixed(2)}px, ${(-m.lift * 12 * k).toFixed(2)}px, 0) scale(${(1 + m.lift * 0.03).toFixed(4)})`,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: WARN_FG, fontFamily: EN, fontSize: 34 * k, fontWeight: 800 }}>死穴 {m.n}</span>
                        <Icon n={m.ic} size={34 * k} color="#FF8A7A" />
                      </div>
                      <div style={{ color: '#FFFFFF', fontSize: 52 * k, fontWeight: 700 }}>{m.title}</div>
                      <div style={{ color: CREAM, fontSize: 22 * k, fontWeight: 700, lineHeight: 1.45 }}>{m.sub}</div>
                    </Glass>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 2 (8.38 - 19.47s): BLINDBOX CODE + 00:30 MYSTERY PREVIEW -> CRASH STAMP -> WAIT CLOCK */}
      <CrossScene t={t} start={8.38} end={19.47} k={k}>
        {(() => {
          const dt = Math.max(0, t - 8.38);
          const crash = dt >= 5.9;   // 155.43s: "只能全部渲染导出视频时才发现翻车"
          const waiting = dt >= 9.2; // 158.73s: "时间全耗在瞎等"
          const pct = Math.min(100, Math.round(interpolate(dt, [0.4, 5.9], [6, 100], C)));
          const shakeX = crash && dt < 6.35 ? Math.sin((dt - 5.9) * 60) * 12 * (1 - (dt - 5.9) / 0.45) * k : 0;
          const stSc = crash ? interpolate(dt, [5.9, 6.15], [2.1, 1], { ...C, easing: EO }) : 0;
          const waitSec = Math.floor(192 + dt * 18);
          const waitStr = `0${Math.floor(waitSec / 60)}:${String(waitSec % 60).padStart(2, '0')}`;
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 * k, width: 1360 * k, transform: `translate3d(${shakeX.toFixed(2)}px, 0, 0)` }}>
              <div style={{ display: 'flex', gap: 30 * k, height: 420 * k }}>
                <Glass r={22 * k} style={{ flex: 1, padding: `${24 * k}px ${26 * k}px`, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 14 * k }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: WARN_FG, fontSize: 18 * k, fontWeight: 700, fontFamily: MONO }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 * k }}><Icon n="code" size={18 * k} color="#FF8A7A" /> 满屏纯代码</span>
                    <span>NO PREVIEW</span>
                  </div>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 * k, fontFamily: MONO, fontSize: 17 * k, fontWeight: 700, transform: `translate3d(0, ${(-((dt * 36) % 180) * k).toFixed(2)}px, 0)` }}>
                      {[...codeRows, ...codeRows, ...codeRows].map((ln, idx) => (
                        <div key={idx} style={{ color: ln.includes('//') ? OR2 : '#D2E8FF', whiteSpace: 'nowrap' }}>{ln}</div>
                      ))}
                    </div>
                  </div>
                </Glass>

                <BlurReveal t={dt} at={2.55} dur={0.42} k={k} x={24} y={0} style={{ flex: 1 }}>
                  <Glass r={22 * k} border={crash ? '#FF5A4D' : OR2} style={{ width: '100%', height: '100%', padding: `${24 * k}px ${28 * k}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 * k, position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 20 * k, left: 24 * k, color: SKY, fontFamily: MONO, fontSize: 17 * k, fontWeight: 700 }}>第 00:30 秒画面</div>
                    {!crash ? (
                      <>
                        <div style={{ color: OR2, fontFamily: EN, fontSize: 112 * k, fontWeight: 800, lineHeight: 1 }}>?</div>
                        <div style={{ color: '#FFFFFF', fontSize: 25 * k, fontWeight: 700 }}>长什么样 · 字偏没偏 · 根本看不到</div>
                      </>
                    ) : (
                      <Stamp k={k} red rot={-5} scale={stSc}>
                        <Icon n="warn" size={30 * k} color="#fff" />
                        <span>渲染导出完才发现翻车！</span>
                      </Stamp>
                    )}
                  </Glass>
                </BlurReveal>
              </div>

              <Glass r={18 * k} hi={waiting} border={waiting ? '#FF5A4D' : undefined} style={{ padding: `${16 * k}px ${28 * k}px`, display: 'flex', flexDirection: 'column', gap: 10 * k }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 20 * k, fontWeight: 700 }}>
                  <span style={{ color: '#FFFFFF' }}>{waiting ? `时间全耗在瞎等（已空等 ${waitStr}…）` : crash ? '全片渲染耗时数分钟 → 导出才发现翻车' : '被迫整片渲染导出中…'}</span>
                  <span style={{ color: crash ? '#FF6B5B' : OR2, fontFamily: MONO }}>{waiting ? `⏱ ${waitStr}` : `${pct}%`}</span>
                </div>
                <div style={{ height: 12 * k, borderRadius: 99, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: crash ? '#FF4D4F' : `linear-gradient(90deg, #DF5117, ${OR2})` }} />
                </div>
              </Glass>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 3 (19.47 - 34.50s): 95% RINGGAUGE -> WORD-SYNCED CHAIN CARDS -> SHATTERS TO 0% */}
      <CrossScene t={t} start={19.47} end={40} k={k} noExit>
        {(() => {
          const dt = Math.max(0, t - 19.47);
          const crash = dt >= 8.2; // 168.82s: "就要全部重来"
          const crashP = fx(dt, 8.2, 0.48, EIO);
          const val = !crash
            ? Math.round(interpolate(dt, [0.3, 2.2], [0, 95], { ...C, easing: EO }))
            : Math.round(interpolate(dt, [8.2, 8.85], [95, 0], { ...C, easing: EO }));
          const burn = crash ? Math.round(interpolate(dt, [8.2, 13.5], [12000, 68400], C)) : 0;
          const shakeX = crash && dt < 8.7 ? Math.sin((dt - 8.2) * 60) * 12 * (1 - (dt - 8.2) / 0.5) * k : 0;
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 42 * k, transform: `translate3d(${shakeX.toFixed(2)}px, 0, 0)` }}>
              <Glass r={26 * k} border={crash ? '#FF5A4D' : GREEN} style={{ width: 420 * k, height: 420 * k, padding: `${28 * k}px ${30 * k}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 * k, transform: `translate3d(0, ${(-crashP * 28 * k).toFixed(2)}px, 0)` }}>
                  <div style={{ color: crash ? WARN_FG : '#A9FFD0', fontSize: 22 * k, fontWeight: 700 }}>
                    {crash ? '被迫归零 · 推倒重来' : '整条片子满意度'}
                  </div>
                  <RingGauge pct={val / 100} size={235 * k} stroke={16 * k} color={crash ? '#FF5A4D' : GREEN} label={`${val}%`} sub={crash ? '全部重跑' : '几乎完美'} />
                </div>
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    bottom: 24 * k,
                    whiteSpace: 'nowrap',
                    opacity: crashP,
                    transform: `translate3d(-50%, ${((1 - crashP) * 24 * k).toFixed(2)}px, 0) scale(${(0.92 + 0.08 * crashP).toFixed(3)})`,
                  }}
                >
                  <Pill red icon="warn" size={19 * k}>
                    额外烧掉 -{burn.toLocaleString()} Token
                  </Pill>
                </div>
              </Glass>

              <div style={{ width: 780 * k, display: 'flex', flexDirection: 'column', gap: 18 * k }}>
                {[
                  { tag: '00:40', txt: '发现 1 个错别字 / 想把弹窗往左挪一下', bad: false, at: 4.2 },
                  { tag: '重来', txt: '纯代码没法直接点改 → 只能整片推倒重跑', bad: true, at: 8.2 },
                  { tag: '崩盘', txt: '甚至有的 AI 改完这处，把前面又改崩了', bad: true, at: 10.1 },
                ].map((r, i) => (
                  <BlurReveal key={i} t={dt} at={r.at} dur={0.38} k={k} x={28} y={0}>
                    <Glass
                      r={18 * k}
                      hi={r.bad}
                      border={r.bad ? 'rgba(255,120,110,0.68)' : OR2}
                      style={{ padding: `${20 * k}px ${26 * k}px`, display: 'flex', alignItems: 'center', gap: 16 * k }}
                    >
                      <span style={{ padding: `${5 * k}px ${14 * k}px`, borderRadius: 9 * k, background: r.bad ? '#C93226' : '#1E5B9A', color: '#fff', fontFamily: MONO, fontSize: 17 * k, fontWeight: 800 }}>
                        {r.tag}
                      </span>
                      <span style={{ color: '#FFFFFF', fontSize: 24 * k, fontWeight: 700 }}>{r.txt}</span>
                    </Glass>
                  </BlurReveal>
                ))}
                <BlurReveal t={dt} at={12.45} dur={0.38} k={k} y={16} style={{ alignSelf: 'flex-start', marginTop: 4 * k }}>
                  <Pill icon="warn" size={22 * k}>
                    既浪费 Token · 又浪费时间
                  </Pill>
                </BlurReveal>
              </div>
            </div>
          );
        })()}
      </CrossScene>
    </ClipEnvelope>
  );
}
