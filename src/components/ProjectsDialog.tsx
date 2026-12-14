// 「项目」: the project list — open another project, start a new one, copy or delete.
// The open project lives in workspace/project.json; the others in workspace/projects/ (server/projects.mjs).
import React, { useEffect, useState } from 'react';
import { Copy, FolderOpen, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../store';
import { api, type ProjectEntry } from '../api';
import { emptyProject } from '../defaults';
import { Ic } from './icons';

const when = (t: number) => {
  const d = new Date(t);
  const now = new Date();
  const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (d.toDateString() === now.toDateString()) return `今天 ${hm}`;
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return `昨天 ${hm}`;
  return `${d.getMonth() + 1}月${d.getDate()}日 ${hm}`;
};
const len = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}分${s % 60 ? `${s % 60}秒` : ''}` : `${s}秒`);

/** save pending edits first, so nothing is lost when the open project is put aside */
const flush = async () => {
  const s = useStore.getState();
  if (s.externalConflict) throw new Error('当前项目有未解决的冲突（AI 或其他窗口也改了它），先处理完再切换');
  if (s.saveState === 'dirty' || s.saveState === 'error') {
    await api.saveProject(s.project);
    useStore.setState({ saveState: 'saved' });
  }
};

export const ProjectsDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [list, setList] = useState<ProjectEntry[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [keepMedia, setKeepMedia] = useState(true);
  const [err, setErr] = useState('');

  const refresh = () =>
    api
      .listProjects()
      .then(setList)
      .catch((e) => setErr(e.message.includes('404') ? '需要重启一次工作台（关掉「启动工作台」窗口再打开），项目列表才能用' : e.message));
  useEffect(() => {
    refresh();
  }, []);

  /** switch: pause autosave / disk polling (they skip while 'saving'), then load what the server opened */
  const run = async (fn: () => Promise<unknown>, done: string) => {
    if (busy) return;
    setBusy(true);
    setErr('');
    try {
      await flush();
      useStore.setState({ saveState: 'saving' });
      await fn();
      const p = await api.loadProject();
      useStore.getState().load(p);
      useStore.setState({ saveState: 'saved', selectedId: null, frame: 0, playing: false, lastCommitKey: null });
      useStore.getState().setToast(done);
      onClose();
    } catch (e: any) {
      useStore.setState({ saveState: 'dirty' });
      setErr(e.message ?? String(e));
    } finally {
      setBusy(false);
    }
  };

  const create = () => {
    const cur = useStore.getState().project;
    const p = { ...emptyProject(), name: name.trim() || '未命名项目', orientation: cur.orientation, media: keepMedia ? cur.media : [] };
    run(() => api.newProject(p), `已新建「${p.name}」。原来的项目在「项目」列表里，随时能打开。`);
  };
  const open = (e: ProjectEntry) => run(() => api.openProject(e.id), `已打开「${e.name}」`);
  const remove = async (e: ProjectEntry) => {
    if (!confirm(`删除项目「${e.name}」？\n（会移到 workspace/backups 文件夹，真要找回还能找到）`)) return;
    try {
      await api.deleteProject(e.id);
      refresh();
    } catch (x: any) {
      setErr(x.message);
    }
  };
  const duplicate = async (e: ProjectEntry) => {
    try {
      await flush();
      await api.duplicateProject(e.id);
      refresh();
    } catch (x: any) {
      setErr(x.message);
    }
  };

  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div className="modal projects">
        <h3>
          <Ic i={FolderOpen} />
          项目
          <div style={{ flex: 1 }} />
          <button className="icon" onClick={onClose} title="关闭">
            <Ic i={X} />
          </button>
        </h3>

        <div className="pj-new">
          <input type="text" value={name} placeholder="新项目名字（可以不填）" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && create()} />
          <button className="primary" disabled={busy} onClick={create}>
            <Ic i={Plus} />
            新建项目
          </button>
        </div>
        <label className="opt pj-keep">
          <input type="checkbox" checked={keepMedia} onChange={(e) => setKeepMedia(e.target.checked)} />
          <span>新项目带上当前的素材库</span>
        </label>

        {err ? <p className="pj-err">{err}</p> : null}

        <div className="pj-list">
          {list === null && !err ? <p className="muted small">读取中…</p> : null}
          {(list ?? []).map((e) => (
            <div key={e.id} className={`pj-row ${e.current ? 'on' : ''}`} onDoubleClick={() => !e.current && open(e)}>
              <div className="pj-main">
                <div className="pj-name">
                  {e.name}
                  {e.current ? <span className="pj-tag">正在编辑</span> : null}
                </div>
                <div className="pj-meta">
                  {e.unsaved ? '还没有内容' : `${when(e.updatedAt)} · ${len(e.seconds)} · ${e.items} 个片段 · ${e.orientation === 'portrait' ? '竖屏' : '横屏'}`}
                </div>
              </div>
              {!e.current ? (
                <button disabled={busy} onClick={() => open(e)}>
                  打开
                </button>
              ) : null}
              {!e.unsaved ? (
                <button className="icon" title="复制一份" disabled={busy} onClick={() => duplicate(e)}>
                  <Ic i={Copy} s={14} />
                </button>
              ) : null}
              {!e.current ? (
                <button className="icon" title="删除" disabled={busy} onClick={() => remove(e)}>
                  <Ic i={Trash2} s={14} />
                </button>
              ) : null}
            </div>
          ))}
        </div>
        <p className="muted small">切换项目前会自动保存当前项目。素材文件所有项目共用，删项目不会删素材。</p>
      </div>
    </div>
  );
};
