/** effect tracks are fx1, fx2, fx3 … (a bigger number is drawn on top); there can be more than 3 */
export type FxTrackId = `fx${number}`;
export type TrackId = FxTrackId | 'sub' | 'camera' | 'video' | 'bg' | 'audio' | 'sfx1' | 'sfx2' | 'music';

export type MediaKind = 'video' | 'audio' | 'image';

export interface MediaAsset {
  id: string;
  name: string;
  kind: MediaKind;
  /** path served by the local server, e.g. /media/abc.mp4 */
  src: string;
  /** seconds; 0 for images */
  duration: number;
  width?: number;
  height?: number;
  /** waveform peaks (0..1), ~50 per second */
  peaks?: number[];
  /** where an imported asset came from (AI search / URL import) */
  credit?: { source: string; author?: string; license?: string; page?: string };
  /** video clips rendered from a Remotion component (custom-effects/clips/): how to re-render it */
  remotion?: { type: string; props: Record<string, any>; seconds: number; transparent: boolean; background: string };
}

export interface TimelineItem {
  id: string;
  track: TrackId;
  /** effect / clip type, see effects/registry.ts */
  type: string;
  /** frames */
  start: number;
  /** frames */
  duration: number;
  props: Record<string, any>;
}

export interface SubtitleStyle {
  fontSize: number;
  color: string;
  strokeColor: string;
  bottom: number; // percent from bottom
  background: boolean;
  /** font family name, e.g. "Microsoft YaHei"; empty = default stack */
  font?: string;
  /** outline around the letters (default on); ignored when background is on */
  outline?: boolean;
  /** soft drop shadow under the letters */
  shadow?: boolean;
}

export interface Project {
  name: string;
  orientation: 'landscape' | 'portrait';
  fps: number;
  background: string;
  media: MediaAsset[];
  items: TimelineItem[];
  subtitleStyle: SubtitleStyle;
  /** extra (possibly empty) effect tracks the user added; the real count also covers every fx track in use */
  fxTracks?: number;
}

/** which layers to draw — used for transparent "effects only" exports */
export interface LayerOpts {
  /** draw the project background colour (off = transparent) */
  background: boolean;
  video: boolean;
  audio: boolean;
  subs: boolean;
  camera: boolean;
  /** background track (drawn under the main video; visible around picture-in-picture / split) */
  bg?: boolean;
  /** if set, only these fx items are drawn */
  only?: string[];
}

export const ALL_LAYERS: LayerOpts = { background: true, video: true, audio: true, subs: true, camera: true, bg: true };
export const FX_ONLY_LAYERS: LayerOpts = { background: false, video: false, audio: false, subs: false, camera: false, bg: false };

export interface CompositionProps {
  project: Project;
  /** prefix for media urls; '' in the browser, http://localhost:3001 when rendering */
  mediaBase: string;
  layers?: LayerOpts;
}

const BASE_TRACKS: { id: TrackId; label: string; accepts: string[]; height: number; hint?: string }[] = [
  { id: 'sub', label: '字幕', accepts: ['subtitle'], height: 30 },
  { id: 'camera', label: '镜头', accepts: ['camera'], height: 34, hint: '推拉、画中画、分屏等镜头效果，作用在下面「视频」轨的画面上' },
  { id: 'video', label: '视频', accepts: ['video', 'image'], height: 46, hint: '主画面（口播 / 录屏）。镜头效果会推拉、缩小这一层' },
  { id: 'bg', label: '背景', accepts: ['fx'], height: 34, hint: '垫在视频下面、铺满全屏，不受镜头效果影响：画中画 / 分屏把视频缩小后露出来的就是这一层' },
  { id: 'audio', label: '音频', accepts: ['audio'], height: 46, hint: '口播 / 录音' },
  { id: 'sfx1', label: '音效 1', accepts: ['sfx'], height: 30, hint: '短音效：弹出、呼啸、叮…（左边「音效」里试听、拖进来）' },
  { id: 'sfx2', label: '音效 2', accepts: ['sfx'], height: 30, hint: '第二条音效轨，两个音效重叠时用' },
  { id: 'music', label: '音乐', accepts: ['audio'], height: 40, hint: '背景音乐：可淡入淡出，开「自动闪避」后说话时自动变小' },
];

export const MIN_FX_TRACKS = 3;
export const MAX_FX_TRACKS = 12;
export const isFxTrack = (t: string): t is FxTrackId => /^fx\d+$/.test(t);
export const fxIndex = (t: string) => (isFxTrack(t) ? Number(t.slice(2)) : 0);
export const fxId = (n: number) => `fx${n}` as FxTrackId;

/** how many effect tracks the timeline shows */
export const fxTrackCount = (p: Pick<Project, 'items' | 'fxTracks'>) =>
  Math.min(MAX_FX_TRACKS, Math.max(MIN_FX_TRACKS, p.fxTracks ?? 0, ...p.items.map((i) => fxIndex(i.track))));

/** effect track ids, bottom → top */
export const fxTrackIds = (p: Pick<Project, 'items' | 'fxTracks'>) => Array.from({ length: fxTrackCount(p) }, (_, i) => fxId(i + 1));

/** all timeline rows, top → bottom */
export const tracksOf = (p: Pick<Project, 'items' | 'fxTracks'>) => [
  ...fxTrackIds(p).reverse().map((id) => ({ id: id as TrackId, label: `动效 ${fxIndex(id)}`, accepts: ['fx'], height: 34, hint: undefined as string | undefined })),
  ...BASE_TRACKS,
];

/** default layout (3 effect tracks) */
export const TRACKS = tracksOf({ items: [] });

const overlap = (a: TimelineItem, b: TimelineItem) => a.start < b.start + b.duration && b.start < a.start + a.duration;

/** first effect track with free room at [start, start+dur); adds a new track on top when all are busy */
export const freeFxTrack = (items: TimelineItem[], start: number, duration: number): FxTrackId => {
  const probe = { start, duration } as TimelineItem;
  for (let n = 1; n <= MAX_FX_TRACKS; n++) if (!items.some((i) => fxIndex(i.track) === n && overlap(i, probe))) return fxId(n);
  return fxId(MAX_FX_TRACKS);
};

/**
 * Spread effects that overlap on the same track onto their own tracks, without changing how the video looks:
 * items are visited in drawing order (track, then list order) and each one keeps its track when it can,
 * otherwise it moves to the first track above everything it overlaps. Returns the new item list and how many moved.
 */
export const spreadFxTracks = (items: TimelineItem[]): { items: TimelineItem[]; moved: number } => {
  const fx = items.map((it, idx) => ({ it, idx })).filter((x) => isFxTrack(x.it.track));
  fx.sort((a, b) => fxIndex(a.it.track) - fxIndex(b.it.track) || a.idx - b.idx);
  const placed: { it: TimelineItem; lane: number }[] = [];
  const lane = new Map<string, number>();
  let moved = 0;
  for (const { it } of fx) {
    const below = placed.filter((p) => overlap(p.it, it));
    const minLane = below.reduce((m, p) => Math.max(m, p.lane), 0) + 1;
    const own = fxIndex(it.track);
    const n = Math.min(MAX_FX_TRACKS, own >= minLane ? own : minLane);
    if (n !== own) moved++;
    lane.set(it.id, n);
    placed.push({ it, lane: n });
  }
  if (!moved) return { items, moved };
  return { items: items.map((i) => (lane.has(i.id) && lane.get(i.id) !== fxIndex(i.track) ? { ...i, track: fxId(lane.get(i.id)!) } : i)), moved };
};

/** effects sharing a track at the same time (should be 0 after spreadFxTracks) */
export const fxTrackClashes = (items: TimelineItem[]) => {
  let n = 0;
  const fx = items.filter((i) => isFxTrack(i.track));
  for (let a = 0; a < fx.length; a++) for (let b = a + 1; b < fx.length; b++) if (fx[a].track === fx[b].track && overlap(fx[a], fx[b])) n++;
  return n;
};

export const dims = (p: Pick<Project, 'orientation'>) =>
  p.orientation === 'portrait' ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 };

export const projectDuration = (p: Project) => {
  const end = p.items.reduce((m, it) => Math.max(m, it.start + it.duration), 0);
  return Math.max(end, p.fps * 5);
};
