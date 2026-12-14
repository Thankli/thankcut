import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ClipEnvelope,
  CrossScene,
  EO,
  FlowArrow,
  Glass,
  HYBRID,
  MacWindow,
  NativeWebBlackbox60fps,
  SpringPop,
  ZH,
  fx,
  springVal,
} from './_rankkit';

export const meta = {
  name: '横评第1幕·四套实测与三硬指标',
  icon: '🏆',
  seconds: 31.3,
  fields: [
    { key: 'webboxVid', label: '00s快切1·网页黑盒录屏', type: 'image', default: '' },
    { key: 'jyRoughVid', label: '01s快切2·豆包剪映录屏', type: 'image', default: '' },
    { key: 'fableVid', label: '02s快切3·Fable5.2代码动效', type: 'image', default: '' },
    { key: 'splitImg', label: '03s快切4·反重力MCP分屏', type: 'image', default: '' },
    { key: 'v7Vid', label: '60fps高级动效实拍', type: 'image', default: '' },
    { key: 'dragVid', label: '随时调整鼠标拖拽实拍', type: 'image', default: '' },
    { key: 'mindArt', label: '剪辑思维3D视觉插画', type: 'image', default: '' },
    { key: 'starBg', label: '备用底图', type: 'image', default: '' },
  ],
};

/** 100% Plan B Stone + HarmonyOS Sans SC + Fable 5.2 Grade UI Cards + Zero Subtitle Overlap! */
export default function RankAct1Hook({
  jyRoughVid = '',
  fableVid = '',
  splitImg = '',
  dragVid = '',
  durationInFrames = 1878,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const blocks = [
    { rank: '夯爆了', name: '谷歌反重力 + MCP', sub: '高质感 · 随时微调', score: 98, role: 'orange' as const, kind: 'mcp' },
    { rank: '排第二', name: 'Remotion 代码', sub: '电影级 · 但盲剪贵', score: 82, role: 'ink' as const, kind: 'code' },
    { rank: '中间档', name: '豆包+剪映 / 开源', sub: '粗剪快 · 缺高级动效', score: 62, role: 'slate' as const, kind: 'cut' },
    { rank: '拉完了', name: '网页一键黑盒', sub: '瞎配网图 · 焊死改不动', score: 20, role: 'muted' as const, kind: 'lock' },
  ];

  const costBurn = Math.round(fx(t, 16.7, 1.5, EO) * 199);
  const slashP = fx(t, 24.25, 0.42, EO);
  const slashRecoil = t >= 24.58 && t <= 24.95 ? Math.round(Math.sin((t - 24.58) * 44) * 5 * k * Math.exp(-(t - 24.58) * 7)) : 0;

  // Scene 4B (26.90 - 31.30s): Active node relay (0 -> 1 -> 2)
  const mindActiveIdx = t < 28.05 ? 0 : t < 29.15 ? 1 : 2;

  return (
    <AbsoluteFill style={{ fontFamily: ZH }}>
      <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k} fadeSec={0.42} noEnter>
        {/* SCENE 1 (0.00 - 4.45s): 2×2 组合全景 — 无灰细边纯弥散悬浮 + 左上角原生 60fps 黑盒 */}
        <CrossScene t={t} start={0} end={4.45} fade={0.42} k={k} noEnter>
          <div style={{ width: Math.round(1320 * k), marginBottom: Math.round(82 * k), display: 'grid', gridTemplateColumns: '1fr 1fr', gap: Math.round(18 * k) }}>
            <SpringPop t={t} at={0.0} k={k} y={16} floatAmp={2.0} floatPhase={0}>
              <MacWindow k={k} compact width={0} height={352} title="01 · 网页黑盒一键成片" tag="方案 01" tagColor={HYBRID.slate}>
                <NativeWebBlackbox60fps t={t + 2.8} k={k} compact />
              </MacWindow>
            </SpringPop>

            <SpringPop t={t} at={0.18} k={k} y={16} floatAmp={2.0} floatPhase={1.2}>
              <MacWindow k={k} compact width={0} height={352} title="02 · 豆包 + 剪映 / 开源" tag="方案 02" tagColor={HYBRID.slate}>
                {jyRoughVid ? (
                  <Sequence from={0} durationInFrames={Math.round(5.0 * fps)} layout="none">
                    <OffthreadVideo src={jyRoughVid} startFrom={Math.round(3.2 * 30)} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </Sequence>
                ) : null}
              </MacWindow>
            </SpringPop>

            <SpringPop t={t} at={0.36} k={k} y={16} floatAmp={2.0} floatPhase={2.4}>
              <MacWindow k={k} compact width={0} height={352} title="03 · Remotion 纯代码动效" tag="方案 03" tagColor={HYBRID.slate}>
                {fableVid ? (
                  <Sequence from={0} durationInFrames={Math.round(5.0 * fps)} layout="none">
                    <OffthreadVideo src={fableVid} startFrom={Math.round(0.6 * 30)} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </Sequence>
                ) : null}
              </MacWindow>
            </SpringPop>

            <SpringPop t={t} at={0.54} k={k} y={16} floatAmp={2.0} floatPhase={3.6}>
              <MacWindow k={k} compact width={0} height={352} title="04 · 谷歌反重力 + MCP 工作台" tag="方案 04" tagColor={HYBRID.orange}>
                {splitImg ? <Img src={splitImg} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : null}
              </MacWindow>
            </SpringPop>
          </div>
        </CrossScene>

        {/* SCENE 2A (4.45 - 6.35s) [Redesigned!]: Fable 5.2 级暗色微缩视窗 + 实时跑分进度条 */}
        <CrossScene t={t} start={4.45} end={6.35} fade={0.40} k={k}>
          <div style={{ width: Math.round(1460 * k), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: Math.round(34 * k), paddingBottom: Math.round(74 * k) }}>
            <SpringPop t={t} at={4.42} k={k} y={14}>
              <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(16 * k) }}>
                <div style={{ width: Math.round(6 * k), height: Math.round(48 * k), borderRadius: 3, background: HYBRID.orange }} />
                <div style={{ fontSize: Math.round(54 * k), fontWeight: 700, color: HYBRID.ink }}>
                  从 <span style={{ color: HYBRID.orange }}>夯</span> 到 <span style={{ color: HYBRID.slate }}>拉</span> 排一遍
                </div>
              </div>
            </SpringPop>

            <div style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: Math.round(22 * k) }}>
              {blocks.map((b, idx) => {
                const isOrg = b.role === 'orange';
                const isInk = b.role === 'ink';
                const isMuted = b.role === 'muted';
                const p = fx(t, 4.55 + idx * 0.12, 0.72, EO);
                const curScore = Math.round(b.score * p);
                const playX = ((t * 48 + idx * 20) % 88) + 6;
                return (
                  <SpringPop key={b.rank} t={t} at={4.46 + idx * 0.10} k={k} y={24} floatAmp={2.5} floatPhase={idx * 0.8}>
                    <div
                      style={{
                        borderRadius: Math.round(20 * k),
                        background: isOrg ? '#141821' : HYBRID.ivoryCard,
                        padding: Math.round(22 * k),
                        display: 'flex',
                        flexDirection: 'column',
                        gap: Math.round(18 * k),
                        boxShadow: isOrg
                          ? `0 ${Math.round(28 * k)}px ${Math.round(64 * k)}px rgba(217,83,34,0.24), 0 ${Math.round(8 * k)}px ${Math.round(20 * k)}px rgba(20,24,33,0.18)`
                          : `0 ${Math.round(18 * k)}px ${Math.round(46 * k)}px rgba(26,22,18,0.11)`,
                      }}
                    >
                      {/* Top badge + animated score */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span
                          style={{
                            padding: `${Math.round(4 * k)}px ${Math.round(13 * k)}px`,
                            borderRadius: Math.round(8 * k),
                            background: isOrg ? HYBRID.orange : isInk ? HYBRID.ink : isMuted ? HYBRID.mutedBg : 'rgba(88,108,130,0.14)',
                            color: isOrg || isInk ? '#FFFFFF' : isMuted ? HYBRID.muted : HYBRID.slate,
                            fontSize: Math.round(18 * k),
                            fontWeight: 700,
                          }}
                        >
                          {b.rank}
                        </span>
                        <span style={{ fontSize: Math.round(30 * k), fontWeight: 700, color: isOrg ? '#FF7A45' : isMuted ? HYBRID.muted : HYBRID.ink, fontFamily: 'Consolas, monospace' }}>
                          {curScore}
                        </span>
                      </div>

                      {/* Dark mini UI schematic preview */}
                      <div
                        style={{
                          height: Math.round(92 * k),
                          borderRadius: Math.round(12 * k),
                          background: isOrg ? '#1E2433' : '#161A23',
                          padding: Math.round(12 * k),
                          position: 'relative',
                          overflow: 'hidden',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          gap: Math.round(8 * k),
                        }}
                      >
                        {b.kind === 'mcp' ? (
                          <>
                            <div style={{ display: 'flex', gap: Math.round(6 * k) }}>
                              <div style={{ width: '42%', height: Math.round(12 * k), borderRadius: 4, background: HYBRID.orange }} />
                              <div style={{ width: '54%', height: Math.round(12 * k), borderRadius: 4, background: '#38BDF8' }} />
                            </div>
                            <div style={{ display: 'flex', gap: Math.round(6 * k) }}>
                              <div style={{ width: '28%', height: Math.round(12 * k), borderRadius: 4, background: '#4ADE80' }} />
                              <div style={{ width: '68%', height: Math.round(12 * k), borderRadius: 4, background: '#818CF8' }} />
                            </div>
                            <div style={{ display: 'flex', gap: Math.round(6 * k) }}>
                              <div style={{ width: '88%', height: Math.round(10 * k), borderRadius: 4, background: 'rgba(255,255,255,0.22)' }} />
                            </div>
                            <div style={{ position: 'absolute', top: 6, bottom: 6, left: `${playX}%`, width: 2, background: '#FF7A45' }} />
                          </>
                        ) : b.kind === 'code' ? (
                          <>
                            <div style={{ width: '64%', height: Math.round(9 * k), borderRadius: 4, background: '#C084FC' }} />
                            <div style={{ width: '86%', height: Math.round(9 * k), borderRadius: 4, background: '#60A5FA', marginLeft: Math.round(12 * k) }} />
                            <div style={{ width: '72%', height: Math.round(9 * k), borderRadius: 4, background: '#FDBA74', marginLeft: Math.round(12 * k) }} />
                            <div style={{ width: '48%', height: Math.round(9 * k), borderRadius: 4, background: '#475569' }} />
                          </>
                        ) : b.kind === 'cut' ? (
                          <>
                            <div style={{ display: 'flex', gap: Math.round(10 * k) }}>
                              <div style={{ width: '44%', height: Math.round(22 * k), borderRadius: 6, background: '#334155' }} />
                              <div style={{ width: '44%', height: Math.round(22 * k), borderRadius: 6, background: '#334155' }} />
                            </div>
                            <div style={{ width: '76%', height: Math.round(12 * k), borderRadius: 4, background: '#64748B' }} />
                          </>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: Math.round(10 * k), color: '#F87171', fontSize: Math.round(18 * k), fontWeight: 700 }}>
                            <span>🔒</span>
                            <span>单层焊死</span>
                          </div>
                        )}
                      </div>

                      {/* Name & subtitle */}
                      <div>
                        <div style={{ fontSize: Math.round(25 * k), fontWeight: 700, color: isOrg ? '#FFFFFF' : isMuted ? HYBRID.muted : HYBRID.ink, textDecoration: isMuted ? 'line-through' : 'none' }}>
                          {b.name}
                        </div>
                        <div style={{ fontSize: Math.round(16 * k), fontWeight: 500, color: isOrg ? '#94A3B8' : HYBRID.slate, marginTop: Math.round(4 * k) }}>
                          {b.sub}
                        </div>
                      </div>

                      {/* Fable-style benchmark gauge bar with bright notch */}
                      <div style={{ width: '100%', height: Math.round(8 * k), borderRadius: 99, background: isOrg ? '#272E3F' : '#E5E1D9', overflow: 'hidden', position: 'relative' }}>
                        <div
                          style={{
                            width: `${Math.round(b.score * p)}%`,
                            height: '100%',
                            borderRadius: 99,
                            background: isOrg
                              ? 'linear-gradient(90deg, #F97316, #FACC15)'
                              : isInk
                              ? 'linear-gradient(90deg, #475569, #1E293B)'
                              : isMuted
                              ? '#C4BFB6'
                              : '#586C82',
                          }}
                        />
                      </div>
                    </div>
                  </SpringPop>
                );
              })}
            </div>
          </div>
        </CrossScene>

        {/* SCENE 2B (6.35 - 9.35s): 买家秀 vs 真实操 同屏对比 */}
        <CrossScene t={t} start={6.35} end={9.35} fade={0.42} k={k}>
          <div style={{ width: Math.round(1460 * k), display: 'grid', gridTemplateColumns: '1fr 1fr', gap: Math.round(24 * k), marginBottom: Math.round(78 * k) }}>
            <SpringPop t={t} at={6.35} k={k} x={-20} y={10} floatAmp={2.0} floatPhase={0}>
              <MacWindow k={k} compact width={0} height={448} title="网页黑盒 · 锁死改不动" tag="× 买家秀" tagColor={HYBRID.slate}>
                <NativeWebBlackbox60fps t={t - 2.0} k={k} compact />
              </MacWindow>
            </SpringPop>

            <SpringPop t={t} at={7.25} k={k} x={20} y={10} floatAmp={2.0} floatPhase={1.8}>
              <MacWindow k={k} compact width={0} height={448} title="本地工作台 · 鼠标随时调" tag="✓ 真实操" tagColor={HYBRID.orange}>
                {dragVid ? (
                  <Sequence from={Math.round(7.0 * fps)} durationInFrames={Math.round(2.8 * fps)} layout="none">
                    <OffthreadVideo src={dragVid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </Sequence>
                ) : null}
              </MacWindow>
            </SpringPop>
          </div>
        </CrossScene>

        {/* SCENE 3A (9.35 - 11.45s): 满屏巨字「三个硬指标」 */}
        <CrossScene t={t} start={9.35} end={11.45} fade={0.40} k={k}>
          <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(38 * k), paddingBottom: Math.round(64 * k) }}>
            <div style={{ width: Math.round(9 * k), height: Math.round(205 * fx(t, 9.35, 0.42, EO) * k), borderRadius: 5, background: HYBRID.orange }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: Math.round(16 * k) }}>
              <SpringPop t={t} at={9.42} k={k} x={18} y={0}>
                <div style={{ fontSize: Math.round(26 * k), fontWeight: 700, color: HYBRID.slate, letterSpacing: '0.14em' }}>01 / THREE HARD METRICS</div>
              </SpringPop>
              <SpringPop t={t} at={9.52} k={k} x={24} y={0}>
                <div style={{ fontSize: Math.round(112 * k), fontWeight: 700, color: HYBRID.ink, lineHeight: 1.06 }}>
                  三个<span style={{ color: HYBRID.orange }}>硬指标</span>
                </div>
              </SpringPop>
              <SpringPop t={t} at={9.70} k={k} y={14}>
                <div style={{ fontSize: Math.round(28 * k), fontWeight: 500, color: HYBRID.slate, letterSpacing: '0.08em' }}>
                  高级动效 · 随时可调 · 长期划算
                </div>
              </SpringPop>
            </div>
          </div>
        </CrossScene>

        {/* SCENE 3B (11.45 - 14.30s) [User Request!]: 指标 01 换为 Fable 5.2 高级感画面和动效！ */}
        <CrossScene t={t} start={11.45} end={14.30} fade={0.42} k={k}>
          <MacWindow k={k} title="指标 01 · 能不能直接出高级感画面和动效" tag="Fable 5.2 实拍" tagColor={HYBRID.orange}>
            {fableVid ? (
              <Sequence from={Math.round(11.1 * fps)} durationInFrames={Math.round(3.6 * fps)} layout="none">
                <OffthreadVideo src={fableVid} startFrom={Math.round(3.2 * 30)} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </Sequence>
            ) : null}
          </MacWindow>
        </CrossScene>

        {/* SCENE 3C (14.30 - 16.65s): 指标 02 — 上移避让字幕 */}
        <CrossScene t={t} start={14.30} end={16.65} fade={0.42} k={k}>
          <MacWindow k={k} title="指标 02 · 出完片能不能随时调整" tag="鼠标秒调" tagColor={HYBRID.slate}>
            {dragVid ? (
              <Sequence from={Math.round(13.9 * fps)} durationInFrames={Math.round(3.2 * fps)} layout="none">
                <OffthreadVideo src={dragVid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </Sequence>
            ) : null}
          </MacWindow>
        </CrossScene>

        {/* SCENE 3D (16.65 - 18.75s): 指标 03 — 暗色高级对比面板 */}
        <CrossScene t={t} start={16.65} end={18.75} fade={0.38} k={k}>
          <div style={{ width: Math.round(1240 * k), display: 'flex', flexDirection: 'column', gap: Math.round(28 * k), paddingBottom: Math.round(68 * k) }}>
            <SpringPop t={t} at={16.65} k={k} x={-16} y={0}>
              <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(16 * k) }}>
                <div style={{ width: Math.round(7 * k), height: Math.round(48 * k), borderRadius: 4, background: HYBRID.orange }} />
                <div style={{ fontSize: Math.round(48 * k), fontWeight: 700, color: HYBRID.ink }}>指标 03 · 长期用划不划算</div>
              </div>
            </SpringPop>

            <SpringPop t={t} at={16.74} k={k} y={16}>
              <div
                style={{
                  borderRadius: Math.round(24 * k),
                  background: '#141821',
                  padding: `${Math.round(38 * k)}px ${Math.round(44 * k)}px`,
                  boxShadow: `0 ${Math.round(26 * k)}px ${Math.round(64 * k)}px rgba(20,24,33,0.22)`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: Math.round(32 * k),
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: Math.round(12 * k) }}>
                    <span style={{ fontSize: Math.round(26 * k), fontWeight: 700, color: '#CBD5E1' }}>会员 + 抽卡 + 按量接口</span>
                    <span style={{ fontSize: Math.round(42 * k), fontWeight: 700, color: '#F87171', fontFamily: 'Consolas, monospace' }}>¥{costBurn}+ / 月</span>
                  </div>
                  <div style={{ height: Math.round(16 * k), borderRadius: 99, background: '#232938', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.min(94, 18 + springVal(t, 16.75, 4.8) * 76)}%`, height: '100%', background: 'linear-gradient(90deg, #64748B, #EF4444)', borderRadius: 99 }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: Math.round(12 * k) }}>
                    <span style={{ fontSize: Math.round(26 * k), fontWeight: 700, color: '#FFFFFF' }}>反重力常规额度</span>
                    <span style={{ fontSize: Math.round(34 * k), fontWeight: 700, color: '#FF7A45' }}>无需按次付费</span>
                  </div>
                  <div style={{ height: Math.round(16 * k), borderRadius: 99, background: '#232938', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.min(28, 6 + springVal(t, 17.05, 5.5) * 22)}%`, height: '100%', background: 'linear-gradient(90deg, #F97316, #FACC15)', borderRadius: 99 }} />
                  </div>
                </div>
              </div>
            </SpringPop>
          </div>
        </CrossScene>

        {/* SCENE 3E (18.75 - 22.65s) [User Image 5 Redesigned!]: Fable 5.2 级暗色四柱天梯柱状图 + 实时跳分 + 上升曲线 */}
        <CrossScene t={t} start={18.75} end={22.65} fade={0.40} k={k}>
          <div style={{ width: Math.round(1340 * k), display: 'flex', flexDirection: 'column', gap: Math.round(24 * k), paddingBottom: Math.round(78 * k) }}>
            {/* Top compact 3-metric legend */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(14 * k) }}>
                <div style={{ width: Math.round(6 * k), height: Math.round(36 * k), borderRadius: 3, background: HYBRID.orange }} />
                <span style={{ fontSize: Math.round(36 * k), fontWeight: 700, color: HYBRID.ink }}>从拉到夯 · 综合实测排位</span>
              </div>
              <div style={{ display: 'flex', gap: Math.round(12 * k) }}>
                {['01 高级动效', '02 随时可调', '03 长期划算'].map((m, i) => (
                  <SpringPop key={m} t={t} at={18.78 + i * 0.12} k={k} y={10}>
                    <div style={{ padding: `${Math.round(7 * k)}px ${Math.round(16 * k)}px`, borderRadius: 99, background: HYBRID.ivoryCard, boxShadow: '0 6px 18px rgba(26,22,18,0.08)', fontSize: Math.round(18 * k), fontWeight: 700, color: HYBRID.ink }}>
                      <span style={{ color: HYBRID.orange, marginRight: 6 }}>✓</span>{m}
                    </div>
                  </SpringPop>
                ))}
              </div>
            </div>

            {/* Dark Editorial 4-Column Benchmark Stage */}
            <div
              style={{
                borderRadius: Math.round(24 * k),
                background: '#141821',
                padding: `${Math.round(36 * k)}px ${Math.round(48 * k)}px ${Math.round(32 * k)}px`,
                boxShadow: `0 ${Math.round(28 * k)}px ${Math.round(70 * k)}px rgba(20,24,33,0.24)`,
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: Math.round(34 * k),
                alignItems: 'end',
                height: Math.round(456 * k),
                position: 'relative',
              }}
            >
              {/* Subtle horizontal gridlines */}
              {[25, 50, 75].map((pct) => (
                <div key={pct} style={{ position: 'absolute', left: Math.round(40 * k), right: Math.round(40 * k), bottom: `${22 + pct * 0.68}%`, height: 1, background: 'rgba(255,255,255,0.06)' }} />
              ))}

              {[
                { label: '拉完了', sub: '网页黑盒', score: 22, h: 64, at: 19.35, grad: 'linear-gradient(180deg, #64748B, #334155)', col: '#94A3B8' },
                { label: '中间档', sub: '剪映 / 开源', score: 56, h: 132, at: 19.75, grad: 'linear-gradient(180deg, #60A5FA, #2563EB)', col: '#93C5FD' },
                { label: '排第二', sub: 'Remotion 代码', score: 80, h: 192, at: 20.15, grad: 'linear-gradient(180deg, #A78BFA, #6D28D9)', col: '#C4B5FD' },
                { label: '夯爆了', sub: '反重力 + MCP', score: 98, h: 244, at: 20.55, grad: 'linear-gradient(180deg, #FACC15, #EA580C)', col: '#FACC15', isChamp: true },
              ].map((bar) => {
                const p = fx(t, bar.at, 0.72, EO);
                const curH = Math.round(bar.h * p * k);
                const curS = Math.round(bar.score * p);
                return (
                  <div key={bar.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%', zIndex: 2 }}>
                    <div style={{ fontSize: Math.round((bar.isChamp ? 40 : 32) * k), fontWeight: 700, color: bar.col, fontFamily: 'Consolas, monospace', marginBottom: Math.round(10 * k), opacity: p }}>
                      {curS}<span style={{ fontSize: Math.round(18 * k) }}>分</span>
                    </div>
                    <div
                      style={{
                        width: '78%',
                        height: Math.max(8, curH),
                        borderRadius: `${Math.round(14 * k)}px ${Math.round(14 * k)}px ${Math.round(4 * k)}px ${Math.round(4 * k)}px`,
                        background: bar.grad,
                        boxShadow: bar.isChamp ? `0 0 ${Math.round(36 * k)}px rgba(249,115,22,0.42)` : 'none',
                      }}
                    />
                    <div style={{ marginTop: Math.round(14 * k), textAlign: 'center' }}>
                      <div style={{ fontSize: Math.round((bar.isChamp ? 30 : 25) * k), fontWeight: 700, color: bar.isChamp ? '#FFFFFF' : '#E2E8F0' }}>{bar.label}</div>
                      <div style={{ fontSize: Math.round(16 * k), fontWeight: 500, color: '#94A3B8', marginTop: 2 }}>{bar.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CrossScene>

        {/* SCENE 4A (22.65 - 26.90s): 巨字吐槽「AI 一键剪辑」橙线横劈 + 微震回弹 */}
        <CrossScene t={t} start={22.65} end={26.90} fade={0.40} k={k}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: Math.round(30 * k), paddingBottom: Math.round(68 * k) }}>
            <SpringPop t={t} at={22.70} k={k} y={14}>
              <div style={{ fontSize: Math.round(24 * k), fontWeight: 700, color: HYBRID.slate, letterSpacing: '0.14em' }}>先吐个大实话</div>
            </SpringPop>

            <SpringPop t={t} at={22.90} k={k} y={24} speed={9}>
              <div style={{ position: 'relative', fontSize: Math.round(112 * k), fontWeight: 700, color: HYBRID.ink, lineHeight: 1.1, transform: `translate3d(${slashRecoil}px, 0, 0)` }}>
                AI 一键剪辑
                <div style={{ position: 'absolute', left: '-3%', top: '52%', width: `${Math.round(slashP * 106)}%`, height: Math.round(11 * k), borderRadius: 99, background: HYBRID.orange, boxShadow: `0 4px 18px rgba(217,83,34,0.35)` }} />
              </div>
            </SpringPop>

            <SpringPop t={t} at={24.50} k={k} y={22} speed={8.5} floatAmp={2.0}>
              <div style={{ fontSize: Math.round(56 * k), fontWeight: 700, color: HYBRID.orange }}>本身就有误区</div>
            </SpringPop>
          </div>
        </CrossScene>

        {/* SCENE 4B (26.90 - 31.30s): 动态图标 + 光流连线 + 语音接力浮起高亮 */}
        <CrossScene t={t} start={26.90} end={31.30} fade={0.42} k={k} noExit>
          <div style={{ width: Math.round(1380 * k), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: Math.round(36 * k), paddingBottom: Math.round(74 * k) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(18 * k), width: '100%', justifyContent: 'center' }}>
              {[
                { num: '01', title: '创作者思维', sub: '先想清楚表达结构', at: 26.95 },
                { num: '02', title: '节奏与取舍', sub: '留高光、砍冗余', at: 27.35 },
                { num: '03', title: '观众真停留', sub: '每一秒都有信息增量', at: 27.75 },
              ].map((node, idx) => {
                const isActive = mindActiveIdx === idx;
                const isLast = idx === 2;
                const liftY = isActive ? Math.round(-10 * k) : 0;
                const pulseBar = [0.45, 0.9, 0.65, 1.0, 0.55];
                return (
                  <React.Fragment key={node.num}>
                    <SpringPop t={t} at={node.at} k={k} y={22} speed={8.5} floatAmp={isActive ? 3.0 : 1.2} floatPhase={idx * 1.1}>
                      <Glass
                        k={k}
                        pad={30}
                        radius={22}
                        style={{
                          width: Math.round(370 * k),
                          height: Math.round(238 * k),
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          background: isActive ? '#141821' : HYBRID.ivoryCard,
                          transform: `translate3d(0, ${liftY}px, 0)`,
                          boxShadow: isActive
                            ? `0 ${Math.round(26 * k)}px ${Math.round(60 * k)}px rgba(20,24,33,0.26)`
                            : undefined,
                        }}
                      >
                        <div style={{ width: Math.round(52 * k), height: Math.round(52 * k), borderRadius: 14, background: isActive ? 'rgba(249,115,22,0.18)' : 'rgba(88,108,130,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {idx === 0 ? (
                            <svg width={Math.round(28 * k)} height={Math.round(28 * k)} viewBox="0 0 24 24" style={{ transform: `rotate(${(t * 40) % 360}deg)` }}>
                              <path d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z" fill={isActive ? '#FF7A45' : HYBRID.slate} />
                            </svg>
                          ) : idx === 1 ? (
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: Math.round(4 * k), height: Math.round(24 * k) }}>
                              {pulseBar.map((b, bi) => (
                                <div key={bi} style={{ width: Math.round(4 * k), height: `${Math.round((0.35 + 0.65 * Math.abs(Math.sin(t * 5.2 + bi * 0.9))) * b * 100)}%`, borderRadius: 99, background: isActive ? '#FF7A45' : HYBRID.slate }} />
                              ))}
                            </div>
                          ) : (
                            <svg width={Math.round(30 * k)} height={Math.round(24 * k)} viewBox="0 0 30 24">
                              <polyline points="2,20 10,14 17,16 28,4" fill="none" stroke={isActive ? '#FF7A45' : HYBRID.orange} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                              <circle cx="28" cy="4" r={3 + Math.sin(t * 6) * 0.8} fill={isActive ? '#FF7A45' : HYBRID.orange} />
                            </svg>
                          )}
                        </div>

                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: Math.round(16 * k), fontWeight: 700, color: isActive ? '#FF7A45' : HYBRID.slate, letterSpacing: '0.1em' }}>{node.num}</div>
                          <div style={{ fontSize: Math.round(34 * k), fontWeight: 700, color: isActive ? '#FFFFFF' : isLast ? HYBRID.orange : HYBRID.ink, marginTop: Math.round(4 * k) }}>{node.title}</div>
                          <div style={{ fontSize: Math.round(18 * k), fontWeight: 500, color: isActive ? '#94A3B8' : HYBRID.slate, marginTop: Math.round(6 * k) }}>{node.sub}</div>
                        </div>
                      </Glass>
                    </SpringPop>

                    {idx < 2 ? <FlowArrow t={t} at={node.at + 0.22} k={k} width={52} active={mindActiveIdx > idx} /> : null}
                  </React.Fragment>
                );
              })}
            </div>

            <SpringPop t={t} at={28.85} k={k} y={16} speed={9} floatAmp={2.0}>
              <div style={{ padding: `${Math.round(14 * k)}px ${Math.round(36 * k)}px`, borderRadius: 999, background: HYBRID.orange, color: '#FFFFFF', fontSize: Math.round(25 * k), fontWeight: 700, boxShadow: `0 ${Math.round(16 * k)}px ${Math.round(36 * k)}px rgba(217,83,34,0.32)`, display: 'flex', alignItems: 'center', gap: Math.round(12 * k) }}>
                <span>👍</span>
                <span>剪辑需要自己的思维 · 同意点赞</span>
              </div>
            </SpringPop>
          </div>
        </CrossScene>
      </ClipEnvelope>
    </AbsoluteFill>
  );
}
