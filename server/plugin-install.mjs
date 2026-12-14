// Register / unregister the MCP plugin (server/mcp.mjs) with AI tools on this computer.
// Every config file is backed up before it is changed. Used by the UI and by
//   node server/plugin-install.mjs [--remove]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const NAME = 'motion-workbench';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MCP = path.join(ROOT, 'server', 'mcp.mjs');
const NODE = process.execPath;

const home = () => os.homedir();
const appData = () => {
  if (process.platform === 'darwin') return path.join(home(), 'Library', 'Application Support');
  return process.env.APPDATA || path.join(home(), 'AppData', 'Roaming');
};
const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

/** never overwrites an earlier backup (the first one holds the user's original file) */
const backup = (f) => {
  if (!fs.existsSync(f)) return;
  let b = `${f}.bak-${stamp()}`;
  for (let i = 2; fs.existsSync(b); i++) b = `${f}.bak-${stamp()}-${i}`;
  fs.copyFileSync(f, b);
};

const readJson = (f) => {
  if (!fs.existsSync(f)) return {};
  const t = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '');
  if (!t.trim()) return {};
  return JSON.parse(t); // throws on invalid JSON -> we refuse to touch the file
};

const onPath = (cmd) => spawnSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { encoding: 'utf8', windowsHide: true }).status === 0;

/** Build runtime env so any agent launching mcp.mjs finds ffmpeg/ffprobe and faster-whisper python. */
const mcpEnv = () => {
  const env = {};
  const extraPath = [
    path.dirname(NODE),
    path.join(home(), '.workbuddy', 'bin', 'ffmpeg'),
    path.join(ROOT, 'node_modules', '@remotion', 'compositor-win32-x64-msvc'),
  ].filter((p) => {
    try {
      return p && fs.existsSync(p);
    } catch {
      return false;
    }
  });
  const basePath = String(process.env.PATH || process.env.Path || '');
  const merged = [...new Set([...extraPath, ...basePath.split(path.delimiter).filter(Boolean)])];
  if (merged.length) env.PATH = merged.join(path.delimiter);

  const pyCandidates = [
    process.env.WORKBENCH_PYTHON,
    path.join(ROOT, '.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python'),
    path.join(ROOT, '..', 'runtime', 'python', process.platform === 'win32' ? 'python.exe' : 'bin/python'),
  ].filter(Boolean);
  for (const py of pyCandidates) {
    try {
      if (fs.existsSync(py)) {
        env.WORKBENCH_PYTHON = py;
        break;
      }
    } catch {}
  }
  return env;
};

const stdEntry = () => {
  const env = mcpEnv();
  return Object.keys(env).length ? { command: NODE, args: [MCP], env } : { command: NODE, args: [MCP] };
};

/** JSON config with an "mcpServers" map (Antigravity, WorkBuddy, Claude Desktop, Gemini CLI, Cursor, Windsurf, Trae, Cline, Roo Code, Kimi CLI) */
const jsonTarget = (id, label, file, detectFn) => ({
  id,
  label,
  detect: typeof detectFn === 'function' ? detectFn : () => fs.existsSync(detectFn),
  installed: () => {
    try {
      return !!readJson(file).mcpServers?.[NAME];
    } catch {
      return false;
    }
  },
  install: () => {
    const c = readJson(file);
    backup(file);
    c.mcpServers ??= {};
    c.mcpServers[NAME] = stdEntry();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(c, null, 2));
    return file;
  },
  remove: () => {
    const c = readJson(file);
    if (!c.mcpServers?.[NAME]) return null;
    backup(file);
    delete c.mcpServers[NAME];
    fs.writeFileSync(file, JSON.stringify(c, null, 2));
    return file;
  },
});

/** Codex: ~/.codex/config.toml with a [mcp_servers.<name>] table */
const codexFile = () => path.join(home(), '.codex', 'config.toml');
const tomlBlockRe = new RegExp(`\\n?\\[mcp_servers\\.${NAME.replace(/-/g, '\\-')}(?:\\.env)?\\][\\s\\S]*?(?=\\n\\[|$)`, 'g');
const tomlSingleQuote = (s) => `'${String(s).replace(/'/g, "''")}'`;
const codexTarget = {
  id: 'codex',
  label: 'Codex（OpenAI）',
  detect: () => fs.existsSync(path.join(home(), '.codex')) || onPath('codex'),
  installed: () => fs.existsSync(codexFile()) && fs.readFileSync(codexFile(), 'utf8').includes(`[mcp_servers.${NAME}]`),
  install: () => {
    const f = codexFile();
    let t = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
    backup(f);
    t = t.replace(tomlBlockRe, '');
    const env = mcpEnv();
    const envLines = Object.entries(env)
      .map(([k, v]) => `${k} = ${tomlSingleQuote(v)}`)
      .join('\n');
    const block =
      `[mcp_servers.${NAME}]\ncommand = ${tomlSingleQuote(NODE)}\nargs = [${tomlSingleQuote(MCP)}]\n` +
      (envLines ? `\n[mcp_servers.${NAME}.env]\n${envLines}\n` : '');
    t = `${t.replace(/\s*$/, '')}\n\n${block}`;
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, t.replace(/^\n+/, ''));
    return f;
  },
  remove: () => {
    const f = codexFile();
    if (!fs.existsSync(f)) return null;
    const t = fs.readFileSync(f, 'utf8');
    if (!t.includes(`[mcp_servers.${NAME}]`)) return null;
    backup(f);
    fs.writeFileSync(f, t.replace(tomlBlockRe, '').replace(/\n{3,}/g, '\n\n'));
    return f;
  },
};

/** Claude Code: ~/.claude.json */
const claudeJson = () => path.join(home(), '.claude.json');
const claudeJsonTarget = jsonTarget('claude-code', 'Claude Code', claudeJson(), claudeJson());
const claudeCodeTarget = {
  id: 'claude-code',
  label: 'Claude Code',
  detect: () => onPath('claude') || fs.existsSync(claudeJson()),
  installed: () => claudeJsonTarget.installed(),
  install: () => {
    claudeJsonTarget.install();
    return claudeJson();
  },
  remove: () => claudeJsonTarget.remove(),
};

/** OpenCode: ~/.config/opencode/opencode.json (uses `mcp` map) */
const opencodeFile = () => path.join(home(), '.config', 'opencode', 'opencode.json');
const opencodeTarget = {
  id: 'opencode',
  label: 'OpenCode',
  detect: () => fs.existsSync(path.join(home(), '.config', 'opencode')) || onPath('opencode'),
  installed: () => {
    try {
      return !!readJson(opencodeFile()).mcp?.[NAME];
    } catch {
      return false;
    }
  },
  install: () => {
    const f = opencodeFile();
    const c = readJson(f);
    backup(f);
    c.mcp ??= {};
    const env = mcpEnv();
    c.mcp[NAME] = { type: 'local', command: [NODE, MCP], enabled: true, ...(Object.keys(env).length ? { environment: env } : {}) };
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(c, null, 2));
    return f;
  },
  remove: () => {
    const f = opencodeFile();
    const c = readJson(f);
    if (!c.mcp?.[NAME]) return null;
    backup(f);
    delete c.mcp[NAME];
    fs.writeFileSync(f, JSON.stringify(c, null, 2));
    return f;
  },
};

export const targets = () => [
  jsonTarget(
    'antigravity',
    'Antigravity（Google 反重力）',
    path.join(home(), '.gemini', 'config', 'mcp_config.json'),
    () => fs.existsSync(path.join(home(), '.gemini', 'antigravity')) || fs.existsSync(path.join(home(), '.gemini', 'config'))
  ),
  jsonTarget('workbuddy', 'WorkBuddy（腾讯）', path.join(home(), '.workbuddy', 'mcp.json'), path.join(home(), '.workbuddy')),
  codexTarget,
  claudeCodeTarget,
  jsonTarget('claude-desktop', 'Claude Desktop', path.join(appData(), 'Claude', 'claude_desktop_config.json'), path.join(appData(), 'Claude')),
  jsonTarget('cursor', 'Cursor', path.join(home(), '.cursor', 'mcp.json'), path.join(home(), '.cursor')),
  jsonTarget('windsurf', 'Windsurf', path.join(home(), '.codeium', 'windsurf', 'mcp_config.json'), path.join(home(), '.codeium', 'windsurf')),
  jsonTarget(
    'trae',
    'Trae（字节）',
    path.join(appData(), 'Trae', 'User', 'mcp.json'),
    () => fs.existsSync(path.join(appData(), 'Trae')) || fs.existsSync(path.join(home(), '.trae'))
  ),
  jsonTarget('gemini', 'Gemini CLI', path.join(home(), '.gemini', 'settings.json'), () => fs.existsSync(path.join(home(), '.gemini', 'settings.json')) || onPath('gemini')),
  jsonTarget(
    'cline',
    'Cline（VS Code）',
    path.join(appData(), 'Code', 'User', 'globalStorage', 'saoudrizwan.claude-dev', 'settings', 'cline_mcp_settings.json'),
    path.join(appData(), 'Code', 'User', 'globalStorage', 'saoudrizwan.claude-dev')
  ),
  jsonTarget(
    'roo-code',
    'Roo Code（VS Code）',
    path.join(appData(), 'Code', 'User', 'globalStorage', 'rooveterinaryinc.roo-cline', 'settings', 'mcp_settings.json'),
    path.join(appData(), 'Code', 'User', 'globalStorage', 'rooveterinaryinc.roo-cline')
  ),
  jsonTarget('kimi', 'Kimi CLI', path.join(home(), '.kimi', 'mcp.json'), () => fs.existsSync(path.join(home(), '.kimi')) || onPath('kimi')),
  opencodeTarget,
];

export const pluginStatus = () =>
  targets().map((t) => {
    const found = t.detect();
    let installed = false;
    if (found) {
      try {
        installed = t.installed();
      } catch {}
    }
    return { id: t.id, label: t.label, found, installed };
  });

/** ids: which targets (default: every detected one). Returns a per-target report. */
export const installPlugin = (ids, remove = false) =>
  targets()
    .filter((t) => (ids?.length ? ids.includes(t.id) : t.detect()))
    .map((t) => {
      try {
        const where = remove ? t.remove() : t.install();
        return { id: t.id, label: t.label, ok: true, where };
      } catch (e) {
        return { id: t.id, label: t.label, ok: false, error: e.message };
      }
    });

export const manualConfig = () => stdEntry();

// CLI
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const remove = process.argv.includes('--remove');
  const res = installPlugin(null, remove);
  if (!res.length) console.log('没有检测到已安装的 AI Agent 平台。手动配置：', JSON.stringify(manualConfig()));
  for (const r of res) console.log(`${r.ok ? '✔' : '✖'} ${r.label}${r.ok ? (r.where ? '：' + r.where : '（未安装过）') : '：' + r.error}`);
  if (!remove && res.some((r) => r.ok)) console.log('完成。重启对应的 AI 工具后，在对话里就能让它修改工作台的时间轴。');
}
