import React, { useEffect, useRef, useState } from 'react';
import { useStore, player } from './store';
import { api, ConflictError, getRev } from './api';
import { AiDialog } from './components/AiDialog';
import { TopBar } from './components/TopBar';
import { LeftPanel } from './components/LeftPanel';
import { Preview } from './components/Preview';
import { Inspector } from './components/Inspector';
import { Timeline } from './components/Timeline';

const isTyping = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement;
  return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
};

export const App: React.FC = () => {
  const loaded = useStore((s) => s.loaded);
  const toast = useStore((s) => s.toast);
  const [tlHeight, setTlHeight] = useState(() => Number(localStorage.getItem('tlHeight')) || 330);

  // load project
  useEffect(() => {
    api
      .loadProject()
      .then((p) => useStore.getState().load(p))
      .catch(() => {
        useStore.getState().load(null);
        useStore.getState().setToast('连不上本地服务，请用「启动工作台.bat」启动');
      });
  }, []);

  // autosave (debounced)
  useEffect(() => {
    let t: any;
    return useStore.subscribe((s, prev) => {
      // only save real local edits (not the initial load, not versions loaded from disk)
      if (!s.loaded || !prev.loaded || s.project === prev.project || s.saveState !== 'dirty' || s.externalConflict) return;
      clearTimeout(t);
      t = setTimeout(async () => {
        // already saved elsewhere (e.g. flushed before an AI request) or in conflict
        if (useStore.getState().externalConflict || useStore.getState().saveState !== 'dirty') return;
        useStore.setState({ saveState: 'saving' });
        try {
          await api.saveProject(useStore.getState().project);
          useStore.setState({ saveState: 'saved' });
        } catch (e) {
          useStore.setState({ saveState: 'error' });
          if (e instanceof ConflictError) useStore.setState({ externalConflict: true });
        }
      }, 700);
    });
  }, []);

  // pick up changes made on disk by AI agents (wb CLI / direct edits) or another window
  useEffect(() => {
    let busy = false;
    const iv = setInterval(async () => {
      const s = useStore.getState();
      if (busy || !s.loaded || s.saveState === 'saving' || s.externalConflict) return;
      busy = true;
      try {
        const r = await api.serverRev();
        if (r !== getRev() && useStore.getState().saveState !== 'saving') {
          if (useStore.getState().saveState === 'saved') {
            const p = await api.loadProject();
            if (p) {
              useStore.getState().loadExternal(p);
              // while the AI panel is working the user already knows who is editing
              if (!useStore.getState().aiRunning) useStore.getState().setToast('工程被 AI（或其他窗口）更新了，已自动载入最新版本。按 Ctrl+Z 可撤回这次更新。');
            }
          } else useStore.setState({ externalConflict: true });
        }
      } catch {
        /* server not reachable — ignore */
      } finally {
        busy = false;
      }
    }, 1500);
    return () => clearInterval(iv);
  }, []);

  // toast auto hide
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => useStore.getState().setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e)) return;
      const s = useStore.getState();
      const fps = s.project.fps;
      const ctrl = e.ctrlKey || e.metaKey;
      if (e.code === 'Space') {
        e.preventDefault();
        player.ref?.toggle();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && s.selectedId) {
        e.preventDefault();
        s.removeItem(s.selectedId);
      } else if (ctrl && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        e.shiftKey ? s.redo() : s.undo();
      } else if (ctrl && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        s.redo();
      } else if (ctrl && e.key.toLowerCase() === 'd' && s.selectedId) {
        e.preventDefault();
        s.duplicate(s.selectedId);
      } else if (!ctrl && e.key.toLowerCase() === 's') {
        e.preventDefault();
        s.splitAtPlayhead();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const step = e.shiftKey ? fps : 1;
        player.ref?.pause();
        player.ref?.seekTo(Math.max(0, s.frame + (e.key === 'ArrowLeft' ? -step : step)));
      } else if (e.key === 'Home') {
        player.ref?.seekTo(0);
      } else if (e.key === 'Escape') {
        s.select(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const drag = useRef<{ y: number; h: number } | null>(null);
  const onSplitterDown = (e: React.PointerEvent) => {
    drag.current = { y: e.clientY, h: tlHeight };
    const move = (ev: PointerEvent) => {
      if (!drag.current) return;
      const h = Math.max(180, Math.min(window.innerHeight - 250, drag.current.h - (ev.clientY - drag.current.y)));
      setTlHeight(h);
    };
    const up = () => {
      drag.current = null;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setTlHeight((h) => {
        localStorage.setItem('tlHeight', String(h));
        return h;
      });
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  if (!loaded) return <div className="loading">加载中…</div>;

  return (
    <div className="app" style={{ gridTemplateRows: `44px 1fr 6px ${tlHeight}px` }}>
      <TopBar />
      <LeftPanel />
      <Preview />
      <Inspector />
      <div className="splitter" onPointerDown={onSplitterDown} />
      <Timeline />
      {toast ? <div className="toast">{toast}</div> : null}
      <ConflictBanner />
      <StaleServerBanner />
      <AiDialog />
    </div>
  );
};

/** the background server is older than the code on disk: tell the user to restart once */
const StaleServerBanner: React.FC = () => {
  const [stale, setStale] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const check = () =>
      fetch('/api/version')
        .then((r) => (r.status === 404 ? { stale: true } : r.json()))
        .then((j) => setStale(!!j.stale))
        .catch(() => {});
    check();
    const t = setInterval(check, 30000);
    return () => clearInterval(t);
  }, []);
  if (!stale || hidden) return null;
  return (
    <div className="conflict">
      <span>工作台有更新，后台还在用旧版本，部分新功能会出错。请关闭工作台窗口，重新双击「启动工作台.bat」。</span>
      <button onClick={() => setHidden(true)}>知道了</button>
    </div>
  );
};

const ConflictBanner: React.FC = () => {
  const conflict = useStore((s) => s.externalConflict);
  if (!conflict) return null;
  const takeTheirs = async () => {
    const p = await api.loadProject();
    if (p) useStore.getState().loadExternal(p);
    useStore.getState().setToast('已载入最新版本。按 Ctrl+Z 可以回到你刚才的版本。');
  };
  const keepMine = async () => {
    try {
      await api.saveProject(useStore.getState().project, true);
      useStore.setState({ externalConflict: false, saveState: 'saved' });
      useStore.getState().setToast('已保留你的版本（覆盖了外部的修改）。');
    } catch (e: any) {
      useStore.getState().setToast('保存失败：' + e.message);
    }
  };
  return (
    <div className="conflict">
      <span>工程文件被 AI 或另一个窗口改过了，而你这边也有没保存的修改。要保留哪一版？</span>
      <button className="primary" onClick={takeTheirs}>载入新版本（放弃我的修改）</button>
      <button onClick={keepMine}>保留我的版本</button>
    </div>
  );
};
