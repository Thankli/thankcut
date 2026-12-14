import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlurReveal, C, ClipEnvelope, CREAM, CrossScene, EIO, EN, EO, fx, Glass, Hi, Icon, MONO, OR2, Pill, SKY } from './_v7kit';

export const meta = {
  name: 'v7核心一·悬浮安全区物理弹回与呼吸取景框',
  icon: '📐',
  seconds: 21,
  fields: [
    { key: 'liveAt', label: '进入安全区实演秒数', type: 'number', min: 4, max: 14, step: 0.1, default: 10.07 },
  ],
};

export default function V7PillarOne({
  liveAt = 10.07,
  durationInFrames = 1260,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  // Exact subtitle cues inside 50.70 -> 71.70s:
  //   0.00 - 10.07s (50.70-60.77s):
  //     0.08s: "这份通用模板到底写了哪三个核心地方？" -> 3 roadmap cards BlurReveal sequentially
  //     3.07s: "第一，把视觉设计系统和安全区规范" -> Smooth EIO spotlight lifts Card 01
  //     6.27s: "说白了就是先给画面立规矩，才不烧心" -> Smooth upward glide + orange pill underneath
  //   10.07 - 21.00s (60.77-71.70s): CrossScene into floating 16:9 viewport!
  //     10.07s (tl 0.00s): "背景统一质感"
  //     11.35s (tl 1.28s): "卡片统一留白" -> cyan 64px margin draws
  //     12.37s (tl 2.30s): "最底下划出安全字幕带" -> red laser line draws
  //     14.82s (tl 4.75s): "图表弹窗一律不准越线压字" -> popup physically drops & bounces off laser!
  //     17.22s (tl 7.15s): "每跳一句口播，镜头跟着推拉才有呼吸感" -> viewfinder brackets breathe!
  const lAt = Number(liveAt) || 10.07;

  const hl01P = fx(t, 3.07, 0.48, EIO);
  const ruleP = fx(t, 6.27, 0.55, EIO);

  const tl = Math.max(0, t - lAt);
  const step = tl < 1.28 ? 1 : tl < 2.3 ? 2 : tl < 7.15 ? 3 : 4;
  const marginP = fx(tl, 1.25, 0.52, EO);
  const laserP = fx(tl, 2.28, 0.58, EO);

  const dropY =
    tl >= 4.45 && tl < 5.1
      ? interpolate(tl, [4.45, 5.1], [0, 114 * k], { ...C, easing: Easing.quad })
      : tl >= 5.1
        ? interpolate(tl, [5.1, 5.7], [114 * k, 0], { ...C, easing: EO })
        : 0;
  const hitBarrier = tl >= 5.02 && tl < 6.2;
  const breath = step === 4 ? Math.sin((tl - 7.15) * 3.8) : 0;

  return (
    <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k}>
      {/* SCENE 1 (0.00 - 10.07s): 3-CORE ROADMAP -> SMOOTH SPOTLIGHT 01 -> SILKY UPWARD GLIDE */}
      <CrossScene t={t} start={0} end={lAt} k={k} noEnter>
        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 28 * k,
            transform: `translate3d(0, ${(-ruleP * 38 * k).toFixed(2)}px, 0)`,
          }}
        >
          <div style={{ color: '#FFFFFF', fontSize: 48 * k, fontWeight: 700, textShadow: '0 2px 12px rgba(4,14,38,0.45)' }}>
            <Hi s="通用模板最核心的【三个地方】" />
          </div>
          <div style={{ display: 'flex', gap: 26 * k }}>
            {[
              { n: '01', ic: 'layers', title: '视觉系统 & 安全区', sub: '先给画面立规矩，才不烧心', isFirst: true },
              { n: '02', ic: 'sliders', title: '组件封装 & 节奏红线', sub: '一箱拼图交给 Neon 直接拼', isFirst: false },
              { n: '03', ic: 'clock', title: '逐字抢拍 & 同步录屏', sub: '提前 0.1s + 自动隐私打码', isFirst: false },
            ].map((c, idx) => {
              const lift = c.isFirst ? -14 * hl01P * k : 0;
              const sc = c.isFirst ? 1 + 0.04 * hl01P : 1 - 0.02 * hl01P;
              const dim = c.isFirst ? 1 : 1 - 0.45 * hl01P;
              const hi = c.isFirst && hl01P > 0.35;
              return (
                <BlurReveal key={idx} t={t} at={0.2 + idx * 0.45} dur={0.42} k={k} y={20}>
                  <Glass
                    r={24 * k}
                    hi={hi}
                    border={hi ? OR2 : undefined}
                    style={{
                      width: 440 * k,
                      padding: `${28 * k}px ${28 * k}px`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14 * k,
                      opacity: dim,
                      transform: `translate3d(0, ${lift.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: hi ? OR2 : SKY, fontFamily: EN, fontSize: 32 * k, fontWeight: 800 }}>{c.n}</span>
                      <Icon n={c.ic} size={28 * k} color={hi ? OR2 : SKY} />
                    </div>
                    <div style={{ color: '#FFFFFF', fontSize: 28 * k, fontWeight: 700 }}>{c.title}</div>
                    <div style={{ color: CREAM, fontSize: 19 * k, fontWeight: 700 }}>{c.sub}</div>
                  </Glass>
                </BlurReveal>
              );
            })}
          </div>

          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '100%',
              marginTop: 28 * k,
              whiteSpace: 'nowrap',
              opacity: ruleP,
              transform: `translate3d(-50%, ${((1 - ruleP) * 32 * k).toFixed(2)}px, 0) scale(${(0.92 + 0.08 * ruleP).toFixed(3)})`,
            }}
          >
            <Pill icon="shield" size={24 * k}>
              先给画面立规矩 · 后续才不烧心
            </Pill>
          </div>
        </div>
      </CrossScene>

      {/* SCENE 2 (10.07 - 21.00s): FLOATING 16:9 VIEWPORT WITH 4 WORD-SYNCED LIVE DEMOS */}
      <CrossScene t={t} start={lAt} end={26} k={k} noExit>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 * k }}>
          <div
            style={{
              width: 960 * k,
              height: 540 * k,
              borderRadius: 22 * k,
              padding: 8 * k,
              background: 'rgba(255,255,255,0.90)',
              boxShadow: `0 ${40 * k}px ${86 * k}px rgba(4,14,38,0.48)`,
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                borderRadius: 15 * k,
                overflow: 'hidden',
                background: 'linear-gradient(180deg, #0D2E68 0%, #1E75BC 52%, #EA7A42 100%)',
              }}
            >
              <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0 5px, transparent 5px 13px)' }} />

              {marginP > 0 ? (
                <div
                  style={{
                    position: 'absolute',
                    top: 28 * k,
                    left: 42 * k,
                    right: 42 * k,
                    bottom: 96 * k,
                    border: `2px dashed rgba(134,216,255,${(0.88 * marginP).toFixed(2)})`,
                    borderRadius: 14 * k,
                  }}
                >
                  <div style={{ position: 'absolute', top: -13 * k, left: 16 * k, padding: `${2 * k}px ${10 * k}px`, borderRadius: 6 * k, background: '#0A224A', color: SKY, fontFamily: MONO, fontSize: 14 * k, fontWeight: 700 }}>
                    统一留白 · 64px
                  </div>
                </div>
              ) : null}

              <Glass
                r={18 * k}
                border={hitBarrier ? '#FF5A4D' : step === 4 ? OR2 : SKY}
                style={{
                  position: 'absolute',
                  top: 96 * k,
                  left: 150 * k,
                  right: 150 * k,
                  height: 210 * k,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10 * k,
                  transform: `translate3d(0, ${(dropY + breath * -8 * k).toFixed(2)}px, 0) scale(${(1 + breath * 0.03).toFixed(4)})`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 * k, color: hitBarrier ? '#FFE2DC' : SKY, fontSize: 19 * k, fontWeight: 700 }}>
                  <Icon n={hitBarrier ? 'shield' : step === 4 ? 'video' : 'layers'} size={20 * k} color={hitBarrier ? '#FF9A85' : SKY} />
                  <span>{hitBarrier ? '安全线触发拦截 · 自动回弹' : step === 4 ? '口播微推拉 · 画面呼吸感' : '图表 / 弹窗安全区'}</span>
                </div>
                <div style={{ color: '#FFFFFF', fontSize: 27 * k, fontWeight: 700 }}>
                  {step === 1 ? '背景统一天空竖纹质感' : step === 2 ? '卡片统一留白不拥挤' : step === 3 ? '一律不准越线压字' : '每跳一句口播柔和呼吸'}
                </div>
              </Glass>

              {step === 4 ? (
                <>
                  {[
                    { top: 20 * k - breath * 12 * k, left: 24 * k - breath * 12 * k, bt: true, bl: true },
                    { top: 20 * k - breath * 12 * k, right: 24 * k - breath * 12 * k, bt: true, br: true },
                    { bottom: 92 * k - breath * 12 * k, left: 24 * k - breath * 12 * k, bb: true, bl: true },
                    { bottom: 92 * k - breath * 12 * k, right: 24 * k - breath * 12 * k, bb: true, br: true },
                  ].map((b, i) => (
                    <div
                      key={i}
                      style={{
                        position: 'absolute',
                        top: b.top,
                        left: b.left,
                        right: b.right,
                        bottom: b.bottom,
                        width: 40 * k,
                        height: 40 * k,
                        borderTop: b.bt ? `4px solid ${OR2}` : undefined,
                        borderBottom: b.bb ? `4px solid ${OR2}` : undefined,
                        borderLeft: b.bl ? `4px solid ${OR2}` : undefined,
                        borderRight: b.br ? `4px solid ${OR2}` : undefined,
                      }}
                    />
                  ))}
                </>
              ) : null}

              <div style={{ position: 'absolute', left: 0, bottom: 82 * k, width: `${(laserP * 100).toFixed(1)}%`, height: 4 * k, background: '#FF5A4D', boxShadow: `0 0 ${18 * k}px #FF5A4D` }} />
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 82 * k, background: 'rgba(8,20,46,0.78)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 * k }}>
                <Pill size={16 * k}>安全字幕带 y ≥ 84%</Pill>
                <span style={{ color: '#FFFFFF', fontSize: 19 * k, fontWeight: 700 }}>图表弹窗一律不准越线压字</span>
              </div>
            </div>
          </div>

          <div style={{ width: 470 * k, display: 'flex', flexDirection: 'column', gap: 16 * k }}>
            {[
              { n: '01', title: '背景统一质感', sub: '高清天空竖纹玻璃全片统一', at: 0 },
              { n: '02', title: '卡片统一留白', sub: '固定边距网格，清爽不压抑', at: 1.25 },
              { n: '03', title: '安全字幕红线', sub: 'y ≥ 84% 严禁弹窗越线压字', at: 2.25 },
              { n: '04', title: '镜头呼吸感', sub: '每跳一句口播柔和推拉微动', at: 7.1 },
            ].map((r, idx) => {
              const active = step === idx + 1;
              const done = step > idx + 1;
              return (
                <BlurReveal key={idx} t={tl} at={r.at} dur={0.35} k={k} x={24} y={0}>
                  <Glass
                    r={18 * k}
                    hi={active}
                    border={active ? OR2 : done ? 'rgba(61,220,132,0.45)' : undefined}
                    style={{
                      padding: `${16 * k}px ${22 * k}px`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16 * k,
                    }}
                  >
                    <div
                      style={{
                        width: 44 * k,
                        height: 44 * k,
                        borderRadius: 12 * k,
                        background: active ? 'linear-gradient(135deg, #DF5117, #C43B0B)' : done ? 'rgba(61,220,132,0.24)' : 'rgba(134,216,255,0.14)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontFamily: EN,
                        fontWeight: 800,
                        fontSize: 20 * k,
                        flexShrink: 0,
                      }}
                    >
                      {done ? <Icon n="check" size={20 * k} color="#3DDC84" /> : r.n}
                    </div>
                    <div>
                      <div style={{ color: '#FFFFFF', fontSize: 23 * k, fontWeight: 700 }}>{r.title}</div>
                      <div style={{ color: CREAM, fontSize: 16 * k, fontWeight: 700, marginTop: 2 * k }}>{r.sub}</div>
                    </div>
                  </Glass>
                </BlurReveal>
              );
            })}
          </div>
        </div>
      </CrossScene>
    </ClipEnvelope>
  );
}
