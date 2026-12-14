import { api, pollJob, type Job } from './api';
import { uid, useStore } from './store';
import type { MediaAsset, TimelineItem } from './types';

type Line = { start: number; end: number; text: string };

export const transcribeMedia = async (m: MediaAsset, onUpdate: (j: Job<Line[]>) => void, model = 'small', maxChars = 16) => {
  const health = await api.health().catch(() => ({ whisper: false }));
  if (!health.whisper) throw new Error('还没装好语音识别组件，请先双击运行「安装.bat」');
  const { jobId } = await api.transcribe(m.src, model, maxChars, m.id);
  const job = await pollJob<Line[]>(jobId, onUpdate);
  if (job.status === 'error' || !job.result) throw new Error(job.error || '识别失败');
  applySubtitles(m.id, job.result);
  return job.result.length;
};

/** place recognised lines under every clip that uses this media, replacing old subtitles in those ranges */
export const applySubtitles = (mediaId: string, lines: Line[]) => {
  const s = useStore.getState();
  const fps = s.project.fps;
  let clips = s.project.items.filter((i) => (i.track === 'video' || i.track === 'audio') && i.props.mediaId === mediaId);
  // a video and its separated audio could both be on the timeline: keep unique ranges only
  clips = clips.filter((c, idx) => clips.findIndex((o) => o.start === c.start && o.duration === c.duration) === idx);
  const ranges = clips.length
    ? clips.map((c) => ({ start: c.start, end: c.start + c.duration, trim: c.props.trimStart ?? 0 }))
    : [{ start: 0, end: Number.MAX_SAFE_INTEGER, trim: 0 }];

  const subs: TimelineItem[] = [];
  for (const r of ranges) {
    for (const l of lines) {
      let a = Math.round(l.start * fps) - r.trim + r.start;
      let b = Math.round(l.end * fps) - r.trim + r.start;
      if (b <= r.start || a >= r.end) continue;
      a = Math.max(a, r.start);
      b = Math.min(b, r.end);
      if (b - a < 3) continue;
      subs.push({ id: uid(), track: 'sub', type: 'subtitle', start: a, duration: b - a, props: { text: l.text } });
    }
  }
  // close tiny gaps so subtitles don't flicker
  subs.sort((x, y) => x.start - y.start);
  for (let i = 0; i < subs.length - 1; i++) {
    const gap = subs[i + 1].start - (subs[i].start + subs[i].duration);
    if (gap > 0 && gap < fps * 0.35) subs[i].duration += gap;
  }
  s.change((p) => ({
    ...p,
    items: [
      ...p.items.filter((i) => !(i.track === 'sub' && ranges.some((r) => i.start < r.end && r.start < i.start + i.duration))),
      ...subs,
    ],
  }));
  if (!clips.length) s.setToast('这个素材还没放到时间轴上，字幕先从 0 秒开始放置');
};
