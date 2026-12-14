// Demo cut (temporary tool): the screen recording with smooth sub-pixel camera moves and speed-up.
import React from 'react';
import { AbsoluteFill, Composition, OffthreadVideo, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from 'remotion';

const FPS = 30;
const W = 1920;
const H = 1080;

// source segments [start, end, speed] and camera keyframes [source s, zoom, cx, cy], from the recording marks
import { KEYS, SEGS } from './cut-config';

const outT = (s: number) => {
  let acc = 0;
  for (const [a, b, sp] of SEGS) {
    if (s <= b) return acc + Math.max(0, s - a) / sp;
    acc += (b - a) / sp;
  }
  return acc;
};
const TOTAL = SEGS.reduce((m, [a, b, sp]) => m + (b - a) / sp, 0);

const K = KEYS.map(([s, z, x, y]) => [outT(s), z, x, y] as [number, number, number, number]);

const smooth = (p: number) => p * p * (3 - 2 * p);
const camAt = (t: number) => {
  if (t <= K[0][0]) return K[0].slice(1) as number[];
  for (let i = 0; i < K.length - 1; i++) {
    const [t0, ...a] = K[i];
    const [t1, ...b] = K[i + 1];
    if (t <= t1) {
      const p = smooth(Math.min(1, Math.max(0, (t - t0) / Math.max(1e-6, t1 - t0))));
      return a.map((v, k) => v + (b[k] - v) * p);
    }
  }
  return K[K.length - 1].slice(1) as number[];
};

const Cut: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [z, cx0, cy0] = camAt(t);
  // keep the frame filled: the centre can't come closer to an edge than half the visible area
  const cx = Math.min(1 - 0.5 / z, Math.max(0.5 / z, cx0));
  const cy = Math.min(1 - 0.5 / z, Math.max(0.5 / z, cy0));
  const fadeOut = interpolate(frame, [TOTAL * FPS - 15, TOTAL * FPS], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  let from = 0;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${W / 2}px, ${H / 2}px) scale(${z}) translate(${-cx * W}px, ${-cy * H}px)` }}>
          {SEGS.map(([a, b, sp], i) => {
            const len = Math.round(((b - a) / sp) * FPS);
            const seq = (
              <Sequence key={i} from={from} durationInFrames={len} layout="none">
                <OffthreadVideo src={staticFile('screen-hi.mp4')} trimBefore={Math.round(a * FPS)} playbackRate={sp} muted style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }} />
              </Sequence>
            );
            from += len;
            return seq;
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Root: React.FC = () => <Composition id="DemoCut" component={Cut} durationInFrames={Math.round(TOTAL * FPS)} fps={FPS} width={W} height={H} />;
registerRoot(Root);
