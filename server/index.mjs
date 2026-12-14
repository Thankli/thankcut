// Local backend for the motion workbench.
// - stores media + project under ./workspace
// - probes / transcodes / extracts waveforms with ffmpeg
// - runs faster-whisper for subtitles
// - renders with Remotion (single files and layered project packages)
import { withRemotionBrowser } from './win-hide.mjs';
import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFile } from 'node:child_process';
import { registerLayeredExport } from './layered.mjs';
import { registerAi } from './ai.mjs';
import { scanCustom, watchCustom, codeChangedAt, lastScan, CUSTOM_DIR } from './custom.mjs';
import { registerProjects, startNewProject } from './projects.mjs';
import { scanMySfx, watchMySfx, lastMySfx, ensureMySfxDir, MY_SFX_DIR, MY_SFX_CACHE } from './mysfx.mjs';
import { ROOT, WS, MEDIA, EXPORTS, PROJECT, newId as id, probe, ingest, mediaFile, projectRev, python, transcribe, saveWords, backupProject } from './lib.mjs';

const PORT = Number(process.env.WORKBENCH_PORT || 3001);
const app = express();

// Allow https://thankli.cn (cloud workbench) and localhost origins to talk to the local engine.
const ALLOWED_ORIGINS = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$|^https:\/\/(www\.)?thankli\.cn$/i;
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Rev, Authorization');
    res.setHeader('Access-Control-Expose-Headers', 'X-Rev');
  }
  if (req.headers['access-control-request-private-network'] === 'true') {
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  next();
});

app.use(express.json({ limit: '200mb' }));
app.use('/media', express.static(MEDIA, { acceptRanges: true }));
// 我的音效 (my-sfx/, converted by server/mysfx.mjs; ids are content hashes, so caching is safe)
app.use('/sfx/my', express.static(MY_SFX_CACHE, { acceptRanges: true, maxAge: '1d' }));
// built-in sound effects (assets/sfx/*.wav, made by scripts/import-sfx.mjs + import-sfx-extra.mjs)
app.use('/sfx', express.static(path.join(ROOT, 'assets', 'sfx'), { acceptRanges: true, maxAge: '1d' }));
app.use('/exports', express.static(EXPORTS));

// ---------------- jobs ----------------
const jobs = new Map();
const newJob = (kind, extra = {}) => {
  const j = {
    id: id(),
    kind,
    status: 'running',
    progress: 0,
    message: '',
    outputPath: null,
    exportsDir: EXPORTS,
    label: '',
    startedAt: Date.now(),
    finishedAt: null,
    result: null,
    error: null,
    ...extra,
  };
  jobs.set(j.id, j);
  return j;
};
app.get('/api/jobs/:id', (req, res) => {
  const j = jobs.get(req.params.id);
  if (!j) return res.status(404).json({ error: '任务不存在' });
  res.json(j);
});

// ---------------- project ----------------
// The revision is derived from project.json on disk, so the UI notices edits made by
// AI agents (wb CLI or direct file edits) and two windows can't overwrite each other.
app.get('/api/project', (_req, res) => {
  res.set('x-rev', projectRev());
  if (!fs.existsSync(PROJECT)) return res.json(null);
  res.type('json').send(fs.readFileSync(PROJECT, 'utf8'));
});
app.get('/api/project/rev', (_req, res) => res.json({ rev: projectRev() }));

// The UI asks whether this server process is older than the code on disk (after an update the
// server has to be restarted; the editor itself reloads on its own).
const STARTED_AT = Date.now();
const serverCodeAt = () => {
  let t = 0;
  const walk = (dir, skip = () => false) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.name.startsWith('.') || skip(p)) continue;
      if (e.isDirectory()) walk(p, skip);
      else if (/\.(mjs|js|ts|py)$/.test(e.name)) t = Math.max(t, fs.statSync(p).mtimeMs);
    }
  };
  walk(path.join(ROOT, 'server'), (p) => p.includes('__pycache__'));
  // what the server imports from src/ (UI components reload by themselves; generated files are written by this server)
  walk(path.join(ROOT, 'src'), (p) => p.includes(path.join('src', 'components')) || p.includes(path.join('src', 'custom')) || p.endsWith('.tsx'));
  return t;
};
app.get('/api/version', (_req, res) => {
  const codeAt = serverCodeAt();
  res.json({ startedAt: STARTED_AT, codeAt, stale: codeAt > STARTED_AT + 2000 });
});
let lastUiBackup = 0;
const clipCount = (p) => (p?.items ?? []).filter((i) => i.track === 'video' || i.track === 'audio').length;
app.post('/api/project', (req, res) => {
  const base = req.get('x-rev');
  if (base && base !== projectRev()) return res.status(409).json({ error: '工程已在别处被修改' });
  // safety net: periodic snapshots of UI saves, plus an extra one whenever clips disappear
  try {
    const prev = fs.existsSync(PROJECT) ? JSON.parse(fs.readFileSync(PROJECT, 'utf8')) : null;
    const lostClips = prev && clipCount(req.body) < clipCount(prev);
    if (lostClips) console.warn(`[server] 保存后视频/音频片段从 ${clipCount(prev)} 个变成 ${clipCount(req.body)} 个，已备份旧版本`);
    if (lostClips || Date.now() - lastUiBackup > 120_000) {
      backupProject(lostClips ? 'before-clip-removal' : 'ui');
      lastUiBackup = Date.now();
    }
  } catch {}
  const tmp = PROJECT + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(req.body, null, 1));
  fs.renameSync(tmp, PROJECT);
  res.json({ ok: true, rev: projectRev() });
});
// older editors: 「新建项目」 now keeps the open project in the project list instead of hiding it in a backup
app.post('/api/project/reset', (_req, res) => {
  startNewProject();
  res.json({ ok: true, rev: projectRev() });
});
registerProjects(app);

// ---------------- media ----------------
const upload = multer({
  storage: multer.diskStorage({
    destination: MEDIA,
    filename: (_req, file, cb) => cb(null, id() + path.extname(file.originalname).toLowerCase()),
  }),
});

app.post('/api/upload', upload.array('files'), async (req, res) => {
  try {
    const out = [];
    for (const f of req.files ?? []) out.push(await ingest(f.path, Buffer.from(f.originalname, 'latin1').toString('utf8')));
    res.json(out);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: String(e.message ?? e) });
  }
});

// Atomic import from Thankli cloud or desktop workbench: ingests one file and appends it to project.media on disk.
app.post('/api/external/import', upload.single('file'), async (req, res) => {
  try {
    const f = req.file;
    if (!f) return res.status(400).json({ error: '缺少上传文件' });
    const rawName = String(req.body?.name || Buffer.from(f.originalname || '素材', 'latin1').toString('utf8'))
      .replace(/[\\/:*?"<>|\r\n\t]/g, '_')
      .trim() || '素材';
    const asset = await ingest(f.path, rawName);
    asset.name = rawName;
    const base = fs.existsSync(PROJECT)
      ? JSON.parse(fs.readFileSync(PROJECT, 'utf8'))
      : {
          name: '未命名项目',
          orientation: 'landscape',
          fps: 30,
          background: '#111111',
          media: [],
          items: [],
          subtitleStyle: { fontSize: 54, color: '#ffffff', strokeColor: '#000000', bottom: 6, background: false },
        };
    const media = Array.isArray(base.media) ? [...base.media] : [];
    if (!media.some((m) => m.id === asset.id)) media.push(asset);
    const nextProject = { ...base, media };
    const tmp = PROJECT + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(nextProject, null, 1));
    fs.renameSync(tmp, PROJECT);
    res.json({ ok: true, asset, rev: projectRev() });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: String(e.message ?? e) });
  }
});

app.delete('/api/media', (req, res) => {
  try {
    fs.unlinkSync(mediaFile(req.query.src));
  } catch {}
  res.json({ ok: true });
});

// ---------------- Thankli workbench speech bridge ----------------
const THANKLI_URL = String(process.env.THANKLI_URL || 'http://127.0.0.1:8766').replace(/\/+$/, '');

app.get('/api/thankli/speeches', async (_req, res) => {
  try {
    const r = await fetch(`${THANKLI_URL}/api/items?kind=speech&limit=100`, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return res.status(502).json({ error: `读取工作台配音失败（HTTP ${r.status}）` });
    const rows = await r.json();
    const speeches = (Array.isArray(rows) ? rows : [])
      .filter((item) => item && item.fileId)
      .map((item) => ({
        id: String(item.id || ''),
        fileId: String(item.fileId),
        title: String(item.title || '未命名配音'),
        body: String(item.body || '').slice(0, 80),
        duration: Number(item.duration || 0),
        format: item.options?.speechFormat === 'mp3' ? 'mp3' : 'wav',
        model: String(item.options?.speechModel || ''),
        created: Number(item.created || 0),
      }));
    res.json({ speeches });
  } catch (e) {
    res.status(502).json({ error: '连接 Thankli 工作台配音列表失败：' + String(e.message ?? e) });
  }
});

app.post('/api/thankli/import-speech', async (req, res) => {
  try {
    const fileId = String(req.body?.fileId || '').trim();
    if (!fileId) return res.status(400).json({ error: '缺少配音文件编号' });
    const r = await fetch(`${THANKLI_URL}/media/${encodeURIComponent(fileId)}`, { signal: AbortSignal.timeout(60_000) });
    if (!r.ok) return res.status(502).json({ error: `下载工作台配音失败（HTTP ${r.status}）` });
    const buf = Buffer.from(await r.arrayBuffer());
    const ct = String(r.headers.get('content-type') || '');
    const rawName = String(req.body?.name || '工作台配音').replace(/[\\/:*?"<>|]/g, '_').trim() || '工作台配音';
    let ext = path.extname(rawName).toLowerCase();
    if (!['.wav', '.mp3', '.m4a', '.ogg', '.flac'].includes(ext)) {
      ext = ct.includes('mpeg') || ct.includes('mp3') ? '.mp3' : '.wav';
    }
    const displayName = rawName.toLowerCase().endsWith(ext) ? rawName : rawName + ext;
    const dest = path.join(MEDIA, id() + ext);
    fs.writeFileSync(dest, buf);
    const asset = await ingest(dest, displayName);
    asset.name = displayName;
    res.json(asset);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: String(e.message ?? e) });
  }
});

// ---------------- transcription ----------------
app.get('/api/health', (_req, res) => {
  execFile(python(), ['-c', 'import faster_whisper; print("ok")'], { windowsHide: true }, (err) => {
    res.json({ ok: true, service: 'thankli-motion-workbench', whisper: !err, python: python() });
  });
});

app.post('/api/transcribe', (req, res) => {
  let file;
  try {
    file = mediaFile(req.body.src);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
  const j = newJob('transcribe');
  j.message = '加载识别模型（首次会下载，可能要几分钟）…';
  transcribe(file, { model: req.body.model || 'small', maxChars: req.body.maxChars || 16, language: req.body.language }, (m) => {
    if (m.progress != null) j.progress = m.progress;
    if (m.message) j.message = m.message;
  })
    .then(({ lines, words }) => {
      j.result = lines;
      const mediaId = String(req.body.mediaId || path.basename(file).replace(/(-h264)?\.[^.]+$/, ''));
      try {
        saveWords(mediaId, words);
      } catch {}
      j.status = 'done';
      j.progress = 1;
    })
    .catch((e) => {
      j.status = 'error';
      j.error = e.message;
    });
  res.json({ jobId: j.id });
});

// ---------------- custom effects (custom-effects/*.tsx) ----------------
try {
  const r = await scanCustom();
  console.log(`自定义动效：${r.effects.length} 个${r.errors.length ? `，${r.errors.length} 个有错误` : ''}`);
} catch (e) {
  console.error('扫描自定义动效失败：', e.message);
}
watchCustom((r) => console.log(`自定义动效已更新：${r.effects.length} 个${r.errors.length ? `，${r.errors.length} 个有错误` : ''}`));
const customInfo = () => ({ dir: CUSTOM_DIR, effects: lastScan().effects.map((e) => ({ type: e.type, label: e.label, file: e.file })), errors: lastScan().errors });
app.get('/api/custom', (_req, res) => res.json(customInfo()));
app.post('/api/custom/rescan', async (_req, res) => {
  try {
    await scanCustom();
    res.json(customInfo());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
// re-render a Remotion video clip with new parameters (same media id, timeline references stay)
app.post('/api/clip/render', async (req, res) => {
  const { mediaId, props, seconds, background, transparent } = req.body ?? {};
  const { makeVideoClip, loadProject } = await import('./tools.mjs');
  const m = loadProject().media.find((x) => x.id === mediaId);
  if (!m?.remotion) return res.status(400).json({ error: '这个素材不是 Remotion 生成的视频片段' });
  const j = newJob('clip');
  res.json({ jobId: j.id });
  try {
    const r = await makeVideoClip({ type: m.remotion.type, mediaId, props, seconds, background, transparent }, (x, msg) => {
      j.progress = Math.min(0.97, x);
      j.message = msg;
    });
    j.status = 'done';
    j.progress = 1;
    j.result = { asset: r.asset };
  } catch (e) {
    j.status = 'error';
    j.error = e.message;
  }
});
app.post('/api/custom/open', (_req, res) => {
  fs.mkdirSync(CUSTOM_DIR, { recursive: true });
  execFile(process.platform === 'win32' ? 'explorer' : process.platform === 'darwin' ? 'open' : 'xdg-open', [CUSTOM_DIR], () => {});
  res.json({ ok: true });
});

// ---------------- 我的音效 (my-sfx/) ----------------
ensureMySfxDir();
const mySfxInfo = () => ({ dir: MY_SFX_DIR, count: lastMySfx().sounds.length, errors: lastMySfx().errors });
const logMySfx = (r, verb) => console.log(`我的音效${verb}：${r.sounds.length} 个${r.errors.length ? `，${r.errors.length} 个文件读不了（${r.errors.map((e) => e.file).join('、')}）` : ''}`);
// in the background: converting a big folder the first time must not hold up the start
scanMySfx()
  .then((r) => logMySfx(r, ''))
  .catch((e) => console.error('扫描我的音效失败：', e.message));
watchMySfx((r) => logMySfx(r, '已更新'));
app.get('/api/my-sfx', (_req, res) => res.json(mySfxInfo()));
app.post('/api/my-sfx/rescan', async (_req, res) => {
  try {
    await scanMySfx();
    res.json(mySfxInfo());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
app.post('/api/my-sfx/open', (_req, res) => {
  ensureMySfxDir();
  execFile(process.platform === 'win32' ? 'explorer' : process.platform === 'darwin' ? 'open' : 'xdg-open', [MY_SFX_DIR], () => {});
  res.json({ ok: true });
});

// ---------------- render ----------------
let bundlePromise = null;
let bundledAt = 0;
const getBundle = async () => {
  // re-bundle when effect code changed since the last bundle (e.g. new effects added)
  if (bundlePromise && codeChangedAt() > bundledAt) bundlePromise = null;
  if (!bundlePromise) {
    bundledAt = Date.now();
    const { bundle } = await import('@remotion/bundler');
    bundlePromise = bundle({ entryPoint: path.join(ROOT, 'src', 'remotion', 'index.ts') }).catch((e) => {
      bundlePromise = null;
      throw e;
    });
  }
  return bundlePromise;
};

const renderLock = { busy: false, jobId: null, lastJobId: null };

app.get('/api/export/info', (_req, res) => {
  const active = renderLock.jobId ? jobs.get(renderLock.jobId) ?? null : null;
  const last = renderLock.lastJobId ? jobs.get(renderLock.lastJobId) ?? null : null;
  res.json({
    exportsDir: EXPORTS,
    activeJob: active?.status === 'running' ? active : null,
    lastJob: last,
  });
});

app.post('/api/render', async (req, res) => {
  if (renderLock.busy) {
    return res.status(409).json({ error: '已经有一个导出任务在进行中', activeJobId: renderLock.jobId });
  }
  const { project, format = 'mp4', range, label } = req.body;
  const transparent = format !== 'mp4';
  const layers = req.body.layers ?? { background: true, video: true, audio: true, subs: true, camera: true };
  if (transparent) layers.background = false;
  const safe = String(label || project.name || 'video').replace(/[\\/:*?"<>|\s]/g, '_').slice(0, 60) || 'video';
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  const ext = { mp4: '.mp4', prores: '.mov', webm: '.webm', png: '' }[format] ?? '.mp4';
  const outName = `${safe}-${stamp}${format === 'png' ? '-png序列' : ''}${ext}`;
  const outputLocation = path.join(EXPORTS, outName);
  const j = newJob('render', {
    outputPath: outputLocation,
    exportsDir: EXPORTS,
    label: outName,
    message: '准备导出…',
  });
  renderLock.busy = true;
  renderLock.jobId = j.id;
  renderLock.lastJobId = j.id;
  res.json({ jobId: j.id, outputPath: outputLocation, exportsDir: EXPORTS });
  try {
    j.progress = 0.02;
    j.message = '正在打包工程…';
    const serveUrl = await getBundle();
    const { selectComposition, renderMedia, renderFrames } = await import('@remotion/renderer');
    const inputProps = { project, layers, mediaBase: `http://127.0.0.1:${PORT}` };
    j.progress = 0.05;
    j.message = '准备渲染引擎…';
    const total = await withRemotionBrowser(async (puppeteerInstance) => {
      const composition = await selectComposition({ serveUrl, id: 'Main', inputProps, puppeteerInstance });
      const last = composition.durationInFrames - 1;
      const frameRange = range ? [Math.max(0, Math.min(last, Math.round(range[0]))), Math.max(0, Math.min(last, Math.round(range[1]) - 1))] : null;
      const frameTotal = frameRange ? frameRange[1] - frameRange[0] + 1 : composition.durationInFrames;
      j.progress = 0.06;
      j.message = `渲染中… 0/${frameTotal} 帧`;
      if (format === 'png') {
        fs.mkdirSync(outputLocation, { recursive: true });
        await renderFrames({
          composition,
          serveUrl,
          inputProps,
          puppeteerInstance,
          outputDir: outputLocation,
          imageFormat: 'png',
          frameRange: frameRange ?? undefined,
          onStart: () => {},
          onFrameUpdate: (done) => {
            j.progress = Math.max(0.06, Math.min(0.99, 0.06 + (done / Math.max(1, frameTotal)) * 0.93));
            j.message = `渲染 PNG 序列… ${done}/${frameTotal} 帧`;
          },
        });
      } else {
        const codecOpts =
          format === 'prores'
            ? { codec: 'prores', proResProfile: '4444', imageFormat: 'png', pixelFormat: 'yuva444p10le' }
            : format === 'webm'
              ? { codec: 'vp9', imageFormat: 'png', pixelFormat: 'yuva420p', crf: 20 }
              : { codec: 'h264', imageFormat: 'png', crf: 15 };
        await renderMedia({
          composition,
          serveUrl,
          ...codecOpts,
          puppeteerInstance,
          frameRange: frameRange ?? undefined,
          muted: !layers.audio && !layers.video,
          outputLocation,
          inputProps,
          onProgress: ({ progress: p, renderedFrames, encodedFrames, stitchStage }) => {
            const ratio = typeof p === 'number' && Number.isFinite(p) ? p : renderedFrames / Math.max(1, frameTotal);
            j.progress = Math.max(0.06, Math.min(0.99, 0.06 + ratio * 0.93));
            if (stitchStage === 'muxing') {
              j.message = `正在封装音视频…`;
            } else if (renderedFrames >= frameTotal && typeof encodedFrames === 'number' && encodedFrames < frameTotal) {
              j.message = `正在编码视频… ${encodedFrames}/${frameTotal} 帧`;
            } else {
              j.message = `渲染中… ${renderedFrames}/${frameTotal} 帧`;
            }
          },
        });
      }
      return frameTotal;
    });
    j.status = 'done';
    j.progress = 1;
    j.message = '导出完成';
    j.finishedAt = Date.now();
    j.result = {
      url: '/exports/' + encodeURIComponent(outName),
      file: outputLocation,
      format,
      playable: format === 'mp4' || format === 'webm',
      frames: total,
    };
  } catch (e) {
    console.error(e);
    j.status = 'error';
    j.finishedAt = Date.now();
    j.error = String(e.stack ?? e.message ?? e).slice(0, 2000);
  } finally {
    renderLock.busy = false;
    renderLock.jobId = null;
  }
});

app.post('/api/reveal', (req, res) => {
  const f = path.resolve(String(req.body.file || EXPORTS));
  const inWorkspace = f.toLowerCase().startsWith(WS.toLowerCase());
  const isJianyingDraft = /JianyingPro/i.test(f) && fs.existsSync(f);
  if (!inWorkspace && !isJianyingDraft) return res.status(400).json({ error: 'bad path' });
  const target = fs.existsSync(f) ? f : EXPORTS;
  if (process.platform === 'win32') spawn('explorer', fs.existsSync(target) && fs.statSync(target).isFile() ? ['/select,', target] : [target], { detached: true });
  else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [fs.statSync(target).isFile() ? path.dirname(target) : target], { detached: true });
  res.json({ ok: true, path: target });
});

const LABELS = { text: '文字', bar: '柱状图', line: '折线图', pie: '饼图', compare: '对比柱', candles: 'K线', counter: '数字', image: '图片', annotate: '标注', transition: '转场', lowerThird: '信息条', backdrop: '背景板', gauge: '仪表盘', timelineTravel: '时间轴', liveLine: '走势线', beforeAfter: '前后对比', spotlight: '聚光', sheen: '扫光', reticle: '准星', scanline: '扫描线', ripple: '波纹', frameSnap: '画框', ambient: '氛围背景', quadSplit: '四宫格', parallax: '视差' };
registerLayeredExport({
  app,
  EXPORTS,
  MEDIA,
  ROOT,
  PORT,
  getBundle,
  newJob,
  python,
  probe,
  renderLock,
  labelOf: (it) => {
    const t = String(it.props.text ?? it.props.title ?? '').replace(/[【】]/g, '').slice(0, 10);
    return (LABELS[it.type] ?? it.type) + (t ? '-' + t : '');
  },
});

// ---------------- built-in AI assistant ----------------
registerAi({
  app,
  /** render a few frames as JPEG for vision models */
  renderStills: async (project, secs) => {
    const serveUrl = await getBundle();
    const { selectComposition, renderStill } = await import('@remotion/renderer');
    const inputProps = { project: { ...project, media: project.media.map(({ peaks, ...m }) => m) }, mediaBase: `http://127.0.0.1:${PORT}` };
    return withRemotionBrowser(async (puppeteerInstance) => {
      const composition = await selectComposition({ serveUrl, id: 'Main', inputProps, puppeteerInstance });
      const dir = path.join(WS, 'previews');
      fs.mkdirSync(dir, { recursive: true });
      const out = [];
      for (const s of secs) {
        const file = path.join(dir, `ai-still-${s.toFixed(2)}s.jpg`);
        const frame = Math.min(composition.durationInFrames - 1, Math.round(s * project.fps));
        await renderStill({ composition, serveUrl, inputProps, puppeteerInstance, frame, output: file, scale: 0.5, imageFormat: 'jpeg', jpegQuality: 80 });
        out.push({ mime: 'image/jpeg', data: fs.readFileSync(file).toString('base64') });
      }
      return out;
    });
  },
});

// ---------------- style templates ----------------
app.get('/api/templates', async (_req, res) => {
  const { listTemplates } = await import('./templates.mjs');
  res.json({ templates: listTemplates() });
});
// 剪辑师 guide: read, save the user's version, restore the default
app.get('/api/editor', async (_req, res) => {
  const { getEditor, defaultEditorBody } = await import('./templates.mjs');
  const body = getEditor()?.body ?? '';
  const def = defaultEditorBody();
  res.json({ body, defaultBody: def, isDefault: body.trim() === def.trim() });
});
app.post('/api/editor', async (req, res) => {
  const { saveEditor, defaultEditorBody, getEditor, EDITOR_FILE } = await import('./templates.mjs');
  const body = req.body?.reset ? defaultEditorBody() : String(req.body?.body ?? '');
  if (!body.trim()) return res.status(400).json({ error: '规范不能是空的' });
  if (body.length > 100_000) return res.status(400).json({ error: '太长了（超过 10 万字）' });
  // keep one backup of the previous version next to it
  if (fs.existsSync(EDITOR_FILE)) fs.copyFileSync(EDITOR_FILE, EDITOR_FILE.replace(/\.md$/, '.bak.md.txt'));
  saveEditor(body);
  res.json({ body: getEditor()?.body ?? body, isDefault: body.trim() === defaultEditorBody().trim() });
});
app.get('/api/template-preview/:file', async (req, res) => {
  const { PREVIEWS_DIR } = await import('./templates.mjs');
  const f = path.join(PREVIEWS_DIR, path.basename(req.params.file));
  if (!fs.existsSync(f)) return res.status(404).end();
  res.set('Cache-Control', 'max-age=3600').sendFile(f);
});
app.get('/api/templates/:id', async (req, res) => {
  const { getTemplate, templatePrompt } = await import('./templates.mjs');
  const t = getTemplate(req.params.id);
  if (!t) return res.status(404).json({ error: '没有这个模板' });
  res.json({ id: t.id, name: t.name, description: t.description, settings: t.settings, prompt: templatePrompt(t) });
});

// ---------------- MCP plugin for Claude / Codex / Gemini CLI / Cursor ----------------
app.get('/api/plugin/status', async (_req, res) => {
  const { pluginStatus, manualConfig } = await import('./plugin-install.mjs');
  res.json({ targets: pluginStatus(), manual: manualConfig() });
});
app.post('/api/plugin/install', async (req, res) => {
  const { installPlugin, pluginStatus } = await import('./plugin-install.mjs');
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : null;
  const report = installPlugin(ids, !!req.body?.remove);
  res.json({ report, targets: pluginStatus() });
});

// ---------------- prebuilt UI (portable build) ----------------
const DIST = path.join(ROOT, 'dist');
if (fs.existsSync(path.join(DIST, 'index.html'))) {
  app.use(express.static(DIST));
  app.get(/^\/(?!api\/|media\/|exports\/).*/, (_req, res) => res.sendFile(path.join(DIST, 'index.html')));
}

const URL_ = `http://127.0.0.1:${PORT}`;
const openBrowser = () => {
  if (!process.env.WORKBENCH_OPEN || process.env.WORKBENCH_OPEN === '0' || process.env.WORKBENCH_OPEN === 'false') return;
  if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', URL_], { detached: true, stdio: 'ignore' });
  else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [URL_], { detached: true, stdio: 'ignore' });
};

// only reachable from this computer (the AI endpoints spend the user's API credits)
const server = app.listen(PORT, '127.0.0.1', () => {
  console.log(`李谢谢动效工作台 · thankli
[server] ${URL_}  workspace: ${WS}`);
  openBrowser();
});
server.on('error', async (e) => {
  if (e.code !== 'EADDRINUSE') throw e;
  // another copy is probably already running: just open it
  try {
    const r = await fetch(`${URL_}/api/health`);
    if (r.ok) {
      console.log(`工作台已经在运行，直接打开 ${URL_}`);
      openBrowser();
      setTimeout(() => process.exit(0), 1500);
      return;
    }
  } catch {}
  console.error(`端口 ${PORT} 被其他程序占用了。可以关掉占用它的程序，或者设置环境变量 WORKBENCH_PORT 换一个端口。`);
  process.exitCode = 1;
});
