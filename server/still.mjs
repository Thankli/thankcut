// Standalone still renderer (no workbench server needed): used by the MCP plugin.
// Serves the media folder on a random localhost port for the headless browser.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { ROOT, WS, MEDIA } from './lib.mjs';
import { codeChangedAt } from './custom.mjs';
import { withRemotionBrowser } from './win-hide.mjs';

let bundlePromise = null;
let bundledAt = 0;
const getBundle = async () => {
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

const serveMedia = () =>
  new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const f = path.join(MEDIA, path.basename(decodeURIComponent((req.url || '').split('?')[0])));
      if (!f.startsWith(MEDIA) || !fs.existsSync(f)) return res.writeHead(404).end();
      const st = fs.statSync(f);
      const range = req.headers.range?.match(/bytes=(\d*)-(\d*)/);
      if (range) {
        const s = range[1] ? Number(range[1]) : 0;
        const e = range[2] ? Number(range[2]) : st.size - 1;
        res.writeHead(206, { 'Content-Range': `bytes ${s}-${e}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': e - s + 1 });
        fs.createReadStream(f, { start: s, end: e }).pipe(res);
      } else {
        res.writeHead(200, { 'Content-Length': st.size, 'Accept-Ranges': 'bytes' });
        fs.createReadStream(f).pipe(res);
      }
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });

/** render JPEG stills at the given seconds → [{mime, data(base64)}] */
export const renderStillsStandalone = async (project, secs) => {
  const serveUrl = await getBundle();
  const { selectComposition, renderStill } = await import('@remotion/renderer');
  const srv = await serveMedia();
  try {
    const inputProps = { project: { ...project, media: project.media.map(({ peaks, ...m }) => m) }, mediaBase: `http://127.0.0.1:${srv.address().port}` };
    return await withRemotionBrowser(async (puppeteerInstance) => {
      const composition = await selectComposition({ serveUrl, id: 'Main', inputProps, puppeteerInstance });
      const dir = path.join(WS, 'previews');
      fs.mkdirSync(dir, { recursive: true });
      const out = [];
      for (const s of secs) {
        const file = path.join(dir, `mcp-still-${s.toFixed(2)}s.jpg`);
        const frame = Math.min(composition.durationInFrames - 1, Math.round(s * project.fps));
        await renderStill({ composition, serveUrl, inputProps, puppeteerInstance, frame, output: file, scale: 0.5, imageFormat: 'jpeg', jpegQuality: 80 });
        out.push({ mime: 'image/jpeg', data: fs.readFileSync(file).toString('base64') });
      }
      return out;
    });
  } finally {
    srv.close();
  }
};

/**
 * Render one clip component (custom-effects/clips/*.tsx) into a video file.
 * opts: { type, props, seconds, fps, width, height, background, transparent, media: MediaAsset[] }
 * Opaque clips → H.264 MP4; transparent → VP9 WebM with alpha.
 */
export const renderClipFile = async (opts, out, onProgress = () => {}) => {
  const serveUrl = await getBundle();
  const { selectComposition, renderMedia } = await import('@remotion/renderer');
  const srv = await serveMedia();
  try {
    const base = `http://127.0.0.1:${srv.address().port}`;
    const inputProps = {
      type: opts.type,
      props: opts.props,
      seconds: opts.seconds,
      fps: opts.fps,
      width: opts.width,
      height: opts.height,
      background: opts.background,
      transparent: !!opts.transparent,
      media: Object.fromEntries((opts.media ?? []).map((m) => [m.id, base + String(m.src).split('?')[0]])),
    };
    await withRemotionBrowser(async (puppeteerInstance) => {
      const composition = await selectComposition({ serveUrl, id: 'Clip', inputProps, puppeteerInstance });
      await renderMedia({
        composition,
        serveUrl,
        inputProps,
        puppeteerInstance,
        outputLocation: out,
        muted: true,
        ...(opts.transparent ? { codec: 'vp9', imageFormat: 'png', pixelFormat: 'yuva420p' } : { codec: 'h264', crf: 18 }),
        onProgress: ({ progress }) => onProgress(progress),
      });
    });
    return out;
  } finally {
    srv.close();
  }
};
