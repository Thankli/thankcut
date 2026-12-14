import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '天空Pro·统一顶栏进度条',
  icon: '🧭',
  seconds: 30,
  fields: [
    { key: 'badge', label: '左侧序号', type: 'text', default: '01' },
    { key: 'title', label: '左侧标题（【】高亮）', type: 'text', default: '为什么总【跑偏】' },
    { key: 'chapters', label: '章节列表（|分隔）', type: 'text', default: '01 跑偏根因|02 模板三核心|03 代码两死穴|04 MCP两轮流|05 实在话总结' },
    { key: 'activeIndex', label: '当前章节(1-5)', type: 'number', min: 1, max: 6, default: 1 },
    { key: 'accent', label: '高亮橙色', type: 'color', default: '#FF9A62' },
  ],
};

function renderHighlighted(text: string, accent: string) {
  const parts = String(text || '').split(/(【[^】]+】)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('【') && part.endsWith('】')) {
      return (
        <span key={idx} style={{ color: accent }}>
          {part.slice(1, -1)}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function SkyHeader({
  badge = '01',
  title = '为什么总【跑偏】',
  chapters = '01 跑偏根因|02 模板三核心|03 代码两死穴|04 MCP两轮流|05 实在话总结',
  activeIndex = 1,
  accent = '#FF9A62',
  durationInFrames = 1800,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 190, mass: 0.7 } });
  const exitFrames = Math.max(6, Math.round(fps * 0.2));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const op = Math.max(0, Math.min(1, enter * exit));
  const yShift = (1 - enter) * -18 * k;

  const list = String(chapters || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const active = Math.max(1, Math.min(list.length || 1, Math.round(Number(activeIndex) || 1)));

  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  const barH = 54 * k;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily }}>
      <div
        style={{
          position: 'absolute',
          top: 38 * k,
          left: 56 * k,
          right: 56 * k,
          height: barH,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: op,
          transform: `translate3d(0, ${yShift.toFixed(2)}px, 0)`,
        }}
      >
        {/* Left: Number Badge + Title Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 * k, height: barH }}>
          {String(badge || '').trim() ? (
            <div
              style={{
                height: barH,
                minWidth: barH,
                padding: `0 ${14 * k}px`,
                borderRadius: 16 * k,
                background: 'linear-gradient(135deg, #DF5117, #C43B0B)',
                border: `${Math.max(1, 1.2 * k)}px solid rgba(255,220,196,0.38)`,
                boxShadow: `0 ${8 * k}px ${22 * k}px rgba(196,59,11,0.36), inset 0 1px 0 rgba(255,255,255,0.28)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontSize: 22 * k,
                fontWeight: 800,
                letterSpacing: 0.5 * k,
                textShadow: '0 1px 2px rgba(0,0,0,0.35)',
              }}
            >
              {badge}
            </div>
          ) : null}

          <div
            style={{
              height: barH,
              padding: `0 ${22 * k}px`,
              borderRadius: 16 * k,
              background: 'linear-gradient(155deg, rgba(14,40,80,0.84), rgba(7,22,48,0.90))',
              border: `${Math.max(1, 1 * k)}px solid rgba(190,226,255,0.28)`,
              boxShadow: `0 ${10 * k}px ${28 * k}px rgba(4,14,38,0.35), inset 0 1px 0 rgba(255,255,255,0.22)`,
              display: 'flex',
              alignItems: 'center',
              color: '#F5FAFF',
              fontSize: 23 * k,
              fontWeight: 700,
              letterSpacing: 0.4 * k,
              whiteSpace: 'nowrap',
            }}
          >
            <span>{renderHighlighted(title, accent)}</span>
          </div>
        </div>

        {/* Right: 5-Chapter Progress Pill */}
        <div
          style={{
            height: barH,
            padding: `0 ${10 * k}px`,
            borderRadius: 16 * k,
            background: 'linear-gradient(155deg, rgba(14,40,80,0.84), rgba(7,22,48,0.90))',
            border: `${Math.max(1, 1 * k)}px solid rgba(190,226,255,0.28)`,
            boxShadow: `0 ${10 * k}px ${28 * k}px rgba(4,14,38,0.35), inset 0 1px 0 rgba(255,255,255,0.22)`,
            display: 'flex',
            alignItems: 'center',
            gap: 6 * k,
          }}
        >
          {list.map((item, idx) => {
            const isCur = idx + 1 === active;
            const isPast = idx + 1 < active;
            return (
              <div
                key={idx}
                style={{
                  position: 'relative',
                  height: 38 * k,
                  padding: `0 ${13 * k}px`,
                  borderRadius: 11 * k,
                  background: isCur ? 'linear-gradient(135deg, rgba(223,81,23,0.36), rgba(196,59,11,0.24))' : 'transparent',
                  border: isCur ? `${Math.max(1, 1 * k)}px solid rgba(255,154,98,0.58)` : '1px solid transparent',
                  display: 'flex',
                  alignItems: 'center',
                  color: isCur ? '#FFFFFF' : isPast ? 'rgba(182,216,248,0.72)' : 'rgba(155,192,230,0.52)',
                  fontSize: 16 * k,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
              >
                {item}
                {isCur ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: 12 * k,
                      right: 12 * k,
                      bottom: 2 * k,
                      height: 2.5 * k,
                      borderRadius: 2 * k,
                      background: accent,
                    }}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}
