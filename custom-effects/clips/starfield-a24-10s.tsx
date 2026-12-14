import React from 'react';
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '深空星野·A24深夜讲述10秒示例',
  icon: '🌌',
  seconds: 11.5,
  fields: [
    { key: 'starBg', label: '深空星野底图', type: 'image', default: '' },
  ],
};

const SERIF = "'Noto Serif SC', 'Source Han Serif SC', 'STSong', 'SimSun', Georgia, serif";
const SANS = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

// Ease-out-quint: cubic-bezier(0.22, 1, 0.36, 1) — zero overshoot, settles like water
function eoQuint(p: number): number {
  const x = Math.max(0, Math.min(1, p));
  return 1 - Math.pow(1 - x, 5);
}

function prog(t: number, start: number, dur: number): number {
  return eoQuint((t - start) / Math.max(0.001, dur));
}

// 10 individually breathing bright stars (prime-staggered periods, never synced)
const BREATHING_STARS = [
  { x: 14, y: 18, r: 2.3, period: 3.7, phase: 0.2 },
  { x: 27, y: 74, r: 1.9, period: 4.9, phase: 1.4 },
  { x: 39, y: 22, r: 2.1, period: 4.1, phase: 2.8 },
  { x: 52, y: 14, r: 2.4, period: 5.3, phase: 0.9 },
  { x: 64, y: 81, r: 2.0, period: 3.9, phase: 2.1 },
  { x: 76, y: 26, r: 2.6, period: 5.7, phase: 3.4 },
  { x: 84, y: 62, r: 1.8, period: 4.3, phase: 1.1 },
  { x: 91, y: 19, r: 2.2, period: 3.5, phase: 4.0 },
  { x: 19, y: 51, r: 2.0, period: 5.1, phase: 2.5 },
  { x: 68, y: 42, r: 1.7, period: 4.7, phase: 0.6 },
];

const CHAPTERS = ['01 Claude', '02 Codex', '03 反重力', '04 组合方案', '05 工作流'];

function CardGlyph({ kind, size }: { kind: 'claude' | 'codex' | 'google'; size: number }) {
  const stroke = 'rgba(245, 241, 234, 0.78)';
  if (kind === 'claude') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path d="M16 4v24M4 16h24M7.5 7.5l17 17M24.5 7.5l-17 17" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'codex') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="10.5" stroke={stroke} strokeWidth="1.6" />
        <polygon points="16,9 22,12.5 22,19.5 16,23 10,19.5 10,12.5" stroke={stroke} strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M16 4.5C16.8 11.2 20.8 15.2 27.5 16C20.8 16.8 16.8 20.8 16 27.5C15.2 20.8 11.2 16.8 4.5 16C11.2 15.2 15.2 11.2 16 4.5Z" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export default function StarfieldA24Demo({ starBg = '' }: any) {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;
  const totalSec = durationInFrames / fps;

  // 1. Deep Starfield 4-layer motion
  const bgScale = 1.0 + (t / totalSec) * 0.036;
  const paraTx = interpolate(t, [0, totalSec], [18 * k, -18 * k], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const paraTy = interpolate(t, [0, totalSec], [-8 * k, 8 * k], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Nebula slow crossfade at 5.8s -> 7.6s (warm white -> warm gold)
  const nebGold = prog(t, 5.8, 1.8);

  // Top hairline nav fades in smoothly at 6.0s
  const navOp = prog(t, 6.0, 0.9);
  const navY = (1 - navOp) * -10 * k;

  // Subscription cards gather & recede at 5.95s
  const gather = prog(t, 5.95, 0.95);
  const cardsGroupOpacity = interpolate(gather, [0, 1], [1, 0.32]);
  const cardsGroupScale = interpolate(gather, [0, 1], [1, 0.87]);
  const cardsBlur = interpolate(gather, [0, 1], [0, 2.2]);

  // Center Serif "$60 / 月" hero emergence at 6.15s
  const heroIn = prog(t, 6.15, 0.9);
  const heroSubIn = prog(t, 6.65, 0.8);
  const heroPillIn = prog(t, 7.25, 0.8);

  // Delicate 1.2s shimmer sweep across "$60 / 月" starting at 7.0s
  const shimmerP = Math.max(0, Math.min(1, (t - 7.0) / 1.25));
  const shimmerPos = interpolate(shimmerP, [0, 1], [-40, 140]);

  // One delicate shooting star at 10.05s -> 10.75s (0.7s)
  const meteorRaw = (t - 10.05) / 0.70;
  const meteorActive = meteorRaw > 0 && meteorRaw < 1;
  const meteorOp = meteorActive ? Math.sin(meteorRaw * Math.PI) * 0.72 : 0;
  const meteorX = interpolate(meteorRaw, [0, 1], [1680 * k, 1260 * k]);
  const meteorY = interpolate(meteorRaw, [0, 1], [110 * k, 320 * k]);

  // Subtitle fade helper (200ms soft fade in/out)
  const subFade = (s: number, e: number) => {
    const fin = Math.max(0, Math.min(1, (t - s) / 0.22));
    const fout = Math.max(0, Math.min(1, (e - t) / 0.22));
    return Math.min(fin, fout);
  };
  const sub1Op = subFade(0.30, 5.75);
  const sub2Op = subFade(5.95, 11.20);

  const cards = [
    { name: 'Claude', price: '$20', tag: '前端审美 · 复杂需求', kind: 'claude' as const, at: 0.42, gatherDx: 155 },
    { name: 'Codex', price: '$20', tag: '精准控图 · 代码补全', kind: 'codex' as const, at: 0.78, gatherDx: 0 },
    { name: 'Google Pro', price: '$20', tag: '反重力 · 长文档多模态', kind: 'google' as const, at: 1.14, gatherDx: -155 },
  ];

  return (
    <AbsoluteFill style={{ background: '#050507', overflow: 'hidden', fontFamily: SANS }}>
      {/* Layer 1: Primary Crisp Starfield slowly pushing in */}
      {starBg ? (
        <Img
          src={starBg}
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
            transform: `scale(${bgScale.toFixed(4)})`,
          }}
        />
      ) : null}

      {/* Layer 2: Secondary Parallax Starfield (1.15x, 35% opacity, 0.6px blur, opposite drift) */}
      {starBg ? (
        <Img
          src={starBg}
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
            opacity: 0.35,
            filter: 'blur(0.6px)',
            mixBlendMode: 'screen',
            transform: `translate3d(${paraTx.toFixed(2)}px, ${paraTy.toFixed(2)}px, 0) scale(1.15)`,
          }}
        />
      ) : null}

      {/* Layer 3: 10 Individually Breathing Stars */}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        {BREATHING_STARS.map((st, idx) => {
          const op = 0.38 + 0.62 * (0.5 + 0.5 * Math.sin((t * 2 * Math.PI) / st.period + st.phase));
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: `${st.x}%`,
                top: `${st.y}%`,
                width: st.r * 2 * k,
                height: st.r * 2 * k,
                borderRadius: 99,
                background: '#F5F1EA',
                opacity: op * 0.85,
                boxShadow: `0 0 ${st.r * 4.5 * k}px rgba(245, 241, 234, 0.7)`,
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Layer 4A: Subtle Chapter Nebula Glow (Warm White @8% -> Warm Gold @11%) */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '62%',
          width: 1180 * k,
          height: 760 * k,
          transform: 'translate(-50%, -50%)',
          borderRadius: 999,
          background: 'radial-gradient(ellipse at center, rgba(245,237,224,0.085) 0%, rgba(245,237,224,0.025) 45%, transparent 72%)',
          opacity: 1 - nebGold * 0.55,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '46%',
          width: 1120 * k,
          height: 680 * k,
          transform: 'translate(-50%, -50%)',
          borderRadius: 999,
          background: 'radial-gradient(ellipse at center, rgba(232,196,138,0.12) 0%, rgba(232,196,138,0.03) 48%, transparent 74%)',
          opacity: nebGold,
          pointerEvents: 'none',
        }}
      />

      {/* Layer 4B: Subtle 3.5% Monochrome Film Grain */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.038, pointerEvents: 'none' }}>
        <filter id="a24grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed={frame % 6} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#a24grain)" />
      </svg>

      {/* Delicate Single Shooting Star at 10.05s */}
      {meteorActive ? (
        <div
          style={{
            position: 'absolute',
            left: meteorX,
            top: meteorY,
            width: 165 * k,
            height: 1.6 * k,
            borderRadius: 99,
            background: 'linear-gradient(90deg, rgba(245,241,234,0.95) 0%, rgba(232,196,138,0.45) 38%, transparent 100%)',
            transform: 'rotate(-26deg)',
            opacity: meteorOp,
            boxShadow: `0 0 ${8 * k}px rgba(245,241,234,0.45)`,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* Top Minimal Hairline Chapter Navigation (fades in at 6.0s, NO pill container!) */}
      <div
        style={{
          position: 'absolute',
          top: 28 * k,
          left: 110 * k,
          right: 110 * k,
          opacity: navOp,
          transform: `translate3d(0, ${navY.toFixed(2)}px, 0)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 44 * k, paddingBottom: 14 * k }}>
          {CHAPTERS.map((ch, idx) => {
            const active = idx === 0;
            return (
              <div key={ch} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span
                  style={{
                    fontSize: 21 * k,
                    fontWeight: active ? 700 : 400,
                    letterSpacing: '0.06em',
                    color: active ? '#F5F1EA' : 'rgba(245, 241, 234, 0.30)',
                  }}
                >
                  {ch}
                </span>
                {active ? (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: -15 * k,
                      width: 34 * k,
                      height: 2 * k,
                      borderRadius: 99,
                      background: '#E8C48A',
                      boxShadow: `0 0 ${10 * k}px rgba(232,196,138,0.55)`,
                    }}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
        <div style={{ width: '100%', height: 1, background: 'rgba(255,255,255,0.10)' }} />
      </div>

      {/* Main Stage: Three Frosted-Glass Subscription Cards -> Gather & Recede at 6.0s */}
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: 56 * k }}>
        <div
          style={{
            display: 'flex',
            gap: 36 * k,
            opacity: cardsGroupOpacity,
            transform: `scale(${cardsGroupScale.toFixed(4)})`,
            filter: cardsBlur > 0.05 ? `blur(${cardsBlur.toFixed(2)}px)` : 'none',
          }}
        >
          {cards.map((c) => {
            const p = prog(t, c.at, 0.85);
            const y = (1 - p) * 18 * k;
            const blur = (1 - p) * 8;
            const dx = gather * c.gatherDx * k;
            return (
              <div
                key={c.name}
                style={{
                  width: 390 * k,
                  padding: `${38 * k}px ${36 * k}px`,
                  borderRadius: 28 * k,
                  background: 'rgba(18, 18, 22, 0.62)',
                  border: `${1 * k}px solid rgba(255, 255, 255, 0.11)`,
                  boxShadow: `0 ${30 * k}px ${80 * k}px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.09)`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 24 * k,
                  opacity: p,
                  transform: `translate3d(${dx.toFixed(2)}px, ${y.toFixed(2)}px, 0)`,
                  filter: blur > 0.08 ? `blur(${blur.toFixed(2)}px)` : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontSize: 32 * k, fontWeight: 700, color: '#F5F1EA', letterSpacing: '0.02em' }}>
                    {c.name}
                  </div>
                  <CardGlyph kind={c.kind} size={30 * k} />
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 * k }}>
                  <span style={{ fontSize: 66 * k, fontWeight: 700, color: '#E8C48A', lineHeight: 1, letterSpacing: -1.5 * k }}>
                    {c.price}
                  </span>
                  <span style={{ fontSize: 24 * k, fontWeight: 500, color: 'rgba(245, 241, 234, 0.48)' }}>
                    / 月
                  </span>
                </div>

                <div style={{ height: 1, background: 'rgba(255, 255, 255, 0.08)' }} />

                <div style={{ fontSize: 21 * k, fontWeight: 500, color: 'rgba(245, 241, 234, 0.56)', letterSpacing: '0.04em' }}>
                  {c.tag}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Center Serif Hero "$60 / 月" emerging softly from mist at 6.15s */}
      {heroIn > 0.005 ? (
        <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingBottom: 56 * k, pointerEvents: 'none' }}>
          {/* Subtle warm-gold floor reflection under hero text */}
          <div
            style={{
              position: 'absolute',
              width: 540 * k,
              height: 120 * k,
              borderRadius: 999,
              background: 'radial-gradient(ellipse at center, rgba(232,196,138,0.22) 0%, transparent 72%)',
              transform: `translateY(${72 * k}px)`,
              opacity: heroIn,
            }}
          />

          <div
            style={{
              fontFamily: SERIF,
              fontSize: 124 * k,
              fontWeight: 700,
              letterSpacing: '0.04em',
              lineHeight: 1.1,
              color: '#F5F1EA',
              opacity: heroIn,
              transform: `translate3d(0, ${((1 - heroIn) * 18 * k).toFixed(2)}px, 0)`,
              filter: heroIn < 0.99 ? `blur(${((1 - heroIn) * 8).toFixed(2)}px)` : 'none',
              textShadow: `0 ${12 * k}px ${48 * k}px rgba(0, 0, 0, 0.85)`,
              position: 'relative',
            }}
          >
            <span
              style={{
                background:
                  shimmerP > 0 && shimmerP < 1
                    ? `linear-gradient(108deg, #F5F1EA ${shimmerPos - 18}%, #E8C48A ${shimmerPos}%, #F5F1EA ${shimmerPos + 18}%)`
                    : 'none',
                WebkitBackgroundClip: shimmerP > 0 && shimmerP < 1 ? 'text' : undefined,
                WebkitTextFillColor: shimmerP > 0 && shimmerP < 1 ? 'transparent' : undefined,
              }}
            >
              $60
            </span>
            <span style={{ fontSize: 58 * k, fontWeight: 500, color: 'rgba(245, 241, 234, 0.58)', marginLeft: 18 * k }}>
              / 月
            </span>
          </div>

          <div
            style={{
              marginTop: 22 * k,
              fontFamily: SERIF,
              fontSize: 36 * k,
              fontWeight: 600,
              letterSpacing: '0.08em',
              color: 'rgba(245, 241, 234, 0.72)',
              opacity: heroSubIn,
              transform: `translate3d(0, ${((1 - heroSubIn) * 14 * k).toFixed(2)}px, 0)`,
              filter: heroSubIn < 0.99 ? `blur(${((1 - heroSubIn) * 6).toFixed(2)}px)` : 'none',
            }}
          >
            三个都开着，其实有点浪费
          </div>

          <div
            style={{
              marginTop: 28 * k,
              padding: `${9 * k}px ${24 * k}px`,
              borderRadius: 999,
              background: 'rgba(232, 196, 138, 0.10)',
              border: `${1 * k}px solid rgba(232, 196, 138, 0.40)`,
              color: '#E8C48A',
              fontSize: 19 * k,
              fontWeight: 500,
              letterSpacing: '0.08em',
              opacity: heroPillIn,
              transform: `translate3d(0, ${((1 - heroPillIn) * 10 * k).toFixed(2)}px, 0)`,
            }}
          >
            深夜实测 · 按干的活来选
          </div>
        </AbsoluteFill>
      ) : null}

      {/* Bottom Cinema Subtitles (NO dark capsule! Soft shadow + warm gold keywords + 32% English) */}
      <div
        style={{
          position: 'absolute',
          left: 100 * k,
          right: 100 * k,
          bottom: 92 * k,
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        {sub1Op > 0.01 ? (
          <div style={{ opacity: sub1Op }}>
            <div style={{ fontSize: 42 * k, fontWeight: 500, color: '#F5F1EA', letterSpacing: '0.03em', textShadow: `0 ${2 * k}px ${14 * k}px rgba(0,0,0,0.92)` }}>
              手里已经有 <span style={{ color: '#E8C48A' }}>Claude</span> 和 <span style={{ color: '#E8C48A' }}>Codex</span> 了，还有必要折腾 <span style={{ color: '#E8C48A' }}>谷歌反重力</span> 吗？
            </div>
            <div style={{ fontSize: 18 * k, fontWeight: 400, color: 'rgba(245, 241, 234, 0.32)', marginTop: 6 * k, letterSpacing: '0.02em' }}>
              Already paying for Claude and Codex — is Google Antigravity worth adding?
            </div>
          </div>
        ) : null}

        {sub2Op > 0.01 ? (
          <div style={{ opacity: sub2Op }}>
            <div style={{ fontSize: 42 * k, fontWeight: 500, color: '#F5F1EA', letterSpacing: '0.03em', textShadow: `0 ${2 * k}px ${14 * k}px rgba(0,0,0,0.92)` }}>
              说起来都是 <span style={{ color: '#E8C48A' }}>20 刀</span> 一档的订阅，三个全开着，其实挺浪费的。
            </div>
            <div style={{ fontSize: 18 * k, fontWeight: 400, color: 'rgba(245, 241, 234, 0.32)', marginTop: 6 * k, letterSpacing: '0.02em' }}>
              Each sits at $20 a month — keeping all three running adds up fast.
            </div>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
}
