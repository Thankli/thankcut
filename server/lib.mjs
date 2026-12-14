// Shared helpers for the server and the `wb` CLI: paths, ffmpeg probing, media ingest,
// project file revision, transcription.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const WS = path.resolve(process.env.WORKBENCH_WS || path.join(ROOT, 'workspace'));
export const MEDIA = path.join(WS, 'media');
export const EXPORTS = path.join(WS, 'exports');
export const PROJECT = path.join(WS, 'project.json');
for (const d of [WS, MEDIA, EXPORTS]) fs.mkdirSync(d, { recursive: true });

export const newId = () => crypto.randomBytes(6).toString('hex');

export const run = (cmd, args, opts = {}) =>
  new Promise((resolve, reject) => {
    execFile(cmd, args, { maxBuffer: 1024 * 1024 * 512, encoding: 'buffer', windowsHide: true, ...opts }, (err, stdout, stderr) => {
      if (err) reject(new Error(`${cmd} 失败: ${stderr?.toString().slice(-800) || err.message}`));
      else resolve(stdout);
    });
  });

export const probe = async (file) => {
  const out = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,codec_name,width,height', '-of', 'json', file]);
  const j = JSON.parse(out.toString());
  const v = j.streams?.find((s) => s.codec_type === 'video');
  const a = j.streams?.find((s) => s.codec_type === 'audio');
  return { duration: Number(j.format?.duration) || 0, video: v, audio: a };
};

/** mono 16-bit PCM via a WAV pipe (works with minimal ffmpeg builds that lack raw muxers) */
export const pcm16 = async (file, rate) => {
  const wav = await run('ffmpeg', ['-v', 'error', '-i', file, '-vn', '-ac', '1', '-ar', String(rate), '-c:a', 'pcm_s16le', '-f', 'wav', '-fflags', '+bitexact', '-map_metadata', '-1', '-']);
  // walk RIFF chunks to the "data" chunk (sizes may be placeholders when piping)
  let pos = 12;
  while (pos + 8 <= wav.length) {
    const id = wav.toString('ascii', pos, pos + 4);
    const size = wav.readUInt32LE(pos + 4);
    if (id === 'data') return wav.subarray(pos + 8);
    pos += 8 + size + (size & 1);
  }
  throw new Error('无法读取音频数据');
};

export const peaksOf = async (file, duration) => {
  if (!duration) return [];
  const RATE = 2000;
  const PER = 40; // -> 50 peaks / sec
  const buf = await pcm16(file, RATE);
  const n = Math.floor(buf.length / 2);
  const peaks = [];
  let max = 0;
  for (let i = 0; i < n; i += PER) {
    let m = 0;
    for (let k = i; k < Math.min(n, i + PER); k++) m = Math.max(m, Math.abs(buf.readInt16LE(k * 2)));
    peaks.push(m);
    max = Math.max(max, m);
  }
  return peaks.map((p) => Math.round((p / (max || 1)) * 100) / 100);
};

const IMG = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.avif'];
const OK_V = ['h264', 'vp8', 'vp9', 'av1'];
const OK_A = ['aac', 'mp3', 'opus', 'vorbis', 'flac', 'pcm_s16le', 'pcm_s24le', 'pcm_f32le'];

/**
 * Turn a file that already sits in MEDIA (named <id><ext>) into a MediaAsset:
 * probes it, transcodes when the browser can't play it, extracts waveform peaks.
 */
export const ingest = async (fileInMedia, displayName) => {
  const ext = path.extname(fileInMedia).toLowerCase();
  const id = path.basename(fileInMedia, path.extname(fileInMedia));
  let file = fileInMedia;
  if (IMG.includes(ext)) {
    let width, height;
    if (ext !== '.svg') {
      try {
        const p = await probe(file);
        width = p.video?.width;
        height = p.video?.height;
      } catch {}
    }
    return { id, name: displayName, kind: 'image', src: '/media/' + path.basename(file), duration: 0, width, height };
  }
  let info = await probe(file);
  const isVideo = !!info.video && !['mjpeg', 'png'].includes(info.video.codec_name);
  const needV = isVideo && (!OK_V.includes(info.video.codec_name) || !['.mp4', '.webm', '.mov', '.m4v'].includes(ext));
  const needA = info.audio && !OK_A.includes(info.audio.codec_name);
  if (isVideo && (needV || needA)) {
    const dst = file.replace(/\.[^.]+$/, '') + '-h264.mp4';
    const vArgs = needV ? ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p'] : ['-c:v', 'copy'];
    await run('ffmpeg', ['-y', '-v', 'error', '-i', file, ...vArgs, '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', dst]);
    fs.unlinkSync(file);
    file = dst;
    info = await probe(file);
  } else if (!isVideo && needA) {
    const dst = file.replace(/\.[^.]+$/, '') + '.m4a';
    await run('ffmpeg', ['-y', '-v', 'error', '-i', file, '-vn', '-c:a', 'aac', '-b:a', '192k', dst]);
    fs.unlinkSync(file);
    file = dst;
    info = await probe(file);
  }
  return {
    id,
    name: displayName,
    kind: isVideo ? 'video' : 'audio',
    src: '/media/' + path.basename(file),
    duration: info.duration,
    width: info.video?.width,
    height: info.video?.height,
    peaks: info.audio ? await peaksOf(file, info.duration) : [],
  };
};

export const mediaFile = (src) => {
  const f = path.join(MEDIA, path.basename(String(src)));
  if (!f.startsWith(MEDIA) || !fs.existsSync(f)) throw new Error('找不到素材文件');
  return f;
};

// ---------------- project file ----------------
/** revision = mtime + size of project.json, so edits made by AI agents on disk are detected */
export const projectRev = () => {
  if (!fs.existsSync(PROJECT)) return '0';
  const st = fs.statSync(PROJECT);
  return `${Math.floor(st.mtimeMs)}-${st.size}`;
};
/** copy project.json into workspace/backups (keeps the newest 40) */
export const backupProject = (tag) => {
  if (!fs.existsSync(PROJECT)) return;
  const dir = path.join(WS, 'backups');
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(PROJECT, path.join(dir, `project-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}-${tag}.json`));
  const all = fs.readdirSync(dir).filter((f) => f.startsWith('project-')).sort();
  for (const f of all.slice(0, Math.max(0, all.length - 40))) fs.rmSync(path.join(dir, f), { force: true });
};

export const readProject = () => (fs.existsSync(PROJECT) ? JSON.parse(fs.readFileSync(PROJECT, 'utf8')) : null);
export const writeProject = (p) => {
  const tmp = PROJECT + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(p, null, 1));
  fs.renameSync(tmp, PROJECT);
  return projectRev();
};

// ---------------- AI / search settings (API keys stay on this computer) ----------------
export const AI_CONFIG = path.join(WS, 'ai-config.json');
export const readAiConfig = () => {
  try {
    const c = JSON.parse(fs.readFileSync(AI_CONFIG, 'utf8'));
    return { active: 'deepseek', providers: {}, search: {}, ...c };
  } catch {
    return { active: 'deepseek', providers: {}, search: {} };
  }
};
export const writeAiConfig = (c) => fs.writeFileSync(AI_CONFIG, JSON.stringify(c, null, 1));

/**
 * Put recognised lines on the subtitle track under every clip that uses this media
 * (replacing old subtitles in those ranges). Returns { project, count, onTimeline }.
 */
export const placeSubtitles = (project, mediaId, lines) => {
  const fps = project.fps;
  let clips = project.items.filter((i) => (i.track === 'video' || i.track === 'audio') && i.props.mediaId === mediaId);
  clips = clips.filter((c, k) => clips.findIndex((o) => o.start === c.start && o.duration === c.duration) === k);
  const ranges = clips.length ? clips.map((c) => ({ start: c.start, end: c.start + c.duration, trim: c.props.trimStart ?? 0 })) : [{ start: 0, end: Number.MAX_SAFE_INTEGER, trim: 0 }];
  const subs = [];
  for (const r of ranges) {
    for (const l of lines) {
      let a = Math.round(l.start * fps) - r.trim + r.start;
      let b = Math.round(l.end * fps) - r.trim + r.start;
      if (b <= r.start || a >= r.end) continue;
      a = Math.max(a, r.start);
      b = Math.min(b, r.end);
      if (b - a >= 3) subs.push({ id: newId(), track: 'sub', type: 'subtitle', start: a, duration: b - a, props: { text: l.text } });
    }
  }
  subs.sort((x, y) => x.start - y.start);
  for (let i = 0; i < subs.length - 1; i++) {
    const gap = subs[i + 1].start - (subs[i].start + subs[i].duration);
    if (gap > 0 && gap < fps * 0.35) subs[i].duration += gap;
  }
  const items = [...project.items.filter((i) => !(i.track === 'sub' && ranges.some((r) => i.start < r.end && r.start < i.start + i.duration))), ...subs];
  return { project: { ...project, items }, count: subs.length, onTimeline: clips.length > 0, subs };
};

// ---------------- word timestamps ----------------
const TRANSCRIPTS = path.join(WS, 'transcripts');
/** save word timestamps in media time (seconds) so tools can align effects to speech */
export const saveWords = (mediaId, words) => {
  fs.mkdirSync(TRANSCRIPTS, { recursive: true });
  fs.writeFileSync(path.join(TRANSCRIPTS, `${mediaId}.words.json`), JSON.stringify(words));
};
/** word timestamps mapped onto the timeline (via the clips that use each media) */
export const timelineWords = (project, fromSec = 0, toSec = Infinity) => {
  const fps = project.fps;
  const out = [];
  for (const it of project.items) {
    if ((it.track !== 'video' && it.track !== 'audio') || !it.props.mediaId) continue;
    const f = path.join(TRANSCRIPTS, `${it.props.mediaId}.words.json`);
    if (!fs.existsSync(f)) continue;
    const words = JSON.parse(fs.readFileSync(f, 'utf8'));
    const trim = (it.props.trimStart ?? 0) / fps;
    const s0 = it.start / fps;
    const s1 = (it.start + it.duration) / fps;
    for (const w of words) {
      const t = s0 + (w.start - trim);
      if (t < s0 || t >= s1 || t < fromSec || t > toSec) continue;
      out.push({ t: +t.toFixed(2), end: +(s0 + (w.end - trim)).toFixed(2), text: w.text });
    }
  }
  // de-duplicate (a video and its audio may both be on the timeline)
  const seen = new Set();
  return out.sort((a, b) => a.t - b.t).filter((w) => (seen.has(w.t + w.text) ? false : seen.add(w.t + w.text)));
};

// ---------------- python / transcription ----------------
const venvPy = path.join(ROOT, '.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
/** portable build: runtime/python next to the app folder; dev: .venv; else system python */
export const python = () => {
  const env = process.env.WORKBENCH_PYTHON;
  if (env && fs.existsSync(env)) return env;
  const portable = path.join(ROOT, '..', 'runtime', 'python', 'python.exe');
  if (fs.existsSync(portable)) return portable;
  return fs.existsSync(venvPy) ? venvPy : 'python';
};

/** runs server/transcribe.py; onMsg receives {progress, message}; resolves with {lines, words} */
export const transcribe = (file, { model = 'small', maxChars = 16, language } = {}, onMsg = () => {}) =>
  new Promise((resolve, reject) => {
    const args = [path.join(ROOT, 'server', 'transcribe.py'), file, '--model', model, '--max-chars', String(maxChars)];
    if (language) args.push('--language', language);
    // speech models live inside the workbench folder (models/huggingface), not in the user's C: profile
    const p = spawn(python(), args, { windowsHide: true, env: { ...process.env, HF_HOME: process.env.WORKBENCH_HF_HOME || path.join(ROOT, 'models', 'huggingface'), PYTHONIOENCODING: 'utf-8' } });
    let buf = '';
    let err = '';
    let result = null;
    let words = null;
    p.stdout.on('data', (d) => {
      buf += d.toString('utf8');
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        try {
          const m = JSON.parse(line);
          if (m.result) result = m.result;
          if (m.words) words = m.words;
          onMsg(m);
        } catch {}
      }
    });
    p.stderr.on('data', (d) => (err += d.toString('utf8')));
    p.on('close', (code) => (code === 0 && result ? resolve({ lines: result, words: words ?? [] }) : reject(new Error(err.slice(-1500) || `识别进程退出码 ${code}`))));
  });
