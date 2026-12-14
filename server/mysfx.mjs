// 「我的音效」: every audio file the user drops into my-sfx/ becomes a sound in the library.
// Files are converted once (leading silence removed, at most 12 s, peak -3 dBFS, 48 kHz WAV) into a
// cache folder served at /sfx/my/<id>.wav, and listed in src/custom/sfx.gen.ts for the editor and renderer.
// The id comes from the file's content, so renaming or moving a file keeps it working in old projects.
// The first-level sub-folder says what the sound is for, so 「自动配音效」 can use it (see USE below).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { ROOT, run } from './lib.mjs';

export const MY_SFX_DIR = process.env.WORKBENCH_MYSFX_DIR || path.join(ROOT, 'my-sfx');
export const MY_SFX_CACHE = process.env.WORKBENCH_MYSFX_CACHE || path.join(ROOT, 'assets', 'sfx', 'my');
const GEN_DIR = process.env.WORKBENCH_CUSTOM_GEN || path.join(ROOT, 'src', 'custom');
const AUDIO = /\.(wav|mp3|ogg|oga|m4a|aac|flac|opus|wma|aif|aiff)$/i;
const MAX_SEC = 12;

/** sub-folder name → the moments 自动配音效 may use these sounds for (keys: SfxRule + content cues in src/sfx.ts) */
export const USE = {
  弹出: ['pill', 'card', 'title', 'annotate'],
  飞入: ['card', 'fullImage', 'title', 'lowerThird'],
  转场: ['transition', 'agenda'],
  重击: ['punch', 'shake'],
  打字: ['prompt'],
  数字: ['counter', 'chart', 'number'],
  提示: ['quote', 'annotate'],
  蓄力: ['buildup'],
  金钱: ['money'],
  疑问: ['question'],
  错误: ['error'],
  成功: ['success'],
  搞笑: ['laugh'],
  惊讶: ['wow'],
  反转: ['twist'],
  紧张: ['danger'],
};

const README = `把音效文件（mp3 / wav / ogg / m4a / flac 都行）放进这个文件夹，工作台会自动收进「音效」页最下面的「我的音效」。
不用重启，放进来几秒钟就会出现（页面会自动刷新一次）。

放进下面这些子文件夹，「自动配音效」也会用到它们（而且会优先用）：
  弹出   关键词、卡片、标签弹出来
  飞入   图片、卡片、标题飞入 / 滑入
  转场   章节切换、大转场
  重击   重点放大、震撼时刻
  打字   AI 对话框打字
  数字   数字跳动、图表、百分比
  提示   评论卡、标注
  蓄力   重要时刻之前的铺垫
  金钱   出现价格、赚钱、收入时
  疑问   提问时
  错误   错误、翻车、别再…
  成功   成功、上线、搞定
  搞笑   哈哈、离谱、尴尬
  惊讶   哇、居然、暴涨
  反转   等等、没想到、反转
  紧张   危险、风险、警告
放在其他地方（这个文件夹根目录或者别的子文件夹）的音效，只能手动拖到时间轴上用。

文件名就是音效在工作台里显示的名字（比如「收银机.mp3」）。
改名、挪到别的子文件夹都没关系，已经用在工程里的音效不会丢。
`;

const walk = (dir, rel = '') => {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name.startsWith('_')) continue;
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walk(path.join(dir, e.name), r));
    else if (AUDIO.test(e.name)) out.push(r);
  }
  return out.sort((a, b) => a.localeCompare(b, 'zh'));
};

const duration = async (file) => Number((await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file])).toString().trim()) || 0;
const peakDb = async (file) => {
  const r = await new Promise((resolve) => execFile('ffmpeg', ['-v', 'info', '-i', file, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 24, windowsHide: true }, (_e, _o, stderr) => resolve(stderr || '')));
  const m = r.match(/max_volume: (-?[\d.]+) dB/);
  return m ? Number(m[1]) : 0;
};

/** one file → normalised WAV in the cache (skipped when already there) */
const convert = async (src, out) => {
  if (fs.existsSync(out) && fs.statSync(out).size > 100) return;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const tmp = `${out}.tmp.wav`;
  const d = await duration(src);
  const cut = d > MAX_SEC ? `,atrim=0:${MAX_SEC},afade=t=out:st=${MAX_SEC - 0.5}:d=0.5` : '';
  const conv = (lead) => run('ffmpeg', ['-y', '-v', 'error', '-i', src, '-vn', '-af', `${lead ? 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.005' : 'anull'}${cut}`, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', tmp]);
  await conv(true);
  if (!((await duration(tmp)) > 0.03)) await conv(false); // a quiet recording can look like silence: keep it as it is
  const gain = (-3 - (await peakDb(tmp))).toFixed(2);
  await run('ffmpeg', ['-y', '-v', 'error', '-i', tmp, '-af', `volume=${gain}dB`, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', out]);
  fs.rmSync(tmp, { force: true });
};

const writeIfChanged = (file, text) => {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text) return false;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text, 'utf8');
  return true;
};

let last = { sounds: [], errors: [], at: 0 };
export const lastMySfx = () => last;

/** first run: the folder with its sub-folders and a short how-to */
export const ensureMySfxDir = () => {
  if (fs.existsSync(MY_SFX_DIR)) return;
  fs.mkdirSync(MY_SFX_DIR, { recursive: true });
  for (const k of Object.keys(USE)) fs.mkdirSync(path.join(MY_SFX_DIR, k), { recursive: true });
  fs.writeFileSync(path.join(MY_SFX_DIR, '使用说明.txt'), README, 'utf8');
};

let scanning = null;
/** scan my-sfx/, convert new files, regenerate src/custom/sfx.gen.ts and update this process */
export const scanMySfx = async ({ register = true } = {}) => {
  if (scanning) return scanning;
  scanning = (async () => {
    const sounds = [];
    const errors = [];
    const byId = new Map();
    for (const rel of walk(MY_SFX_DIR)) {
      const src = path.join(MY_SFX_DIR, rel);
      try {
        const id = `my-${crypto.createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0, 10)}`;
        const parts = rel.split('/');
        const folder = parts.length > 1 ? parts[0] : '';
        const use = USE[folder] ?? [];
        if (byId.has(id)) {
          const s = byId.get(id); // the same file twice: one sound, used for both
          s.use = [...new Set([...(s.use ?? []), ...use])];
          continue;
        }
        const out = path.join(MY_SFX_CACHE, `${id}.wav`);
        await convert(src, out);
        const s = {
          id,
          label: path.basename(rel).replace(AUDIO, '').slice(0, 24),
          cat: 'mine',
          dur: Math.round((await duration(out)) * 100) / 100,
          hint: parts.slice(0, -1).join(' / ') || '我的音效',
          ...(use.length ? { use } : {}),
          url: `/sfx/my/${id}.wav`,
          file: rel,
        };
        if (!(s.dur > 0)) throw new Error('转换后没有声音');
        byId.set(id, s);
        sounds.push(s);
      } catch (e) {
        errors.push({ file: rel, message: String(e.message ?? e).slice(0, 300) });
      }
    }
    const text = [
      '// 自动生成，请勿手改：my-sfx/ 文件夹里的「我的音效」（由 server/mysfx.mjs 扫描生成）',
      "import type { SfxDef } from '../sfx.ts';",
      '',
      `export const MY_SFX: SfxDef[] = ${JSON.stringify(sounds, null, 2)};`,
      '',
    ].join('\n');
    const changed = writeIfChanged(path.join(GEN_DIR, 'sfx.gen.ts'), text);
    if (register) {
      const { setMySfx } = await import('../src/sfx.ts');
      const { registerSfxPresets } = await import('../src/effects/registry.ts');
      setMySfx(sounds);
      registerSfxPresets();
    }
    last = { sounds, errors, at: Date.now(), changed };
    return last;
  })();
  try {
    return await scanning;
  } finally {
    scanning = null;
  }
};

/** re-scan whenever something in the folder changes */
export const watchMySfx = (onScan = () => {}) => {
  ensureMySfxDir();
  let timer = null;
  try {
    fs.watch(MY_SFX_DIR, { recursive: true }, (_ev, name) => {
      if (name && /(^|[\\/])[._]/.test(String(name))) return;
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          onScan(await scanMySfx());
        } catch (e) {
          console.error('[my sfx] scan failed:', e.message);
        }
      }, 800);
    });
  } catch (e) {
    console.error('[my sfx] cannot watch folder:', e.message);
  }
};

/** the WAV file behind a sound id (built-in or my-sfx) */
export const sfxFile = (id, sfxUrl) => (String(id).startsWith('my-') ? path.join(MY_SFX_CACHE, `${id}.wav`) : path.join(ROOT, 'assets', 'sfx', path.basename(sfxUrl(id))));
