// Several projects. workspace/project.json stays "the open project" (the editor, the AI tools and the
// wb CLI all work on it); the others wait in workspace/projects/<id>.json. Opening another project
// parks the open one there and copies the chosen one into project.json.
// First run: the old `project-backup-*.json` files that 「新建项目」 used to leave behind become projects.
import fs from 'node:fs';
import path from 'node:path';
import { WS, PROJECT, newId, projectRev, backupProject } from './lib.mjs';

const DIR = path.join(WS, 'projects');
const META = path.join(DIR, '_meta.json');
const ID = /^[a-z0-9]{6,32}$/i;

const readMeta = () => {
  try {
    return JSON.parse(fs.readFileSync(META, 'utf8'));
  } catch {
    return {};
  }
};
const writeMeta = (m) => fs.writeFileSync(META, JSON.stringify(m, null, 1));
const fileOf = (id) => path.join(DIR, `${id}.json`);

/** create the folder, give the open project an id, take in old reset backups */
const init = () => {
  fs.mkdirSync(DIR, { recursive: true });
  const m = readMeta();
  if (!m.current) m.current = newId();
  m.imported ??= [];
  for (const f of fs.readdirSync(WS).filter((f) => /^project-backup-\d+\.json$/.test(f)).sort()) {
    if (m.imported.includes(f)) continue;
    try {
      const p = JSON.parse(fs.readFileSync(path.join(WS, f), 'utf8'));
      if (p && Array.isArray(p.items)) {
        const id = newId();
        fs.copyFileSync(path.join(WS, f), fileOf(id));
        const t = new Date(Number(f.match(/\d+/)[0]));
        fs.utimesSync(fileOf(id), t, t); // list it by the time it was put aside
      }
    } catch {}
    m.imported.push(f); // the original file is left where it is
  }
  writeMeta(m);
  return m;
};

const summary = (file, id, current) => {
  const st = fs.statSync(file);
  let p = {};
  try {
    p = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {}
  const fps = Number(p.fps) || 30;
  const end = (p.items ?? []).reduce((a, i) => Math.max(a, (Number(i.start) || 0) + (Number(i.duration) || 0)), 0);
  return {
    id,
    name: String(p.name || '未命名项目'),
    current,
    updatedAt: st.mtimeMs,
    seconds: Math.round(end / fps),
    items: (p.items ?? []).length,
    orientation: p.orientation === 'portrait' ? 'portrait' : 'landscape',
  };
};

export const listProjects = () => {
  const m = init();
  const out = [];
  if (fs.existsSync(PROJECT)) out.push(summary(PROJECT, m.current, true));
  else out.push({ id: m.current, name: '未命名项目', current: true, updatedAt: Date.now(), seconds: 0, items: 0, orientation: 'landscape', unsaved: true });
  for (const f of fs.readdirSync(DIR)) {
    const id = f.replace(/\.json$/, '');
    if (!f.endsWith('.json') || f.startsWith('_') || id === m.current || !ID.test(id)) continue;
    out.push(summary(fileOf(id), id, false));
  }
  return out.sort((a, b) => Number(b.current) - Number(a.current) || b.updatedAt - a.updatedAt);
};

/** put the open project aside (an empty, never-saved one is simply dropped) */
const park = (m) => {
  if (!fs.existsSync(PROJECT)) return;
  backupProject('switch');
  fs.copyFileSync(PROJECT, fileOf(m.current));
  const st = fs.statSync(PROJECT);
  fs.utimesSync(fileOf(m.current), st.atime, st.mtime);
  fs.rmSync(PROJECT);
};

/** new project: the open one is kept in the list; `content` (optional) is the new project */
export const startNewProject = (content = null) => {
  const m = init();
  park(m);
  m.current = newId();
  writeMeta(m);
  if (content) fs.writeFileSync(PROJECT, JSON.stringify(content, null, 1));
  return m.current;
};

export const registerProjects = (app) => {
  init();
  app.get('/api/projects', (_req, res) => res.json({ projects: listProjects() }));

  app.post('/api/projects/new', (req, res) => {
    const id = startNewProject(req.body?.project ?? null);
    res.json({ ok: true, id, rev: projectRev() });
  });

  app.post('/api/projects/open', (req, res) => {
    const id = String(req.body?.id ?? '');
    const m = init();
    if (id === m.current) return res.json({ ok: true, id, rev: projectRev() });
    if (!ID.test(id) || !fs.existsSync(fileOf(id))) return res.status(404).json({ error: '找不到这个项目' });
    park(m);
    const tmp = PROJECT + '.tmp';
    fs.copyFileSync(fileOf(id), tmp);
    fs.renameSync(tmp, PROJECT);
    fs.rmSync(fileOf(id));
    m.current = id;
    writeMeta(m);
    res.json({ ok: true, id, rev: projectRev() });
  });

  // delete = moved to workspace/backups (not the open project)
  app.post('/api/projects/delete', (req, res) => {
    const id = String(req.body?.id ?? '');
    const m = init();
    if (id === m.current) return res.status(400).json({ error: '不能删除正在打开的项目，先打开别的项目' });
    if (!ID.test(id) || !fs.existsSync(fileOf(id))) return res.status(404).json({ error: '找不到这个项目' });
    const dir = path.join(WS, 'backups');
    fs.mkdirSync(dir, { recursive: true });
    fs.renameSync(fileOf(id), path.join(dir, `deleted-project-${id}-${Date.now()}.json`));
    res.json({ ok: true });
  });

  // a copy of a project (the open one included) as a new entry in the list
  app.post('/api/projects/duplicate', (req, res) => {
    const id = String(req.body?.id ?? '');
    const m = init();
    const src = id === m.current ? PROJECT : fileOf(id);
    if (!ID.test(id) || !fs.existsSync(src)) return res.status(404).json({ error: '找不到这个项目（还没保存过的项目不能复制）' });
    const p = JSON.parse(fs.readFileSync(src, 'utf8'));
    p.name = `${p.name || '未命名项目'} 副本`;
    fs.writeFileSync(fileOf(newId()), JSON.stringify(p, null, 1));
    res.json({ ok: true });
  });
};
