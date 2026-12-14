#!/usr/bin/env node
// wb — command line for AI agents (Claude Code, Codex, Gemini CLI, Kimi CLI, Cursor, Cline, opencode…)
// Run `node scripts/wb.mjs help`.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { ROOT, WS, MEDIA, newId, ingest, readProject, writeProject, transcribe, saveWords, backupProject } from '../server/lib.mjs';
import { applyPatch, validateProject, catalogMarkdown, projectSummary, extractJson } from '../src/patch.ts';
import { buildAgentsMd } from '../src/aiGuide.ts';
import { emptyProject } from '../src/defaults.ts';
import { dims } from '../src/types.ts';
import { scanCustom, CUSTOM_DIR } from '../server/custom.mjs';

const [cmd, ...rest] = process.argv.slice(2);
const flags = new Map();
const args = [];
for (let i = 0; i < rest.length; i++) {
  const a = rest[i];
  if (a.startsWith('--')) {
    const k = a.slice(2);
    const next = rest[i + 1];
    if (next != null && !next.startsWith('--') && !['dry-run', 'json', 'video'].includes(k)) {
      flags.set(k, next);
      i++;
    } else flags.set(k, true);
  } else args.push(a);
}

const out = (s = '') => process.stdout.write(s + '\n');
const fail = (s) => {
  process.stderr.write('✖ ' + s + '\n');
  process.exit(1);
};
const load = () => {
  const p = readProject();
  return p ? { ...emptyProject(), ...p } : emptyProject();
};
const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
const save = (p, why) => {
  backupProject(why);
  writeProject(p);
};
const findMedia = (p, ref) => p.media.find((m) => m.id === ref) ?? p.media.find((m) => m.name === ref) ?? p.media.find((m) => m.name.replace(/\.[^.]+$/, '') === ref);
const report = (r) => {
  for (const w of r.warnings) out('  ⚠ ' + w);
  for (const e of r.errors) out('  ✖ ' + e);
};

const HELP = `wb — 动效工作台命令行（给 AI 助手用）

  status                          当前工程：素材、时间轴片段、字幕（带时间）
  catalog [--json]                全部动效类型 / 参数 / 预设
  apply <patch.json|-> [--dry-run]  应用编辑指令（时间用秒），先校验再写入
  check                           校验整个工程
  add-media <文件...> [--to video|audio]  导入素材（--to：同时放到该轨道末尾）
  transcribe <素材id|文件名> [--model small|medium|large-v3] [--max-chars 16]
                                  识别字幕写进字幕轨；逐字时间戳存到 workspace/transcripts/
  still <秒> [秒...] [--scale 0.5]  渲染这些时间点的画面到 workspace/previews/
  search <关键词> [--video] [--source pexels|pixabay|wikimedia]  搜索网上的图片 / 视频素材（附版权许可）
  import <网址> [--name 名称]       下载图片 / 视频到素材库（search 结果里的网址也可以）
  template [模板id]                 列出风格模板 / 输出模板的完整制作说明
  auto-sfx [--template 模板id] [--density low|normal|high] [--seed 数字]
                                  按画面自动配音效（跟着动作和文字选声音，替换之前自动加的；换 seed 换一组）
  review                          剪辑师检查：列出时间轴上的剪辑问题（带时间、片段 id、修改建议）
  custom                          检查 custom-effects/ 里的自定义动效（Remotion 组件），列出可用的和有错误的
  remotion <工程文件夹或.tsx>        读出一个 Remotion 工程的源代码和素材路径（用来翻译成时间轴）
  clip <名字> [--at 秒] [--seconds 秒] [--props JSON] [--transparent]
                                  把 custom-effects/clips/<名字>.tsx 渲染成视频片段放进素材库（同名 = 重新渲染替换）
  docs                            重新生成 AGENTS.md / CLAUDE.md / GEMINI.md / docs/effects.md

编辑指令格式见 AGENTS.md。工作台界面会自动载入这里的修改。`;

const commands = {
  help: () => out(HELP),

  'auto-sfx': async () => {
    const { autoSfx } = await import('../src/sfx.ts');
    const { getTemplate } = await import('../server/templates.mjs');
    const t = flags.get('template') ? getTemplate(String(flags.get('template'))) : null;
    const p = load();
    const r = autoSfx(p, t?.sfx ?? {}, { density: flags.get('density') || 'normal', seed: flags.get('seed') ? Number(flags.get('seed')) : undefined });
    save({ ...p, items: r.items }, 'sfx');
    out(`✔ 自动配音效 ${r.count} 个，${r.variety} 种声音${r.top ? `（最多的「${r.top.sound}」${r.top.n} 次）` : ''}${r.removed ? `，替换了之前自动加的 ${r.removed} 个` : ''}`);
  },

  review: async () => {
    const { reviewProject, formatReview } = await import('../src/review.ts');
    const r = reviewProject(load());
    out(formatReview(r));
    if (r.issues.some((i) => i.level === 'severe')) process.exitCode = 2;
  },

  custom: async () => {
    const r = await scanCustom();
    out(`自定义动效文件夹：${CUSTOM_DIR}`);
    if (!r.effects.length) out('（还没有可用的自定义动效）');
    for (const e of r.effects) out(`✔ ${e.type}  「${e.label}」 ${e.file}  默认 ${e.seconds} 秒  参数：${e.fields.map((f) => `${f.key}(${f.kind})`).join(', ') || '无'}（另有 x / y / scale / opacity）`);
    for (const e of r.errors) out(`✖ ${e.file}：${e.message}`);
    if (r.errors.length) process.exitCode = 1;
  },

  clip: async () => {
    if (!args[0]) fail('用法：clip <名字> [--at 秒] [--seconds 秒] [--props JSON] [--transparent]');
    const { makeVideoClip } = await import('../server/tools.mjs');
    let props = {};
    if (flags.get('props')) {
      try {
        props = JSON.parse(String(flags.get('props')));
      } catch (e) {
        fail('--props 不是合法的 JSON：' + e.message);
      }
    }
    const type = 'v-' + args[0].replace(/^[cv]-/, '').replace(/\.(tsx|jsx)$/i, '');
    let lastPct = -1;
    const r = await makeVideoClip(
      { type, props, seconds: flags.get('seconds') ? Number(flags.get('seconds')) : undefined, transparent: flags.get('transparent') ? true : undefined },
      (x) => {
        const pct = Math.floor(x * 10) * 10;
        if (pct !== lastPct) process.stderr.write(`  渲染 ${(lastPct = pct)}%\n`);
      },
    );
    out(`✔ ${r.created ? '已生成' : '已重新生成'}视频片段「${r.asset.name}」 素材 id=${r.asset.id}  ${r.asset.duration.toFixed(1)} 秒`);
    if (flags.get('at') != null) {
      const item = r.asset.remotion.transparent
        ? { type: 'image', at: Number(flags.get('at')), dur: r.asset.duration, props: { mediaId: r.asset.id, w: 100, enter: 'none', exit: 'none', shadow: false, radius: 0 } }
        : { type: 'clip', media: r.asset.id, at: Number(flags.get('at')) };
      const pr = applyPatch(load(), { items: [item] });
      report(pr);
      if (pr.errors.length) fail('放上时间轴失败');
      save(pr.project, 'clip');
      out(`✔ 已放到时间轴 ${Number(flags.get('at')).toFixed(2)} 秒`);
    }
  },

  remotion: async () => {
    if (!args[0]) fail('用法：remotion <Remotion 工程文件夹或 .tsx 文件>');
    const { readRemotionProject } = await import('../server/tools.mjs');
    out(readRemotionProject(args[0], 400_000));
  },

  status: () => {
    const p = load();
    out(projectSummary(p));
    const v = validateProject(p);
    if (v.errors.length) {
      out('\n工程有问题：');
      report({ errors: v.errors, warnings: [] });
    }
  },

  catalog: async () => {
    if (flags.get('json')) {
      const { DEFS, PRESETS } = await import('../src/effects/registry.ts');
      out(JSON.stringify({ types: DEFS, presets: PRESETS }, null, 1));
    } else out(catalogMarkdown());
  },

  check: () => {
    const v = validateProject(load());
    report(v);
    out(v.errors.length ? `✖ ${v.errors.length} 个错误` : `✔ 工程没有错误${v.warnings.length ? `（${v.warnings.length} 个提示）` : ''}`);
    if (v.errors.length) process.exit(1);
  },

  apply: () => {
    const src = args[0];
    if (!src) fail('用法：wb apply <patch.json>（或 - 从标准输入读取）');
    const text = src === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(path.resolve(src), 'utf8');
    let patch;
    try {
      patch = JSON.parse(text);
    } catch {
      try {
        patch = extractJson(text);
      } catch (e) {
        fail('patch 不是合法 JSON：' + e.message);
      }
    }
    const before = load();
    const r = applyPatch(before, patch);
    out(`新增 ${r.added.length} · 修改 ${r.updated.length} · 删除 ${r.removed.length}`);
    report(r);
    if (r.errors.length) fail(`有 ${r.errors.length} 个错误，没有写入。修正后重试。`);
    if (flags.get('dry-run')) return out('✔ 校验通过（--dry-run，未写入）');
    save(r.project, 'before-apply');
    out(`✔ 已写入。新片段 id：${r.added.join(', ') || '—'}`);
  },

  'add-media': async () => {
    if (!args.length) fail('用法：wb add-media <文件...> [--to video|audio]');
    const p = load();
    const added = [];
    for (const f of args) {
      const abs = path.resolve(f);
      if (!fs.existsSync(abs)) fail('找不到文件 ' + abs);
      const dst = path.join(MEDIA, newId() + path.extname(abs).toLowerCase());
      fs.copyFileSync(abs, dst);
      out(`导入 ${path.basename(abs)} …`);
      const asset = await ingest(dst, path.basename(abs));
      p.media.push(asset);
      added.push(asset);
      out(`  id=${asset.id} ${asset.kind}${asset.duration ? ' ' + asset.duration.toFixed(2) + '秒' : ''}`);
    }
    let proj = p;
    const to = flags.get('to');
    if (to) {
      const track = to === 'audio' ? 'audio' : 'video';
      let at = proj.items.filter((i) => i.track === track).reduce((m, i) => Math.max(m, i.start + i.duration), 0) / proj.fps;
      const items = [];
      for (const a of added) {
        if (track === 'audio' && a.kind === 'image') continue;
        items.push({ type: track === 'audio' ? 'audioClip' : 'clip', media: a.id, at });
        at += a.kind === 'image' ? 5 : a.duration;
      }
      const r = applyPatch(proj, { items });
      report(r);
      if (r.errors.length) fail('放到时间轴失败');
      proj = r.project;
    }
    save(proj, 'before-add-media');
    out('✔ 完成');
  },

  transcribe: async () => {
    const p = load();
    const m = findMedia(p, args[0]);
    if (!m) fail(`找不到素材 "${args[0] ?? ''}"。可用：${p.media.map((x) => `${x.id}=${x.name}`).join('，') || '无'}`);
    if (m.kind === 'image') fail('图片不能识别字幕');
    const file = path.join(MEDIA, path.basename(m.src));
    let last = '';
    const { lines, words } = await transcribe(file, { model: flags.get('model') || 'small', maxChars: Number(flags.get('max-chars') || 16) }, (msg) => {
      if (msg.message && msg.message !== last) {
        last = msg.message;
        process.stderr.write('  ' + msg.message + '\n');
      }
    });
    saveWords(m.id, words);
    const fps = p.fps;
    const fresh = load(); // re-read in case the UI saved meanwhile
    let clips = fresh.items.filter((i) => (i.track === 'video' || i.track === 'audio') && i.props.mediaId === m.id);
    clips = clips.filter((c, k) => clips.findIndex((o) => o.start === c.start && o.duration === c.duration) === k);
    const ranges = clips.length ? clips.map((c) => ({ start: c.start, end: c.start + c.duration, trim: c.props.trimStart ?? 0 })) : [{ start: 0, end: Number.MAX_SAFE_INTEGER, trim: 0 }];
    const subs = [];
    const timelineWords = [];
    for (const r of ranges) {
      for (const l of lines) {
        let a = Math.round(l.start * fps) - r.trim + r.start;
        let b = Math.round(l.end * fps) - r.trim + r.start;
        if (b <= r.start || a >= r.end) continue;
        a = Math.max(a, r.start);
        b = Math.min(b, r.end);
        if (b - a >= 3) subs.push({ id: newId(), track: 'sub', type: 'subtitle', start: a, duration: b - a, props: { text: l.text } });
      }
      for (const w of words) {
        const t = (Math.round(w.start * fps) - r.trim + r.start) / fps;
        if (t * fps >= r.start && t * fps < r.end) timelineWords.push({ t: +t.toFixed(3), end: +((Math.round(w.end * fps) - r.trim + r.start) / fps).toFixed(3), text: w.text });
      }
    }
    subs.sort((x, y) => x.start - y.start);
    for (let i = 0; i < subs.length - 1; i++) {
      const gap = subs[i + 1].start - (subs[i].start + subs[i].duration);
      if (gap > 0 && gap < fps * 0.35) subs[i].duration += gap;
    }
    fresh.items = [...fresh.items.filter((i) => !(i.track === 'sub' && ranges.some((r) => i.start < r.end && r.start < i.start + i.duration))), ...subs];
    save(fresh, 'before-transcribe');
    const tdir = path.join(WS, 'transcripts');
    fs.mkdirSync(tdir, { recursive: true });
    const tfile = path.join(tdir, `${m.id}.json`);
    fs.writeFileSync(tfile, JSON.stringify({ media: m.name, note: 't/end 是时间轴上的秒数（已按片段位置和裁剪换算）', lines: subs.map((s) => ({ t: s.start / fps, end: (s.start + s.duration) / fps, text: s.props.text })), words: timelineWords }, null, 1));
    out(`✔ ${subs.length} 条字幕已写入字幕轨${clips.length ? '' : '（素材不在时间轴上，按 0 秒起放置）'}`);
    out(`  逐字时间戳：${path.relative(ROOT, tfile)}`);
    for (const s of subs) out(`  ${(s.start / fps).toFixed(2)}–${((s.start + s.duration) / fps).toFixed(2)}s  ${s.props.text}`);
  },

  still: async () => {
    const secs = args.map(Number).filter((n) => Number.isFinite(n) && n >= 0);
    if (!secs.length) fail('用法：wb still <秒> [秒...]');
    const p = load();
    const { bundle } = await import('@remotion/bundler');
    const { selectComposition, renderStill } = await import('@remotion/renderer');
    // serve media to the headless browser
    const srv = http.createServer((req, res) => {
      const f = path.join(MEDIA, path.basename(decodeURIComponent((req.url || '').split('?')[0])));
      if (!fs.existsSync(f)) return res.writeHead(404).end();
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
    await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    const port = srv.address().port;
    try {
      process.stderr.write('  打包中…\n');
      const serveUrl = await bundle({ entryPoint: path.join(ROOT, 'src', 'remotion', 'index.ts') });
      const inputProps = { project: { ...p, media: p.media.map(({ peaks, ...m }) => m) }, mediaBase: `http://127.0.0.1:${port}` };
      const composition = await selectComposition({ serveUrl, id: 'Main', inputProps });
      const dir = path.join(WS, 'previews');
      fs.mkdirSync(dir, { recursive: true });
      const { width, height } = dims(p);
      for (const s of secs) {
        const frame = Math.min(composition.durationInFrames - 1, Math.round(s * p.fps));
        const file = path.join(dir, `still-${s.toFixed(2)}s.png`);
        await renderStill({ composition, serveUrl, inputProps, frame, output: file, scale: Number(flags.get('scale') || 0.5) });
        out(`✔ ${path.relative(ROOT, file)}  （${s.toFixed(2)} 秒，原尺寸 ${width}x${height}）`);
      }
    } finally {
      srv.close();
    }
  },

  search: async () => {
    const { searchMedia } = await import('../server/tools.mjs');
    const rows = await searchMedia({ query: args.join(' '), kind: flags.get('video') ? 'video' : 'photo', source: flags.get('source') || 'auto', count: 8 });
    for (const r of rows) out(`${r.kind === 'video' ? '视频' : '图片'} ${r.size}${r.duration ? ' ' + r.duration + '秒' : ''} ｜ ${r.title}
  网址：${r.url}
  来源：${r.credit.source} · 作者 ${r.credit.author || '未知'} · ${r.credit.license}`);
    out('');
    out('用 node scripts/wb.mjs import <网址> 导入。');
  },

  import: async () => {
    const { importMedia } = await import('../server/tools.mjs');
    if (!args[0]) fail('用法：wb import <网址> [--name 名称]');
    const a = await importMedia({ url: args[0], name: flags.get('name') });
    out(`✔ 已导入 id=${a.id}「${a.name}」${a.kind}${a.width ? ` ${a.width}x${a.height}` : ''}`);
  },

  template: async () => {
    const { listTemplates, getTemplate, templatePrompt } = await import('../server/templates.mjs');
    if (!args[0]) {
      const list = listTemplates();
      if (!list.length) return out('还没有风格模板（templates/ 文件夹是空的）。');
      for (const t of list) out(`${t.id}｜${t.name}\n  ${t.description}`);
      return out('\n用 node scripts/wb.mjs template <id> 查看完整说明。');
    }
    const t = getTemplate(args[0]);
    if (!t) fail(`没有模板「${args[0]}」`);
    out(templatePrompt(t));
  },

  docs: async () => {
    const agents = buildAgentsMd();
    fs.writeFileSync(path.join(ROOT, 'AGENTS.md'), agents);
    const pointer = (tool) =>
      `# ${tool} 说明\n\n本项目的完整 AI 说明在 AGENTS.md（所有 AI 工具共用一份）。\n\n@AGENTS.md\n`;
    fs.writeFileSync(path.join(ROOT, 'CLAUDE.md'), pointer('Claude Code'));
    fs.writeFileSync(path.join(ROOT, 'GEMINI.md'), pointer('Gemini CLI'));
    fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
    fs.writeFileSync(path.join(ROOT, 'docs', 'effects.md'), '# 动效目录（自动生成）\n\n' + catalogMarkdown());
    out('✔ 已生成 AGENTS.md、CLAUDE.md、GEMINI.md、docs/effects.md');
  },
};

const fn = commands[cmd ?? 'help'];
// make sure the custom effects (custom-effects/*.tsx) are known before validating / listing anything
if (fn && !['help', 'custom'].includes(cmd ?? 'help')) {
  try {
    const r = await scanCustom();
    if (r.errors.length && ['apply', 'check', 'catalog'].includes(cmd)) process.stderr.write(`⚠ ${r.errors.length} 个自定义动效有错误，没有加载（运行 custom 查看）\n`);
  } catch {}
}
if (!fn) {
  out(`未知命令 ${cmd}\n`);
  out(HELP);
  process.exit(1);
}
Promise.resolve(fn()).then(
  () => process.exit(process.exitCode ?? 0),
  (e) => fail(e?.message ?? String(e)),
);
