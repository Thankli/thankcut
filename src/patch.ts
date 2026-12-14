// AI-friendly editing: a "patch" describes timeline changes in seconds, using effect
// presets / types from the registry. Shared by the web UI (paste from chat AIs) and the
// `wb` CLI (file-capable agents). Pure TypeScript with explicit .ts imports so Node can
// run it directly (type stripping).
import { DEFS, PRESETS, laneOfTrack, type Field } from './effects/registry.ts';
import { freeFxTrack, fxId, fxIndex, fxTrackClashes, fxTrackIds, isFxTrack, MAX_FX_TRACKS, spreadFxTracks, type MediaAsset, type Project, type SubtitleStyle, type TimelineItem, type TrackId } from './types.ts';

export interface PatchItem {
  id?: string;
  /** preset id from the effects library, e.g. "t-blur"; fills type + default props */
  preset?: string;
  /** effect type, e.g. "text", "bar", "zoom", "clip", "audioClip", "subtitle" */
  type?: string;
  track?: TrackId;
  /** start time in seconds */
  at: number;
  /** duration in seconds (clips default to media length, presets to their default) */
  dur?: number;
  /** clips: media id or file name */
  media?: string;
  /** clips: seconds to skip at the start of the media */
  trim?: number;
  props?: Record<string, any>;
}

export interface Patch {
  /** "merge" (default) keeps existing items; "replace-effects" first removes all effect + camera items */
  mode?: 'merge' | 'replace-effects';
  settings?: { name?: string; orientation?: 'landscape' | 'portrait'; background?: string; fps?: number; subtitleStyle?: Partial<SubtitleStyle> };
  remove?: string[];
  update?: { id: string; at?: number; dur?: number; track?: TrackId; props?: Record<string, any> }[];
  items?: PatchItem[];
}

export interface PatchResult {
  project: Project;
  errors: string[];
  warnings: string[];
  added: string[];
  updated: string[];
  removed: string[];
}

const BASE_TRACK_IDS: TrackId[] = ['sub', 'camera', 'video', 'bg', 'audio', 'sfx1', 'sfx2', 'music'];
/** valid track ids: fx1 … fx12 plus the fixed tracks */
const isTrackId = (t: unknown): t is TrackId => typeof t === 'string' && ((isFxTrack(t) && fxIndex(t) >= 1 && fxIndex(t) <= MAX_FX_TRACKS) || BASE_TRACK_IDS.includes(t as TrackId));
const TRACK_LIST = `fx1…fx${MAX_FX_TRACKS}, ${BASE_TRACK_IDS.join(', ')}`;
const clampFx = (n: number) => fxId(Math.max(1, Math.min(MAX_FX_TRACKS, n)));

const rid = () => Math.random().toString(36).slice(2, 10);

const findMedia = (media: MediaAsset[], ref: unknown) => {
  if (ref == null || ref === '') return undefined;
  const r = String(ref);
  return media.find((m) => m.id === r) ?? media.find((m) => m.name === r) ?? media.find((m) => m.name.replace(/\.[^.]+$/, '') === r);
};

/** validate + coerce one prop against its field definition */
const checkField = (f: Field, v: any, media: MediaAsset[], where: string, errors: string[], warnings: string[]): any => {
  switch (f.kind) {
    case 'number': {
      const n = Number(v);
      if (!Number.isFinite(n)) {
        errors.push(`${where}: "${f.key}" 必须是数字（收到 ${JSON.stringify(v)}）`);
        return undefined;
      }
      if (n < f.min || n > f.max) {
        warnings.push(`${where}: "${f.key}"=${n} 超出范围 ${f.min}~${f.max}，已截断`);
        return Math.min(f.max, Math.max(f.min, n));
      }
      return n;
    }
    case 'select': {
      const s = String(v);
      if (!f.options.some((o) => o.value === s)) {
        errors.push(`${where}: "${f.key}"="${s}" 不是可选值（可选：${f.options.map((o) => o.value).join(' / ')}）`);
        return undefined;
      }
      return s;
    }
    case 'bool':
      return !!v;
    case 'color': {
      const s = String(v);
      if (!/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(s) && !/^(rgb|rgba|hsl)\(/i.test(s)) warnings.push(`${where}: "${f.key}"="${s}" 看起来不是颜色（用 #RRGGBB）`);
      return s;
    }
    case 'image': {
      if (v === '' || v == null) return '';
      const m = findMedia(media, v);
      if (!m) {
        errors.push(`${where}: "${f.key}" 引用的图片 "${v}" 不在素材里（先导入素材）`);
        return undefined;
      }
      if (m.kind === 'audio' || (m.kind === 'video' && f.key !== 'mediaId')) warnings.push(`${where}: "${f.key}" 引用的 "${m.name}" 不是图片`);
      return m.id;
    }
    default:
      return String(v ?? '');
  }
};

/** check props of an item against the registry; returns cleaned props */
export const cleanProps = (type: string, props: Record<string, any>, media: MediaAsset[], where: string, errors: string[], warnings: string[]) => {
  const def = DEFS[type];
  if (!def) return props;
  const out: Record<string, any> = { ...props };
  for (const f of def.fields) {
    if (!(f.key in props)) continue;
    const v = checkField(f, props[f.key], media, where, errors, warnings);
    if (v === undefined) delete out[f.key];
    else out[f.key] = v;
  }
  return out;
};

/** warn about keys the AI wrote that this effect does not have (likely typos) */
const warnUnknown = (type: string, keys: string[], where: string, warnings: string[]) => {
  const def = DEFS[type];
  if (!def) return;
  const known = new Set([...def.fields.map((f) => f.key), 'mediaId', 'trimStart', 'muted']);
  for (const k of keys) if (!known.has(k)) warnings.push(`${where}: ${def.label} 没有参数 "${k}"（可能拼错了，可用：${def.fields.map((f) => f.key).join(', ')}）`);
};

const overlaps = (a: { start: number; duration: number }, b: { start: number; duration: number }) => a.start < b.start + b.duration && b.start < a.start + a.duration;

const pickFxLane = (items: TimelineItem[], start: number, dur: number): TrackId => freeFxTrack(items, start, dur);

export const applyPatch = (input: Project, patch: Patch): PatchResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  const added: string[] = [];
  const updated: string[] = [];
  const removed: string[] = [];
  const p: Project = JSON.parse(JSON.stringify(input));
  const fps = patch.settings?.fps ?? p.fps;

  if (patch.settings) {
    const s = patch.settings;
    if (s.name != null) p.name = String(s.name);
    if (s.orientation != null) {
      if (s.orientation === 'landscape' || s.orientation === 'portrait') p.orientation = s.orientation;
      else errors.push(`settings.orientation 只能是 landscape 或 portrait`);
    }
    if (s.background != null) p.background = String(s.background);
    if (s.subtitleStyle && typeof s.subtitleStyle === 'object') {
      const ss = s.subtitleStyle;
      const next = { ...p.subtitleStyle };
      if (ss.fontSize != null) next.fontSize = Math.min(120, Math.max(16, Number(ss.fontSize) || next.fontSize));
      if (ss.bottom != null) next.bottom = Math.min(60, Math.max(0, Number(ss.bottom) || 0));
      if (ss.color != null) next.color = String(ss.color);
      if (ss.strokeColor != null) next.strokeColor = String(ss.strokeColor);
      if (ss.background != null) next.background = !!ss.background;
      if (ss.font != null) next.font = String(ss.font);
      if (ss.outline != null) next.outline = !!ss.outline;
      if (ss.shadow != null) next.shadow = !!ss.shadow;
      p.subtitleStyle = next;
    }
    if (s.fps != null && s.fps !== p.fps) {
      if (![25, 30, 60].includes(Number(s.fps))) errors.push('settings.fps 只能是 25 / 30 / 60');
      else {
        const k = Number(s.fps) / p.fps;
        p.items = p.items.map((i) => ({ ...i, start: Math.round(i.start * k), duration: Math.max(1, Math.round(i.duration * k)), props: i.props.trimStart != null ? { ...i.props, trimStart: Math.round(i.props.trimStart * k) } : i.props }));
        p.fps = Number(s.fps);
      }
    }
  }

  if (patch.mode === 'replace-effects') {
    const gone = p.items.filter((i) => isFxTrack(i.track) || i.track === 'camera');
    removed.push(...gone.map((i) => i.id));
    p.items = p.items.filter((i) => !gone.includes(i));
  } else if (patch.mode && patch.mode !== 'merge') errors.push(`mode 只能是 "merge" 或 "replace-effects"`);

  for (const id of patch.remove ?? []) {
    if (!p.items.some((i) => i.id === id)) warnings.push(`remove: 找不到片段 ${id}`);
    p.items = p.items.filter((i) => i.id !== id);
    removed.push(id);
  }

  for (const [n, u] of (patch.update ?? []).entries()) {
    const where = `update[${n}] (${u.id})`;
    const it = p.items.find((i) => i.id === u.id);
    if (!it) {
      errors.push(`${where}: 找不到这个片段`);
      continue;
    }
    if (u.at != null) {
      if (!(Number(u.at) >= 0)) errors.push(`${where}: at 必须 ≥ 0`);
      else it.start = Math.round(Number(u.at) * fps);
    }
    if (u.dur != null) {
      if (!(Number(u.dur) > 0)) errors.push(`${where}: dur 必须 > 0`);
      else it.duration = Math.max(1, Math.round(Number(u.dur) * fps));
    }
    if (u.track) {
      if (!isTrackId(u.track) || laneOfTrack(u.track) !== laneOfTrack(it.track)) errors.push(`${where}: 不能移到轨道 ${u.track}`);
      else it.track = u.track;
    }
    if (u.props) {
      warnUnknown(it.type, Object.keys(u.props), where, warnings);
      it.props = { ...it.props, ...cleanProps(it.type, u.props, p.media, where, errors, warnings) };
    }
    updated.push(it.id);
  }

  for (const [n, raw] of (patch.items ?? []).entries()) {
    const where = `items[${n}]`;
    const preset = raw.preset ? PRESETS.find((x) => x.id === raw.preset) : undefined;
    if (raw.preset && !preset) {
      errors.push(`${where}: 没有预设 "${raw.preset}"（查看动效目录：get_catalog 工具或 wb catalog）`);
      continue;
    }
    const type = raw.type ?? preset?.type;
    if (!type || !DEFS[type]) {
      errors.push(`${where}: 未知类型 "${type ?? '（缺少 type 或 preset）'}"`);
      continue;
    }
    if (preset && raw.type && raw.type !== preset.type) warnings.push(`${where}: type "${raw.type}" 和预设 "${preset.id}" 的类型 "${preset.type}" 不一致，以预设为准`);
    const def = DEFS[preset?.type ?? type];
    const at = Number(raw.at);
    if (!Number.isFinite(at) || at < 0) {
      errors.push(`${where}: at（开始秒数）必须是 ≥ 0 的数字`);
      continue;
    }
    const start = Math.round(at * fps);
    // without a preset, take defaults from the first preset of this type
    const base = preset ?? PRESETS.find((x) => x.type === def.type);
    let props: Record<string, any> = { ...(base?.props ?? {}) };
    // clips default to "until the end of the media" (handled below), everything else to its preset length
    const isClip = def.type === 'clip' || def.type === 'audioClip';
    let durSec = raw.dur != null ? Number(raw.dur) : isClip ? undefined : base?.seconds ?? (def.lane === 'subtitle' ? undefined : 3);
    let track: TrackId | undefined = raw.track;

    if (def.type === 'clip' || def.type === 'audioClip') {
      const m = findMedia(p.media, raw.media ?? raw.props?.mediaId);
      if (!m) {
        errors.push(`${where}: 找不到素材 "${raw.media ?? raw.props?.mediaId ?? ''}"（可用：${p.media.map((x) => `${x.id}=${x.name}`).join('，') || '无，先导入素材'}）`);
        continue;
      }
      const trim = Math.max(0, Number(raw.trim ?? 0));
      if (m.kind !== 'image' && trim >= m.duration) {
        errors.push(`${where}: trim=${trim} 超过素材长度 ${m.duration.toFixed(2)} 秒`);
        continue;
      }
      const maxDur = m.kind === 'image' ? Infinity : m.duration - trim;
      if (durSec == null) durSec = m.kind === 'image' ? 5 : maxDur;
      if (durSec > maxDur + 1e-6) {
        warnings.push(`${where}: dur=${durSec} 超过素材剩余长度 ${maxDur.toFixed(2)} 秒，已截短`);
        durSec = maxDur;
      }
      props = { mediaId: m.id, trimStart: Math.round(trim * fps), volume: 1, ...(def.type === 'clip' ? { fit: 'cover' } : {}), ...raw.props };
      props.mediaId = m.id;
      track = def.type === 'audioClip' ? (raw.track === 'music' ? 'music' : 'audio') : 'video';
      // background music: quieter, fades, ducks under the voice unless told otherwise
      if (track === 'music') props = { volume: 0.4, fadeIn: 1, fadeOut: 2, duck: true, duckLevel: 0.3, ...props, ...(raw.props ?? {}) };
    } else {
      props = { ...props, ...(raw.props ?? {}) };
    }

    if (durSec == null || !(durSec > 0)) {
      errors.push(`${where}: dur（时长秒数）必须 > 0`);
      continue;
    }
    const duration = Math.max(1, Math.round(durSec * fps));

    // track
    if (track && !isTrackId(track)) {
      errors.push(`${where}: 没有轨道 "${track}"（可用：${TRACK_LIST}）`);
      continue;
    }
    const lane = def.lane;
    const want: Record<string, TrackId | null> = { camera: 'camera', subtitle: 'sub', video: 'video', audio: 'audio', fx: null, sfx: null };
    if (track && laneOfTrack(track) !== lane) {
      warnings.push(`${where}: ${def.label} 不能放在 ${track}，已自动换轨道`);
      track = undefined;
    }
    if (!track && def.type === 'focus') {
      // focus blur only blurs what is below it: sit one lane above the content showing at the same time
      // (keyword pills are meant to sit above the blur, so they don't count as content)
      const busy = p.items.filter((i) => isFxTrack(i.track) && i.type !== 'chapterTag' && !(i.type === 'text' && i.props.bg === 'pill') && overlaps(i, { start, duration }));
      const top = busy.reduce((m, i) => Math.max(m, fxIndex(i.track)), 0);
      track = clampFx(top + 1);
      // move keyword pills that are already there above the blur
      for (const i of p.items)
        if (i.type === 'text' && i.props.bg === 'pill' && isFxTrack(i.track) && overlaps(i, { start, duration }) && fxIndex(i.track) <= fxIndex(track))
          i.track = clampFx(fxIndex(track) + 1);
    }
    if (!track && def.type === 'text' && props.bg === 'pill') {
      // keyword pill: above any focus blur showing at the same time
      const blur = p.items.filter((i) => i.type === 'focus' && isFxTrack(i.track) && overlaps(i, { start, duration }));
      if (blur.length) track = clampFx(Math.max(...blur.map((i) => fxIndex(i.track))) + 1);
    }
    if (!track && lane === 'sfx') track = (['sfx1', 'sfx2'] as TrackId[]).find((t) => !p.items.some((i) => i.track === t && overlaps(i, { start, duration }))) ?? 'sfx2';
    if (!track) track = want[lane] ?? pickFxLane(p.items, start, duration);

    warnUnknown(def.type, Object.keys(raw.props ?? {}), where, warnings);
    props = cleanProps(def.type, props, p.media, where, errors, warnings);
    const id = raw.id && !p.items.some((i) => i.id === raw.id) ? String(raw.id) : rid();
    if (raw.id && id !== raw.id) warnings.push(`${where}: id "${raw.id}" 已存在，改用 ${id}`);
    const item: TimelineItem = { id, track, type: def.type, start, duration, props };
    if (track === 'camera') {
      const clash = p.items.find((i) => i.track === 'camera' && overlaps(i, item));
      if (clash) warnings.push(`${where}: 和镜头片段 ${clash.id} 时间重叠，同一时间只有一个镜头效果生效`);
    }
    p.items.push(item);
    added.push(id);
  }

  // effects that ended up sharing a track at the same time get their own tracks (the look does not change)
  if (fxTrackClashes(p.items)) {
    const { items, moved } = spreadFxTracks(p.items);
    p.items = items;
    if (moved) warnings.push(`有 ${moved} 个动效和同轨道的其他动效时间重叠，已自动挪到单独的动效轨（现在共 ${fxTrackIds(p).length} 条）`);
  }
  errors.push(...validateProject(p).errors.filter((e) => !errors.includes(e)));
  return { project: p, errors, warnings, added, updated, removed };
};

/** structural check of a whole project (used by `wb check` and after every patch) */
export const validateProject = (p: Project) => {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!['landscape', 'portrait'].includes(p.orientation)) errors.push('orientation 必须是 landscape 或 portrait');
  if (![25, 30, 60].includes(p.fps)) errors.push('fps 必须是 25 / 30 / 60');
  const ids = new Set<string>();
  for (const it of p.items) {
    const where = `片段 ${it.id}（${DEFS[it.type]?.label ?? it.type}）`;
    if (ids.has(it.id)) errors.push(`${where}: id 重复`);
    ids.add(it.id);
    if (!DEFS[it.type]) errors.push(`${where}: 未知类型 ${it.type}`);
    if (!isTrackId(it.track)) errors.push(`${where}: 未知轨道 ${it.track}`);
    else if (DEFS[it.type] && laneOfTrack(it.track) !== DEFS[it.type].lane) errors.push(`${where}: 不能放在 ${it.track} 轨道`);
    if (!Number.isInteger(it.start) || it.start < 0) errors.push(`${where}: start 必须是 ≥0 的整数帧`);
    if (!Number.isInteger(it.duration) || it.duration < 1) errors.push(`${where}: duration 必须是 ≥1 的整数帧`);
    if ((it.type === 'clip' || it.type === 'audioClip') && !p.media.some((m) => m.id === it.props.mediaId)) errors.push(`${where}: 引用的素材 ${it.props.mediaId} 不存在`);
    if (DEFS[it.type]) cleanProps(it.type, it.props, p.media, where, errors, warnings);
  }
  return { errors, warnings };
};

/** pull the first JSON object out of a chat reply (handles ```json fences and surrounding text) */
export const extractJson = (text: string): any => {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : text;
  const s = body.indexOf('{');
  const e = body.lastIndexOf('}');
  if (s < 0 || e < s) throw new Error('回复里没有找到 JSON');
  return JSON.parse(body.slice(s, e + 1));
};

// ---------------- catalog (docs for AIs, generated from the registry) ----------------

const fieldDoc = (f: Field) => {
  switch (f.kind) {
    case 'number':
      return `${f.key}: 数字 ${f.min}~${f.max}${f.unit ? ' ' + f.unit : ''} — ${f.label}`;
    case 'select':
      return `${f.key}: ${f.options.map((o) => `"${o.value}"(${o.label})`).join(' | ')} — ${f.label}`;
    case 'bool':
      return `${f.key}: true/false — ${f.label}`;
    case 'color':
      return `${f.key}: 颜色 "#RRGGBB" — ${f.label}`;
    case 'image':
      return `${f.key}: 图片素材 id 或文件名 — ${f.label}`;
    default:
      return `${f.key}: 文本 — ${f.label}`;
  }
};

export const catalogMarkdown = (opts: { compact?: boolean } = {}) => {
  const lines: string[] = [];
  const laneName: Record<string, string> = { camera: '镜头轨 camera（作用在视频画面上，同一时间只生效一个）', fx: '动效轨 fx1、fx2、fx3…（数字大的在上层；同一时间重叠的动效会自动分到不同轨道，不够时自动加轨）', video: '视频轨 video', audio: '音频轨 audio', subtitle: '字幕轨 sub' };
  const byLane = new Map<string, string[]>();
  for (const def of Object.values(DEFS)) {
    const arr = byLane.get(def.lane) ?? [];
    arr.push(def.type);
    byLane.set(def.lane, arr);
  }
  lines.push('## 效果类型（type）与参数（props）');
  for (const [lane, types] of byLane) {
    lines.push(`\n### ${laneName[lane] ?? lane}`);
    for (const t of types) {
      const def = DEFS[t];
      lines.push(`\n**${t}** — ${def.label}`);
      if (!opts.compact || def.fields.length) for (const f of def.fields) lines.push(`- ${fieldDoc(f)}`);
    }
  }
  lines.push('\n## 预设（preset，推荐优先用；会自动填好所有默认参数，只需用 props 覆盖要改的）');
  lines.push('\n| preset | 名称 | type | 默认秒数 |');
  lines.push('|---|---|---|---|');
  for (const pr of PRESETS) lines.push(`| ${pr.id} | ${pr.label} | ${pr.type} | ${pr.seconds} |`);
  if (!opts.compact) {
    lines.push('\n## 预设默认参数');
    for (const pr of PRESETS) lines.push(`- **${pr.id}**: \`${JSON.stringify(pr.props)}\``);
  }
  return lines.join('\n');
};

/** human/AI readable summary of a project (media, items, subtitles with times) */
export const projectSummary = (p: Project) => {
  const fps = p.fps;
  const s = (f: number) => (f / fps).toFixed(2);
  const lines: string[] = [];
  const end = p.items.reduce((m, i) => Math.max(m, i.start + i.duration), 0);
  lines.push(`工程「${p.name}」 ${p.orientation === 'portrait' ? '竖屏 1080x1920' : '横屏 1920x1080'} ${fps}fps 总长 ${s(end)} 秒`);
  lines.push('\n素材（media）：');
  if (!p.media.length) lines.push('- （无）');
  for (const m of p.media) lines.push(`- id=${m.id} 「${m.name}」 ${m.kind}${m.duration ? ` ${m.duration.toFixed(2)}秒` : ''}${m.width ? ` ${m.width}x${m.height}` : ''}`);
  const order: TrackId[] = ['bg', 'video', 'audio', 'music', 'sfx1', 'sfx2', 'camera', ...fxTrackIds(p)];
  lines.push('\n时间轴片段（不含字幕）：');
  for (const t of order) {
    for (const it of p.items.filter((i) => i.track === t).sort((a, b) => a.start - b.start)) {
      const label = DEFS[it.type]?.label ?? it.type;
      const extra = it.props.mediaId ? ` 素材=${p.media.find((m) => m.id === it.props.mediaId)?.name ?? it.props.mediaId}` : it.props.text ? ` 文字="${it.props.text}"` : it.props.title ? ` 标题="${it.props.title}"` : '';
      lines.push(`- [${t}] id=${it.id} ${it.type}(${label}) ${s(it.start)}s → ${s(it.start + it.duration)}s${extra}`);
    }
  }
  const subs = p.items.filter((i) => i.track === 'sub').sort((a, b) => a.start - b.start);
  lines.push(`\n字幕（${subs.length} 条，可用来对齐动效时间）：`);
  for (const it of subs) lines.push(`- ${s(it.start)}–${s(it.start + it.duration)}s id=${it.id} ${it.props.text}`);
  return lines.join('\n');
};
