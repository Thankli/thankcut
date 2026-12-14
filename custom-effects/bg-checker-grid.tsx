import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

// 黑白棋盘动态拼贴背景（38px 纯黑棋盘格 + 左右上角常驻栏目名）
export const meta = {
  name: '黑白棋盘背景',
  icon: '🏁',
  seconds: 15,
  fields: [
    { key: 'leftCorner', label: '左上角英文栏目名', type: 'text', default: 'AI WORKFLOW · TIPS' },
    { key: 'rightCorner', label: '右上角中文栏目名', type: 'text', default: '实用技巧合集' },
    { key: 'cellSize', label: '棋盘格尺寸（px）', type: 'number', min: 16, max: 80, default: 38 },
    { key: 'drift', label: '轻微缓慢漂移', type: 'number', min: 0, max: 20, default: 6 },
  ],
};

export default function BgCheckerGrid({
  leftCorner = 'AI WORKFLOW · TIPS',
  rightCorner = '实用技巧合集',
  cellSize = 38,
  drift = 6,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  const k = width / 1920;
  const size = Math.max(12, cellSize * k);
  const ox = (t * drift * k) % (size * 2);
  const oy = (t * drift * 0.5 * k) % (size * 2);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000000',
        backgroundImage: 'repeating-conic-gradient(#111111 0% 25%, #000000 0% 50%)',
        backgroundSize: `${size * 2}px ${size * 2}px`,
        backgroundPosition: `${ox}px ${oy}px`,
        overflow: 'hidden',
      }}
    >
      {leftCorner ? (
        <div
          style={{
            position: 'absolute',
            left: 44 * k,
            top: 30 * k,
            color: '#ffffff',
            fontFamily: 'Impact, "Segoe UI", sans-serif',
            fontWeight: 800,
            fontSize: 22 * k,
            letterSpacing: 1.2 * k,
            opacity: 0.92,
            textShadow: `0 ${2 * k}px ${6 * k}px rgba(0,0,0,0.8)`,
          }}
        >
          {leftCorner}
        </div>
      ) : null}
      {rightCorner ? (
        <div
          style={{
            position: 'absolute',
            right: 44 * k,
            top: 30 * k,
            color: '#ffffff',
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
            fontWeight: 900,
            fontSize: 22 * k,
            letterSpacing: 1 * k,
            opacity: 0.92,
            textShadow: `0 ${2 * k}px ${6 * k}px rgba(0,0,0,0.8)`,
          }}
        >
          {rightCorner}
        </div>
      ) : null}
    </AbsoluteFill>
  );
}
