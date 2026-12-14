// 示例自定义动效：新闻快讯卡片。
// 一个文件 = 一个动效。工作台会自动识别这个文件夹里的 .tsx 文件，放进动效库「我的动效」。
// 写法要点：
//   1. export const meta = {...}  —— 名字、图标、默认秒数，和要在右侧面板里调的参数 fields
//   2. export default 一个 React 组件 —— 用 Remotion 的 useCurrentFrame / spring / interpolate 写动画
//   3. 画面按整个视频画布来画（useVideoConfig 拿宽高）；位置、整体缩放、不透明度工作台会自动加
//   4. props 里会收到 fields 里的每个参数，外加 durationInFrames（这个片段的总帧数）
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '新闻快讯卡',
  icon: '📰',
  seconds: 5,
  description: '红色快讯标签 + 标题逐字出现 + 配图 + 来源，适合讲新闻、爆料、官方公告',
  fields: [
    { key: 'tag', label: '标签', type: 'text', default: '突发' },
    { key: 'title', label: '标题', type: 'textarea', default: '英伟达发布新一代 AI 芯片' },
    { key: 'source', label: '来源', type: 'text', default: '来源：路透社 · 2026-11-09' },
    { key: 'image', label: '配图', type: 'image' },
    { key: 'accent', label: '标签颜色', type: 'color', default: '#e8382f' },
    { key: 'dark', label: '深色卡片', type: 'bool', default: false },
    { key: 'cps', label: '打字速度（字/秒）', type: 'number', min: 4, max: 40, default: 16 },
  ],
};

type Props = {
  tag: string;
  title: string;
  source: string;
  image: string | null;
  accent: string;
  dark: boolean;
  cps: number;
  durationInFrames: number;
};

export default function NewsCard({ tag, title, source, image, accent, dark, cps, durationInFrames }: Props) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shown = Math.floor(Math.max(0, frame - 8) / fps * cps);
  const tagPop = spring({ frame: frame - 4, fps, config: { damping: 10, stiffness: 200 } });
  const imgIn = spring({ frame: frame - 12, fps, config: { damping: 18 } });
  const bg = dark ? '#16171a' : '#ffffff';
  const ink = dark ? '#ffffff' : '#111214';

  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          width: 1180 * k,
          background: bg,
          borderRadius: 28 * k,
          padding: `${44 * k}px ${52 * k}px`,
          boxShadow: `0 ${30 * k}px ${80 * k}px rgba(0,0,0,0.18), 0 ${4 * k}px ${14 * k}px rgba(0,0,0,0.08)`,
          transform: `translateY(${(1 - enter) * 80 * k}px) scale(${0.94 + enter * 0.06})`,
          opacity: enter * exit,
          fontFamily: '"PingFang SC","Microsoft YaHei",sans-serif',
          display: 'flex',
          gap: 40 * k,
          alignItems: 'center',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: 'inline-block',
              background: accent,
              color: '#fff',
              fontWeight: 900,
              fontSize: 30 * k,
              padding: `${6 * k}px ${20 * k}px`,
              borderRadius: 999,
              transform: `scale(${tagPop})`,
              transformOrigin: 'left center',
            }}
          >
            {tag}
          </div>
          <div style={{ color: ink, fontWeight: 900, fontSize: 64 * k, lineHeight: 1.25, marginTop: 22 * k, minHeight: 80 * k }}>
            {title.slice(0, shown)}
            {shown < title.length ? <span style={{ opacity: frame % 16 < 8 ? 1 : 0 }}>|</span> : null}
          </div>
          <div style={{ color: dark ? '#9aa0a8' : '#8a8f98', fontSize: 24 * k, marginTop: 26 * k }}>{source}</div>
        </div>
        {image ? (
          <Img
            src={image}
            style={{
              width: 380 * k,
              height: 380 * k,
              objectFit: 'cover',
              borderRadius: 20 * k,
              transform: `scale(${0.8 + imgIn * 0.2})`,
              opacity: imgIn,
            }}
          />
        ) : null}
      </div>
    </AbsoluteFill>
  );
}
