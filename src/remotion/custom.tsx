// Renders a custom effect (a Remotion component from the custom-effects/ folder).
// The component is drawn full-frame; the workbench adds position / scale / opacity on top,
// turns image fields (media ids) into urls, and catches errors so one broken component
// can't take down the whole preview or render.
import React from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { CUSTOM_COMPONENTS } from '../custom/components.gen';
import { CUSTOM_META } from '../custom/meta.gen';
import { DEFS } from '../effects/registry';
import type { TimelineItem } from '../types';

const ErrorBox: React.FC<{ label: string; error: string }> = ({ label, error }) => (
  <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ background: 'rgba(200,30,30,0.9)', color: '#fff', padding: '18px 26px', borderRadius: 12, fontSize: 26, maxWidth: '70%', fontFamily: 'sans-serif' }}>
      自定义动效「{label}」出错：{error}
    </div>
  </AbsoluteFill>
);

class Boundary extends React.Component<{ label: string; children: React.ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: unknown) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
  render() {
    return this.state.error ? <ErrorBox label={this.props.label} error={this.state.error} /> : this.props.children;
  }
}

export const CustomFx: React.FC<{ item: TimelineItem; url: (id: string) => string | null }> = ({ item, url }) => {
  const { width, height } = useVideoConfig();
  const def = DEFS[item.type];
  const C = CUSTOM_COMPONENTS[item.type];
  // video clips (custom-effects/clips/) are not registered as effects: fall back to their scanned meta
  const meta = CUSTOM_META.find((m) => m.type === item.type);
  const fields = def?.fields ?? meta?.fields ?? [];
  const label = def?.label ?? meta?.label ?? item.type;
  if (!C) return <ErrorBox label={label} error="找不到组件文件（可能被删除、改名或代码有错误）" />;
  const { x = 50, y = 50, scale = 1, opacity = 1, ...rest } = item.props;
  const props: Record<string, any> = { ...rest, durationInFrames: item.duration };
  for (const f of fields) if (f.kind === 'image') props[f.key] = rest[f.key] ? url(rest[f.key]) : null;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${((Number(x) - 50) / 100) * width}px, ${((Number(y) - 50) / 100) * height}px) scale(${scale})`,
        opacity,
      }}
    >
      <Boundary label={label}>
        <C {...props} />
      </Boundary>
    </AbsoluteFill>
  );
};
