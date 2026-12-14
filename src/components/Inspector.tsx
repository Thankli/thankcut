import React, { useEffect, useRef, useState } from 'react';
import { player, useStore } from '../store';
import { DEFS, type Field } from '../effects/registry';
import type { MediaAsset, TimelineItem } from '../types';
import { transcribeMedia } from '../transcribe';
import { api, pollJob, type Job } from '../api';
import { CUSTOM_META } from '../custom/meta.gen';
import { exportItems } from './TopBar';
import { Captions, Download, Film, MessageSquareText, Play, Upload } from 'lucide-react';
import { Ic } from './icons';
import { clipColor } from './icons';
import { previewSfx } from './SoundsTab';

const NumberInput: React.FC<{ f: Extract<Field, { kind: 'number' }>; value: number; onChange: (v: number) => void }> = ({ f, value, onChange }) => {
  const v = Number.isFinite(value) ? value : f.min;
  const sliderMax = Math.min(f.max, Math.abs(f.max) > 10000 ? Math.max(100, Math.abs(v) * 2) : f.max);
  const sliderMin = Math.max(f.min, Math.abs(f.min) > 10000 ? -sliderMax : f.min);
  return (
    <div className="num">
      <input type="range" min={sliderMin} max={sliderMax} step={f.step ?? 1} value={v} onChange={(e) => onChange(Number(e.target.value))} />
      <input type="number" min={f.min} max={f.max} step={f.step ?? 1} value={v} onChange={(e) => e.target.value !== '' && onChange(Number(e.target.value))} />
      {f.unit ? <span className="unit">{f.unit}</span> : null}
    </div>
  );
};

const FieldEditor: React.FC<{ f: Field; item: TimelineItem }> = ({ f, item }) => (
  <FieldInput
    f={f}
    value={item.props[f.key]}
    onChange={(v) => useStore.getState().updateProps(item.id, { [f.key]: v }, `${item.id}:${f.key}`)}
    allowVideo={item.type === 'image' && f.key === 'mediaId'}
  />
);

const ImagePicker: React.FC<{ value: any; onChange: (v: string) => void; allowVideo: boolean }> = ({ value, onChange, allowVideo }) => {
  const media = useStore((s) => s.project.media);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const imgs = media.filter((m) => m.kind === 'image' || (allowVideo && m.kind === 'video'));

  const handleUpload = async (files: FileList | null) => {
    const list = files ? Array.from(files) : [];
    if (!list.length) return;
    setUploading(true);
    try {
      const assets = await api.upload(list);
      if (assets.length) {
        useStore.getState().addMedia(assets);
        const picked = assets.find((a) => a.kind === 'image' || (allowVideo && a.kind === 'video')) ?? assets[0];
        onChange(picked.id);
        useStore.getState().setToast(`已上传并选中「${picked.name}」`);
      }
    } catch (e: any) {
      useStore.getState().setToast('上传失败：' + (e?.message || String(e)));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="img-pick">
      <div className={`img-opt none ${!value ? 'on' : ''}`} onClick={() => onChange('')}>无</div>
      {imgs.map((m) =>
        m.kind === 'video' ? (
          <video key={m.id} src={m.src + '#t=0.5'} muted preload="metadata" title={m.name} className={`img-opt ${value === m.id ? 'on' : ''}`} onClick={() => onChange(m.id)} />
        ) : (
          <img key={m.id} src={m.src} title={m.name} className={`img-opt ${value === m.id ? 'on' : ''}`} onClick={() => onChange(m.id)} />
        ),
      )}
      <button
        type="button"
        className="img-opt img-upload"
        disabled={uploading}
        title={allowVideo ? '从电脑上传图片或视频' : '从电脑上传封面/图片'}
        onClick={() => fileRef.current?.click()}
      >
        <Ic i={Upload} s={14} />
        <span>{uploading ? '上传中' : '上传'}</span>
      </button>
      <input
        ref={fileRef}
        type="file"
        accept={allowVideo ? 'image/*,video/*' : 'image/*'}
        style={{ display: 'none' }}
        onChange={(e) => handleUpload(e.target.files)}
      />
    </div>
  );
};

/** one parameter input (label + control), used for timeline items and for Remotion clip parameters */
const FieldInput: React.FC<{ f: Field; value: any; onChange: (v: any) => void; allowVideo?: boolean }> = ({ f, value, onChange: update, allowVideo = false }) => {
  let input: React.ReactNode;
  switch (f.kind) {
    case 'number':
      input = <NumberInput f={f} value={Number(value)} onChange={update} />;
      break;
    case 'text':
      input = <input type="text" value={value ?? ''} onChange={(e) => update(e.target.value)} />;
      break;
    case 'textarea':
      input = <textarea rows={f.key === 'text' ? 3 : 6} value={value ?? ''} onChange={(e) => update(e.target.value)} />;
      break;
    case 'color':
      input = (
        <div className="color">
          <input type="color" value={value ?? '#ffffff'} onChange={(e) => update(e.target.value)} />
          <input type="text" value={value ?? ''} onChange={(e) => update(e.target.value)} />
        </div>
      );
      break;
    case 'bool':
      input = (
        <label className="switch">
          <input type="checkbox" checked={!!value} onChange={(e) => update(e.target.checked)} />
          <span />
        </label>
      );
      break;
    case 'select':
      input = (
        <select value={value ?? ''} onChange={(e) => update(e.target.value)}>
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    case 'image':
      input = <ImagePicker value={value} onChange={update} allowVideo={allowVideo} />;
      break;
  }
  return (
    <div className={`field ${f.kind === 'bool' ? 'inline' : ''}`}>
      <label>{f.label}</label>
      {input}
    </div>
  );
};

/** parameters of a video clip rendered from a Remotion component: edit and re-render */
const ClipEditor: React.FC<{ m: MediaAsset }> = ({ m }) => {
  const r = m.remotion!;
  const meta = CUSTOM_META.find((x) => x.type === r.type);
  const [props, setProps] = useState<Record<string, any>>(r.props);
  const [seconds, setSeconds] = useState(r.seconds);
  const [background, setBackground] = useState(r.background);
  const [job, setJob] = useState<Job | null>(null);
  // a re-render (here or by the AI) replaces the asset: start again from its new parameters
  useEffect(() => {
    setProps(r.props);
    setSeconds(r.seconds);
    setBackground(r.background);
  }, [m.src]);
  const dirty = JSON.stringify(props) !== JSON.stringify(r.props) || seconds !== r.seconds || background !== r.background;

  const render = async () => {
    const s = useStore.getState();
    try {
      // make sure the server has the latest project before it writes the new clip into it
      if (s.saveState !== 'saved') {
        await api.saveProject(s.project);
        useStore.setState({ saveState: 'saved' });
      }
      setJob({ id: '', status: 'running', progress: 0, message: '开始渲染…', result: null, error: null });
      const { jobId } = await fetch('/api/clip/render', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ mediaId: m.id, props, seconds, background }),
      }).then((x) => x.json());
      const j = await pollJob(jobId, setJob);
      if (j.status === 'error') throw new Error(j.error ?? '渲染失败');
      s.setToast('视频片段已重新渲染，时间轴已更新');
    } catch (e: any) {
      s.setToast('重新渲染失败：' + e.message);
    } finally {
      setJob(null);
    }
  };

  if (!meta) return <p className="warn">这个视频片段的组件（{r.type}）找不到了，不能重新渲染。</p>;
  return (
    <div className="clip-editor">
      <div className="clip-head"><Ic i={Film} />Remotion 视频片段 · {meta.label}</div>
      {meta.fields.map((f) => (
        <FieldInput key={f.key} f={f} value={props[f.key]} onChange={(v) => setProps((p) => ({ ...p, [f.key]: v }))} />
      ))}
      <div className="field-row">
        <div className="field">
          <label>片段时长（秒）</label>
          <input type="number" step={0.5} min={0.5} max={600} value={seconds} onChange={(e) => setSeconds(Math.max(0.5, Number(e.target.value) || 0.5))} />
        </div>
        {!r.transparent ? (
          <div className="field">
            <label>背景色</label>
            <div className="color">
              <input type="color" value={background} onChange={(e) => setBackground(e.target.value)} />
            </div>
          </div>
        ) : null}
      </div>
      <button className={`wide ${dirty ? 'primary' : ''}`} onClick={render} disabled={!!job}>
        {job ? `渲染中 ${Math.round((job.progress ?? 0) * 100)}% · ${job.message}` : dirty ? '重新渲染（应用修改）' : '重新渲染'}
      </button>
      <p className="muted small">改完参数点重新渲染，时间轴上用到它的地方会自动换成新视频。要改画面设计本身，点下面「让 AI 改这个」。</p>
    </div>
  );
};

const ItemEditor: React.FC<{ item: TimelineItem }> = ({ item }) => {
  const fps = useStore((s) => s.project.fps);
  const media = useStore((s) => s.project.media);
  const def = DEFS[item.type];
  const s = useStore.getState;
  const m = item.props.mediaId ? media.find((x) => x.id === item.props.mediaId) : undefined;
  const [job, setJob] = useState<Job | null>(null);
  const [busy, setBusy] = useState(false);
  const isClip = item.type === 'clip' || item.type === 'audioClip';
  const maxDur = isClip && m && m.kind !== 'image' ? Math.floor(m.duration * fps - (item.props.trimStart ?? 0)) : Infinity;

  const sec = (k: 'start' | 'duration', v: number) => {
    let fr = Math.max(k === 'duration' ? 1 : 0, Math.round(v * fps));
    if (k === 'duration') fr = Math.min(fr, maxDur);
    s().updateItem(item.id, { [k]: fr }, `${item.id}:${k}`);
  };

  const transcribe = async () => {
    if (!m) return;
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

  return (
    <>
      <div className="insp-head" style={{ ['--c' as any]: clipColor(item.type) }}>
        <strong>{def?.label ?? item.type}</strong>
        {m ? <span className="muted small"> · {m.name}</span> : null}
      </div>
      <div className="field-row">
        <div className="field">
          <label>开始（秒）</label>
          <input type="number" step={0.1} min={0} value={+(item.start / fps).toFixed(2)} onChange={(e) => sec('start', Number(e.target.value))} />
        </div>
        <div className="field">
          <label>时长（秒）</label>
          <input type="number" step={0.1} min={0.05} value={+(item.duration / fps).toFixed(2)} onChange={(e) => sec('duration', Number(e.target.value))} />
        </div>
      </div>
      {isClip && m?.kind !== 'image' ? (
        <div className="field inline">
          <label>静音</label>
          <label className="switch">
            <input type="checkbox" checked={!!item.props.muted} onChange={(e) => s().updateProps(item.id, { muted: e.target.checked })} />
            <span />
          </label>
        </div>
      ) : null}
      {m?.remotion ? <ClipEditor key={m.id} m={m} /> : null}
      {(def?.fields ?? []).filter((f) => !(isClip && m?.kind === 'image' && f.key === 'volume')).map((f) => (
        <FieldEditor key={f.key} f={f} item={item} />
      ))}
      {item.type === 'sfx' && item.props.sound ? (
        <button className="wide" onClick={() => previewSfx(item.props.sound)}>
          <Ic i={Play} />
          试听这个音效
        </button>
      ) : null}
      {isClip && m && m.kind !== 'image' ? (
        <button className="wide" onClick={transcribe} disabled={busy}>
          {busy ? `识别中 ${Math.round((job?.progress ?? 0) * 100)}% · ${job?.message ?? ''}` : <><Ic i={Captions} />识别这段录音的字幕</>}
        </button>
      ) : null}
      {item.track.startsWith('fx') ? (
        <button className="wide primary-ghost" onClick={() => exportItems([item.id])}>
          <Ic i={Download} />导出这个动效（透明，可放进 PR / 达芬奇 / 剪映）
        </button>
      ) : null}
      <button className="wide ai-ask" onClick={() => useStore.setState({ leftTab: 'ai', aiDraft: { text: '把这个' } })}>
        <Ic i={MessageSquareText} />让 AI 改这个
      </button>
      <div className="insp-actions">
        <button onClick={() => player.ref?.seekTo(item.start)}>跳到开头</button>
        <button onClick={() => s().duplicate(item.id)}>复制 (Ctrl+D)</button>
        <button className="danger" onClick={() => s().removeItem(item.id)}>删除</button>
      </div>
      {item.track === 'camera' ? <p className="muted small">镜头效果会作用在「视频」轨道的画面上，同一时间只生效一个。</p> : null}
      {['zoom'].includes(item.type) ? <p className="muted small">提示：焦点 X/Y 决定往画面哪里推。</p> : null}
    </>
  );
};

const ProjectSettings: React.FC = () => {
  const p = useStore((s) => s.project);
  const change = useStore((s) => s.change);
  const ss = p.subtitleStyle;
  const setSS = (patch: Partial<typeof ss>, key: string) => change((pr) => ({ ...pr, subtitleStyle: { ...pr.subtitleStyle, ...patch } }), 'ss:' + key);
  const subCount = p.items.filter((i) => i.track === 'sub').length;
  return (
    <>
      <div className="insp-head"><strong>项目设置</strong></div>
      <div className="field">
        <label>画面底色</label>
        <div className="color">
          <input type="color" value={p.background} onChange={(e) => change((pr) => ({ ...pr, background: e.target.value }), 'bg')} />
          <input type="text" value={p.background} onChange={(e) => change((pr) => ({ ...pr, background: e.target.value }), 'bg')} />
        </div>
      </div>
      <div className="field">
        <label>帧率</label>
        <select
          value={p.fps}
          onChange={(e) => {
            const nf = Number(e.target.value);
            const k = nf / p.fps;
            change((pr) => ({
              ...pr,
              fps: nf,
              items: pr.items.map((i) => ({
                ...i,
                start: Math.round(i.start * k),
                duration: Math.max(1, Math.round(i.duration * k)),
                props: i.props.trimStart != null ? { ...i.props, trimStart: Math.round(i.props.trimStart * k) } : i.props,
              })),
            }));
          }}
        >
          <option value={25}>25 fps</option>
          <option value={30}>30 fps</option>
          <option value={60}>60 fps</option>
        </select>
      </div>
      <h4 className="sec">字幕样式 <span className="muted small">（{subCount} 条）</span></h4>
      <div className="field">
        <label>字号</label>
        <NumberInput f={{ key: 'fs', label: '', kind: 'number', min: 24, max: 120 }} value={ss.fontSize} onChange={(v) => setSS({ fontSize: v }, 'fs')} />
      </div>
      <div className="field">
        <label>距底部</label>
        <NumberInput f={{ key: 'b', label: '', kind: 'number', min: 0, max: 60, unit: '%' }} value={ss.bottom} onChange={(v) => setSS({ bottom: v }, 'b')} />
      </div>
      <div className="field-row">
        <div className="field">
          <label>文字颜色</label>
          <input type="color" value={ss.color} onChange={(e) => setSS({ color: e.target.value }, 'c')} />
        </div>
        <div className="field">
          <label>描边颜色</label>
          <input type="color" value={ss.strokeColor} onChange={(e) => setSS({ strokeColor: e.target.value }, 'sc')} />
        </div>
      </div>
      <div className="field">
        <label>字体</label>
        <select value={ss.font ?? ''} onChange={(e) => setSS({ font: e.target.value }, 'font')}>
          <option value="">默认（苹方 / 雅黑）</option>
          <option value="Microsoft YaHei">微软雅黑</option>
          <option value="SimHei">黑体</option>
          <option value="Source Han Sans SC">思源黑体</option>
          <option value="KaiTi">楷体</option>
        </select>
      </div>
      <div className="field inline">
        <label>描边</label>
        <label className="switch">
          <input type="checkbox" checked={ss.outline !== false} onChange={(e) => setSS({ outline: e.target.checked }, 'ol')} />
          <span />
        </label>
      </div>
      <div className="field inline">
        <label>阴影</label>
        <label className="switch">
          <input type="checkbox" checked={!!ss.shadow} onChange={(e) => setSS({ shadow: e.target.checked }, 'sh')} />
          <span />
        </label>
      </div>
      <div className="field inline">
        <label>黑色底条（代替描边）</label>
        <label className="switch">
          <input type="checkbox" checked={ss.background} onChange={(e) => setSS({ background: e.target.checked }, 'bgk')} />
          <span />
        </label>
      </div>
      {subCount ? (
        <button className="wide danger" onClick={() => confirm('清空所有字幕？') && change((pr) => ({ ...pr, items: pr.items.filter((i) => i.track !== 'sub') }))}>
          清空全部字幕
        </button>
      ) : null}
      <h4 className="sec">快捷键</h4>
      <div className="keys">
        <span>空格</span>播放 / 暂停
        <span>S</span>在播放头处切开
        <span>Delete</span>删除选中
        <span>Ctrl+Z / Ctrl+Y</span>撤销 / 重做
        <span>Ctrl+D</span>复制选中
        <span>← →</span>逐帧（Shift 一秒）
        <span>Ctrl+滚轮</span>缩放时间轴
      </div>
    </>
  );
};

export const Inspector: React.FC = () => {
  const item = useStore((s) => s.project.items.find((i) => i.id === s.selectedId));
  return <div className="panel right">{item ? <ItemEditor key={item.id} item={item} /> : <ProjectSettings />}</div>;
};
