import React from 'react';
import { Img, interpolate, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlurReveal, C, ClipEnvelope, CREAM, CrossScene, EIO, EN, EO, fx, Glass, GlossyFrame, GREEN, Hi, Icon, LogoTile, MONO, OR2, Pill, RingGauge, SKY, Stamp } from './_v7kit';

export const meta = {
  name: 'v7第5幕·实在话双标对比与主页三选一收尾',
  icon: '🏆',
  seconds: 33.45,
  fields: [
    { key: 'workbenchImg', label: '工作台主页展示图', type: 'image' },
    { key: 'claudeVid', label: 'Claude实录视频', type: 'image' },
    { key: 'neonVid', label: 'Neon日更实录视频', type: 'image' },
  ],
};

export default function V7EndingPodium({
  workbenchImg = null,
  claudeVid = null,
  neonVid = null,
  durationInFrames = 2007,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  // Exact 1-to-1 overlapping CrossScenes inside 223.75s -> 257.20s (-0.10s lead!):
  //   0.00  - 4.73s  (3:43.8-3:48.5): 1A "最后说句实在话，硬吹 Neon 超越 Claude 不现实" -> Animated Honest Balance Scale + Stamp!
  //   4.73  - 8.27s  (3:48.5-3:52.0): 1B "从零发明没见过的新脑洞，Claude 依然独一档" -> Claude 99 + REAL LIVE PLAYING D1123 Video!
  //   8.27  - 13.27s (3:52.0-3:57.0): 1C "但日常更新要的是稳定、有质感、低成本持续出片" -> Neon 99 + 3 Green Pillars + REAL LIVE v7 Video!
  //   13.27 - 22.03s (3:57.0-4:05.8): 2  Ken-Burns Workbench Frame + 3 staggered BlurReveal checklist ticks
  //   22.03 - 33.45s (4:05.8-4:17.2): 3  3-Choice Poll where Option A, B, C, CTA BlurReveal ON EXACT SPOKEN WORD!
  const floatY = 0;

  return (
    <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k} noExit={false}>
      {/* SCENE 1A (0.00 - 4.73s / 3:44-3:48.5): ANIMATED HONEST BALANCE SCALE ("硬吹 Neon 超越 Claude 不现实") */}
      <CrossScene t={t} start={0} end={4.73} k={k} noEnter>
        {(() => {
          // Beam tilts slightly toward Neon briefly (0.3-1.4s), then realistically tips & settles (1.5-2.6s) + stamp slams!
          const tiltDeg =
            t < 1.5
              ? interpolate(t, [0.2, 1.4], [0, -7], { ...C, easing: EIO })
              : interpolate(t, [1.5, 2.5], [-7, 9], { ...C, easing: EIO });
          const stamped = t >= 2.25;
          const stSc = stamped ? interpolate(t, [2.25, 2.52], [1.9, 1], { ...C, easing: EO }) : 0;
          const leftY = Math.sin((tiltDeg * Math.PI) / 180) * -170 * k;
          const rightY = -leftY;
          return (
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 * k }}>
              <Pill icon="sparkles" size={22 * k}>
                最后说句实在话 · 客观定位不吹不黑
              </Pill>

              {/* Animated Balance Stage — widened so stamp sits cleanly without overlapping card text */}
              <div style={{ position: 'relative', width: 1320 * k, height: 340 * k, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${20 * k}px` }}>
                {/* Left Pan: Neon */}
                <div style={{ transform: `translate3d(0, ${leftY.toFixed(2)}px, 0)`, zIndex: 2 }}>
                  <Glass r={24 * k} border={SKY} style={{ width: 380 * k, padding: `${24 * k}px ${28 * k}px`, display: 'flex', alignItems: 'center', gap: 16 * k }}>
                    <LogoTile b="gemini" size={72 * k} uid="bal_g" />
                    <div>
                      <div style={{ color: SKY, fontFamily: MONO, fontSize: 15 * k, fontWeight: 800 }}>GEMINI 4 NEON</div>
                      <div style={{ color: '#FFFFFF', fontSize: 28 * k, fontWeight: 800, marginTop: 2 * k }}>强在稳定执行</div>
                      <div style={{ color: CREAM, fontSize: 16 * k, fontWeight: 700, marginTop: 4 * k }}>按规范模板高效出片</div>
                    </div>
                  </Glass>
                </div>

                {/* Center Pivot & Tilting Beam */}
                <div style={{ position: 'absolute', left: '50%', top: '58%', transform: 'translate3d(-50%, -50%, 0)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: 520 * k, height: 8 * k, borderRadius: 99, background: 'linear-gradient(90deg, #86D8FF, #FFFFFF, #FF9A62)', transform: `rotate(${tiltDeg.toFixed(2)}deg)`, boxShadow: `0 0 ${18 * k}px rgba(195,228,255,0.45)` }} />
                  <div style={{ width: 0, height: 0, marginTop: -2 * k, borderLeft: `${20 * k}px solid transparent`, borderRight: `${20 * k}px solid transparent`, borderBottom: `${34 * k}px solid rgba(195,228,255,0.48)` }} />
                </div>

                {/* Right Pan: Claude */}
                <div style={{ transform: `translate3d(0, ${rightY.toFixed(2)}px, 0)`, zIndex: 2 }}>
                  <Glass r={24 * k} hi={stamped} border={OR2} style={{ width: 380 * k, padding: `${24 * k}px ${28 * k}px`, display: 'flex', alignItems: 'center', gap: 16 * k }}>
                    <LogoTile b="claude" size={72 * k} uid="bal_c" />
                    <div>
                      <div style={{ color: OR2, fontFamily: MONO, fontSize: 15 * k, fontWeight: 800 }}>CLAUDE OPUS</div>
                      <div style={{ color: '#FFFFFF', fontSize: 28 * k, fontWeight: 800, marginTop: 2 * k }}>强在原创审美</div>
                      <div style={{ color: CREAM, fontSize: 16 * k, fontWeight: 700, marginTop: 4 * k }}>0→1 脑洞与审美破局</div>
                    </div>
                  </Glass>
                </div>

                {/* Honest Stamp slamming cleanly in center above the beam (zero card text overlap!) */}
                {stamped ? (
                  <div style={{ position: 'absolute', left: '50%', top: '14%', transform: 'translate3d(-50%, -50%, 0)', zIndex: 5 }}>
                    <Stamp k={k} red rot={-4} scale={stSc * 0.92}>
                      <Icon n="x" size={28 * k} color="#fff" />
                      <span>硬吹超越 Claude 不现实</span>
                    </Stamp>
                  </div>
                ) : null}
              </div>

              <BlurReveal t={t} at={2.5} dur={0.35} k={k} y={14}>
                <Pill glass icon="check" size={21 * k}>
                  各有所长 · 用对位置才是真本事
                </Pill>
              </BlurReveal>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 1B (4.73 - 8.27s / 3:48.5-3:52.0): CLAUDE 99 + REAL LIVE PLAYING D1123 VIDEO! */}
      <CrossScene t={t} start={4.73} end={8.27} k={k}>
        {(() => {
          const dt = Math.max(0, t - 4.73);
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 38 * k }}>
              <Glass r={26 * k} hi border={OR2} style={{ width: 560 * k, padding: `${32 * k}px ${36 * k}px`, display: 'flex', flexDirection: 'column', gap: 18 * k }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 * k }}>
                    <LogoTile b="claude" size={82 * k} uid="end_c" />
                    <div>
                      <div style={{ color: OR2, fontSize: 17 * k, fontWeight: 800 }}>0 → 1 原创天花板</div>
                      <div style={{ color: '#FFFFFF', fontSize: 34 * k, fontWeight: 800 }}>Claude</div>
                    </div>
                  </div>
                  <RingGauge pct={0.99 * fx(dt, 0.15, 0.9, EO)} size={118 * k} stroke={10 * k} color={OR2} label="99" sub="新脑洞" />
                </div>
                <div style={{ color: '#FFFFFF', fontSize: 28 * k, fontWeight: 700, lineHeight: 1.35 }}>
                  <Hi s="从零发明没见过的新脑洞，【依然独一档】" />
                </div>
                <div style={{ display: 'flex', gap: 12 * k }}>
                  <BlurReveal t={dt} at={0.45} dur={0.32} k={k} y={10}>
                    <Pill icon="sparkles" size={16 * k}>审美破局</Pill>
                  </BlurReveal>
                  <BlurReveal t={dt} at={0.95} dur={0.32} k={k} y={10}>
                    <Pill glass icon="layers" size={16 * k}>定初始规范天花板</Pill>
                  </BlurReveal>
                </div>
              </Glass>

              {/* Right: REAL LIVE PLAYING CLAUDE D1123 VIDEO! */}
              <div style={{ transform: `translate3d(0, ${floatY.toFixed(2)}px, 0)` }}>
                <GlossyFrame w={690 * k} h={388 * k} k={k} tag="Claude 原创实录 · 0→1 审美独一档">
                  {claudeVid ? (
                    <Sequence from={Math.round(4.5 * fps)} layout="none">
                      <OffthreadVideo src={claudeVid} muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    </Sequence>
                  ) : null}
                </GlossyFrame>
              </div>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 1C (8.27 - 13.27s / 3:52.0-3:57.0): NEON 99 + 3 STAGGERED PILLARS + REAL LIVE PLAYING v7 VIDEO! */}
      <CrossScene t={t} start={8.27} end={13.27} k={k}>
        {(() => {
          const dt = Math.max(0, t - 8.27);
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 38 * k }}>
              {/* Left: REAL LIVE PLAYING NEON v7 VIDEO! */}
              <div style={{ transform: `translate3d(0, ${(-floatY).toFixed(2)}px, 0)` }}>
                <GlossyFrame w={660 * k} h={372 * k} k={k} tag="Neon 日更实录 · 稳定低成本持续出片 ✓">
                  {neonVid ? (
                    <Sequence from={Math.round(8.04 * fps)} layout="none">
                      <OffthreadVideo src={neonVid} muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    </Sequence>
                  ) : null}
                </GlossyFrame>
              </div>

              {/* Right: Neon + Template Workbench Daily Driver Card */}
              <Glass r={26 * k} hi border={GREEN} style={{ width: 610 * k, padding: `${30 * k}px ${34 * k}px`, display: 'flex', flexDirection: 'column', gap: 18 * k }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 * k }}>
                    <LogoTile b="gemini" size={80 * k} glow={1.2} uid="end_g" />
                    <div>
                      <div style={{ color: GREEN, fontSize: 17 * k, fontWeight: 800 }}>日常更新主力方案</div>
                      <div style={{ color: '#FFFFFF', fontSize: 32 * k, fontWeight: 800 }}>Neon + 模板工作台</div>
                    </div>
                  </div>
                  <RingGauge pct={0.99 * fx(dt, 0.15, 0.9, EO)} size={114 * k} stroke={10 * k} color={GREEN} label="99" sub="性价比" />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 * k }}>
                  {[
                    { n: '01', s: '稳定持续出片 · 60fps 零翻车', at: 0.45 },
                    { n: '02', s: '有质感 · 1:1 复刻通用视觉规范', at: 1.35 },
                    { n: '03', s: '低成本 · 全程仅用反重力常规额度', at: 2.25 },
                  ].map((item, i) => (
                    <BlurReveal key={i} t={dt} at={item.at} dur={0.34} k={k} x={20} y={0}>
                      <div style={{ padding: `${10 * k}px ${16 * k}px`, borderRadius: 12 * k, background: 'rgba(61,220,132,0.16)', border: `1.5px solid ${GREEN}`, display: 'flex', alignItems: 'center', gap: 12 * k }}>
                        <span style={{ color: GREEN, fontFamily: EN, fontSize: 18 * k, fontWeight: 800 }}>{item.n}</span>
                        <span style={{ color: '#FFFFFF', fontSize: 20 * k, fontWeight: 700 }}>{item.s}</span>
                      </div>
                    </BlurReveal>
                  ))}
                </div>
              </Glass>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 2 (13.27 - 22.03s): KEN-BURNS WORKBENCH + 3 WORD-SYNCED CHECKLIST TICKS */}
      <CrossScene t={t} start={13.27} end={22.03} k={k}>
        {(() => {
          const dt = Math.max(0, t - 13.27);
          const kb = 1.0 + interpolate(dt, [0, 8.7], [0, 0.06], C);
          const homeHi = fx(dt, 4.85, 0.45, EIO);
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 40 * k }}>
              <div style={{ transform: `translate3d(0, ${floatY.toFixed(2)}px, 0)` }}>
                <GlossyFrame w={800 * k} h={450 * k} k={k} tag="通用模板 + 本地多轨剪辑工作台">
                  {workbenchImg ? <Img src={workbenchImg} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transform: `scale(${kb.toFixed(4)})` }} /> : null}
                </GlossyFrame>
              </div>
              <Glass r={26 * k} hi={homeHi > 0.4} border={homeHi > 0.4 ? GREEN : 'rgba(255,154,98,0.52)'} style={{ width: 560 * k, padding: `${30 * k}px ${34 * k}px`, display: 'flex', flexDirection: 'column', gap: 16 * k, transform: `scale(${(1 + homeHi * 0.03).toFixed(4)})` }}>
                <Pill green={homeHi > 0.4} icon="sparkles" size={18 * k}>
                  主页持续更新 · 开箱即用
                </Pill>
                <div style={{ color: '#FFFFFF', fontSize: 36 * k, fontWeight: 700, lineHeight: 1.25 }}>
                  <Hi s="现成【通用模板】 + 本地多轨工作台" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 * k }}>
                  {[
                    { s: '通用视觉与节奏规范模板源码', at: 0.45 },
                    { s: '本地多轨剪辑工作台 + MCP 接口', at: 2.25 },
                    { s: '已全部整理好在主页持续更新', at: 4.85 },
                  ].map((row, i) => (
                    <BlurReveal key={i} t={dt} at={row.at} dur={0.38} k={k} x={18} y={0}>
                      <div style={{ padding: `${10 * k}px ${14 * k}px`, borderRadius: 12 * k, background: 'rgba(61,220,132,0.16)', border: `1px solid ${GREEN}`, display: 'flex', alignItems: 'center', gap: 10 * k, color: '#FFFFFF', fontSize: 19 * k, fontWeight: 700 }}>
                        <Icon n="check" size={18 * k} color={GREEN} />
                        <span>{row.s}</span>
                      </div>
                    </BlurReveal>
                  ))}
                </div>
              </Glass>
            </div>
          );
        })()}
      </CrossScene>

      {/* SCENE 3 (22.03 - 33.45s): D1123 TRUE 1-BY-1 BLUR-REVEAL POLL (OPTIONS ONLY APPEAR WHEN SPOKEN!) */}
      <CrossScene t={t} start={22.03} end={40} k={k} noExit>
        {(() => {
          const dt = Math.max(0, t - 22.03);
          const opts = [
            { k: 'A', ic: 'layers', title: '剪出来像 PPT', sub: '画面呆板没节奏，改八九轮还是没质感', at: 3.82, end: 5.64 },
            { k: 'B', ic: 'eyeOff', title: '看不到画面没法微调', sub: '纯代码盲盒渲染，微调一处整片重跑', at: 5.64, end: 7.24 },
            { k: 'C', ic: 'warn', title: '怕额外烧额度', sub: '动不动烧光高价 API Token 扛不住', at: 7.24, end: 12.0 },
          ];
          const ctaPulse = dt >= 8.8 ? 1 + Math.sin((dt - 8.8) * 6) * 0.045 : 1;
          return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 * k }}>
              <div style={{ color: '#FFFFFF', fontSize: 42 * k, fontWeight: 700, textShadow: '0 2px 12px rgba(4,14,38,0.45)' }}>
                <Hi s="折腾 AI 自动剪片，最劝退你的是哪一点？" />
              </div>
              <div style={{ display: 'flex', gap: 26 * k }}>
                {opts.map((o, idx) => {
                  const upP = fx(dt, o.at, 0.34, EIO);
                  const downP = idx < 2 ? fx(dt, o.end, 0.34, EIO) : 0;
                  const activeAmt = Math.max(0, upP - downP);
                  const cur = activeAmt > 0.35;
                  return (
                    <BlurReveal key={o.k} t={dt} at={o.at} dur={0.38} k={k} y={24}>
                      <Glass
                        r={24 * k}
                        hi={cur}
                        border={cur ? OR2 : SKY}
                        style={{
                          width: 430 * k,
                          padding: `${28 * k}px ${28 * k}px`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 14 * k,
                          transform: `translate3d(0, ${(-activeAmt * 14 * k).toFixed(2)}px, 0) scale(${(1 + activeAmt * 0.035).toFixed(4)})`,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Pill glass={!cur} size={18 * k}>选项 {o.k}</Pill>
                          <Icon n={o.ic} size={26 * k} color={cur ? OR2 : SKY} />
                        </div>
                        <div style={{ color: '#FFFFFF', fontSize: 30 * k, fontWeight: 700 }}>{o.title}</div>
                        <div style={{ color: CREAM, fontSize: 19 * k, fontWeight: 700, lineHeight: 1.45 }}>{o.sub}</div>
                      </Glass>
                    </BlurReveal>
                  );
                })}
              </div>
              <BlurReveal t={dt} at={8.54} dur={0.38} k={k} y={16}>
                <div style={{ transform: `scale(${ctaPulse.toFixed(4)})` }}>
                  <Pill icon="sparkles" size={24 * k}>
                    评论区打 A / B / C 聊一聊 · 我们下期见
                  </Pill>
                </div>
              </BlurReveal>
            </div>
          );
        })()}
      </CrossScene>
    </ClipEnvelope>
  );
}
