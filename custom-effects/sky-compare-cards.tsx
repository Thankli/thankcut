import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '天空Pro·双栏玻璃对比卡',
  icon: '⚖️',
  seconds: 6,
  fields: [
    { key: 'leftBadge', label: '左卡徽标', type: 'text', default: '❌ 扔白纸盲改' },
    { key: 'leftTitle', label: '左卡标题', type: 'text', default: '8–9 轮还是跑偏' },
    { key: 'leftItems', label: '左卡要点（|分隔）', type: 'textarea', default: '每次从零算坐标|颜色字体随缘飘|转场节奏全靠猜' },
    { key: 'leftMetricLabel', label: '左卡指标名', type: 'text', default: '返工消耗' },
    { key: 'leftMetricValue', label: '左卡进度(0-100)', type: 'number', min: 0, max: 100, default: 88 },
    { key: 'leftTone', label: '左卡风格', type: 'select', options: ['警示红', '蓝灰', '橙金'], default: '警示红' },
    { key: 'connector', label: '中间符号', type: 'text', default: 'VS' },
    { key: 'rightBadge', label: '右卡徽标', type: 'text', default: '✓ 通用模板规范' },
    { key: 'rightTitle', label: '右卡标题', type: 'text', default: 'Neon 填空直接出片' },
    { key: 'rightItems', label: '右卡要点（|分隔）', type: 'textarea', default: 'Claude 提前定死视觉规范|Neon 只负责按槽填内容|质感与原片一模一样' },
    { key: 'rightMetricLabel', label: '右卡指标名', type: 'text', default: '一次成片稳定度' },
    { key: 'rightMetricValue', label: '右卡进度(0-100)', type: 'number', min: 0, max: 100, default: 96 },
    { key: 'rightTone', label: '右卡风格', type: 'select', options: ['成功绿', '警示红', '橙金'], default: '成功绿' },
  ],
};

function getTonePalette(tone: string) {
  if (tone === '警示红') {
    return {
      pillBg: 'rgba(218,54,40,0.34)',
      pillBorder: 'rgba(255,160,145,0.60)',
      pillText: '#FFE2DC',
      bar: 'linear-gradient(90deg, #E2523B, #FF8E72)',
      dot: '#FF9A85',
      cardBorder: 'rgba(255,155,140,0.34)',
      numColor: '#FFE2DC',
    };
  }
  if (tone === '橙金') {
    return {
      pillBg: 'linear-gradient(135deg, #DF5117, #C43B0B)',
      pillBorder: 'rgba(255,215,188,0.48)',
      pillText: '#FFFFFF',
      bar: 'linear-gradient(90deg, #DF5117, #FF9A62)',
      dot: '#FF9A62',
      cardBorder: 'rgba(255,154,98,0.42)',
      numColor: '#FFE9D8',
    };
  }
  if (tone === '蓝灰') {
    return {
      pillBg: 'rgba(134,216,255,0.18)',
      pillBorder: 'rgba(134,216,255,0.46)',
      pillText: '#D8F1FF',
      bar: 'linear-gradient(90deg, #3A9BDC, #86D8FF)',
      dot: '#86D8FF',
      cardBorder: 'rgba(190,226,255,0.34)',
      numColor: '#86D8FF',
    };
  }
  return {
    pillBg: 'rgba(34,170,104,0.30)',
    pillBorder: 'rgba(61,220,132,0.58)',
    pillText: '#D8FFE9',
    bar: 'linear-gradient(90deg, #21B36B, #3DDC84)',
    dot: '#3DDC84',
    cardBorder: 'rgba(92,235,160,0.38)',
    numColor: '#A9FFD0',
  };
}

export default function SkyCompareCards({
  leftBadge = '❌ 扔白纸盲改',
  leftTitle = '8–9 轮还是跑偏',
  leftItems = '每次从零算坐标|颜色字体随缘飘|转场节奏全靠猜',
  leftMetricLabel = '返工消耗',
  leftMetricValue = 88,
  leftTone = '警示红',
  connector = 'VS',
  rightBadge = '✓ 通用模板规范',
  rightTitle = 'Neon 填空直接出片',
  rightItems = 'Claude 提前定死视觉规范|Neon 只负责按槽填内容|质感与原片一模一样',
  rightMetricLabel = '一次成片稳定度',
  rightMetricValue = 96,
  rightTone = '成功绿',
  durationInFrames = 360,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;

  const leftEnter = spring({ frame, fps, config: { damping: 17, stiffness: 175, mass: 0.75 } });
  const rightEnter = spring({
    frame: Math.max(0, frame - Math.round(fps * 0.22)),
    fps,
    config: { damping: 17, stiffness: 175, mass: 0.75 },
  });
  const vsEnter = spring({
    frame: Math.max(0, frame - Math.round(fps * 0.14)),
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.65 },
  });
  const exitFrames = Math.max(8, Math.round(fps * 0.25));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const barProgL = spring({
    frame: Math.max(0, frame - Math.round(fps * 0.35)),
    fps,
    config: { damping: 20, stiffness: 120, mass: 0.9 },
  });
  const barProgR = spring({
    frame: Math.max(0, frame - Math.round(fps * 0.55)),
    fps,
    config: { damping: 20, stiffness: 120, mass: 0.9 },
  });

  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";
  const lp = getTonePalette(leftTone);
  const rp = getTonePalette(rightTone);

  const renderCard = (
    badge: string,
    title: string,
    itemsStr: string,
    mLabel: string,
    mVal: number,
    palette: ReturnType<typeof getTonePalette>,
    enterVal: number,
    barVal: number,
    fromDir: number,
    delayOffset: number
  ) => {
    const items = String(itemsStr || '')
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
    const pct = Math.max(0, Math.min(100, Number(mVal) || 0)) * barVal;
    const dx = (1 - enterVal) * fromDir * 44 * k;

    return (
      <div
        style={{
          flex: 1,
          padding: `${34 * k}px ${36 * k}px`,
          borderRadius: 24 * k,
          background: 'linear-gradient(155deg, rgba(14,40,80,0.84), rgba(7,22,48,0.90))',
          border: `${Math.max(1, 1.3 * k)}px solid ${palette.cardBorder}`,
          boxShadow: `0 ${22 * k}px ${54 * k}px rgba(4,14,38,0.42), inset 0 1px 0 rgba(255,255,255,0.22)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 22 * k,
          opacity: Math.max(0, Math.min(1, enterVal * exit)),
          transform: `translate3d(${dx.toFixed(2)}px, 0, 0)`,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 * k }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div
              style={{
                padding: `${7 * k}px ${18 * k}px`,
                borderRadius: 12 * k,
                background: palette.pillBg,
                border: `${Math.max(1, 1 * k)}px solid ${palette.pillBorder}`,
                color: palette.pillText,
                fontSize: 20 * k,
                fontWeight: 700,
                textShadow: '0 1px 2px rgba(0,0,0,0.32)',
              }}
            >
              {badge}
            </div>
          </div>

          <div
            style={{
              color: '#FFFFFF',
              fontSize: 38 * k,
              fontWeight: 700,
              lineHeight: 1.24,
            }}
          >
            {title}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 * k, marginTop: 6 * k }}>
            {items.map((txt, idx) => {
              const rowEnter = spring({
                frame: Math.max(0, frame - Math.round(fps * (delayOffset + idx * 0.14))),
                fps,
                config: { damping: 18, stiffness: 195, mass: 0.7 },
              });
              return (
                <div
                  key={idx}
                  style={{
                    padding: `${14 * k}px ${18 * k}px`,
                    borderRadius: 14 * k,
                    background: 'rgba(255,255,255,0.06)',
                    border: `${Math.max(1, 1 * k)}px solid rgba(190,226,255,0.16)`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12 * k,
                    color: '#EDF6FF',
                    fontSize: 24 * k,
                    fontWeight: 700,
                    opacity: rowEnter,
                    transform: `translate3d(0, ${((1 - rowEnter) * 14 * k).toFixed(2)}px, 0)`,
                  }}
                >
                  <span style={{ color: palette.dot, fontSize: 18 * k }}>▸</span>
                  <span>{txt}</span>
                </div>
              );
            })}
          </div>
        </div>

        {String(mLabel || '').trim() ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 * k, marginTop: 4 * k }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#BFDDFB', fontSize: 19 * k, fontWeight: 700 }}>{mLabel}</span>
              <span style={{ color: palette.numColor, fontSize: 22 * k, fontWeight: 800 }}>
                {Math.round(pct)}%
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 12 * k,
                borderRadius: 999,
                background: 'rgba(255,255,255,0.10)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${pct.toFixed(2)}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: palette.bar,
                }}
              />
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily }}>
      <div
        style={{
          position: 'absolute',
          top: 132 * k,
          left: 76 * k,
          right: 76 * k,
          bottom: 206 * k,
          display: 'flex',
          alignItems: 'stretch',
          gap: 28 * k,
        }}
      >
        {renderCard(leftBadge, leftTitle, leftItems, leftMetricLabel, leftMetricValue, lp, leftEnter, barProgL, -1, 0.12)}

        {/* Center VS / Arrow */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: Math.max(0, Math.min(1, vsEnter * exit)),
            transform: `translate3d(0, ${((1 - vsEnter) * 18 * k).toFixed(2)}px, 0)`,
          }}
        >
          <div
            style={{
              width: 78 * k,
              height: 78 * k,
              borderRadius: 999,
              background: 'linear-gradient(135deg, #DF5117, #C43B0B)',
              border: `${Math.max(1.5, 2 * k)}px solid rgba(255,226,204,0.48)`,
              boxShadow: `0 ${12 * k}px ${32 * k}px rgba(196,59,11,0.44)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontSize: 28 * k,
              fontWeight: 800,
              textShadow: '0 1px 3px rgba(0,0,0,0.38)',
            }}
          >
            {connector}
          </div>
        </div>

        {renderCard(rightBadge, rightTitle, rightItems, rightMetricLabel, rightMetricValue, rp, rightEnter, barProgR, 1, 0.34)}
      </div>
    </AbsoluteFill>
  );
}
