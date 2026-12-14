import React from 'react';
import { AbsoluteFill } from 'remotion';
import {
  C,
  CartoonClaude as BaseClawd,
  ClipEnvelope,
  EIO,
  EO,
  Icon as BaseIcon,
  fx,
} from './_v7kit';

export { C, ClipEnvelope, EIO, EO, fx };

/** Genuine Huawei HarmonyOS Sans SC static weights (400/500/700/900) — razor-sharp, ZERO faux-bold! */
export const ZH = "'HarmonyOS Sans SC', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif";

/** Ease-out-quint: Apple Keynote silky deceleration */
export function eoQuint(p: number): number {
  const x = Math.max(0, Math.min(1, p));
  return 1 - Math.pow(1 - x, 5);
}

/** True damped harmonic spring (0 -> ~1.032 -> 1.0) for crisp D1123 kinetic snap! */
export function springVal(t: number, at: number, speed = 7.5): number {
  const dt = t - at;
  if (dt <= 0) return 0;
  if (dt >= 1.2) return 1;
  return 1 - Math.exp(-speed * dt) * Math.cos(speed * 1.42 * dt);
}

/** Smooth cubic-in-out helper for 60fps cursor interpolation */
export function smoothstep(p: number): number {
  const x = Math.max(0, Math.min(1, p));
  return x * x * (3 - 2 * x);
}

/** Snappy overlapping Apple-Keynote cross-dissolve + physical depth relay (zero black dip!) */
export const CrossScene: React.FC<{
  t: number;
  start: number;
  end: number;
  fade?: number;
  k?: number;
  noEnter?: boolean;
  noExit?: boolean;
  children: React.ReactNode;
}> = ({ t, start, end, fade = 0.42, k = 1, noEnter = false, noExit = false, children }) => {
  const half = fade * 0.5;
  const effStart = noEnter ? start : start - half;
  const effEnd = noExit ? end : end + half;
  if (t < effStart - 0.02 || t > effEnd + 0.02) return null;

  const enterP = noEnter ? 1 : eoQuint((t - effStart) / fade);
  const exitP = noExit ? 0 : eoQuint((t - (end - half)) / fade);
  const op = Math.max(0, Math.min(1, enterP * (1 - exitP)));
  if (op <= 0.004) return null;

  const isSettled = enterP >= 0.996 && exitP <= 0.004;
  const ty = isSettled ? 0 : Math.round(((1 - enterP) * 24 - exitP * 14) * k);
  const sc = isSettled ? 1 : 1 - (1 - enterP) * 0.036 + exitP * 0.018;

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: op,
        transform: isSettled ? 'none' : `translate3d(0, ${ty}px, 0) scale(${sc.toFixed(4)})`,
        willChange: isSettled ? 'auto' : 'transform, opacity',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Zero-blur crisp spring entrance with optional gentle 60fps living float */
export const SpringPop: React.FC<{
  t: number;
  at: number;
  k?: number;
  x?: number;
  y?: number;
  speed?: number;
  floatAmp?: number;
  floatPhase?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ t, at, k = 1, x = 0, y = 20, speed = 8.0, floatAmp = 0, floatPhase = 0, style, children }) => {
  const dt = t - at;
  if (dt <= 0) return <div style={{ opacity: 0, ...style }}>{children}</div>;
  const sp = springVal(t, at, speed);
  const op = Math.min(1, dt / 0.16);
  const settled = dt >= 1.1;
  const floatY = floatAmp > 0 ? Math.sin((t - at) * 2.4 + floatPhase) * floatAmp * k : 0;
  const tx = settled ? 0 : Math.round((1 - sp) * x * k);
  const ty = Math.round((settled ? 0 : (1 - sp) * y * k) + floatY);
  const hasTransform = tx !== 0 || ty !== 0;
  return (
    <div
      style={{
        opacity: op,
        transform: hasTransform
          ? `translate3d(${tx}px, ${ty}px, 0)`
          : 'none',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Backwards-compatible BlurReveal upgraded to crisp springy motion (zero blur!) */
export const BlurReveal: React.FC<{
  t: number;
  at: number;
  dur?: number;
  k?: number;
  x?: number;
  y?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ t, at, dur = 0.36, k = 1, x = 0, y = 16, style, children }) => {
  const sp = springVal(t, at, 2.8 / Math.max(0.15, dur));
  const dt = t - at;
  if (dt <= 0) return <div style={{ opacity: 0, ...style }}>{children}</div>;
  const op = Math.min(1, dt / Math.min(0.18, dur * 0.5));
  const done = dt >= Math.max(0.9, dur * 2.2);
  const tx = done ? 0 : Math.round((1 - sp) * x * k);
  const ty = done ? 0 : Math.round((1 - sp) * y * k);
  return (
    <div
      style={{
        opacity: done ? 1 : op,
        transform: done ? 'none' : `translate3d(${tx}px, ${ty}px, 0)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Native 60fps Animated SVG Flow Arrow with continuous traveling light pulse */
export const FlowArrow: React.FC<{
  t: number;
  at: number;
  k?: number;
  width?: number;
  color?: string;
  active?: boolean;
}> = ({ t, at, k = 1, width = 56, color = '#586C82', active = false }) => {
  const p = eoQuint((t - at) / 0.35);
  if (p <= 0.01) return <div style={{ width: Math.round(width * k), height: Math.round(24 * k) }} />;
  const w = Math.round(width * k);
  const h = Math.round(24 * k);
  const lineW = w - Math.round(10 * k);
  const pulsePos = ((Math.max(0, t - at) * 1.35) % 1) * lineW;
  const strokeCol = active ? HYBRID.orange : color;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible', flexShrink: 0, opacity: p }}>
      <line
        x1={2}
        y1={h / 2}
        x2={2 + lineW * p}
        y2={h / 2}
        stroke={strokeCol}
        strokeWidth={Math.max(2, Math.round(2.6 * k))}
        strokeLinecap="round"
        opacity={active ? 0.95 : 0.45}
      />
      <polyline
        points={`${w - Math.round(12 * k)},${h / 2 - Math.round(6 * k)} ${w - Math.round(4 * k)},${h / 2} ${w - Math.round(12 * k)},${h / 2 + Math.round(6 * k)}`}
        fill="none"
        stroke={strokeCol}
        strokeWidth={Math.max(2, Math.round(2.6 * k))}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={p > 0.75 ? 1 : 0}
      />
      {p >= 0.95 ? (
        <circle
          cx={2 + pulsePos}
          cy={h / 2}
          r={Math.round((active ? 4.5 : 3.2) * k)}
          fill={active ? HYBRID.orange : color}
          opacity={Math.sin(((Math.max(0, t - at) * 1.35) % 1) * Math.PI)}
        />
      ) : null}
    </svg>
  );
};

/** Smooth 60fps Cubic-Bezier macOS Cursor with click ripple */
export const SmoothCursor: React.FC<{
  t: number;
  k?: number;
  keys: Array<{ t: number; x: number; y: number; click?: boolean }>;
}> = ({ t, k = 1, keys }) => {
  if (!keys.length || t < keys[0].t) return null;
  let cx = keys[0].x;
  let cy = keys[0].y;
  let clickAge = 99;
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].click && t >= keys[i].t) clickAge = Math.min(clickAge, t - keys[i].t);
    if (i < keys.length - 1 && t >= keys[i].t && t <= keys[i + 1].t) {
      const p = smoothstep((t - keys[i].t) / Math.max(0.01, keys[i + 1].t - keys[i].t));
      cx = keys[i].x + (keys[i + 1].x - keys[i].x) * p;
      cy = keys[i].y + (keys[i + 1].y - keys[i].y) * p;
    } else if (i === keys.length - 1 && t > keys[i].t) {
      cx = keys[i].x;
      cy = keys[i].y;
    }
  }
  const clicking = clickAge < 0.14;
  const rippleP = clickAge < 0.45 ? clickAge / 0.45 : -1;
  return (
    <div
      style={{
        position: 'absolute',
        left: `${cx}%`,
        top: `${cy}%`,
        pointerEvents: 'none',
        zIndex: 50,
        transform: `translate3d(-3px, -2px, 0) scale(${clicking ? 0.86 : 1})`,
      }}
    >
      {rippleP >= 0 ? (
        <div
          style={{
            position: 'absolute',
            left: Math.round(-18 * k),
            top: Math.round(-18 * k),
            width: Math.round(36 * k),
            height: Math.round(36 * k),
            borderRadius: 999,
            border: `2px solid ${HYBRID.orange}`,
            transform: `scale(${(0.4 + rippleP * 1.4).toFixed(3)})`,
            opacity: 1 - rippleP,
          }}
        />
      ) : null}
      <svg width={Math.round(24 * k)} height={Math.round(28 * k)} viewBox="0 0 24 28" style={{ filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.38))' }}>
        <path
          d="M2 2 L2 22 L7.5 17 L11.5 25 L14.8 23.4 L10.8 15.5 L18 15.2 Z"
          fill="#FFFFFF"
          stroke="#111318"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/** Plan B · Stone & Clay Unified Design Tokens */
export const HYBRID = {
  stoneBg: '#D6D2CB',
  ivoryCard: '#F6F3EE',
  ivoryChrome: '#F6F3EE',
  ink: '#1E1D1B',
  inkSoft: '#4A4844',
  slate: '#586C82',
  slateLight: '#7A8EA3',
  slateBorder: 'rgba(88, 108, 130, 0.20)',
  slateSoft: 'rgba(88, 108, 130, 0.12)',
  orange: '#D95322',
  orangeBright: '#E2571E',
  orangeSoft: '#F3E1D7',
  muted: '#8E8A84',
  mutedBg: '#EAE6DF',
};

/**
 * Borderless Floating Ivory macOS Window (exact 16:9 media body: 1328 x 785 total -> 1328 x 747 body)
 * ZERO outer border (no orange border, no gray hairline!) — pure Apple multi-layer diffused elevation shadow!
 */
export const MacWindow: React.FC<{
  k?: number;
  title?: string;
  tag?: string;
  tagColor?: string;
  width?: number;
  height?: number;
  accentBorder?: boolean;
  compact?: boolean;
  onDark?: boolean;
  children: React.ReactNode;
}> = ({
  k = 1,
  title = '',
  tag = '',
  tagColor = HYBRID.slate,
  width = 1264,
  height = 748,
  compact = false,
  children,
}) => (
  <div
    style={{
      width: width ? Math.round(width * k) : '100%',
      height: height ? Math.round(height * k) : '100%',
      marginBottom: width && !compact ? Math.round(58 * k) : 0,
      borderRadius: Math.round((compact ? 14 : 18) * k),
      overflow: 'hidden',
      background: HYBRID.ivoryChrome,
      border: 'none',
      boxShadow: `0 ${Math.round((compact ? 18 : 30) * k)}px ${Math.round((compact ? 44 : 74) * k)}px rgba(26, 22, 18, 0.18), 0 ${Math.round(6 * k)}px ${Math.round(18 * k)}px rgba(26, 22, 18, 0.08)`,
      display: 'flex',
      flexDirection: 'column',
      fontFamily: ZH,
    }}
  >
    <div
      style={{
        height: Math.round((compact ? 34 : 38) * k),
        padding: `0 ${Math.round((compact ? 14 : 16) * k)}px`,
        background: HYBRID.ivoryChrome,
        borderBottom: `1px solid rgba(30, 29, 27, 0.06)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: Math.round((compact ? 6 : 7) * k) }}>
        <span style={{ width: Math.round((compact ? 9 : 10) * k), height: Math.round((compact ? 9 : 10) * k), borderRadius: 99, background: '#FF5F56' }} />
        <span style={{ width: Math.round((compact ? 9 : 10) * k), height: Math.round((compact ? 9 : 10) * k), borderRadius: 99, background: '#FFBD2E' }} />
        <span style={{ width: Math.round((compact ? 9 : 10) * k), height: Math.round((compact ? 9 : 10) * k), borderRadius: 99, background: '#27C93F' }} />
      </div>

      <div
        style={{
          fontSize: Math.round((compact ? 15 : 17) * k),
          fontWeight: 700,
          color: HYBRID.ink,
          letterSpacing: '0.02em',
        }}
      >
        {title}
      </div>

      <div style={{ minWidth: Math.round((compact ? 54 : 88) * k), display: 'flex', justifyContent: 'flex-end' }}>
        {tag ? (
          <span
            style={{
              padding: `${Math.round((compact ? 2 : 3) * k)}px ${Math.round((compact ? 9 : 11) * k)}px`,
              borderRadius: Math.round(6 * k),
              background: tagColor === HYBRID.orange ? HYBRID.orangeSoft : 'rgba(88,108,130,0.12)',
              color: tagColor,
              fontSize: Math.round((compact ? 13 : 14) * k),
              fontWeight: 700,
            }}
          >
            {tag}
          </span>
        ) : null}
      </div>
    </div>

    <div style={{ position: 'relative', flex: 1, overflow: 'hidden', background: '#0B0E14' }}>
      {children}
    </div>
  </div>
);

/** Native 60fps Web Blackbox Studio UI (Replaces stuttering 30fps rk02webbox01.mp4!) */
export const NativeWebBlackbox60fps: React.FC<{ t: number; k?: number; compact?: boolean }> = ({ t, k = 1, compact = false }) => {
  const s = compact ? 0.54 : 1.0;
  const u = k * s;
  const cycle = t % 9.5;
  const typedLen = Math.min(68, Math.floor(Math.max(0, cycle - 0.1) * 32));
  const scriptFull = '最近爆火的四套 AI 一键剪辑方案，我花时间全部测了一遍。\n第一：能不能出高级感动效；\n第二：能不能随时微调；\n第三：长期划不划算...';
  const genProgress = Math.min(1, Math.max(0, (cycle - 1.7) / 2.2));
  const doneGen = cycle >= 3.9;
  const lockShake = cycle >= 6.4 && cycle <= 7.0 ? Math.sin((cycle - 6.4) * 52) * 7 * u : 0;

  const badCards = [
    { at: 3.95, title: '职场握手商务模板图', bad: '× 与口播完全无关', bg: 'linear-gradient(135deg, #102A43, #1D3E5E)' },
    { at: 4.20, title: '炫彩粒子通用背景', bad: '× 节奏慢半拍不贴嘴', bg: 'linear-gradient(135deg, #2B193D, #442359)' },
    { at: 4.45, title: '“AI一键简辑方案...”', bad: '× 错别字焊死改不动', bg: 'linear-gradient(135deg, #0D3326, #164E3B)' },
    { at: 4.70, title: '低清拉伸网图素材', bad: '× 只能扣积分全片重抽', bg: 'linear-gradient(135deg, #3D1A12, #5A2418)' },
  ];

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#080C14',
        padding: Math.round(18 * u),
        display: 'flex',
        flexDirection: 'column',
        gap: Math.round(14 * u),
        fontFamily: ZH,
        color: '#E6EDF6',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top browser URL bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `${Math.round(8 * u)}px ${Math.round(14 * u)}px`, borderRadius: Math.round(10 * u), background: '#0F1624' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(10 * u), fontSize: Math.round(14 * u), color: '#7D90A8', fontFamily: 'Consolas, monospace' }}>
          <span style={{ color: '#27C93F' }}>●</span>
          <span>https://ai-oneclick-video.app/studio/auto-generate</span>
        </div>
        <div style={{ padding: `${Math.round(4 * u)}px ${Math.round(12 * u)}px`, borderRadius: 99, background: 'linear-gradient(90deg, #F59E0B, #EA580C)', color: '#FFF', fontSize: Math.round(13 * u), fontWeight: 700 }}>
          VIP 会员 · 剩余抽卡次数：{doneGen ? 0 : 1}
        </div>
      </div>

      {/* Main 2-column studio */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '0.36fr 0.64fr', gap: Math.round(16 * u), minHeight: 0 }}>
        {/* Left: script input + one-click button */}
        <div style={{ background: '#0D1320', borderRadius: Math.round(12 * u), padding: Math.round(16 * u), display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: Math.round(12 * u) }}>
              <span style={{ fontSize: Math.round(16 * u), fontWeight: 700 }}>1. 丢入文案 · 一键成片</span>
              <span style={{ fontSize: Math.round(12 * u), color: '#F87171', background: 'rgba(248,113,113,0.14)', padding: `${Math.round(2 * u)}px ${Math.round(8 * u)}px`, borderRadius: 6 }}>网页黑盒</span>
            </div>
            <div style={{ fontSize: Math.round(14 * u), lineHeight: 1.75, color: '#A9B9CC', whiteSpace: 'pre-wrap' }}>
              {scriptFull.slice(0, typedLen)}
              <span style={{ opacity: Math.sin(t * 9) > 0 ? 1 : 0, color: '#F97316' }}>|</span>
            </div>
          </div>
          <div
            style={{
              height: Math.round(44 * u),
              borderRadius: Math.round(10 * u),
              background: doneGen ? '#1E293B' : 'linear-gradient(90deg, #3B82F6, #6366F1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: Math.round(15 * u),
              fontWeight: 700,
              color: '#FFFFFF',
            }}
          >
            {doneGen ? '✓ 已输出单层死视频 (03:55)' : cycle >= 1.7 ? `云端黑盒生成中 ${Math.round(genProgress * 100)}%...` : '⚡ 一键生成成片'}
          </div>
        </div>

        {/* Right: blackbox output preview + locked track */}
        <div style={{ background: '#0D1320', borderRadius: Math.round(12 * u), padding: Math.round(16 * u), display: 'flex', flexDirection: 'column', gap: Math.round(12 * u) }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: Math.round(16 * u), fontWeight: 700 }}>2. 云端黑盒输出预览</span>
            <span style={{ fontSize: Math.round(12 * u), color: doneGen ? '#F87171' : '#FBBF24', background: 'rgba(248,113,113,0.14)', padding: `${Math.round(3 * u)}px ${Math.round(10 * u)}px`, borderRadius: 6, fontWeight: 700 }}>
              {doneGen ? '🔒 焊死不可编辑' : '正在自动匹配全网网图...'}
            </span>
          </div>

          <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {!doneGen ? (
              <div style={{ width: '68%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: Math.round(14 * u) }}>
                <div style={{ fontSize: Math.round(18 * u), fontWeight: 700, color: '#E2E8F0' }}>云端一键生成中... 正在随机配图</div>
                <div style={{ width: '100%', height: Math.round(10 * u), borderRadius: 99, background: '#1E293B', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.round(genProgress * 100)}%`, height: '100%', background: 'linear-gradient(90deg, #6366F1, #F97316)', borderRadius: 99 }} />
                </div>
                <div style={{ fontSize: Math.round(13 * u), color: '#64748B' }}>无法干预分镜 · 无法指定素材 · 无法查看轨道</div>
              </div>
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: Math.round(12 * u) }}>
                {badCards.map((c) => {
                  const sp = springVal(cycle, c.at, 9);
                  return (
                    <div
                      key={c.title}
                      style={{
                        borderRadius: Math.round(10 * u),
                        background: c.bg,
                        padding: Math.round(14 * u),
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        opacity: Math.min(1, sp * 1.4),
                        transform: `scale(${(0.92 + 0.08 * sp).toFixed(3)})`,
                      }}
                    >
                      <div style={{ fontSize: Math.round(18 * u), fontWeight: 700, color: '#FFFFFF' }}>{c.title}</div>
                      <div style={{ alignSelf: 'flex-start', padding: `${Math.round(4 * u)}px ${Math.round(10 * u)}px`, borderRadius: 6, background: '#DC2626', color: '#FFFFFF', fontSize: Math.round(13 * u), fontWeight: 700 }}>
                        {c.bad}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom locked single-layer track */}
          <div
            style={{
              padding: `${Math.round(10 * u)}px ${Math.round(14 * u)}px`,
              borderRadius: Math.round(8 * u),
              background: '#131B2E',
              border: cycle >= 6.3 && cycle <= 7.4 ? '1.5px solid #EF4444' : '1px solid rgba(148,163,184,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transform: `translate3d(${lockShake.toFixed(1)}px, 0, 0)`,
            }}
          >
            <span style={{ fontSize: Math.round(14 * u), color: '#CBD5E1', fontFamily: 'Consolas, monospace' }}>
              🔒 final_auto_export_v1.mp4 — 单层死视频 (03:55) · 无法拆分修改
            </span>
            <span style={{ fontSize: Math.round(13 * u), fontWeight: 700, color: '#F87171' }}>
              {cycle >= 6.4 ? '⚠ 禁止编辑' : '锁定状态'}
            </span>
          </div>
        </div>
      </div>

      {!compact ? (
        <SmoothCursor
          t={cycle}
          k={k}
          keys={[
            { t: 0.2, x: 22, y: 40 },
            { t: 1.5, x: 19, y: 84, click: true },
            { t: 4.5, x: 56, y: 42 },
            { t: 6.2, x: 64, y: 89, click: true },
            { t: 7.4, x: 84, y: 10 },
          ]}
        />
      ) : null}
    </div>
  );
};

export const PAPER = { ...HYBRID, bg: HYBRID.stoneBg, card: HYBRID.ivoryCard };
export const STAR = PAPER;
export const NIGHT = PAPER;
export const LIGHT = PAPER;

/** Borderless Floating Ivory Card — pure Apple diffused elevation shadow! */
export const Glass: React.FC<{
  k?: number;
  pad?: number;
  radius?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ k = 1, pad = 24, radius = 20, style, children }) => (
  <div
    style={{
      background: HYBRID.ivoryCard,
      border: 'none',
      borderRadius: Math.round(radius * k),
      padding: Math.round(pad * k),
      boxShadow: `0 ${Math.round(18 * k)}px ${Math.round(48 * k)}px rgba(26,22,18,0.11), 0 ${Math.round(4 * k)}px ${Math.round(14 * k)}px rgba(26,22,18,0.05)`,
      fontFamily: ZH,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Pill: React.FC<{
  k?: number;
  color?: string;
  bg?: string;
  border?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  k = 1,
  color = HYBRID.ink,
  bg = HYBRID.ivoryCard,
  style,
  children,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: Math.round(8 * k),
      padding: `${Math.round(8 * k)}px ${Math.round(18 * k)}px`,
      borderRadius: 999,
      background: bg,
      border: 'none',
      boxShadow: `0 ${Math.round(8 * k)}px ${Math.round(22 * k)}px rgba(26,22,18,0.09)`,
      color,
      fontFamily: ZH,
      fontWeight: 700,
      fontSize: Math.round(18 * k),
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

export const Stamp: React.FC<{
  k?: number;
  progress?: number;
  color?: string;
  text: string;
  rotate?: number;
}> = ({ k = 1, progress = 1, color = HYBRID.orange, text, rotate = -2 }) => {
  const p = eoQuint(progress);
  if (p <= 0.01) return null;
  const sc = 1.32 - 0.32 * p;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: `${Math.round(11 * k)}px ${Math.round(32 * k)}px`,
        borderRadius: Math.round(14 * k),
        background: HYBRID.ivoryCard,
        border: `2.4px solid ${color}`,
        boxShadow: `0 ${Math.round(16 * k)}px ${Math.round(38 * k)}px rgba(26,22,18,0.16)`,
        color,
        fontFamily: ZH,
        fontWeight: 700,
        fontSize: Math.round(28 * k),
        opacity: p,
        transform: `scale(${sc.toFixed(3)}) rotate(${rotate}deg)`,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

const ICON_MAP: Record<string, string> = {
  spark: 'sparkles',
  sliders: 'sliders',
  wallet: 'zap',
  alert: 'warn',
  lock: 'lock',
  check: 'check',
};

export const Icon: React.FC<{ name: string; size?: number; color?: string }> = ({
  name,
  size = 22,
  color = HYBRID.ink,
}) => <BaseIcon n={ICON_MAP[name] ?? name} size={size} color={color} w={2.2} />;

export const CartoonClaude: React.FC<{ size?: number; mood?: 'happy' | 'sad'; t?: number }> = ({
  size = 48,
  mood = 'happy',
  t = 0,
}) => <BaseClawd size={size} locked={mood === 'sad'} t={t} />;
