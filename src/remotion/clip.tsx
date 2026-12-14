// "Clip" composition: renders one Remotion component from custom-effects/clips/ full-frame,
// so it can be exported as a standalone video file and used like any imported footage.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CustomFx } from './custom';
import type { TimelineItem } from '../types';

export interface ClipProps {
  type: string;
  props: Record<string, any>;
  seconds: number;
  fps: number;
  width: number;
  height: number;
  /** background colour; ignored when transparent */
  background: string;
  transparent: boolean;
  /** media id -> url, for image fields */
  media: Record<string, string>;
}

export const ClipComp: React.FC<ClipProps> = ({ type, props, seconds, fps, background, transparent, media }) => {
  const item: TimelineItem = { id: 'clip', track: 'fx1', type, start: 0, duration: Math.max(1, Math.round(seconds * fps)), props };
  return (
    <AbsoluteFill style={{ background: transparent ? 'transparent' : background }}>
      <CustomFx item={item} url={(id) => media[id] ?? null} />
    </AbsoluteFill>
  );
};
