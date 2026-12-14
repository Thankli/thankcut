import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '天空Pro·纯代码死穴演示屏',
  icon: '💻',
  seconds: 12,
  fields: [
    { key: 'mode', label: '演示场景', type: 'select', options: ['不可视化·满屏代码瞎等', '不可编辑·95%重跑崩盘'], default: '不可视化·满屏代码瞎等' },
    { key: 'badge', label: '警告标签', type: 'text', default: '死穴 01 · 不可视化' },
    { key: 'headline', label: '右侧核心痛点', type: 'text', default: '满屏代码 · 30s 偏没偏全靠猜' },
    { key: 'bullets', label: '痛点列表（|分隔）', type: 'textarea', default: '看不到第 30 秒实时画面|字偏没偏完全盲盒|只能全片渲染完才发现翻车|时间全耗在干等导出' },
  ],
};

export default function SkyCodePain({
  mode = '不可视化·满屏代码瞎等',
  badge = '死穴 01 · 不可视化',
  headline = '满屏代码 · 30s 偏没偏全靠猜',
  bullets = '看不到第 30 秒实时画面|字偏没偏完全盲盒|只能全片渲染完才发现翻车|时间全耗在干等导出',
  durationInFrames = 720,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const sec = frame / fps;

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 175, mass: 0.75 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.25));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const op = Math.max(0, Math.min(1, enter * exit));

  const isUneditable = mode === '不可编辑·95%重跑崩盘';
  const scrollY = (sec * 26) % 240;
  const renderPct = isUneditable ? 95 : Math.min(100, Math.round(((sec % 5.5) / 4.2) * 100));
  const showCrash = isUneditable ? sec > 2.4 : (sec % 5.5) > 4.0;

  const codeLines = [
    'const x = interpolate(frame, [1800, 1845], [142, 480]);',
    '<AbsoluteFill style={{ top: 382, left: 912, opacity }}>',
    '  <div style={{ fontSize: 34, letterSpacing: -0.4 }}>',
    '    {/* TODO: 第 30 秒字偏没偏？看不到… */}',
    '  </div>',
    '</AbsoluteFill>',
    'const scale = spring({ frame: f - 2400, fps: 60 });',
    '// 40s 错别字修改 → 重新生成整份 Scene.tsx (680 lines)',
    'export const Scene04 = ({ frame }) => {',
    '  return <Card y={yOffset + 12} x={leftShift - 40} />;',
    '};',
    'npx remotion render src/index.ts Main out/final.mp4',
  ];

  const list = String(bullets || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  const monoFont = "'JetBrains Mono', 'Consolas', monospace";

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily }}>
      <div
        style={{
          position: 'absolute',
          top: 132 * k,
          left: 72 * k,
          right: 72 * k,
          bottom: 206 * k,
          display: 'flex',
          gap: 28 * k,
          opacity: op,
          transform: `translate3d(0, ${((1 - enter) * 24 * k).toFixed(2)}px, 0)`,
        }}
      >
        {/* Left: Simulated Code Editor / Render Terminal */}
        <div
          style={{
            flex: '0 0 55%',
            borderRadius: 24 * k,
            background: 'linear-gradient(155deg, rgba(10,24,50,0.92), rgba(6,16,34,0.96))',
            border: `${Math.max(1.2, 1.5 * k)}px solid rgba(255,155,140,0.42)`,
            boxShadow: `0 ${22 * k}px ${54 * k}px rgba(4,14,38,0.46)`,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Window Bar */}
          <div
            style={{
              height: 48 * k,
              padding: `0 ${20 * k}px`,
              background: 'rgba(255,255,255,0.06)',
              borderBottom: '1px solid rgba(190,226,255,0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', gap: 8 * k }}>
              <div style={{ width: 12 * k, height: 12 * k, borderRadius: 99, background: '#FF6B5B' }} />
              <div style={{ width: 12 * k, height: 12 * k, borderRadius: 99, background: '#FFB84D' }} />
              <div style={{ width: 12 * k, height: 12 * k, borderRadius: 99, background: '#3DDC84' }} />
            </div>
            <div style={{ color: '#A8CBEB', fontSize: 16 * k, fontFamily: monoFont, fontWeight: 700 }}>
              {isUneditable ? 'MainVideo.tsx · 95% 满意但 40s 有错别字' : 'Scene_03.tsx · 无实时预览画面'}
            </div>
            <div style={{ color: '#FFE2DC', fontSize: 15 * k, fontWeight: 700 }}>PURE CODE</div>
          </div>

          {/* Scrolling Code Body */}
          <div style={{ position: 'relative', flex: 1, padding: `${20 * k}px ${24 * k}px`, overflow: 'hidden' }}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 11 * k,
                fontFamily: monoFont,
                fontSize: 18 * k,
                fontWeight: 700,
                transform: `translate3d(0, ${(-scrollY * 0.4 * k).toFixed(2)}px, 0)`,
              }}
            >
              {[...codeLines, ...codeLines].map((line, i) => (
                <div key={i} style={{ display: 'flex', gap: 16 * k, whiteSpace: 'nowrap' }}>
                  <span style={{ color: 'rgba(134,216,255,0.36)', width: 32 * k, textAlign: 'right' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span style={{ color: line.includes('//') || line.includes('TODO') ? '#FF9A62' : '#D5E9FF' }}>
                    {line}
                  </span>
                </div>
              ))}
            </div>

            {/* Overlay Alert Banner when crash triggers */}
            {showCrash ? (
              <div
                style={{
                  position: 'absolute',
                  left: 26 * k,
                  right: 26 * k,
                  bottom: 24 * k,
                  padding: `${18 * k}px ${22 * k}px`,
                  borderRadius: 16 * k,
                  background: 'rgba(178,34,24,0.92)',
                  border: '1.5px solid rgba(255,190,180,0.72)',
                  boxShadow: `0 ${14 * k}px ${32 * k}px rgba(0,0,0,0.48)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ color: '#FFFFFF', fontSize: 22 * k, fontWeight: 700 }}>
                  {isUneditable ? '⚠ 改完 40s 错别字 → 前面第 12s 排版意外崩坏！' : '⚠ 渲染 6 分钟导出完成 → 发现第 30 秒字幕压字翻车！'}
                </div>
                <div style={{ color: '#FFE2DC', fontSize: 18 * k, fontWeight: 800 }}>重跑</div>
              </div>
            ) : null}
          </div>

          {/* Bottom Progress Bar */}
          <div
            style={{
              padding: `${16 * k}px ${24 * k}px`,
              background: 'rgba(255,255,255,0.04)',
              borderTop: '1px solid rgba(190,226,255,0.16)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8 * k,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#D5E9FF', fontSize: 17 * k, fontWeight: 700 }}>
              <span>{isUneditable ? '整片满意度 95% → 微调被迫推倒重来' : '等待全片渲染导出… 盲盒开奖'}</span>
              <span style={{ color: '#FFE2DC', fontWeight: 800 }}>{renderPct}%</span>
            </div>
            <div style={{ height: 10 * k, borderRadius: 99, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${renderPct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #E2523B, #FF9A62)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Right: Structured Pain Breakdown */}
        <div
          style={{
            flex: 1,
            padding: `${32 * k}px ${34 * k}px`,
            borderRadius: 24 * k,
            background: 'linear-gradient(155deg, rgba(14,40,80,0.84), rgba(7,22,48,0.90))',
            border: `${Math.max(1.2, 1.5 * k)}px solid rgba(255,155,140,0.38)`,
            boxShadow: `0 ${22 * k}px ${54 * k}px rgba(4,14,38,0.42), inset 0 1px 0 rgba(255,255,255,0.22)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 * k }}>
            <div style={{ display: 'flex' }}>
              <div
                style={{
                  padding: `${8 * k}px ${18 * k}px`,
                  borderRadius: 12 * k,
                  background: 'rgba(218,54,40,0.34)',
                  border: '1px solid rgba(255,160,145,0.60)',
                  color: '#FFE2DC',
                  fontSize: 20 * k,
                  fontWeight: 700,
                }}
              >
                {badge}
              </div>
            </div>

            <div style={{ color: '#FFFFFF', fontSize: 38 * k, fontWeight: 700, lineHeight: 1.25 }}>{headline}</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 * k, marginTop: 8 * k }}>
              {list.map((txt, idx) => {
                const rEnter = spring({
                  frame: Math.max(0, frame - Math.round(fps * (0.15 + idx * 0.14))),
                  fps,
                  config: { damping: 17, stiffness: 190, mass: 0.7 },
                });
                return (
                  <div
                    key={idx}
                    style={{
                      padding: `${15 * k}px ${18 * k}px`,
                      borderRadius: 14 * k,
                      background: 'rgba(218,54,40,0.14)',
                      border: '1px solid rgba(255,160,145,0.30)',
                      color: '#FFF2EE',
                      fontSize: 23 * k,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12 * k,
                      opacity: rEnter,
                      transform: `translate3d(0, ${((1 - rEnter) * 14 * k).toFixed(2)}px, 0)`,
                    }}
                  >
                    <span style={{ color: '#FF9A85' }}>✕</span>
                    <span>{txt}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            style={{
              padding: `${15 * k}px ${20 * k}px`,
              borderRadius: 14 * k,
              background: 'linear-gradient(135deg, #DF5117, #C43B0B)',
              color: '#FFFFFF',
              fontSize: 22 * k,
              fontWeight: 700,
              textAlign: 'center',
              textShadow: '0 1px 2px rgba(0,0,0,0.35)',
            }}
          >
            {isUneditable ? '既浪费 Token · 又浪费时间！' : '看不见画面 · 全靠全量渲染盲等！'}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
