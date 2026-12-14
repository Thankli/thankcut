// Custom effects: every .tsx / .jsx file in custom-effects/ is a Remotion component that
// becomes an effect in the library. This module scans the folder, checks each file
// (syntax, default export, `meta`), and writes two generated files that the editor and
// the renderer import:
//   src/custom/meta.gen.ts        — names, parameter fields, defaults (plain data, Node-safe)
//   src/custom/components.gen.ts  — `import` of every working component
// Broken files are left out (and reported) so one bad component never breaks the app.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { ROOT } from './lib.mjs';

export const CUSTOM_DIR = process.env.WORKBENCH_CUSTOM_DIR || path.join(ROOT, 'custom-effects');
/** Remotion components that are rendered into video clips (not overlay effects) */
export const CLIPS_DIR = path.join(CUSTOM_DIR, 'clips');
const GEN_DIR = process.env.WORKBENCH_CUSTOM_GEN || path.join(ROOT, 'src', 'custom');
// inside ROOT so `import 'remotion'` in a component resolves to the workbench's node_modules
const CACHE = path.join(ROOT, 'node_modules', '.cache', 'wb-custom');

const SLUG = /^[a-z0-9][a-z0-9_-]*$/i;
const KEY = /^[A-Za-z_][A-Za-z0-9_]*$/;
const RESERVED = new Set(['durationInFrames', 'x', 'y', 'scale', 'opacity']);
const KIND_ALIAS = { string: 'text', str: 'text', text: 'text', longtext: 'textarea', textarea: 'textarea', multiline: 'textarea', number: 'number', num: 'number', int: 'number', color: 'color', colour: 'color', bool: 'bool', boolean: 'bool', switch: 'bool', image: 'image', media: 'image', img: 'image', video: 'image', select: 'select', enum: 'select', options: 'select' };

export const effectFiles = (dir = CUSTOM_DIR) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(tsx|jsx)$/i.test(f) && !f.startsWith('_') && !f.startsWith('.')).sort() : [];

/** latest modification time of anything the renderer bundles (src + custom effects) */
export const codeChangedAt = () => {
  const walk = (dir) => {
    let t = 0;
    if (!fs.existsSync(dir)) return 0;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith('.')) continue;
      const p = path.join(dir, e.name);
      t = Math.max(t, e.isDirectory() ? walk(p) : fs.statSync(p).mtimeMs);
    }
    return t;
  };
  return Math.max(walk(path.join(ROOT, 'src')), walk(CUSTOM_DIR));
};

const normField = (f, i, file) => {
  if (!f || typeof f !== 'object') throw new Error(`fields 第 ${i + 1} 项不是对象`);
  const key = String(f.key ?? '');
  if (!KEY.test(key)) throw new Error(`fields 第 ${i + 1} 项的 key "${key}" 不合法（只能用英文字母、数字、下划线）`);
  if (RESERVED.has(key)) throw new Error(`参数名 "${key}" 是工作台保留的（位置 / 缩放 / 不透明度会自动提供），请换个名字`);
  const kind = KIND_ALIAS[String(f.type ?? f.kind ?? (typeof f.default === 'number' ? 'number' : typeof f.default === 'boolean' ? 'bool' : 'text')).toLowerCase()];
  if (!kind) throw new Error(`参数 "${key}" 的类型 "${f.type ?? f.kind}" 不支持（可用：text、textarea、number、color、bool、image、select）`);
  const label = String(f.label ?? key);
  const out = { key, label, kind };
  let def = f.default;
  if (kind === 'number') {
    const d = Number(def ?? 0);
    out.min = Number.isFinite(Number(f.min)) ? Number(f.min) : Math.min(0, d);
    out.max = Number.isFinite(Number(f.max)) ? Number(f.max) : Math.max(100, d * 4);
    if (f.step != null) out.step = Number(f.step);
    if (f.unit) out.unit = String(f.unit);
    def = Number.isFinite(d) ? d : out.min;
  } else if (kind === 'select') {
    const opts = (Array.isArray(f.options) ? f.options : []).map((o) => (typeof o === 'object' && o ? { value: String(o.value), label: String(o.label ?? o.value) } : { value: String(o), label: String(o) }));
    if (!opts.length) throw new Error(`参数 "${key}" 是 select，但没有 options`);
    out.options = opts;
    def = def != null && opts.some((o) => o.value === String(def)) ? String(def) : opts[0].value;
  } else if (kind === 'bool') def = !!def;
  else if (kind === 'color') def = String(def ?? '#ffffff');
  else if (kind === 'image') def = '';
  else {
    def = String(def ?? '');
    if (kind === 'textarea' && f.hint) out.hint = String(f.hint);
  }
  return { field: out, def };
};

/** check one component file; returns its meta or throws a readable error */
const checkFile = async (dir, file, esbuild, kind = 'effect') => {
  const slug = file.replace(/\.(tsx|jsx)$/i, '');
  if (!SLUG.test(slug)) throw new Error('文件名只能用英文字母、数字、- 和 _（例如 news-card.tsx）');
  const full = path.join(dir, file);
  let out;
  try {
    out = await esbuild.build({
      entryPoints: [full],
      bundle: true,
      packages: 'external', // react / remotion / @remotion/* come from the workbench
      format: 'esm',
      platform: 'node',
      jsx: 'automatic',
      write: false,
      logLevel: 'silent',
      loader: { '.png': 'empty', '.jpg': 'empty', '.jpeg': 'empty', '.webp': 'empty', '.gif': 'empty', '.svg': 'empty', '.mp4': 'empty', '.webm': 'empty', '.mp3': 'empty', '.wav': 'empty', '.css': 'empty', '.woff': 'empty', '.woff2': 'empty', '.ttf': 'empty', '.otf': 'empty' },
    });
  } catch (e) {
    const m = e.errors?.[0];
    throw new Error(m ? `代码有语法错误：${m.text}${m.location ? `（第 ${m.location.line} 行：${m.location.lineText.trim().slice(0, 80)}）` : ''}` : String(e.message ?? e));
  }
  const code = out.outputFiles[0].text;
  if (!/export\s*\{[^}]*\bas default\b|export\s+default\b/.test(code)) throw new Error('没有 export default 组件（文件需要 `export default function 名字(props) {…}`）');
  fs.mkdirSync(CACHE, { recursive: true });
  const hash = crypto.createHash('sha1').update(code).digest('hex').slice(0, 12);
  const tmp = path.join(CACHE, `${slug}-${hash}.mjs`);
  if (!fs.existsSync(tmp)) fs.writeFileSync(tmp, code);
  let mod;
  try {
    mod = await import(pathToFileURL(tmp).href);
  } catch (e) {
    const miss = String(e.message).match(/Cannot find (?:package|module) '([^']+)'/);
    throw new Error(miss ? `用到了没有安装的包 "${miss[1]}"（只能用 react、remotion 和工作台已安装的包）` : `加载出错：${e.message}`);
  }
  if (typeof mod.default !== 'function' && typeof mod.default !== 'object') throw new Error('export default 的不是 React 组件');
  const meta = mod.meta ?? {};
  if (typeof meta !== 'object') throw new Error('meta 必须是对象');
  const fields = [];
  const defaults = {};
  (Array.isArray(meta.fields) ? meta.fields : []).forEach((f, i) => {
    const { field, def } = normField(f, i, file);
    if (fields.some((x) => x.key === field.key)) throw new Error(`参数 "${field.key}" 重复了`);
    fields.push(field);
    defaults[field.key] = def;
  });
  const seconds = Number(meta.seconds ?? meta.duration ?? 4);
  return {
    type: `${kind === 'clip' ? 'v' : 'c'}-${slug}`,
    kind,
    file: kind === 'clip' ? `clips/${file}` : file,
    label: String(meta.name ?? meta.label ?? slug).slice(0, 30),
    icon: String(meta.icon ?? '🧩').slice(0, 4),
    seconds: Number.isFinite(seconds) && seconds > 0 ? Math.min(600, seconds) : 4,
    fields,
    defaults,
    ...(meta.description ? { description: String(meta.description).slice(0, 300) } : {}),
  };
};

const writeIfChanged = (file, text) => {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text) return false;
  fs.writeFileSync(file, text, 'utf8');
  return true;
};

let last = { effects: [], errors: [], at: 0 };
export const lastScan = () => last;

/**
 * Scan the custom-effects folder, regenerate src/custom/*.gen.ts (only when something changed)
 * and re-register the effects in this process. Returns { effects, errors: [{file, message}] }.
 */
export const scanCustom = async ({ dir = CUSTOM_DIR, genDir = GEN_DIR, register = true } = {}) => {
  const esbuild = await import('esbuild');
  const effects = [];
  const errors = [];
  for (const [d, kind] of [[dir, 'effect'], [path.join(dir, 'clips'), 'clip']]) {
    for (const file of effectFiles(d)) {
      try {
        effects.push(await checkFile(d, file, esbuild, kind));
      } catch (e) {
        errors.push({ file: kind === 'clip' ? `clips/${file}` : file, message: e.message });
      }
    }
  }
  fs.mkdirSync(genDir, { recursive: true });
  const rel = (f) => path.relative(genDir, path.join(dir, f)).split(path.sep).join('/');
  const metaText = [
    '// 自动生成，请勿手改：custom-effects/ 文件夹里的自定义动效（由 server/custom.mjs 扫描生成）',
    "import type { CustomMeta } from './types.ts';",
    '',
    `export const CUSTOM_META: CustomMeta[] = ${JSON.stringify(effects, null, 2)};`,
    '',
  ].join('\n');
  const compText = [
    '// 自动生成，请勿手改：custom-effects/ 文件夹里的自定义动效组件',
    "import type React from 'react';",
    ...effects.map((e, i) => `import C${i} from '${rel(e.file)}';`),
    '',
    'export const CUSTOM_COMPONENTS: Record<string, React.ComponentType<any>> = {',
    ...effects.map((e, i) => `  '${e.type}': C${i},`),
    '};',
    '',
  ].join('\n');
  // components first: the editor reloads when meta changes and must find the components already there
  const changed = writeIfChanged(path.join(genDir, 'components.gen.ts'), compText) | writeIfChanged(path.join(genDir, 'meta.gen.ts'), metaText);
  if (register) {
    const { registerCustomEffects } = await import('../src/effects/registry.ts');
    registerCustomEffects(effects);
  }
  last = { effects, errors, at: Date.now(), changed: !!changed };
  return last;
};

/** re-scan whenever something in the folder changes */
export const watchCustom = (onScan = () => {}) => {
  fs.mkdirSync(CUSTOM_DIR, { recursive: true });
  let timer = null;
  try {
    fs.watch(CUSTOM_DIR, { recursive: true }, (_ev, name) => {
      if (name && /(^|[\\/])\./.test(String(name))) return;
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          onScan(await scanCustom());
        } catch (e) {
          console.error('[custom effects] scan failed:', e.message);
        }
      }, 400);
    });
  } catch (e) {
    console.error('[custom effects] cannot watch folder:', e.message);
  }
};

// ---------------- used by the AI tools ----------------

const HISTORY = () => path.join(CUSTOM_DIR, '.history');

export const readCustomSource = (name) => {
  const raw = String(name ?? '').replace(/^clips[\\/]/, '');
  const slug = raw.replace(/^[cv]-/, '').replace(/\.(tsx|jsx)$/i, '');
  const dirs = raw.startsWith('v-') ? [CLIPS_DIR] : raw.startsWith('c-') ? [CUSTOM_DIR] : [CUSTOM_DIR, CLIPS_DIR];
  const file = dirs.flatMap((d) => ['.tsx', '.jsx'].map((x) => path.join(d, slug + x))).find((f) => fs.existsSync(f));
  if (!SLUG.test(slug) || !file) return null;
  return { file: path.relative(CUSTOM_DIR, file).split(path.sep).join('/'), code: fs.readFileSync(file, 'utf8') };
};

/**
 * Write (or overwrite) a component file and scan. When the new code doesn't work, the previous
 * version is put back (or the new file removed) and the error is returned, so the library never
 * ends up with a broken effect.
 */
export const writeCustomEffect = async (name, code, kind = 'effect') => {
  const slug = String(name ?? '').replace(/^[cv]-/, '').replace(/\.(tsx|jsx)$/i, '').trim();
  const base = kind === 'clip' ? CLIPS_DIR : CUSTOM_DIR;
  if (!SLUG.test(slug)) throw new Error('name 只能用英文字母、数字、- 和 _，例如 "news-card"');
  if (!code || typeof code !== 'string') throw new Error('缺少 code');
  if (code.length > 200_000) throw new Error('代码太长（超过 200KB）');
  fs.mkdirSync(base, { recursive: true });
  const file = path.join(base, slug + '.tsx');
  const prev = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (prev != null) {
    fs.mkdirSync(HISTORY(), { recursive: true });
    fs.writeFileSync(path.join(HISTORY(), `${kind === 'clip' ? 'clip-' : ''}${slug}-${new Date().toISOString().replace(/[:.]/g, '-')}.tsx`), prev, 'utf8');
  }
  // check before the editor / renderer ever sees it
  const esbuild = await import('esbuild');
  const tmpDir = path.join(CACHE, 'check-' + crypto.randomBytes(4).toString('hex'));
  fs.mkdirSync(tmpDir, { recursive: true });
  // helper files (_*.ts) the component may import
  for (const f of fs.readdirSync(base)) if (/^_.*\.(ts|tsx|js|jsx)$/.test(f)) fs.copyFileSync(path.join(base, f), path.join(tmpDir, f));
  fs.writeFileSync(path.join(tmpDir, slug + '.tsx'), code, 'utf8');
  let meta;
  try {
    meta = await checkFile(tmpDir, slug + '.tsx', esbuild, kind);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  fs.writeFileSync(file, code, 'utf8');
  const r = await scanCustom();
  return { meta, created: prev == null, scan: r };
};
