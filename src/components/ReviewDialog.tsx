// 剪辑师 panel (top bar): on/off for the AI, the check report, and the editable guide text.
import React, { useEffect, useMemo, useState } from 'react';
import { player, useStore } from '../store';
import { formatReview, reviewProject } from '../review';
import { FileText, ListChecks, MessageSquareText, Scissors } from 'lucide-react';
import { Ic } from './icons';

const mmss = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

const ReviewTab: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const project = useStore((s) => s.project);
  const r = useMemo(() => reviewProject(project), [project]);
  const severe = r.issues.filter((i) => i.level === 'severe').length;

  const jump = (at: number, ids: string[]) => {
    const s = useStore.getState();
    player.ref?.pause();
    player.ref?.seekTo(Math.round(at * s.project.fps) + 1);
    if (ids[0] && s.project.items.some((i) => i.id === ids[0])) s.select(ids[0]);
  };
  const askAi = () => {
    useStore.setState({
      leftTab: 'ai',
      aiDraft: { text: `请按剪辑师检查的结果修改时间轴：「严重」的全部改掉，「建议」的尽量改，改完再调用 review_edit 检查一次。\n\n${formatReview(r)}`, autoSend: false },
    });
    onClose();
  };

  return (
    <>
      <p className="muted small">
        {r.issues.length ? `${r.issues.length} 个问题：严重 ${severe} 个，建议 ${r.issues.length - severe} 个。点一条跳到那个时间。` : '没有发现问题。'}
        修改时间轴后这里会自动更新。检查规则是固定的（画面空着 / 太久不变 / 太挤 / 强调太密 / 图片重复或太小 / 聚焦模糊下面没内容 …）。
      </p>
      <div className="review-list">
        {r.issues.map((i, k) => (
          <div key={k} className={`review-item ${i.level}`} onClick={() => jump(i.at, i.ids)} title="点击跳到这个时间">
            <div className="review-head">
              <span className="review-tag">{i.level === 'severe' ? '严重' : '建议'}</span>
              <span className="review-time">
                {mmss(i.at)}
                {i.end != null ? `–${mmss(i.end)}` : ''}
              </span>
              <strong>{i.title}</strong>
            </div>
            <div className="review-fix">{i.fix}</div>
          </div>
        ))}
      </div>
      <div className="row">
        {r.issues.length ? (
          <button className="primary" onClick={askAi}>
            <Ic i={MessageSquareText} />让 AI 按这些建议修改
          </button>
        ) : null}
        <div style={{ flex: 1 }} />
        <button onClick={onClose}>关闭</button>
      </div>
    </>
  );
};

const GuideTab: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [text, setText] = useState<string | null>(null);
  const [saved, setSaved] = useState('');
  const [isDefault, setIsDefault] = useState(true);
  const [busy, setBusy] = useState(false);
  const toast = (t: string) => useStore.getState().setToast(t);
  useEffect(() => {
    fetch('/api/editor')
      .then((r) => {
        if (r.status === 404) throw new Error('后台还是旧版本，请关闭工作台窗口，重新双击「启动工作台.bat」后再打开');
        return r.json();
      })
      .then((j) => {
        setText(j.body);
        setSaved(j.body);
        setIsDefault(j.isDefault);
      })
      .catch((e) => toast('读取剪辑师规范失败：' + (e?.message ?? e)));
  }, []);
  const post = async (payload: object, msg: string) => {
    setBusy(true);
    try {
      const j = await fetch('/api/editor', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) }).then((r) => r.json());
      if (j.error) throw new Error(j.error);
      setText(j.body);
      setSaved(j.body);
      setIsDefault(j.isDefault);
      toast(msg);
    } catch (e: any) {
      toast('保存失败：' + e.message);
    } finally {
      setBusy(false);
    }
  };
  const dirty = text != null && text !== saved;

  return (
    <>
      <p className="muted small">
        这是交给 AI 的剪辑规范，每次 AI 做视频都会遵守（和风格模板叠加）。可以直接改：加你自己的剪辑习惯、删掉不需要的条目、改数字（比如几秒换一次画面）。保存后，AI 在下一条消息就会用新版本。
        {isDefault ? '（当前是默认版本）' : '（当前是你修改过的版本）'}
      </p>
      {text == null ? <p className="muted">读取中…</p> : <textarea className="editor-guide" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />}
      <div className="row">
        <button className="primary" disabled={!dirty || busy} onClick={() => post({ body: text }, '剪辑师规范已保存')}>
          {busy ? '保存中…' : dirty ? '保存' : '已保存'}
        </button>
        <button disabled={busy || (isDefault && !dirty)} onClick={() => confirm('恢复成默认的剪辑师规范？你修改的内容会被替换（上一版会备份在 templates/editor.bak.md.txt）。') && post({ reset: true }, '已恢复默认规范')}>
          恢复默认
        </button>
        {dirty ? (
          <button disabled={busy} onClick={() => setText(saved)}>
            撤销修改
          </button>
        ) : null}
        <div style={{ flex: 1 }} />
        <button onClick={() => (!dirty || confirm('还没保存，确定关闭？')) && onClose()}>关闭</button>
      </div>
    </>
  );
};

export const EditorPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [tab, setTab] = useState<'review' | 'guide'>('review');
  const editorOn = useStore((s) => s.editorOn);
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal review" onClick={(e) => e.stopPropagation()}>
        <div className="top">
          <h3><Ic i={Scissors} />剪辑师</h3>
          <label className="editor-switch" title="开启后，AI 做视频时会遵守剪辑师规范，做完自动检查并修改">
            AI 做视频时启用剪辑师
            <span className="switch">
              <input type="checkbox" checked={editorOn} onChange={(e) => useStore.getState().setEditorOn(e.target.checked)} />
              <span />
            </span>
          </label>
        </div>
        <div className="editor-tabs">
          <button className={tab === 'review' ? 'on' : ''} onClick={() => setTab('review')}>
            <Ic i={ListChecks} />剪辑师检查
          </button>
          <button className={tab === 'guide' ? 'on' : ''} onClick={() => setTab('guide')}>
            <Ic i={FileText} />剪辑师规范（可修改）
          </button>
        </div>
        {tab === 'review' ? <ReviewTab onClose={onClose} /> : <GuideTab onClose={onClose} />}
      </div>
    </div>
  );
};
