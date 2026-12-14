// Shared v7 visual kit for motion-workbench custom effects (ported directly from yesterday's claude-planb-v7)
// Zero backdropFilter, zero Emoji, zero Math.round() motion stutter, 100% razor-sharp vector UI & airy sapphire glass.
import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';

export const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const EO = Easing.bezier(0.16, 1, 0.3, 1);
export const EIO = Easing.bezier(0.65, 0, 0.35, 1);

export const ramp = (t: number, a: number, b: number, from = 0, to = 1, easing = EO) =>
  interpolate(t, [a, b], [from, to], { ...C, easing });
export const fx = (t: number, at: number, dur = 0.75, e = EO) => ramp(t, at, at + dur, 0, 1, e);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export const OR = '#FF7A3D';
export const OR2 = '#FF9A62';
export const SKY = '#86D8FF';
export const CREAM = '#FFE9D8';
export const NAVY = '#0A1C3C';
export const GREEN = '#3DDC84';
export const RED = '#FF4D4F';
export const WARN_FG = '#FFE2DC';
export const ZH = '"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
export const EN = '"Bahnschrift","Segoe UI","Noto Sans SC",sans-serif';
export const MONO = '"Cascadia Mono","JetBrains Mono","Consolas",monospace';
export const GLASS = 'linear-gradient(155deg, rgba(16,44,86,0.78), rgba(8,24,52,0.86))';
export const GLASS_HI = 'linear-gradient(155deg, rgba(24,64,122,0.88), rgba(10,30,66,0.92))';
export const EDGE = 'rgba(195,228,255,0.28)';

export const Hi: React.FC<{ s: string; color?: string }> = ({ s, color = OR2 }) => (
  <>
    {String(s || '')
      .split(/(【[^】]*】)/)
      .map((p, i) =>
        p.startsWith('【') && p.endsWith('】') ? (
          <span key={i} style={{ color }}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
  </>
);

const IC: Record<string, string> = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  code: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  unlock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 7.6-1.6',
  layers: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  zap: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  eye: 'M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  eyeOff: 'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22',
  sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7v5l3 2',
  video: 'M3 6h13v12H3zM16 10l5-3v10l-5-3',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  cpu: 'M9 9h6v6H9zM4 9h2M4 15h2M18 9h2M18 15h2M9 4v2M15 4v2M9 18v2M15 18v2M6 6h12v12H6z',
  plug: 'M12 22v-5M9 8V2M15 8V2M18 8v5a6 6 0 0 1-12 0V8z',
  undo: 'M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
  sparkles: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z',
  warn: 'M12 3l10 18H2zM12 10v5M12 18v.01',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6',
  mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3',
  cursor: 'M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z',
};

export const Icon: React.FC<{ n: string; size?: number; color?: string; w?: number }> = ({
  n,
  size = 24,
  color = '#fff',
  w = 2.1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
    <path d={IC[n] ?? IC.sparkles} />
  </svg>
);

const BRAND_PATHS = {
  claude:
    'm4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z',
  gemini:
    'M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81',
};

export const BrandLogo: React.FC<{ b: 'claude' | 'gemini'; size?: number; uid?: string }> = ({
  b,
  size = 56,
  uid = 'g1',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none', overflow: 'visible' }}>
    <defs>
      <linearGradient id={`gem_${uid}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#4F8BFF" />
        <stop offset="0.55" stopColor="#9B72CB" />
        <stop offset="1" stopColor="#E9737E" />
      </linearGradient>
    </defs>
    <path d={BRAND_PATHS[b]} fill={b === 'claude' ? '#D97757' : `url(#gem_${uid})`} />
  </svg>
);

export const LogoTile: React.FC<{
  b: 'claude' | 'gemini';
  size?: number;
  glow?: number;
  uid?: string;
  style?: React.CSSProperties;
}> = ({ b, size = 104, glow = 0.7, uid = 't1', style }) => {
  const c = b === 'claude' ? '217,119,87' : '110,145,255';
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.26,
        background: 'linear-gradient(150deg, rgba(50,56,70,0.94), rgba(18,24,38,0.96))',
        border: '1.5px solid rgba(255,255,255,0.18)',
        boxShadow: `0 ${size * 0.14}px ${size * 0.36}px rgba(4,12,30,0.52), 0 0 ${size * 0.45}px rgba(${c},${0.32 * glow}), inset 0 1px 0 rgba(255,255,255,0.20)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 'none',
        ...style,
      }}
    >
      <BrandLogo b={b} size={size * 0.54} uid={uid} />
    </div>
  );
};

export const Glass: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  r?: number;
  border?: string;
  hi?: boolean;
}> = ({ children, style, r = 22, border, hi }) => (
  <div
    style={{
      background: hi ? GLASS_HI : GLASS,
      border: `1px solid ${border ?? EDGE}`,
      borderRadius: r,
      boxShadow: '0 22px 54px rgba(4,14,38,0.36), inset 0 1px 0 rgba(255,255,255,0.22)',
      ...style,
    }}
  >
    {children}
  </div>
);

export const Pill: React.FC<{
  children: React.ReactNode;
  icon?: string;
  size?: number;
  glass?: boolean;
  green?: boolean;
  red?: boolean;
  style?: React.CSSProperties;
}> = ({ children, icon, size = 22, glass, green, red, style }) => {
  const bg = glass
    ? GLASS
    : green
      ? 'linear-gradient(135deg, rgba(24,142,84,0.92), rgba(16,108,64,0.94))'
      : red
        ? 'rgba(202,42,32,0.92)'
        : 'linear-gradient(135deg, #DF5117, #C43B0B)';
  const bd = glass
    ? `1px solid ${EDGE}`
    : green
      ? '1px solid rgba(116,242,174,0.55)'
      : red
        ? '1px solid rgba(255,180,168,0.65)'
        : '1px solid rgba(255,220,190,0.34)';
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size * 0.36,
        padding: `${size * 0.38}px ${size * 0.85}px`,
        borderRadius: 999,
        background: bg,
        border: bd,
        color: '#FFFFFF',
        fontFamily: ZH,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: '0.02em',
        textShadow: '0 1px 2px rgba(0,0,0,0.32)',
        boxShadow: '0 12px 28px rgba(4,14,38,0.34)',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {icon ? <Icon n={icon} size={size * 1.02} color={glass ? OR2 : '#fff'} w={2.2} /> : null}
      {children}
    </div>
  );
};

export const GlossyFrame: React.FC<{
  w: number;
  h: number;
  k: number;
  children: React.ReactNode;
  tag?: string;
  style?: React.CSSProperties;
}> = ({ w, h, k, children, tag, style }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 20 * k,
      padding: 8 * k,
      background: 'rgba(255,255,255,0.92)',
      boxShadow: `0 ${44 * k}px ${90 * k}px rgba(4,14,36,0.50), 0 0 0 1px rgba(255,255,255,0.65)`,
      position: 'relative',
      ...style,
    }}
  >
    <div style={{ width: '100%', height: '100%', borderRadius: 13 * k, overflow: 'hidden', position: 'relative', background: '#0b1730' }}>
      {children}
    </div>
    {tag ? (
      <div
        style={{
          position: 'absolute',
          left: 20 * k,
          top: 20 * k,
          padding: `${6 * k}px ${14 * k}px`,
          borderRadius: 10 * k,
          background: 'rgba(10,26,56,0.88)',
          border: '1px solid rgba(195,228,255,0.36)',
          color: '#FFFFFF',
          fontFamily: ZH,
          fontWeight: 700,
          fontSize: 18 * k,
          display: 'flex',
          alignItems: 'center',
          gap: 8 * k,
          boxShadow: '0 8px 20px rgba(4,12,30,0.38)',
        }}
      >
        <span style={{ width: 8 * k, height: 8 * k, borderRadius: 99, background: OR2 }} />
        {tag}
      </div>
    ) : null}
  </div>
);

export const RingGauge: React.FC<{
  pct: number;
  size: number;
  stroke: number;
  color: string;
  label: string;
  sub?: string;
}> = ({ pct, size, stroke, color, label, sub }) => {
  const rad = (size - stroke) / 2;
  const circ = 2 * Math.PI * rad;
  const off = circ * (1 - clamp01(pct));
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={rad} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={rad}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={off}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: EN, fontWeight: 800, fontSize: size * 0.25, color: '#fff', lineHeight: 1 }}>{label}</div>
        {sub ? <div style={{ fontFamily: ZH, fontWeight: 700, fontSize: size * 0.11, color: CREAM, marginTop: 6 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

export const Stamp: React.FC<{
  children: React.ReactNode;
  k: number;
  red?: boolean;
  green?: boolean;
  rot?: number;
  scale?: number;
}> = ({ children, k, red = true, green, rot = -5, scale = 1 }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10 * k,
      padding: `${12 * k}px ${28 * k}px`,
      borderRadius: 16 * k,
      background: green ? 'rgba(20,138,80,0.94)' : red ? 'rgba(196,36,28,0.94)' : 'linear-gradient(135deg, #DF5117, #C43B0B)',
      border: `${2.5 * k}px solid rgba(255,230,220,0.75)`,
      boxShadow: `0 ${16 * k}px ${40 * k}px rgba(4,12,30,0.45)`,
      color: '#FFFFFF',
      fontFamily: ZH,
      fontWeight: 800,
      fontSize: 32 * k,
      letterSpacing: 1.5 * k,
      transform: `scale(${scale.toFixed(3)}) rotate(${rot}deg)`,
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </div>
);

/** Authentic adorable Claude Code pixel-art mascot (Clawd: chunky terracotta body, side nub arms, 4 tiny feet, zero virus spikes!) */
export const CartoonClaude: React.FC<{ size: number; locked: boolean; t: number }> = ({ size, locked, t }) => {
  const blink = !locked && Math.floor(t * 2.4) % 6 === 0 && (t * 2.4) % 1 < 0.22;
  const bob = locked ? 0 : Math.sin(t * 5.0) * 5;
  const body = locked ? '#9E6E5E' : '#D97757';
  const hi = locked ? '#B58574' : '#EE9677';
  const shade = locked ? '#7D5346' : '#B95A3C';
  return (
    <svg width={size} height={size} viewBox="0 0 180 160" style={{ overflow: 'visible', transform: `translate3d(0, ${bob.toFixed(2)}px, 0)` }}>
      {/* Soft ground shadow */}
      <ellipse cx="90" cy="144" rx="52" ry="8" fill="rgba(4,12,30,0.42)" />
      {/* 4 iconic Clawd tiny pixel legs (▘▘ ▝▝) */}
      <rect x="44" y="114" width="14" height="22" rx="3" fill={shade} />
      <rect x="64" y="114" width="14" height="22" rx="3" fill={body} />
      <rect x="102" y="114" width="14" height="22" rx="3" fill={body} />
      <rect x="122" y="114" width="14" height="22" rx="3" fill={shade} />
      {/* Iconic Clawd side pixel nub arms */}
      <rect x="18" y="64" width="18" height="24" rx="4" fill={body} />
      <rect x="144" y="64" width="18" height="24" rx="4" fill={body} />
      {/* Main chunky terracotta rectangular body */}
      <rect x="34" y="34" width="112" height="84" rx="10" fill={body} />
      {/* Crisp top pixel highlight bevel */}
      <rect x="40" y="38" width="100" height="10" rx="4" fill={hi} opacity="0.65" />
      {/* Bottom subtle pixel shadow */}
      <rect x="34" y="106" width="112" height="12" rx="4" fill={shade} opacity="0.55" />
      {/* Iconic Clawd Eyes */}
      {locked ? (
        /* Cute sleepy/sad locked-out pixel eyes */
        <g fill="#1E1412">
          <rect x="56" y="68" width="18" height="6" rx="2" />
          <rect x="106" y="68" width="18" height="6" rx="2" />
          {/* Little sad pixel sweat drop */}
          <rect x="132" y="44" width="7" height="12" rx="3" fill="#86D8FF" opacity="0.9" />
        </g>
      ) : blink ? (
        <g fill="#1E1412">
          <rect x="58" y="70" width="14" height="5" rx="2" />
          <rect x="108" y="70" width="14" height="5" rx="2" />
        </g>
      ) : (
        <g>
          <rect x="58" y="58" width="14" height="22" rx="3" fill="#1E1412" />
          <rect x="108" y="58" width="14" height="22" rx="3" fill="#1E1412" />
          {/* Cute pixel eye glints */}
          <rect x="61" y="61" width="5" height="5" rx="1" fill="#FFFFFF" opacity="0.85" />
          <rect x="111" y="61" width="5" height="5" rx="1" fill="#FFFFFF" opacity="0.85" />
        </g>
      )}
    </svg>
  );
};

/** D1123-grade overlapping blur + scale + opacity cross-dissolve scene container.
 *  Consecutive CrossScenes overlap automatically for `fade` seconds — zero 1-frame hard cuts! */
export const CrossScene: React.FC<{
  t: number;
  start: number;
  end: number;
  fade?: number;
  k: number;
  noEnter?: boolean;
  noExit?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ t, start, end, fade = 0.46, k, noEnter = false, noExit = false, style, children }) => {
  const half = fade * 0.5;
  const minT = noEnter ? start - 0.05 : start - half;
  const maxT = noExit ? end + 15 : end + half;
  if (t < minT || t > maxT) return null;

  const enterP = noEnter ? 1 : interpolate(t, [start - half, start + half], [0, 1], { ...C, easing: EO });
  const exitP = noExit ? 0 : interpolate(t, [end - half, end + half], [0, 1], { ...C, easing: EIO });

  const opacity = Math.max(0, Math.min(1, enterP * (1 - exitP)));
  if (opacity <= 0.004) return null;

  const sc = 0.968 + 0.032 * enterP - 0.026 * exitP;
  const dy = ((1 - enterP) * 16 - exitP * 12) * k;
  const blurPx = ((1 - enterP) * 9 + exitP * 9) * k;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 68 * k,
        opacity,
        transform: `translate3d(0, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`,
        filter: blurPx > 0.35 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** D1123-grade card/element blur-to-sharp entrance synced to exact spoken cue (-0.10s).
 *  Preserves flex slot so ZERO layout snap happens when cards appear one-by-one! */
export const BlurReveal: React.FC<{
  t: number;
  at: number;
  dur?: number;
  k: number;
  x?: number;
  y?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ t, at, dur = 0.42, k, x = 0, y = 18, style, children }) => {
  const p = fx(t, at, dur, EO);
  const blurPx = (1 - p) * 10 * k;
  return (
    <div
      style={{
        opacity: p,
        visibility: p <= 0.005 ? 'hidden' : 'visible',
        transform: `translate3d(${((1 - p) * x * k).toFixed(2)}px, ${((1 - p) * y * k).toFixed(2)}px, 0) scale(${(0.94 + 0.06 * p).toFixed(4)})`,
        filter: blurPx > 0.35 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Cross-act clip boundary blur+scale+opacity dissolve envelope for overlapping fx2/fx3 clips. */
export const ClipEnvelope: React.FC<{
  frame: number;
  durationInFrames: number;
  fps: number;
  k: number;
  fadeSec?: number;
  noEnter?: boolean;
  noExit?: boolean;
  children: React.ReactNode;
}> = ({ frame, durationInFrames, fps, k, fadeSec = 0.46, noEnter = false, noExit = false, children }) => {
  const fadeF = Math.max(10, Math.round(fps * fadeSec));
  const enterP = noEnter ? 1 : interpolate(frame, [0, fadeF], [0, 1], { ...C, easing: EO });
  const exitP = noExit ? 0 : interpolate(frame, [Math.max(1, durationInFrames - fadeF), durationInFrames], [0, 1], { ...C, easing: EIO });
  const opacity = Math.max(0, Math.min(1, enterP * (1 - exitP)));
  const sc = 0.972 + 0.028 * enterP - 0.024 * exitP;
  const blurPx = ((1 - enterP) * 9 + exitP * 9) * k;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        fontFamily: ZH,
        opacity,
        transform: `scale(${sc.toFixed(4)})`,
        filter: blurPx > 0.35 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
