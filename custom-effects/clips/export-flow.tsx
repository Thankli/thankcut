// 辅助动画：工作台的多条轨道「分层」飞进剪映草稿，各轨道一一对应；最后打勾「省掉重复劳动」。
import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '导出到剪映动画',
  icon: '📦',
  seconds: 5.7,
  description: '左边工作台时间轴，轨道一条条飞进右边剪映草稿（分层可改），最后出结论文字',
  fields: [
    { key: 'left', label: '左边标题', type: 'text', default: '动效工作台' },
    { key: 'right', label: '右边标题', type: 'text', default: '剪映草稿箱' },
    { key: 'tracks', label: '轨道（逗号分隔）', type: 'text', default: '字幕,动效 3,动效 2,动效 1,口播' },
    { key: 'result', label: '结论（【】为重点）', type: 'text', default: '每一层都能接着改 · 【省掉重复劳动】' },
    { key: 'tFly', label: '开始飞入(秒)', type: 'number', min: 0, max: 20, default: 0.6 },
    { key: 'tResult', label: '结论出现(秒)', type: 'number', min: 0, max: 20, default: 4.1 },
    { key: 'accent', label: '强调色', type: 'color', default: '#ff7a45' },
  ],
};

const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EIO = Easing.bezier(0.65, 0, 0.35, 1);
const EO = Easing.bezier(0.22, 1, 0.36, 1);
const COLORS = ['#e8c75a', '#7aa2ff', '#4fc3a1', '#b58cff', '#3f8f6b'];
const BLOCKS = [
  [[0, 160], [190, 120], [340, 200], [570, 150]],
  [[30, 140], [260, 180], [520, 110]],
  [[0, 210], [240, 160], [440, 250]],
  [[0, 300], [320, 190], [530, 180]],
  [[0, 700]],
];

type Props = { left: string; right: string; tracks: string; result: string; tFly: number; tResult: number; accent: string; durationInFrames: number };

export default function ExportFlow(p: Props) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;
  const end = p.durationInFrames / fps;
  const names = p.tracks.split(/[,，]/).map((s) => s.trim()).filter(Boolean).slice(0, 5);
  const inL = spring({ frame, fps, config: { damping: 16 } });
  const inR = spring({ frame: frame - 8, fps, config: { damping: 16 } });
  const res = interpolate(t, [p.tResult, p.tResult + 0.5], [0, 1], { ...C, easing: EO });
  const out = interpolate(t, [end - 0.25, end], [1, 0], C);

  const panel = (x: number, title: string, v: number, dark: boolean) => (
    <div style={{ position: 'absolute', left: x * k, top: 250 * k, width: 800 * k, height: 470 * k, borderRadius: 22 * k, background: dark ? '#17181d' : '#1d1f26', border: `${1.5 * k}px solid rgba(255,255,255,.1)`, boxShadow: `0 ${30 * k}px ${80 * k}px rgba(0,0,0,.55)`, transform: `translateY(${(1 - v) * 80 * k}px)`, opacity: v }}>
      <div style={{ height: 52 * k, display: 'flex', alignItems: 'center', gap: 8 * k, paddingLeft: 18 * k, borderBottom: `${1 * k}px solid rgba(255,255,255,.07)` }}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{ width: 11 * k, height: 11 * k, borderRadius: 6 * k, background: c }} />)}
        <div style={{ color: '#cfd2da', fontSize: 24 * k, fontWeight: 800, marginLeft: 14 * k }}>{title}</div>
      </div>
      {names.map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: 18 * k, top: (80 + i * 74) * k, color: '#7d808a', fontSize: 20 * k, fontWeight: 700 }}>{n}</div>
      ))}
      {names.map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: 90 * k, top: (70 + i * 74) * k, width: 690 * k, height: 50 * k, borderRadius: 8 * k, background: 'rgba(255,255,255,.04)' }} />
      ))}
    </div>
  );

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 30%, #1b1d27, #09090c 70%)', fontFamily: '"PingFang SC","Microsoft YaHei",sans-serif', opacity: out }}>
      {panel(110, p.left, inL, false)}
      {panel(1010, p.right, inR, true)}
      {/* 中间箭头 */}
      <div style={{ position: 'absolute', left: 930 * k, top: 455 * k, color: p.accent, fontSize: 64 * k, fontWeight: 900, opacity: interpolate(t, [p.tFly - 0.2, p.tFly + 0.2], [0, 1], C) }}>→</div>

      {/* 轨道片段：先在左边，按轨道依次飞到右边同一行 */}
      {names.map((_, i) =>
        (BLOCKS[i] ?? BLOCKS[0]).map(([bx, bw], j) => {
          const at = p.tFly + i * 0.45 + j * 0.06;
          const e = interpolate(t, [at, at + 0.7], [0, 1], { ...C, easing: EIO });
          const lift = Math.sin(e * Math.PI) * 70;
          const x = 110 + 90 + bx * (690 / 700) + e * 900;
          const y = 250 + 70 + i * 74 - lift;
          const landed = interpolate(t, [at + 0.7, at + 0.85, at + 1.0], [0, 1, 0], C);
          return (
            <div key={`${i}-${j}`} style={{ position: 'absolute', left: x * k, top: y * k, width: bw * (690 / 700) * k, height: 50 * k, borderRadius: 8 * k, background: COLORS[i % COLORS.length], opacity: Math.min(1, inL * 1.5), boxShadow: `0 ${8 * k + lift * 0.2 * k}px ${16 * k + lift * 0.3 * k}px rgba(0,0,0,.45), 0 0 0 ${landed * 3 * k}px #fff` }} />
          );
        }),
      )}

      {/* 结论 */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 800 * k, textAlign: 'center', opacity: res, transform: `translateY(${(1 - res) * 20 * k}px)`, filter: `blur(${(1 - res) * 10 * k}px)` }}>
        <span style={{ display: 'inline-block', background: 'rgba(14,14,18,.9)', color: '#fff', fontSize: 54 * k, fontWeight: 900, padding: `${14 * k}px ${40 * k}px`, borderRadius: 999, border: `${1 * k}px solid rgba(255,255,255,.12)` }}>
          {p.result.split(/(【[^】]*】)/).filter(Boolean).map((s, i) => (s.startsWith('【') ? <span key={i} style={{ color: p.accent }}>{s.slice(1, -1)}</span> : <span key={i}>{s}</span>))}
        </span>
      </div>
    </AbsoluteFill>
  );
}
