// 界面镜头：把工作台的真实截图 / 录屏当素材，做推拉摇移 + 高亮框 + 鼠标 + 标签。
// 所有坐标都按 1920×1080 的界面截图来写（截图是 2 倍图也一样按 1920 写）。
import React from 'react';
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '界面镜头',
  icon: '🎥',
  seconds: 4,
  description: '真实界面截图/录屏的推拉镜头，可加高亮框、鼠标点击、角标、大字标签',
  fields: [
    { key: 'src', label: '截图或录屏', type: 'image' },
    { key: 'isVideo', label: '是录屏视频', type: 'bool', default: false },
    { key: 'vStart', label: '录屏从第几秒开始', type: 'number', min: 0, max: 3600, default: 0 },
    { key: 'vRate', label: '录屏播放倍速', type: 'number', min: 0.25, max: 16, default: 1 },
    { key: 'keys', label: '镜头关键帧 JSON [{t,x,y,w}]（界面坐标，w=取景宽度）', type: 'textarea', default: '[{"t":0,"x":0,"y":0,"w":1920}]' },
    { key: 'marks', label: '高亮框 JSON [{t,d,x,y,w,h,label}]', type: 'textarea', default: '[]' },
    { key: 'cursor', label: '鼠标 JSON [{t,x,y,click}]', type: 'textarea', default: '[]' },
    { key: 'pills', label: '大字标签 JSON [{t,d,text,x,y}]（x/y 为画面百分比）', type: 'textarea', default: '[]' },
    { key: 'over', label: '贴图（另一张截图，同样坐标）', type: 'image' },
    { key: 'overRect', label: '贴图区域 x,y,w,h（界面坐标）', type: 'text', default: '' },
    { key: 'tag', label: '左上角标', type: 'text', default: '' },
    { key: 'spot', label: '高亮时压暗其余部分', type: 'bool', default: true },
    { key: 'accent', label: '强调色', type: 'color', default: '#ff7a45' },
    { key: 'bg', label: '底色', type: 'color', default: '#0b0c10' },
  ],
};

const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const EIO = Easing.bezier(0.65, 0, 0.35, 1);
const EO = Easing.bezier(0.22, 1, 0.36, 1);
const parse = <T,>(s: string, d: T): T => {
  try {
    const v = JSON.parse(s);
    return v ?? d;
  } catch {
    return d;
  }
};

type Key = { t: number; x: number; y: number; w: number };
type Mark = { t: number; d?: number; x: number; y: number; w: number; h: number; label?: string };
type Cur = { t: number; x: number; y: number; click?: boolean };
type Pill = { t: number; d?: number; text: string; x?: number; y?: number };

type Props = {
  src: string | null; isVideo: boolean; vStart: number; vRate: number; keys: string; marks: string; cursor: string; pills: string;
  over: string | null; overRect: string; tag: string; spot: boolean; accent: string; bg: string; durationInFrames: number;
};

export default function UiCam(p: Props) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;
  const end = p.durationInFrames / fps;

  const keys = parse<Key[]>(p.keys, [{ t: 0, x: 0, y: 0, w: 1920 }]).sort((a, b) => a.t - b.t);
  const marks = parse<Mark[]>(p.marks, []);
  const cur = parse<Cur[]>(p.cursor, []).sort((a, b) => a.t - b.t);
  const pills = parse<Pill[]>(p.pills, []);

  // ---- 镜头 ----
  let cam: Key = keys[0] ?? { t: 0, x: 0, y: 0, w: 1920 };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t >= a.t && t <= b.t) {
      const e = interpolate(t, [a.t, b.t], [0, 1], { ...C, easing: EIO });
      cam = { t, x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, w: a.w + (b.w - a.w) * e };
    } else if (t > b.t) cam = b;
  }
  const s = 1920 / cam.w; // 界面像素 → 画面像素
  const zoomedOut = cam.w > 1920.5;
  const toScreen = (x: number, y: number) => ({ x: (x - cam.x) * s * k, y: (y - cam.y) * s * k });

  // ---- 鼠标 ----
  let cx = cur[0]?.x ?? 0, cy = cur[0]?.y ?? 0;
  for (let i = 0; i < cur.length - 1; i++) {
    const a = cur[i], b = cur[i + 1];
    const t0 = Math.max(a.t, b.t - 0.55);
    if (t >= t0 && t <= b.t) {
      const e = interpolate(t, [t0, b.t], [0, 1], { ...C, easing: EIO });
      cx = a.x + (b.x - a.x) * e;
      cy = a.y + (b.y - a.y) * e;
    } else if (t > b.t) {
      cx = b.x;
      cy = b.y;
    }
  }
  const curVis = cur.length ? interpolate(t, [cur[0].t - 0.2, cur[0].t], [0, 1], C) : 0;
  const lastClick = [...cur].reverse().find((c) => c.click && t >= c.t);
  const press = lastClick ? interpolate(t - lastClick.t, [0, 0.08, 0.2], [1, 0.82, 1], C) : 1;
  const ripple = lastClick ? interpolate(t - lastClick.t, [0, 0.5], [0, 1], C) : 1;
  const cp = toScreen(cx, cy);
  const rp = lastClick ? toScreen(lastClick.x, lastClick.y) : cp;

  // 当前高亮（用来压暗）
  const activeMarks = marks.filter((m) => t >= m.t - 0.05 && t <= m.t + (m.d ?? 99));

  const fadeIn = interpolate(t, [0, 0.12], [0, 1], C);
  const W = 1920 * s * k, H = 1080 * s * k;
  const o = toScreen(0, 0);

  return (
    <AbsoluteFill style={{ background: p.bg, overflow: 'hidden', fontFamily: '"PingFang SC","Microsoft YaHei",sans-serif' }}>
      {zoomedOut ? <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 35%, rgba(110,120,170,.22), transparent 65%)' }} /> : null}
      <div style={{ position: 'absolute', left: o.x, top: o.y, width: W, height: H, opacity: fadeIn, borderRadius: zoomedOut ? 14 * k : 0, overflow: 'hidden', boxShadow: zoomedOut ? `0 ${30 * k}px ${90 * k}px rgba(0,0,0,.6), 0 0 0 ${1 * k}px rgba(255,255,255,.08)` : 'none' }}>
        {p.src ? (
          p.isVideo ? (
            <OffthreadVideo src={p.src} muted startFrom={Math.round(p.vStart * fps)} playbackRate={p.vRate} style={{ width: '100%', height: '100%', objectFit: 'fill' }} />
          ) : (
            <Img src={p.src} style={{ width: '100%', height: '100%', objectFit: 'fill' }} />
          )
        ) : (
          <div style={{ width: '100%', height: '100%', background: '#222' }} />
        )}
        {p.over && p.overRect ? (() => {
          const [rx, ry, rw, rh] = p.overRect.split(/[,，\s]+/).map(Number);
          const u = W / 1920;
          return (
            <div style={{ position: 'absolute', left: rx * u, top: ry * u, width: rw * u, height: rh * u, overflow: 'hidden' }}>
              <Img src={p.over} style={{ position: 'absolute', left: -rx * u, top: -ry * u, width: W, height: H }} />
            </div>
          );
        })() : null}
      </div>

      {/* 压暗 + 高亮框 */}
      {marks.map((m, i) => {
        const inT = interpolate(t, [m.t, m.t + 0.3], [0, 1], { ...C, easing: EO });
        const outT = m.d != null ? interpolate(t, [m.t + m.d - 0.2, m.t + m.d], [1, 0], C) : 1;
        const v = inT * outT;
        if (v <= 0) return null;
        const a = toScreen(m.x, m.y);
        const pad = 6 * k;
        const w = m.w * s * k, h = m.h * s * k;
        const grow = 1 + (1 - inT) * 0.15;
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: a.x - pad, top: a.y - pad, width: w + pad * 2, height: h + pad * 2, borderRadius: 10 * k, border: `${3 * k}px solid ${p.accent}`, opacity: v, transform: `scale(${grow})`, boxShadow: `${p.spot && activeMarks[0] === m ? `0 0 0 ${4000 * k}px rgba(0,0,0,${0.5 * v}),` : ''} 0 0 ${24 * k}px ${p.accent}88` }} />
            {m.label ? (
              <div style={{ position: 'absolute', left: a.x - pad, top: a.y - pad - 52 * k, opacity: v, transform: `translateY(${(1 - inT) * 12 * k}px)`, background: p.accent, color: '#fff', fontWeight: 800, fontSize: 28 * k, padding: `${5 * k}px ${16 * k}px`, borderRadius: 8 * k, whiteSpace: 'nowrap', boxShadow: `0 ${8 * k}px ${20 * k}px rgba(0,0,0,.35)` }}>{m.label}</div>
            ) : null}
          </React.Fragment>
        );
      })}

      {/* 点击波纹 + 鼠标 */}
      {lastClick && ripple < 1 ? (
        <div style={{ position: 'absolute', left: rp.x - 40 * k * ripple, top: rp.y - 40 * k * ripple, width: 80 * k * ripple, height: 80 * k * ripple, borderRadius: '50%', border: `${3 * k}px solid ${p.accent}`, opacity: 1 - ripple }} />
      ) : null}
      {cur.length ? (
        <svg style={{ position: 'absolute', left: cp.x - 4 * k, top: cp.y - 2 * k, width: 38 * k, height: 46 * k, opacity: curVis, transform: `scale(${press})`, transformOrigin: '4px 2px', filter: `drop-shadow(0 ${3 * k}px ${5 * k}px rgba(0,0,0,.5))` }} viewBox="0 0 19 23">
          <path d="M2 1 L2 18 L6.2 14 L9 21 L12 19.8 L9.3 13 L15 13 Z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      ) : null}

      {/* 大字标签（画面坐标） */}
      {pills.map((pl, i) => {
        const inT = interpolate(t, [pl.t, pl.t + 0.35], [0, 1], { ...C, easing: EO });
        const outT = pl.d != null ? interpolate(t, [pl.t + pl.d - 0.25, pl.t + pl.d], [1, 0], C) : interpolate(t, [end - 0.2, end], [1, 1], C);
        const v = inT * outT;
        if (v <= 0) return null;
        const parts = pl.text.split(/(【[^】]*】)/).filter(Boolean);
        return (
          <div key={i} style={{ position: 'absolute', left: `${pl.x ?? 50}%`, top: `${pl.y ?? 22}%`, transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * inT})`, opacity: v, filter: `blur(${(1 - inT) * 10 * k}px)`, background: 'rgba(14,14,18,.88)', color: '#fff', fontSize: 64 * k, fontWeight: 900, padding: `${16 * k}px ${40 * k}px`, borderRadius: 999, whiteSpace: 'nowrap', boxShadow: `0 ${20 * k}px ${50 * k}px rgba(0,0,0,.45)`, border: `${1 * k}px solid rgba(255,255,255,.12)` }}>
            {parts.map((x, j) => (x.startsWith('【') ? <span key={j} style={{ color: p.accent }}>{x.slice(1, -1)}</span> : <span key={j}>{x}</span>))}
          </div>
        );
      })}

      {/* 左上角标 */}
      {p.tag ? (
        <div style={{ position: 'absolute', left: 40 * k, top: 36 * k, display: 'flex', alignItems: 'center', gap: 12 * k, background: 'rgba(14,14,18,.82)', color: '#fff', fontWeight: 800, fontSize: 30 * k, padding: `${8 * k}px ${20 * k}px`, borderRadius: 10 * k, opacity: interpolate(t, [0.1, 0.4], [0, 1], C), border: `${1 * k}px solid rgba(255,255,255,.12)` }}>
          <span style={{ width: 10 * k, height: 10 * k, borderRadius: 5 * k, background: p.accent }} />
          {p.tag}
        </div>
      ) : null}
    </AbsoluteFill>
  );
}
