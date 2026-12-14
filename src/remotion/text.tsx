// Text effects. Techniques adapted from video-shotcraft recipe cards (Apache-2.0,
// https://github.com/Vincentwei1021/video-shotcraft) and rewritten as editable effects.
//
// Text syntax: separate words with spaces; wrap key words in 【】 to give them the accent colour.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TimelineItem } from '../types';
import { EASE, EASE_OUT, FONT, bounce, clamp01, enterExit, lerp, pop, prog, rand } from './anim';

export const SERIF = '"Songti SC","STSong","SimSun","Noto Serif SC","Source Han Serif SC",serif';
const MONO = '"JetBrains Mono","Consolas","Menlo",monospace';

type Tok = { text: string; accent: boolean };

export const tokenize = (s: string): Tok[] => {
  const out: Tok[] = [];
  // 【】 marks accent words even without spaces around them ("存一次，【反复用】")
  const re = /【([^】]*)】|([^\s【]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(String(s ?? '')))) {
    if (m[1] != null) out.push({ text: m[1], accent: true });
    else out.push({ text: m[2], accent: false });
  }
  return out;
};

const chars = (s: string) => Array.from(s);

const SCRAMBLE = '0123456789#$%&@*+=?<>数据市场金融经济增长利率通胀资本风险收益周期'.split('');

type Ctx = {
  f: number;
  fps: number;
  d: number;
  k: number; // px scale (1 at 1080p short side)
  speed: number;
  toks: Tok[];
  p: Record<string, any>;
  color: string;
  accent: string;
  id: string;
};

const wordStyle = (c: Ctx, t: Tok): React.CSSProperties => ({
  display: 'inline-block',
  color: t.accent ? c.accent : c.color,
  fontStyle: t.accent && c.p.italicAccent ? 'italic' : undefined,
});

/** frames scaled by speed */
const F = (c: Ctx, frames: number) => frames / c.speed;

// ---------------- styles ----------------

const BlurSlide = (c: Ctx) =>
  c.toks.map((t, i) => {
    const q = prog(c.f, F(c, 4 + i * 4), F(c, 22), EASE_OUT);
    return (
      <span key={i} style={{ ...wordStyle(c, t), opacity: q, transform: `translateY(${(1 - q) * 0.38}em)`, filter: q > 0.999 ? undefined : `blur(${(1 - q) * 0.1}em)` }}>
        {t.text}
      </span>
    );
  });

const Marker = (c: Ctx) => {
  const anyAccent = c.toks.some((t) => t.accent);
  const landEnd = F(c, 4 + c.toks.length * 3 + 16);
  return c.toks.map((t, i) => {
    const q = prog(c.f, F(c, 2 + i * 3), F(c, 16), EASE_OUT);
    const mark = anyAccent ? t.accent : true;
    const order = anyAccent ? c.toks.slice(0, i).filter((x) => x.accent).length : i;
    const m = prog(c.f, landEnd + F(c, order * 5), F(c, 12), EASE);
    return (
      <span key={i} style={{ ...wordStyle(c, t), color: c.color, position: 'relative', opacity: q, transform: `translateY(${(1 - q) * 0.25}em)` }}>
        {mark ? (
          <span
            style={{
              position: 'absolute',
              left: '-0.08em',
              right: '-0.08em',
              bottom: '0.04em',
              height: '0.36em',
              background: c.accent,
              opacity: 0.85,
              borderRadius: '0.08em',
              transform: `scaleX(${m}) rotate(-1.2deg)`,
              transformOrigin: 'left center',
              zIndex: -1,
            }}
          />
        ) : null}
        {t.text}
      </span>
    );
  });
};

const Typewriter = (c: Ctx) => {
  const full = c.toks.map((t) => t.text).join(c.p.joinSpaces === false ? '' : ' ');
  const cps = 12 * c.speed;
  const shown = Math.floor(Math.max(0, c.f - F(c, 6)) * (cps / c.fps));
  const blink = Math.floor(c.f / (c.fps * 0.5)) % 2 === 0 || shown < chars(full).length;
  let idx = 0;
  const cursor = <span key="cur" style={{ display: 'inline-block', width: '0.08em', height: '1em', marginRight: '-0.08em', verticalAlign: '-0.12em', background: c.accent, opacity: blink ? 1 : 0 }} />;
  const nodes: React.ReactNode[] = [];
  let cursorPlaced = false;
  c.toks.forEach((t, wi) => {
    const parts = chars(t.text + (wi < c.toks.length - 1 && c.p.joinSpaces !== false ? ' ' : ''));
    parts.forEach((ch) => {
      const vis = idx < shown;
      if (!vis && !cursorPlaced) {
        nodes.push(cursor);
        cursorPlaced = true;
      }
      nodes.push(
        <span key={`${wi}-${idx}`} style={{ color: t.accent ? c.accent : c.color, visibility: vis ? 'visible' : 'hidden', whiteSpace: 'pre' }}>
          {ch}
        </span>,
      );
      idx++;
    });
  });
  if (!cursorPlaced) nodes.push(cursor);
  return [<span key="tw" style={{ fontFamily: c.p.font === 'mono' ? MONO : undefined }}>{nodes}</span>];
};

const SlotCycle = (c: Ctx) => {
  const words = String(c.p.words ?? '').split(/[|｜]/).map((w) => w.trim()).filter(Boolean);
  if (!words.length) words.push('…');
  const lead = F(c, 10);
  const span = Math.max(1, (c.d - lead) / words.length);
  const idx = Math.min(words.length - 1, Math.max(0, Math.floor((c.f - lead) / span)));
  const local = c.f - lead - idx * span;
  const tr = Math.min(F(c, 14), span / 2);
  const inQ = idx === 0 ? prog(c.f, F(c, 4), F(c, 14), EASE_OUT) : prog(local, 0, tr, EASE_OUT);
  const prevWord = idx > 0 ? words[idx - 1] : null;
  const intro = prog(c.f, 0, F(c, 14), EASE_OUT);
  const pill = c.p.pill !== false;
  const slotStyle: React.CSSProperties = {
    display: 'inline-grid',
    overflow: 'hidden',
    verticalAlign: 'bottom',
    padding: pill ? '0.02em 0.35em 0.08em' : 0,
    borderRadius: '0.6em',
    background: pill ? c.accent : 'transparent',
    color: pill ? '#fff' : c.accent,
    transform: `scale(${lerp(0.7, 1, pop(c.f, c.fps))})`,
  };
  const cell: React.CSSProperties = { gridArea: '1 / 1', textAlign: 'center', whiteSpace: 'nowrap' };
  return [
    ...c.toks.map((t, i) => (
      <span key={i} style={{ ...wordStyle(c, t), opacity: intro, transform: `translateY(${(1 - intro) * 0.2}em)` }}>
        {t.text}
      </span>
    )),
    <span key="slot" style={slotStyle}>
      {words.map((w, i) => (
        <span key={'s' + i} style={{ ...cell, visibility: 'hidden' }}>
          {w}
        </span>
      ))}
      {prevWord && inQ < 1 ? (
        <span style={{ ...cell, transform: `translateY(${-inQ * 110}%)`, filter: `blur(${inQ * 0.08}em)`, opacity: 1 - inQ }}>{prevWord}</span>
      ) : null}
      <span style={{ ...cell, transform: `translateY(${(1 - inQ) * 110}%)`, filter: inQ > 0.99 ? undefined : `blur(${(1 - inQ) * 0.08}em)` }}>{words[idx]}</span>
    </span>,
  ];
};

const OutlineFill = (c: Ctx) =>
  c.toks.map((t, i) => {
    const land = prog(c.f, F(c, i * 5), F(c, 18), EASE_OUT);
    const fill = prog(c.f, F(c, 20 + i * 5), F(c, 14), EASE);
    const col = t.accent ? c.accent : c.color;
    return (
      <span key={i} style={{ display: 'inline-block', position: 'relative', transform: `scale(${lerp(3.2, 1, land)})`, opacity: clamp01(land * 3) }}>
        <span style={{ color: 'transparent', WebkitTextStroke: `0.025em ${col}` }}>{t.text}</span>
        <span style={{ position: 'absolute', inset: 0, color: col, clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)` }}>{t.text}</span>
      </span>
    );
  });

const LeadZoom = (c: Ctx) => {
  const hold = F(c, 22);
  const q = prog(c.f, hold, F(c, 16), EASE);
  const [first, ...rest] = c.toks;
  if (!first) return [];
  const leadIn = prog(c.f, 0, F(c, 10), EASE_OUT);
  const push = 1 + 0.06 * clamp01(c.f / Math.max(1, hold));
  return [
    <span key="lead" style={{ ...wordStyle(c, first), transform: `scale(${lerp(2.3 * push, 1, q)})`, opacity: leadIn, transformOrigin: rest.length ? 'right center' : 'center' }}>
      {first.text}
    </span>,
    ...rest.map((t, i) => {
      const r = prog(c.f, hold + F(c, 4 + i * 3), F(c, 16), EASE_OUT);
      return (
        <span key={i} style={{ ...wordStyle(c, t), opacity: r, transform: `translateX(${(1 - r) * 0.8}em)`, filter: r > 0.99 ? undefined : `blur(${(1 - r) * 0.1}em)` }}>
          {t.text}
        </span>
      );
    }),
  ];
};

const FlyingWords = (c: Ctx) =>
  c.toks.map((t, i) => {
    const q = prog(c.f, F(c, i * 5), F(c, 26), EASE_OUT);
    const ang = i * 2.39996;
    const dist = 6 + rand(c.id, i) * 4;
    return (
      <span
        key={i}
        style={{
          ...wordStyle(c, t),
          opacity: clamp01(q * 1.6),
          transform: `translate(${Math.cos(ang) * dist * (1 - q)}em, ${Math.sin(ang) * dist * 0.5 * (1 - q)}em) scale(${lerp(0.15, 1, q)})`,
          filter: q > 0.99 ? undefined : `blur(${(1 - q) * 0.15}em)`,
        }}
      >
        {t.text}
      </span>
    );
  });

const Scramble = (c: Ctx) => {
  let n = 0;
  return c.toks.map((t, i) => (
    <span key={i} style={{ ...wordStyle(c, t), fontFamily: c.p.font === 'mono' ? MONO : undefined }}>
      {chars(t.text).map((ch, j) => {
        const lock = F(c, 6 + n * 2.2 + rand(c.id, n) * 6);
        const k = n++;
        if (c.f >= lock) return <span key={j}>{ch}</span>;
        if (c.f < F(c, 2 + k * 0.6)) return <span key={j} style={{ opacity: 0 }}>{ch}</span>;
        const g = SCRAMBLE[Math.floor(rand(c.id + c.f, k) * SCRAMBLE.length)];
        return (
          <span key={j} style={{ display: 'inline-block', width: ch.charCodeAt(0) > 0x2e80 ? '1em' : '0.6em', textAlign: 'center', opacity: 0.55, color: c.accent }}>
            {g}
          </span>
        );
      })}
    </span>
  ));
};

const GradientSweep = (c: Ctx) => {
  const anyAccent = c.toks.some((t) => t.accent);
  return c.toks.map((t, i) => {
    const q = prog(c.f, F(c, i * 3), F(c, 14), EASE_OUT);
    const lit = anyAccent ? t.accent : true;
    const s = prog(c.f, F(c, 16 + i * 2), F(c, 28), EASE);
    const g: React.CSSProperties = lit
      ? {
          backgroundImage: `linear-gradient(100deg, ${c.color} 0%, ${c.color} 35%, ${c.accent} 45%, #ffe27a 50%, ${c.p.accent2 ?? '#7c5cff'} 55%, ${c.accent} 65%, ${c.accent} 100%)`,
          backgroundSize: '300% 100%',
          backgroundPosition: `${lerp(0, 100, s)}% 0`,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        }
      : {};
    return (
      <span key={i} style={{ ...wordStyle(c, t), color: lit ? 'transparent' : c.color, ...g, opacity: q, transform: `translateY(${(1 - q) * 0.2}em)` }}>
        {t.text}
      </span>
    );
  });
};

const perChar = (c: Ctx, fn: (n: number, ch: string, t: Tok) => React.CSSProperties) => {
  let n = 0;
  return c.toks.map((t, i) => (
    <span key={i} style={{ ...wordStyle(c, t), whiteSpace: 'nowrap' }}>
      {chars(t.text).map((ch, j) => (
        <span key={j} style={{ display: 'inline-block', ...fn(n++, ch, t) }}>
          {ch}
        </span>
      ))}
    </span>
  ));
};

const SplitStagger = (c: Ctx) =>
  perChar(c, (n) => {
    const q = prog(c.f, F(c, n * 1.6), F(c, 16), EASE_OUT);
    return { opacity: q, transform: `translateY(${(1 - q) * 0.7}em) rotate(${(1 - q) * 10}deg)`, filter: q > 0.99 ? undefined : `blur(${(1 - q) * 0.06}em)` };
  });

const LetterDrop = (c: Ctx) =>
  perChar(c, (n) => {
    const b = bounce(c.f, c.fps, F(c, n * 2));
    return { opacity: clamp01(b * 4), transform: `translateY(${(1 - b) * -2.2}em) rotate(${(1 - b) * (n % 2 ? 14 : -14)}deg)` };
  });

const BeatPulse = (c: Ctx) => {
  const beat = Math.max(4, Math.round((c.p.beatSec ?? 0.5) * c.fps));
  const anyAccent = c.toks.some((t) => t.accent);
  return c.toks.map((t, i) => {
    const q = prog(c.f, F(c, i * 2), F(c, 10), EASE_OUT);
    const phase = (c.f % beat) / beat;
    const pulse = (anyAccent ? t.accent : true) && c.f > F(c, 12) ? Math.exp(-phase * 6) : 0;
    return (
      <span key={i} style={{ ...wordStyle(c, t), opacity: q, transform: `scale(${1 + pulse * 0.14})`, fontWeight: pulse > 0.5 ? 900 : undefined, textShadow: pulse > 0.2 ? `0 0 ${0.3 * pulse}em ${c.accent}` : undefined }}>
        {t.text}
      </span>
    );
  });
};

const Converge = (c: Ctx) => {
  const half = Math.max(1, Math.ceil(c.toks.length / 2));
  const q = prog(c.f, F(c, 4), F(c, 22), EASE);
  const hit = prog(c.f, F(c, 22), F(c, 10), EASE_OUT);
  const shake = c.f > F(c, 24) && c.f < F(c, 32) ? Math.sin(c.f * 3) * 0.02 * (1 - hit) : 0;
  return [
    <span key="l" style={{ display: 'inline-flex', gap: '0.25em', transform: `translateX(${-(1 - q) * 6 + shake}em)`, opacity: clamp01(q * 3) }}>
      {c.toks.slice(0, half).map((t, i) => <span key={i} style={wordStyle(c, t)}>{t.text}</span>)}
    </span>,
    <span key="bar" style={{ display: 'inline-block', width: '0.06em', height: '0.9em', background: c.accent, opacity: hit * (1 - prog(c.f, F(c, 34), F(c, 10))), transform: `scaleY(${hit})` }} />,
    <span key="r" style={{ display: 'inline-flex', gap: '0.25em', transform: `translateX(${(1 - q) * 6 - shake}em)`, opacity: clamp01(q * 3) }}>
      {c.toks.slice(half).map((t, i) => <span key={i} style={wordStyle(c, t)}>{t.text}</span>)}
    </span>,
  ];
};

const PaperCard = (c: Ctx) =>
  c.toks.map((t, i) => {
    const q = prog(c.f, F(c, 6 + i * 5), F(c, 8), EASE_OUT);
    return (
      <span key={i} style={{ ...wordStyle(c, t), fontStyle: t.accent ? 'italic' : undefined, opacity: clamp01(q * 2), transform: `scale(${lerp(1.35, 1, q)})` }}>
        {t.text}
      </span>
    );
  });

const Slam = (c: Ctx) => {
  const q = prog(c.f, 0, F(c, 6), (x) => x * x);
  const after = c.f - F(c, 6);
  const shake = after > 0 ? Math.exp(-after / 5) * Math.sin(after * 2.8) * 0.06 : 0;
  return [
    <span key="s" style={{ display: 'inline-flex', gap: '0.25em', transform: `scale(${lerp(3, 1, q)}) translate(${shake}em, ${shake * 0.6}em)`, opacity: clamp01(q * 2.5) }}>
      {c.toks.map((t, i) => <span key={i} style={wordStyle(c, t)}>{t.text}</span>)}
    </span>,
  ];
};

const Riso = (c: Ctx) => {
  const q = prog(c.f, 0, F(c, 8), EASE_OUT);
  const after = Math.max(0, c.f - F(c, 8));
  const jitter = Math.exp(-after / 8);
  const off = (n: number) => (1 - q) * 0.6 + jitter * 0.05 * Math.sin(c.f * 1.7 + n);
  const line = (dx: number, dy: number, col: string, blend: boolean) => (
    <span style={{ position: blend ? 'absolute' : 'relative', inset: blend ? 0 : undefined, display: 'inline-flex', gap: '0.25em', color: col, transform: `translate(${dx}em, ${dy}em)`, mixBlendMode: blend ? (c.p.bg === 'dark' ? 'screen' : 'multiply') : undefined }}>
      {c.toks.map((t, i) => <span key={i}>{t.text}</span>)}
    </span>
  );
  return [
    <span key="r" style={{ position: 'relative', display: 'inline-block', transform: `scale(${lerp(1.6, 1, q)})`, opacity: clamp01(q * 3) }}>
      {line(off(1), -off(2) * 0.4, '#00a6d6', false)}
      {line(-off(3), off(1) * 0.3, '#ff3d7f', true)}
      {line(off(2) * 0.4, off(3) * 0.5, '#ffd200', true)}
    </span>,
  ];
};

const Letterspace = (c: Ctx) => {
  const q = prog(c.f, 0, F(c, 34), EASE);
  return c.toks.map((t, i) => (
    <span key={i} style={{ ...wordStyle(c, t), letterSpacing: `${lerp(1.1, 0.04, q)}em`, opacity: clamp01(q * 1.8), filter: q > 0.99 ? undefined : `blur(${(1 - q) * 0.12}em)` }}>
      {t.text}
    </span>
  ));
};

const BraceExpand = (c: Ctx) => {
  const appear = prog(c.f, 0, F(c, 6), EASE_OUT);
  const t = clamp01(lerp(0, 1, pop(c.f, c.fps, F(c, 8)) ));
  const brace = (side: 'l' | 'r'): React.CSSProperties => ({
    position: 'absolute',
    top: 0,
    [side === 'l' ? 'left' : 'right']: `${(1 - Math.min(1.04, t)) * 50}%`,
    transform: `translateX(${side === 'l' ? '-110%' : '110%'})`,
    color: c.accent,
    fontWeight: 300,
    opacity: appear,
  });
  return [
    <span key="b" style={{ position: 'relative', display: 'inline-flex', gap: '0.25em', padding: '0 0.15em' }}>
      <span style={brace('l')}>{'{'}</span>
      <span style={{ display: 'inline-flex', gap: '0.25em', clipPath: `inset(-20% ${(1 - clamp01(t)) * 50}% -20% ${(1 - clamp01(t)) * 50}%)` }}>
        {c.toks.map((x, i) => <span key={i} style={wordStyle(c, x)}>{x.text}</span>)}
      </span>
      <span style={brace('r')}>{'}'}</span>
    </span>,
  ];
};

const STYLES: Record<string, (c: Ctx) => React.ReactNode[]> = {
  blurSlide: BlurSlide,
  marker: Marker,
  typewriter: Typewriter,
  slotCycle: SlotCycle,
  outlineFill: OutlineFill,
  leadZoom: LeadZoom,
  flyingWords: FlyingWords,
  scramble: Scramble,
  gradientSweep: GradientSweep,
  splitStagger: SplitStagger,
  letterDrop: LetterDrop,
  beatPulse: BeatPulse,
  converge: Converge,
  titleDemote: BlurSlide,
  paperCard: PaperCard,
  slam: Slam,
  riso: Riso,
  letterspace: Letterspace,
  braceExpand: BraceExpand,
};

/** impact lines for slam */
const Burst: React.FC<{ f: number; fps: number; color: string; id: string }> = ({ f, fps, color, id }) => {
  const q = prog(f, 5, Math.round(0.4 * fps), EASE_OUT);
  if (q <= 0 || q >= 1) return null;
  return (
    <svg viewBox="-100 -100 200 200" style={{ position: 'absolute', left: '50%', top: '50%', width: '160%', height: '260%', transform: 'translate(-50%,-50%)', overflow: 'visible', pointerEvents: 'none' }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2 + rand(id, i) * 0.3;
        const r0 = 40 + q * 30;
        const r1 = r0 + 18 * (1 - q) + 4;
        return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0 * 0.6} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1 * 0.6} stroke={color} strokeWidth={2.2 * (1 - q) + 0.3} strokeLinecap="round" />;
      })}
    </svg>
  );
};

export const TextFx: React.FC<{ item: TimelineItem }> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const d = item.duration;
  const k = Math.min(width, height) / 1080;
  const style = p.style ?? 'blurSlide';
  const c: Ctx = {
    f,
    fps,
    d,
    k,
    speed: Math.max(0.2, p.speed ?? 1),
    toks: tokenize(p.text),
    p,
    color: p.color ?? '#ffffff',
    accent: p.accent ?? '#ff7a45',
    id: item.id,
  };
  const { exit } = enterExit(f, d, fps, 0.1, p.exitSec ?? 0.35);
  const size = (p.size ?? 96) * k;

  // container placement (titleDemote moves the whole block to a corner label)
  let left = ((p.x ?? 50) / 100) * width;
  let top = ((p.y ?? 50) / 100) * height;
  let tx = p.align === 'left' ? 0 : -50;
  let ty = -50;
  let scale = 1;
  let labelBg = 0;
  if (style === 'titleDemote') {
    const q = prog(f, Math.round(d * 0.45), Math.round(0.6 * fps), EASE);
    left = lerp(left, width * 0.05, q);
    top = lerp(top, height * 0.07, q);
    tx = lerp(tx, 0, q);
    ty = lerp(ty, 0, q);
    scale = lerp(1, 0.34, q);
    labelBg = q;
  }

  const bg = p.bg ?? 'none';
  // black pill keyword (tech-explainer style): pops in as one block
  const pill = bg === 'pill';
  if (pill) scale *= lerp(0.6, 1, pop(f, fps));
  const sub = String(p.sub ?? '');
  const subQ = prog(f, Math.round(F(c, 14 + c.toks.length * 3)), Math.round(F(c, 18)), EASE_OUT);
  const isPaper = style === 'paperCard';
  const dash = prog(f, F(c, 10 + c.toks.length * 5), F(c, 14), EASE);

  return (
    <AbsoluteFill style={{ opacity: exit, filter: exit < 0.999 ? `blur(${(1 - exit) * 6}px)` : undefined }}>
      {bg === 'paper' || bg === 'dark' ? (
        <AbsoluteFill style={{ background: bg === 'paper' ? '#f4efe6' : '#0f1115', opacity: prog(f, 0, Math.round(0.25 * fps)) }} />
      ) : null}
      <div
        style={{
          position: 'absolute',
          left,
          top,
          transform: `translate(${tx}%, ${ty}%) scale(${scale})`,
          transformOrigin: style === 'titleDemote' ? 'top left' : 'center',
          width: 'max-content',
          maxWidth: width * 0.9,
          textAlign: p.align === 'left' ? 'left' : 'center',
          fontFamily: p.font === 'serif' || isPaper ? SERIF : FONT,
          fontWeight: p.weight ?? 800,
          fontSize: size,
          lineHeight: 1.18,
          padding: pill ? `${0.22 * size}px ${0.6 * size}px ${0.26 * size}px` : bg === 'card' || labelBg > 0 ? `${0.25 * size}px ${0.45 * size}px` : undefined,
          background: pill ? '#111214' : bg === 'card' ? 'rgba(255,255,255,0.96)' : labelBg > 0 ? `rgba(0,0,0,${0.55 * labelBg})` : undefined,
          borderRadius: pill ? size : 0.2 * size,
          boxShadow: pill ? `0 ${0.25 * size}px ${0.6 * size}px rgba(0,0,0,0.28), inset 0 0 0 ${Math.max(2, 0.04 * size)}px rgba(255,255,255,0.08)` : bg === 'card' ? '0 20px 60px rgba(0,0,0,0.25)' : undefined,
          textShadow: p.shadow && !pill ? '0 4px 24px rgba(0,0,0,0.45)' : undefined,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: p.align === 'left' ? 'flex-start' : 'center',
            alignItems: 'baseline',
            columnGap: p.joinSpaces === false ? 0 : '0.25em',
            rowGap: '0.1em',
            position: 'relative',
            isolation: 'isolate',
          }}
        >
          {style === 'slam' ? <Burst f={f} fps={fps} color={c.accent} id={item.id} /> : null}
          {(STYLES[style] ?? BlurSlide)(c)}
        </div>
        {isPaper ? (
          <div style={{ width: '1.6em', height: '0.06em', background: c.accent, marginTop: '0.35em', marginLeft: p.align === 'left' ? 0 : 'auto', marginRight: 'auto', transform: `scaleX(${dash})`, transformOrigin: 'left' }} />
        ) : null}
        {sub ? (
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 500,
              fontSize: size * (p.subScale ?? 0.36),
              marginTop: size * 0.22,
              color: p.subColor ?? c.color,
              opacity: subQ * 0.9,
              transform: `translateY(${(1 - subQ) * 0.4}em)`,
              filter: subQ > 0.99 ? undefined : `blur(${(1 - subQ) * 4}px)`,
            }}
          >
            {sub}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
