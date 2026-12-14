import React from 'react';
import { AbsoluteFill, Img } from 'remotion';
// note: crash / whip / tilt3d / orbit / jumpcut / freeze adapted from video-shotcraft (Apache-2.0) camera & rhythm cards
import type { MediaAsset, TimelineItem } from '../types';
import { EASE, EASE_OUT, clamp01, lerp, prog } from './anim';

export interface CameraState {
  box: { l: number; t: number; w: number; h: number }; // percent of frame
  radius: string;
  shadow: boolean;
  scale: number;
  tx: number; // percent of frame
  ty: number;
  originX: number;
  originY: number;
  background: React.ReactNode | null;
  blur: number; // px horizontal-ish motion blur
  rotateX: number;
  rotateY: number;
  grayscale: number; // 0..1
  freezeAt: number | null; // absolute frame to freeze the video layer on
  overlay: React.ReactNode | null; // drawn above the video layer
}

const FULL = { l: 0, t: 0, w: 100, h: 100 };

const neutral = (): CameraState => ({
  box: FULL,
  radius: '0px',
  shadow: false,
  scale: 1,
  tx: 0,
  ty: 0,
  originX: 50,
  originY: 50,
  background: null,
  blur: 0,
  rotateX: 0,
  rotateY: 0,
  grayscale: 0,
  freezeAt: null,
  overlay: null,
});

/** amount the layout effect (pip / split) is applied: eases in and out */
const layoutAmount = (f: number, d: number, fps: number) => {
  const len = Math.min(Math.round(0.45 * fps), Math.floor(d / 2));
  return Math.min(prog(f, 0, len, EASE), 1 - prog(f, d - len, len, EASE));
};

export const computeCamera = (
  item: TimelineItem | undefined,
  absFrame: number,
  fps: number,
  width: number,
  height: number,
  mediaUrl: (id: string) => string | null,
): CameraState => {
  const s = neutral();
  if (!item) return s;
  const f = absFrame - item.start;
  const d = item.duration;
  const p = item.props;

  switch (item.type) {
    case 'zoom': {
      let t: number;
      if (p.mode === 'linear') t = clamp01(f / Math.max(1, d));
      else t = prog(f, 0, Math.round((p.rampSec ?? 0.5) * fps), EASE);
      let scale = lerp(p.from ?? 1, p.to ?? 1.3, t);
      if (p.returnOut) {
        const rl = Math.round((p.rampSec ?? 0.5) * fps);
        const back = prog(f, d - rl, rl, EASE);
        scale = lerp(scale, p.from ?? 1, back);
      }
      s.scale = scale;
      s.originX = p.focusX ?? 50;
      s.originY = p.focusY ?? 50;
      return s;
    }
    case 'pan': {
      const scale = p.scale ?? 1.2;
      const t = clamp01(f / Math.max(1, d));
      const range = ((scale - 1) / scale) * 50; // keep edges covered
      const m = lerp(range, -range, EASE(t));
      s.scale = scale;
      if (p.direction === 'left') s.tx = m;
      if (p.direction === 'right') s.tx = -m;
      if (p.direction === 'up') s.ty = m;
      if (p.direction === 'down') s.ty = -m;
      return s;
    }
    case 'shake': {
      const k = (p.intensity ?? 12) * (1 - clamp01(f / Math.max(1, d)));
      s.scale = p.zoom ?? 1.05;
      s.tx = (Math.sin(f * 2.3) * k) / 19.2;
      s.ty = (Math.cos(f * 3.1) * k) / 10.8;
      return s;
    }
    case 'crash': {
      // 6-frame crash zoom with motion blur, overshoot, then hold
      const len = Math.max(2, Math.round((p.punchSec ?? 0.2) * fps));
      const q = prog(f, 0, len, (x) => x * x * (3 - 2 * x));
      const over = p.overshoot !== false ? Math.sin(Math.PI * prog(f, len, Math.round(0.25 * fps), EASE)) * 0.06 : 0;
      const target = p.to ?? 1.8;
      let scale = lerp(1, target, q) * (1 + over);
      if (p.returnOut) {
        const back = prog(f, d - len * 2, len * 2, EASE);
        scale = lerp(scale, 1, back);
      }
      s.scale = scale;
      s.originX = p.focusX ?? 50;
      s.originY = p.focusY ?? 45;
      s.blur = f < len ? Math.sin(Math.PI * (f / len)) * 14 : 0;
      return s;
    }
    case 'whip': {
      // whip pan: fast throw with blur, cut hidden at the middle
      const half = d / 2;
      const dir = p.direction === 'right' ? 1 : -1;
      const a = prog(f, 0, half, (x) => x * x * x);
      const b = prog(f, half, half, (x) => 1 - Math.pow(1 - x, 3));
      s.tx = f < half ? dir * a * 60 : -dir * (1 - b) * 60;
      s.blur = Math.sin(Math.PI * clamp01(f / Math.max(1, d))) * (p.blur ?? 40);
      s.scale = 1.08;
      return s;
    }
    case 'tilt3d': {
      const len = Math.min(Math.round(0.7 * fps), Math.floor(d / 2));
      const a = Math.min(prog(f, 0, len, EASE), 1 - prog(f, d - len, len, EASE));
      const glide = clamp01(f / Math.max(1, d));
      s.rotateY = (p.angle ?? 35) * a * (p.side === 'left' ? 1 : -1);
      s.rotateX = (p.tiltX ?? 8) * a;
      s.scale = lerp(1, p.scale ?? 0.8, a);
      s.tx = lerp(4, -4, glide) * a * (p.side === 'left' ? -1 : 1);
      return s;
    }
    case 'orbit': {
      const len = Math.min(Math.round(0.6 * fps), Math.floor(d / 2));
      const a = Math.min(prog(f, 0, len, EASE), 1 - prog(f, d - len, len, EASE));
      const t = clamp01(f / Math.max(1, d));
      s.rotateY = lerp(-(p.angle ?? 14), p.angle ?? 14, EASE(t)) * a;
      s.scale = lerp(1, 1.12, a);
      return s;
    }
    case 'jumpcut': {
      const steps = Math.max(2, p.steps ?? 3);
      const i = Math.min(steps - 1, Math.floor((f / Math.max(1, d)) * steps));
      s.scale = 1 + (i / (steps - 1)) * ((p.to ?? 1.6) - 1);
      s.originX = p.focusX ?? 50;
      s.originY = p.focusY ?? 45;
      return s;
    }
    case 'freeze': {
      s.freezeAt = item.start;
      s.grayscale = p.desaturate === false ? 0 : prog(f, 0, Math.round(0.25 * fps));
      s.scale = lerp(1, p.zoom ?? 1.05, prog(f, 0, Math.round(0.4 * fps), EASE_OUT));
      const flash = 1 - prog(f, 0, Math.round(0.2 * fps));
      const tag = prog(f, Math.round(0.15 * fps), Math.round(0.3 * fps), EASE_OUT);
      const k = Math.min(width, height) / 1080;
      s.overlay = (
        <AbsoluteFill>
          <AbsoluteFill style={{ background: '#fff', opacity: flash }} />
          {p.label ? (
            <div
              style={{
                position: 'absolute',
                left: `${p.labelX ?? 8}%`,
                top: `${p.labelY ?? 10}%`,
                background: p.color ?? '#ff7a45',
                color: '#fff',
                fontFamily: '"PingFang SC","Microsoft YaHei",sans-serif',
                fontWeight: 900,
                fontSize: 54 * k,
                padding: `${8 * k}px ${22 * k}px`,
                transform: `rotate(-3deg) scale(${tag})`,
                transformOrigin: 'left center',
                boxShadow: '0 10px 30px rgba(0,0,0,.35)',
              }}
            >
              {p.label}
            </div>
          ) : null}
        </AbsoluteFill>
      );
      return s;
    }
    case 'pip': {
      const a = layoutAmount(f, d, fps);
      const size = p.size ?? 30;
      const mx = 3.5;
      const my = (mx * width) / height;
      // keep pip square for circle shape, otherwise same aspect as frame
      const wPct = size;
      const hPct = p.shape === 'circle' ? (size * width) / height : size;
      const corner = p.corner ?? 'br';
      const target = {
        l: corner.includes('r') ? 100 - wPct - mx : mx,
        t: corner.includes('b') ? 100 - hPct - my : my,
        w: wPct,
        h: hPct,
      };
      s.box = {
        l: lerp(0, target.l, a),
        t: lerp(0, target.t, a),
        w: lerp(100, target.w, a),
        h: lerp(100, target.h, a),
      };
      const r = p.shape === 'circle' ? 50 * a : p.shape === 'square' ? 0 : 3 * a;
      s.radius = p.shape === 'circle' ? `${r}%` : `${(r * Math.min(width, height)) / 100}px`;
      s.shadow = a > 0.05;
      const bg = p.bgImage ? mediaUrl(p.bgImage) : null;
      s.background = (
        <AbsoluteFill style={{ background: p.bgColor ?? '#f4efe6', opacity: a }}>
          {bg ? <Img src={bg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
        </AbsoluteFill>
      );
      return s;
    }
    case 'split': {
      const a = layoutAmount(f, d, fps);
      const ratio = p.ratio ?? 45;
      const portrait = height > width;
      const videoFirst = (p.side ?? 'left') === 'left';
      const vb = portrait
        ? { l: 0, t: videoFirst ? 0 : 100 - ratio, w: 100, h: ratio }
        : { l: videoFirst ? 0 : 100 - ratio, t: 0, w: ratio, h: 100 };
      s.box = {
        l: lerp(0, vb.l, a),
        t: lerp(0, vb.t, a),
        w: lerp(100, vb.w, a),
        h: lerp(100, vb.h, a),
      };
      const img = p.image ? mediaUrl(p.image) : null;
      const other = portrait
        ? { left: 0, top: videoFirst ? `${ratio}%` : 0, width: '100%', height: `${100 - ratio}%` }
        : { left: videoFirst ? `${ratio}%` : 0, top: 0, width: `${100 - ratio}%`, height: '100%' };
      const slide = (1 - prog(f, 0, Math.round(0.5 * fps), EASE_OUT)) * 30 * (videoFirst ? 1 : -1);
      s.background = (
        <AbsoluteFill style={{ background: p.bgColor ?? '#f4efe6' }}>
          <div
            style={{
              position: 'absolute',
              ...other,
              overflow: 'hidden',
              opacity: a,
              transform: portrait ? `translateY(${slide}%)` : `translateX(${slide}%)`,
            }}
          >
            {img ? <Img src={img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
          </div>
        </AbsoluteFill>
      );
      return s;
    }
  }
  return s;
};

export const findActive = (items: TimelineItem[], frame: number) =>
  items.find((it) => frame >= it.start && frame < it.start + it.duration);

export const assetMap = (media: MediaAsset[]) => new Map(media.map((m) => [m.id, m]));
