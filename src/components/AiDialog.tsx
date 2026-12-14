import React, { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store';
import { applyPatch, extractJson, type PatchResult } from '../patch';
import { buildChatPrompt } from '../aiGuide';
import { PluginPanel } from './PluginPanel';


const EXAMPLES = [
  '根据字幕，为每一句话配上合适的动效。提到数字就用数字跳动或图表，重点词用文字动效，每隔几句加一次镜头推近。',
  '在第 12 秒加一个柱状图，展示 2020–2024 年美国通胀率：1.2、4.7、8.0、4.1、2.9。',
  '把所有文字动效的重点色改成红色 #e8382f，字号放大一些。',
  '给开头 5 秒做一个纸面风格的章节标题「第一章 什么是通胀」，然后用百叶窗转场切到正片。',
];

const copy = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
};

export const AiDialog: React.FC = () => {
  const open = useStore((s) => s.aiDialog);
  const project = useStore((s) => s.project);
  const [tab, setTab] = useState<'chat' | 'agent'>('chat');
  useEffect(() => {
    if (open === 'plugin') setTab('agent');
  }, [open]);
  const [request, setRequest] = useState('');
  const [templates, setTemplates] = useState<{ id: string; name: string }[]>([]);
  const [tpl, setTpl] = useState('');
  useEffect(() => {
    fetch('/api/templates')
      .then((r) => r.json())
      .then((j) => setTemplates(j.templates ?? []))
      .catch(() => {});
  }, []);
  const [reply, setReply] = useState('');
  const [copied, setCopied] = useState('');
  const close = () => useStore.setState({ aiDialog: false });

  const parsed = useMemo<{ result?: PatchResult; error?: string }>(() => {
    if (!reply.trim()) return {};
    try {
      return { result: applyPatch(project, extractJson(reply)) };
    } catch (e: any) {
      return { error: '没法解析 AI 的回复：' + e.message + '。请让 AI 只输出一个 ```json 代码块。' };
    }
  }, [reply, project]);

  if (!open) return null;

  const copyPrompt = async () => {
    let tplText = '';
    if (tpl) {
      try {
        tplText = (await fetch('/api/templates/' + encodeURIComponent(tpl)).then((r) => r.json())).prompt ?? '';
      } catch {}
    }
    const ok = await copy(buildChatPrompt(project, request, tplText));
    setCopied(ok ? '已复制，粘贴给 AI 即可' : '复制失败，请手动复制');
    setTimeout(() => setCopied(''), 3000);
  };

  const doImport = () => {
    const r = parsed.result;
    if (!r || r.errors.length) return;
    useStore.getState().change(() => r.project);
    useStore.getState().setToast(`已导入：新增 ${r.added.length}、修改 ${r.updated.length}、删除 ${r.removed.length}。按 Ctrl+Z 可撤销。`);
    setReply('');
    close();
  };

  const r = parsed.result;

  return (
    <div className="modal-bg" onClick={close}>
      <div className="modal export ai" onClick={(e) => e.stopPropagation()}>
        <div className="ex-tabs">
          <button className={tab === 'chat' ? 'on' : ''} onClick={() => setTab('chat')}>
            网页聊天 AI（DeepSeek / Kimi / Gemini / 豆包…）
          </button>
          <button className={tab === 'agent' ? 'on' : ''} onClick={() => setTab('agent')}>
            插件（在 Claude / Codex 等里面用）
          </button>
        </div>

        {tab === 'chat' ? (
          <>
            <div className="ex-sec">① 写下你想要的效果</div>
            {templates.length ? (
              <label className="opt">
                <span>风格模板</span>
                <select value={tpl} onChange={(e) => setTpl(e.target.value)} style={{ width: 'auto' }}>
                  <option value="">不使用模板</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <textarea rows={3} value={request} placeholder={EXAMPLES[0]} onChange={(e) => setRequest(e.target.value)} />
            <div className="chips">
              {EXAMPLES.map((x) => (
                <button key={x} className="chip" onClick={() => setRequest(x)} title={x}>
                  {x.slice(0, 16)}…
                </button>
              ))}
            </div>
            <div className="row" style={{ marginTop: 8, alignItems: 'center' }}>
              <button className="primary" onClick={copyPrompt}>
                ② 复制提示词
              </button>
              <span className="muted small">{copied || '提示词里已包含当前素材、字幕时间和全部动效说明'}</span>
            </div>

            <div className="ex-sec">③ 把 AI 的回复粘贴到这里</div>
            <textarea rows={7} value={reply} placeholder="把 AI 回复的整段内容粘贴进来（含 ```json 代码块即可）" onChange={(e) => setReply(e.target.value)} className="mono" />

            {parsed.error ? <p className="warn">{parsed.error}</p> : null}
            {r ? (
              <div className="check-result">
                <div>
                  新增 <strong>{r.added.length}</strong> · 修改 <strong>{r.updated.length}</strong> · 删除 <strong>{r.removed.length}</strong>
                </div>
                {r.errors.map((e, i) => (
                  <div key={'e' + i} className="err-line">{e}</div>
                ))}
                {r.warnings.map((w, i) => (
                  <div key={'w' + i} className="warn-line">{w}</div>
                ))}
                {r.errors.length ? <p className="muted small">有错误不能导入。可以把上面的错误原样发给 AI，让它修正后重新输出。</p> : null}
              </div>
            ) : null}

            <div className="row ex-actions">
              <div style={{ flex: 1 }} />
              <button onClick={close}>关闭</button>
              <button className="primary" disabled={!r || r.errors.length > 0} onClick={doImport}>
                ④ 导入时间轴
              </button>
            </div>
          </>
        ) : (
          <PluginPanel close={close} copy={copy} examples={EXAMPLES} />
        )}
      </div>
    </div>
  );
};
