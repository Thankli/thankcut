import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, useCurrentFrame, useVideoConfig } from 'remotion';
import type { MediaAsset, TimelineItem } from '../types';
import { EASE, FONT, bounce, clamp01, enterExit, lerp, pop, prog } from './anim';

/** image OR video overlay ("贴片"), freely positioned */
export const ImageFx: React.FC<{ item: TimelineItem; src: string | null; media?: MediaAsset }> = ({ item, src, media }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const d = item.duration;
  const { enter, exit } = enterExit(f, d, fps, 0.5, 0.3);

  const w = ((p.w ?? 40) / 100) * width;
  const cx = ((p.x ?? 50) / 100) * width;
  const cy = ((p.y ?? 50) / 100) * height;

  let tx = 0;
  let ty = 0;
  let scale = 1;
  let opacity = 1;
  let clip: string | undefined;

  switch (p.enter) {
    case 'fade':
      opacity = enter;
      break;
    case 'pop':
      scale = lerp(0.4, 1, pop(f, fps));
      opacity = clamp01(enter * 3);
      break;
    case 'slideUp':
      ty = (1 - enter) * height * 0.35;
      opacity = clamp01(enter * 2);
      break;
    case 'slideLeft':
      tx = -(1 - enter) * (cx + w);
      break;
    case 'slideRight':
      tx = (1 - enter) * (width - cx + w);
      break;
    case 'drop': {
      const b = bounce(f, fps);
      ty = -(1 - b) * (cy + height * 0.3);
      break;
    }
    case 'attention': {
      // repeated hops with decaying height (icon "look at me")
      scale = lerp(0.5, 1, pop(f, fps));
      const hop = Math.abs(Math.sin((f / fps) * Math.PI * 2.2)) * Math.exp(-f / (1.4 * fps));
      ty = -hop * height * 0.06;
      scale *= 1 + hop * 0.05;
      break;
    }
    case 'wipe': {
      const t = prog(f, 0, Math.round(0.7 * fps), EASE);
      clip = `inset(0 ${(1 - t) * 100}% 0 0)`;
      break;
    }
  }

  if (p.exit === 'fade') opacity *= exit;
  if (p.exit === 'pop') {
    scale *= lerp(0.3, 1, exit);
    opacity *= clamp01(exit * 2);
  }

  scale *= 1 + (p.kenBurns ?? 0) * clamp01(f / Math.max(1, d));
  if (p.float) ty += Math.sin((f / fps) * Math.PI * 0.9) * height * 0.008;

  const full = (p.w ?? 40) >= 100;
  // soft, layered drop shadow scaled to the frame (looks like a floating card)
  const sh = width / 1920;
  const shadowCss = `0 ${Math.round(6 * sh)}px ${Math.round(14 * sh)}px rgba(0,0,0,0.10), 0 ${Math.round(22 * sh)}px ${Math.round(60 * sh)}px rgba(0,0,0,0.22)`;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          left: full ? 0 : cx - w / 2,
          top: full ? 0 : cy,
          width: full ? '100%' : w,
          height: full ? '100%' : undefined,
          transform: `translate(${tx}px, ${full ? ty : ty}px) ${full ? '' : 'translateY(-50%)'} rotate(${p.rotate ?? 0}deg) scale(${scale})`,
          opacity,
          clipPath: clip,
        }}
      >
        {src && media?.kind === 'video' ? (
          <OffthreadVideo
            src={src}
            trimBefore={Math.max(0, Math.round(p.trimStart ?? 0))}
            volume={p.volume ?? 0}
            style={{
              width: '100%',
              height: full ? '100%' : 'auto',
              aspectRatio: full ? undefined : media.width && media.height ? `${media.width} / ${media.height}` : '16 / 9',
              objectFit: 'cover',
              display: 'block',
              borderRadius: p.radius ?? 0,
              boxShadow: p.shadow && !full ? shadowCss : undefined,
              border: p.border ? `${Math.round(width / 160)}px solid #fff` : undefined,
            }}
          />
        ) : src ? (
          <Img
            src={src}
            style={{
              width: '100%',
              height: full ? '100%' : 'auto',
              objectFit: full ? 'cover' : undefined,
              display: 'block',
              borderRadius: p.radius ?? 0,
              boxShadow: p.shadow && !full ? shadowCss : undefined,
              border: p.border ? `${Math.round(width / 160)}px solid #fff` : undefined,
            }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              aspectRatio: '4 / 3',
              border: '6px dashed rgba(255,255,255,0.8)',
              background: 'rgba(0,0,0,0.35)',
              borderRadius: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontFamily: FONT,
              fontSize: Math.max(28, w / 14),
            }}
          >
            在右侧属性面板选择图片或视频
          </div>
        )}
        {p.caption ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 0,
              transform: `translate(-50%, 55%) scale(${lerp(0.6, 1, pop(f, fps, Math.round(0.2 * fps)))})`,
              padding: `${Math.round(width / 192)}px ${Math.round(width / 70)}px`,
              borderRadius: 999,
              background: p.captionDark ? '#111214' : '#fff',
              color: p.captionDark ? '#fff' : '#1b1b1b',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: Math.round(width / 62),
              whiteSpace: 'nowrap',
              boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
            }}
          >
            {p.caption}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
