import React from 'react';
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '深空星野·5秒C13情绪留白镜示例',
  icon: '✨',
  seconds: 5.5,
  fields: [
    { key: 'starBg', label: '深空星野底图', type: 'image', default: '' },
  ],
};

const SERIF = "'Noto Serif SC', 'Source Han Serif SC', 'STSong', 'SimSun', Georgia, serif";
const SANS = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

function eoQuint(p: number): number {
  const x = Math.max(0, Math.min(1, p));
  return 1 - Math.pow(1 - x, 5);
}

function prog(t: number, s: number, d: number): number {
  return eoQuint((t - s) / Math.max(0.001, d));
}

const STARS = [
  { x: 16, y: 22, r: 2.1, p: 4.1, ph: 0.3 },
  { x: 31, y: 76, r: 1.8, p: 5.3, ph: 1.7 },
  { x: 48, y: 18, r: 2.3, p: 3.7, ph: 2.4 },
  { x: 67, y: 79, r: 2.0, p: 4.7, ph: 0.9 },
  { x: 82, y: 24, r: 2.4, p: 5.1, ph: 3.2 },
  { x: 88, y: 64, r: 1.7, p: 3.9, ph: 1.3 },
  { x: 22, y: 54, r: 1.9, p: 4.9, ph: 2.1 },
  { x: 73, y: 44, r: 1.8, p: 4.3, ph: 0.5 },
];

export default function StarfieldTemplate5s({ starBg = '' }: any) {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;
  const totalSec = durationInFrames / fps;

  // Almost-still meditative push-in (C13 rule: stars dimmed, motion nearly still)
  const bgScale = 1.0 + (t / totalSec) * 0.018;
  const paraTx = interpolate(t, [0, totalSec], [10 * k, -10 * k], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Timeline phase (0.35s -> 2.35s) then dissolves into mist (2.35s -> 2.85s)
  const lineDraw = prog(t, 0.35, 1.55);
  const tlExit = prog(t, 2.30, 0.55);
  const tlOp = 1 - tlExit;
  const tlBlur = tlExit * 6;

  const nodes = [
    { year: '2024', desc: '最早用来写文案', at: 0.45 },
    { year: '2025', desc: '开始用来写代码', at: 0.95 },
    { year: '2026', desc: '被讨论进「淘汰」', at: 1.45 },
  ];

  // C13 Hero Serif phrase: char-by-char from mist at 120ms intervals starting 2.75s
  const heroChars = Array.from('这就是 AI 时代吗？');
  const shimmerP = Math.max(0, Math.min(1, (t - 3.65) / 1.15));
  const shimmerPos = interpolate(shimmerP, [0, 1], [-35, 135]);

  // Delicate shooting star at 4.30s -> 5.05s
  const mRaw = (t - 4.30) / 0.72;
  const mOn = mRaw > 0 && mRaw < 1;
  const mOp = mOn ? Math.sin(mRaw * Math.PI) * 0.78 : 0;
  const mX = interpolate(mRaw, [0, 1], [1660 * k, 1220 * k]);
  const mY = interpolate(mRaw, [0, 1], [110 * k, 320 * k]);

  // Gentle end fade to black (5.05s -> 5.50s)
  const endFade = 1 - prog(t, 5.05, 0.45);

  return (
    <AbsoluteFill style={{ background: '#050507', overflow: 'hidden', fontFamily: SANS }}>
      {/* Layer 1: Starfield dimmed gently per C13 */}
      {starBg ? (
        <Img
          src={starBg}
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
            opacity: 0.72,
            transform: `scale(${bgScale.toFixed(4)})`,
          }}
        />
      ) : null}

      {/* Layer 2: Parallax starfield */}
      {starBg ? (
        <Img
          src={starBg}
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
            opacity: 0.24,
            filter: 'blur(0.6px)',
            mixBlendMode: 'screen',
            transform: `translate3d(${paraTx.toFixed(2)}px, 0, 0) scale(1.15)`,
          }}
        />
      ) : null}

      {/* Layer 3: Quiet breathing stars */}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        {STARS.map((st, i) => {
          const op = 0.30 + 0.55 * (0.5 + 0.5 * Math.sin((t * 2 * Math.PI) / st.p + st.ph));
          return (
            <div
              key={i}
              style={{
                position: 'absolute', left: `${st.x}%`, top: `${st.y}%`,
                width: st.r * 2 * k, height: st.r * 2 * k, borderRadius: 99,
                background: '#F5F1EA', opacity: op * 0.75,
                boxShadow: `0 0 ${st.r * 4 * k}px rgba(245,241,234,0.55)`,
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Layer 4: Subtle 3.5% film grain */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.036, pointerEvents: 'none' }}>
        <filter id="grain5s">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed={frame % 6} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain5s)" />
      </svg>

      {/* Delicate shooting star */}
      {mOn ? (
        <div
          style={{
            position: 'absolute', left: mX, top: mY,
            width: 175 * k, height: 1.7 * k, borderRadius: 99,
            background: 'linear-gradient(90deg, rgba(245,241,234,0.95) 0%, rgba(232,196,138,0.45) 40%, transparent 100%)',
            transform: 'rotate(-26deg)',
            opacity: mOp,
            boxShadow: `0 0 ${10 * k}px rgba(245,241,234,0.5)`,
          }}
        />
      ) : null}

      {/* Phase 1 (0.35s - 2.85s): Thin warm-white timeline slowly drawing left -> right */}
      {tlOp > 0.01 ? (
        <AbsoluteFill
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            opacity: tlOp,
            filter: tlBlur > 0.05 ? `blur(${tlBlur.toFixed(2)}px)` : 'none',
            transform: `scale(${(1 - tlExit * 0.02).toFixed(4)})`,
          }}
        >
          <div style={{ position: 'relative', width: 1120 * k, height: 150 * k }}>
            {/* Growing warm-white hairline */}
            <div
              style={{
                position: 'absolute', left: 0, top: 64 * k,
                width: `${(lineDraw * 100).toFixed(2)}%`,
                height: 1.5 * k,
                background: 'linear-gradient(90deg, rgba(245,241,234,0.22), rgba(245,241,234,0.82), rgba(232,196,138,0.85))',
              }}
            />

            {/* 3 timeline nodes */}
            <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              {nodes.map((n, idx) => {
                const np = prog(t, n.at, 0.55);
                const isLast = idx === 2;
                return (
                  <div
                    key={n.year}
                    style={{
                      display: 'flex', flexDirection: 'column',
                      alignItems: idx === 0 ? 'flex-start' : idx === 2 ? 'flex-end' : 'center',
                      opacity: np,
                      transform: `translate3d(0, ${((1 - np) * 10 * k).toFixed(2)}px, 0)`,
                    }}
                  >
                    <div style={{ fontFamily: SERIF, fontSize: 34 * k, fontWeight: 700, color: isLast ? '#E8C48A' : '#F5F1EA', letterSpacing: '0.06em' }}>
                      {n.year}
                    </div>
                    <div
                      style={{
                        marginTop: 14 * k,
                        width: 10 * k, height: 10 * k, borderRadius: 99,
                        background: isLast ? '#E8C48A' : '#F5F1EA',
                        boxShadow: `0 0 ${14 * k}px ${isLast ? 'rgba(232,196,138,0.75)' : 'rgba(245,241,234,0.65)'}`,
                      }}
                    />
                    <div style={{ marginTop: 18 * k, fontSize: 25 * k, fontWeight: 500, color: 'rgba(245,241,234,0.66)', letterSpacing: '0.05em' }}>
                      {n.desc}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* Phase 2 (2.75s - 5.50s): C13 Giant Songti Hero Quote char-by-char from mist */}
      {t >= 2.70 ? (
        <AbsoluteFill
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            opacity: endFade,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', fontFamily: SERIF, fontSize: 116 * k, fontWeight: 700, letterSpacing: '0.12em' }}>
            {heroChars.map((ch, idx) => {
              const cp = prog(t, 2.75 + idx * 0.11, 0.55);
              const cy = (1 - cp) * 14 * k;
              const cb = (1 - cp) * 8;
              const isAI = ch === 'A' || ch === 'I';
              return (
                <span
                  key={idx}
                  style={{
                    display: 'inline-block',
                    minWidth: ch === ' ' ? 26 * k : undefined,
                    color: isAI ? '#E8C48A' : '#F5F1EA',
                    opacity: cp,
                    transform: `translate3d(0, ${cy.toFixed(2)}px, 0)`,
                    filter: cb > 0.08 ? `blur(${cb.toFixed(2)}px)` : 'none',
                    textShadow: `0 ${8 * k}px ${40 * k}px rgba(0,0,0,0.9)`,
                    background:
                      shimmerP > 0 && shimmerP < 1 && !isAI
                        ? `linear-gradient(108deg, #F5F1EA ${shimmerPos - 18}%, #E8C48A ${shimmerPos}%, #F5F1EA ${shimmerPos + 18}%)`
                        : 'none',
                    WebkitBackgroundClip: shimmerP > 0 && shimmerP < 1 && !isAI ? 'text' : undefined,
                    WebkitTextFillColor: shimmerP > 0 && shimmerP < 1 && !isAI ? 'transparent' : undefined,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>

          <div
            style={{
              marginTop: 28 * k,
              fontSize: 20 * k,
              fontWeight: 400,
              color: 'rgba(245, 241, 234, 0.34)',
              letterSpacing: '0.14em',
              opacity: prog(t, 3.65, 0.65),
            }}
          >
            C13 · 情绪留白镜 · 深空星野通用模板
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
}
