// Style templates: Markdown files in /templates with a small front-matter header.
//   ---
//   id: orange-sunset-pro
//   name: 橙色 Pro 落日模版 · 天空日落终版
//   description: …
//   settings: {"background": "#0A1C3C", "subtitleStyle": {...}}   (JSON, optional)
//   preview: previews/orange-sunset-pro.jpg      (image in templates/, optional)
//   category / source / sourceUrl / license / order   (optional; shown on the template card)
//   ---
// Sub-folders under templates/ are scanned too.
//   <detailed instructions for any AI>
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib.mjs';

export const TEMPLATES_DIR = path.join(ROOT, 'templates');

/** every template file: templates/*.md and templates/<folder>/*.md (not CREDITS / README) */
const templateFiles = () => {
  if (!fs.existsSync(TEMPLATES_DIR)) return [];
  const out = [];
  for (const e of fs.readdirSync(TEMPLATES_DIR, { withFileTypes: true })) {
    if (e.isFile() && e.name.endsWith('.md')) out.push(path.join(TEMPLATES_DIR, e.name));
    else if (e.isDirectory() && e.name !== 'previews' && !e.name.startsWith('.'))
      for (const f of fs.readdirSync(path.join(TEMPLATES_DIR, e.name)))
        if (f.endsWith('.md') && !/^(CREDITS|README)\.md$/i.test(f)) out.push(path.join(TEMPLATES_DIR, e.name, f));
  }
  return out;
};

const parse = (file) => {
  const raw = fs.readFileSync(file, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta = {};
  if (m) {
    for (const line of m[1].split('\n')) {
      const i = line.indexOf(':');
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  let settings = null;
  try {
    settings = meta.settings ? JSON.parse(meta.settings) : null;
  } catch {}
  // which sound goes with which visual moment (keys: see SfxRule in src/sfx.ts)
  let sfx = null;
  try {
    sfx = meta.sfx ? JSON.parse(meta.sfx) : null;
  } catch {}
  const id = meta.id || path.basename(file, '.md');
  return {
    id,
    name: meta.name || id,
    description: meta.description || '',
    settings,
    sfx,
    category: meta.category || '工作台自带',
    preview: meta.preview ? `/api/template-preview/${path.basename(meta.preview)}` : '',
    source: meta.source || '',
    sourceUrl: meta.sourceUrl || '',
    license: meta.license || '',
    order: Number(meta.order ?? 0) || 0,
    kind: meta.kind || 'style',
    body: (m ? m[2] : raw).trim(),
    file,
  };
};

export const listTemplates = () =>
  templateFiles()
    .map((f) => {
      try {
        const { body, file, ...t } = parse(f);
        return t;
      } catch {
        return null;
      }
    })
    .filter((t) => t && t.kind !== 'editor')
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

export const EDITOR_FILE = path.join(TEMPLATES_DIR, 'editor.md');
const EDITOR_DEFAULT = path.join(ROOT, 'server', 'editor-default.md');

/** body of the shipped default guide (for 「恢复默认」) */
export const defaultEditorBody = () => (fs.existsSync(EDITOR_DEFAULT) ? parse(EDITOR_DEFAULT).body : '');

/** save the user's own guide text (keeps the front matter) */
export const saveEditor = (body) => {
  const head = ['---', 'id: editor', 'kind: editor', 'name: 剪辑师 · 通用剪辑规范', 'description: 不管用哪种风格模板都要遵守的剪辑原则（可以在工作台「✂️ 剪辑师」里修改）。', '---', ''].join('\n');
  fs.writeFileSync(EDITOR_FILE, head + String(body).replace(/\r\n/g, '\n').trim() + '\n', 'utf8');
};

/** the 剪辑师 guide (templates/editor.md): applies on top of whatever style template is chosen */
export const getEditor = () => {
  const f = fs.existsSync(EDITOR_FILE) ? EDITOR_FILE : EDITOR_DEFAULT;
  if (!fs.existsSync(f)) return null;
  try {
    return parse(f);
  } catch {
    return null;
  }
};

export const PREVIEWS_DIR = path.join(TEMPLATES_DIR, 'previews');

export const getTemplate = (id) => {
  for (const f of templateFiles()) {
    const t = parse(f);
    if (t.id === id || t.name === id) return t;
  }
  return null;
};

/** the text handed to an AI: header + global settings + full instructions */
export const templatePrompt = (t) =>
  [
    `【风格模板：${t.name}】${t.description ? '（' + t.description + '）' : ''}`,
    t.settings ? `本模板的全局设置（先用 apply_patch 的 settings 套用）：${JSON.stringify(t.settings)}` : '',
    t.source ? `模板来源：${t.source} ${t.sourceUrl}（${t.license}）。向用户介绍这个风格时说明来源。` : '',
    '',
    t.body,
  ]
    .filter((x) => x !== '')
    .join('\n');
