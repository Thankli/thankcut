import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { player, useStore } from '../store';
import { DEFS, PRESETS, laneOfTrack } from '../effects/registry';
import { fxTrackClashes, tracksOf, projectDuration, type MediaAsset, type TimelineItem, type TrackId } from '../types';
import { DND_MEDIA, DND_PRESET } from './LeftPanel';
import { Copy, ListChecks, Plus, Redo2, Rows3, Scissors, Trash2, Undo2, VolumeX, ZoomIn, ZoomOut } from 'lucide-react';
import { Ic } from './icons';
import { fmtTime } from '../api';
import { clipColor } from './icons';
import { sfxById } from '../sfx';
import { reviewProject } from '../review';

const LABEL_W = 76;
const RULER_H = 24;

const Waveform: React.FC<{ peaks: number[]; from: number; to: number; width: number; height: number; color: string }> = ({ peaks, from, to, width, height, color }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const cw = Math.max(1, Math.min(8000, Math.round(width)));
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, cw, height);
    ctx.fillStyle = color;
    const a = from * 50;
    const b = to * 50;
    const mid = height / 2;
    for (let x = 0; x < cw; x++) {
      const i0 = Math.floor(a + ((b - a) * x) / cw);
      const i1 = Math.max(i0 + 1, Math.floor(a + ((b - a) * (x + 1)) / cw));
      let m = 0;
      for (let i = i0; i < i1 && i < peaks.length; i++) m = Math.max(m, peaks[i]);
      const h = Math.max(1, m * (height - 4));
      ctx.fillRect(x, mid - h / 2, 1, h);
    }
  }, [peaks, from, to, cw, height, color]);
  return <canvas ref={ref} width={cw} height={height} className="wave" />;
};

type DragState = {
  id: string;
  mode: 'move' | 'l' | 'r';
  x0: number;
  orig: TimelineItem;
  maxDur: number;
  snapPoints: number[];
};

export const Timeline: React.FC = () => {
  const project = useStore((s) => s.project);
  const frame = useStore((s) => s.frame);
  const playing = useStore((s) => s.playing);
  const selectedId = useStore((s) => s.selectedId);
  const pxPerSec = useStore((s) => s.pxPerSec);
  const snap = useStore((s) => s.snap);
  const canUndo = useStore((s) => s.past.length > 0);
  const canRedo = useStore((s) => s.future.length > 0);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState | null>(null);

  const fps = project.fps;
  const ppf = pxPerSec / fps;
  const total = projectDuration(project) + fps * 30;
  const W = total * ppf;
  const media = useMemo(() => new Map(project.media.map((m) => [m.id, m])), [project.media]);

  const frameAt = (clientX: number) => {
    const r = content.current!.getBoundingClientRect();
    return Math.max(0, Math.round((clientX - r.left) / ppf));
  };
  const seek = (f: number) => player.ref?.seekTo(Math.max(0, Math.min(projectDuration(useStore.getState().project) - 1, f)));

  // follow playhead while playing
  useEffect(() => {
    const sc = scroller.current;
    if (!sc || !playing) return;
    const x = frame * ppf + LABEL_W;
    if (x > sc.scrollLeft + sc.clientWidth - 40 || x < sc.scrollLeft + LABEL_W) sc.scrollLeft = x - LABEL_W - 40;
  }, [frame, playing, ppf]);

  // ctrl + wheel zoom anchored on mouse
  const pendingScroll = useRef<number | null>(null);
  useEffect(() => {
    const sc = scroller.current;
    if (!sc) return;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const s = useStore.getState();
      const r = content.current!.getBoundingClientRect();
      const sec = (e.clientX - r.left) / s.pxPerSec;
      const nz = Math.max(8, Math.min(400, s.pxPerSec * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
      pendingScroll.current = sec * nz - (e.clientX - sc.getBoundingClientRect().left - LABEL_W);
      s.setZoom(nz);
    };
    sc.addEventListener('wheel', onWheel, { passive: false });
    return () => sc.removeEventListener('wheel', onWheel);
  }, []);
  useLayoutEffect(() => {
    if (pendingScroll.current != null && scroller.current) {
      scroller.current.scrollLeft = Math.max(0, pendingScroll.current);
      pendingScroll.current = null;
    }
  }, [pxPerSec]);

  // ---------- item drag / trim ----------
  const onItemDown = (e: React.PointerEvent, it: TimelineItem) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const s = useStore.getState();
    s.select(it.id);
    // show the clicked item in the preview: jump into it if the playhead is elsewhere
    if (!s.playing && (s.frame < it.start || s.frame >= it.start + it.duration)) {
      player.ref?.seekTo(it.start + Math.min(Math.round(0.5 * fps), Math.floor(it.duration / 2)));
    }
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const edge = Math.min(8, r.width / 4);
    const mode: DragState['mode'] = e.clientX - r.left < edge ? 'l' : r.right - e.clientX < edge ? 'r' : 'move';
    const m = it.props.mediaId ? media.get(it.props.mediaId) : undefined;
    const maxDur = (it.type === 'clip' || it.type === 'audioClip') && m && m.kind !== 'image' ? Math.round(m.duration * fps) : Infinity;
    const snapPoints = [0, s.frame, ...s.project.items.filter((o) => o.id !== it.id).flatMap((o) => [o.start, o.start + o.duration])];
    drag.current = { id: it.id, mode, x0: e.clientX, orig: it, maxDur, snapPoints };
    let checkpointed = false;

    const move = (ev: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dxPx = ev.clientX - d.x0;
      if (!checkpointed) {
        if (Math.abs(dxPx) < 3 && d.mode === 'move' && Math.abs(ev.movementY) < 3) return;
        useStore.getState().checkpoint();
        checkpointed = true;
      }
      const dx = Math.round(dxPx / ppf);
      const thr = 8 / ppf;
      const snapTo = (f: number) => {
        if (!useStore.getState().snap || ev.altKey) return null;
        let best: number | null = null;
        for (const p of d.snapPoints) if (Math.abs(p - f) <= thr && (best == null || Math.abs(p - f) < Math.abs(best - f))) best = p;
        return best;
      };
      const o = d.orig;
      const trim0 = o.props.trimStart ?? 0;
      let patch: Partial<TimelineItem> = {};
      if (d.mode === 'move') {
        let start = Math.max(0, o.start + dx);
        const s1 = snapTo(start);
        const s2 = snapTo(start + o.duration);
        if (s1 != null && (s2 == null || Math.abs(s1 - start) <= Math.abs(s2 - start - o.duration))) start = s1;
        else if (s2 != null) start = s2 - o.duration;
        patch.start = Math.max(0, start);
        // change lane if hovering another compatible track
        const under = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-track]') as HTMLElement | null;
        const t = under?.dataset.track as TrackId | undefined;
        if (t && laneOfTrack(t) === laneOfTrack(o.track)) patch.track = t;
        else if (t && o.type === 'audioClip' && t === 'audio') patch.track = t;
      } else if (d.mode === 'l') {
        const end = o.start + o.duration;
        const minStart = Number.isFinite(d.maxDur) ? Math.max(0, o.start - trim0) : 0;
        let start = Math.min(end - 1, Math.max(minStart, o.start + dx));
        const sn = snapTo(start);
        if (sn != null && sn < end && sn >= minStart) start = sn;
        patch = { start, duration: end - start };
        if (o.props.trimStart != null) patch.props = { ...o.props, trimStart: trim0 + (start - o.start) };
      } else {
        let end = o.start + Math.max(1, o.duration + dx);
        const sn = snapTo(end);
        if (sn != null && sn > o.start) end = sn;
        patch = { duration: Math.min(end - o.start, d.maxDur - trim0) };
      }
      useStore.getState().changeQuiet((p) => ({ ...p, items: p.items.map((i) => (i.id === d.id ? { ...i, ...patch } : i)) }));
    };
    const up = () => {
      drag.current = null;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  // ---------- scrubbing ----------
  const onScrubDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    player.ref?.pause();
    // the playhead snaps to clip edges: a clip's start, and its last frame (so the preview still
    // shows that clip, not what comes after it). Same switch as clip dragging; Alt turns it off.
    const items = useStore.getState().project.items;
    const total = projectDuration(useStore.getState().project);
    const points = [0, Math.max(0, total - 1), ...items.flatMap((i) => [i.start, Math.max(i.start, i.start + i.duration - 1)])];
    const at = (ev: { clientX: number; altKey: boolean }) => {
      const f = frameAt(ev.clientX);
      if (!useStore.getState().snap || ev.altKey) return f;
      const thr = 8 / ppf;
      let best: number | null = null;
      for (const p of points) if (Math.abs(p - f) <= thr && (best == null || Math.abs(p - f) < Math.abs(best - f))) best = p;
      return best ?? f;
    };
    seek(at(e));
    if (!(e.target as HTMLElement).closest('.ruler')) useStore.getState().select(null);
    const move = (ev: PointerEvent) => seek(at(ev));
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  // ---------- drops ----------
  const onDragOver = (e: React.DragEvent) => {
    if (e.dataTransfer.types.includes(DND_PRESET) || e.dataTransfer.types.includes(DND_MEDIA)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    }
  };
  const onDrop = (e: React.DragEvent, track: TrackId) => {
    e.preventDefault();
    const f = frameAt(e.clientX);
    const s = useStore.getState();
    const presetId = e.dataTransfer.getData(DND_PRESET);
    const mediaId = e.dataTransfer.getData(DND_MEDIA);
    if (presetId) {
      const p = PRESETS.find((x) => x.id === presetId);
      if (p) s.addPreset(p, track, f);
    } else if (mediaId) {
      const m = s.project.media.find((x) => x.id === mediaId);
      if (m) s.addMediaToTimeline(m, track, f);
    }
  };

  // ---------- ruler ticks ----------
  const steps = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
  const step = steps.find((s) => s * pxPerSec >= 70) ?? 600;
  const ticks: number[] = [];
  for (let t = 0; t * fps < total && ticks.length < 4000; t += step) ticks.push(t);
  const tickLabel = (t: number) => {
    const m = Math.floor(t / 60);
    const s = t - m * 60;
    return step < 1 ? `${m}:${s.toFixed(1).padStart(4, '0')}` : `${m}:${String(Math.round(s)).padStart(2, '0')}`;
  };

  const label = (it: TimelineItem, m?: MediaAsset) => {
    if (it.type === 'subtitle') return it.props.text;
    if (it.type === 'sfx') return sfxById(it.props.sound)?.label ?? '音效';
    if (it.type === 'clip' || it.type === 'audioClip') return m?.name ?? '（素材丢失）';
    const preset = PRESETS.find((p) => p.type === it.type);
    const base = DEFS[it.type]?.label ?? it.type;
    if (it.type === 'image') return `${base} · ${m?.name ?? '未选图片'}`;
    if (it.type === 'text') return `${base} · ${String(it.props.text ?? '').replace(/[【】]/g, '')}`;
    if (it.props.title) return `${base} · ${it.props.title}`;
    return preset && DEFS[it.type] ? base : it.type;
  };

  const s = useStore.getState;
  const sel = project.items.find((i) => i.id === selectedId);
  const tracks = tracksOf(project);
  const clashes = fxTrackClashes(project.items);
  const severe = useMemo(() => reviewProject(project).issues.filter((i) => i.level === 'severe').length, [project]);

  return (
    <div className="panel timeline">
      <div className="tl-toolbar">
        <button onClick={() => s().undo()} disabled={!canUndo} title="撤销 Ctrl+Z"><Ic i={Undo2} />撤销</button>
        <button onClick={() => s().redo()} disabled={!canRedo} title="重做 Ctrl+Y"><Ic i={Redo2} />重做</button>
        <span className="sep" />
        <button onClick={() => s().splitAtPlayhead()} title="在播放头处切开（选中的片段，或视频/音频轨）  S"><Ic i={Scissors} />切开</button>
        <button onClick={() => sel && s().duplicate(sel.id)} disabled={!sel}><Ic i={Copy} />复制</button>
        <button onClick={() => sel && s().removeItem(sel.id)} disabled={!sel}><Ic i={Trash2} />删除</button>
        <span className="sep" />
        <button onClick={() => s().addFxTrack()} title="在最上面加一条空的动效轨"><Ic i={Plus} />动效轨</button>
        <button
          className={clashes ? 'warn' : ''}
          onClick={() => {
            const n = s().tidyFxTracks();
            s().setToast(n ? `已把 ${n} 个重叠的动效分到单独的轨道（画面效果不变）` : '轨道已经很整齐了，去掉了没用的空轨');
          }}
          title="把同一条轨道上时间重叠的动效分到不同轨道，并去掉多余的空轨；不改变画面效果"
        >
          <Ic i={Rows3} />整理轨道{clashes ? `（${clashes} 处重叠）` : ''}
        </button>
        <button className={severe ? 'warn' : ''} onClick={() => useStore.setState({ editorPanel: true })} title="剪辑师检查：画面空着 / 太久不变 / 太挤 / 强调太密 / 图片重复或太小 …（和顶栏的「剪辑师」是同一个面板）">
          <Ic i={ListChecks} />剪辑师检查{severe ? `（${severe} 个严重）` : ''}
        </button>

        <span className="sep" />
        <label className="check" title="拖动片段或播放头时吸附到边缘；按住 Alt 临时关闭">
          <input type="checkbox" checked={snap} onChange={(e) => s().setSnap(e.target.checked)} /> 吸附
        </label>
        <div style={{ flex: 1 }} />
        <button className="icon" title="缩小时间轴" onClick={() => s().setZoom(pxPerSec / 1.4)}><Ic i={ZoomOut} /></button>
        <input type="range" min={8} max={400} value={pxPerSec} onChange={(e) => s().setZoom(Number(e.target.value))} style={{ width: 120 }} />
        <button className="icon" title="放大时间轴" onClick={() => s().setZoom(pxPerSec * 1.4)}><Ic i={ZoomIn} /></button>
        <button
          onClick={() => {
            const sc = scroller.current;
            if (!sc) return;
            s().setZoom((sc.clientWidth - LABEL_W - 40) / (projectDuration(project) / fps));
            sc.scrollLeft = 0;
          }}
        >
          适应
        </button>
      </div>

      <div className="tl-scroll" ref={scroller}>
        <div className="tl-inner" style={{ width: W + LABEL_W }}>
          <div className="tl-row ruler-row" style={{ height: RULER_H }}>
            <div className="tl-label corner" />
            <div className="ruler" ref={content} style={{ width: W }} onPointerDown={onScrubDown}>
              {ticks.map((t) => (
                <div key={t} className="tick" style={{ left: t * pxPerSec }}>
                  <span>{tickLabel(t)}</span>
                </div>
              ))}
            </div>
          </div>

          {tracks.map((tr) => (
            <div key={tr.id} className="tl-row" style={{ height: tr.height }}>
              <div className="tl-label" title={tr.hint}>{tr.label}{tr.hint ? <span className="tl-hint">?</span> : null}</div>
              <div
                className={`lane lane-${laneOfTrack(tr.id)}`}
                data-track={tr.id}
                style={{ width: W }}
                onPointerDown={onScrubDown}
                onDragOver={onDragOver}
                onDrop={(e) => onDrop(e, tr.id)}
              >
                {project.items
                  .filter((i) => i.track === tr.id)
                  .map((it) => {
                    const m = it.props.mediaId ? media.get(it.props.mediaId) : undefined;
                    const def = DEFS[it.type];
                    const w = Math.max(2, it.duration * ppf);
                    const trim = (it.props.trimStart ?? 0) / fps;
                    return (
                      <div
                        key={it.id}
                        className={`item ${selectedId === it.id ? 'sel' : ''} t-${it.type}`}
                        style={{ left: it.start * ppf, width: w, background: clipColor(it.type) }}
                        onPointerDown={(e) => onItemDown(e, it)}
                        title={label(it, m)}
                      >
                        {m?.peaks?.length && (it.type === 'clip' || it.type === 'audioClip') ? (
                          <Waveform peaks={m.peaks} from={trim} to={trim + it.duration / fps} width={w} height={tr.height - 2} color="rgba(255,255,255,0.35)" />
                        ) : null}
                        {m?.kind === 'image' && it.type === 'clip' ? <img className="item-thumb" src={m.src} /> : null}
                        <span className="item-label">{label(it, m)}</span>
                        {it.props.muted ? <span className="item-badge"><Ic i={VolumeX} s={12} /></span> : null}
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}

          <div className="playhead" style={{ left: LABEL_W + frame * ppf }}>
            <div className="ph-head">{fmtTime(frame, fps)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
