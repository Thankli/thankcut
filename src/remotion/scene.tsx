import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TimelineItem } from '../types';
import { EASE, EASE_OUT, FONT, clamp01, enterExit, lerp, prog, rand } from './anim';

type P = { item: TimelineItem };

export const Transition: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { width: vw, height: vh } = useVideoConfig();
  const d = item.duration;
  const p = item.props;
  const half = d / 2;
  const color = p.color ?? '#ffcf33';
  const color2 = p.color2 ?? '#1b1b1b';
  // cover amount: 0→1 in the first half, 1→0 in the second half
  const cover = f < half ? prog(f, 0, half, EASE) : 1 - prog(f, half, half, EASE);
  switch (p.style) {
    case 'blinds': {
      const n = 12;
      return (
        <AbsoluteFill style={{ perspective: 1400 }}>
          {Array.from({ length: n }).map((_, i) => {
            const delay = (i / n) * half * 0.5;
            const a = f < half ? prog(f, delay, half - delay, EASE) : 1 - prog(f, half + delay, half - delay, EASE);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: `${(i * 100) / n}%`,
                  top: 0,
                  width: `${100 / n + 0.15}%`,
                  height: '100%',
                  background: i % 2 ? color : color2 === '#1b1b1b' ? color : color2,
                  transform: `rotateY(${(1 - a) * 90}deg)`,
                  transformOrigin: 'center',
                  filter: `brightness(${0.75 + 0.25 * a})`,
                }}
              />
            );
          })}
        </AbsoluteFill>
      );
    }
    case 'barnDoor': {
      const x = (1 - cover) * 50;
      return (
        <AbsoluteFill>
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '50.2%', background: color, transform: `translateX(${-x * 2}%)`, boxShadow: '8px 0 40px rgba(0,0,0,.35)' }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '50.2%', background: color, transform: `translateX(${x * 2}%)`, boxShadow: '-8px 0 40px rgba(0,0,0,.35)' }} />
        </AbsoluteFill>
      );
    }
    case 'pushUp': {
      const y = f < half ? lerp(100, 0, prog(f, 0, half, EASE)) : lerp(0, -100, prog(f, half, half, EASE));
      return (
        <AbsoluteFill style={{ background: color, transform: `translateY(${y}%)` }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 10, background: color2, opacity: 0.25 }} />
        </AbsoluteFill>
      );
    }
    case 'iris': {
      const r = cover * 160;
      return <AbsoluteFill style={{ background: color, clipPath: `circle(${r}% at ${p.x ?? 50}% ${p.y ?? 50}%)` }} />;
    }
    case 'inkBleed': {
      // organic blobs that grow and merge
      const blobs = 9;
      return (
        <AbsoluteFill style={{ filter: 'url(#ink-goo)' }}>
          <svg width="0" height="0" style={{ position: 'absolute' }}>
            <filter id="ink-goo">
              <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={3} seed={7} />
              <feDisplacementMap in="SourceGraphic" scale={60} />
            </filter>
          </svg>
          {Array.from({ length: blobs }).map((_, i) => {
            const cx = 10 + rand(item.id, i) * 80;
            const cy = 10 + rand(item.id, i + 20) * 80;
            const r = (cover * (60 + rand(item.id, i + 40) * 40) * Math.max(vw, vh)) / 100;
            return <div key={i} style={{ position: 'absolute', left: `${cx}%`, top: `${cy}%`, width: r * 2, height: r * 2, marginLeft: -r, marginTop: -r, borderRadius: '50%', background: color }} />;
          })}
        </AbsoluteFill>
      );
    }
    case 'glitchTear': {
      const n = 16;
      const amt = Math.sin(Math.PI * clamp01(f / Math.max(1, d)));
      return (
        <AbsoluteFill style={{ overflow: 'hidden' }}>
          {Array.from({ length: n }).map((_, i) => {
            const on = rand(item.id + Math.floor(f / 2), i) < 0.35 + amt * 0.6;
            if (!on) return null;
            const dx = (rand(item.id + f, i + 99) - 0.5) * 60 * amt;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${(i * 100) / n}%`,
                  height: `${(100 / n) * (0.3 + rand(item.id, i) * 0.7)}%`,
                  transform: `translateX(${dx}%)`,
                  background: i % 3 === 0 ? '#00e5ff' : i % 3 === 1 ? '#ff2bd6' : color,
                  opacity: 0.35 + amt * 0.6,
                  mixBlendMode: i % 3 === 2 ? 'normal' : 'screen',
                }}
              />
            );
          })}
          <AbsoluteFill style={{ background: color, opacity: Math.max(0, amt - 0.8) * 5 }} />
        </AbsoluteFill>
      );
    }
    case 'mosaic': {
      const cols = 8;
      const rows = 5;
      return (
        <AbsoluteFill>
          {Array.from({ length: cols * rows }).map((_, i) => {
            const cx = i % cols;
            const cy = Math.floor(i / cols);
            const delay = ((cx + cy) / (cols + rows)) * half * 0.6;
            const a = f < half ? prog(f, delay, half * 0.55, EASE_OUT) : 1 - prog(f, half + delay, half * 0.55, EASE);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: `${(cx * 100) / cols}%`,
                  top: `${(cy * 100) / rows}%`,
                  width: `${100 / cols + 0.1}%`,
                  height: `${100 / rows + 0.1}%`,
                  background: (cx + cy) % 2 ? color : color2 === '#1b1b1b' ? color : color2,
                  transform: `scale(${a})`,
                  borderRadius: `${(1 - a) * 30}%`,
                }}
              />
            );
          })}
        </AbsoluteFill>
      );
    }
    case 'lineCarry': {
      // a bar shoots across, thickens to fill the screen, then exits
      const run = prog(f, 0, half * 0.6, EASE);
      const grow = f < half ? prog(f, half * 0.4, half * 0.6, EASE) : 1 - prog(f, half, half, EASE);
      const h = lerp(0.8, 100, grow);
      return (
        <AbsoluteFill>
          <div style={{ position: 'absolute', left: 0, top: `${50 - h / 2}%`, height: `${h}%`, width: `${run * 100}%`, background: color }} />
        </AbsoluteFill>
      );
    }
    case 'zoomBurst': {
      const b = Math.sin(Math.PI * clamp01(f / Math.max(1, d)));
      return (
        <AbsoluteFill style={{ backdropFilter: `blur(${b * 18}px) brightness(${1 + b * 0.8})`, WebkitBackdropFilter: `blur(${b * 18}px)` }}>
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${color} ${b * 60}%, transparent ${b * 60 + 40}%)`, opacity: b }} />
        </AbsoluteFill>
      );
    }
    case 'flashTriple': {
      const seg = d / 3;
      const local = f % Math.max(1, seg);
      const o = local < seg * 0.35 ? 1 - local / (seg * 0.35) : 0;
      return <AbsoluteFill style={{ background: color, opacity: o }} />;
    }
    case 'flash': {
      const o = interpolate(f, [0, half, d], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      return <AbsoluteFill style={{ background: color, opacity: o }} />;
    }
    case 'circle': {
      const grow = prog(f, 0, half, EASE);
      const shrink = prog(f, half, half, EASE);
      const r = f < half ? grow * 75 : (1 - shrink) * 75;
      return <AbsoluteFill style={{ background: color, clipPath: `circle(${r}% at 50% 50%)` }} />;
    }
    case 'blur': {
      const b = interpolate(f, [0, half, d], [0, 24, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      const o = interpolate(f, [0, half, d], [0, 0.35, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      return (
        <AbsoluteFill style={{ backdropFilter: `blur(${b}px)`, WebkitBackdropFilter: `blur(${b}px)` }}>
          <AbsoluteFill style={{ background: color, opacity: o }} />
        </AbsoluteFill>
      );
    }
    case 'stripes': {
      const n = 6;
      return (
        <AbsoluteFill>
          {Array.from({ length: n }).map((_, i) => {
            const delay = (i * d) / (n * 4);
            const inP = prog(f, delay, half - delay, EASE);
            const outP = prog(f, half + delay, half - delay, EASE);
            const x = f < half ? lerp(-101, 0, inP) : lerp(0, 101, outP);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: `${(i * 100) / n}%`,
                  width: '100%',
                  height: `${100 / n + 0.2}%`,
                  background: color,
                  filter: i % 2 ? 'brightness(0.9)' : undefined,
                  transform: `translateX(${x}%)`,
                }}
              />
            );
          })}
        </AbsoluteFill>
      );
    }
    default: {
      // wipe
      const inP = prog(f, 0, half, EASE);
      const outP = prog(f, half, half, EASE);
      const x = f < half ? lerp(-100, 0, inP) : lerp(0, 100, outP);
      return <AbsoluteFill style={{ background: color, transform: `translateX(${x}%)` }} />;
    }
  }
};

export const LowerThird: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const { enter, exit } = enterExit(f, item.duration, fps, 0.5, 0.35);
  const amt = Math.min(enter, exit);
  const pos = p.position ?? 'bl';
  const right = pos.includes('r');
  const top = pos.includes('t');
  const k = (p.scale ?? 1) * (Math.min(width, height) / 1080);
  const barIn = prog(f, 0, Math.round(0.35 * fps));
  const textIn = prog(f, Math.round(0.15 * fps), Math.round(0.4 * fps));
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div
        style={{
          position: 'absolute',
          [right ? 'right' : 'left']: 70 * k,
          [top ? 'top' : 'bottom']: 110 * k,
          display: 'flex',
          alignItems: 'stretch',
          flexDirection: right ? 'row-reverse' : 'row',
          opacity: exit,
          transform: `translateX(${(1 - amt) * (right ? 60 : -60)}px)`,
        }}
      >
        <div style={{ width: 14 * k, background: p.color, borderRadius: 4 * k, transform: `scaleY(${barIn})` }} />
        <div
          style={{
            background: 'rgba(255,255,255,0.96)',
            padding: `${18 * k}px ${30 * k}px`,
            marginLeft: right ? 0 : 10 * k,
            marginRight: right ? 10 * k : 0,
            borderRadius: 10 * k,
            boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
            clipPath: `inset(0 ${right ? 0 : (1 - barIn) * 100}% 0 ${right ? (1 - barIn) * 100 : 0}%)`,
            textAlign: right ? 'right' : 'left',
          }}
        >
          <div style={{ fontSize: 46 * k, fontWeight: 800, color: '#1b1b1b', opacity: textIn, letterSpacing: 1 }}>{p.title}</div>
          {p.subtitle ? (
            <div style={{ fontSize: 28 * k, color: p.color, fontWeight: 600, marginTop: 4 * k, opacity: textIn }}>{p.subtitle}</div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** hand-drawn looking paths, drawn on with stroke-dashoffset */
const sketchPath = (shape: string, w: number, h: number, seed: string): string[] => {
  const j = (n: number, amt: number) => (rand(seed, n) - 0.5) * amt;
  switch (shape) {
    case 'underline': {
      const pts: string[] = [];
      for (let i = 0; i <= 8; i++) {
        const x = (i / 8) * w;
        const y = h / 2 + Math.sin(i * 0.9) * h * 0.18 + j(i, h * 0.2) + (i / 8) * h * 0.15;
        pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return [pts.join(' ')];
    }
    case 'arrow': {
      const y = h / 2;
      const len = w;
      const bend = h * 0.35;
      const shaft = `M0,${y} Q${len * 0.5},${y - bend} ${len},${y}`;
      const head = Math.min(len * 0.22, 80);
      const tip = `M${len - head},${y - head * 0.75} L${len},${y} L${len - head * 1.05},${y + head * 0.55}`;
      return [shaft, tip];
    }
    case 'box': {
      const p = (x: number, y: number, n: number) => `${(x + j(n, 10)).toFixed(1)},${(y + j(n + 50, 10)).toFixed(1)}`;
      return [`M${p(0, 0, 1)} L${p(w, 0, 2)} L${p(w, h, 3)} L${p(0, h, 4)} L${p(0, 0, 5)} L${p(w * 0.12, 0, 6)}`];
    }
    case 'check':
      return [`M0,${h * 0.55} L${w * 0.38},${h} L${w},0`];
    case 'cross':
      return [`M0,0 L${w},${h}`, `M${w},0 L0,${h}`];
    default: {
      // circle: slightly more than one loop, with wobble
      const cx = w / 2;
      const cy = h / 2;
      const pts: string[] = [];
      const steps = 48;
      const total = Math.PI * 2 * 1.12;
      const start = -Math.PI * 0.7;
      for (let i = 0; i <= steps; i++) {
        const a = start + (i / steps) * total;
        const wob = 1 + Math.sin(i * 0.5 + rand(seed, 1) * 6) * 0.035 + (i / steps) * 0.06;
        const x = cx + Math.cos(a) * (w / 2) * wob;
        const y = cy + Math.sin(a) * (h / 2) * wob;
        pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return [pts.join(' ')];
    }
  }
};

export const Annotate: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const w = ((p.w ?? 20) / 100) * width;
  const h = ((p.h ?? 15) / 100) * height;
  const cx = ((p.x ?? 50) / 100) * width;
  const cy = ((p.y ?? 50) / 100) * height;
  const paths = sketchPath(p.shape ?? 'circle', w, h, item.id);
  const drawLen = Math.max(1, Math.round((p.drawSec ?? 0.5) * fps));
  const { exit } = enterExit(f, item.duration, fps, 0.1, 0.3);
  const sw = p.stroke ?? 9;
  const pad = sw * 2;
  return (
    <AbsoluteFill style={{ opacity: exit }}>
      <svg
        width={w + pad * 2}
        height={h + pad * 2}
        viewBox={`${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}`}
        style={{
          position: 'absolute',
          left: cx - w / 2 - pad,
          top: cy - h / 2 - pad,
          overflow: 'visible',
          transform: `rotate(${p.rotate ?? 0}deg)`,
        }}
      >
        {paths.map((d, i) => {
          const seg = drawLen / paths.length;
          const t = prog(f, i * seg * 0.9, seg, EASE);
          return (
            <path
              key={i}
              d={d}
              pathLength={1}
              fill="none"
              stroke={p.color ?? '#e8382f'}
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1 1"
              strokeDashoffset={1 - t}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Backdrop: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const p = item.props;
  const { enter, exit } = enterExit(f, item.duration, fps, 0.35, 0.35);
  const line = 'rgba(80,110,160,0.16)';
  const cell = width / 32;
  const pattern: React.CSSProperties =
    p.pattern === 'grid'
      ? {
          backgroundImage: `linear-gradient(${line} 2px, transparent 2px), linear-gradient(90deg, ${line} 2px, transparent 2px)`,
          backgroundSize: `${cell}px ${cell}px`,
        }
      : p.pattern === 'dots'
        ? { backgroundImage: `radial-gradient(${line} 3px, transparent 3px)`, backgroundSize: `${cell}px ${cell}px` }
        : p.pattern === 'lines'
          ? { backgroundImage: `linear-gradient(${line} 2px, transparent 2px)`, backgroundSize: `100% ${cell * 1.4}px` }
          : {};
  return <AbsoluteFill style={{ background: p.color, ...pattern, opacity: Math.min(enter, exit) * (p.opacity ?? 1) }} />;
};
