// 音效 tab: the built-in sound library (preview, click or drag onto the timeline), background music
// from the media library, and 「自动配音效」.
import React, { useEffect, useRef, useState } from 'react';
import { FolderOpen, Music2, Play, Plus, Search, Shuffle, Square, Wand2 } from 'lucide-react';
import { useStore } from '../store';
import { PRESETS } from '../effects/registry';
import { SFX, SFX_CATEGORIES, autoSfx, sfxUrl, type SfxDensity } from '../sfx';
import { projectDuration } from '../types';
import { Ic } from './icons';
import { DND_PRESET } from './LeftPanel';

/** one shared player so only one preview sounds at a time */
let previewEl: HTMLAudioElement | null = null;
export const previewSfx = (id: string, onEnd?: () => void) => {
  previewEl?.pause();
  previewEl = new Audio(sfxUrl(id));
  previewEl.volume = 0.8;
  previewEl.onended = () => onEnd?.();
  previewEl.play().catch(() => onEnd?.());
  return () => previewEl?.pause();
};

const DENSITY_KEY = 'sfxDensity';
const readDensity = (): SfxDensity => {
  try {
    const v = localStorage.getItem(DENSITY_KEY);
    return v === 'low' || v === 'high' ? v : 'normal';
  } catch {
    return 'normal';
  }
};
let seed = 7;

/** apply the sound pools of the style template chosen in the AI panel (if any); reroll = 换一组 */
export const runAutoSfx = async (reroll = false) => {
  const s = useStore.getState();
  let map = {};
  let name = '';
  try {
    const tplId = localStorage.getItem('aiTemplate') || '';
    if (tplId) {
      const j = await fetch('/api/templates').then((r) => r.json());
      const t = (j.templates ?? []).find((x: any) => x.id === tplId);
      if (t?.sfx) map = t.sfx;
      name = t?.name ?? '';
    }
  } catch {}
  if (reroll) seed = Math.floor(Math.random() * 1e9);
  const r = autoSfx(s.project, map, { density: readDensity(), seed });
  if (!r.count && !r.removed) return s.setToast('时间轴上还没有需要配音效的画面');
  s.change((p) => ({ ...p, items: r.items }));
  s.setToast(`${reroll ? '换了一组：' : ''}配了 ${r.count} 个音效，${r.variety} 种声音${r.top ? `（最多的「${r.top.sound}」${r.top.n} 次）` : ''}${name ? `，按模板「${name}」` : ''}。按 Ctrl+Z 可撤销`);
};

export const SoundsTab: React.FC = () => {
  const media = useStore((s) => s.project.media);
  const [playing, setPlaying] = useState<string | null>(null);
  const [density, setDensity] = useState<SfxDensity>(readDensity);
  const [q, setQ] = useState('');
  const [mine, setMine] = useState<{ dir: string; errors: { file: string; message: string }[] } | null>(null);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  useEffect(() => {
    fetch('/api/my-sfx')
      .then((r) => (r.ok ? r.json() : null))
      .then(setMine)
      .catch(() => {});
  }, []);
  const openMine = () => fetch('/api/my-sfx/open', { method: 'POST' }).catch(() => useStore.getState().setToast('打开失败：请重启一次工作台（服务端需要更新）'));
  const query = q.trim().toLowerCase();
  const match = (x: (typeof SFX)[number]) => !query || `${x.label} ${x.hint} ${x.id}`.toLowerCase().includes(query);

  const play = (id: string) => {
    stop.current?.();
    if (playing === id) return setPlaying(null);
    setPlaying(id);
    stop.current = previewSfx(id, () => setPlaying((p) => (p === id ? null : p)));
  };
  const add = (id: string) => {
    const s = useStore.getState();
    const preset = PRESETS.find((p) => p.id === `sfx-${id}`);
    if (preset) s.addPreset(preset, null, s.frame);
  };
  const setMusic = (mediaId: string) => {
    const s = useStore.getState();
    const m = s.project.media.find((x) => x.id === mediaId);
    if (!m) return;
    const total = projectDuration(s.project);
    const fps = s.project.fps;
    const dur = Math.max(1, Math.min(Math.round(m.duration * fps), total || Math.round(m.duration * fps)));
    s.addMediaToTimeline(m, 'music', 0);
    // fit the bed to the video length
    const it = [...s.project.items, ...useStore.getState().project.items].reverse().find((i) => i.track === 'music' && i.props.mediaId === m.id);
    if (it && it.duration !== dur) useStore.getState().updateItem(it.id, { duration: dur });
    s.setToast(`已把「${m.name}」放到音乐轨：音量 0.4，淡入 1 秒、淡出 2 秒，说话时自动变小`);
  };
  const audios = media.filter((m) => m.kind === 'audio');

  return (
    <div className="tab-body sounds">
      <div className="sfx-auto">
        <button className="primary-ghost" onClick={() => runAutoSfx(false)} title="按时间轴上的画面自动配音效：跟着画面动作和文字内容选声音，连续列举做成音调递进，重要时刻前有蓄力。之前自动加的会被替换，手动加的保留">
          <Ic i={Wand2} />
          自动配音效
        </button>
        <button onClick={() => runAutoSfx(true)} title="同样的规则，换一组声音搭配">
          <Ic i={Shuffle} />
          换一组
        </button>
      </div>
      <div className="sfx-density">
        <span>音效密度</span>
        <div className="seg">
          {(
            [
              ['low', '少'],
              ['normal', '适中'],
              ['high', '多'],
            ] as [SfxDensity, string][]
          ).map(([k, label]) => (
            <button
              key={k}
              className={density === k ? 'on' : ''}
              onClick={() => {
                setDensity(k);
                try {
                  localStorage.setItem(DENSITY_KEY, k);
                } catch {}
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="muted small">点 ▶ 试听，点 ＋ 加到播放头位置，或者直接拖到「音效」轨。内置音效全部是 CC0 真实录音（来源见 assets/sfx/CREDITS.md、CREDITS-extra.md），可以放心商用。</p>
      <label className="sfx-search">
        <Ic i={Search} s={14} />
        <input type="text" value={q} placeholder="搜音效：快门、收银、掌声、翻页…" onChange={(e) => setQ(e.target.value)} />
      </label>
      {SFX_CATEGORIES.map((c) => {
        const list = SFX.filter((x) => x.cat === c.id && match(x));
        if (c.id === 'mine')
          return (
            <div key={c.id} className="fx-group">
              <h4>{c.label}</h4>
              <SfxRows list={list} playing={playing} play={play} add={add} />
              {!query ? (
                <>
                  <p className="muted small">
                    把自己的音效（mp3 / wav 等）放进「我的音效」文件夹，几秒后会出现在这里。放进「弹出」「转场」「金钱」「搞笑」等子文件夹，自动配音效也会优先用它们（说明见文件夹里的「使用说明.txt」）。
                  </p>
                  <button className="wide" onClick={openMine} title={mine?.dir}>
                    <Ic i={FolderOpen} />
                    打开「我的音效」文件夹
                  </button>
                  {mine?.errors?.length ? <p className="muted small">有 {mine.errors.length} 个文件读不了：{mine.errors.map((e) => e.file).join('、')}</p> : null}
                </>
              ) : null}
            </div>
          );
        if (!list.length) return null;
        return (
          <div key={c.id} className="fx-group">
            <h4>{c.label}</h4>
            <SfxRows list={list} playing={playing} play={play} add={add} />
          </div>
        );
      })}
      <div className="fx-group">
        <h4>背景音乐</h4>
        {audios.length ? (
          <div className="sfx-list">
            {audios.map((m) => (
              <div key={m.id} className="sfx-row">
                <Ic i={Music2} s={14} />
                <span className="sfx-name">{m.name}</span>
                <span className="sfx-dur">{Math.round(m.duration)}s</span>
                <button title="放到音乐轨（淡入淡出、说话时自动变小）" onClick={() => setMusic(m.id)}>
                  设为背景音乐
                </button>
              </div>
            ))}
          </div>
        ) : null}
        <p className="muted small">在「素材」里导入 mp3 / wav 音乐，这里会出现「设为背景音乐」；也可以把音乐直接拖到时间轴最下面的「音乐」轨。</p>
      </div>
    </div>
  );
};

const SfxRows: React.FC<{ list: typeof SFX; playing: string | null; play: (id: string) => void; add: (id: string) => void }> = ({ list, playing, play, add }) => (
          <div className="sfx-list">
            {list.map((x) => (
              <div
                key={x.id}
                className={`sfx-row ${playing === x.id ? 'on' : ''}`}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(DND_PRESET, `sfx-${x.id}`);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
              >
                <button className="icon" title="试听" onClick={() => play(x.id)}>
                  <Ic i={playing === x.id ? Square : Play} s={14} />
                </button>
                <span className="sfx-name">{x.label}</span>
                <span className="sfx-hint">{x.hint}</span>
                <span className="sfx-dur">{x.dur.toFixed(1)}s</span>
                <button className="icon" title="加到播放头位置" onClick={() => add(x.id)}>
                  <Ic i={Plus} s={14} />
                </button>
              </div>
            ))}
          </div>
);
