import React, { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store';
import {
  api,
  ExportConflictError,
  lightProject,
  type ExportFormat,
  type PackageResult,
  type RenderResult,
} from '../api';
import { DEFS } from '../effects/registry';
import { ALL_LAYERS, FX_ONLY_LAYERS, projectDuration, type LayerOpts } from '../types';
import { PackagePanel } from './PackagePanel';

const FORMATS: { id: ExportFormat; title: string; desc: string }[] = [
  { id: 'prores', title: '透明 MOV（ProRes 4444）', desc: '推荐。PR、达芬奇、剪映/CapCut 专业版都能直接识别透明通道。文件较大。' },
  { id: 'png', title: 'PNG 序列', desc: '一帧一张透明图片，最通用；PR / 达芬奇导入时勾选「图像序列」。' },
  { id: 'webm', title: '透明 WebM（VP9）', desc: '文件小；适合网页和部分软件，PR 默认不支持。' },
  { id: 'mp4', title: 'MP4（普通成片）', desc: '不透明。用来导出整条带视频的成片。' },
];

export const copyText = async (text: string) => {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
  useStore.getState().setToast('已复制导出地址');
};

export const ExportPathBox: React.FC<{
  label: string;
  value: string;
  hint?: string;
  revealPath?: string;
  revealLabel?: string;
  compact?: boolean;
}> = ({ label, value, hint, revealPath, revealLabel = '打开目录', compact }) => {
  const display = value || '加载中…';
  return (
    <div className={`ex-path-box ${compact ? 'compact' : ''}`}>
      <div className="ex-path-head">
        <span className="ex-path-label">{label}</span>
        <div className="ex-path-btns">
          <button type="button" className="chip" disabled={!value} onClick={() => copyText(value)}>
            复制地址
          </button>
          <button type="button" className="chip" disabled={!value} onClick={() => api.reveal(revealPath || value)}>
            {revealLabel}
          </button>
        </div>
      </div>
      <div className="ex-path-val" title={display}>
        {display}
      </div>
      {hint ? <div className="ex-path-hint">{hint}</div> : null}
    </div>
  );
};

const fmtElapsed = (startedAt?: number) => {
  if (!startedAt) return '';
  const sec = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const ExportDialog: React.FC = () => {
  const dlg = useStore((s) => s.exportDialog);
  const project = useStore((s) => s.project);
  const exportsDir = useStore((s) => s.exportsDir);
  const job = useStore((s) => s.exportJob);
  const syncExportInfo = useStore((s) => s.syncExportInfo);
  const trackExportJob = useStore((s) => s.trackExportJob);
  const clearExportJob = useStore((s) => s.clearExportJob);
  const close = () => useStore.setState({ exportDialog: null });

  const only = dlg?.only?.filter((id) => project.items.some((i) => i.id === id));
  const hasOnly = !!only?.length;
  const [format, setFormat] = useState<ExportFormat>(hasOnly ? 'prores' : 'mp4');
  const [layers, setLayers] = useState<LayerOpts>(hasOnly ? FX_ONLY_LAYERS : ALL_LAYERS);
  const [onlySel, setOnlySel] = useState(hasOnly);
  const [rangeMode, setRangeMode] = useState<'all' | 'items' | 'custom'>(hasOnly ? 'items' : 'all');
  const fps = project.fps;
  const total = projectDuration(project);
  const itemsRange = useMemo<[number, number] | null>(() => {
    if (!only?.length) return null;
    const its = project.items.filter((i) => only.includes(i.id));
    return [Math.min(...its.map((i) => i.start)), Math.max(...its.map((i) => i.start + i.duration))];
  }, [only, project.items]);
  const [custom, setCustom] = useState<[number, number]>([0, +(total / fps).toFixed(2)]);
  const [mode, setMode] = useState<'file' | 'package'>('file');
  const [, setTick] = useState(0);

  useEffect(() => {
    syncExportInfo();
  }, [syncExportInfo]);

  useEffect(() => {
    if (job?.status !== 'running') return;
    const t = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [job?.status]);

  if (!dlg) return null;
  const transparent = format !== 'mp4';

  const pickFormat = (f: ExportFormat) => {
    setFormat(f);
    if (f === 'mp4' && format !== 'mp4') setLayers(ALL_LAYERS);
    if (f !== 'mp4' && format === 'mp4') setLayers(FX_ONLY_LAYERS);
  };

  const range: [number, number] | undefined =
    rangeMode === 'items' && itemsRange
      ? itemsRange
      : rangeMode === 'custom'
        ? [Math.round(custom[0] * fps), Math.round(custom[1] * fps)]
        : undefined;
  const frames = range ? range[1] - range[0] : total;

  const label = onlySel && only?.length === 1 ? DEFS[project.items.find((i) => i.id === only[0])?.type ?? '']?.label : undefined;
  const extHint = { mp4: '.mp4', prores: '.mov', webm: '.webm', png: '-png序列（文件夹）' }[format];
  const safeBase = (label ? `${project.name}-${label}` : project.name || 'video').replace(/[\\/:*?"<>|\s]/g, '_').slice(0, 60) || 'video';

  const start = async () => {
    try {
      const res = await api.render({
        project: lightProject(project),
        format,
        layers: { ...layers, background: !transparent && layers.background, only: onlySel ? only : undefined },
        range,
        label: label ? `${project.name}-${label}` : undefined,
      });
      trackExportJob(res.jobId, {
        kind: 'render',
        status: 'running',
        progress: 0.01,
        message: '准备导出…',
        outputPath: res.outputPath ?? null,
        exportsDir: res.exportsDir ?? exportsDir,
      });
    } catch (e: any) {
      if (e instanceof ExportConflictError && e.activeJobId) {
        trackExportJob(e.activeJobId);
        return;
      }
      useStore.setState({
        exportJob: {
          id: '',
          kind: 'render',
          status: 'error',
          progress: 0,
          message: '',
          outputPath: null,
          exportsDir,
          result: null,
          error: e?.message || '导出失败',
        },
      });
    }
  };

  const L = (key: keyof LayerOpts, text: string, hint?: string) => (
    <label className="opt">
      <input type="checkbox" checked={!!layers[key]} onChange={(e) => setLayers({ ...layers, [key]: e.target.checked })} />
      <span>{text}</span>
      {hint ? <em>{hint}</em> : null}
    </label>
  );

  const isRunning = job?.status === 'running';
  const pct = Math.max(0, Math.min(100, Math.round((job?.progress ?? 0) * 100)));
  const isPackageJob = job?.kind === 'package';
  const renderRes = job?.status === 'done' && !isPackageJob ? (job.result as RenderResult | null) : null;
  const pkgRes = job?.status === 'done' && isPackageJob ? (job.result as PackageResult | null) : null;
  const renderTransparent = renderRes ? renderRes.format !== 'mp4' : transparent;

  return (
    <div className="modal-bg" onClick={() => !isRunning && close()}>
      <div className="modal export" onClick={(e) => e.stopPropagation()}>
        {!job ? (
          <div className="ex-tabs">
            <button className={mode === 'file' ? 'on' : ''} onClick={() => setMode('file')}>
              导出视频文件
            </button>
            <button className={mode === 'package' ? 'on' : ''} onClick={() => setMode('package')}>
              拆层工程（PR / 达芬奇 / 剪映）
            </button>
          </div>
        ) : null}

        {!job ? (
          mode === 'package' ? (
            <PackagePanel close={close} />
          ) : (
            <>
              <div className="ex-sec">格式</div>
              <div className="ex-formats">
                {FORMATS.map((f) => (
                  <label key={f.id} className={`ex-format ${format === f.id ? 'on' : ''}`}>
                    <input type="radio" checked={format === f.id} onChange={() => pickFormat(f.id)} />
                    <div>
                      <strong>{f.title}</strong>
                      <p>{f.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              <div className="ex-sec">内容</div>
              {hasOnly ? (
                <label className="opt">
                  <input type="checkbox" checked={onlySel} onChange={(e) => setOnlySel(e.target.checked)} />
                  <span>只导出选中的动效</span>
                  <em>{only!.map((id) => DEFS[project.items.find((i) => i.id === id)!.type]?.label).join('、')}</em>
                </label>
              ) : null}
              {L('video', '视频轨画面')}
              {L('audio', '声音', '透明格式里通常不需要')}
              {L('subs', '字幕')}
              {L('camera', '镜头效果', '推拉、画中画等，作用在视频上，不含视频时没有意义')}
              {L('bg', '背景轨', '画中画 / 分屏缩小后露出来的背景')}
              {!transparent ? L('background', '画面底色') : null}
              {transparent && (layers.video || layers.camera) ? (
                <p className="warn">勾选了视频轨，画面会把透明区域盖住。只想要动效层，请取消「视频轨画面」和「镜头效果」。</p>
              ) : null}
              {transparent ? (
                <p className="muted small">
                  注意：全屏类动效（背景板、氛围背景、纸面/暗场文字背景、转场色块）本身就是不透明的。「模糊过渡」「推进流白」需要依靠下方画面，透明导出时效果会很弱，建议直接用剪辑软件自带的模糊。
                </p>
              ) : null}

              <div className="ex-sec">时间范围</div>
              <div className="ex-range">
                <label className="opt">
                  <input type="radio" checked={rangeMode === 'all'} onChange={() => setRangeMode('all')} />
                  <span>整个工程（{(total / fps).toFixed(1)} 秒）</span>
                </label>
                {itemsRange ? (
                  <label className="opt">
                    <input type="radio" checked={rangeMode === 'items'} onChange={() => setRangeMode('items')} />
                    <span>
                      只到选中动效的时间段（{(itemsRange[0] / fps).toFixed(2)}–{(itemsRange[1] / fps).toFixed(2)} 秒）
                    </span>
                  </label>
                ) : null}
                <label className="opt">
                  <input type="radio" checked={rangeMode === 'custom'} onChange={() => setRangeMode('custom')} />
                  <span>自定义</span>
                  <input
                    type="number"
                    step={0.1}
                    min={0}
                    value={custom[0]}
                    disabled={rangeMode !== 'custom'}
                    onChange={(e) => setCustom([Number(e.target.value), custom[1]])}
                  />
                  <span>到</span>
                  <input
                    type="number"
                    step={0.1}
                    min={0}
                    value={custom[1]}
                    disabled={rangeMode !== 'custom'}
                    onChange={(e) => setCustom([custom[0], Number(e.target.value)])}
                  />
                  <span>秒</span>
                </label>
              </div>

              <ExportPathBox
                label="导出保存地址"
                value={exportsDir}
                hint={`预计生成：${safeBase}-<时间戳>${extHint}`}
              />

              <div className="row ex-actions">
                <span className="muted small">
                  {frames} 帧 · {project.orientation === 'portrait' ? '1080×1920' : '1920×1080'} · {fps}fps
                </span>
                <div style={{ flex: 1 }} />
                <button onClick={close}>取消</button>
                <button className="primary" onClick={start} disabled={frames <= 0}>
                  开始导出
                </button>
              </div>
            </>
          )
        ) : isRunning ? (
          <>
            <div className="ex-prog-head">
              <h3>{isPackageJob ? '正在导出拆层工程' : '正在导出视频文件'}</h3>
              <div className="ex-prog-meta">
                <span className="ex-prog-pct">{pct}%</span>
                {job.startedAt ? <span className="muted small">已用 {fmtElapsed(job.startedAt)}</span> : null}
              </div>
            </div>
            <div className="progress lg">
              <div style={{ width: `${Math.max(2, pct)}%` }} />
            </div>
            <p className="ex-prog-msg">{job.message || '正在处理…'}</p>
            <ExportPathBox
              label={isPackageJob ? '当前工程导出地址' : '当前导出文件地址'}
              value={job.outputPath || job.exportsDir || exportsDir}
              revealPath={job.exportsDir || exportsDir}
              revealLabel="打开导出目录"
            />
            <p className="muted small">
              {isPackageJob
                ? '每个动效层会单独渲染为透明素材，完成后自动生成 XML / 剪映草稿。可以点击下方「后台运行」继续操作，顶部栏会实时显示进度。'
                : '导出时可以点击「后台运行」继续编辑，顶部栏会实时显示百分比进度，改动不会影响本次导出。'}
            </p>
            <div className="row">
              <button onClick={() => api.reveal(job.exportsDir || exportsDir)}>打开导出文件夹</button>
              <div style={{ flex: 1 }} />
              <button className="primary" onClick={close}>
                后台运行（顶部看进度）
              </button>
            </div>
          </>
        ) : pkgRes ? (
          <>
            <h3>拆层工程导出完成（100%）</h3>
            <ExportPathBox
              label="工程总目录"
              value={pkgRes.dir}
              revealPath={pkgRes.xml ?? pkgRes.dir}
              revealLabel="打开工程文件夹"
            />
            {pkgRes.xml ? (
              <ExportPathBox label="PR / 达芬奇 XML" value={pkgRes.xml} revealPath={pkgRes.xml} revealLabel="定位文件" compact />
            ) : null}
            {pkgRes.srt ? (
              <ExportPathBox label="字幕文件（SRT）" value={pkgRes.srt} revealPath={pkgRes.srt} revealLabel="定位文件" compact />
            ) : null}
            {pkgRes.installed ? (
              <ExportPathBox
                label="已装入剪映草稿箱"
                value={pkgRes.installed}
                revealPath={pkgRes.installed}
                revealLabel="打开草稿箱"
                compact
              />
            ) : pkgRes.draft ? (
              <ExportPathBox label="剪映草稿目录" value={pkgRes.draft} revealPath={pkgRes.draft} revealLabel="打开草稿" compact />
            ) : null}
            <div className="howto small">
              已生成 <strong>{pkgRes.layers}</strong> 个透明动效片段（layers 文件夹）。
              {pkgRes.xml ? (
                <>
                  <br />
                  <strong>PR：</strong>文件 → 导入 → 选择 <code>*_PR达芬奇.xml</code>，会得到一条按轨道排好的序列。
                  <br />
                  <strong>达芬奇：</strong>文件 → 导入 → 时间线 → 选择同一个 XML。
                  {pkgRes.srt ? (
                    <>
                      {' '}
                      字幕：把 <code>字幕.srt</code> 导入后拖到时间轴。
                    </>
                  ) : null}
                </>
              ) : null}
              {pkgRes.draft ? (
                <>
                  <br />
                  <strong>剪映：</strong>
                  {pkgRes.installed ? (
                    <>已装进剪映草稿箱。如果列表里没出现，进出一次任意草稿或重启剪映。</>
                  ) : (
                    <>把「剪映草稿」文件夹里的草稿复制到剪映草稿箱（剪映 → 全局设置 → 草稿位置），然后重启剪映。</>
                  )}
                </>
              ) : null}
              <br />
              要改某个动效的文字或数据：回工作台改完，单独导出那一个，在剪辑软件里右键「替换素材」。
            </div>
            <div className="row">
              <button className="primary" onClick={() => api.reveal(pkgRes.xml ?? pkgRes.dir)}>
                打开工程文件夹
              </button>
              <button onClick={clearExportJob}>再导出一次</button>
              <button onClick={close}>关闭</button>
            </div>
          </>
        ) : renderRes ? (
          <>
            <h3>视频导出完成（100%）</h3>
            {renderRes.playable ? (
              <video
                src={renderRes.url}
                controls
                className={renderTransparent ? 'checker' : ''}
                style={{ width: '100%', borderRadius: 8, background: renderTransparent ? undefined : '#000' }}
              />
            ) : (
              <p className="muted">
                {renderRes.format === 'png'
                  ? `已生成 ${renderRes.frames} 张透明 PNG。`
                  : 'ProRes 4444 浏览器没法预览，请在剪辑软件里打开。'}
              </p>
            )}
            <ExportPathBox
              label="导出文件地址"
              value={renderRes.file}
              revealPath={renderRes.file}
              revealLabel="在文件夹中显示"
            />
            {renderTransparent ? (
              <div className="howto small">
                <strong>导入剪辑软件：</strong>
                <br />· PR：直接拖进时间轴，放在视频轨上方即可透明叠加。
                <br />· 达芬奇：拖进媒体池再拖到 V2 轨，透明通道会自动识别。
                <br />· 剪映 / CapCut 专业版：导入 MOV，放在画中画轨道上。如果显示黑底，换成 PNG 序列或升级到新版本。
                {renderRes.format === 'png' ? (
                  <>
                    <br />· PNG 序列：PR 导入时选第一张并勾选「图像序列」；达芬奇会自动识别成一段片段。
                  </>
                ) : null}
              </div>
            ) : null}
            <div className="row">
              <button className="primary" onClick={() => api.reveal(renderRes.file)}>
                在文件夹中显示
              </button>
              <button onClick={clearExportJob}>再导出一个</button>
              <button onClick={close}>关闭</button>
            </div>
          </>
        ) : (
          <>
            <h3>导出失败</h3>
            {job.outputPath || exportsDir ? (
              <ExportPathBox
                label="导出目录"
                value={job.outputPath || exportsDir}
                revealPath={job.exportsDir || exportsDir}
                revealLabel="打开目录"
                compact
              />
            ) : null}
            <pre className="err">{job.error || '未知错误'}</pre>
            <div className="row">
              <button onClick={clearExportJob}>返回</button>
              <button onClick={close}>关闭</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
