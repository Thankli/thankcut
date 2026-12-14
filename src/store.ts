import { create } from 'zustand';
import type { PlayerRef } from '@remotion/player';
import { freeFxTrack, fxIndex, fxTrackCount, MAX_FX_TRACKS, spreadFxTracks, type MediaAsset, type Project, type TimelineItem, type TrackId } from './types';
import { emptyProject } from './defaults';
import { DEFS, PRESETS, laneOfTrack, type Preset } from './effects/registry';
import { api, type Job, type PackageResult, type RenderResult } from './api';

export const uid = () => Math.random().toString(36).slice(2, 10);

export const player: { ref: PlayerRef | null } = { ref: null };

let activeExportPollId: string | null = null;

interface State {
  project: Project;
  loaded: boolean;
  selectedId: string | null;
  frame: number;
  playing: boolean;
  pxPerSec: number;
  snap: boolean;
  past: Project[];
  future: Project[];
  lastCommitKey: string | null;
  lastCommitAt: number;
  saveState: 'saved' | 'saving' | 'dirty' | 'error';
  toast: string | null;
  mediaHint: string | null;
  /** export dialog: null = closed; `only` = pre-select these fx items */
  exportDialog: null | { only?: string[] };
  /** absolute exports directory from server */
  exportsDir: string;
  /** active or most recently completed export job (render or package) */
  exportJob: Job<RenderResult | PackageResult> | null;
  syncExportInfo: () => Promise<void>;
  trackExportJob: (jobId: string, seed?: Partial<Job<RenderResult | PackageResult>>) => void;
  clearExportJob: () => void;
  /** preview only the layers a transparent export would contain */
  previewFxOnly: boolean;
  /** project.json changed on disk (e.g. by an AI agent) while there were unsaved local edits */
  externalConflict: boolean;
  /** copy-prompt / plugin dialog: false = closed */
  aiDialog: boolean | 'plugin';
  /** 剪辑师 on/off for the AI (remembered in this browser) */
  editorOn: boolean;
  setEditorOn: (v: boolean) => void;
  /** 剪辑师 panel open */
  editorPanel: boolean;
  /** the built-in AI panel has a job running */
  aiRunning: boolean;
  leftTab: 'media' | 'fx' | 'sound' | 'ai';
  /** text to put into the AI input (set by "让 AI 改这个" / "做成视频" buttons); autoSend sends it immediately */
  aiDraft: { text: string; autoSend?: boolean } | null;
  /** replace the project with a version changed outside the UI; undo goes back to ours */
  loadExternal: (p: Project) => void;

  load: (p: Project | null) => void;
  /** change project; pushes undo history unless `key` matches the last commit within 1s (for slider drags / typing) */
  change: (fn: (p: Project) => Project, key?: string) => void;
  /** change without history (used while dragging, after a manual checkpoint) */
  changeQuiet: (fn: (p: Project) => Project) => void;
  checkpoint: () => void;
  undo: () => void;
  redo: () => void;

  select: (id: string | null) => void;
  setFrame: (f: number) => void;
  setPlaying: (b: boolean) => void;
  setZoom: (z: number) => void;
  setSnap: (b: boolean) => void;
  setToast: (t: string | null) => void;

  addMedia: (m: MediaAsset[]) => void;
  removeMedia: (id: string) => void;
  addItem: (it: Omit<TimelineItem, 'id'>) => string;
  addPreset: (preset: Preset, track: TrackId | null, start: number) => void;
  addMediaToTimeline: (m: MediaAsset, track: TrackId | null, start: number) => void;
  updateItem: (id: string, patch: Partial<TimelineItem>, key?: string) => void;
  updateProps: (id: string, patch: Record<string, any>, key?: string) => void;
  removeItem: (id: string) => void;
  duplicate: (id: string) => void;
  splitAtPlayhead: () => void;
  /** add an empty effect track on top */
  addFxTrack: () => void;
  /** spread overlapping effects onto their own tracks and drop unused empty tracks */
  tidyFxTracks: () => number;
}

/** first fx track with free space at [start, start+dur); a new track is added on top when all are busy */
const freeFxLane = (p: Project, start: number, dur: number): TrackId => freeFxTrack(p.items, start, dur);

export const lastFrameOf = (p: Project, track: TrackId) =>
  p.items.filter((i) => i.track === track).reduce((m, i) => Math.max(m, i.start + i.duration), 0);

export const useStore = create<State>((set, get) => ({
  project: emptyProject(),
  loaded: false,
  selectedId: null,
  frame: 0,
  playing: false,
  pxPerSec: 60,
  snap: true,
  past: [],
  future: [],
  lastCommitKey: null,
  lastCommitAt: 0,
  saveState: 'saved',
  toast: null,
  mediaHint: null,
  exportDialog: null,
  exportsDir: '',
  exportJob: null,
  syncExportInfo: async () => {
    try {
      const info = await api.exportInfo();
      const cur = get().exportJob;
      set({
        exportsDir: info.exportsDir || get().exportsDir,
        ...(info.activeJob ? { exportJob: info.activeJob } : cur?.status === 'running' && info.lastJob ? { exportJob: info.lastJob } : {}),
      });
      if (info.activeJob?.id && info.activeJob.status === 'running') {
        get().trackExportJob(info.activeJob.id, info.activeJob);
      }
    } catch {}
  },
  trackExportJob: (jobId, seed) => {
    if (seed) {
      set((s) => ({
        exportsDir: seed.exportsDir || s.exportsDir,
        exportJob: {
          id: jobId,
          kind: seed.kind ?? 'render',
          status: seed.status ?? 'running',
          progress: seed.progress ?? 0,
          message: seed.message ?? '准备导出…',
          outputPath: seed.outputPath ?? null,
          exportsDir: seed.exportsDir ?? s.exportsDir,
          label: seed.label ?? '',
          startedAt: seed.startedAt ?? Date.now(),
          finishedAt: seed.finishedAt ?? null,
          result: seed.result ?? null,
          error: seed.error ?? null,
        },
      }));
    }
    if (activeExportPollId === jobId) return;
    activeExportPollId = jobId;
    (async () => {
      try {
        for (;;) {
          if (activeExportPollId !== jobId) return;
          const j = await api.job<RenderResult | PackageResult>(jobId);
          set((s) => ({
            exportsDir: j.exportsDir || s.exportsDir,
            exportJob: j,
          }));
          if (j.status !== 'running') {
            if (!get().exportDialog) {
              const out =
                j.status === 'done'
                  ? (j.result as RenderResult)?.file || (j.result as PackageResult)?.dir || j.outputPath || ''
                  : '';
              get().setToast(
                j.status === 'done'
                  ? `导出完成：${out || '请点击顶部「导出完成」查看'}`
                  : `导出失败：${j.error || '未知错误'}`,
              );
            }
            return;
          }
          await new Promise((r) => setTimeout(r, 650));
        }
      } catch (e: any) {
        if (activeExportPollId === jobId) {
          set((s) => ({
            exportJob: s.exportJob?.id === jobId
              ? { ...s.exportJob, status: 'error', error: e?.message || '查询导出状态失败' }
              : s.exportJob,
          }));
        }
      } finally {
        if (activeExportPollId === jobId) activeExportPollId = null;
      }
    })();
  },
  clearExportJob: () => {
    const cur = get().exportJob;
    if (cur?.status === 'running') return;
    set({ exportJob: null });
  },
  previewFxOnly: false,
  externalConflict: false,
  aiDialog: false,
  editorOn: (() => {
    try {
      return localStorage.getItem('aiEditor') !== 'off';
    } catch {
      return true;
    }
  })(),
  setEditorOn: (v) => {
    try {
      localStorage.setItem('aiEditor', v ? 'on' : 'off');
    } catch {}
    set({ editorOn: v });
  },
  editorPanel: false,
  aiRunning: false,
  leftTab: 'media',
  aiDraft: null,
  loadExternal: (p) =>
    set((s) => ({
      project: { ...emptyProject(), ...p },
      past: [...s.past.slice(-99), s.project],
      future: [],
      saveState: 'saved',
      externalConflict: false,
      lastCommitKey: null,
      selectedId: p.items?.some((i) => i.id === s.selectedId) ? s.selectedId : null,
    })),

  load: (p) => set({ project: p ? { ...emptyProject(), ...p } : emptyProject(), loaded: true, past: [], future: [] }),

  change: (fn, key) => {
    const s = get();
    const now = Date.now();
    const coalesce = key && key === s.lastCommitKey && now - s.lastCommitAt < 1000;
    set({
      past: coalesce ? s.past : [...s.past.slice(-99), s.project],
      future: [],
      project: fn(s.project),
      lastCommitKey: key ?? null,
      lastCommitAt: now,
      saveState: 'dirty',
    });
  },
  changeQuiet: (fn) => set((s) => ({ project: fn(s.project), saveState: 'dirty' })),
  checkpoint: () => set((s) => ({ past: [...s.past.slice(-99), s.project], future: [], lastCommitKey: null })),
  undo: () => {
    const s = get();
    if (!s.past.length) return;
    set({ project: s.past[s.past.length - 1], past: s.past.slice(0, -1), future: [s.project, ...s.future], saveState: 'dirty', lastCommitKey: null });
  },
  redo: () => {
    const s = get();
    if (!s.future.length) return;
    set({ project: s.future[0], future: s.future.slice(1), past: [...s.past, s.project], saveState: 'dirty', lastCommitKey: null });
  },

  select: (id) => set({ selectedId: id }),
  setFrame: (f) => set({ frame: f }),
  setPlaying: (b) => set({ playing: b }),
  setZoom: (z) => set({ pxPerSec: Math.max(8, Math.min(400, z)) }),
  setSnap: (b) => set({ snap: b }),
  setToast: (t) => set({ toast: t }),

  addMedia: (m) => get().change((p) => ({ ...p, media: [...p.media, ...m] })),
  removeMedia: (id) =>
    get().change((p) => ({
      ...p,
      media: p.media.filter((m) => m.id !== id),
      items: p.items.filter((i) => i.props.mediaId !== id),
    })),

  addItem: (it) => {
    const id = uid();
    get().change((p) => ({ ...p, items: [...p.items, { ...it, id }] }));
    set({ selectedId: id });
    return id;
  },

  addPreset: (preset, track, start) => {
    const p = get().project;
    const def = DEFS[preset.type];
    const dur = Math.max(1, Math.round(preset.seconds * p.fps));
    let t: TrackId;
    if (def.lane === 'camera') t = 'camera';
    else if (def.lane === 'sfx') {
      t = track && laneOfTrack(track) === 'sfx' ? track : (['sfx1', 'sfx2'] as TrackId[]).find((x) => !p.items.some((i) => i.track === x && i.start < start + dur && start < i.start + i.duration)) ?? 'sfx2';
    } else if (track && laneOfTrack(track) === 'fx') t = track;
    else t = freeFxLane(p, start, dur);
    const props = { ...preset.props };
    // auto-fill an image for image presets
    if (preset.type === 'image' && !props.mediaId) {
      const sel = p.media.find((m) => m.id === get().mediaHint) ?? p.media.find((m) => m.kind === 'image');
      if (sel && sel.kind === 'image') props.mediaId = sel.id;
    }
    get().addItem({ track: t, type: preset.type, start: Math.max(0, Math.round(start)), duration: dur, props });
  },

  addMediaToTimeline: (m, track, start) => {
    const p = get().project;
    const fps = p.fps;
    start = Math.max(0, Math.round(start));
    // images / videos dropped on an effect lane or the background lane become freely placed overlays
    if (track && laneOfTrack(track) === 'fx' && m.kind !== 'audio') {
      const preset = PRESETS.find((x) => x.id === (track === 'bg' ? 'img-full' : 'img-pop'))!;
      const duration = m.kind === 'video' ? Math.max(1, Math.round(m.duration * fps)) : Math.round((track === 'bg' ? 6 : 4) * fps);
      get().addItem({ track, type: 'image', start, duration, props: { ...preset.props, mediaId: m.id, ...(m.kind === 'video' ? { trimStart: 0, volume: 0, float: false } : {}) } });
      return;
    }
    if (m.kind === 'image') {
      get().addItem({ track: 'video', type: 'clip', start, duration: Math.round(5 * fps), props: { mediaId: m.id, trimStart: 0, volume: 1, fit: 'cover' } });
      return;
    }
    const dur = Math.max(1, Math.round(m.duration * fps));
    if (track === 'music') {
      get().addItem({ track: 'music', type: 'audioClip', start, duration: dur, props: { mediaId: m.id, trimStart: 0, volume: 0.4, fadeIn: 1, fadeOut: 2, duck: true, duckLevel: 0.3 } });
      return;
    }
    if (m.kind === 'audio' || track === 'audio') {
      get().addItem({ track: 'audio', type: 'audioClip', start, duration: dur, props: { mediaId: m.id, trimStart: 0, volume: 1 } });
    } else {
      get().addItem({ track: 'video', type: 'clip', start, duration: dur, props: { mediaId: m.id, trimStart: 0, volume: 1, fit: 'cover' } });
    }
  },

  updateItem: (id, patch, key) =>
    get().change((p) => ({ ...p, items: p.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }), key),
  updateProps: (id, patch, key) =>
    get().change((p) => ({ ...p, items: p.items.map((i) => (i.id === id ? { ...i, props: { ...i.props, ...patch } } : i)) }), key),
  removeItem: (id) => {
    get().change((p) => ({ ...p, items: p.items.filter((i) => i.id !== id) }));
    if (get().selectedId === id) set({ selectedId: null });
  },
  addFxTrack: () => {
    const p = get().project;
    const n = fxTrackCount(p);
    if (n >= MAX_FX_TRACKS) return get().setToast(`最多 ${MAX_FX_TRACKS} 条动效轨`);
    get().change((q) => ({ ...q, fxTracks: n + 1 }));
  },
  tidyFxTracks: () => {
    const p = get().project;
    const { items, moved } = spreadFxTracks(p.items);
    const used = Math.max(0, ...items.map((i) => fxIndex(i.track)));
    if (!moved && (p.fxTracks ?? 0) <= used) return 0;
    get().change((q) => ({ ...q, items, fxTracks: undefined }));
    return moved;
  },
  duplicate: (id) => {
    const it = get().project.items.find((i) => i.id === id);
    if (!it) return;
    get().addItem({ ...it, start: it.start + it.duration, props: { ...it.props } });
  },
  splitAtPlayhead: () => {
    const s = get();
    const f = s.frame;
    // split the selected item, or every clip under the playhead on video/audio/sub tracks
    const targets = s.project.items.filter(
      (i) => f > i.start && f < i.start + i.duration && (s.selectedId ? i.id === s.selectedId : ['video', 'audio'].includes(i.track)),
    );
    if (!targets.length) return;
    s.change((p) => {
      const items: TimelineItem[] = [];
      for (const i of p.items) {
        if (!targets.includes(i)) {
          items.push(i);
          continue;
        }
        const left = f - i.start;
        items.push({ ...i, duration: left });
        const props = { ...i.props };
        if (props.trimStart != null) props.trimStart = (props.trimStart ?? 0) + left;
        items.push({ ...i, id: uid(), start: f, duration: i.duration - left, props });
      }
      return { ...p, items };
    });
  },
}));

/** remember which media is highlighted in the media panel (used to auto-fill image presets) */
export const setMediaHint = (id: string | null) => useStore.setState({ mediaHint: id });
