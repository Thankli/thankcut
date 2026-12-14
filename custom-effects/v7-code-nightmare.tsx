import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: 'v7实演·纯代码盲盒翻车与95%归零崩盘',
  icon: '💥',
  seconds: 12,
  fields: [
    { key: 'mode', label: '死穴场景', type: 'select', options: ['死穴01·不可视化盲盒翻车', '死穴02·95%满意归零重跑'], default: '死穴01·不可视化盲盒翻车' },
    { key: 'crashAt', label: '翻车/崩盘爆发秒数', type: 'number', min: 1, max: 14, step: 0.1, default: 6.2 },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export default function V7CodeNightmare({
  mode = '死穴01·不可视化盲盒翻车',
  crashAt = 6.2,
  durationInFrames = 720,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.22));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], C);

  const isReset95 = mode === '死穴02·95%满意归零重跑';
  const cAt = Number(crashAt) || 6.2;
  const crashed = t >= cAt;
  const shakeX = crashed && t < cAt + 0.45 ? Math.sin((t - cAt) * 62) * 14 * (1 - (t - cAt) / 0.45) * k : 0;

  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  const mono = "'JetBrains Mono', 'Consolas', monospace";

  // Mode 1: Blindbox render progress crawling 0 -> 100% then CRASH STAMP!
  const renderPct = Math.min(100, Math.round(interpolate(t, [0.4, cAt], [8, 100], C)));
  const stampSc = crashed ? interpolate(t, [cAt, cAt + 0.2], [2.5, 1], { ...C, easing: EO }) : 0;

  // Mode 2: 95% Ring Gauge -> crashes down to 0% + bleeding token counter!
  const ringVal = !crashed
    ? Math.round(interpolate(t, [0.3, 1.8], [0, 95], { ...C, easing: EO }))
    : Math.round(interpolate(t, [cAt, cAt + 0.65], [95, 0], { ...C, easing: EO }));
  const radius = 128 * k;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - ringVal / 100);
  const tokenBurn = crashed ? Math.round(interpolate(t, [cAt, cAt + 4.5], [12000, 68400], C)) : 0;

  const codeRows = [
    'const frame30s = 1800; // 第30秒长什么样？盲猜！',
    '<Card style={{ left: 912, top: 382, opacity }} />',
    'const x = interpolate(frame, [2400, 2460], [0, -40]);',
    '// 40s 错别字 → AI 重写整个 Scene.tsx (720 lines)',
    'export const Composition = () => <Sequence ... />;',
    'npx remotion render src/index.ts Main out.mp4',
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily, opacity: enter * exit }}>
      {!isReset95 ? (
        /* MODE 1: BLINDBOX CODE WALL + 00:30 QUESTION MARK + RENDER CRASH */
        <div
          style={{
            position: 'absolute',
            top: 128 * k,
            left: 72 * k,
            right: 72 * k,
            bottom: 204 * k,
            display: 'flex',
            gap: 28 * k,
            transform: `translate3d(${shakeX.toFixed(2)}px, 0, 0)`,
          }}
        >
          {/* Left: Cascading Pure Code */}
          <div
            style={{
              flex: '0 0 50%',
              borderRadius: 24 * k,
              background: 'rgba(8,18,38,0.95)',
              border: '2px solid rgba(134,216,255,0.28)',
              padding: `${24 * k}px ${26 * k}px`,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              gap: 14 * k,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#FF9A85', fontSize: 19 * k, fontWeight: 800, fontFamily: mono }}>
              <span>● 满屏纯代码 · 无预览画面</span>
              <span>PURE CODE</span>
            </div>
            <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 13 * k,
                  fontFamily: mono,
                  fontSize: 18 * k,
                  fontWeight: 700,
                  transform: `translate3d(0, ${(-((t * 36) % 210) * k).toFixed(2)}px, 0)`,
                }}
              >
                {[...codeRows, ...codeRows, ...codeRows].map((ln, i) => (
                  <div key={i} style={{ color: ln.includes('//') ? '#FF9A62' : '#CFE6FF', whiteSpace: 'nowrap' }}>
                    <span style={{ color: 'rgba(134,216,255,0.35)', marginRight: 14 * k }}>{String(i + 1).padStart(2, '0')}</span>
                    {ln}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: 00:30 Mystery Black Box -> Explodes into CRASH! */}
          <div
            style={{
              flex: 1,
              borderRadius: 24 * k,
              background: 'linear-gradient(155deg, rgba(14,40,80,0.90), rgba(7,22,48,0.95))',
              border: `2px solid ${crashed ? '#FF5B4D' : 'rgba(255,154,98,0.45)'}`,
              padding: `${30 * k}px ${34 * k}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ color: '#FFFFFF', fontSize: 30 * k, fontWeight: 700 }}>第 00:30 秒实时画面</div>
              <div style={{ color: '#FFE2DC', fontSize: 18 * k, fontWeight: 800, fontFamily: mono }}>
                {crashed ? '导出完成 → 翻车！' : '看不见 · 全靠猜'}
              </div>
            </div>

            {/* Black Box Preview */}
            <div
              style={{
                flex: 1,
                margin: `${18 * k}px 0`,
                borderRadius: 18 * k,
                background: crashed ? 'rgba(140,22,18,0.42)' : 'rgba(4,12,28,0.86)',
                border: `2px dashed ${crashed ? '#FF6B5B' : 'rgba(190,226,255,0.28)'}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12 * k,
                position: 'relative',
              }}
            >
              {!crashed ? (
                <>
                  <div style={{ color: '#FF9A62', fontSize: 112 * k, fontWeight: 800, lineHeight: 1 }}>?</div>
                  <div style={{ color: '#D5E9FF', fontSize: 25 * k, fontWeight: 700 }}>长什么样 · 字偏没偏 · 根本看不到</div>
                </>
              ) : (
                <div
                  style={{
                    transform: `scale(${stampSc.toFixed(3)}) rotate(-6deg)`,
                    padding: `${18 * k}px ${38 * k}px`,
                    borderRadius: 18 * k,
                    background: 'rgba(196,34,26,0.96)',
                    border: `${4 * k}px solid #FFE2DC`,
                    color: '#FFFFFF',
                    fontSize: 46 * k,
                    fontWeight: 800,
                    textAlign: 'center',
                  }}
                >
                  💥 导出完才发现翻车！
                  <div style={{ fontSize: 22 * k, color: '#FFE2DC', marginTop: 6 * k }}>时间全耗在瞎等渲染…</div>
                </div>
              )}
            </div>

            {/* Agonizing Full Render Progress Bar */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 * k }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20 * k, fontWeight: 700 }}>
                <span style={{ color: '#D5E9FF' }}>{crashed ? '全片渲染耗时 6 分钟 → 白等！' : '被迫全片渲染导出中…'}</span>
                <span style={{ color: '#FF9A62', fontFamily: mono }}>{renderPct}%</span>
              </div>
              <div style={{ height: 14 * k, borderRadius: 99, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${renderPct}%`,
                    height: '100%',
                    background: crashed ? '#FF4D4F' : 'linear-gradient(90deg, #DF5117, #FF9A62)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* MODE 2: 95% SATISFIED RING GAUGE -> 40s TYPO -> SHATTERS TO 0% + BLEEDS TOKENS */
        <div
          style={{
            position: 'absolute',
            top: 128 * k,
            left: 72 * k,
            right: 72 * k,
            bottom: 204 * k,
            display: 'flex',
            gap: 28 * k,
            transform: `translate3d(${shakeX.toFixed(2)}px, 0, 0)`,
          }}
        >
          {/* Left: Giant Animated 95% -> 0% SVG Circular Ring Gauge */}
          <div
            style={{
              flex: '0 0 42%',
              borderRadius: 24 * k,
              background: 'linear-gradient(155deg, rgba(14,40,80,0.90), rgba(7,22,48,0.95))',
              border: `2px solid ${crashed ? '#FF5B4D' : '#3DDC84'}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18 * k,
              padding: 30 * k,
            }}
          >
            <div style={{ color: crashed ? '#FFE2DC' : '#A9FFD0', fontSize: 24 * k, fontWeight: 800 }}>
              {crashed ? '💥 牵一发动全身 · 归零重来！' : '整条片子满意度'}
            </div>

            <div style={{ position: 'relative', width: 300 * k, height: 300 * k, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width={300 * k} height={300 * k} style={{ transform: 'rotate(-90deg)' }}>
                <circle cx={150 * k} cy={150 * k} r={radius} stroke="rgba(255,255,255,0.12)" strokeWidth={20 * k} fill="none" />
                <circle
                  cx={150 * k}
                  cy={150 * k}
                  r={radius}
                  stroke={crashed ? '#FF5B4D' : '#3DDC84'}
                  strokeWidth={20 * k}
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={dashOffset}
                  fill="none"
                />
              </svg>
              <div style={{ position: 'absolute', textAlign: 'center' }}>
                <div style={{ color: '#FFFFFF', fontSize: 78 * k, fontWeight: 800, fontFamily: mono, lineHeight: 1 }}>
                  {ringVal}%
                </div>
                <div style={{ color: crashed ? '#FF9A85' : '#86D8FF', fontSize: 20 * k, fontWeight: 700, marginTop: 8 * k }}>
                  {crashed ? '被迫推倒重跑' : '几乎完美'}
                </div>
              </div>
            </div>

            {crashed ? (
              <div
                style={{
                  padding: `${10 * k}px ${24 * k}px`,
                  borderRadius: 12 * k,
                  background: 'rgba(218,54,40,0.38)',
                  border: '1.5px solid #FF8A7A',
                  color: '#FFFFFF',
                  fontSize: 24 * k,
                  fontWeight: 800,
                  fontFamily: mono,
                }}
              >
                🔥 额外烧掉 -{tokenBurn.toLocaleString()} Token
              </div>
            ) : null}
          </div>

          {/* Right: 40s Typo & Popup Nudge breaking earlier scenes */}
          <div
            style={{
              flex: 1,
              borderRadius: 24 * k,
              background: 'linear-gradient(155deg, rgba(14,40,80,0.90), rgba(7,22,48,0.95))',
              border: '2px solid rgba(255,155,140,0.42)',
              padding: `${32 * k}px ${36 * k}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ color: '#FFFFFF', fontSize: 36 * k, fontWeight: 700 }}>
              死穴 02 · 不可编辑的崩溃连锁反应
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 * k }}>
              {[
                { time: '00:40', txt: '发现 1 个错别字 / 想把弹窗往左挪 20px', status: '微小需求', danger: false },
                { time: '重跑', txt: '纯代码没法鼠标拖 → 被迫让 AI 全篇重新改', status: '全量返工', danger: true },
                { time: '00:12', txt: '改完第 40 秒 → AI 顺手把前面第 12 秒改崩！', status: '连锁崩盘', danger: crashed },
              ].map((row, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: `${18 * k}px ${22 * k}px`,
                    borderRadius: 16 * k,
                    background: row.danger ? 'rgba(218,54,40,0.24)' : 'rgba(255,255,255,0.06)',
                    border: `2px solid ${row.danger ? '#FF6B5B' : 'rgba(134,216,255,0.32)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14 * k,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 * k }}>
                    <span
                      style={{
                        padding: `${5 * k}px ${12 * k}px`,
                        borderRadius: 8 * k,
                        background: row.danger ? '#D93829' : '#1E5B9A',
                        color: '#fff',
                        fontFamily: mono,
                        fontSize: 17 * k,
                        fontWeight: 800,
                      }}
                    >
                      {row.time}
                    </span>
                    <span style={{ color: '#FFFFFF', fontSize: 23 * k, fontWeight: 700 }}>{row.txt}</span>
                  </div>
                  <span style={{ color: row.danger ? '#FFE2DC' : '#86D8FF', fontSize: 18 * k, fontWeight: 800, whiteSpace: 'nowrap' }}>
                    {row.status}
                  </span>
                </div>
              ))}
            </div>

            <div
              style={{
                padding: `${16 * k}px ${24 * k}px`,
                borderRadius: 16 * k,
                background: 'linear-gradient(135deg, #DF5117, #C43B0B)',
                color: '#FFFFFF',
                fontSize: 26 * k,
                fontWeight: 800,
                textAlign: 'center',
              }}
            >
              既浪费 Token · 又浪费时间！
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
}
