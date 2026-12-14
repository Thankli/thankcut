import React, { useEffect, useRef, useState } from 'react';
import { TemplateGallery, type TemplateInfo } from './TemplateGallery';
import { useStore } from '../store';
import { api } from '../api';
import { DEFS } from '../effects/registry';
import { Check, ChevronDown, Crosshair, Palette, Plus, Scissors, Settings as SettingsIcon, Wand2, X } from 'lucide-react';
import { Ic } from './icons';

/** what the user is pointing at: selected clip + playhead, sent along with each message */
const editorContext = () => {
  const s = useStore.getState();
  const fps = s.project.fps;
  const parts = [`播放头在 ${(s.frame / fps).toFixed(2)} 秒`];
  const it = s.project.items.find((i) => i.id === s.selectedId);
  if (it) {
    const label = DEFS[it.type]?.label ?? it.type;
    const text = it.props.text ? `「${String(it.props.text).slice(0, 30)}」` : it.props.title ? `「${it.props.title}」` : '';
    parts.unshift(`选中片段 id=${it.id}（${label}${text}，${(it.start / fps).toFixed(2)}–${((it.start + it.duration) / fps).toFixed(2)} 秒，轨道 ${it.track}）`);
  }
  return parts.join('；');
};

interface ProviderInfo {
  name: string;
  kind: 'openai' | 'anthropic';
  baseUrl: string;
  model: string;
  vision: boolean;
  keyUrl: string;
  hasKey: boolean;
  keyTail: string;
}
interface AiConfig {
  active: string;
  providers: Record<string, ProviderInfo>;
  search: { pexels: { hasKey: boolean; keyTail: string }; pixabay: { hasKey: boolean; keyTail: string } };
  imageGen: {
    provider: string;
    baseUrl: string;
    model: string;
    quality: string;
    resolution: string;
    hasKey: boolean;
    keyTail: string;
    providers: Record<string, { name: string; baseUrl: string; model: string }>;
  };
}
type LogEntry = { kind: 'text' | 'tool' | 'info' | 'error' | 'code'; text: string; ok?: boolean; detail?: string; name?: string; open?: boolean };

/** tool arguments as the model writes them; patches are shown as the JSON they contain */
const codeView = (name: string | undefined, raw: string) => {
  let s = raw;
  const m = s.match(/^\s*\{\s*"patch_json"\s*:\s*"/);
  if (m) s = s.slice(m[0].length).replace(/"\s*(,\s*"dry_run"[^}]*)?\}\s*$/, '').replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  return s;
};
const CODE_TITLE: Record<string, string> = { apply_patch: '编辑指令', make_video_clip: '视频片段组件', write_custom_effect: '自定义动效组件', generate_image: '生图提示词' };

/** provider dropdown drawn by the page (a native <select> menu can't be styled or recorded) */
const ProviderPicker: React.FC<{ providers: Record<string, ProviderInfo>; value: string; onPick: (id: string) => void }> = ({ providers, value, onPick }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('mousedown', close);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('mousedown', close);
      window.removeEventListener('keydown', esc);
    };
  }, [open]);
  const cur = providers[value];
  return (
    <div className={`picker ${open ? 'open' : ''}`} ref={ref}>
      <button className="picker-btn" onClick={() => setOpen((o) => !o)} title="切换 AI 服务商" aria-haspopup="listbox" aria-expanded={open}>
        <span>{cur?.name ?? value}</span>
        <Ic i={ChevronDown} s={14} />
      </button>
      {open ? (
        <div className="picker-menu" role="listbox">
          {Object.entries(providers).map(([k, v]) => (
            <button
              key={k}
              role="option"
              aria-selected={k === value}
              data-id={k}
              className={`picker-opt ${k === value ? 'on' : ''}`}
              onClick={() => {
                setOpen(false);
                if (k !== value) onPick(k);
              }}
            >
              <span className="picker-check">{k === value ? <Ic i={Check} s={14} /> : null}</span>
              <span className="picker-name">{v.name}</span>
              <em>{v.hasKey ? (v.model || '已设置') : '未设置'}</em>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};

const CodeStream: React.FC<{ l: LogEntry }> = ({ l }) => {
  const text = codeView(l.name, l.text);
  const lines = text.split('\n').length;
  const title = CODE_TITLE[l.name ?? ''] ?? l.name ?? '工具参数';
  if (l.open)
    return (
      <div className="ai-code live">
        <div className="ai-code-head">
          <span className="dot" />
          正在写{title}
          <em>{l.name}</em>
        </div>
        <div className="ai-code-body">
          <pre>
            {text}
            <span className="caret" />
          </pre>
        </div>
      </div>
    );
  return (
    <details className="ai-code">
      <summary>
        {title} · {lines} 行<em>{l.name}</em>
      </summary>
      <div className="ai-code-body full">
        <pre>{text}</pre>
      </div>
    </details>
  );
};
type ChatEntry = { role: 'user'; text: string } | { role: 'ai'; jobId: string; status: string; log: LogEntry[]; who?: string };

const LS_CHAT = 'aiChat.v1';
const loadChat = (): { sessionId: string; entries: ChatEntry[] } => {
  try {
    const c = JSON.parse(localStorage.getItem(LS_CHAT) || '');
    if (Array.isArray(c.entries)) return { sessionId: String(c.sessionId || ''), entries: c.entries.slice(-60) };
  } catch {}
  return { sessionId: '', entries: [] };
};
const saveChat = (c: { sessionId: string; entries: ChatEntry[] }) => {
  try {
    localStorage.setItem(LS_CHAT, JSON.stringify(c));
  } catch {}
};

const EXAMPLES = [
  '根据字幕，给每句话配上合适的动效，提到数字就用图表或数字跳动',
  '给开头做一个纸面风格的章节标题，然后加一个转场',
  '把所有文字动效的重点色改成红色',
  '第 10 秒加一个折线图，展示 2020–2024 年利率：0.1、0.1、4.3、5.3、4.5',
];

const json = async (r: Response) => {
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `请求失败 ${r.status}`);
  return j;
};

const Settings: React.FC<{ cfg: AiConfig; onSaved: (c: AiConfig) => void; onClose: () => void }> = ({ cfg, onSaved, onClose }) => {
  const [id, setId] = useState(cfg.active);
  const p = cfg.providers[id];
  const [key, setKey] = useState('');
  const [baseUrl, setBaseUrl] = useState(p.baseUrl);
  const [model, setModel] = useState(p.model);
  const [vision, setVision] = useState(p.vision);
  const [models, setModels] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const [pexelsKey, setPexelsKey] = useState('');
  const [pixabayKey, setPixabayKey] = useState('');
  const [ig, setIg] = useState({ provider: cfg.imageGen.provider, baseUrl: cfg.imageGen.baseUrl, model: cfg.imageGen.model, quality: cfg.imageGen.quality, resolution: cfg.imageGen.resolution, apiKey: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const q = cfg.providers[id];
    setKey('');
    setBaseUrl(q.baseUrl);
    setModel(q.model);
    setVision(q.vision);
    setModels([]);
    setMsg('');
  }, [id]);

  const save = async (andTest = false) => {
    setBusy(true);
    setMsg('');
    try {
      const c: AiConfig = await fetch('/api/ai/config', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id, active: id, apiKey: key || undefined, baseUrl, model, vision, pexelsKey: pexelsKey || undefined, pixabayKey: pixabayKey || undefined, imageGen: { ...ig, apiKey: ig.apiKey || undefined } }),
      }).then(json);
      onSaved(c);
      setKey('');
      setPexelsKey('');
      setPixabayKey('');
      setIg((x) => ({ ...x, apiKey: '' }));
      if (andTest) {
        const r = await fetch('/api/ai/models?provider=' + id).then(json);
        setModels(r.models);
        setMsg(`连接成功，找到 ${r.models.length} 个模型${model ? '' : '，请在下面选一个'}`);
      } else setMsg('已保存');
    } catch (e: any) {
      setMsg('ERR' + e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ai-settings">
      <div className="ai-settings-head">
        <strong>AI 设置</strong>
        <button className="chip" onClick={onClose}>
          完成
        </button>
      </div>
      <label>
        服务商
        <select value={id} onChange={(e) => setId(e.target.value)}>
          {Object.entries(cfg.providers).map(([k, v]) => (
            <option key={k} value={k}>
              {v.name}
              {v.hasKey ? '（已设置）' : ''}
            </option>
          ))}
        </select>
      </label>
      <label>
        API Key
        <input type="password" value={key} placeholder={p.hasKey ? `已保存（…${p.keyTail}），留空不修改` : '粘贴 API Key'} onChange={(e) => setKey(e.target.value)} />
      </label>
      {p.keyUrl ? (
        <a className="small" href={p.keyUrl} target="_blank" rel="noreferrer">
          去 {p.name} 申请 API Key ↗
        </a>
      ) : null}
      {p.kind === 'openai' ? (
        <label>
          接口地址（Base URL）
          <input type="text" value={baseUrl} placeholder="https://…/v1" onChange={(e) => setBaseUrl(e.target.value)} />
        </label>
      ) : null}
      <label>
        模型
        <input type="text" list="ai-models" value={model} placeholder="点「保存并测试」获取模型列表" onChange={(e) => setModel(e.target.value)} />
        <datalist id="ai-models">
          {models.map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
      </label>
      {models.length ? (
        <div className="model-list">
          {models.slice(0, 40).map((m) => (
            <button key={m} className={`chip ${m === model ? 'on' : ''}`} onClick={() => setModel(m)}>
              {m}
            </button>
          ))}
        </div>
      ) : null}
      <label className="opt">
        <input type="checkbox" checked={vision} onChange={(e) => setVision(e.target.checked)} />
        <span>这个模型能看图</span>
      </label>
      <p className="muted small">能看图的模型会自己截图检查效果。不确定就不勾，勾错了会报错。</p>
      <div className="row">
        <button className="primary" disabled={busy} onClick={() => save(true)}>
          {busy ? '…' : '保存并测试'}
        </button>
        <button disabled={busy} onClick={() => save(false)}>
          只保存
        </button>
      </div>
      {msg ? <p className={msg.startsWith('ERR') ? 'err-line small' : 'muted small'}>{msg.replace(/^ERR/, '')}</p> : null}
      <div className="ex-sec">AI 生图（可选）</div>
      <p className="muted small" style={{ margin: 0 }}>AI 做视频时可以按口播内容自己生成配图。每张会花一点生图服务的额度。</p>
      <label>
        生图服务
        <select
          value={ig.provider}
          onChange={(e) => {
            const d = cfg.imageGen.providers[e.target.value];
            setIg((x) => ({ ...x, provider: e.target.value, baseUrl: d.baseUrl, model: d.model }));
          }}
        >
          {Object.entries(cfg.imageGen.providers).map(([k, v]) => (
            <option key={k} value={k}>
              {v.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        生图 Key
        <input type="password" value={ig.apiKey} placeholder={cfg.imageGen.hasKey ? `已保存（…${cfg.imageGen.keyTail}），留空不修改` : '粘贴 Key'} onChange={(e) => setIg((x) => ({ ...x, apiKey: e.target.value }))} />
      </label>
      <label>
        接口地址
        <input type="text" value={ig.baseUrl} onChange={(e) => setIg((x) => ({ ...x, baseUrl: e.target.value }))} />
      </label>
      <label>
        模型
        <input type="text" value={ig.model} placeholder="如 gpt-image-2.5-flare" onChange={(e) => setIg((x) => ({ ...x, model: e.target.value }))} />
      </label>
      {ig.provider === 'apimart' ? (
        <div className="field-row">
          <label>
            画质
            <select value={ig.quality} onChange={(e) => setIg((x) => ({ ...x, quality: e.target.value }))}>
              <option value="low">低（快、便宜）</option>
              <option value="medium">中</option>
              <option value="high">高</option>
              <option value="auto">自动</option>
            </select>
          </label>
          <label>
            分辨率
            <select value={ig.resolution} onChange={(e) => setIg((x) => ({ ...x, resolution: e.target.value }))}>
              <option value="1k">1K</option>
              <option value="2k">2K</option>
              <option value="4k">4K</option>
            </select>
          </label>
        </div>
      ) : null}

      <div className="ex-sec">素材搜索（可选）</div>
      <p className="muted small" style={{ margin: 0 }}>AI 搜图片 / 视频时用。不填也能搜维基共享资源（人物、logo、事件），但在国内可能连不上；填了图库 Key 能搜大量免费可商用的照片和视频。</p>
      <label>
        Pexels Key
        <input type="password" value={pexelsKey} placeholder={cfg.search.pexels.hasKey ? `已保存（…${cfg.search.pexels.keyTail}）` : '可选'} onChange={(e) => setPexelsKey(e.target.value)} />
      </label>
      <a className="small" href="https://www.pexels.com/api/new/" target="_blank" rel="noreferrer">
        免费申请 Pexels Key ↗
      </a>
      <label>
        Pixabay Key
        <input type="password" value={pixabayKey} placeholder={cfg.search.pixabay.hasKey ? `已保存（…${cfg.search.pixabay.keyTail}）` : '可选'} onChange={(e) => setPixabayKey(e.target.value)} />
      </label>
      <a className="small" href="https://pixabay.com/api/docs/" target="_blank" rel="noreferrer">
        免费申请 Pixabay Key ↗（登录后在页面里找到 Your API key）
      </a>
      <p className="muted small">所有 Key 只保存在这台电脑的 workspace/ai-config.json 里，不会上传到别处。调用 AI 会消耗你在服务商那里的额度。</p>
    </div>
  );
};

export const AiPanel: React.FC = () => {
  const [cfg, setCfg] = useState<AiConfig | null>(null);
  const [cfgErr, setCfgErr] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [chat, setChat] = useState(loadChat);
  const [input, setInput] = useState('');
  const [running, setRunning] = useState<string | null>(null);
  useEffect(() => {
    useStore.setState({ aiRunning: !!running });
  }, [running]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const draft = useStore((s) => s.aiDraft);
  const selected = useStore((s) => s.project.items.find((i) => i.id === s.selectedId));
  const media = useStore((s) => s.project.media);
  const [useCtx, setUseCtx] = useState(true);
  const [templates, setTemplates] = useState<TemplateInfo[]>([]);
  const [showTpl, setShowTpl] = useState(false);
  const editorOn = useStore((s) => s.editorOn);
  const [tpl, setTpl] = useState<string>(() => {
    try {
      return localStorage.getItem('aiTemplate') || '';
    } catch {
      return '';
    }
  });
  useEffect(() => {
    fetch('/api/templates')
      .then(json)
      .then((j) => setTemplates(j.templates ?? []))
      .catch(() => {});
  }, []);
  const pickTpl = (id: string) => {
    setTpl(id);
    try {
      localStorage.setItem('aiTemplate', id);
    } catch {}
  };

  // prefill from "让 AI 改这个" / "做成视频" buttons
  useEffect(() => {
    if (!draft) return;
    useStore.setState({ aiDraft: null });
    setInput(draft.text);
    setUseCtx(true);
    setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(draft.text.length, draft.text.length);
    }, 50);
  }, [draft]);

  useEffect(() => {
    fetch('/api/ai/config')
      .then(json)
      .then((c) => {
        setCfg(c);
        if (!c.providers[c.active]?.hasKey) setShowSettings(true);
      })
      .catch((e) => setCfgErr(e.message));
  }, []);

  // re-attach to a job that was still running when the panel was closed
  useEffect(() => {
    const last = [...chat.entries].reverse().find((e) => e.role === 'ai') as Extract<ChatEntry, { role: 'ai' }> | undefined;
    if (last && last.status === 'running' && last.jobId) setRunning(last.jobId);
  }, []);

  useEffect(() => saveChat(chat), [chat]);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [chat]);

  // poll the running job
  useEffect(() => {
    if (!running) return;
    let stop = false;
    const tick = async () => {
      try {
        const j = await fetch('/api/ai/jobs/' + running).then(json);
        setChat((c) => ({ ...c, entries: c.entries.map((e) => (e.role === 'ai' && e.jobId === running ? { ...e, log: j.log, status: j.status } : e)) }));
        if (j.status !== 'running') {
          setRunning(null);
          return;
        }
      } catch {
        // job gone (e.g. the workbench was restarted)
        setChat((c) => ({ ...c, entries: c.entries.map((e) => (e.role === 'ai' && e.jobId === running && e.status === 'running' ? { ...e, status: 'error', log: [...e.log, { kind: 'error', text: '任务已中断（工作台可能重启过）' }] } : e)) }));
        setRunning(null);
        return;
      }
      if (!stop) setTimeout(tick, 400);
    };
    tick();
    return () => {
      stop = true;
    };
  }, [running]);

  const switchProvider = async (id: string) => {
    const c = await fetch('/api/ai/config', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ active: id }) }).then(json);
    setCfg(c);
    if (!c.providers[id].hasKey) setShowSettings(true);
  };

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || running || !cfg) return;
    // make sure our latest edits are on disk before the AI reads the project
    const s = useStore.getState();
    if (s.saveState === 'dirty' || s.saveState === 'error') {
      try {
        await api.saveProject(s.project, s.externalConflict);
        useStore.setState({ saveState: 'saved', externalConflict: false });
      } catch {}
    }
    setInput('');
    const p = cfg.providers[cfg.active];
    try {
      const r = await fetch('/api/ai/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: t, sessionId: chat.sessionId, context: useCtx ? editorContext() : '', templateId: tpl, editor: editorOn }) }).then(json);
      setChat((c) => ({ sessionId: r.sessionId, entries: [...c.entries, { role: 'user', text: t }, { role: 'ai', jobId: r.jobId, status: 'running', log: [], who: `${p.name} · ${p.model}` }] }));
      setRunning(r.jobId);
    } catch (e: any) {
      setChat((c) => ({ ...c, entries: [...c.entries, { role: 'user', text: t }, { role: 'ai', jobId: '', status: 'error', log: [{ kind: 'error', text: e.message }] }] }));
      if (/API Key/.test(e.message)) setShowSettings(true);
    }
  };

  const cancel = () => running && fetch(`/api/ai/jobs/${running}/cancel`, { method: 'POST' });
  const reset = () => {
    if (chat.sessionId) fetch('/api/ai/reset', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sessionId: chat.sessionId }) });
    setChat({ sessionId: '', entries: [] });
  };

  if (cfgErr) return <div className="tab-body muted">连不上本地服务：{cfgErr}</div>;
  if (!cfg) return <div className="tab-body muted">加载中…</div>;
  if (showSettings) return <div className="tab-body"><Settings cfg={cfg} onSaved={setCfg} onClose={() => setShowSettings(false)} /></div>;

  const p = cfg.providers[cfg.active];

  return (
    <div className="ai-panel">
      <div className="ai-head">
        <ProviderPicker providers={cfg.providers} value={cfg.active} onPick={switchProvider} />
        <button title="设置 API Key 和模型" onClick={() => setShowSettings(true)}>
          <Ic i={SettingsIcon} />
        </button>
        <button title="开始新对话" onClick={reset} disabled={!!running}>
          <Ic i={Plus} />
        </button>
      </div>
      <div className="ai-model muted small">
        {p.model || '未选模型'}
        {p.vision ? ' · 能看图' : ''}
      </div>

      <div className="ai-list" ref={listRef}>
        {!chat.entries.length ? (
          <div className="ai-empty">
            <p className="muted small">告诉 AI 你想要什么效果，它会直接修改时间轴。改完不满意，按 Ctrl+Z 撤销；也可以选中某个片段，让 AI 只改它。</p>
            {media
              .filter((m) => m.kind !== 'image')
              .slice(0, 3)
              .map((m) => (
                <button
                  key={m.id}
                  className="ai-example primary-ghost"
                  onClick={() => send(`请把「${m.name}」这段口播做成完整的视频：放上时间轴、识别字幕，然后按小Lin说的风格分段配上标题、关键词动效、数据图表、镜头变化和转场；需要真实画面时帮我搜索合适的图片或视频。`)}
                >
                  <Ic i={Wand2} />一键成片：{m.name}
                </button>
              ))}
            {EXAMPLES.map((x) => (
              <button key={x} className="ai-example" onClick={() => send(x)}>
                {x}
              </button>
            ))}
            <p className="muted small" style={{ marginTop: 12 }}>
              没有 API Key？
              <a href="#" onClick={(e) => (e.preventDefault(), useStore.setState({ aiDialog: true }))}>
                用网页版 AI（复制提示词）
              </a>
            </p>
            <p className="muted small" style={{ margin: 0 }}>
              习惯用 Claude / Codex？
              <a href="#" onClick={(e) => (e.preventDefault(), useStore.setState({ aiDialog: 'plugin' }))}>
                装插件，在它们的对话框里改这里的轨道
              </a>
            </p>
          </div>
        ) : null}
        {chat.entries.map((e, i) =>
          e.role === 'user' ? (
            <div key={i} className="msg user">
              {e.text}
            </div>
          ) : (
            <div key={i} className="msg ai">
              {e.who ? <div className="who">{e.who}</div> : null}
              {e.log.map((l, k) =>
                l.kind === 'text' ? (
                  <div key={k} className="ai-text">
                    {l.text}
                  </div>
                ) : l.kind === 'code' ? (
                  <CodeStream key={k} l={l} />
                ) : l.kind === 'tool' ? (
                  <details key={k} className={`ai-tool ${l.ok ? 'ok' : 'bad'}`}>
                    <summary>
                      {l.text}
                    </summary>
                    {l.detail ? <pre>{l.detail}</pre> : null}
                  </details>
                ) : (
                  <div key={k} className={l.kind === 'error' ? 'err-line small' : 'muted small'}>
                    {l.text}
                  </div>
                ),
              )}
              {e.status === 'running' ? <div className="typing">思考中…</div> : null}
            </div>
          ),
        )}
      </div>

      {templates.length ? (
        <div className="ai-tpl">
          <span><Ic i={Palette} s={14} />风格模板</span>
          {(() => {
            const cur = templates.find((t) => t.id === tpl);
            return (
              <button className="tpl-current" onClick={() => setShowTpl(true)} title={cur ? `${cur.description}${cur.source ? `\n来源：${cur.source}` : ''}` : '不使用模板，由 AI 自由发挥'}>
                {cur?.preview ? <img src={cur.preview} alt="" /> : null}
                <span>{cur ? cur.name : '不使用模板'}</span>
                <em>更换 ▾</em>
              </button>
            );
          })()}
          {showTpl ? <TemplateGallery templates={templates} value={tpl} onPick={pickTpl} onClose={() => setShowTpl(false)} /> : null}
          <button className={`chip editor-chip ${editorOn ? 'on' : ''}`} onClick={() => useStore.setState({ editorPanel: true })} title="剪辑师在顶栏「剪辑师」里开关和修改规范">
            <Ic i={Scissors} s={14} />剪辑师{editorOn ? '' : '（关）'}
          </button>
        </div>
      ) : null}
      {selected && useCtx ? (
        <div className="ai-ctx">
          <Ic i={Crosshair} s={14} />指的是：{DEFS[selected.type]?.label ?? selected.type}
          {selected.props.text ? `「${String(selected.props.text).replace(/[【】]/g, '').slice(0, 14)}」` : ''}
          <button className="chip" title="这条消息不带上选中的片段" onClick={() => setUseCtx(false)}>
            <Ic i={X} s={14} />
          </button>
        </div>
      ) : null}
      <div className="ai-input">
        <textarea
          ref={inputRef}
          rows={4}
          value={input}
          placeholder="例如：给第 5 秒那句话加一个重击砸入的文字动效（Enter 发送，Shift+Enter 换行）"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send(input);
            }
          }}
        />
        {running ? (
          <button className="danger" onClick={cancel}>
            停止
          </button>
        ) : (
          <button className="primary" onClick={() => send(input)} disabled={!input.trim()}>
            发送
          </button>
        )}
      </div>
    </div>
  );
};
