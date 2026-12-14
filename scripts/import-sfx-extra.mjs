#!/usr/bin/env node
// Second batch of built-in sounds (2026-11-11): recognisable, "explainer video" sounds — real foley
// (cash register, shutter, page turn…), variety-show cues (record scratch, rimshot, crowd wow…) and
// mood (drum roll, braam, reverse cymbal…). All CC0 1.0:
//   - Freesound.org, CC0-filtered search; the HQ preview (128 kbps mp3) is downloaded
//   - Kenney audio packs (casino, rpg, impact, digital, sci-fi, music jingles), CC0
//
//   node scripts/import-sfx-extra.mjs <cache dir for freesound downloads> <folder with the unzipped kenney packs>
//
// Writes assets/sfx/<id>.wav (trimmed, faded, peak -3 dBFS, 48 kHz) + CREDITS-extra.md + durations-extra.json.
// Only touches the ids listed below; the first batch (scripts/import-sfx.mjs) is left alone.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [CACHE, KENNEY] = process.argv.slice(2).map((p) => p && path.resolve(p));
const OUT = path.join(ROOT, 'assets', 'sfx');
if (!CACHE || !KENNEY || !fs.existsSync(KENNEY)) {
  console.error('用法：node scripts/import-sfx-extra.mjs <freesound 缓存文件夹> <kenney 音效包文件夹>');
  process.exit(1);
}

// id → [source, author, max seconds (0 = keep), fade-out seconds when cut]
// source: "fs:<freesound id>" or "k:<path inside the kenney folder>"
const PICKS = {
  // ---- 真实拟音 ----
  'cash-register': ['fs:209578', 'Zott820'],
  'coin-drop': ['fs:510735', 'HoseNoseSounds', 1.8, 0.3],
  'coins-handle': ['k:rpg-audio/Audio/handleCoins.ogg'],
  'chips-stack': ['k:casino-audio/Audio/chips-stack-1.ogg'],
  shutter: ['fs:629979', 'Flem0527'],
  'camera-flash': ['fs:456988', 'RegoneFF'],
  'page-turn': ['fs:537872', 'XanTheRock'],
  'book-flip': ['k:rpg-audio/Audio/bookFlip1.ogg'],
  'paper-crumple': ['fs:334201', 'WasabiWielder'],
  stamp: ['fs:362623', 'kermite607'],
  'pen-scribble': ['fs:877996', 'StarSoundzzz'],
  marker: ['fs:321137', 'elliott.klein'],
  'mouse-click': ['fs:596878', 'Pepe827'],
  'key-enter': ['fs:627647', 'alpinemesh'],
  'phone-vibrate': ['fs:877436', 'RadioWaffle'],
  'card-slide': ['k:casino-audio/Audio/card-slide-1.ogg'],
  'card-place': ['k:casino-audio/Audio/card-place-1.ogg'],
  'dice-throw': ['k:casino-audio/Audio/dice-throw-1.ogg'],
  'glass-break': ['fs:861044', 'ElevatorFan2020'],
  zipper: ['fs:63519', 'florian_reinke'],
  'light-switch': ['fs:788643', 'Philip_Berger'],
  'door-slam': ['fs:266440', 'contramundum'],
  printer: ['fs:16942', 'cognito perceptu'],
  scanner: ['fs:144418', 'zerolagtime'],
  calculator: ['fs:841391', 'hanasmusic'],
  'typewriter-ding': ['fs:318687', 'ramsamba'],
  'desk-bell': ['fs:685111', 'tonmayster', 1.6, 0.5],
  doorbell: ['fs:151893', 'carroll27'],
  'elevator-ding': ['fs:588718', 'collierhs_colinlib'],
  'water-drop': ['fs:273870', 'beskhu'],
  'cork-pop': ['fs:622150', 'milcahrawr'],
  'balloon-pop': ['fs:537897', 'belanhud'],
  whip: ['fs:529925', 'SciFiSounds'],
  fist: ['fs:490769', 'steveuk87'],
  thud: ['fs:342535', 'sgrowe'],
  'wood-knock': ['k:impact-sounds/Audio/impactWood_medium_000.ogg'],
  'metal-hit': ['k:impact-sounds/Audio/impactMetal_heavy_000.ogg'],
  'bell-hit': ['k:impact-sounds/Audio/impactBell_heavy_000.ogg', '', 2.5, 0.8],
  'clock-tick': ['fs:511967', 'se2001'],
  heartbeat: ['fs:610417', 'martian'],
  swish: ['fs:877976', 'Qvantor'],
  'cloth-whoosh': ['fs:496188', 'JonasTisell'],
  // ---- 综艺 / 搞笑 ----
  'record-scratch': ['fs:71853', 'ludvique'],
  boing: ['fs:540790', 'magnuswaker'],
  'slide-down': ['fs:497093', 'v0idation'],
  'slide-up': ['fs:497092', 'v0idation'],
  rimshot: ['fs:132418', 'Sajmund'],
  'sad-trombone': ['fs:362206', 'TaranP', 3.2, 0.6],
  tada: ['fs:397355', 'plasterbrain'],
  applause: ['fs:529455', 'johntrap', 3.0, 0.8],
  'crowd-ooh': ['fs:870651', 'CHallSmith'],
  'crowd-wow': ['fs:870654', 'CHallSmith'],
  'crowd-laugh': ['fs:752711', 'Nox_Sound', 2.8, 0.6],
  gasp: ['fs:635110', 'RadioCounseling'],
  crickets: ['fs:822935', '_sinny_'],
  buzzer: ['fs:331912', 'KevinVG207'],
  correct: ['fs:554055', 'Gronkjaer'],
  'censor-beep': ['fs:195116', 'mattskydoodle'],
  'clown-horn': ['fs:251611', 'inplay'],
  'cartoon-slip': ['fs:495646', 'LilMati'],
  magic: ['fs:511485', 'MLaudio'],
  'cartoon-pop': ['fs:741368', 'Mish7913'],
  'soft-pop': ['fs:776443', 'chaferwitt'],
  'jingle-pizzi': ['k:music-jingles/Audio/Pizzicato jingles/jingles_PIZZI00.ogg', '', 3.0, 0.6],
  'jingle-steel': ['k:music-jingles/Audio/Steel jingles/jingles_STEEL00.ogg', '', 3.0, 0.6],
  'jingle-hit': ['k:music-jingles/Audio/Hit jingles/jingles_HIT00.ogg', '', 3.0, 0.6],
  // ---- 气氛 / 情绪 ----
  drumroll: ['fs:197763', 'owowowwo'],
  cymbal: ['fs:743638', '3nderium'],
  'reverse-cymbal': ['fs:774635', 'loganzsound'],
  gong: ['fs:655463', 'Rinus_Marais', 2.6, 0.8],
  braam: ['fs:592041', 'XHALE303'],
  suspense: ['fs:540213', 'Za-Games', 3.0, 0.8],
  explosion: ['fs:366091', 'bevibeldesign'],
  'tv-static': ['fs:721496', 'synth2'],
  'glitch-3': ['fs:458065', 'tadaizm'],
  zap: ['fs:351000', 'cabled_mess'],
  countdown: ['fs:138108', 'snakebarney'],
  'power-up': ['k:digital-audio/Audio/powerUp1.ogg'],
  'power-down': ['k:digital-audio/Audio/phaserDown1.ogg'],
  'force-field': ['k:sci-fi-sounds/Audio/forceField_000.ogg'],
};

const run = (args) => spawnSync('ffmpeg', ['-y', '-v', 'error', ...args], { encoding: 'utf8' });
const peakDb = (file) => {
  const r = spawnSync('ffmpeg', ['-v', 'info', '-i', file, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = r.stderr.match(/max_volume: (-?[\d.]+) dB/);
  return m ? Number(m[1]) : 0;
};
const dur = (file) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }).stdout.trim());

/** freesound: the sound page names the HQ preview; cached so re-runs do not download again */
const freesound = async (id) => {
  fs.mkdirSync(CACHE, { recursive: true });
  const file = path.join(CACHE, `${id}.mp3`);
  if (fs.existsSync(file) && fs.statSync(file).size > 1000) return file;
  const page = await fetch(`https://freesound.org/s/${id}/`, { headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'follow' }).then((r) => r.text());
  if (!/Creative Commons 0|publicdomain\/zero/i.test(page)) throw new Error(`freesound ${id} 不是 CC0，跳过`);
  const mp3 = (page.match(/https:\/\/cdn\.freesound\.org\/previews\/[^"']+-hq\.mp3/) ?? page.match(/https:\/\/cdn\.freesound\.org\/previews\/[^"']+-lq\.mp3/))?.[0]?.replace('-lq.mp3', '-hq.mp3');
  if (!mp3) throw new Error(`freesound ${id}: 找不到试听文件`);
  const buf = Buffer.from(await fetch(mp3, { headers: { 'User-Agent': 'Mozilla/5.0' } }).then((r) => r.arrayBuffer()));
  fs.writeFileSync(file, buf);
  return { file, url: page.match(/<link rel="canonical" href="([^"]+)"/)?.[1] };
};

fs.mkdirSync(OUT, { recursive: true });
const tmp = path.join(OUT, '_tmp-extra.wav');
const credits = [];
const durations = {};

for (const [id, [src, by = '', max = 4, fade = 0.4]] of Object.entries(PICKS)) {
  try {
    const [kind, rel] = [src.slice(0, src.indexOf(':')), src.slice(src.indexOf(':') + 1)];
    let file;
    let url;
    if (kind === 'fs') {
      const r = await freesound(rel);
      file = typeof r === 'string' ? r : r.file;
      url = (typeof r === 'object' && r.url) || `https://freesound.org/s/${rel}/`;
    } else {
      file = path.join(KENNEY, rel);
      if (!fs.existsSync(file)) throw new Error(`找不到 ${file}`);
      url = `https://kenney.nl/assets/${rel.split('/')[0]}`;
    }
    // drop leading silence (sounds must land on the frame they are placed on), cap the length with a fade
    const d = dur(file);
    const cut = max && d > max ? max : 0;
    const af = ['silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.005', cut ? `atrim=0:${cut},afade=t=out:st=${(cut - fade).toFixed(3)}:d=${fade}` : 'anull'].join(',');
    let r = run(['-i', file, '-af', af, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', tmp]);
    // a quiet recording can be taken for silence entirely: then keep it as it is
    if (r.status === 0 && !(dur(tmp) > 0.05)) r = run(['-i', file, '-af', af.split(',').slice(1).join(','), '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', tmp]);
    if (r.status !== 0) throw new Error(r.stderr.trim());
    const gain = (-3 - peakDb(tmp)).toFixed(2);
    const out = path.join(OUT, `${id}.wav`);
    r = run(['-i', tmp, '-af', `volume=${gain}dB`, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', out]);
    if (r.status !== 0) throw new Error(r.stderr.trim());
    durations[id] = Math.round(dur(out) * 100) / 100;
    credits.push({ id, source: kind === 'fs' ? `freesound #${rel}` : `kenney/${rel}`, by: kind === 'fs' ? `${by} via Freesound` : 'Kenney (kenney.nl)', url });
    process.stdout.write('.');
  } catch (e) {
    console.error(`\n✖ ${id}: ${e.message}`);
  }
}
fs.rmSync(tmp, { force: true });

fs.writeFileSync(
  path.join(OUT, 'CREDITS-extra.md'),
  [
    '# 第二批内置音效的来源 · Sound credits (batch 2)',
    '',
    '全部是 **CC0 1.0（公共领域）**：可以免费商用、修改，不需要署名（这里仍然列出作者，感谢他们）。',
    '工作台做的处理：去掉开头静音、截短过长的部分并淡出、峰值统一到 -3 dBFS、转成 48 kHz WAV。',
    'Freesound 的音效用的是官方 HQ 试听文件（128 kbps）；Kenney 的来自 casino / rpg / impact / digital / sci-fi / music jingles 音效包。',
    '',
    '| 音效 id | 来源 | 作者 / 出处 | 许可 | 原始链接 |',
    '|---|---|---|---|---|',
    ...credits.map((c) => `| ${c.id} | ${c.source} | ${c.by} | CC0 1.0 | ${c.url} |`),
    '',
    `由 scripts/import-sfx-extra.mjs 生成，${new Date().toISOString().slice(0, 10)}。`,
    '',
  ].join('\n'),
  'utf8',
);
fs.writeFileSync(path.join(OUT, 'durations-extra.json'), JSON.stringify(durations, null, 1));
console.log(`\n✔ ${credits.length}/${Object.keys(PICKS).length} 个音效写入 assets/sfx/（来源清单 CREDITS-extra.md）`);
