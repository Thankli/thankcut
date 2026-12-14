import React, { useEffect, useMemo, useRef } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { Main } from '../remotion/Main';
import { player, useStore } from '../store';
import { FX_ONLY_LAYERS, dims, projectDuration } from '../types';
import { fmtTime } from '../api';
import { EditOverlay } from './EditOverlay';
import { ChevronLeft, ChevronRight, Pause, Play, SkipBack } from 'lucide-react';
import { Ic } from './icons';

export const Preview: React.FC = () => {
  const project = useStore((s) => s.project);
  const frame = useStore((s) => s.frame);
  const playing = useStore((s) => s.playing);
  const ref = useRef<PlayerRef>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { width, height } = dims(project);
  const duration = projectDuration(project);
  const fxOnly = useStore((s) => s.previewFxOnly);
  const inputProps = useMemo(() => ({ project, mediaBase: '', layers: fxOnly ? FX_ONLY_LAYERS : undefined }), [project, fxOnly]);

  useEffect(() => {
    const p = ref.current;
    player.ref = p;
    if (!p) return;
    const onFrame = (e: { detail: { frame: number } }) => useStore.getState().setFrame(e.detail.frame);
    const onPlay = () => useStore.getState().setPlaying(true);
    const onPause = () => useStore.getState().setPlaying(false);
    p.addEventListener('frameupdate', onFrame);
    p.addEventListener('seeked', onFrame);
    p.addEventListener('play', onPlay);
    p.addEventListener('pause', onPause);
    p.addEventListener('ended', onPause);
    return () => {
      p.removeEventListener('frameupdate', onFrame);
      p.removeEventListener('seeked', onFrame);
      p.removeEventListener('play', onPlay);
      p.removeEventListener('pause', onPause);
      p.removeEventListener('ended', onPause);
    };
  }, [width, height]);

  const step = (d: number) => {
    ref.current?.pause();
    ref.current?.seekTo(Math.max(0, Math.min(duration - 1, frame + d)));
  };

  return (
    <div className="panel preview">
      <div className="stage">
        <div ref={wrapRef} className={`player-wrap ${fxOnly ? 'checker' : ''}`} style={{ aspectRatio: `${width} / ${height}`, ['--ar' as any]: width / height }}>
          <Player
            key={`${width}x${height}`}
            ref={ref}
            component={Main}
            inputProps={inputProps}
            durationInFrames={duration}
            fps={project.fps}
            compositionWidth={width}
            compositionHeight={height}
            style={{ width: '100%', height: '100%' }}
            acknowledgeRemotionLicense
            clickToPlay={false}
            spaceKeyToPlayOrPause={false}
            numberOfSharedAudioTags={8}
          />
          <EditOverlay wrapRef={wrapRef} />
        </div>
      </div>
      <div className="transport">
        <button onClick={() => ref.current?.seekTo(0)} title="回到开头 (Home)"><Ic i={SkipBack} /></button>
        <button onClick={() => step(-1)} title="上一帧 (←)"><Ic i={ChevronLeft} /></button>
        <button className="play" onClick={() => ref.current?.toggle()} title="播放/暂停 (空格)">
          {playing ? <Ic i={Pause} /> : <Ic i={Play} />}
        </button>
        <button onClick={() => step(1)} title="下一帧 (→)"><Ic i={ChevronRight} /></button>
        <span className="time">
          {fmtTime(frame, project.fps)} <span className="muted">/ {fmtTime(duration, project.fps)}</span>
        </span>
        <label className="check fx-only" title="只显示透明导出时会包含的动效层，棋盘格代表透明">
          <input type="checkbox" checked={fxOnly} onChange={(e) => useStore.setState({ previewFxOnly: e.target.checked })} /> 透明预览
        </label>
      </div>
    </div>
  );
};
