// Prevent flashing Windows console windows when the background workbench server
// spawns ffmpeg, ffprobe, Remotion compositor, headless Chrome, or Python.
import cp from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

if (process.platform === 'win32') {
  const isExplorer = (cmd) => /(?:^|[\\/])explorer(?:\.exe)?$/i.test(String(cmd || '').trim());

  // 1. Intercept all async spawn / execFile / exec / fork calls (both ESM and CJS).
  const origSpawn = cp.ChildProcess.prototype.spawn;
  if (!origSpawn.__thankliWinHide) {
    const wrappedSpawn = function (options) {
      if (options && typeof options === 'object' && !isExplorer(options.file)) {
        options.windowsHide = true;
      }
      return origSpawn.call(this, options);
    };
    wrappedSpawn.__thankliWinHide = true;
    cp.ChildProcess.prototype.spawn = wrappedSpawn;
  }

  // 2. Intercept synchronous CJS calls (used by @remotion/renderer e.g. probe-encoder).
  const req = createRequire(import.meta.url);
  const cjsCp = req('node:child_process');

  const wrapSync = (name, cmdAt) => {
    const orig = cjsCp[name];
    if (!orig || orig.__thankliWinHide) return;
    const wrapped = function (...args) {
      const cmd = args[cmdAt];
      if (!isExplorer(cmd)) {
        if (name === 'execSync') {
          args[1] = { ...(args[1] && typeof args[1] === 'object' ? args[1] : {}), windowsHide: true };
        } else if (Array.isArray(args[1])) {
          args[2] = { ...(args[2] && typeof args[2] === 'object' ? args[2] : {}), windowsHide: true };
        } else {
          args[1] = { ...(args[1] && typeof args[1] === 'object' ? args[1] : {}), windowsHide: true };
        }
      }
      return orig.apply(this, args);
    };
    wrapped.__thankliWinHide = true;
    cjsCp[name] = wrapped;
    if (cp[name] === orig) cp[name] = wrapped;
  };

  wrapSync('spawnSync', 0);
  wrapSync('execFileSync', 0);
  wrapSync('execSync', 0);
}

let cachedGuiBrowser;
/**
 * On Windows, Remotion's default `chrome-headless-shell.exe` is a CONSOLE-subsystem
 * binary whose child processes (GPU/renderer/utility) each flash a console ghost box
 * when launched from a background server. Prefer GUI-subsystem Chrome or Edge with
 * `--headless=new` (`chromeMode: 'chrome-for-testing'`), which never allocates a console.
 */
export const remotionBrowserOpts = () => {
  if (process.platform !== 'win32') return {};
  if (cachedGuiBrowser === undefined) {
    const local = process.env.LOCALAPPDATA || '';
    const pf = process.env.PROGRAMFILES || 'C:\\Program Files';
    const pf86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';
    const candidates = [
      process.env.REMOTION_BROWSER_EXECUTABLE,
      path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      local ? path.join(local, 'Google', 'Chrome', 'Application', 'chrome.exe') : '',
      path.join(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    ].filter(Boolean);
    cachedGuiBrowser = candidates.find((p) => {
      try {
        return fs.existsSync(p);
      } catch {
        return false;
      }
    }) || null;
  }
  return cachedGuiBrowser
    ? { browserExecutable: cachedGuiBrowser, chromeMode: 'chrome-for-testing' }
    : {};
};

/** Open a single reusable Remotion headless browser (GUI Chrome/Edge on Windows) and close it cleanly. */
export const withRemotionBrowser = async (fn) => {
  const { openBrowser } = await import('@remotion/renderer');
  const opts = remotionBrowserOpts();
  let browser;
  try {
    browser = await openBrowser('chrome', opts);
  } catch (e) {
    if (!opts.browserExecutable) throw e;
    // Fallback to Remotion's bundled browser if system Chrome/Edge failed to start.
    browser = await openBrowser('chrome');
  }
  try {
    return await fn(browser);
  } finally {
    await browser.close({ silent: true }).catch(() => {});
  }
};
