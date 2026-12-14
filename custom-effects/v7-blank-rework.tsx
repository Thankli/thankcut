import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlurReveal, C, ClipEnvelope, CREAM, CrossScene, EIO, EN, EO, fx, Glass, Icon, LogoTile, MONO, OR2, Pill, SKY, Stamp, WARN_FG } from './_v7kit';

export const meta = {
  name: 'v7第1幕·盲改八九轮到白纸跑偏与规范交接',
  icon: '🎯',
  seconds: 24.6,
  fields: [
    { key: 'p2At', label: '切白纸秒数', type: 'number', min: 2, max: 10, step: 0.1, default: 5.58 },
    { key: 'p3At', label: '切视觉规范秒数', type: 'number', min: 8, max: 16, step: 0.1, default: 11.83 },
    { key: 'p4At', label: '切Claude交接Neon秒数', type: 'number', min: 14, max: 22, step: 0.1, default: 17.43 },
  ],
};

export default function V7BlankRework({
  p2At = 5.58,
  p3At = 11.83,
  p4At = 17.43,
  durationInFrames = 1476,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  // Exact subtitle boundaries inside 11.40 -> 36.00s (each -0.10s lead!):
  //   0.00 - 5.58s  (11.40-16.98s): "来回改个八九轮 / 改不出想要的质感，原因只有一个"
  //   5.58 - 11.83s (16.98-23.23s): "你扔给它一张白纸 / 每次从零算坐标 / 配颜色、写转场 / 当然容易跑偏"
  //   11.83 - 17.43s (23.23-28.83s): "工程上这叫视觉规范和内容编排 / 说白了就是别让 AI 自己发散思维"
  //   17.43 - 24.60s (28.83-36.00s): "先抓出最关键的三个地方 / 让审美最好的 Claude 提前定成通用模板"
  const a2 = Number(p2At) || 5.58;
  const a3 = Number(p3At) || 11.83;
  const a4 = Number(p4At) || 17.43;

  const floatY = 0;

  // Scene 1 math
  const roundNum = Math.min(9, Math.max(1, Math.floor(interpolate(t, [0.3, 2.55], [1, 9.9], C))));
  const reasonP = fx(t, 3.85, 0.45, EIO); // 15.25s: "原因只有一个"

  // Scene 2 math (t relative to a2 = 5.58s)
  const tp2 = Math.max(0, t - a2);
  const drifted = tp2 >= 4.95; // 21.93s: "当然容易跑偏"
  const driftP = drifted ? fx(tp2, 4.95, 0.42, EO) : 0;
  const stampSc = drifted ? interpolate(tp2, [4.95, 5.2], [2.1, 1], { ...C, easing: EO }) : 0;

  // Scene 3 math (t relative to a3 = 11.83s)
  const tp3 = Math.max(0, t - a3);
  const banIn = fx(tp3, 3.05, 0.55, EIO); // 26.28s (-0.10s before "说白了就是别让 AI 自己发散思维"!)

  // Scene 4 math (t relative to a4 = 17.43s)
  const tp4 = Math.max(0, t - a4);
  const beamP = fx(tp4, 4.2, 1.05, EO);
  const neonLit = tp4 >= 5.05;

  return (
    <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k}>
      {/* SCENE 1 (0.00 - 5.58s): 1->9 ROUNDS + STAGGERED BLUR-REVEAL FAILURE CHIPS */}
      <CrossScene t={t} start={0} end={a2} k={k} noEnter>
        <div style={{ display: 'flex', alignItems: 'center', gap: 54 * k }}>
          <Glass
            r={26 * k}
            style={{
              width: 495 * k,
              padding: `${34 * k}px ${42 * k}px ${34 * k}px ${48 * k}px`,
              position: 'relative',
              overflow: 'hidden',
              transform: `translate3d(0, ${floatY.toFixed(2)}px, 0)`,
            }}
          >
            <div style={{ position: 'absolute', left: 0, top: 24 * k, bottom: 24 * k, width: 7 * k, borderRadius: 4, background: `linear-gradient(${OR2}, #DF5117)` }} />
            <div style={{ color: CREAM, fontSize: 25 * k, fontWeight: 700 }}>反重力来回盲改</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 * k, marginTop: 8 * k }}>
              <span style={{ color: OR2, fontFamily: EN, fontSize: 126 * k, fontWeight: 800, lineHeight: 1 }}>{roundNum}</span>
              <span style={{ color: '#FFFFFF', fontSize: 40 * k, fontWeight: 700 }}>轮</span>
            </div>
            <div style={{ color: reasonP > 0.4 ? OR2 : 'rgba(220,235,255,0.82)', fontSize: 22 * k, fontWeight: 700, marginTop: 10 * k, transform: `scale(${(1 + reasonP * 0.04).toFixed(3)})`, transformOrigin: 'left center' }}>
              {reasonP > 0.4 ? '都改不出想要的质感 · 原因只有一个 ↓' : '依然改不出想要的质感'}
            </div>
          </Glass>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 * k }}>
            {[
              { r: '第 3 轮', txt: '坐标乱飘 · 排版对不齐', at: 0.7 },
              { r: '第 6 轮', txt: '配色字体每版都在变', at: 1.65 },
              { r: '第 9 轮', txt: '节奏呆板 · 还是像 PPT', at: 2.7 },
            ].map((item, idx) => (
              <BlurReveal key={idx} t={t} at={item.at} dur={0.42} k={k} x={34} y={0}>
                <Glass
                  r={18 * k}
                  border="rgba(255,155,145,0.42)"
                  style={{
                    width: 500 * k,
                    padding: `${18 * k}px ${24 * k}px`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 * k }}>
                    <span style={{ padding: `${4 * k}px ${12 * k}px`, borderRadius: 8 * k, background: 'rgba(218,54,40,0.34)', color: WARN_FG, fontSize: 17 * k, fontWeight: 800 }}>
                      {item.r}
                    </span>
                    <span style={{ color: '#FFFFFF', fontSize: 23 * k, fontWeight: 700 }}>{item.txt}</span>
                  </div>
                  <Icon n="x" size={22 * k} color="#FF8A7A" w={2.5} />
                </Glass>
              </BlurReveal>
            ))}
          </div>
        </div>
      </CrossScene>

      {/* SCENE 2 (5.58 - 11.83s): WHITE PAPER -> 3 WORD-SYNCED MOTION-BLUR CHIPS -> DRIFT & STAMP */}
      <CrossScene t={t} start={a2} end={a3} k={k}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              width: 700 * k,
              height: 410 * k,
              borderRadius: 24 * k,
              background: 'linear-gradient(180deg, #FFFFFF 0%, #EDF3FA 100%)',
              boxShadow: `0 ${36 * k}px ${80 * k}px rgba(4,14,38,0.46)`,
              padding: `${32 * k}px ${38 * k}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transform: `rotate(${(driftP * -3).toFixed(2)}deg)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px dashed #CBD7E6', paddingBottom: 14 * k }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 * k, color: '#142642', fontSize: 28 * k, fontWeight: 800 }}>
                <Icon n="file" size={28 * k} color="#3B5B8A" />
                <span>一张白纸</span>
              </div>
              <span style={{ color: '#647C9C', fontFamily: MONO, fontSize: 16 * k, fontWeight: 700 }}>NO SPEC · EMPTY</span>
            </div>
            <div style={{ textAlign: 'center', color: '#8CA2BE', fontSize: 24 * k, fontWeight: 700 }}>
              每次都让 AI 从零盲猜
            </div>
            <div style={{ textAlign: 'center', color: '#647C9C', fontSize: 19 * k, fontWeight: 700 }}>
              无坐标锚点 · 无色板约束 · 无转场节奏
            </div>
          </div>

          {[
            { label: '从零算坐标', sub: 'x: ???  y: ???', at: 1.9, x: -420, y: -115, from: -380, rot: -7 },
            { label: '重新配颜色', sub: '配色随缘飘', at: 3.1, x: 430, y: -20, from: 380, rot: 7 },
            { label: '临场写转场', sub: '节奏全靠猜', at: 3.9, x: -390, y: 120, from: -380, rot: 6 },
          ].map((c, idx) => {
            const p = fx(tp2, c.at, 0.28, EO);
            if (p <= 0) return null;
            const curX = c.x * k + (1 - p) * c.from * k;
            const blur = p < 0.9 ? (1 - p) * 14 * k : 0;
            return (
              <Glass
                key={idx}
                r={18 * k}
                border={drifted ? 'rgba(255,140,130,0.65)' : 'rgba(134,216,255,0.48)'}
                style={{
                  position: 'absolute',
                  width: 285 * k,
                  padding: `${18 * k}px ${22 * k}px`,
                  transform: `translate3d(${curX.toFixed(2)}px, ${(c.y * k + driftP * (idx === 1 ? 18 : -16) * k).toFixed(2)}px, 0) rotate(${(driftP * c.rot).toFixed(2)}deg)`,
                  filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
                }}
              >
                <div style={{ color: '#FFFFFF', fontSize: 26 * k, fontWeight: 700 }}>{c.label}</div>
                <div style={{ color: SKY, fontFamily: MONO, fontSize: 17 * k, fontWeight: 700, marginTop: 4 * k }}>{c.sub}</div>
              </Glass>
            );
          })}

          {drifted ? (
            <div style={{ position: 'absolute', zIndex: 10 }}>
              <Stamp k={k} red rot={-6} scale={stampSc}>
                <Icon n="warn" size={32 * k} color="#fff" />
                <span>当然容易跑偏</span>
              </Stamp>
            </div>
          ) : null}
        </div>
      </CrossScene>

      {/* SCENE 3 (11.83 - 17.43s): WORD-SYNCED "视觉规范" -> "内容编排" -> SILKY UPWARD GLIDE + "别让AI发散思维" */}
      <CrossScene t={t} start={a3} end={a4} k={k}>
        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 28 * k,
            transform: `translate3d(0, ${(-banIn * 44 * k).toFixed(2)}px, 0)`,
          }}
        >
          <div style={{ color: CREAM, fontSize: 24 * k, fontWeight: 700, letterSpacing: 3 * k }}>工程化解法</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 28 * k }}>
            {/* Appears right when spoken: "视觉规范" (tp3 = 0.45s) */}
            <BlurReveal t={tp3} at={0.4} dur={0.4} k={k} x={-24} y={12}>
              <Glass r={24 * k} border="rgba(255,154,98,0.58)" style={{ padding: `${28 * k}px ${48 * k}px` }}>
                <div style={{ color: OR2, fontSize: 19 * k, fontWeight: 700 }}>VISUAL SYSTEM</div>
                <div style={{ color: '#FFFFFF', fontSize: 52 * k, fontWeight: 700, marginTop: 6 * k }}>视觉规范</div>
              </Glass>
            </BlurReveal>

            <BlurReveal t={tp3} at={1.35} dur={0.35} k={k} y={0}>
              <div style={{ color: '#FFFFFF', fontSize: 44 * k, fontWeight: 800, opacity: 0.85 }}>×</div>
            </BlurReveal>

            {/* Appears right when spoken: "内容编排" (tp3 = 1.5s) */}
            <BlurReveal t={tp3} at={1.45} dur={0.4} k={k} x={24} y={12}>
              <Glass r={24 * k} border="rgba(134,216,255,0.58)" style={{ padding: `${28 * k}px ${48 * k}px` }}>
                <div style={{ color: SKY, fontSize: 19 * k, fontWeight: 700 }}>CHOREOGRAPHY</div>
                <div style={{ color: '#FFFFFF', fontSize: 52 * k, fontWeight: 700, marginTop: 6 * k }}>内容编排</div>
              </Glass>
            </BlurReveal>
          </div>

          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '100%',
              marginTop: 30 * k,
              whiteSpace: 'nowrap',
              opacity: banIn,
              transform: `translate3d(-50%, ${((1 - banIn) * 34 * k).toFixed(2)}px, 0) scale(${(0.92 + 0.08 * banIn).toFixed(3)})`,
            }}
          >
            <Pill red icon="x" size={26 * k}>
              别让 AI 自己发散思维
            </Pill>
          </div>
        </div>
      </CrossScene>

      {/* SCENE 4 (17.43 - 24.60s): 3 KEY PILLS ("先抓出三个地方") -> CLAUDE LOCKS -> NEON TAKES OVER */}
      <CrossScene t={t} start={a4} end={30} k={k} noExit>
        <div style={{ display: 'flex', alignItems: 'center', gap: 46 * k }}>
          {/* Revealed right on cue: "让审美最好的 Claude 提前定成通用模板" (tp4 = 3.1s = 31.9s) */}
          <BlurReveal t={tp4} at={3.1} dur={0.45} k={k} x={-26} y={0}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 * k, opacity: neonLit ? 0.65 : 1 }}>
              <LogoTile b="claude" size={136 * k} uid="p4_c" />
              <Glass r={16 * k} style={{ padding: `${10 * k}px ${22 * k}px`, textAlign: 'center' }}>
                <div style={{ color: '#FFFFFF', fontSize: 24 * k, fontWeight: 700 }}>Claude</div>
                <div style={{ color: OR2, fontSize: 16 * k, fontWeight: 700 }}>提前定成通用模板</div>
              </Glass>
            </div>
          </BlurReveal>

          {/* Center: 3 Floating Locked Spec Pills ("先抓出好动效片最关键的三个地方", tp4 = 0.2, 0.9, 1.6s) */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 * k, width: 420 * k }}>
            {['01 视觉规范 & 安全区', '02 常用组件 & 节奏红线', '03 逐字抢拍 & 同步录屏'].map((s, idx) => (
              <BlurReveal key={idx} t={tp4} at={0.2 + idx * 0.65} dur={0.4} k={k} y={16} style={{ width: '100%' }}>
                <Glass
                  r={16 * k}
                  border={neonLit ? 'rgba(61,220,132,0.52)' : 'rgba(255,154,98,0.45)'}
                  style={{
                    width: '100%',
                    padding: `${13 * k}px ${22 * k}px`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 * k, color: '#FFFFFF', fontSize: 21 * k, fontWeight: 700 }}>
                    <Icon n="lock" size={18 * k} color={OR2} />
                    <span>{s}</span>
                  </div>
                  <Icon n="check" size={18 * k} color="#3DDC84" />
                </Glass>
              </BlurReveal>
            ))}

            <div style={{ width: '100%', height: 6 * k, borderRadius: 99, background: 'rgba(255,255,255,0.18)', overflow: 'hidden', marginTop: 6 * k }}>
              <div style={{ width: `${(beamP * 100).toFixed(1)}%`, height: '100%', background: 'linear-gradient(90deg, #FF9A62, #3DDC84)' }} />
            </div>
          </div>

          {/* Right: Gemini 4 Neon Tile reveals as template transfers */}
          <BlurReveal t={tp4} at={4.6} dur={0.45} k={k} x={26} y={0}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 * k, transform: `translate3d(0, ${floatY.toFixed(2)}px, 0)` }}>
              <LogoTile b="gemini" size={136 * k} glow={neonLit ? 1.3 : 0.4} uid="p4_g" />
              <Glass r={16 * k} border={neonLit ? 'rgba(61,220,132,0.65)' : undefined} style={{ padding: `${10 * k}px ${22 * k}px`, textAlign: 'center' }}>
                <div style={{ color: '#FFFFFF', fontSize: 24 * k, fontWeight: 700 }}>Gemini 4 Neon</div>
                <div style={{ color: neonLit ? '#3DDC84' : SKY, fontSize: 16 * k, fontWeight: 700 }}>
                  {neonLit ? '直接填槽 · 跑出一模一样' : '接收通用模板'}
                </div>
              </Glass>
            </div>
          </BlurReveal>
        </div>
      </CrossScene>
    </ClipEnvelope>
  );
}
