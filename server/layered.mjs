// Layered "project file" export: every effect becomes its own transparent clip, placed on
// the same tracks/times in a Premiere / DaVinci XML (xmeml) and a JianYing draft.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { sfxUrl } from '../src/sfx.ts';
import { sfxFile } from './mysfx.mjs';
import { withRemotionBrowser } from './win-hide.mjs';
import { spawn } from 'node:child_process';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const safeName = (s) => String(s || 'video').replace(/[\\/:*?"<>|\r\n\t]/g, '_').trim().slice(0, 50) || 'video';

/** file:// url in the form Premiere writes itself (works in DaVinci too) */
const fileUrl = (p) =>
  'file://localhost/' +
  path
    .resolve(p)
    .replace(/\\/g, '/')
    .split('/')
    .map((seg, i) => (i === 0 && /^[A-Za-z]:$/.test(seg) ? seg.replace(':', '%3a') : encodeURIComponent(seg)))
    .join('/');

const srtTime = (sec) => {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
};

export const buildSrt = (subs, fps) =>
  subs
    .sort((a, b) => a.start - b.start)
    .map((s, i) => `${i + 1}\n${srtTime(s.start / fps)} --> ${srtTime((s.start + s.duration) / fps)}\n${String(s.props.text ?? '').trim()}\n`)
    .join('\n');

/** Final Cut Pro 7 XML (xmeml v4) — imported by Premiere Pro and DaVinci Resolve */
export const buildXml = ({ name, fps, width, height, duration, videoTracks, audioTracks }) => {
  const rate = `<rate><timebase>${fps}</timebase><ntsc>FALSE</ntsc></rate>`;
  const seen = new Set();
  let n = 0;
  const fileXml = (f) => {
    if (seen.has(f.id)) return `<file id="${f.id}"/>`;
    seen.add(f.id);
    const v = f.video ? `<video><samplecharacteristics>${rate}<width>${f.width}</width><height>${f.height}</height></samplecharacteristics></video>` : '';
    const a = f.audio ? `<audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics><channelcount>2</channelcount></audio>` : '';
    return `<file id="${f.id}"><name>${esc(f.name)}</name><pathurl>${fileUrl(f.path)}</pathurl>${rate}<duration>${f.frames}</duration><media>${v}${a}</media></file>`;
  };
  const level = (vol) =>
    vol === 1 || vol == null
      ? ''
      : `<filter><effect><name>Audio Levels</name><effectid>audiolevels</effectid><effectcategory>audiolevels</effectcategory><effecttype>audiolevels</effecttype><mediatype>audio</mediatype><parameter><parameterid>level</parameterid><name>Level</name><valuemin>0</valuemin><valuemax>3.98109</valuemax><value>${vol}</value></parameter></effect></filter>`;
  const clip = (c, kind) =>
    `<clipitem id="clipitem-${++n}"><name>${esc(c.name)}</name><enabled>TRUE</enabled><duration>${c.file.frames}</duration>${rate}` +
    `<start>${c.start}</start><end>${c.start + c.dur}</end><in>${c.in}</in><out>${c.in + c.dur}</out>${fileXml(c.file)}` +
    (kind === 'audio' ? `<sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack>${level(c.volume)}` : '') +
    `</clipitem>`;
  const track = (clips, kind) => `<track>${clips.map((c) => clip(c, kind)).join('')}<enabled>TRUE</enabled><locked>FALSE</locked></track>`;
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4"><sequence id="sequence-1"><name>${esc(name)}</name><duration>${duration}</duration>${rate}` +
    `<timecode>${rate}<string>00:00:00:00</string><frame>0</frame><displayformat>NDF</displayformat></timecode><media>` +
    `<video><format><samplecharacteristics>${rate}<width>${width}</width><height>${height}</height><pixelaspectratio>square</pixelaspectratio><anamorphic>FALSE</anamorphic></samplecharacteristics></format>` +
    videoTracks.map((t) => track(t, 'video')).join('') +
    `</video><audio><numOutputChannels>2</numOutputChannels>` +
    audioTracks.map((t) => track(t, 'audio')).join('') +
    `</audio></media></sequence></xmeml>\n`
  );
};

export const defaultJianyingRoot = () => {
  const c = [
    path.join(process.env.LOCALAPPDATA || '', 'JianyingPro', 'User Data', 'Projects', 'com.lveditor.draft'),
    path.join(os.homedir(), 'JianyingPro Drafts'),
  ];
  return c.find((p) => p && fs.existsSync(p)) ?? null;
};

/**
 * ctx: { app, EXPORTS, MEDIA, ROOT, PORT, getBundle, newJob, python, probe, renderLock }
 */
export const registerLayeredExport = (ctx) => {
  const { app, EXPORTS, MEDIA, ROOT, PORT } = ctx;

  app.get('/api/jianying-root', (_req, res) => res.json({ root: defaultJianyingRoot() }));

  app.post('/api/export-package', async (req, res) => {
    if (ctx.renderLock.busy) {
      return res.status(409).json({ error: '已经有一个导出任务在进行中', activeJobId: ctx.renderLock.jobId });
    }
    const { project, targets = { xml: true, jianying: true }, camera = 'bake', subs = true, jianyingRoot = null } = req.body;
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    const pkgName = `${safeName(project.name)}-工程-${stamp}`;
    const dir = path.join(EXPORTS, pkgName);
    const j = ctx.newJob('package', {
      outputPath: dir,
      exportsDir: EXPORTS,
      label: pkgName,
      message: '准备导出拆层工程…',
    });
    ctx.renderLock.busy = true;
    ctx.renderLock.jobId = j.id;
    ctx.renderLock.lastJobId = j.id;
    res.json({ jobId: j.id, outputPath: dir, exportsDir: EXPORTS });
    try {
      const fps = project.fps;
      const portrait = project.orientation === 'portrait';
      const W = portrait ? 1080 : 1920;
      const H = portrait ? 1920 : 1080;
      const items = project.items;
      const media = new Map(project.media.map((m) => [m.id, m]));
      const camItems0 = items.filter((i) => i.track === 'camera');
      const bake0 = camera === 'bake' && camItems0.length > 0;
      // background-track items are baked into the base video when the camera is baked
      // (picture-in-picture reveals them); otherwise they become their own bottom layer
      const fx = items
        .filter((i) => i.track.startsWith('fx') || (!bake0 && i.track === 'bg'))
        .sort((a, b) => a.track.localeCompare(b.track) || a.start - b.start);
      const camItems = items.filter((i) => i.track === 'camera');
      const bake = camera === 'bake' && camItems.length > 0;
      const end = Math.max(fps, ...items.map((i) => i.start + i.duration));

      const layersDir = path.join(dir, 'layers');
      const mediaDir = path.join(dir, 'media');
      fs.mkdirSync(layersDir, { recursive: true });
      fs.mkdirSync(mediaDir, { recursive: true });

      // ---- link source media into the package (hard link = no extra disk space) ----
      const linked = new Map();
      const linkMedia = (m) => {
        if (linked.has(m.id)) return linked.get(m.id);
        const src = path.join(MEDIA, path.basename(m.src));
        const dst = path.join(mediaDir, path.basename(m.src));
        if (!fs.existsSync(dst)) {
          try {
            fs.linkSync(src, dst);
          } catch {
            fs.copyFileSync(src, dst);
          }
        }
        linked.set(m.id, dst);
        return dst;
      };

      // ---- renders ----
      j.progress = 0.02;
      j.message = '正在打包工程…';
      const serveUrl = await ctx.getBundle();
      const { selectComposition, renderMedia } = await import('@remotion/renderer');
      const totalFrames = fx.reduce((s, i) => s + i.duration, 0) + (bake ? end : 0);
      j.progress = 0.05;
      j.message = fx.length ? `准备渲染 ${fx.length} 个透明动效层…` : '准备整理媒体素材…';
      let doneFrames = 0;

      const fxLanes = [...new Set(fx.map((it) => it.track).filter((t) => /^fx\d+$/.test(t)))].sort((a, b) => Number(a.slice(2)) - Number(b.slice(2)));
      const layerClips = { bg: [], ...Object.fromEntries(fxLanes.map((t) => [t, []])) };
      const FX_ONLY = { background: false, video: false, audio: false, subs: false, camera: false, bg: true };
      const main = []; // {path, name, start, dur, in, still, volume, hasAudio, width, height, frames}

      if (fx.length > 0 || bake) {
        await withRemotionBrowser(async (puppeteerInstance) => {
          const render = async ({ layers, range, out, prores, label }) => {
            const inputProps = { project, layers, mediaBase: `http://127.0.0.1:${PORT}` };
            const composition = await selectComposition({ serveUrl, id: 'Main', inputProps, puppeteerInstance });
            const last = composition.durationInFrames - 1;
            const fr = [Math.max(0, range[0]), Math.min(last, range[1] - 1)];
            const clipFrames = Math.max(1, fr[1] - fr[0] + 1);
            const base = doneFrames;
            j.message = `渲染 ${label}… 0/${clipFrames} 帧`;
            await renderMedia({
              composition,
              serveUrl,
              inputProps,
              puppeteerInstance,
              frameRange: fr,
              outputLocation: out,
              ...(prores ? { codec: 'prores', proResProfile: '4444', imageFormat: 'png', pixelFormat: 'yuva444p10le', muted: true } : { codec: 'h264', crf: 16 }),
              onProgress: ({ progress: clipProg, renderedFrames, stitchStage }) => {
                const effDone = typeof clipProg === 'number' && Number.isFinite(clipProg) ? clipProg * clipFrames : renderedFrames;
                j.progress = Math.max(0.05, Math.min(0.92, 0.05 + ((base + effDone) / Math.max(1, totalFrames)) * 0.87));
                j.message = stitchStage === 'muxing'
                  ? `封装 ${label}…`
                  : `渲染 ${label}… ${renderedFrames}/${clipFrames} 帧`;
              },
            });
            doneFrames += clipFrames;
            j.progress = Math.max(0.05, Math.min(0.92, 0.05 + (doneFrames / Math.max(1, totalFrames)) * 0.87));
          };

          let idx = 0;
          for (const it of fx) {
            idx++;
            const label = (ctx.labelOf?.(it) ?? it.type).replace(/[\\/:*?"<>|\s]/g, '_').slice(0, 30);
            const file = path.join(layersDir, `${String(idx).padStart(2, '0')}_${it.track}_${label}_${(it.start / fps).toFixed(2)}s.mov`);
            await render({ layers: { ...FX_ONLY, only: [it.id] }, range: [it.start, it.start + it.duration], out: file, prores: true, label: `动效 ${idx}/${fx.length}` });
            layerClips[it.track].push({ path: file, name: path.basename(file), start: it.start, dur: it.duration });
          }

          if (bake) {
            const file = path.join(mediaDir, 'base_video_含镜头效果.mp4');
            await render({ layers: { background: true, video: true, audio: false, subs: false, camera: true, bg: true }, range: [0, end], out: file, prores: false, label: '视频+镜头效果' });
            const info = await ctx.probe(file);
            main.push({ path: file, name: path.basename(file), start: 0, dur: end, in: 0, volume: 1, hasAudio: !!info.audio, width: W, height: H, frames: end });
          }
        });
      }

      // ---- main video track ----
      if (!bake) {
        for (const it of items.filter((i) => i.track === 'video').sort((a, b) => a.start - b.start)) {
          const m = media.get(it.props.mediaId);
          if (!m) continue;
          const p = linkMedia(m);
          const still = m.kind === 'image';
          const hasAudio = still ? false : !!(await ctx.probe(p)).audio;
          main.push({
            path: p,
            name: m.name,
            start: it.start,
            dur: it.duration,
            in: still ? 0 : Math.round(it.props.trimStart ?? 0),
            still,
            volume: it.props.muted ? 0 : it.props.volume ?? 1,
            hasAudio,
            width: m.width ?? W,
            height: m.height ?? H,
            frames: still ? it.duration : Math.round(m.duration * fps),
          });
        }
      }
      const audio = [];
      for (const it of items.filter((i) => i.track === 'audio').sort((a, b) => a.start - b.start)) {
        const m = media.get(it.props.mediaId);
        if (!m) continue;
        audio.push({ path: linkMedia(m), name: m.name, start: it.start, dur: it.duration, in: Math.round(it.props.trimStart ?? 0), volume: it.props.muted ? 0 : it.props.volume ?? 1, frames: Math.round(m.duration * fps) });
      }

      // music and sound effects: one export track each (fades / ducking are not carried over, only the volume)
      const extraAudio = [];
      for (const [t, label] of [['music', '音乐'], ['sfx1', '音效1'], ['sfx2', '音效2']]) {
        const clips = [];
        for (const it of items.filter((i) => i.track === t).sort((a, b) => a.start - b.start)) {
          if (t === 'music') {
            const m = media.get(it.props.mediaId);
            if (!m) continue;
            clips.push({ path: linkMedia(m), name: m.name, start: it.start, dur: it.duration, in: Math.round(it.props.trimStart ?? 0), volume: it.props.muted ? 0 : it.props.volume ?? 0.4, frames: Math.round(m.duration * fps) });
          } else {
            const src = sfxFile(it.props.sound, sfxUrl);
            if (!fs.existsSync(src)) continue;
            const dst = path.join(mediaDir, `sfx-${path.basename(src)}`);
            if (!fs.existsSync(dst)) fs.copyFileSync(src, dst);
            clips.push({ path: dst, name: path.basename(dst), start: it.start, dur: it.duration, in: 0, volume: it.props.muted ? 0 : it.props.volume ?? 0.6, frames: it.duration });
          }
        }
        if (clips.length) extraAudio.push({ label, clips });
      }

      // ---- subtitles ----
      const subItems = items.filter((i) => i.track === 'sub' && String(i.props.text ?? '').trim());
      const srtPath = subs && subItems.length ? path.join(dir, '字幕.srt') : null;
      if (srtPath) fs.writeFileSync(srtPath, '﻿' + buildSrt(subItems, fps), 'utf8');

      const outputs = { dir, layers: fx.length, xml: null, srt: srtPath, draft: null, installed: null };

      // ---- XML for Premiere / DaVinci ----
      if (targets.xml) {
        j.progress = Math.max(j.progress, 0.93);
        j.message = '正在生成 PR / 达芬奇 XML…';
        let fid = 0;
        const files = new Map();
        const fileOf = (c, video, audio) => {
          if (!files.has(c.path)) files.set(c.path, { id: `file-${++fid}`, name: path.basename(c.path), path: c.path, frames: c.frames ?? c.dur, width: c.width ?? W, height: c.height ?? H, video, audio });
          return files.get(c.path);
        };
        const v1 = main.map((c) => ({ ...c, file: fileOf(c, true, c.hasAudio) }));
        const vbg = layerClips.bg.map((c) => ({ ...c, in: 0, file: fileOf({ ...c, frames: c.dur }, true, false) }));
        const vfx = fxLanes.map((t) => layerClips[t].map((c) => ({ ...c, in: 0, file: fileOf({ ...c, frames: c.dur }, true, false) }))).filter((t) => t.length);
        const a1 = main.filter((c) => c.hasAudio && !c.still).map((c) => ({ ...c, file: fileOf(c, true, true) }));
        const a2 = audio.map((c) => ({ ...c, file: fileOf(c, false, true) }));
        const aExtra = extraAudio.map((t) => t.clips.map((c) => ({ ...c, file: fileOf(c, false, true) })));
        const xml = buildXml({
          name: project.name || 'video',
          fps,
          width: W,
          height: H,
          duration: end,
          videoTracks: [...(vbg.length ? [vbg] : []), v1, ...vfx],
          audioTracks: [a1, a2, ...aExtra].filter((t) => t.length),
        });
        outputs.xml = path.join(dir, `${safeName(project.name)}_PR达芬奇.xml`);
        fs.writeFileSync(outputs.xml, xml, 'utf8');
      }

      // ---- JianYing draft ----
      if (targets.jianying) {
        j.progress = Math.max(j.progress, 0.96);
        j.message = '正在生成剪映草稿…';
        const toSec = (f) => f / fps;
        const manifest = {
          name: `${safeName(project.name)}-${stamp}`,
          width: W,
          height: H,
          fps,
          out_root: path.join(dir, '剪映草稿'),
          main: main.map((c) => ({ path: c.path, start: toSec(c.start), dur: toSec(c.dur), src_start: toSec(c.in), volume: c.volume, still: !!c.still })),
          bg: layerClips.bg.map((c) => ({ path: c.path, start: toSec(c.start), dur: toSec(c.dur) })),
          fx: fxLanes.map((t) => layerClips[t].map((c) => ({ path: c.path, start: toSec(c.start), dur: toSec(c.dur) }))),
          audio: audio.map((c) => ({ path: c.path, start: toSec(c.start), dur: toSec(c.dur), src_start: toSec(c.in), volume: c.volume })),
          audio_extra: extraAudio.map((t) => ({ name: t.label, clips: t.clips.map((c) => ({ path: c.path, start: toSec(c.start), dur: toSec(c.dur), src_start: toSec(c.in), volume: c.volume })) })),
          srt: srtPath,
          install_root: jianyingRoot || null,
        };
        const mf = path.join(dir, '.jianying-manifest.json');
        fs.writeFileSync(mf, JSON.stringify(manifest), 'utf8');
        const out = await new Promise((resolve, reject) => {
          const p = spawn(ctx.python(), [path.join(ROOT, 'server', 'jianying_draft.py'), mf], { windowsHide: true, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
          let so = '';
          let se = '';
          p.stdout.on('data', (d) => (so += d.toString('utf8')));
          p.stderr.on('data', (d) => (se += d.toString('utf8')));
          p.on('close', (code) => (code === 0 ? resolve(so) : reject(new Error(se.slice(-1500) || `退出码 ${code}`))));
        });
        const r = JSON.parse(out.trim().split('\n').pop());
        outputs.draft = r.draft;
        outputs.installed = r.installed;
        fs.rmSync(mf, { force: true });
      }

      fs.writeFileSync(
        path.join(dir, '导入说明.txt'),
        [
          'PR：文件 → 导入 → 选择 *_PR达芬奇.xml；字幕：导入 字幕.srt 后拖到时间轴。',
          '达芬奇：文件 → 导入 → 时间线 → 选择 *_PR达芬奇.xml（勾选「自动导入源片段到媒体池」）；字幕：在媒体池导入 字幕.srt 拖到字幕轨。',
          '剪映：' + (outputs.installed ? '草稿已装进剪映草稿箱，重启剪映或进出一次任意草稿即可看到。' : '把「剪映草稿」里的文件夹复制到剪映草稿箱（剪映 → 全局设置 → 草稿位置），然后重启剪映。'),
          '',
          'layers 文件夹里每个 .mov 都是一个透明动效，可以单独替换；media 里是原始素材。',
          '请不要单独移动这个文件夹里的文件，工程文件是按这里的路径引用素材的。',
        ].join('\r\n'),
        'utf8',
      );

      j.status = 'done';
      j.progress = 1;
      j.message = '工程导出完成';
      j.finishedAt = Date.now();
      j.result = outputs;
    } catch (e) {
      console.error(e);
      j.status = 'error';
      j.finishedAt = Date.now();
      j.error = String(e.stack ?? e.message ?? e).slice(0, 2000);
    } finally {
      ctx.renderLock.busy = false;
      ctx.renderLock.jobId = null;
    }
  });
};
