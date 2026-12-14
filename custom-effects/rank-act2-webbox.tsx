import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ClipEnvelope,
  CrossScene,
  EO,
  Glass,
  HYBRID,
  MacWindow,
  NativeWebBlackbox60fps,
  SpringPop,
  Stamp,
  ZH,
  fx,
} from './_rankkit';

export const meta = {
  name: '横评第2幕·拉完了网页黑盒工具',
  icon: '🚫',
  seconds: 28.26,
  fields: [
    { key: 'webboxVid', label: '网页黑盒实操录屏', type: 'image', default: '' },
    { key: 'vipTrapArt', label: '充会员3D视觉插画', type: 'image', default: '' },
    { key: 'reeditArt', label: '最后自己剪3D视觉插画', type: 'image', default: '' },
    { key: 'starBg', label: '备用底图', type: 'image', default: '' },
  ],
};

// Timeline: 30.84s -> 59.10s (local t = globalT - 30.84)
export default function RankAct2Webbox({
  durationInFrames = 1696,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const waveBars = [26, 48, 34, 62, 42, 22, 58, 70, 38, 28, 66, 52, 30, 56, 44, 64, 34, 48];
  const reelItems = [
    { txt: '× 商务握手网图错配', badge: '网图', col: '#F87171' },
    { txt: '× 口播节奏慢半拍', badge: '脱节', col: '#FBBF24' },
    { txt: '× 错别字焊死改不了', badge: '锁死', col: '#FF7A45' },
    { txt: '× 废片重抽 · -100 积分', badge: '扣费', col: '#F87171' },
    { txt: '× AI 抽卡再次翻车', badge: '重来', col: '#FB923C' },
    { txt: '× 商务握手网图错配', badge: '网图', col: '#F87171' },
  ];
  const reelY = (Math.max(0, t - 23.2) * 112) % 270;
  const creditsLeft = Math.max(0, 500 - Math.round(fx(t, 23.6, 2.6, EO) * 500));
  const stepActive = t < 24.10 ? 0 : t < 25.30 ? 1 : 2;
  const lockShake = t >= 17.6 && t <= 18.2 ? Math.round(Math.sin((t - 17.6) * 46) * 6 * k) : 0;

  return (
    <AbsoluteFill style={{ fontFamily: ZH }}>
      <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k} fadeSec={0.42}>
        {/* SCENE 1 (0.00 - 13.15s): 原生 60fps 网页黑盒交互动画（上移避让字幕！） */}
        <CrossScene t={t} start={0} end={13.15} fade={0.42} k={k} noEnter>
          <MacWindow
            k={k}
            title={t < 8.6 ? '最拉一档 · 网页一键成片黑盒' : '看着最省事 · 实际最费人'}
            tag={t < 8.6 ? '号称 3 分钟吐成片' : '实测输出'}
            tagColor={t < 8.6 ? HYBRID.slate : HYBRID.orange}
          >
            <NativeWebBlackbox60fps t={t} k={k} />
          </MacWindow>
        </CrossScene>

        {/* SCENE 2 (13.15 - 17.15s): 暗色高级翻车双卡 */}
        <CrossScene t={t} start={13.15} end={17.15} fade={0.42} k={k}>
          <div style={{ width: Math.round(1360 * k), display: 'grid', gridTemplateColumns: '1fr 1fr', gap: Math.round(28 * k), paddingBottom: Math.round(74 * k) }}>
            <SpringPop t={t} at={13.15} k={k} x={-22} y={14} floatAmp={2.2} floatPhase={0}>
              <div style={{ height: Math.round(350 * k), borderRadius: Math.round(24 * k), background: '#141821', padding: Math.round(40 * k), boxShadow: `0 ${Math.round(26 * k)}px ${Math.round(64 * k)}px rgba(20,24,33,0.22)`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: Math.round(22 * k), fontWeight: 700, color: '#FF7A45' }}>翻车 01</span>
                  <span style={{ padding: `${Math.round(4 * k)}px ${Math.round(12 * k)}px`, borderRadius: 8, background: 'rgba(239,68,68,0.18)', color: '#F87171', fontSize: Math.round(16 * k), fontWeight: 700 }}>
                    × 画面错配
                  </span>
                </div>
                <div style={{ fontSize: Math.round(44 * k), fontWeight: 700, color: '#FFFFFF', lineHeight: 1.25 }}>素材全是<br />瞎配的网图</div>
                <div style={{ fontSize: Math.round(21 * k), fontWeight: 500, color: '#94A3B8' }}>聊代码配“职场握手图”</div>
              </div>
            </SpringPop>

            <SpringPop t={t} at={15.0} k={k} x={22} y={14} floatAmp={2.2} floatPhase={1.5}>
              <div style={{ height: Math.round(350 * k), borderRadius: Math.round(24 * k), background: '#141821', padding: Math.round(40 * k), boxShadow: `0 ${Math.round(26 * k)}px ${Math.round(64 * k)}px rgba(20,24,33,0.22)`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: Math.round(22 * k), fontWeight: 700, color: '#FF7A45' }}>翻车 02</span>
                  <span style={{ padding: `${Math.round(4 * k)}px ${Math.round(12 * k)}px`, borderRadius: 8, background: 'rgba(251,191,36,0.16)', color: '#FBBF24', fontSize: Math.round(16 * k), fontWeight: 700 }}>
                    音画脱节
                  </span>
                </div>
                <div style={{ fontSize: Math.round(44 * k), fontWeight: 700, color: '#FFFFFF', lineHeight: 1.25 }}>节奏完全<br />不贴口播</div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: Math.round(6 * k), height: Math.round(48 * k) }}>
                  {waveBars.map((h, i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: `${Math.max(18, h * (0.55 + 0.45 * Math.abs(Math.sin(t * 6.2 + i * 0.65))))}%`,
                        borderRadius: 4,
                        background: i % 5 === 0 ? '#FF7A45' : '#475569',
                      }}
                    />
                  ))}
                </div>
              </div>
            </SpringPop>
          </div>
        </CrossScene>

        {/* SCENE 3 (17.15 - 22.80s): 一条焊死的单层视频 */}
        <CrossScene t={t} start={17.15} end={22.80} fade={0.42} k={k}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: Math.round(36 * k), paddingBottom: Math.round(74 * k) }}>
            <SpringPop t={t} at={17.20} k={k} y={20} speed={9}>
              <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(22 * k), transform: `translate3d(${lockShake}px, 0, 0)` }}>
                <div style={{ width: Math.round(8 * k), height: Math.round(84 * k), borderRadius: 4, background: HYBRID.orange }} />
                <div style={{ fontSize: Math.round(78 * k), fontWeight: 700, color: HYBRID.ink }}>
                  一条<span style={{ color: HYBRID.orange }}>焊死</span>的视频
                </div>
              </div>
            </SpringPop>
            <div style={{ display: 'flex', gap: Math.round(22 * k) }}>
              {['× 换不了配图', '× 改不了错字', '× 拆不了轨道'].map((txt, i) => (
                <SpringPop key={txt} t={t} at={18.6 + i * 0.24} k={k} y={18} floatAmp={2.0} floatPhase={i * 1.1}>
                  <Glass k={k} pad={18} radius={16} style={{ paddingLeft: Math.round(30 * k), paddingRight: Math.round(30 * k), color: HYBRID.ink, fontSize: Math.round(26 * k), fontWeight: 700 }}>
                    {txt}
                  </Glass>
                </SpringPop>
              ))}
            </div>
          </div>
        </CrossScene>

        {/* SCENE 4 (22.80 - 28.26s) [User Image 6 Redesigned!]: 左侧进度链条三步 + 右侧暗色工业级盲盒抽卡机！ */}
        <CrossScene t={t} start={22.80} end={28.26} fade={0.42} k={k} noExit>
          <div style={{ width: Math.round(1420 * k), display: 'grid', gridTemplateColumns: '0.92fr 1.08fr', gap: Math.round(30 * k), alignItems: 'center', paddingBottom: Math.round(74 * k) }}>
            {/* Left: 3 escalating stepper cards with active dark-highlight focus */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: Math.round(18 * k) }}>
              {[
                { at: 22.80, num: '01', txt: '先充会员', sub: 'VIP 付费墙锁死高清与时长', tag: '付费门槛' },
                { at: 24.10, num: '02', txt: '反复抽卡', sub: '一处不对就全片重抽扣积分', tag: '持续烧分' },
                { at: 25.30, num: '03', txt: '最后还得自己剪', sub: '折腾半天仍是废片，推倒重来', tag: '时间白搭' },
              ].map((st, idx) => {
                const isLit = stepActive === idx;
                return (
                  <SpringPop key={st.num} t={t} at={st.at} k={k} x={-18} y={10}>
                    <div
                      style={{
                        borderRadius: Math.round(20 * k),
                        background: isLit ? '#141821' : HYBRID.ivoryCard,
                        padding: `${Math.round(22 * k)}px ${Math.round(26 * k)}px`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: Math.round(18 * k),
                        transform: `translate3d(${isLit ? Math.round(12 * k) : 0}px, 0, 0)`,
                        boxShadow: isLit
                          ? `0 ${Math.round(24 * k)}px ${Math.round(56 * k)}px rgba(20,24,33,0.24)`
                          : `0 ${Math.round(12 * k)}px ${Math.round(30 * k)}px rgba(26,22,18,0.09)`,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(18 * k) }}>
                        <div style={{ width: Math.round(44 * k), height: Math.round(44 * k), borderRadius: 12, background: isLit ? HYBRID.orange : HYBRID.orangeSoft, color: isLit ? '#FFFFFF' : HYBRID.orange, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(20 * k), fontWeight: 700, fontFamily: 'Consolas, monospace', flexShrink: 0 }}>
                          {st.num}
                        </div>
                        <div>
                          <div style={{ fontSize: Math.round(28 * k), fontWeight: 700, color: isLit ? '#FFFFFF' : HYBRID.ink }}>{st.txt}</div>
                          <div style={{ fontSize: Math.round(17 * k), fontWeight: 500, color: isLit ? '#94A3B8' : HYBRID.slate, marginTop: Math.round(3 * k) }}>{st.sub}</div>
                        </div>
                      </div>
                      <span style={{ padding: `${Math.round(4 * k)}px ${Math.round(10 * k)}px`, borderRadius: 6, background: isLit ? 'rgba(255,122,69,0.18)' : 'rgba(88,108,130,0.10)', color: isLit ? '#FF7A45' : HYBRID.slate, fontSize: Math.round(14 * k), fontWeight: 700, flexShrink: 0 }}>
                        {st.tag}
                      </span>
                    </div>
                  </SpringPop>
                );
              })}
            </div>

            {/* Right: Sleek Dark-Slate Gacha Machine UI with credit-drain meter & center spotlight reel */}
            <SpringPop t={t} at={23.0} k={k} x={20} y={10}>
              <div
                style={{
                  borderRadius: Math.round(24 * k),
                  background: '#141821',
                  padding: Math.round(32 * k),
                  boxShadow: `0 ${Math.round(28 * k)}px ${Math.round(70 * k)}px rgba(20,24,33,0.26)`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: Math.round(20 * k),
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(10 * k) }}>
                    <span style={{ width: Math.round(10 * k), height: Math.round(10 * k), borderRadius: 99, background: '#EF4444' }} />
                    <span style={{ fontSize: Math.round(24 * k), fontWeight: 700, color: '#FFFFFF' }}>云端盲盒抽卡实况</span>
                  </div>
                  <span style={{ fontSize: Math.round(22 * k), fontWeight: 700, color: creditsLeft === 0 ? '#F87171' : '#FACC15', fontFamily: 'Consolas, monospace' }}>
                    剩余积分：{creditsLeft}
                  </span>
                </div>

                {/* Real-time credit drain bar */}
                <div style={{ width: '100%', height: Math.round(8 * k), borderRadius: 99, background: '#232938', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.round((creditsLeft / 500) * 100)}%`, height: '100%', background: 'linear-gradient(90deg, #EF4444, #F59E0B)', borderRadius: 99 }} />
                </div>

                {/* Recessed 3-row Slot Machine Window with center orange lock frame + top/bottom fade masks */}
                <div style={{ height: Math.round(162 * k), overflow: 'hidden', borderRadius: Math.round(14 * k), background: '#0B0E14', position: 'relative' }}>
                  {/* Center target band */}
                  <div style={{ position: 'absolute', left: 10, right: 10, top: Math.round(54 * k), height: Math.round(54 * k), borderRadius: 10, background: 'rgba(217,83,34,0.14)', border: '1.5px solid rgba(255,122,69,0.55)', pointerEvents: 'none', zIndex: 2 }} />
                  <div style={{ transform: `translate3d(0, ${Math.round(-reelY * k)}px, 0)` }}>
                    {reelItems.map((it, idx) => (
                      <div key={idx} style={{ height: Math.round(54 * k), padding: `0 ${Math.round(24 * k)}px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: Math.round(22 * k), fontWeight: 700, color: it.col }}>
                        <span>{it.txt}</span>
                        <span style={{ fontSize: Math.round(14 * k), padding: '2px 10px', borderRadius: 6, background: 'rgba(255,255,255,0.08)', color: '#CBD5E1' }}>{it.badge}</span>
                      </div>
                    ))}
                  </div>
                  {/* Top & bottom dark gradient masks */}
                  <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: Math.round(42 * k), background: 'linear-gradient(180deg, #0B0E14, transparent)', pointerEvents: 'none', zIndex: 3 }} />
                  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: Math.round(42 * k), background: 'linear-gradient(0deg, #0B0E14, transparent)', pointerEvents: 'none', zIndex: 3 }} />
                </div>

                <div style={{ height: Math.round(74 * k), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Stamp k={k} progress={fx(t, 26.45, 0.34, EO)} color={HYBRID.orange} text="综合评级：拉完了" rotate={-2} />
                </div>
              </div>
            </SpringPop>
          </div>
        </CrossScene>
      </ClipEnvelope>
    </AbsoluteFill>
  );
}
