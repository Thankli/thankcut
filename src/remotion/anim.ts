import { Easing, interpolate, spring } from 'remotion';

export const EASE = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0→1 over [start, start+len] with easing */
export const prog = (frame: number, start: number, len: number, ease = EASE_OUT) =>
  len <= 0 ? 1 : interpolate(frame, [start, start + len], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

/** returns enter (0→1) and exit (1→0) amounts for an item of `duration` frames */
export const enterExit = (frame: number, duration: number, fps: number, enterSec = 0.45, exitSec = 0.3) => {
  const ef = Math.min(Math.round(enterSec * fps), Math.floor(duration / 2));
  const xf = Math.min(Math.round(exitSec * fps), Math.floor(duration / 3));
  return {
    enter: prog(frame, 0, ef),
    exit: 1 - prog(frame, duration - xf, xf, EASE),
  };
};

export const pop = (frame: number, fps: number, delay = 0) =>
  spring({ frame: frame - delay, fps, config: { damping: 11, stiffness: 140, mass: 0.7 } });

export const bounce = (frame: number, fps: number, delay = 0) =>
  spring({ frame: frame - delay, fps, config: { damping: 8, stiffness: 120, mass: 0.8 } });

/** deterministic pseudo random 0..1 */
export const rand = (seed: string, n: number) => {
  let h = 2166136261;
  const s = seed + ':' + n;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
};

export const parseRows = (data: string): string[][] =>
  String(data ?? '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split(/[,，\t]/).map((c) => c.trim()));

export const fmt = (v: number, decimals = 0) =>
  v.toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export const FONT = '"HarmonyOS Sans SC","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
