// Data effects adapted from video-shotcraft (Apache-2.0) data recipe cards.
import React from 'react';
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TimelineItem } from '../types';
import { EASE, EASE_OUT, FONT, clamp01, enterExit, fmt, lerp, parseRows, pop, prog, rand } from './anim';

type P = { item: TimelineItem };
type PI = { item: TimelineItem; url: (id: string) => string | null };

const useBox = (item: TimelineItem, aspect: number) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const w = ((p.w ?? 50) / 100) * width;
  const h = w * aspect;
  const { exit } = enterExit(f, item.duration, fps, 0.4, 0.3);
  const s = lerp(0.88, 1, pop(f, fps));
  const o = prog(f, 0, Math.round(0.25 * fps));
  return {
    f,
    fps,
    width,
    height,
    style: {
      position: 'absolute',
      left: ((p.x ?? 50) / 100) * width - w / 2,
      top: ((p.y ?? 50) / 100) * height - h / 2,
      width: w,
      height: h,
      opacity: o * exit,
      transform: `scale(${s})`,
      fontFamily: FONT,
      background: p.card ? '#fff' : undefined,
      borderRadius: w * 0.03,
      boxShadow: p.card ? '0 20px 60px rgba(0,0,0,0.22)' : undefined,
      overflow: 'hidden',
    } as React.CSSProperties,
  };
};

export const Gauge: React.FC<P> = ({ item }) => {
  const p = item.props;
  const { f, fps, style } = useBox(item, 0.72);
  const min = Number(p.min ?? 0);
  const max = Number(p.max ?? 100);
  const val = Number(p.value ?? 70);
  // self-test sweep to max, then settle on value
  const a = prog(f, Math.round(0.15 * fps), Math.round(0.7 * fps), EASE);
  const b = prog(f, Math.round(0.9 * fps), Math.round((p.animSec ?? 1) * fps), EASE_OUT);
  const frac = p.selftest !== false ? lerp(a, (val - min) / (max - min || 1), b) : lerp(0, (val - min) / (max - min || 1), b);
  const A0 = -210;
  const A1 = 30;
  const ang = lerp(A0, A1, clamp01(frac));
  const R = 300;
  const cx = 500;
  const cy = 400;
  const polar = (deg: number, r: number) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  const arc = (d0: number, d1: number, r: number) => {
    const [x0, y0] = polar(d0, r);
    const [x1, y1] = polar(d1, r);
    return `M${x0},${y0} A${r},${r} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${x1},${y1}`;
  };
  const ink = p.card ? '#222' : '#fff';
  const col = p.color ?? '#ff7a45';
  const shown = lerp(min, max, clamp01(frac));
  const [nx, ny] = polar(ang, R - 40);
  return (
    <AbsoluteFill>
      <div style={style}>
        <svg viewBox="0 0 1000 720" width="100%" height="100%">
          {p.title ? (
            <text x={44} y={70} fontSize={40} fontWeight={800} fill={ink}>
              {p.title}
            </text>
          ) : null}
          <path d={arc(A0, A1, R)} stroke={p.card ? '#e6e8ec' : 'rgba(255,255,255,.18)'} strokeWidth={34} fill="none" strokeLinecap="round" />
          <path d={arc(A0, Math.max(A0 + 0.1, ang), R)} stroke={col} strokeWidth={34} fill="none" strokeLinecap="round" />
          {Array.from({ length: 11 }).map((_, i) => {
            const d = lerp(A0, A1, i / 10);
            const [x0, y0] = polar(d, R - 40);
            const [x1, y1] = polar(d, R - (i % 5 === 0 ? 75 : 58));
            return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={ink} strokeOpacity={0.5} strokeWidth={i % 5 === 0 ? 5 : 3} />;
          })}
          <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={ink} strokeWidth={10} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={22} fill={col} />
          <text x={cx} y={cy + 150} fontSize={110} fontWeight={900} textAnchor="middle" fill={col} style={{ fontVariantNumeric: 'tabular-nums' }}>
            {fmt(shown, p.decimals ?? 0)}
            <tspan fontSize={50}>{p.unit}</tspan>
          </text>
          {p.label ? (
            <text x={cx} y={cy + 215} fontSize={36} fontWeight={600} textAnchor="middle" fill={ink} opacity={0.75}>
              {p.label}
            </text>
          ) : null}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const BeforeAfter: React.FC<PI> = ({ item, url }) => {
  const p = item.props;
  const { f, fps, style } = useBox(item, (p.aspect ?? 56.25) / 100);
  // slider: slams to one side, scrubs across, settles on final position
  const s1 = prog(f, Math.round(0.3 * fps), Math.round(0.35 * fps), EASE);
  const s2 = prog(f, Math.round(0.8 * fps), Math.round(1.1 * fps), EASE);
  const s3 = prog(f, Math.round(2.0 * fps), Math.round(0.6 * fps), EASE_OUT);
  let x = lerp(50, 92, s1);
  x = lerp(x, 8, s2);
  x = lerp(x, p.final ?? 50, s3);
  const a = url(p.before ?? '');
  const b = url(p.after ?? '');
  const lab = (t: string, side: 'l' | 'r'): React.CSSProperties => ({
    position: 'absolute',
    top: '4%',
    [side === 'l' ? 'left' : 'right']: '3%',
    background: 'rgba(0,0,0,.6)',
    color: '#fff',
    padding: '0.2em 0.6em',
    borderRadius: '0.4em',
    fontSize: (style.width as number) / 26,
    fontWeight: 700,
  });
  const ph = (t: string, c: string) => <div style={{ width: '100%', height: '100%', background: c, display: 'grid', placeItems: 'center', color: '#fff', fontSize: (style.width as number) / 18, fontWeight: 800 }}>{t}</div>;
  return (
    <AbsoluteFill>
      <div style={{ ...style, background: '#000' }}>
        <AbsoluteFill>{b ? <Img src={b} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : ph(p.afterLabel ?? '之后', '#3b82f6')}</AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>{a ? <Img src={a} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : ph(p.beforeLabel ?? '之前', '#6b7280')}</AbsoluteFill>
        <div style={lab(p.beforeLabel, 'l')}>{p.beforeLabel ?? '之前'}</div>
        <div style={lab(p.afterLabel, 'r')}>{p.afterLabel ?? '之后'}</div>
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${x}%`, width: 4, marginLeft: -2, background: '#fff', boxShadow: '0 0 12px rgba(0,0,0,.5)' }}>
          <div style={{ position: 'absolute', top: '50%', left: '50%', width: 44, height: 44, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: '#fff', boxShadow: '0 4px 14px rgba(0,0,0,.35)', display: 'grid', placeItems: 'center', fontSize: 20, color: '#333' }}>⇆</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const TimelineTravel: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const rows = parseRows(p.data).map(([date, ...rest]) => ({ date, text: rest.join(' ') }));
  const n = Math.max(1, rows.length);
  const { enter, exit } = enterExit(f, item.duration, fps, 0.4, 0.35);
  const spacing = width * 0.32;
  const lead = Math.round(0.4 * fps);
  const per = Math.max(1, (item.duration - lead - 0.4 * fps) / n);
  // hold on each stop for 60% of its slot, then glide to the next
  const raw = Math.max(0, (f - lead) / per);
  const i0 = Math.min(n - 1, Math.floor(raw));
  const focus = i0 + (i0 < n - 1 ? prog(raw - i0, 0.6, 0.4, EASE) : 0);
  const camX = width / 2 - focus * spacing;
  const y = ((p.y ?? 55) / 100) * height;
  const col = p.color ?? '#ff7a45';
  const ink = p.ink ?? '#ffffff';
  const fs = Math.min(width, height) / 22;
  return (
    <AbsoluteFill style={{ opacity: Math.min(enter, exit), fontFamily: FONT }}>
      {p.bg ? <AbsoluteFill style={{ background: p.bg }} /> : null}
      <div style={{ position: 'absolute', left: 0, top: y, width: '100%', height: 0 }}>
        <div style={{ position: 'absolute', left: camX - spacing, width: spacing * (n + 1), top: -2, height: 4, background: ink, opacity: 0.35 }} />
        {rows.map((r, i) => {
          const x = camX + i * spacing;
          const near = clamp01(1 - Math.abs(focus - i));
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: 0, transform: 'translateX(-50%)', textAlign: 'center', width: spacing * 0.9 }}>
              <div style={{ width: fs * (0.5 + near * 0.4), height: fs * (0.5 + near * 0.4), borderRadius: '50%', background: near > 0.5 ? col : ink, margin: '0 auto', transform: 'translateY(-50%)', boxShadow: near > 0.5 ? `0 0 0 ${fs * 0.25}px ${col}44` : undefined }} />
              <div style={{ position: 'absolute', bottom: fs * 0.9, left: 0, right: 0, fontSize: fs * (1 + near * 0.6), fontWeight: 900, color: near > 0.5 ? col : ink, opacity: 0.45 + near * 0.55 }}>{r.date}</div>
              <div style={{ marginTop: fs * 0.4, fontSize: fs * 0.8, fontWeight: 600, color: ink, opacity: 0.3 + near * 0.7, transform: `translateY(${(1 - near) * 10}px)` }}>{r.text}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const LiveLine: React.FC<P> = ({ item }) => {
  const p = item.props;
  const { f, fps, style } = useBox(item, 0.5);
  const col = p.color ?? '#22d3ee';
  const v0 = Number(p.from ?? 100);
  const v1 = Number(p.to ?? 140);
  const vol = (p.volatility ?? 0.5) * Math.abs(v1 - v0 || 10) * 0.25;
  const N = 120;
  const t = clamp01(f / Math.max(1, item.duration * 0.9));
  const head = Math.floor(t * N);
  const noise = (i: number) => (rand(item.id, i) - 0.5) * 2 * vol + Math.sin(i * 0.37) * vol * 0.6;
  const vals = Array.from({ length: N + 1 }, (_, i) => lerp(v0, v1, EASE(i / N)) + (i === 0 || i === N ? 0 : noise(i)));
  const lo = Math.min(...vals) - vol;
  const hi = Math.max(...vals) + vol;
  const X = (i: number) => 40 + (920 * i) / N;
  const Y = (v: number) => 460 - (360 * (v - lo)) / (hi - lo || 1);
  const pts = vals.slice(0, head + 1).map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const cur = vals[Math.min(head, N)];
  const ink = p.card ? '#222' : '#fff';
  return (
    <AbsoluteFill>
      <div style={{ ...style, background: p.card ? '#fff' : 'rgba(5,8,14,0.82)' }}>
        <svg viewBox="0 0 1000 500" width="100%" height="100%">
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={i} x1={40} x2={960} y1={100 + i * 72} y2={100 + i * 72} stroke={ink} strokeOpacity={0.08} />
          ))}
          <path d={pts} fill="none" stroke={col} strokeWidth={5} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${col})` }} />
          <circle cx={X(head)} cy={Y(cur)} r={10 + Math.sin(f / 3) * 2} fill={col} />
          <text x={40} y={66} fontSize={36} fontWeight={800} fill={ink}>
            {p.label}
          </text>
          <text x={960} y={70} fontSize={56} fontWeight={900} fill={col} textAnchor="end" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {fmt(cur, p.decimals ?? 1)}
            <tspan fontSize={30}>{p.unit}</tspan>
          </text>
        </svg>
      </div>
    </AbsoluteFill>
  );
};
