#!/usr/bin/env node
// Build the built-in sound library (assets/sfx/*.wav + CREDITS.md) from real CC0 recordings:
//   - Barty-Bart/motion-graphics  skills/sound-effects/sfx  (Kenney + Freesound, all CC0 1.0)
//   - hipdiscovery/Free-Sound-Effects  audio/kenney-interface  (Kenney Interface Sounds, CC0 1.0)
// usage: node scripts/import-sfx.mjs <motion-graphics/skills/sound-effects/sfx> <Free-Sound-Effects/audio/kenney-interface>
// Each sound is trimmed (long ones get a fade), peak-normalised to -3 dBFS, written as 48 kHz WAV.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [MG, KD] = process.argv.slice(2).map((p) => path.resolve(p));
const OUT = path.join(ROOT, 'assets', 'sfx');
if (!MG || !KD || !fs.existsSync(path.join(MG, 'manifest.json')) || !fs.existsSync(KD)) {
  console.error('用法：node scripts/import-sfx.mjs <motion-graphics/skills/sound-effects/sfx> <Free-Sound-Effects/audio/kenney-interface>');
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(path.join(MG, 'manifest.json'), 'utf8'));
const mgCredit = (rel) => {
  const e = [...(manifest.bundled ?? []), ...(manifest.kit ?? []), ...(manifest.default_kit ?? [])].find((x) => x.file === rel);
  return e ? { by: e.attribution ?? e.credit ?? e.creator ?? 'Freesound', url: e.source_url, license: e.license ?? 'CC0 1.0' } : { by: 'Kenney / Freesound', url: '', license: 'CC0 1.0' };
};
const kenney = (name) => ({ by: 'Kenney (kenney.nl) — Interface Sounds', url: 'https://kenney.nl/assets/interface-sounds', license: 'CC0 1.0' });

// id → [source file, max seconds (0 = keep), fade-out seconds when cut]
const PICKS = {
  pop: ['mg:kit/pop.ogg'],
  'pop-soft': ['k:pluck_001.ogg'],
  bubble: ['mg:pop/fs-447910-plop.ogg'],
  'pop-2': ['mg:pop/fs-824189-pop-in-sfx.ogg'],
  ding: ['mg:ding/fs-571513-soft-notifications-bell-ding-d.ogg'],
  hit: ['mg:impact/kenney-impact-impactpunch-heavy-000.ogg'],
  impact: ['mg:impact/fs-177242-cinematic-impact.ogg', 2.5, 0.6],
  boom: ['mg:impact/kenney-sci-lowfrequency-explosion-000.ogg', 2.0, 0.4],
  whoosh: ['mg:kit/whoosh.ogg'],
  'whoosh-2': ['mg:whoosh/fs810485.ogg'],
  swoosh: ['mg:whoosh/fs-683101-quick-woosh.ogg'],
  'whoosh-long': ['mg:whoosh/fs-169867-swoosh.ogg'],
  chop: ['mg:whoosh/fs-127197-fast-simple-chop-5-aif.ogg'],
  riser: ['mg:kit/riser.ogg'],
  'riser-short': ['mg:riser/fs-685256-riser-sound-effect-short-wav.ogg', 2.5, 0.3],
  'swipe-up': ['k:maximize_006.ogg'],
  'swipe-down': ['k:minimize_006.ogg'],
  glitch: ['mg:glitch/fs-144546-touchs-wav.ogg', 0.6, 0.12],
  'glitch-2': ['mg:glitch/kenney-sci-computernoise-000.ogg', 0.8, 0.15],
  rewind: ['mg:riser/fs-174363-rewind.ogg', 1.5, 0.3],
  click: ['mg:kit/click.ogg'],
  tick: ['mg:tick/fs384187.ogg'],
  typing: ['mg:typing/fs-447909-keyboard-typing.ogg'],
  'typing-digital': ['mg:typing/fs-416777-digital-typing-wav.ogg'],
  notify: ['k:confirmation_001.ogg'],
  question: ['k:question_001.ogg'],
  error: ['k:error_006.ogg'],
  switch: ['k:switch_002.ogg'],
  scroll: ['k:scroll_002.ogg'],
  chime: ['mg:ding/fs-349504-triangle-open-04.ogg', 2.0, 0.6],
  success: ['k:confirmation_002.ogg'],
  sparkle: ['k:glass_001.ogg'],
  bong: ['k:bong_001.ogg'],
};

const run = (args) => spawnSync('ffmpeg', ['-y', '-v', 'error', ...args], { encoding: 'utf8' });
const peakDb = (file) => {
  const r = spawnSync('ffmpeg', ['-v', 'info', '-i', file, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = r.stderr.match(/max_volume: (-?[\d.]+) dB/);
  return m ? Number(m[1]) : 0;
};
const dur = (file) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }).stdout.trim());

fs.mkdirSync(OUT, { recursive: true });
// only this batch's files: the second batch (import-sfx-extra.mjs) lives in the same folder
for (const id of [...Object.keys(PICKS), 'counter']) fs.rmSync(path.join(OUT, `${id}.wav`), { force: true });
const tmp = path.join(OUT, '_tmp.wav');
const credits = [];
const durations = {};

const finish = (id, srcWav, credit, source) => {
  const gain = (-3 - peakDb(srcWav)).toFixed(2);
  const out = path.join(OUT, `${id}.wav`);
  const r = run(['-i', srcWav, '-af', `volume=${gain}dB`, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', out]);
  if (r.status !== 0) throw new Error(`${id}: ${r.stderr}`);
  durations[id] = Math.round(dur(out) * 100) / 100;
  credits.push({ id, source, ...credit });
};

for (const [id, [src, max = 0, fade = 0.03]] of Object.entries(PICKS)) {
  const [kind, rel] = src.split(':');
  const file = kind === 'mg' ? path.join(MG, rel) : path.join(KD, rel);
  if (!fs.existsSync(file)) {
    console.error(`✖ ${id}: 找不到 ${file}`);
    continue;
  }
  const d = dur(file);
  const cut = max && d > max ? max : 0;
  const af = cut ? `atrim=0:${cut},afade=t=out:st=${(cut - fade).toFixed(3)}:d=${fade}` : 'anull';
  const r = run(['-i', file, '-af', af, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', tmp]);
  if (r.status !== 0) {
    console.error(`✖ ${id}: ${r.stderr.trim()}`);
    continue;
  }
  finish(id, tmp, kind === 'mg' ? mgCredit(rel) : kenney(rel), `${kind === 'mg' ? 'motion-graphics/sfx/' : 'kenney-interface/'}${rel}`);
}

// 数字滚动: real Kenney ticks, speeding up, landing on a glass "ding"
{
  const tick = path.join(KD, 'tick_002.ogg');
  const glass = path.join(KD, 'glass_002.ogg');
  const times = [];
  let t = 0;
  for (let i = 0; i < 16; i++) {
    times.push(t);
    t += 0.075 - i * 0.0025;
  }
  const inputs = [...times.map(() => ['-i', tick]).flat(), '-i', glass];
  const parts = times.map((s, i) => `[${i}]adelay=${Math.round(s * 1000)}|${Math.round(s * 1000)},volume=${(0.55 + 0.03 * i).toFixed(2)}[a${i}]`);
  parts.push(`[${times.length}]adelay=${Math.round((t + 0.04) * 1000)}|${Math.round((t + 0.04) * 1000)}[g]`);
  parts.push(`${times.map((_, i) => `[a${i}]`).join('')}[g]amix=inputs=${times.length + 1}:normalize=0[out]`);
  const r = run([...inputs, '-filter_complex', parts.join(';'), '-map', '[out]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', tmp]);
  if (r.status === 0) finish('counter', tmp, { by: 'Kenney (kenney.nl) — Interface Sounds（tick_002 × 16 + glass_002，工作台拼接）', url: 'https://kenney.nl/assets/interface-sounds', license: 'CC0 1.0' }, 'kenney-interface/tick_002.ogg + glass_002.ogg');
  else console.error('✖ counter:', r.stderr.trim());
}
fs.rmSync(tmp, { force: true });

fs.writeFileSync(
  path.join(OUT, 'CREDITS.md'),
  [
    '# 内置音效的来源 · Sound credits',
    '',
    '全部是 **CC0 1.0（公共领域）**：可以免费商用、修改，不需要署名（这里仍然列出作者，感谢他们）。',
    '工作台做的处理：截短过长的部分并淡出、峰值统一到 -3 dBFS、转成 48 kHz WAV；「数字滚动」由 Kenney 的滴答声和玻璃声拼接而成。',
    '',
    '来源仓库：',
    '- Barty-Bart/motion-graphics（skills/sound-effects/sfx，Kenney + Freesound 的 CC0 音效）https://github.com/Barty-Bart/motion-graphics',
    '- hipdiscovery/Free-Sound-Effects（Kenney Interface Sounds，CC0）https://github.com/hipdiscovery/Free-Sound-Effects',
    '',
    '| 音效 id | 来源文件 | 作者 / 出处 | 许可 | 原始链接 |',
    '|---|---|---|---|---|',
    ...credits.map((c) => `| ${c.id} | ${c.source} | ${c.by} | ${c.license} | ${c.url} |`),
    '',
    `由 scripts/import-sfx.mjs 生成，${new Date().toISOString().slice(0, 10)}。`,
    '',
  ].join('\n'),
  'utf8',
);
fs.writeFileSync(path.join(OUT, 'durations.json'), JSON.stringify(durations, null, 1));
console.log(`✔ ${credits.length} 个音效写入 assets/sfx/（来源清单 CREDITS.md）`);
console.log(JSON.stringify(durations));
