import React from 'react';
import { AbsoluteFill, Img, Loop, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  ClipEnvelope,
  CrossScene,
  EO,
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
  name: '横评第5幕·夯爆谷歌反重力+MCP工作台',
  icon: '🚀',
  seconds: 61.16,
  fields: [
    { key: 'v7Vid', label: '代码派高级动效实拍', type: 'image', default: '' },
    { key: 'jianyingVid', label: '剪映派可视化实拍', type: 'image', default: '' },
    { key: 'splitImg', label: '反重力+本地工作台1080p高清全貌', type: 'image', default: '' },
    { key: 'splitLiveVid', label: '反重力发指令→轨道左到右堆满1080p录屏', type: 'image', default: '' },
    { key: 'quotaImg', label: '反重力模型列表与使用量实拍图', type: 'image', default: '' },
    { key: 'dragVid', label: '鼠标拖拽微调+撤回真实录屏', type: 'image', default: '' },
    { key: 'qcImg1', label: '自检截图1', type: 'image', default: '' },
    { key: 'qcImg2', label: '自检截图2', type: 'image', default: '' },
    { key: 'qcImg3', label: '自检截图3', type: 'image', default: '' },
    { key: 'qcImg4', label: '自检截图4', type: 'image', default: '' },
    { key: 'starBg', label: '备用底图', type: 'image', default: '' },
  ],
};

/** 4K-crisp Living 60fps Antigravity Model + Quota UI (sweeping rings + smooth cursor + staggered rows!) */
function SharpQuotaPanel({ k, t }: { k: number; t: number }) {
  const lt = Math.max(0, t - 15.05);
  const models = [
    { name: 'Gemini 4 Neon', tier: 'High', isNew: true, active: true, kind: 'gem' },
    { name: 'Gemini 4 Carbon', tier: 'Medium', isNew: true, active: false, kind: 'gem' },
    { name: 'Gemini 4 Hydrogen', tier: 'Medium', isNew: true, active: false, kind: 'gem' },
    { name: 'Orchestrator', tier: 'Gemini 4 Neon High', isNew: true, active: false, kind: 'none' },
    { name: 'Claude Opus 5.5', tier: 'Medium', isNew: true, active: false, kind: 'claude' },
    { name: 'Claude Sonnet 5.5', tier: 'Medium', isNew: true, active: false, kind: 'claude' },
  ];
  const quotaFocus = t >= 21.5;

  const Ring = ({ pct, delay }: { pct: number; delay: number }) => {
    const p = fx(lt, delay, 0.9, EO);
    const curPct = Math.round(pct * p);
    const r = 11 * k;
    const c = 2 * Math.PI * r;
    const dash = ((pct * p) / 100) * c;
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(10 * k) }}>
        <span style={{ fontSize: Math.round(20 * k), fontWeight: 700, color: pct === 100 ? '#2E8B57' : '#334155', fontFamily: 'Consolas, monospace' }}>
          {curPct}% 剩余
        </span>
        <svg width={28 * k} height={28 * k} viewBox={`0 0 ${28 * k} ${28 * k}`}>
          <circle cx={14 * k} cy={14 * k} r={r} fill="none" stroke="#E2E8F0" strokeWidth={3 * k} />
          <circle
            cx={14 * k} cy={14 * k} r={r} fill="none" stroke="#2E8B57" strokeWidth={3 * k}
            strokeDasharray={`${dash} ${c}`} strokeLinecap="round"
            transform={`rotate(-90 ${14 * k} ${14 * k})`}
          />
        </svg>
      </div>
    );
  };

  return (
    <div
      style={{
        width: '100%', height: '100%', background: '#F7F8FA',
        display: 'grid', gridTemplateColumns: '1.05fr 0.95fr', gap: Math.round(28 * k),
        padding: `${Math.round(34 * k)}px ${Math.round(42 * k)}px`, alignItems: 'center', fontFamily: ZH,
        position: 'relative',
      }}
    >
      {/* Left: Crisp Model Picker Card */}
      <SpringPop t={lt} at={0.05} k={k} x={-16} y={10} floatAmp={quotaFocus ? 0 : 2.0}>
        <div
          style={{
            background: '#FFFFFF', borderRadius: Math.round(18 * k),
            boxShadow: `0 ${Math.round(16 * k)}px ${Math.round(40 * k)}px rgba(15,23,42,0.09)`,
            padding: `${Math.round(22 * k)}px ${Math.round(24 * k)}px`,
            display: 'flex', flexDirection: 'column', gap: Math.round(12 * k),
            opacity: quotaFocus ? 0.68 : 1,
            transform: `scale(${quotaFocus ? 0.98 : 1.01})`,
          }}
        >
          <div style={{ fontSize: Math.round(18 * k), fontWeight: 700, color: '#64748B', paddingBottom: Math.round(4 * k) }}>模型</div>
          {models.map((m, idx) => {
            const sp = springVal(lt, 0.1 + idx * 0.08, 9);
            return (
              <div
                key={m.name}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: `${Math.round(9 * k)}px ${Math.round(12 * k)}px`,
                  borderRadius: Math.round(10 * k),
                  background: m.active ? '#EFF6FF' : 'transparent',
                  opacity: Math.min(1, sp * 1.4),
                  transform: `translate3d(${Math.round((1 - sp) * -10 * k)}px, 0, 0)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(12 * k) }}>
                  <span style={{ width: Math.round(20 * k), textAlign: 'center', fontSize: Math.round(18 * k), fontWeight: 700, color: m.kind === 'claude' ? '#D97757' : '#3B82F6' }}>
                    {m.kind === 'gem' ? '✦' : m.kind === 'claude' ? '✳' : ''}
                  </span>
                  <span style={{ fontSize: Math.round(21 * k), fontWeight: 700, color: '#111827' }}>{m.name}</span>
                  <span style={{ fontSize: Math.round(18 * k), fontWeight: 500, color: '#6B7280' }}>{m.tier}</span>
                  {m.isNew ? (
                    <span style={{ padding: `${Math.round(2 * k)}px ${Math.round(8 * k)}px`, borderRadius: 99, background: '#F1F5F9', color: '#475569', fontSize: Math.round(14 * k), fontWeight: 700 }}>新</span>
                  ) : null}
                </div>
                <span style={{ fontSize: Math.round(18 * k), color: m.active ? '#2563EB' : '#94A3B8', fontWeight: 700 }}>
                  {m.active ? '✓' : '›'}
                </span>
              </div>
            );
          })}
          <div style={{ height: 1, background: '#E5E7EB', margin: `${Math.round(4 * k)}px 0` }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `${Math.round(6 * k)}px ${Math.round(10 * k)}px` }}>
            <div>
              <div style={{ fontSize: Math.round(20 * k), fontWeight: 700, color: '#111827' }}>Google AI Pro</div>
              <div style={{ fontSize: Math.round(15 * k), color: '#6B7280' }}>Higher limits on AI Ultra</div>
            </div>
            <div style={{ padding: `${Math.round(8 * k)}px ${Math.round(16 * k)}px`, borderRadius: Math.round(10 * k), background: '#F1F5F9', fontSize: Math.round(16 * k), fontWeight: 700, color: '#111827' }}>
              常规订阅可用
            </div>
          </div>
        </div>
      </SpringPop>

      {/* Right: Crisp Usage Quota Panel with Sweeping Rings */}
      <SpringPop t={lt} at={0.22} k={k} x={16} y={10} floatAmp={quotaFocus ? 2.5 : 0}>
        <div
          style={{
            background: '#FFFFFF', borderRadius: Math.round(18 * k),
            boxShadow: quotaFocus
              ? `0 ${Math.round(24 * k)}px ${Math.round(54 * k)}px rgba(46,139,87,0.16), 0 ${Math.round(6 * k)}px ${Math.round(16 * k)}px rgba(15,23,42,0.06)`
              : `0 ${Math.round(16 * k)}px ${Math.round(40 * k)}px rgba(15,23,42,0.08)`,
            padding: `${Math.round(26 * k)}px ${Math.round(28 * k)}px`,
            display: 'flex', flexDirection: 'column', gap: Math.round(20 * k),
            opacity: quotaFocus ? 1 : 0.78,
            transform: `scale(${quotaFocus ? 1.02 : 0.98})`,
          }}
        >
          <div style={{ fontSize: Math.round(20 * k), fontWeight: 700, color: '#64748B' }}>使用量</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: Math.round(16 * k) }}>
            <div style={{ fontSize: Math.round(22 * k), fontWeight: 700, color: '#111827' }}>Gemini 模型</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: Math.round(20 * k), fontWeight: 600, color: '#334155' }}>每周限额</div>
                <div style={{ fontSize: Math.round(15 * k), color: '#64748B' }}>4 天 18 小时后重置</div>
              </div>
              <Ring pct={33} delay={0.6} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: Math.round(20 * k), fontWeight: 600, color: '#334155' }}>5 小时限额</div>
                <div style={{ fontSize: Math.round(15 * k), color: '#64748B' }}>1 小时 17 分钟后重置</div>
              </div>
              <Ring pct={65} delay={0.9} />
            </div>
          </div>

          <div style={{ height: 1, background: '#E5E7EB' }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: Math.round(14 * k) }}>
            <div style={{ fontSize: Math.round(22 * k), fontWeight: 700, color: '#111827' }}>Claude 和 GPT 模型</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: Math.round(20 * k), fontWeight: 600, color: '#334155' }}>每周限额</span>
              <Ring pct={100} delay={1.2} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: Math.round(20 * k), fontWeight: 600, color: '#334155' }}>5 小时限额</span>
              <Ring pct={100} delay={1.45} />
            </div>
          </div>
        </div>
      </SpringPop>

      <SmoothCursor
        t={lt}
        k={k}
        keys={[
          { t: 0.4, x: 32, y: 58 },
          { t: 1.6, x: 26, y: 24, click: true },
          { t: 5.5, x: 26, y: 24 },
          { t: 6.6, x: 74, y: 44 },
          { t: 8.8, x: 76, y: 68 },
        ]}
      />
    </div>
  );
}

// Timeline: 146.54s -> 207.70s (local t = globalT - 146.54)
export default function RankAct5Mcp({
  v7Vid = '',
  jianyingVid = '',
  splitImg = '',
  splitLiveVid = '',
  dragVid = '',
  qcImg1 = '',
  qcImg2 = '',
  qcImg3 = '',
  qcImg4 = '',
  durationInFrames = 3670,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const s6Tag =
    t < 51.8
      ? '✓ 改错别字 · 点选秒改'
      : t < 53.3
      ? '✓ 拖长半秒 · 边缘对齐'
      : t < 56.8
      ? '✓ 挪卡片位置 · 滑块微调'
      : t < 58.3
      ? '✓ Ctrl+Z 一键撤回'
      : '✓ 仅耗反重力常规额度';

  return (
    <AbsoluteFill style={{ fontFamily: ZH }}>
      <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k} fadeSec={0.44}>
        {/* SCENE 1 (0.00 - 10.00s): 代码派 + 剪映派 双无边悬浮窗融合 */}
        <CrossScene t={t} start={0} end={10.00} fade={0.44} k={k} noEnter>
          <div style={{ width: Math.round(1500 * k), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: Math.round(24 * k), paddingBottom: Math.round(34 * k) }}>
            <SpringPop t={t} at={0.05} k={k} y={16}>
              <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(14 * k) }}>
                <div style={{ width: Math.round(6 * k), height: Math.round(42 * k), borderRadius: 3, background: HYBRID.orange }} />
                <div style={{ fontSize: Math.round(42 * k), fontWeight: 700, color: HYBRID.ink }}>
                  <span style={{ color: HYBRID.orange }}>代码派动效</span> + <span style={{ color: HYBRID.slate }}>剪映派可编辑</span> 缝在一起
                </div>
              </div>
            </SpringPop>

            <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 64px 1fr', alignItems: 'center', gap: Math.round(16 * k) }}>
              <SpringPop t={t} at={2.1} k={k} x={-22} y={10} floatAmp={2.2} floatPhase={0}>
                <MacWindow k={k} compact width={0} height={440} title="代码派 · 60fps 高级动效" tag="质感拉满" tagColor={HYBRID.orange}>
                  {v7Vid ? (
                    <Sequence from={0} durationInFrames={Math.round(10.6 * fps)} layout="none">
                      <OffthreadVideo src={v7Vid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    </Sequence>
                  ) : null}
                </MacWindow>
              </SpringPop>

              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div
                  style={{
                    width: Math.round(54 * k), height: Math.round(54 * k), borderRadius: 99,
                    background: HYBRID.orange, color: '#FFFFFF', fontSize: Math.round(32 * k), fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: `0 10px 26px rgba(217,83,34,0.34)`,
                    transform: `scale(${(1 + Math.sin(t * 4.5) * 0.08).toFixed(3)})`,
                  }}
                >
                  +
                </div>
              </div>

              <SpringPop t={t} at={5.5} k={k} x={22} y={10} floatAmp={2.2} floatPhase={1.5}>
                <MacWindow k={k} compact width={0} height={440} title="剪映派 · 可视化随时微调" tag="所见即所得" tagColor={HYBRID.slate}>
                  {jianyingVid ? (
                    <Sequence from={0} durationInFrames={Math.round(10.6 * fps)} layout="none">
                      <Loop durationInFrames={Math.round(8.3 * fps)} layout="none">
                        <OffthreadVideo src={jianyingVid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      </Loop>
                    </Sequence>
                  ) : null}
                </MacWindow>
              </SpringPop>
            </div>
          </div>
        </CrossScene>

        {/* SCENE 2 (10.00 - 15.05s): 统一 16:9 无边悬浮窗展示反重力 + 本地工作台分屏 */}
        <CrossScene t={t} start={10.00} end={15.05} fade={0.44} k={k}>
          <div style={{ marginBottom: Math.round(36 * k) }}>
            <MacWindow k={k} title="夯爆主力 · 谷歌反重力 + MCP 本地多轨工作台" tag="★ TIER 1 主力" tagColor={HYBRID.orange}>
              {splitImg ? <Img src={splitImg} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : null}
            </MacWindow>
          </div>
        </CrossScene>

        {/* SCENE 3 (15.05 - 27.55s): 4K 锐利原生 60fps 动效反重力模型与常规额度面板 */}
        <CrossScene t={t} start={15.05} end={27.55} fade={0.44} k={k}>
          <div style={{ marginBottom: Math.round(36 * k) }}>
            <MacWindow
              k={k}
              title="谷歌反重力 · 真实模型列表与常规额度"
              tag={t >= 21.5 ? '仅耗反重力常规额度' : '第一梯队模型驱动'}
              tagColor={HYBRID.orange}
            >
              <SharpQuotaPanel k={k} t={t} />
            </MacWindow>
          </div>
        </CrossScene>

        {/* SCENE 4 (27.55 - 43.65s): 原生 1.0x 超清 1080p 动态分屏 */}
        <CrossScene t={t} start={27.55} end={43.65} fade={0.44} k={k}>
          <div style={{ marginBottom: Math.round(36 * k) }}>
            <MacWindow
              k={k}
              title={
                t >= 33.0 && t < 36.4
                  ? '① 左边谷歌反重力 · Neon 下达风格剪辑指令'
                  : t >= 36.4 && t < 40.5
                  ? '② 右边本地工作台 · 多轨从左到右实时堆满'
                  : '100% 真实工作界面 · 所见即所得'
              }
              tag="MCP 实时直连"
              tagColor={HYBRID.orange}
            >
              {splitLiveVid ? (
                <Sequence from={Math.round(27.2 * fps)} durationInFrames={Math.round(17.0 * fps)} layout="none">
                  <OffthreadVideo src={splitLiveVid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </Sequence>
              ) : splitImg ? (
                <Img src={splitImg} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : null}
            </MacWindow>
          </div>
        </CrossScene>

        {/* SCENE 5A (43.65 - 46.75s): 统一 16:9 展示 AI 铺满的多轨时间轴 */}
        <CrossScene t={t} start={43.65} end={46.75} fade={0.42} k={k}>
          <div style={{ marginBottom: Math.round(36 * k) }}>
            <MacWindow k={k} title="AI 自动铺完排版、字幕与音效多轨" tag="多轨全自动铺满" tagColor={HYBRID.orange}>
              {splitImg ? <Img src={splitImg} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : null}
            </MacWindow>
          </div>
        </CrossScene>

        {/* SCENE 5B (46.75 - 49.65s): 交片前自动截屏自检 2×2 物理弹簧依次弹入 */}
        <CrossScene t={t} start={46.75} end={49.65} fade={0.42} k={k}>
          <div style={{ width: Math.round(1360 * k), marginBottom: Math.round(44 * k), display: 'grid', gridTemplateColumns: '1fr 1fr', gap: Math.round(20 * k) }}>
            {[
              { img: qcImg1, title: '自检 01 · 构图对齐无遮挡' },
              { img: qcImg2, title: '自检 02 · 关键数据清晰' },
              { img: qcImg3, title: '自检 03 · 框选精修对位' },
              { img: qcImg4, title: '自检 04 · 字幕安全区合规' },
            ].map((q, i) => (
              <SpringPop key={q.title} t={t} at={46.75 + i * 0.14} k={k} y={18} floatAmp={1.8} floatPhase={i * 0.9}>
                <MacWindow k={k} compact width={0} height={360} title={q.title} tag="✓ PASS" tagColor={HYBRID.orange}>
                  {q.img ? <Img src={q.img} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : null}
                </MacWindow>
              </SpringPop>
            ))}
          </div>
        </CrossScene>

        {/* SCENE 6 (49.65 - 61.16s): 原生清晰鼠标拖拽微调 + 夯爆盖章 */}
        <CrossScene t={t} start={49.65} end={61.16} fade={0.44} k={k} noExit>
          <div style={{ position: 'relative', marginBottom: Math.round(36 * k) }}>
            <MacWindow k={k} title="到你手里 · 像剪映一样鼠标随时微调" tag={s6Tag} tagColor={HYBRID.orange}>
              {dragVid ? (
                <Sequence from={Math.round(49.2 * fps)} durationInFrames={Math.round(12.6 * fps)} layout="none">
                  <Loop durationInFrames={Math.round(8.7 * fps)} layout="none">
                    <OffthreadVideo src={dragVid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </Loop>
                </Sequence>
              ) : null}
            </MacWindow>
            <div style={{ position: 'absolute', right: Math.round(36 * k), bottom: Math.round(32 * k) }}>
              <Stamp k={k} progress={fx(t, 59.10, 0.34, EO)} color={HYBRID.orange} text="综合评级：夯爆了" rotate={-3} />
            </div>
          </div>
        </CrossScene>
      </ClipEnvelope>
    </AbsoluteFill>
  );
}
