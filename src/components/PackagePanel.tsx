import React, { useEffect, useState } from 'react';
import { useStore } from '../store';
import { api, ExportConflictError, lightProject } from '../api';
import { ExportPathBox } from './ExportDialog';

const LS = 'jianyingRoot';

export const PackagePanel: React.FC<{ close: () => void }> = ({ close }) => {
  const project = useStore((s) => s.project);
  const exportsDir = useStore((s) => s.exportsDir);
  const trackExportJob = useStore((s) => s.trackExportJob);
  const fxCount = project.items.filter((i) => i.track.startsWith('fx')).length;
  const camCount = project.items.filter((i) => i.track === 'camera').length;
  const subCount = project.items.filter((i) => i.track === 'sub').length;
  const [xml, setXml] = useState(true);
  const [jy, setJy] = useState(true);
  const [install, setInstall] = useState(true);
  const [root, setRoot] = useState<string>(() => localStorage.getItem(LS) ?? '');
  const [detected, setDetected] = useState<string | null>(null);
  const [camera, setCamera] = useState<'bake' | 'drop'>('bake');
  const [subs, setSubs] = useState(true);

  useEffect(() => {
    fetch('/api/jianying-root')
      .then((r) => r.json())
      .then((j) => {
        setDetected(j.root);
        if (!localStorage.getItem(LS) && j.root) setRoot(j.root);
      })
      .catch(() => {});
  }, []);

  const safeBase = String(project.name || 'video').replace(/[\\/:*?"<>|\r\n\t]/g, '_').trim().slice(0, 50) || 'video';

  const start = async () => {
    try {
      if (root) localStorage.setItem(LS, root);
      const res = await api.exportPackage({
        project: lightProject(project),
        targets: { xml, jianying: jy },
        camera,
        subs,
        jianyingRoot: jy && install && root ? root : null,
      });
      trackExportJob(res.jobId, {
        kind: 'package',
        status: 'running',
        progress: 0.01,
        message: '准备导出拆层工程…',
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
          kind: 'package',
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

  return (
    <>
      <p className="muted small" style={{ marginTop: 0 }}>
        每个动效单独渲染成透明片段，并生成工程文件，把它们按轨道和时间排好。在剪辑软件里可以单独移动、裁剪、删除、换层。原始视频和录音直接引用原文件，不会重新压缩。
      </p>

      <div className="ex-sec">生成哪些工程</div>
      <label className="opt">
        <input type="checkbox" checked={xml} onChange={(e) => setXml(e.target.checked)} />
        <span>PR / 达芬奇（XML）</span>
      </label>
      <label className="opt">
        <input type="checkbox" checked={jy} onChange={(e) => setJy(e.target.checked)} />
        <span>剪映专业版草稿</span>
        <em>非官方格式，新版剪映可能有变化</em>
      </label>
      {jy ? (
        <div className="jy-root">
          <label className="opt">
            <input type="checkbox" checked={install} onChange={(e) => setInstall(e.target.checked)} />
            <span>直接装进剪映草稿箱</span>
          </label>
          {install ? (
            <>
              <input
                type="text"
                value={root}
                placeholder="剪映草稿位置（剪映 → 全局设置 → 草稿位置）"
                onChange={(e) => setRoot(e.target.value)}
              />
              <p className="muted small">
                {detected
                  ? `已自动找到：${detected}`
                  : '没找到剪映草稿箱。请从剪映「全局设置 → 草稿位置」复制路径粘贴到这里；留空则只生成在导出文件夹里。'}
              </p>
            </>
          ) : null}
        </div>
      ) : null}

      <div className="ex-sec">镜头效果（{camCount} 个）</div>
      <label className="opt">
        <input type="radio" checked={camera === 'bake'} onChange={() => setCamera('bake')} />
        <span>烘焙进视频</span>
        <em>画面和工作台一致；视频会重新渲染成一条</em>
      </label>
      <label className="opt">
        <input type="radio" checked={camera === 'drop'} onChange={() => setCamera('drop')} />
        <span>去掉，保留原始视频片段</span>
        <em>推拉、画中画等在剪辑软件里自己做</em>
      </label>

      <div className="ex-sec">字幕（{subCount} 条）</div>
      <label className="opt">
        <input type="checkbox" checked={subs} onChange={(e) => setSubs(e.target.checked)} />
        <span>导出成可编辑字幕</span>
        <em>PR / 达芬奇用 SRT；剪映里是字幕轨</em>
      </label>

      <ExportPathBox
        label="工程导出目录"
        value={exportsDir}
        hint={`预计生成目录：${safeBase}-工程-<时间戳>`}
      />

      <div className="row ex-actions">
        <span className="muted small">{fxCount} 个动效片段要渲染</span>
        <div style={{ flex: 1 }} />
        <button onClick={close}>取消</button>
        <button className="primary" onClick={start} disabled={!xml && !jy}>
          开始导出工程
        </button>
      </div>
    </>
  );
};
