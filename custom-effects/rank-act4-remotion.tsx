import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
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
  name: '横评第4幕·纯代码Remotion与痛点',
  icon: '💻',
  seconds: 45.96,
  fields: [
    { key: 'remotionCodeVid', label: 'Remotion代码盲剪录屏', type: 'image', default: '' },
    { key: 'remotionAgentVid', label: '代码Agent耗时实拍', type: 'image', default: '' },
    { key: 'd1123Vid', label: 'Claude D1123质感实拍', type: 'image', default: '' },
    { key: 'opusAnimVid', label: 'Remotion高质感动画实拍', type: 'image', default: '' },
    { key: 'starBg', label: '备用底图', type: 'image', default: '' },
  ],
};

/** Native 60fps Lemo Template Gallery showcasing real workbench Lemo templates (User Request!) */
function NativeLemoGallery60fps({ t, k }: { t: number; k: number }) {
  const lt = Math.max(0, t - 5.20);
  const base = 'http://127.0.0.1:3001/media/';
  const items = [
    { img: `${base}lemo-dark-keynote.jpg`, name: 'Dark Keynote · 暗黑发布会', tag: '60fps' },
    { img: `${base}lemo-dataviz.jpg`, name: 'DataViz · 高级数据动效', tag: '热门' },
    { img: `${base}lemo-swiss-motion.jpg`, name: 'Swiss Motion · 瑞士平面', tag: '极简' },
    { img: `${base}lemo-blueprint.jpg`, name: 'Blueprint · 工程蓝图', tag: '科技' },
    { img: `${base}lemo-desktop-flythrough.jpg`, name: 'Desktop Fly · 桌面穿行', tag: '运镜' },
    { img: `${base}lemo-briefing-board.jpg`, name: 'Briefing Board · 简报墙', tag: '拆解' },
  ];
  const activeIdx = lt < 1.6 ? 0 : lt < 3.2 ? 1 : 2;

  return (
    <div style={{ width: '100%', height: '100%', background: '#0F131B', padding: Math.round(22 * k), display: 'flex', flexDirection: 'column', gap: Math.round(16 * k), fontFamily: ZH, position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(10 * k) }}>
          <span style={{ padding: `${Math.round(3 * k)}px ${Math.round(10 * k)}px`, borderRadius: 6, background: HYBRID.orange, color: '#FFFFFF', fontSize: Math.round(14 * k), fontWeight: 700 }}>Lemo 模板库</span>
          <span style={{ fontSize: Math.round(18 * k), fontWeight: 700, color: '#FFFFFF' }}>60+ 套现成高级动效模板 · 一键套用</span>
        </div>
        <span style={{ fontSize: Math.round(14 * k), color: '#94A3B8' }}>1920×1080 · 60fps 原生代码</span>
      </div>

      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: Math.round(16 * k) }}>
        {items.map((it, idx) => {
          const sp = springVal(lt, idx * 0.08, 9);
          const isAct = activeIdx === idx;
          return (
            <div
              key={it.name}
              style={{
                borderRadius: Math.round(12 * k),
                overflow: 'hidden',
                background: '#171C28',
                display: 'flex',
                flexDirection: 'column',
                opacity: Math.min(1, sp * 1.4),
                border: isAct ? `2px solid ${HYBRID.orange}` : '1px solid rgba(255,255,255,0.08)',
                boxShadow: isAct ? '0 14px 32px rgba(217,83,34,0.28)' : 'none',
              }}
            >
              <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
                <Img src={it.img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <span style={{ position: 'absolute', top: 8, right: 8, padding: '2px 8px', borderRadius: 6, background: isAct ? HYBRID.orange : 'rgba(15,19,27,0.82)', color: '#FFFFFF', fontSize: Math.round(12 * k), fontWeight: 700 }}>
                  {it.tag}
                </span>
              </div>
              <div style={{ padding: `${Math.round(9 * k)}px ${Math.round(12 * k)}px`, fontSize: Math.round(15 * k), fontWeight: 700, color: isAct ? '#FF7A45' : '#E2E8F0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {it.name}
              </div>
            </div>
          );
        })}
      </div>

      <SmoothCursor
        t={lt}
        k={k}
        keys={[
          { t: 0.2, x: 20, y: 36, click: true },
          { t: 1.7, x: 50, y: 36, click: true },
          { t: 3.3, x: 80, y: 36 },
        ]}
      />
    </div>
  );
}

/** Silky-Smooth Native 60fps VS Code / Remotion Editor Component */
function NativeVSCode60fps({ t, k, mode }: { t: number; k: number; mode: 'intro' | 'blind' | 'rerender' }) {
  const codeLines = [
    { ln: 24, kw: 'export ', rest: 'function Scene40s({ fps }: Props) {', col: '#E2E8F0' },
    { ln: 25, kw: '  const ', rest: 'frame = useCurrentFrame();', col: '#93C5FD' },
    { ln: 26, kw: '  const ', rest: 't = frame / fps;', col: '#93C5FD' },
    { ln: 27, kw: '  // ', rest: '纯代码写分镜：没有可视化时间轴，全靠脑补画面位置', col: '#6A9955' },
    { ln: 28, kw: '  const ', rest: 'springP = spring({ frame, fps, config: { damping: 14 } });', col: '#E2E8F0' },
    { ln: 29, kw: '  const ', rest: 'cardY = interpolate(springP, [0, 1], [48, 0]);', col: '#E2E8F0' },
    { ln: 30, kw: '  return (', rest: '', col: '#C084FC' },
    { ln: 31, kw: '    <AbsoluteFill ', rest: 'style={{ background: "#D6D2CB" }}>', col: '#93C5FD' },
    { ln: 32, kw: '      <CrossScene ', rest: 't={t} start={38.5} end={44.2} fade={0.45}>', col: '#93C5FD' },
    { ln: 33, kw: '        <Glass ', rest: 'radius={22} pad={36}>', col: '#93C5FD' },
    { ln: 34, kw: '          const ', rest: 'headline = "第40秒有个错别字，盲剪难发现";', col: '#FDBA74', isErr: true },
    { ln: 35, kw: '          <MetricBar ', rest: 'value={98} color="#D95322" />', col: '#93C5FD' },
    { ln: 36, kw: '          <Subtitle ', rest: 'text={headline} bottom="2.5%" />', col: '#93C5FD' },
    { ln: 37, kw: '        </Glass>', rest: '', col: '#93C5FD' },
    { ln: 38, kw: '      </CrossScene>', rest: '', col: '#93C5FD' },
    { ln: 39, kw: '    </AbsoluteFill>', rest: '', col: '#93C5FD' },
    { ln: 40, kw: '  );', rest: '', col: '#C084FC' },
    { ln: 41, kw: '}', rest: '', col: '#E2E8F0' },
  ];

  const scrollPx = mode === 'intro' ? Math.sin(t * 0.7) * 26 * k + 18 * k : mode === 'blind' ? Math.min(72 * k, Math.max(0, t - 0.5) * 14 * k) : 68 * k;
  const showErr = mode !== 'intro' || t > 2.2;
  const errPulse = 0.55 + 0.45 * Math.sin(t * 6.5);
  const renderPct = mode === 'rerender' ? Math.min(34, 4 + Math.max(0, t) * 4.1) : mode === 'blind' ? Math.min(18, 6 + Math.max(0, t) * 1.4) : 100;
  const renderFrames = Math.round((renderPct / 100) * 14130);
  const remainMins = Math.max(19, Math.round(29 - (renderPct / 34) * 10));

  return (
    <div style={{ width: '100%', height: '100%', background: '#111318', color: '#E2E8F0', display: 'flex', flexDirection: 'column', fontFamily: 'Consolas, "Cascadia Code", monospace', position: 'relative', overflow: 'hidden' }}>
      <div style={{ height: Math.round(36 * k), background: '#181B22', padding: `0 ${Math.round(18 * k)}px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(12 * k), fontSize: Math.round(14 * k) }}>
          <span style={{ color: '#F59E0B', fontWeight: 700 }}>VS Code</span>
          <span style={{ color: '#94A3B8' }}>D:\Remotion\my-video — 纯代码工程（无时间轴 · 不可视化）</span>
        </div>
        <span style={{ fontSize: Math.round(13 * k), color: '#FB923C', fontWeight: 700, fontFamily: ZH }}>
          {mode === 'rerender' ? '⚠ 改 1 个字需整片重渲' : 'Claude API · $0.48 / 次修改'}
        </span>
      </div>

      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '215px 1fr', minHeight: 0 }}>
        <div style={{ background: '#14171D', borderRight: '1px solid rgba(255,255,255,0.06)', padding: Math.round(14 * k), display: 'flex', flexDirection: 'column', gap: Math.round(8 * k), fontSize: Math.round(14 * k) }}>
          <div style={{ fontSize: Math.round(12 * k), color: '#64748B', fontWeight: 700, letterSpacing: '0.08em', marginBottom: Math.round(4 * k) }}>EXPLORER · REMOTION</div>
          {['src/Root.tsx', 'src/Scene40s.tsx', 'src/Timeline.ts', 'src/Transitions.tsx', 'src/Subtitles.json', 'remotion.config.ts'].map((f) => {
            const active = f === 'src/Scene40s.tsx';
            return (
              <div key={f} style={{ padding: `${Math.round(6 * k)}px ${Math.round(10 * k)}px`, borderRadius: 6, background: active ? 'rgba(99,102,241,0.18)' : 'transparent', color: active ? '#FFFFFF' : '#94A3B8', fontWeight: active ? 700 : 400 }}>
                {f}
              </div>
            );
          })}
          <div style={{ marginTop: 'auto', padding: Math.round(12 * k), borderRadius: Math.round(10 * k), background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.28)', fontFamily: ZH }}>
            <div style={{ fontSize: Math.round(13 * k), fontWeight: 700, color: '#F87171', marginBottom: Math.round(4 * k) }}>纯代码痛点</div>
            <div style={{ fontSize: Math.round(12 * k), color: '#CBD5E1', lineHeight: 1.55 }}>1. 满屏 TSX 代码盲剪<br />2. 改 1 处必须整片重渲</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={{ height: Math.round(34 * k), background: '#14171D', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', padding: `0 ${Math.round(14 * k)}px`, gap: Math.round(12 * k) }}>
            <span style={{ fontSize: Math.round(14 * k), color: '#FFFFFF', fontWeight: 700 }}>Scene40s.tsx</span>
            {showErr ? <span style={{ fontSize: Math.round(12 * k), color: '#F87171', fontWeight: 700 }}>● 1 处错别字</span> : null}
          </div>

          <div style={{ flex: 1, overflow: 'hidden', padding: `${Math.round(12 * k)}px ${Math.round(20 * k)}px`, position: 'relative' }}>
            <div style={{ transform: `translate3d(0, ${Math.round(-scrollPx)}px, 0)` }}>
              {codeLines.map((line) => (
                <div
                  key={line.ln}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    height: Math.round(31 * k),
                    padding: `0 ${Math.round(10 * k)}px`,
                    borderRadius: 6,
                    background: line.isErr && showErr ? `rgba(220, 38, 38, ${(0.18 + 0.10 * errPulse).toFixed(3)})` : 'transparent',
                    fontSize: Math.round(16 * k),
                    whiteSpace: 'pre',
                  }}
                >
                  <span style={{ width: Math.round(38 * k), color: '#475569', fontSize: Math.round(14 * k), flexShrink: 0 }}>{line.ln}</span>
                  <span style={{ color: '#C084FC', whiteSpace: 'pre' }}>{line.kw}</span>
                  <span style={{ color: line.col, whiteSpace: 'pre' }}>{line.rest}</span>
                  {line.isErr && showErr ? (
                    <span style={{ marginLeft: Math.round(16 * k), padding: `${Math.round(2 * k)}px ${Math.round(10 * k)}px`, borderRadius: 6, background: '#DC2626', color: '#FFFFFF', fontSize: Math.round(13 * k), fontWeight: 700, fontFamily: ZH }}>
                      ⚠ 渲染完才发现第40秒错别字
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: Math.round(156 * k), background: '#0B0D12', borderTop: '1px solid rgba(255,255,255,0.08)', padding: `${Math.round(12 * k)}px ${Math.round(20 * k)}px`, display: 'flex', flexDirection: 'column', gap: Math.round(8 * k) }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: Math.round(12 * k), color: '#64748B', fontWeight: 700 }}>
              <span>TERMINAL — POWERSHELL</span>
              <span style={{ color: '#F97316' }}>NPX REMOTION RENDER MAIN OUT/FINAL.MP4</span>
            </div>
            <div style={{ fontSize: Math.round(15 * k), color: '#4ADE80' }}>&gt; npx remotion render src/index.ts Main out/final_v2.mp4 --fps=60</div>
            <div style={{ fontSize: Math.round(14 * k), color: '#94A3B8' }}>Bundling 100% (4.2s) · Rendering 14,130 frames (1920x1080 @ 60fps)...</div>
            <div style={{ fontSize: Math.round(14 * k), color: '#FBBF24', fontFamily: ZH, fontWeight: 700 }}>
              {mode === 'rerender'
                ? `⚠ 仅改动第 40 秒 1 个错别字，正在重渲全片 ${renderFrames.toLocaleString()} / 14,130 帧 — 预计等待 ${remainMins} 分钟...`
                : `Progress: ${renderFrames.toLocaleString()} / 14,130 frames (${Math.round(renderPct)}%) — 不渲完看不到画面`}
            </div>
            <div style={{ width: '100%', height: Math.round(9 * k), borderRadius: 99, background: '#1E293B', overflow: 'hidden', marginTop: Math.round(2 * k) }}>
              <div style={{ width: `${renderPct.toFixed(1)}%`, height: '100%', borderRadius: 99, background: 'linear-gradient(90deg, #F97316, #EF4444)' }} />
            </div>
          </div>
        </div>
      </div>

      <SmoothCursor
        t={t}
        k={k}
        keys={
          mode === 'intro'
            ? [{ t: 0.1, x: 42, y: 28 }, { t: 1.8, x: 56, y: 46 }, { t: 3.6, x: 48, y: 58, click: true }]
            : mode === 'blind'
            ? [{ t: 0.2, x: 38, y: 30 }, { t: 2.2, x: 52, y: 48, click: true }, { t: 4.8, x: 64, y: 48 }, { t: 7.2, x: 45, y: 84 }]
            : [{ t: 0.2, x: 52, y: 46, click: true }, { t: 2.0, x: 42, y: 86 }, { t: 5.0, x: 62, y: 86 }]
        }
      />
    </div>
  );
}

// Timeline: 101.04s -> 147.00s (local t = globalT - 101.04)
export default function RankAct4Remotion({
  opusAnimVid = '',
  durationInFrames = 2758,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const rerenderPct = Math.min(34, Math.round(4 + Math.max(0, t - 30.4) * 4.1));
  const hiScore = Math.round(springVal(t, 11.9, 5.2) * 98);
  const loScore = Math.round(springVal(t, 13.6, 5.8) * 15);

  return (
    <AbsoluteFill style={{ fontFamily: ZH }}>
      <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k} fadeSec={0.44}>
        {/* SCENE 1A (0.00 - 5.20s): 原生 60fps VS Code 写 Remotion 代码 */}
        <CrossScene t={t} start={0} end={5.20} fade={0.44} k={k} noEnter>
          <MacWindow k={k} title="排第二 · Remotion 代码写视频" tag="React / TSX 源码" tagColor={HYBRID.slate}>
            <NativeVSCode60fps t={t} k={k} mode="intro" />
          </MacWindow>
        </CrossScene>

        {/* SCENE 1B (5.20 - 10.05s) [User Request!]: 展示工作台真实 Lemo 现成剪辑模板画廊！ */}
        <CrossScene t={t} start={5.20} end={10.05} fade={0.44} k={k}>
          <MacWindow k={k} title="搭配现成剪辑模板 · Lemo 60fps 质感拉满" tag="★ 质感天花板" tagColor={HYBRID.orange}>
            <NativeLemoGallery60fps t={t} k={k} />
          </MacWindow>
        </CrossScene>

        {/* SCENE 2A (10.05 - 18.30s): 暗色 Fable 级上限 98 分 vs 下限 15 分 */}
        <CrossScene t={t} start={10.05} end={18.30} fade={0.44} k={k}>
          <div style={{ width: Math.round(1260 * k), display: 'flex', flexDirection: 'column', gap: Math.round(28 * k), paddingBottom: Math.round(74 * k) }}>
            <SpringPop t={t} at={10.05} k={k} x={-18} y={0}>
              <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(16 * k) }}>
                <div style={{ width: Math.round(7 * k), height: Math.round(50 * k), borderRadius: 4, background: HYBRID.orange }} />
                <div style={{ fontSize: Math.round(50 * k), fontWeight: 700, color: HYBRID.ink }}>极度依赖驱动大模型</div>
              </div>
            </SpringPop>

            <SpringPop t={t} at={10.20} k={k} y={18}>
              <div style={{ borderRadius: Math.round(24 * k), background: '#141821', padding: Math.round(42 * k), boxShadow: `0 ${Math.round(26 * k)}px ${Math.round(64 * k)}px rgba(20,24,33,0.24)`, display: 'flex', flexDirection: 'column', gap: Math.round(32 * k) }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: Math.round(12 * k) }}>
                    <span style={{ fontSize: Math.round(28 * k), fontWeight: 700, color: '#FFFFFF' }}>上限极高 · 电影级质感</span>
                    <span style={{ fontSize: Math.round(44 * k), fontWeight: 700, color: '#FACC15', fontFamily: 'Consolas, monospace' }}>{hiScore} 分</span>
                  </div>
                  <div style={{ height: Math.round(16 * k), borderRadius: 99, background: '#232938', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.min(96, springVal(t, 11.9, 5.0) * 96)}%`, height: '100%', background: 'linear-gradient(90deg, #F97316, #FACC15)', borderRadius: 99 }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: Math.round(12 * k) }}>
                    <span style={{ fontSize: Math.round(28 * k), fontWeight: 700, color: '#94A3B8' }}>下限极低 · 画面崩坏报错</span>
                    <span style={{ fontSize: Math.round(44 * k), fontWeight: 700, color: '#94A3B8', fontFamily: 'Consolas, monospace' }}>{loScore} 分</span>
                  </div>
                  <div style={{ height: Math.round(16 * k), borderRadius: 99, background: '#232938', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.min(18, springVal(t, 13.6, 5.5) * 18)}%`, height: '100%', background: '#64748B', borderRadius: 99 }} />
                  </div>
                </div>
              </div>
            </SpringPop>
          </div>
        </CrossScene>

        {/* SCENE 2B (18.30 - 21.85s): 2:01-2:03 丝滑 0.54s 重叠叠化 */}
        <CrossScene t={t} start={18.30} end={21.85} fade={0.54} k={k}>
          <MacWindow k={k} title="如果用 Claude 驱动 · 毫无疑问夯爆了" tag="★ Claude 审美拉满" tagColor={HYBRID.orange}>
            {opusAnimVid ? (
              <Sequence from={Math.round(17.8 * fps)} durationInFrames={Math.round(5.0 * fps)} layout="none">
                <OffthreadVideo src={opusAnimVid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </Sequence>
            ) : null}
          </MacWindow>
        </CrossScene>

        {/* SCENE 3A (21.85 - 30.40s): 死穴 01 — 原生 60fps 丝滑 VS Code 盲剪 */}
        <CrossScene t={t} start={21.85} end={30.40} fade={0.54} k={k}>
          <MacWindow k={k} title="死穴 01 · 不可视化，对着代码全程盲剪" tag="不渲染看不见画面" tagColor={HYBRID.slate}>
            <NativeVSCode60fps t={Math.max(0, t - 21.85)} k={k} mode="blind" />
          </MacWindow>
        </CrossScene>

        {/* SCENE 3B (30.40 - 37.55s): 死穴 02 — 原生 60fps 29分钟重渲进度推演 */}
        <CrossScene t={t} start={30.40} end={37.55} fade={0.44} k={k}>
          <MacWindow k={k} title="死穴 02 · 改 1 个错别字，整片重渲 29 分钟" tag={`重渲中 ${rerenderPct}%`} tagColor={HYBRID.orange}>
            <NativeVSCode60fps t={Math.max(0, t - 30.40)} k={k} mode="rerender" />
          </MacWindow>
        </CrossScene>

        {/* SCENE 4 (37.55 - 45.96s): 长期成本双卡 + 排第二盖章 */}
        <CrossScene t={t} start={37.55} end={45.96} fade={0.44} k={k} noExit>
          <div style={{ width: Math.round(1360 * k), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: Math.round(28 * k), paddingBottom: Math.round(74 * k) }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: Math.round(26 * k), width: '100%' }}>
              <SpringPop t={t} at={38.5} k={k} x={-20} y={14} floatAmp={2.0} floatPhase={0}>
                <Glass k={k} pad={38} radius={22} style={{ display: 'flex', flexDirection: 'column', gap: Math.round(16 * k) }}>
                  <div style={{ fontSize: Math.round(24 * k), fontWeight: 700, color: HYBRID.slate }}>Claude 官方订阅</div>
                  <div style={{ fontSize: Math.round(62 * k), fontWeight: 700, color: HYBRID.ink, fontFamily: 'Consolas, monospace', lineHeight: 1 }}>$100~200</div>
                  <div style={{ fontSize: Math.round(22 * k), fontWeight: 500, color: HYBRID.slate }}>月费高 · 账号易风控</div>
                </Glass>
              </SpringPop>

              <SpringPop t={t} at={41.0} k={k} x={20} y={14} floatAmp={2.0} floatPhase={1.4}>
                <div style={{ borderRadius: Math.round(22 * k), background: '#141821', padding: Math.round(38 * k), boxShadow: `0 ${Math.round(24 * k)}px ${Math.round(56 * k)}px rgba(20,24,33,0.22)`, display: 'flex', flexDirection: 'column', gap: Math.round(16 * k) }}>
                  <div style={{ fontSize: Math.round(24 * k), fontWeight: 700, color: '#FF7A45' }}>按量计费接口</div>
                  <div style={{ fontSize: Math.round(62 * k), fontWeight: 700, color: '#FACC15', fontFamily: 'Consolas, monospace', lineHeight: 1 }}>
                    ${(14.5 + fx(t, 41.0, 3.8, EO) * 142.3).toFixed(1)}
                  </div>
                  <div style={{ fontSize: Math.round(22 * k), fontWeight: 500, color: '#CBD5E1' }}>长上下文改代码 · 费用直飞</div>
                </div>
              </SpringPop>
            </div>

            <div style={{ height: Math.round(76 * k), display: 'flex', alignItems: 'center' }}>
              <Stamp k={k} progress={fx(t, 43.35, 0.34, EO)} color={HYBRID.orange} text="综合评级：排第二 · 质感顶级但难改又贵" rotate={-2} />
            </div>
          </div>
        </CrossScene>
      </ClipEnvelope>
    </AbsoluteFill>
  );
}
