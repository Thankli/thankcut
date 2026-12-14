import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TimelineItem } from '../types';
import { EASE, EASE_OUT, FONT, clamp01, enterExit, fmt, lerp, parseRows, pop, prog } from './anim';

type P = { item: TimelineItem };
const VW = 1000;
const VH = 620;

const useChart = (item: TimelineItem) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const len = Math.max(1, Math.round((item.props.animSec ?? 1.2) * fps));
  return { f, fps, len };
};

/** positions the chart on screen, draws the card + title, handles enter / exit */
const Frame: React.FC<P & { aspect?: number; children: React.ReactNode }> = ({ item, aspect = VH / VW, children }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const { exit } = enterExit(f, item.duration, fps, 0.4, 0.3);
  const s = lerp(0.85, 1, pop(f, fps));
  const o = clamp01(prog(f, 0, Math.round(0.25 * fps)));
  const w = ((p.w ?? 60) / 100) * width;
  const h = w * aspect;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: ((p.x ?? 50) / 100) * width - w / 2,
          top: ((p.y ?? 50) / 100) * height - h / 2,
          width: w,
          height: h,
          opacity: o * exit,
          transform: `scale(${s * lerp(0.92, 1, exit)})`,
          background: p.card ? '#ffffff' : 'transparent',
          borderRadius: w * 0.025,
          boxShadow: p.card ? '0 20px 60px rgba(0,0,0,0.22)' : undefined,
          fontFamily: FONT,
        }}
      >
        <svg viewBox={`0 0 ${VW} ${VW * aspect}`} width={w} height={h} style={{ display: 'block', overflow: 'visible' }}>
          {p.title ? (
            <text x={44} y={70} fontSize={40} fontWeight={800} fill={p.card ? '#1b1b1b' : '#ffffff'} style={{ fontFamily: FONT }}>
              {p.title}
            </text>
          ) : null}
          {children}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const ink = (item: TimelineItem) => (item.props.card ? '#333' : '#fff');
const faint = (item: TimelineItem) => (item.props.card ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.18)');

export const BarChart: React.FC<P> = ({ item }) => {
  const { f, len } = useChart(item);
  const p = item.props;
  const rows = parseRows(p.data).map(([l, v]) => ({ label: l, value: Number(v) || 0 }));
  const max = Math.max(1e-9, ...rows.map((r) => r.value));
  const n = Math.max(1, rows.length);
  const stagger = len / (n * 2.2);
  const color = p.color ?? '#ff7a45';
  const mute = p.card ? '#c9ced6' : 'rgba(255,255,255,0.45)';
  const top = p.title ? 120 : 50;

  if (p.horizontal) {
    const left = 170;
    const right = VW - 130;
    const rowH = (VH - top - 30) / n;
    return (
      <Frame item={item}>
        {rows.map((r, i) => {
          const t = prog(f, i * stagger, len - i * stagger, EASE_OUT);
          const bw = ((right - left) * r.value * t) / max;
          const y = top + i * rowH;
          const c = p.highlightLast ? (i === 0 ? color : mute) : color;
          return (
            <g key={i}>
              <text x={left - 20} y={y + rowH * 0.62} fontSize={30} textAnchor="end" fill={ink(item)} fontWeight={600}>
                {r.label}
              </text>
              <rect x={left} y={y + rowH * 0.18} width={Math.max(0, bw)} height={rowH * 0.64} rx={8} fill={c} />
              <text x={left + bw + 14} y={y + rowH * 0.62} fontSize={30} fill={ink(item)} fontWeight={800} opacity={t}>
                {fmt(r.value * t, String(r.value).split('.')[1]?.length ?? 0)}
                {p.unit}
              </text>
            </g>
          );
        })}
      </Frame>
    );
  }

  const base = VH - 70;
  const chartH = base - top - 50;
  const slot = (VW - 100) / n;
  return (
    <Frame item={item}>
      <line x1={50} x2={VW - 50} y1={base} y2={base} stroke={faint(item)} strokeWidth={3} />
      {rows.map((r, i) => {
        const t = prog(f, i * stagger, len - i * stagger, EASE_OUT);
        const bh = (chartH * r.value * t) / max;
        const x = 50 + i * slot + slot * 0.18;
        const bw = slot * 0.64;
        const c = p.highlightLast ? (i === n - 1 ? color : mute) : color;
        return (
          <g key={i}>
            <rect x={x} y={base - bh} width={bw} height={Math.max(0, bh)} rx={8} fill={c} />
            <text x={x + bw / 2} y={base - bh - 14} fontSize={30} textAnchor="middle" fontWeight={800} fill={ink(item)} opacity={t}>
              {fmt(r.value * t, String(r.value).split('.')[1]?.length ?? 0)}
              {p.unit}
            </text>
            <text x={x + bw / 2} y={base + 42} fontSize={28} textAnchor="middle" fill={ink(item)}>
              {r.label}
            </text>
          </g>
        );
      })}
    </Frame>
  );
};

export const LineChart: React.FC<P> = ({ item }) => {
  const { f, fps, len } = useChart(item);
  const p = item.props;
  const rows = parseRows(p.data).map(([l, v]) => ({ label: l, value: Number(v) || 0 }));
  const vals = rows.map((r) => r.value);
  const max = Math.max(...vals, 0);
  const min = Math.min(...vals, 0);
  const top = p.title ? 140 : 60;
  const base = VH - 70;
  const left = 70;
  const right = VW - 90;
  const n = Math.max(2, rows.length);
  const X = (i: number) => left + ((right - left) * i) / (n - 1);
  const Y = (v: number) => base - ((base - top) * (v - min)) / Math.max(1e-9, max - min);
  const pts = rows.map((r, i) => [X(i), Y(r.value)] as const);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const t = prog(f, 0, len, EASE);
  const color = p.color ?? '#ff7a45';
  const areaD = pts.length ? `${d} L${X(rows.length - 1)},${base} L${X(0)},${base} Z` : '';
  const last = pts[pts.length - 1];
  const endIn = prog(f, len - 2, Math.round(0.3 * fps));
  return (
    <Frame item={item}>
      <defs>
        <linearGradient id={`g-${item.id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.35} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <clipPath id={`c-${item.id}`}>
          <rect x={0} y={0} width={left + (right - left) * t + 4} height={VH} />
        </clipPath>
      </defs>
      <line x1={left} x2={right} y1={base} y2={base} stroke={faint(item)} strokeWidth={3} />
      {p.area ? <path d={areaD} fill={`url(#g-${item.id})`} clipPath={`url(#c-${item.id})`} /> : null}
      <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
      {pts.map(([x, y], i) => {
        const shown = clamp01((t * (n - 1) - i + 0.5) * 2);
        return <circle key={i} cx={x} cy={y} r={9 * shown} fill="#fff" stroke={color} strokeWidth={5} />;
      })}
      {rows.map((r, i) => (
        <text key={i} x={X(i)} y={base + 42} fontSize={26} textAnchor="middle" fill={ink(item)}>
          {r.label}
        </text>
      ))}
      {last ? (
        <g opacity={endIn} transform={`translate(${last[0]},${last[1] - 30})`}>
          <rect x={-70} y={-52} width={140} height={52} rx={12} fill={color} />
          <text y={-14} fontSize={30} fontWeight={800} textAnchor="middle" fill="#fff">
            {fmt(rows[rows.length - 1].value, String(rows[rows.length - 1].value).split('.')[1]?.length ?? 0)}
            {p.unit}
          </text>
        </g>
      ) : null}
    </Frame>
  );
};

const PALETTE = ['#ff7a45', '#3b82f6', '#2fa84f', '#e0a526', '#9b59b6', '#e05d5d', '#1f9bb5'];

export const PieChart: React.FC<P> = ({ item }) => {
  const { f, len } = useChart(item);
  const p = item.props;
  const rows = parseRows(p.data).map(([l, v, c], i) => ({ label: l, value: Math.max(0, Number(v) || 0), color: c || (i === 0 ? p.color : PALETTE[i % PALETTE.length]) }));
  const total = rows.reduce((s, r) => s + r.value, 0) || 1;
  const t = prog(f, 0, len, EASE);
  const cx = 300;
  const cy = p.title ? 360 : 320;
  const R = 220;
  const r0 = p.donut ? 120 : 0;
  let acc = 0;
  const arc = (a0: number, a1: number) => {
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const p0 = [cx + R * Math.cos(a0), cy + R * Math.sin(a0)];
    const p1 = [cx + R * Math.cos(a1), cy + R * Math.sin(a1)];
    if (!r0) return `M${cx},${cy} L${p0} A${R},${R} 0 ${large} 1 ${p1} Z`;
    const q0 = [cx + r0 * Math.cos(a1), cy + r0 * Math.sin(a1)];
    const q1 = [cx + r0 * Math.cos(a0), cy + r0 * Math.sin(a0)];
    return `M${p0} A${R},${R} 0 ${large} 1 ${p1} L${q0} A${r0},${r0} 0 ${large} 0 ${q1} Z`;
  };
  const sweepEnd = t * Math.PI * 2;
  return (
    <Frame item={item}>
      {rows.map((r, i) => {
        const a0 = acc;
        const a1 = acc + (r.value / total) * Math.PI * 2;
        acc = a1;
        if (a0 >= sweepEnd) return null;
        const e = Math.min(a1, sweepEnd);
        if (e - a0 < 0.001) return null;
        const off = -Math.PI / 2;
        return <path key={i} d={arc(a0 + off, e + off - (e - a0 >= Math.PI * 2 - 0.001 ? 0.0001 : 0))} fill={r.color} stroke={p.card ? '#fff' : 'transparent'} strokeWidth={4} />;
      })}
      {p.donut && p.centerText ? (
        <text x={cx} y={cy + 18} fontSize={52} fontWeight={800} textAnchor="middle" fill={ink(item)} opacity={t}>
          {p.centerText}
        </text>
      ) : null}
      {rows.map((r, i) => {
        const o = prog(f, (i * len) / rows.length, len / rows.length);
        const y = cy - (rows.length - 1) * 38 + i * 76;
        return (
          <g key={i} opacity={o} transform={`translate(${600 + (1 - o) * 30},${y})`}>
            <rect x={0} y={-24} width={30} height={30} rx={6} fill={r.color} />
            <text x={46} y={2} fontSize={32} fill={ink(item)} fontWeight={600}>
              {r.label}
            </text>
            <text x={330} y={2} fontSize={32} fill={ink(item)} fontWeight={800} textAnchor="end">
              {Math.round((r.value / total) * 100)}%
            </text>
          </g>
        );
      })}
    </Frame>
  );
};

export const CompareBars: React.FC<P> = ({ item }) => {
  const { f, len } = useChart(item);
  const p = item.props;
  const L = Number(p.leftValue) || 0;
  const R = Number(p.rightValue) || 0;
  const max = Math.max(L, R, 1e-9);
  const top = p.title ? 170 : 90;
  const base = VH - 80;
  const h = base - top;
  const t1 = prog(f, 0, len, EASE_OUT);
  const t2 = prog(f, len * 0.25, len, EASE_OUT);
  const bar = (x: number, v: number, t: number, c: string, label: string) => (
    <g>
      <rect x={x} y={base - (h * v * t) / max} width={240} height={(h * v * t) / max} rx={14} fill={c} />
      <text x={x + 120} y={base - (h * v * t) / max - 20} fontSize={54} fontWeight={900} textAnchor="middle" fill={c}>
        {fmt(v * t, p.decimals ?? 0)}
        <tspan fontSize={30}>{p.unit}</tspan>
      </text>
      <text x={x + 120} y={base + 50} fontSize={34} fontWeight={700} textAnchor="middle" fill={ink(item)}>
        {label}
      </text>
    </g>
  );
  return (
    <Frame item={item} aspect={0.68}>
      <line x1={120} x2={880} y1={base} y2={base} stroke={faint(item)} strokeWidth={3} />
      {bar(190, L, t1, p.leftColor ?? '#e8382f', p.leftLabel)}
      {bar(570, R, t2, p.rightColor ?? '#3b82f6', p.rightLabel)}
      <text x={500} y={base - 30} fontSize={44} fontWeight={900} textAnchor="middle" fill={ink(item)} opacity={t2 * 0.5}>
        VS
      </text>
    </Frame>
  );
};

export const Candles: React.FC<P> = ({ item }) => {
  const { f, len } = useChart(item);
  const p = item.props;
  const rows = parseRows(p.data)
    .map((r) => r.map(Number))
    .filter((r) => r.length >= 4 && r.every((v) => Number.isFinite(v)))
    .map(([o, h, l, c]) => ({ o, h, l, c }));
  const hi0 = rows.length ? Math.max(...rows.map((r) => r.h)) : 1;
  const lo0 = rows.length ? Math.min(...rows.map((r) => r.l)) : 0;
  const padV = (hi0 - lo0 || 1) * 0.08;
  const hi = hi0 + padV;
  const lo = lo0 - padV;
  const top = p.title ? 130 : 50;
  const base = VH - 50;
  const Y = (v: number) => base - ((base - top) * (v - lo)) / Math.max(1e-9, hi - lo);
  const n = Math.max(1, rows.length);
  const slot = (VW - 100) / n;
  return (
    <Frame item={item}>
      {[0, 0.25, 0.5, 0.75, 1].map((k) => (
        <line key={k} x1={50} x2={VW - 50} y1={top + (base - top) * k} y2={top + (base - top) * k} stroke={faint(item)} strokeWidth={2} />
      ))}
      {rows.map((r, i) => {
        const t = prog(f, (i * len) / n, Math.max(2, len / n), EASE_OUT);
        const up = r.c >= r.o;
        const c = up ? p.upColor ?? '#e8382f' : p.downColor ?? '#2fa84f';
        const x = 50 + i * slot + slot / 2;
        const bodyTop = Y(Math.max(r.o, r.c));
        const bodyBot = Y(Math.min(r.o, r.c));
        const mid = (bodyTop + bodyBot) / 2;
        return (
          <g key={i} opacity={t} transform={`translate(0,${(1 - t) * 20}) translate(${x},${mid}) scale(1,${t}) translate(${-x},${-mid})`}>
            <line x1={x} x2={x} y1={Y(r.h)} y2={Y(r.l)} stroke={c} strokeWidth={5} />
            <rect x={x - slot * 0.3} y={bodyTop} width={slot * 0.6} height={Math.max(4, bodyBot - bodyTop)} fill={c} rx={3} />
          </g>
        );
      })}
    </Frame>
  );
};

export const Counter: React.FC<P> = ({ item }) => {
  const { f, len } = useChart(item);
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const { exit } = enterExit(f, item.duration, fps, 0.3, 0.3);
  const t = prog(f, 0, len, EASE);
  const v = lerp(Number(p.from) || 0, Number(p.to) || 0, t);
  const k = Math.min(width, height) / 1080;
  const s = lerp(0.7, 1, pop(f, fps));
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: ((p.x ?? 50) / 100) * width,
          top: ((p.y ?? 50) / 100) * height,
          transform: `translate(-50%,-50%) scale(${s})`,
          opacity: exit * clamp01(f / 4),
          textAlign: 'center',
          fontFamily: FONT,
          background: p.card ? '#fff' : undefined,
          padding: p.card ? `${30 * k}px ${60 * k}px` : 0,
          borderRadius: 24 * k,
          boxShadow: p.card ? '0 20px 60px rgba(0,0,0,0.22)' : undefined,
          whiteSpace: 'nowrap',
        }}
      >
        <div style={{ fontSize: (p.size ?? 180) * k, fontWeight: 900, color: p.color, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums', textShadow: p.card ? undefined : '0 6px 24px rgba(0,0,0,0.35)' }}>
          {p.prefix}
          {fmt(v, p.decimals ?? 0)}
          <span style={{ fontSize: (p.size ?? 180) * k * 0.4 }}>{p.suffix}</span>
        </div>
        {p.label ? (
          <div style={{ fontSize: (p.size ?? 180) * k * 0.22, fontWeight: 700, color: p.card ? '#333' : '#fff', marginTop: 10 * k, textShadow: p.card ? undefined : '0 2px 12px rgba(0,0,0,0.5)' }}>
            {p.label}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
