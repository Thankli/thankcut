// Tech-explainer building blocks (white cards, black pills): focus blur, chapter tag,
// agenda card, AI prompt box typing, quote / comment cards.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TimelineItem } from '../types';
import { EASE, EASE_OUT, FONT, clamp01, enterExit, lerp, pop, prog } from './anim';

type P = { item: TimelineItem };
const INK = '#111214';

/** blur + dim everything underneath (put the keyword on a higher track) */
export const FocusBlur: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const p = item.props;
  const { enter, exit } = enterExit(f, item.duration, fps, p.inSec ?? 0.25, 0.3);
  const a = Math.min(enter, exit);
  const blur = ((p.blur ?? 14) * width) / 1920;
  const dim = (p.dim ?? 0.35) * a;
  const col = p.color === 'black' ? '0,0,0' : '255,255,255';
  return (
    <AbsoluteFill
      style={{
        backdropFilter: `blur(${(blur * a).toFixed(1)}px)`,
        WebkitBackdropFilter: `blur(${(blur * a).toFixed(1)}px)`,
        background: `rgba(${col},${dim.toFixed(3)})`,
      }}
    />
  );
};

/** persistent chapter label: ● number + title in a black pill (top-left by default) */
export const ChapterTag: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const k = ((p.scale ?? 1) * Math.min(width, height)) / 1080;
  const { exit } = enterExit(f, item.duration, fps, 0.3, 0.3);
  const q = pop(f, fps);
  const pos = p.position ?? 'tl';
  const right = pos.includes('r');
  const fs = 30 * k;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          [right ? 'right' : 'left']: 34 * k,
          top: 30 * k,
          display: 'flex',
          alignItems: 'center',
          gap: 12 * k,
          padding: `${9 * k}px ${22 * k}px ${9 * k}px ${10 * k}px`,
          background: p.color ?? INK,
          color: '#fff',
          borderRadius: 999,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: fs,
          boxShadow: `0 ${8 * k}px ${22 * k}px rgba(0,0,0,0.22)`,
          opacity: exit * clamp01(q * 2),
          transform: `translateX(${(1 - clamp01(q)) * (right ? 40 : -40) * k}px) scale(${lerp(0.85, 1, q)})`,
          transformOrigin: right ? 'right center' : 'left center',
        }}
      >
        {p.num ? (
          <span style={{ width: fs * 1.25, height: fs * 1.25, borderRadius: '50%', background: '#fff', color: p.color ?? INK, display: 'grid', placeItems: 'center', fontSize: fs * 0.8, fontWeight: 900 }}>{p.num}</span>
        ) : null}
        <span>{p.label}</span>
      </div>
    </AbsoluteFill>
  );
};

/** chapter title card: the current chapter as a big black pill, the others as faded pills sliding by */
export const Agenda: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const items = String(p.items ?? '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!items.length) return null;
  const cur = Math.min(items.length, Math.max(1, Math.round(p.current ?? 1))) - 1;
  const k = ((p.scale ?? 1) * Math.min(width, height)) / 1080;
  const { exit } = enterExit(f, item.duration, fps, 0.2, 0.35);
  const slide = prog(f, Math.round(0.1 * fps), Math.round(0.7 * fps), EASE);
  const focus = lerp(Math.max(0, cur - 1), cur, cur === 0 ? 1 : slide);
  const gap = 560 * k;
  const accent = p.accent ?? '#a78bfa';
  const intro = pop(f, fps);
  return (
    <AbsoluteFill style={{ opacity: exit, fontFamily: FONT }}>
      {items.map((label, i) => {
        const d = i - focus;
        const near = clamp01(1 - Math.abs(d));
        const isCur = i === cur;
        const s = lerp(0.62, 1, near) * (isCur ? lerp(0.85, 1, intro) : 1);
        const x = width / 2 + d * gap;
        if (x < -gap || x > width + gap) return null;
        const num = String(i + 1).padStart(2, '0');
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: ((p.y ?? 50) / 100) * height,
              transform: `translate(-50%, -50%) scale(${s})`,
              display: 'flex',
              alignItems: 'center',
              gap: 26 * k,
              whiteSpace: 'nowrap',
              padding: `${26 * k}px ${54 * k}px`,
              borderRadius: 999,
              background: near > 0.5 ? INK : '#e7e8eb',
              color: near > 0.5 ? '#fff' : '#a9adb5',
              fontSize: 84 * k,
              fontWeight: 900,
              boxShadow: near > 0.5 ? `0 ${20 * k}px ${50 * k}px rgba(0,0,0,0.25)` : 'none',
              opacity: lerp(0.55, 1, near),
            }}
          >
            <span style={{ color: near > 0.5 ? accent : 'inherit' }}>{num}</span>
            <span>{label}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** an AI chat input box that types a prompt, then "sends" */
export const PromptBox: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const k = Math.min(width, height) / 1080;
  const w = ((p.w ?? 62) / 100) * width;
  const text = String(p.text ?? '');
  const chars = Array.from(text);
  const startType = Math.round(0.45 * fps);
  const cps = (p.cps ?? 14) * (p.speed ?? 1);
  const shown = Math.max(0, Math.min(chars.length, Math.floor(((f - startType) * cps) / fps)));
  const done = shown >= chars.length && chars.length > 0;
  const doneAt = startType + Math.ceil((chars.length * fps) / cps);
  const sent = done ? prog(f, doneAt + Math.round(0.25 * fps), Math.round(0.25 * fps), EASE_OUT) : 0;
  const { exit } = enterExit(f, item.duration, fps, 0.3, 0.3);
  const q = pop(f, fps);
  const blink = Math.floor(f / (fps * 0.45)) % 2 === 0 || !done;
  const fs = 34 * k;
  const dark = p.theme === 'dark';
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div
        style={{
          position: 'absolute',
          left: ((p.x ?? 50) / 100) * width - w / 2,
          top: ((p.y ?? 50) / 100) * height,
          width: w,
          transform: `translateY(-50%) translateY(${(1 - clamp01(q)) * 30 * k}px) scale(${lerp(0.92, 1, q)})`,
          opacity: exit * clamp01(q * 2),
          display: 'flex',
          alignItems: 'center',
          gap: 18 * k,
          padding: `${20 * k}px ${22 * k}px ${20 * k}px ${30 * k}px`,
          background: dark ? '#202226' : '#fff',
          color: dark ? '#f2f2f2' : '#1b1b1b',
          borderRadius: 40 * k,
          boxShadow: `0 ${14 * k}px ${44 * k}px rgba(0,0,0,${dark ? 0.45 : 0.14}), 0 0 0 ${1.5 * k}px rgba(0,0,0,0.06)`,
          fontSize: fs,
        }}
      >
        <span style={{ color: '#8a8f98', fontSize: fs * 1.15, fontWeight: 300 }}>＋</span>
        <span style={{ flex: 1, minWidth: 0, fontWeight: 600, lineHeight: 1.35 }}>
          {shown === 0 && f < startType + 2 ? (
            <span style={{ color: '#9aa0a6', fontWeight: 400 }}>{p.placeholder || '问问 AI'}</span>
          ) : (
            <>
              {chars.slice(0, shown).join('')}
              <span style={{ display: 'inline-block', width: 3 * k, height: fs * 1.05, background: p.accent ?? '#e8382f', verticalAlign: 'middle', marginLeft: 2 * k, opacity: blink && sent < 0.5 ? 1 : 0 }} />
            </>
          )}
        </span>
        <span
          style={{
            width: fs * 1.6,
            height: fs * 1.6,
            borderRadius: '50%',
            background: done ? (dark ? '#fff' : INK) : '#d6d8dc',
            color: done ? (dark ? INK : '#fff') : '#fff',
            display: 'grid',
            placeItems: 'center',
            fontSize: fs * 0.9,
            fontWeight: 900,
            transform: `scale(${1 + Math.sin(Math.PI * sent) * 0.25})`,
            flex: 'none',
          }}
        >
          ↑
        </span>
      </div>
    </AbsoluteFill>
  );
};

/** stacked comment / quote cards: each line "quote|author|likes" */
export const QuoteCards: React.FC<P> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const p = item.props;
  const k = Math.min(width, height) / 1080;
  const rows = String(p.data ?? '')
    .split(/\r?\n/)
    .map((l) => l.split(/[|｜]/).map((s) => s.trim()))
    .filter((r) => r[0]);
  const w = ((p.w ?? 52) / 100) * width;
  const { exit } = enterExit(f, item.duration, fps, 0.3, 0.3);
  const titleQ = prog(f, 0, Math.round(0.35 * fps), EASE_OUT);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: exit }}>
      <div
        style={{
          position: 'absolute',
          left: ((p.x ?? 32) / 100) * width - w / 2,
          top: ((p.y ?? 50) / 100) * height,
          width: w,
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: 22 * k,
        }}
      >
        {p.title ? (
          <div style={{ fontSize: 34 * k, fontWeight: 800, color: p.dark ? '#fff' : '#555a62', opacity: titleQ, transform: `translateY(${(1 - titleQ) * 12 * k}px)` }}>{p.title}</div>
        ) : null}
        {rows.map(([quote, author, likes], i) => {
          const q = pop(f, fps, Math.round((0.25 + i * 0.35) * fps));
          return (
            <div
              key={i}
              style={{
                background: p.dark ? '#202226' : '#fff',
                color: p.dark ? '#f2f2f2' : '#1b1b1b',
                borderRadius: 20 * k,
                padding: `${22 * k}px ${28 * k}px`,
                boxShadow: `0 ${12 * k}px ${34 * k}px rgba(0,0,0,${p.dark ? 0.4 : 0.12})`,
                opacity: clamp01(q * 2),
                transform: `translateY(${(1 - clamp01(q)) * 26 * k}px) scale(${lerp(0.94, 1, q)})`,
              }}
            >
              <div style={{ fontSize: 40 * k, fontWeight: 800, lineHeight: 1.35 }}>“{quote}”</div>
              {author || likes ? (
                <div style={{ marginTop: 10 * k, fontSize: 24 * k, color: '#8a8f98' }}>
                  {author ? `@${author.replace(/^@/, '')}` : ''}
                  {likes ? ` · ${likes} 赞` : ''}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
