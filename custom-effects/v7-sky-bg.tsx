import React from 'react';
import { AbsoluteFill, Img } from 'remotion';

export const meta = {
  name: 'v7·真实高清天空日落背景图',
  icon: '🌅',
  seconds: 60,
  fields: [
    { key: 'image', label: '天空背景图(sky-bg.jpg)', type: 'image' },
  ],
};

export default function V7SkyBg({ image = null }: any) {
  return (
    <AbsoluteFill style={{ background: '#0A1C3C', overflow: 'hidden' }}>
      {image ? (
        <Img
          src={image}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'fill',
            display: 'block',
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
}
