import React from 'react';
import { Composition } from 'remotion';
import { Main } from './Main';
import { ClipComp, type ClipProps } from './clip';
import { emptyProject } from '../defaults';
import { dims, projectDuration, type CompositionProps } from '../types';

export const Root: React.FC = () => (
  <>
  <Composition
    id="Clip"
    component={ClipComp as React.FC<any>}
    durationInFrames={150}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{ type: '', props: {}, seconds: 5, fps: 30, width: 1920, height: 1080, background: '#ffffff', transparent: false, media: {} } satisfies ClipProps}
    calculateMetadata={({ props }) => {
      const c = props as unknown as ClipProps;
      return { durationInFrames: Math.max(1, Math.round(c.seconds * c.fps)), fps: c.fps, width: c.width, height: c.height };
    }}
  />
  <Composition
    id="Main"
    component={Main as React.FC<any>}
    durationInFrames={150}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{ project: emptyProject(), mediaBase: '' } satisfies CompositionProps}
    calculateMetadata={({ props }) => {
      const p = (props as unknown as CompositionProps).project;
      return { durationInFrames: projectDuration(p), fps: p.fps, ...dims(p) };
    }}
  />
  </>
);
