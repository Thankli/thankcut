import type { LayerOpts, MediaAsset, Project } from './types';

export type ExportFormat = 'mp4' | 'prores' | 'webm' | 'png';
export interface RenderRequest {
  project: Project;
  format: ExportFormat;
  layers: LayerOpts;
  /** [startFrame, endFrame) */
  range?: [number, number];
  label?: string;
}
export interface RenderResult {
  url: string;
  file: string;
  format: ExportFormat;
  playable: boolean;
  frames: number;
}

export interface ThankliSpeech {
  id: string;
  fileId: string;
  title: string;
  body: string;
  duration: number;
  format: 'wav' | 'mp3';
  model: string;
  created: number;
}

export interface ProjectEntry {
  id: string;
  name: string;
  current: boolean;
  updatedAt: number;
  seconds: number;
  items: number;
  orientation: 'landscape' | 'portrait';
  unsaved?: boolean;
}

export interface PackageResult {
  dir: string;
  layers: number;
  xml: string | null;
  srt: string | null;
  draft: string | null;
  installed: string | null;
}

export interface ExportInfo {
  exportsDir: string;
  activeJob: Job<RenderResult | PackageResult> | null;
  lastJob: Job<RenderResult | PackageResult> | null;
}

export class ExportConflictError extends Error {
  activeJobId: string | null;
  constructor(message: string, activeJobId?: string | null) {
    super(message);
    this.activeJobId = activeJobId ?? null;
  }
}

const json = async (r: Response) => {
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 409 && j.activeJobId) throw new ExportConflictError(j.error || '已经有一个导出任务在进行中', String(j.activeJobId));
    throw new Error(j.error || `请求失败 ${r.status}`);
  }
  return j;
};

let rev: string | null = null;
export const getRev = () => rev;

export class ConflictError extends Error {}

export const api = {
  loadProject: async (): Promise<Project | null> => {
    const r = await fetch('/api/project');
    rev = r.headers.get('x-rev');
    return json(r);
  },
  serverRev: async (): Promise<string> => (await fetch('/api/project/rev').then(json)).rev,
  /** force = overwrite whatever is on disk (user chose to keep their version) */
  saveProject: async (p: Project, force = false) => {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (rev && !force) headers['x-rev'] = rev;
    const r = await fetch('/api/project', { method: 'POST', headers, body: JSON.stringify(p) });
    if (r.status === 409) throw new ConflictError('conflict');
    const j = await json(r);
    if (j.rev != null) rev = String(j.rev);
    return j;
  },
  resetProject: async () => {
    const j = await fetch('/api/project/reset', { method: 'POST' }).then(json);
    if (j.rev != null) rev = String(j.rev);
    return j;
  },
  listProjects: async (): Promise<ProjectEntry[]> => (await fetch('/api/projects').then(json)).projects,
  /** project = content of the new project (omit for an empty one) */
  newProject: async (project?: Project) => {
    const j = await fetch('/api/projects/new', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ project }) }).then(json);
    if (j.rev != null) rev = String(j.rev);
    return j;
  },
  openProject: async (id: string) => {
    const j = await fetch('/api/projects/open', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id }) }).then(json);
    if (j.rev != null) rev = String(j.rev);
    return j;
  },
  deleteProject: (id: string) => fetch('/api/projects/delete', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id }) }).then(json),
  duplicateProject: (id: string) => fetch('/api/projects/duplicate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id }) }).then(json),
  upload: (files: File[]): Promise<MediaAsset[]> => {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f));
    return fetch('/api/upload', { method: 'POST', body: fd }).then(json);
  },
  thankliSpeeches: async (): Promise<ThankliSpeech[]> => (await fetch('/api/thankli/speeches').then(json)).speeches ?? [],
  importThankliSpeech: (fileId: string, name: string): Promise<MediaAsset> =>
    fetch('/api/thankli/import-speech', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fileId, name }) }).then(json),
  deleteMedia: (src: string) => fetch('/api/media?src=' + encodeURIComponent(src), { method: 'DELETE' }).then(json),
  health: (): Promise<{ whisper: boolean }> => fetch('/api/health').then(json),
  transcribe: (src: string, model: string, maxChars: number, mediaId?: string): Promise<{ jobId: string }> =>
    fetch('/api/transcribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ src, model, maxChars, mediaId }) }).then(json),
  render: (body: RenderRequest): Promise<{ jobId: string; outputPath?: string; exportsDir?: string }> =>
    fetch('/api/render', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(json),
  exportPackage: (body: Record<string, any>): Promise<{ jobId: string; outputPath?: string; exportsDir?: string }> =>
    fetch('/api/export-package', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(json),
  exportInfo: (): Promise<ExportInfo> => fetch('/api/export/info').then(json),
  job: <T = any,>(jobId: string): Promise<Job<T>> => fetch('/api/jobs/' + jobId).then(json),
  reveal: (file?: string) =>
    fetch('/api/reveal', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ file }) }).then(json),
};

export interface Job<T = any> {
  id: string;
  kind?: 'render' | 'package' | 'transcribe' | 'clip' | string;
  status: 'running' | 'done' | 'error';
  progress: number;
  message: string;
  outputPath?: string | null;
  exportsDir?: string | null;
  label?: string;
  startedAt?: number;
  finishedAt?: number | null;
  result: T | null;
  error: string | null;
}

export const pollJob = async <T,>(jobId: string, onUpdate: (j: Job<T>) => void): Promise<Job<T>> => {
  for (;;) {
    const j: Job<T> = await fetch('/api/jobs/' + jobId).then(json);
    onUpdate(j);
    if (j.status !== 'running') return j;
    await new Promise((r) => setTimeout(r, 700));
  }
};

/** project without heavy waveform data (for render requests) */
export const lightProject = (p: Project): Project => ({ ...p, media: p.media.map(({ peaks, ...m }) => m) });

export const fmtTime = (frames: number, fps: number) => {
  const s = Math.max(0, frames / fps);
  const m = Math.floor(s / 60);
  const sec = s - m * 60;
  return `${String(m).padStart(2, '0')}:${sec.toFixed(2).padStart(5, '0')}`;
};
