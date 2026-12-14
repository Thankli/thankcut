// Effects / rhythm layers. Techniques adapted from video-shotcraft (Apache-2.0) recipe cards.
import React from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TimelineItem } from '../types';
import { EASE, EASE_OUT, FONT, clamp01, enterExit, lerp, pop, prog, rand } from './anim';

type P = { item: TimelineItem };
type PI = { item: TimelineItem; url: (id: string) => string | null };

const box = (p: Record<string, any>, width: number, height: number) => {
  const w = ((p.w ?? 30) / 100) * width;
  const h = ((p.h ?? 20) / 100) * height;
  const cx = ((p.x ?? 50) / 100) * width;
  const cy = ((p.y ?? 50) / 100) * height;
  return { w, h, cx, cy, l: cx - w / 2, t: cy - h / 2 };
};

export const Spotlight: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const { enter, exit } = enterExit(f, item.duration, fps, 0.4, 0.4);
  const r = ((p.radius ?? 18) / 100) * Math.max(width, height);
  let x = p.x ?? 50;
  let y = p.y ?? 50;
  let rr = r;
  if (p.mode === 'sweep') {
    const t = prog(f, 0, item.duration * 0.75, EASE);
    x = lerp(-10, 110, t);
  } else {
    const t = prog(f, 0, Math.round(0.8 * fps), EASE_OUT);
    rr = lerp(r * 3.5, r, t);
  }
  const dark = (p.darkness ?? 0.78) * Math.min(enter, exit);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle ${rr}px at ${x}% ${y}%, rgba(255,240,210,${0.08 * dark}) 0%, rgba(0,0,0,0) 70%, rgba(0,0,0,${dark}) 100%)`,
      }}
    />
  );
};

export const Sheen: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const b = box(p, width, height);
  const times = Math.max(1, p.repeat ?? 1);
  const per = item.duration / times;
  const t = prog(f % per, 0, Math.min(per, Math.round(0.9 * fps)), EASE);
  const pos = lerp(-60, 160, t);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: b.l,
          top: b.t,
          width: b.w,
          height: b.h,
          borderRadius: p.radius ?? 0,
          overflow: 'hidden',
          mixBlendMode: 'screen',
          background: `linear-gradient(${p.angle ?? 110}deg, transparent ${pos - 18}%, ${p.color ?? '#ffffff'}cc ${pos}%, transparent ${pos + 18}%)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const Reticle: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const b = box(p, width, height);
  const q = pop(f, fps, 2);
  const { exit } = enterExit(f, item.duration, fps, 0.1, 0.3);
  const spread = lerp(0.8, 0, clamp01(q));
  const rot = lerp(45, 0, clamp01(q));
  const len = Math.min(b.w, b.h) * 0.22;
  const sw = Math.max(3, Math.min(width, height) / 220);
  const col = p.color ?? '#3cf0a0';
  const corner = (sx: number, sy: number, i: number) => {
    const x = b.cx + sx * (b.w / 2) * (1 + spread);
    const y = b.cy + sy * (b.h / 2) * (1 + spread);
    return (
      <path
        key={i}
        d={`M${x - sx * len},${y} L${x},${y} L${x},${y - sy * len}`}
        transform={`rotate(${rot * sx * sy} ${b.cx} ${b.cy})`}
        fill="none"
        stroke={col}
        strokeWidth={sw}
        strokeLinecap="square"
      />
    );
  };
  const lbl = prog(f, Math.round(0.5 * fps), Math.round(0.3 * fps), EASE_OUT);
  const lock = f > 0.45 * fps && f < 0.6 * fps;
  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
        {corner(-1, -1, 0)}
        {corner(1, -1, 1)}
        {corner(1, 1, 2)}
        {corner(-1, 1, 3)}
        {p.crosshair ? (
          <g stroke={col} strokeWidth={sw / 2} opacity={0.6 * clamp01(q)}>
            <line x1={b.cx - len / 2} x2={b.cx + len / 2} y1={b.cy} y2={b.cy} />
            <line x1={b.cx} x2={b.cx} y1={b.cy - len / 2} y2={b.cy + len / 2} />
          </g>
        ) : null}
        {lock ? <rect x={b.l} y={b.t} width={b.w} height={b.h} fill={col} opacity={0.12} /> : null}
      </svg>
      {p.label ? (
        <div
          style={{
            position: 'absolute',
            left: b.l,
            top: b.t - sw * 3,
            transform: `translateY(-100%) translateY(${(1 - lbl) * 12}px)`,
            opacity: lbl,
            fontFamily: '"JetBrains Mono","Consolas",monospace',
            fontWeight: 700,
            fontSize: Math.min(width, height) / 30,
            color: '#0b0d10',
            background: col,
            padding: '0.15em 0.5em',
            letterSpacing: '0.05em',
          }}
        >
          {p.label}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Scanline: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const p = item.props;
  const t = prog(f, 0, item.duration * 0.85, (x) => x);
  const y = lerp(-5, 105, t);
  const col = p.color ?? '#3cf0ff';
  const { exit } = enterExit(f, item.duration, fps, 0.1, 0.25);
  const glow = Math.max(4, height / 120);
  return (
    <AbsoluteFill style={{ opacity: exit }}>
      {p.trail !== false ? (
        <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent ${y - 22}%, ${col}22 ${y - 2}%, transparent ${y}%)` }} />
      ) : null}
      {p.tint ? <AbsoluteFill style={{ background: col, opacity: 0.08, clipPath: `inset(0 0 ${100 - y}% 0)`, mixBlendMode: 'screen' }} /> : null}
      <div style={{ position: 'absolute', left: 0, right: 0, top: `${y}%`, height: Math.max(2, height / 400), background: col, boxShadow: `0 0 ${glow}px ${col}, 0 0 ${glow * 3}px ${col}` }} />
    </AbsoluteFill>
  );
};

export const Ripple: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const n = Math.max(1, p.count ?? 4);
  const period = Math.round((p.periodSec ?? 1.6) * fps);
  const maxR = ((p.size ?? 40) / 100) * Math.max(width, height);
  const cx = ((p.x ?? 50) / 100) * width;
  const cy = ((p.y ?? 50) / 100) * height;
  const { enter, exit } = enterExit(f, item.duration, fps, 0.3, 0.4);
  return (
    <AbsoluteFill style={{ opacity: Math.min(enter, exit) }}>
      <svg width={width} height={height}>
        {Array.from({ length: n }).map((_, i) => {
          const ph = (((f + (i * period) / n) % period) + period) % period / period;
          return <circle key={i} cx={cx} cy={cy} r={ph * maxR} fill={p.filled ? p.color : 'none'} fillOpacity={p.filled ? 0.12 * (1 - ph) : 0} stroke={p.color ?? '#ffffff'} strokeWidth={Math.max(2, width / 500)} opacity={(1 - ph) * 0.8} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const FrameSnap: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const q = pop(f, fps);
  const { exit } = enterExit(f, item.duration, fps, 0.1, 0.35);
  const t = ((p.thickness ?? 4) / 100) * Math.min(width, height) * q * exit;
  return (
    <AbsoluteFill
      style={{
        boxShadow: `inset 0 0 0 ${t}px ${p.color ?? '#ff7a45'}`,
        borderRadius: (p.radius ?? 0) * q,
      }}
    />
  );
};

export const Ambient: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const { enter, exit } = enterExit(f, item.duration, fps, 0.6, 0.6);
  const cols = [p.c1 ?? '#7c5cff', p.c2 ?? '#ff7a45', p.c3 ?? '#22d3ee'];
  const sec = f / fps;
  const m = Math.max(width, height);
  const aurora = p.style === 'aurora';
  const blobs = aurora ? 3 : 6;
  return (
    <AbsoluteFill style={{ background: p.base ?? (aurora ? '#eef0f4' : '#07080c'), opacity: Math.min(enter, exit) * (p.opacity ?? 1), overflow: 'hidden' }}>
      {Array.from({ length: blobs }).map((_, i) => {
        const r = m * (aurora ? 0.45 : 0.18 + rand(item.id, i) * 0.12);
        const bx = aurora ? 20 + i * 30 + Math.sin(sec * 0.4 + i) * 6 : 10 + rand(item.id, i + 5) * 80 + Math.sin(sec * 0.5 + i * 2) * 8;
        const rise = aurora ? lerp(70, 0, prog(f, 0, Math.round(1.6 * fps), EASE_OUT)) : 0;
        const by = aurora ? 85 + rise + Math.cos(sec * 0.5 + i) * 5 : 10 + rand(item.id, i + 9) * 80 + Math.cos(sec * 0.45 + i) * 8;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${bx}%`,
              top: `${by}%`,
              width: r * 2,
              height: r * 2,
              marginLeft: -r,
              marginTop: -r,
              borderRadius: '50%',
              background: cols[i % 3],
              filter: `blur(${r * 0.45}px)`,
              opacity: aurora ? 0.75 : 0.55,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const QuadSplit: React.FC<PI> = ({ item, url }) => {
  const f = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const p = item.props;
  const gap = ((p.gap ?? 1) / 100) * width;
  const imgs = [p.img1, p.img2, p.img3, p.img4];
  const { exit } = enterExit(f, item.duration, fps, 0.1, 0.25);
  return (
    <AbsoluteFill style={{ background: p.bgColor ?? '#111', padding: gap, display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap, opacity: exit }}>
      {imgs.map((id, i) => {
        const start = p.stagger ? Math.round(i * 0.18 * fps) : 0;
        const vis = f >= start;
        const s = url(id ?? '');
        const kb = 1 + 0.06 * clamp01((f - start) / Math.max(1, item.duration));
        return (
          <div key={i} style={{ overflow: 'hidden', background: '#222', opacity: vis ? 1 : 0, borderRadius: p.radius ?? 0, position: 'relative' }}>
            {s ? <Img src={s} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})` }} /> : <div style={{ color: '#888', fontFamily: FONT, fontSize: width / 50, display: 'grid', placeItems: 'center', height: '100%' }}>图片 {i + 1}</div>}
            {vis && f - start < 3 ? <AbsoluteFill style={{ background: '#fff', opacity: 1 - (f - start) / 3 }} /> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Parallax: React.FC<PI> = ({ item, url }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = item.props;
  const { enter, exit } = enterExit(f, item.duration, fps, 0.4, 0.4);
  const t = clamp01(f / Math.max(1, item.duration));
  const amt = p.amount ?? 8;
  const dir = p.direction === 'right' ? -1 : 1;
  const layer = (id: string, speed: number, scale: number, fit: 'cover' | 'contain', z: number) => {
    const s = url(id ?? '');
    if (!s) return null;
    const x = dir * lerp(amt, -amt, EASE(t)) * speed;
    return (
      <AbsoluteFill key={z} style={{ transform: `translateX(${x}%) scale(${scale})` }}>
        <Img src={s} style={{ width: '100%', height: '100%', objectFit: fit }} />
      </AbsoluteFill>
    );
  };
  return (
    <AbsoluteFill style={{ opacity: Math.min(enter, exit), overflow: 'hidden' }}>
      {layer(p.bg, 0.3, 1 + (amt / 100) * 0.7, 'cover', 0)}
      {layer(p.mid, 0.65, 1 + (amt / 100) * 1.4, 'contain', 1)}
      {layer(p.fg, 1.2, 1 + (amt / 100) * 2.6, 'contain', 2)}
    </AbsoluteFill>
  );
};
