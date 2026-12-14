import React from 'react';
import { AbsoluteFill, Loop, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ClipEnvelope,
  CrossScene,
  EO,
  Glass,
  HYBRID,
  MacWindow,
  SmoothCursor,
  SpringPop,
  Stamp,
  ZH,
  fx,
  springVal,
} from './_rankkit';

export const meta = {
  name: '横评第3幕·豆包连剪映与开源平替',
  icon: '✂️',
  seconds: 42.86,
  fields: [
    { key: 'jianyingVid', label: '剪映桌面概览实拍', type: 'image', default: '' },
    { key: 'doubaoCutVid', label: '豆包连剪映砍气口字幕录屏', type: 'image', default: '' },
    { key: 'jianyingVipVid', label: '剪映VIP会员墙与短板录屏', type: 'image', default: '' },
    { key: 'openVid', label: '开源平替实操录屏', type: 'image', default: '' },
    { key: 'starBg', label: '备用底图', type: 'image', default: '' },
  ],
};

/** Native 60fps Jianying Effects & Templates Library showing golden VIP paywall badges (adds visual richness to Act 3!) */
function NativeJianyingVipGrid60fps({ t, k }: { t: number; k: number }) {
  const lt = Math.max(0, t - 21.4);
  const cards = [
    { title: '3D 运镜高级转场', cat: '特效 · 热门', grad: 'linear-gradient(135deg, #1E293B, #334155)' },
    { title: '科技感数据图表卡', cat: '贴纸 · 动效', grad: 'linear-gradient(135deg, #172554, #1E3A8A)' },
    { title: '苹果风弹性花字', cat: '文字 · 模板', grad: 'linear-gradient(135deg, #312E81, #4338CA)' },
    { title: 'AI 镜头追踪标注', cat: '智能 · 追踪', grad: 'linear-gradient(135deg, #134E4A, #115E59)' },
    { title: '电影级胶片调色', cat: '滤镜 · 专业', grad: 'linear-gradient(135deg, #451A03, #78350F)' },
    { title: '4K 60fps 无水印导出', cat: '导出 · 旗舰', grad: 'linear-gradient(135deg, #3B0764, #581C87)' },
  ];
  const hoverIdx = lt < 1.4 ? 1 : lt < 2.8 ? 2 : 0;

  return (
    <div style={{ width: '100%', height: '100%', background: '#111318', padding: Math.round(24 * k), display: 'flex', flexDirection: 'column', gap: Math.round(18 * k), fontFamily: ZH, position: 'relative' }}>
      {/* Top Jianying Effects Tab Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: Math.round(12 * k), borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', gap: Math.round(22 * k), fontSize: Math.round(18 * k), fontWeight: 700 }}>
          <span style={{ color: '#94A3B8' }}>媒体</span>
          <span style={{ color: '#94A3B8' }}>音频</span>
          <span style={{ color: '#FFFFFF', borderBottom: '2.5px solid #F5C45E', paddingBottom: 4 }}>特效 / 高级动效</span>
          <span style={{ color: '#94A3B8' }}>转场</span>
          <span style={{ color: '#94A3B8' }}>滤镜</span>
        </div>
        <div style={{ padding: `${Math.round(5 * k)}px ${Math.round(14 * k)}px`, borderRadius: 99, background: 'linear-gradient(90deg, #F7CE68, #E5A93B)', color: '#1A140A', fontSize: Math.round(14 * k), fontWeight: 700 }}>
          👑 开通专业版 VIP
        </div>
      </div>

      {/* 6 Effect Cards — Every good one locked with golden VIP badge */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: Math.round(18 * k) }}>
        {cards.map((c, idx) => {
          const isHov = hoverIdx === idx;
          const sp = springVal(lt, idx * 0.08, 9);
          return (
            <div
              key={c.title}
              style={{
                borderRadius: Math.round(14 * k),
                background: c.grad,
                padding: Math.round(18 * k),
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                opacity: Math.min(1, sp * 1.4),
                border: isHov ? '2px solid #F5C45E' : '1px solid rgba(255,255,255,0.08)',
                boxShadow: isHov ? '0 14px 32px rgba(245,196,94,0.22)' : 'none',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: Math.round(14 * k), color: 'rgba(255,255,255,0.72)', fontWeight: 500 }}>{c.cat}</span>
                <span style={{ padding: `${Math.round(3 * k)}px ${Math.round(10 * k)}px`, borderRadius: 6, background: 'linear-gradient(90deg, #F7CE68, #E5A93B)', color: '#1A140A', fontSize: Math.round(13 * k), fontWeight: 700 }}>
                  VIP
                </span>
              </div>
              <div>
                <div style={{ fontSize: Math.round(22 * k), fontWeight: 700, color: '#FFFFFF' }}>{c.title}</div>
                <div style={{ fontSize: Math.round(14 * k), color: '#F5C45E', marginTop: Math.round(6 * k), fontWeight: 600 }}>🔒 开通 VIP 后可用</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom notice bar */}
      <div style={{ padding: `${Math.round(10 * k)}px ${Math.round(16 * k)}px`, borderRadius: 10, background: 'rgba(245,196,94,0.10)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: Math.round(15 * k), color: '#F5C45E', fontWeight: 600 }}>
        <span>⚠ 无法根据口播文案主动生成定制画面与科技动效</span>
        <span>全部高级模板均需付费会员</span>
      </div>

      <SmoothCursor
        t={lt}
        k={k}
        keys={[
          { t: 0.2, x: 48, y: 34 },
          { t: 1.5, x: 80, y: 34, click: true },
          { t: 2.9, x: 22, y: 36, click: true },
        ]}
      />
    </div>
  );
}

// Timeline: 58.64s -> 101.50s (local t = globalT - 58.64)
// Exact cue: "而且好看点的功能全需要会员" = global 84.52s -> local t = 25.88s!
export default function RankAct3Jianying({
  jianyingVid = '',
  doubaoCutVid = '',
  openVid = '',
  durationInFrames = 2572,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const jyVisUrl = 'http://127.0.0.1:3001/media/rk14jyvis001.mp4';
  const vipSp = springVal(t, 25.60, 8.5);
  const vipOp = Math.min(1, Math.max(0, (t - 25.60) / 0.18));
  const shimmerX = ((Math.max(0, t - 26.0) * 140) % 240) - 60;

  return (
    <AbsoluteFill style={{ fontFamily: ZH }}>
      <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k} fadeSec={0.42}>
        {/* SCENE 1 (0.00 - 5.95s): 双无边悬浮 macOS 窗并排 */}
        <CrossScene t={t} start={0} end={5.95} fade={0.42} k={k} noEnter>
          <div style={{ width: Math.round(1460 * k), display: 'grid', gridTemplateColumns: '1fr 1fr', gap: Math.round(24 * k), marginBottom: Math.round(78 * k) }}>
            <SpringPop t={t} at={0.05} k={k} x={-20} y={14} floatAmp={2.0} floatPhase={0}>
              <MacWindow k={k} compact width={0} height={448} title="A · 豆包连剪映专业版" tag="实拍桌面" tagColor={HYBRID.orange}>
                {jianyingVid ? (
                  <Sequence from={0} durationInFrames={Math.round(6.6 * fps)} layout="none">
                    <OffthreadVideo src={jianyingVid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </Sequence>
                ) : null}
              </MacWindow>
            </SpringPop>

            <SpringPop t={t} at={2.60} k={k} x={20} y={14} floatAmp={2.0} floatPhase={1.5}>
              <MacWindow k={k} compact width={0} height={448} title="B · 开源免费剪映平替" tag="本地离线" tagColor={HYBRID.slate}>
                {openVid ? (
                  <Sequence from={Math.round(2.4 * fps)} durationInFrames={Math.round(4.2 * fps)} layout="none">
                    <OffthreadVideo src={openVid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </Sequence>
                ) : null}
              </MacWindow>
            </SpringPop>
          </div>
        </CrossScene>

        {/* SCENE 2A (5.95 - 12.60s): 统一 16:9 无边悬浮窗展示豆包+剪映粗剪实录 */}
        <CrossScene t={t} start={5.95} end={12.60} fade={0.42} k={k}>
          <MacWindow k={k} title="比黑盒靠谱多了 · 豆包 + 剪映粗剪实录" tag="时间轴 + 字幕砍气口" tagColor={HYBRID.slate}>
            {doubaoCutVid ? (
              <Sequence from={Math.round(5.6 * fps)} durationInFrames={Math.round(7.6 * fps)} layout="none">
                <OffthreadVideo src={doubaoCutVid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </Sequence>
            ) : null}
          </MacWindow>
        </CrossScene>

        {/* SCENE 2B (12.60 - 16.60s): 3 条物理弹簧优点卡 */}
        <CrossScene t={t} start={12.60} end={16.60} fade={0.42} k={k}>
          <div style={{ width: Math.round(1140 * k), display: 'flex', flexDirection: 'column', gap: Math.round(20 * k), paddingBottom: Math.round(74 * k) }}>
            <SpringPop t={t} at={12.60} k={k} x={-16} y={0}>
              <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(16 * k), marginBottom: Math.round(6 * k) }}>
                <div style={{ width: Math.round(7 * k), height: Math.round(46 * k), borderRadius: 4, background: HYBRID.orange }} />
                <div style={{ fontSize: Math.round(46 * k), fontWeight: 700, color: HYBRID.ink }}>已有素材做粗剪 · 完全够用</div>
              </div>
            </SpringPop>
            {['✓ 真实可视化多轨时间轴', '✓ 一键出字幕 + 自动砍气口', '✓ 已有实拍素材，粗剪效率高'].map((line, i) => (
              <SpringPop key={line} t={t} at={12.70 + i * 0.22} k={k} x={-20} y={8} floatAmp={1.5} floatPhase={i * 0.9}>
                <Glass k={k} pad={24} radius={18} style={{ fontSize: Math.round(30 * k), fontWeight: 700, color: i === 2 ? HYBRID.orange : HYBRID.ink }}>
                  {line}
                </Glass>
              </SpringPop>
            ))}
          </div>
        </CrossScene>

        {/* SCENE 3 (16.60 - 28.65s) [User Request!]: 3段丰富剪映画面：多轨编辑实拍 → VIP 特效模板墙 → 25.60s VIP 付费弹窗！ */}
        <CrossScene t={t} start={16.60} end={28.65} fade={0.42} k={k}>
          <MacWindow
            k={k}
            title={t < 21.4 ? '豆包 + 剪映 · 强在粗剪快、多轨编辑方便' : t < 25.6 ? '短板 · 画面不能主动生成，高级特效全锁 VIP' : '短板 · 好看点的功能全需要 VIP 会员'}
            tag={t < 21.4 ? '实拍剪映时间轴' : t < 25.6 ? '高级特效全标 VIP' : '⚠ VIP 会员锁死'}
            tagColor={HYBRID.orange}
          >
            <div style={{ position: 'relative', width: '100%', height: '100%' }}>
              {t < 21.65 ? (
                <Sequence from={Math.round(16.2 * fps)} durationInFrames={Math.round(5.8 * fps)} layout="none">
                  <OffthreadVideo src={jyVisUrl} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </Sequence>
              ) : (
                <NativeJianyingVipGrid60fps t={t} k={k} />
              )}

              {vipOp > 0.01 ? (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: `rgba(8, 10, 14, ${(0.68 * vipOp).toFixed(3)})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 20,
                  }}
                >
                  <div
                    style={{
                      width: Math.round(640 * k),
                      borderRadius: Math.round(22 * k),
                      background: '#161412',
                      border: `2px solid #E5B24C`,
                      boxShadow: `0 ${Math.round(30 * k)}px ${Math.round(76 * k)}px rgba(0,0,0,0.78)`,
                      padding: `${Math.round(34 * k)}px ${Math.round(38 * k)}px`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: Math.round(22 * k),
                      opacity: vipOp,
                      transform: `translate3d(0, ${Math.round((1 - vipSp) * 26 * k)}px, 0)`,
                    }}
                  >
                    <div style={{ fontSize: Math.round(20 * k), fontWeight: 700, color: '#F5C45E' }}>👑 剪映专业版 VIP 会员</div>
                    <div style={{ fontSize: Math.round(32 * k), fontWeight: 700, color: '#FFFFFF' }}>解锁该高级特效与无水印导出</div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: Math.round(18 * k), width: '100%' }}>
                      <div style={{ padding: `${Math.round(20 * k)}px`, borderRadius: Math.round(14 * k), background: 'rgba(229,178,76,0.14)', border: `1.5px solid #E5B24C`, textAlign: 'center' }}>
                        <div style={{ fontSize: Math.round(16 * k), color: '#E5C67A', fontWeight: 600 }}>连续包年 VIP</div>
                        <div style={{ fontSize: Math.round(38 * k), color: '#FFFFFF', fontWeight: 700, marginTop: Math.round(6 * k) }}>¥258<span style={{ fontSize: Math.round(16 * k), color: '#B8B0A0' }}>/年</span></div>
                      </div>
                      <div style={{ padding: `${Math.round(20 * k)}px`, borderRadius: Math.round(14 * k), background: 'rgba(255,255,255,0.05)', border: `1.2px solid rgba(255,255,255,0.16)`, textAlign: 'center' }}>
                        <div style={{ fontSize: Math.round(16 * k), color: '#B8B0A0', fontWeight: 600 }}>连续包月 VIP</div>
                        <div style={{ fontSize: Math.round(38 * k), color: '#FFFFFF', fontWeight: 700, marginTop: Math.round(6 * k) }}>¥39<span style={{ fontSize: Math.round(16 * k), color: '#B8B0A0' }}>/月</span></div>
                      </div>
                    </div>

                    <div
                      style={{
                        position: 'relative',
                        overflow: 'hidden',
                        width: '100%',
                        padding: `${Math.round(16 * k)}px`,
                        borderRadius: Math.round(12 * k),
                        background: 'linear-gradient(90deg, #F7CE68, #E5A93B)',
                        color: '#1A140A',
                        fontSize: Math.round(22 * k),
                        fontWeight: 700,
                        textAlign: 'center',
                      }}
                    >
                      立即开通 VIP 会员继续使用
                      <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${shimmerX}%`, width: '32%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)', transform: 'skewX(-20deg)' }} />
                    </div>
                  </div>

                  <SmoothCursor
                    t={t}
                    k={k}
                    keys={[
                      { t: 25.85, x: 72, y: 76 },
                      { t: 26.85, x: 51, y: 69, click: true },
                    ]}
                  />
                </div>
              ) : null}
            </div>
          </MacWindow>
        </CrossScene>

        {/* SCENE 4A (28.65 - 36.40s): 统一 16:9 尺寸展示开源平替 */}
        <CrossScene t={t} start={28.65} end={36.40} fade={0.42} k={k}>
          <MacWindow k={k} title="开源免费剪映平替 · 0 元本地跑" tag="但科技动效全靠手拼" tagColor={HYBRID.slate}>
            {openVid ? (
              <Sequence from={Math.round(28.2 * fps)} durationInFrames={Math.round(8.8 * fps)} layout="none">
                <OffthreadVideo src={openVid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </Sequence>
            ) : null}
          </MacWindow>
        </CrossScene>

        {/* SCENE 4B (36.40 - 42.86s): 动感总结 + 中间档盖章 */}
        <CrossScene t={t} start={36.40} end={42.86} fade={0.42} k={k} noExit>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: Math.round(34 * k), paddingBottom: Math.round(74 * k) }}>
            <SpringPop t={t} at={36.45} k={k} y={18}>
              <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(20 * k) }}>
                <div style={{ width: Math.round(8 * k), height: Math.round(78 * k), borderRadius: 4, background: HYBRID.orange }} />
                <div style={{ fontSize: Math.round(64 * k), fontWeight: 700, color: HYBRID.ink }}>
                  省了会员钱，搭进<span style={{ color: HYBRID.orange }}>手拼时间</span>
                </div>
              </div>
            </SpringPop>

            <div style={{ display: 'flex', gap: Math.round(22 * k) }}>
              {['× 不能 AI 生成卡片', '× 标注转场全靠手调', '× 一帧一帧效率低'].map((x, i) => (
                <SpringPop key={x} t={t} at={37.0 + i * 0.22} k={k} y={18} floatAmp={2.0} floatPhase={i * 0.9}>
                  <Glass k={k} pad={18} radius={16} style={{ paddingLeft: Math.round(26 * k), paddingRight: Math.round(26 * k), color: HYBRID.slate, fontSize: Math.round(24 * k), fontWeight: 700 }}>
                    {x}
                  </Glass>
                </SpringPop>
              ))}
            </div>

            <div style={{ height: Math.round(76 * k), display: 'flex', alignItems: 'center' }}>
              <Stamp k={k} progress={fx(t, 40.35, 0.34, EO)} color={HYBRID.orange} text="综合评级：中间档 · 粗剪可用" rotate={-2} />
            </div>
          </div>
        </CrossScene>
      </ClipEnvelope>
    </AbsoluteFill>
  );
}
