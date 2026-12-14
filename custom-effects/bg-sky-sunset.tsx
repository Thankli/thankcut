import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

// 天空日落（背景2）· 6 层纯 CSS + 竖条纹玻璃质感
export const meta = {
  name: '天空日落玻璃背景',
  icon: '🌇',
  seconds: 15,
  fields: [
    { key: 'ribbedGlass', label: '竖条纹玻璃强度（0~1）', type: 'number', min: 0, max: 1, default: 0.7 },
    { key: 'glowBreath', label: '中心光晕呼吸幅度', type: 'number', min: 0, max: 1, default: 0.35 },
  ],
};

const BASE_GRADIENT =
  'linear-gradient(180deg, #0b2a58 0%, #0e3a70 20%, #1873bf 36%, #1f95d8 46%, #4aa6d6 54%, #b8968e 62%, #e48a70 69%, #f2703f 79%, #f05229 90%, #ea4620 100%)';

export default function BgSkySunset({ ribbedGlass = 0.7, glowBreath = 0.35 }: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  const k = width / 1920;
  const pulse = 1 + Math.sin(t * 0.9) * 0.08 * glowBreath;
  const pitch = Math.max(4, 8.6 * k);
  return (
    <AbsoluteFill style={{ background: BASE_GRADIENT, overflow: 'hidden' }}>
      {/* 天蓝中心柱 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(${760 * k * pulse}px ${820 * k}px at 50% 24%, rgba(128, 216, 246, 0.72), rgba(31, 149, 216, 0.18) 56%, transparent 78%)`,
        }}
      />
      {/* 奶白光晕 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(${780 * k * pulse}px ${330 * k}px at 50% 56%, rgba(248, 222, 208, 0.92), rgba(248, 222, 208, 0.32) 48%, transparent 76%)`,
        }}
      />
      {/* 橙色地平线 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(${1300 * k}px ${300 * k}px at 50% 72%, rgba(250, 150, 110, 0.6), transparent 72%)`,
        }}
      />
      {/* 左上 / 右上深蓝压角 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(${1000 * k}px ${700 * k}px at -2% -6%, rgba(3, 8, 26, 0.96), transparent 64%), radial-gradient(${1000 * k}px ${700 * k}px at 102% -6%, rgba(3, 8, 26, 0.96), transparent 64%)`,
        }}
      />
      {/* 竖条纹玻璃 */}
      {ribbedGlass > 0 ? (
        <>
          <AbsoluteFill
            style={{
              backgroundImage: `repeating-linear-gradient(90deg, rgba(255,255,255,${0.14 * ribbedGlass}) 0px, rgba(255,255,255,${0.03 * ribbedGlass}) ${pitch * 0.42}px, rgba(0,0,0,${0.16 * ribbedGlass}) ${pitch * 0.78}px, rgba(255,255,255,${0.12 * ribbedGlass}) ${pitch}px)`,
              mixBlendMode: 'overlay',
            }}
          />
          <AbsoluteFill
            style={{
              backgroundImage: `repeating-linear-gradient(90deg, rgba(255,255,255,${0.1 * ribbedGlass}) 0px, rgba(255,255,255,${0.1 * ribbedGlass}) ${Math.max(1, k)}px, transparent ${Math.max(1, k)}px, transparent ${pitch}px)`,
            }}
          />
        </>
      ) : null}
    </AbsoluteFill>
  );
}
