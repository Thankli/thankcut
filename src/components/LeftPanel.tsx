import React, { useEffect, useRef, useState } from 'react';
import { lastFrameOf, setMediaHint, useStore } from '../store';
import { api, type Job, type ThankliSpeech } from '../api';
import { CATEGORIES, PRESETS, DEFS } from '../effects/registry';
import { transcribeMedia } from '../transcribe';
import { AiPanel } from './AiPanel';
import { SoundsTab } from './SoundsTab';
import type { MediaAsset } from '../types';
import { Mic, Music2, AudioLines, Film, FolderOpen, Globe, Plus, RefreshCw, Upload, Wand2, X } from 'lucide-react';
import { Ic } from './icons';
import { CATEGORY_COLOR, CATEGORY_ICON } from './icons';

export const DND_PRESET = 'application/x-preset';
export const DND_MEDIA = 'application/x-media';

const fmtDur = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const MediaCard: React.FC<{ m: MediaAsset; hint: boolean }> = ({ m, hint }) => {
  const [job, setJob] = useState<Job | null>(null);
  const [busy, setBusy] = useState(false);
  const s = useStore.getState;

  const addToTimeline = () => {
    const p = s().project;
    const track = m.kind === 'audio' ? 'audio' : 'video';
    s().addMediaToTimeline(m, track, lastFrameOf(p, track));
  };
  const transcribe = async () => {
    setBusy(true);
    try {
      const n = await transcribeMedia(m, setJob, localStorage.getItem('whisperModel') || 'small');
      s().setToast(`识别完成，生成了 ${n} 条字幕`);
    } catch (e: any) {
      s().setToast(e.message);
    } finally {
      setBusy(false);
      setJob(null);
    }
  };
  const remove = async () => {
    const used = s().project.items.some((i) => i.props.mediaId === m.id);
    if (!confirm(used ? '时间轴上用到了这个素材，删除会一起移除相关片段。确定？' : `删除素材「${m.name}」？`)) return;
    s().removeMedia(m.id);
    api.deleteMedia(m.src).catch(() => {});
  };

  return (
    <div
      className={`media-card ${hint ? 'hint' : ''}`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(DND_MEDIA, m.id);
        e.dataTransfer.effectAllowed = 'copy';
      }}
      onClick={() => setMediaHint(m.id)}
      onDoubleClick={addToTimeline}
      title="拖到时间轴，或双击加到末尾"
    >
      <div className="thumb">
        {m.kind === 'image' ? <img src={m.src} /> : m.kind === 'video' ? <video src={m.src + '#t=0.5'} preload="metadata" muted /> : <Ic i={AudioLines} s={24} />}
        {m.duration ? <em>{fmtDur(m.duration)}</em> : null}
      </div>
      <div className="media-name" title={m.credit ? `来源：${m.credit.source}${m.credit.author ? ' · 作者 ' + m.credit.author : ''}${m.credit.license ? ' · ' + m.credit.license : ''}${m.credit.page ? ' · ' + m.credit.page : ''}` : m.name}>
        {m.remotion ? <Ic i={Film} s={12} /> : m.credit ? <Ic i={Globe} s={12} /> : null}
        {m.name}
      </div>
      <div className="media-actions">
        <button onClick={addToTimeline} title="加到时间轴末尾"><Ic i={Plus} s={14} /></button>
        {m.kind === 'audio' ? (
          <button title="设为背景音乐（放到音乐轨：淡入淡出、说话时自动变小）" onClick={() => s().addMediaToTimeline(m, 'music', 0)}>
            <Ic i={Music2} s={14} />
          </button>
        ) : null}
        {m.kind !== 'image' && !m.remotion ? (
          <button
            title="让 AI 根据这段口播做成视频"
            onClick={() =>
              useStore.setState({
                leftTab: 'ai',
                aiDraft: { text: `请把「${m.name}」这段口播做成完整的视频：放上时间轴、识别字幕，然后按小Lin说的风格分段配上标题、关键词动效、数据图表、镜头变化和转场；需要真实画面时帮我搜索合适的图片或视频。`, autoSend: false },
              })
            }
          >
            <Ic i={Wand2} s={14} />
          </button>
        ) : null}
        {m.kind !== 'image' ? (
          <button onClick={transcribe} disabled={busy} title="识别字幕">
            {busy ? `${Math.round((job?.progress ?? 0) * 100)}%` : '字幕'}
          </button>
        ) : null}
        <button onClick={remove} title="删除"><Ic i={X} s={14} /></button>
      </div>
      {busy && job ? <div className="media-job">{job.message}</div> : null}
    </div>
  );
};

const MediaTab: React.FC = () => {
  const media = useStore((s) => s.project.media);
  const hint = useStore((s) => s.mediaHint);
  const [uploading, setUploading] = useState(0);
  const [over, setOver] = useState(false);
  const [speechOpen, setSpeechOpen] = useState(false);
  const [speeches, setSpeeches] = useState<ThankliSpeech[]>([]);
  const [speechLoading, setSpeechLoading] = useState(false);
  const [speechErr, setSpeechErr] = useState('');
  const [importingId, setImportingId] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const loadSpeeches = async () => {
    setSpeechLoading(true);
    setSpeechErr('');
    try {
      setSpeeches(await api.thankliSpeeches());
    } catch (e: any) {
      setSpeechErr(e.message || '读取工作台配音失败');
    } finally {
      setSpeechLoading(false);
    }
  };

  const toggleSpeechPicker = () => {
    const next = !speechOpen;
    setSpeechOpen(next);
    if (next) void loadSpeeches();
  };

  const importSpeech = async (sp: ThankliSpeech, addTimeline: boolean) => {
    if (importingId) return;
    setImportingId(sp.id);
    try {
      const asset = await api.importThankliSpeech(sp.fileId, `${sp.title}.${sp.format}`);
      const st = useStore.getState();
      st.addMedia([asset]);
      if (addTimeline) {
        st.addMediaToTimeline(asset, 'audio', lastFrameOf(st.project, 'audio'));
        st.setToast(`已导入「${sp.title}」并加入音频轨`);
      } else {
        st.setToast(`已导入工作台配音「${sp.title}」`);
      }
    } catch (e: any) {
      useStore.getState().setToast('导入失败：' + e.message);
    } finally {
      setImportingId('');
    }
  };

  const upload = async (files: File[]) => {
    if (!files.length) return;
    setUploading(files.length);
    try {
      const assets = await api.upload(files);
      useStore.getState().addMedia(assets);
    } catch (e: any) {
      useStore.getState().setToast('上传失败：' + e.message);
    } finally {
      setUploading(0);
    }
  };

  return (
    <div
      className={`tab-body ${over ? 'drop-over' : ''}`}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
          setOver(true);
        }
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        upload(Array.from(e.dataTransfer.files));
      }}
    >
      <button className="upload" onClick={() => input.current?.click()} disabled={!!uploading}>
        {uploading ? `处理中…（${uploading} 个文件，视频格式不兼容时会自动转码）` : <><Ic i={Upload} />导入录音、视频、图片</>}
      </button>
      <button
        className="media-gen"
        title="描述你想要的画面，AI 用 Remotion 做成一段视频放进素材库"
        onClick={() =>
          useStore.setState({
            leftTab: 'ai',
            aiDraft: { text: '用 Remotion 帮我做一段视频片段，放到播放头位置：', autoSend: false },
          })
        }
      >
        <Ic i={Film} />用 Remotion 生成视频片段
      </button>
      <button
        className={`media-gen thankli-speech-btn ${speechOpen ? 'on' : ''}`}
        title="直接选取 Thankli 工作台已合成的 11.26 精校真声或 VoiceStudio 配音"
        onClick={toggleSpeechPicker}
      >
        <Ic i={Mic} />导入工作台配音
      </button>
      {speechOpen && (
        <div className="thankli-speech-picker">
          <div className="thankli-speech-head">
            <span>工作台配音{speeches.length ? `（${speeches.length}）` : ''}</span>
            <div className="thankli-speech-head-ops">
              <button onClick={() => void loadSpeeches()} disabled={speechLoading} title="刷新列表"><Ic i={RefreshCw} s={13} /></button>
              <button onClick={() => setSpeechOpen(false)} title="收起"><Ic i={X} s={13} /></button>
            </div>
          </div>
          {speechLoading && !speeches.length ? (
            <p className="muted small">正在读取工作台配音…</p>
          ) : speechErr ? (
            <p className="warn small">{speechErr}</p>
          ) : !speeches.length ? (
            <p className="muted small">工作台里还没有已生成的配音，先去左侧「配音」页生成一条吧。</p>
          ) : (
            <div className="thankli-speech-list">
              {speeches.map((sp) => (
                <div key={sp.id} className="thankli-speech-row">
                  <div className="thankli-speech-info" title={sp.body || sp.title}>
                    <strong>{sp.title}</strong>
                    <small>
                      {sp.duration ? fmtDur(sp.duration) : '--:--'}
                      {sp.body ? ` · ${sp.body}` : ''}
                    </small>
                  </div>
                  <div className="thankli-speech-ops">
                    <button disabled={!!importingId} onClick={() => void importSpeech(sp, false)} title="导入到素材库">
                      {importingId === sp.id ? '…' : '导入'}
                    </button>
                    <button className="primary" disabled={!!importingId} onClick={() => void importSpeech(sp, true)} title="导入并直接放到音频时间轴">
                      +上轨
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <input ref={input} type="file" multiple hidden accept="video/*,audio/*,image/*" onChange={(e) => { upload(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
      <p className="muted small">也可以直接把文件拖进这里。素材拖到时间轴即可使用；图片拖到「动效」轨道会变成插画动效。</p>
      <div className="media-grid">
        {media.map((m) => (
          <MediaCard key={m.id} m={m} hint={hint === m.id} />
        ))}
      </div>
      <div className="settings-mini">
        <label>
          字幕识别模型
          <select defaultValue={localStorage.getItem('whisperModel') || 'small'} onChange={(e) => localStorage.setItem('whisperModel', e.target.value)}>
            <option value="small">small（快，约 500MB）</option>
            <option value="medium">medium（更准，约 1.5GB）</option>
            <option value="large-v3">large-v3（最准，很慢，约 3GB）</option>
          </select>
        </label>
      </div>
    </div>
  );
};

type CustomInfo = { dir: string; effects: { type: string; label: string; file: string }[]; errors: { file: string; message: string }[] };

/** header of the 「我的动效」 group: folder, refresh, errors */
const CustomHeader: React.FC = () => {
  const [info, setInfo] = useState<CustomInfo | null>(null);
  const [busy, setBusy] = useState(false);
  const load = (method: 'GET' | 'POST' = 'GET') =>
    fetch(method === 'GET' ? '/api/custom' : '/api/custom/rescan', { method })
      .then((r) => r.json())
      .then((j) => (j.error ? null : setInfo(j)))
      .catch(() => {});
  useEffect(() => {
    load();
  }, []);
  const refresh = async () => {
    setBusy(true);
    await load('POST');
    setBusy(false);
    // a new / changed component reloads the page by itself; this is for when it didn't
    useStore.getState().setToast('已重新扫描自定义动效');
  };
  return (
    <div className="custom-head">
      <div className="row">
        <button onClick={() => fetch('/api/custom/open', { method: 'POST' })}><Ic i={FolderOpen} />打开文件夹</button>
        <button onClick={refresh} disabled={busy}>{busy ? '扫描中…' : <><Ic i={RefreshCw} />刷新</>}</button>
      </div>
      {info && !info.effects.length && !info.errors.length ? (
        <p className="muted small">
          还没有自定义动效。在 AI 里说「用 Remotion 做一个 xx 动效，放进我的动效」，或把 Remotion 组件（.tsx）放进 custom-effects 文件夹，这里会自动出现，参数能在右侧直接改。
        </p>
      ) : null}
      {info?.errors.map((e) => (
        <p key={e.file} className="warn custom-err" title={e.message}>
          {e.file}：{e.message}
        </p>
      ))}
    </div>
  );
};

const EffectsTab: React.FC = () => {
  const [q, setQ] = useState('');
  const add = (presetId: string) => {
    const s = useStore.getState();
    s.addPreset(PRESETS.find((p) => p.id === presetId)!, null, s.frame);
  };
  return (
    <div className="tab-body">
      <input className="search" placeholder="搜索动效" value={q} onChange={(e) => setQ(e.target.value)} />
      <p className="muted small">拖到时间轴上，或点一下加到播放头位置。镜头类放在「镜头」轨，会作用在视频上。</p>
      {CATEGORIES.map((c) => {
        const list = PRESETS.filter((p) => p.category === c.id && (!q || p.label.includes(q) || DEFS[p.type].label.includes(q)));
        if (!list.length && (c.id !== 'custom' || q)) return null;
        return (
          <div key={c.id} className="fx-group">
            <h4>{c.label}</h4>
            {c.id === 'custom' ? <CustomHeader /> : null}
            <div className="fx-grid">
              {list.map((p) => (
                <div
                  key={p.id}
                  className="fx-card"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(DND_PRESET, p.id);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onClick={() => add(p.id)}
                  style={{ ['--c' as any]: CATEGORY_COLOR[p.category] }}
                >
                  <span className="fx-icon"><Ic i={CATEGORY_ICON[p.category]} /></span>
                  <span>{p.label}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const LeftPanel: React.FC = () => {
  const tab = useStore((s) => s.leftTab);
  const setTab = (t: 'media' | 'fx' | 'sound' | 'ai') => useStore.setState({ leftTab: t });
  return (
    <div className="panel left">
      <div className="tabs">
        <button className={tab === 'media' ? 'on' : ''} onClick={() => setTab('media')}>素材</button>
        <button className={tab === 'fx' ? 'on' : ''} onClick={() => setTab('fx')}>动效库</button>
        <button className={tab === 'sound' ? 'on' : ''} onClick={() => setTab('sound')}>音效</button>
        <button className={tab === 'ai' ? 'on' : ''} onClick={() => setTab('ai')}>AI</button>
      </div>
      {tab === 'media' ? <MediaTab /> : tab === 'fx' ? <EffectsTab /> : tab === 'sound' ? <SoundsTab /> : <AiPanel />}
    </div>
  );
};
