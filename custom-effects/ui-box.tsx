import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// 界面高亮框：干净的圆角框 + 橙色发光 + 左上角标签，框外压暗。
// 画在画面正中间，用工作台的位置 X/Y 拖到要框的地方，宽高在右边调。
export const meta = {
  name: '界面高亮框',
  icon: '🔲',
  seconds: 2,
  fields: [
    { key: 'w', label: '框宽（画面 %）', type: 'number', min: 1, max: 100, default: 20 },
    { key: 'h', label: '框高（画面 %）', type: 'number', min: 1, max: 100, default: 8 },
    { key: 'label', label: '标签文字', type: 'text', default: '' },
    { key: 'labelPos', label: '标签位置', type: 'select', options: ['左上', '上方居中', '左下'], default: '左上' },
    { key: 'color', label: '颜色', type: 'color', default: '#ff7a45' },
    { key: 'dim', label: '框外压暗', type: 'number', min: 0, max: 0.9, default: 0.45 },
    { key: 'radius', label: '圆角', type: 'number', min: 0, max: 40, default: 10 },
    { key: 'labelSize', label: '标签字号', type: 'number', min: 14, max: 80, default: 28 },
  ],
};

export default function UiBox({ w, h, label, labelPos, color, dim, radius, labelSize, durationInFrames }: any) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;
  const end = durationInFrames / fps;
  const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  const inT = interpolate(t, [0, 0.3], [0, 1], { ...C, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  const outT = interpolate(t, [end - 0.2, end], [1, 0], C);
  const v = inT * outT;
  const bw = (w / 100) * width, bh = (h / 100) * height;
  const pad = 6 * k;
  const left = width / 2 - bw / 2 - pad, top = height / 2 - bh / 2 - pad;
  const grow = 1 + (1 - inT) * 0.15;
  const lp = labelPos === '上方居中' ? { left: '50%', transform: `translate(-50%, ${(1 - inT) * 12 * k}px)`, bottom: '100%', marginBottom: 10 * k } : labelPos === '左下' ? { left: 0, top: '100%', marginTop: 10 * k, transform: `translateY(${(1 - inT) * -12 * k}px)` } : { left: 0, bottom: '100%', marginBottom: 10 * k, transform: `translateY(${(1 - inT) * 12 * k}px)` };
  return (
    <AbsoluteFill style={{ fontFamily: '"PingFang SC","Microsoft YaHei",sans-serif' }}>
      <div style={{ position: 'absolute', left, top, width: bw + pad * 2, height: bh + pad * 2, borderRadius: radius * k, border: `${3 * k}px solid ${color}`, opacity: v, transform: `scale(${grow})`, boxShadow: `0 0 0 ${4000 * k}px rgba(0,0,0,${dim * v}), 0 0 ${24 * k}px ${color}88` }}>
        {label ? (
          <div style={{ position: 'absolute', ...lp, background: color, color: '#fff', fontWeight: 800, fontSize: labelSize * k, padding: `${5 * k}px ${16 * k}px`, borderRadius: 8 * k, whiteSpace: 'nowrap', boxShadow: `0 ${8 * k}px ${20 * k}px rgba(0,0,0,.35)` }}>{label}</div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
}
