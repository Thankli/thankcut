import React, { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store';
import { api, type PackageResult, type RenderResult } from '../api';
import { ExportDialog } from './ExportDialog';
import { EditorPanel } from './ReviewDialog';
import { ProjectsDialog } from './ProjectsDialog';
import { reviewProject } from '../review';
import { CheckCircle2, Download, FolderKanban, FolderOpen, Loader2, MessageSquareText, Scissors } from 'lucide-react';
import { Ic } from './icons';

let dialogSeq = 0;

export const TopBar: React.FC = () => {
  const project = useStore((s) => s.project);
  const saveState = useStore((s) => s.saveState);
  const change = useStore((s) => s.change);
  const dlg = useStore((s) => s.exportDialog);
  const exportsDir = useStore((s) => s.exportsDir);
  const exportJob = useStore((s) => s.exportJob);
  const syncExportInfo = useStore((s) => s.syncExportInfo);
  const editorOn = useStore((s) => s.editorOn);
  const editorPanel = useStore((s) => s.editorPanel);
  const severe = useMemo(() => reviewProject(project).issues.filter((i) => i.level === 'severe').length, [project]);

  useEffect(() => {
    syncExportInfo();
    const onFocus = () => syncExportInfo();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [syncExportInfo]);

  const openExport = () => {
    if (!exportJob && !project.items.length) return useStore.getState().setToast('时间轴是空的，先加点素材');
    dialogSeq++;
    useStore.setState({ exportDialog: {} });
  };

  const [projects, setProjects] = useState(false);

  const exportPct = Math.max(0, Math.min(100, Math.round((exportJob?.progress ?? 0) * 100)));
  const donePath =
    exportJob?.status === 'done'
      ? (exportJob.result as RenderResult)?.file || (exportJob.result as PackageResult)?.dir || exportJob.outputPath || exportsDir
      : exportJob?.outputPath || exportsDir;

  return (
    <div className="topbar">
      <div className="brand">李谢谢动效工作台</div>
      <input className="project-name" value={project.name} onChange={(e) => change((p) => ({ ...p, name: e.target.value }), 'name')} />
      <span className={`save ${saveState}`}>
        {saveState === 'saved' ? '已保存' : saveState === 'saving' ? '保存中…' : saveState === 'error' ? '保存失败' : '未保存'}
      </span>
      <div className="seg">
        <button className={project.orientation === 'landscape' ? 'on' : ''} onClick={() => change((p) => ({ ...p, orientation: 'landscape' }))}>
          横屏 16:9
        </button>
        <button className={project.orientation === 'portrait' ? 'on' : ''} onClick={() => change((p) => ({ ...p, orientation: 'portrait' }))}>
          竖屏 9:16
        </button>
      </div>
      <div style={{ flex: 1 }} />
      <button
        className={`editor-btn ${editorOn ? 'on' : 'off'}`}
        onClick={() => useStore.setState({ editorPanel: true })}
        title={`剪辑师${editorOn ? '已开启' : '已关闭'}：检查剪辑问题、修改给 AI 的剪辑规范`}
      >
        <Ic i={Scissors} />剪辑师{!editorOn ? '（关）' : ''}
        {severe ? <span className="badge">{severe}</span> : null}
      </button>
      <button className="ai-btn" onClick={() => useStore.setState({ leftTab: 'ai' })}>
        <Ic i={MessageSquareText} />AI 助手
      </button>
      <button className="ghost" onClick={() => setProjects(true)} title="打开其他项目、新建项目">
        <Ic i={FolderKanban} />项目
      </button>
      {projects ? <ProjectsDialog onClose={() => setProjects(false)} /> : null}
      <button className="ghost" onClick={() => api.reveal()} title={exportsDir ? `导出目录：${exportsDir}` : '打开导出文件夹'}>
        <Ic i={FolderOpen} />导出文件夹
      </button>
      {exportJob?.status === 'running' ? (
        <button
          className="export-pill running"
          onClick={openExport}
          title={`正在导出（${exportPct}%）\n${exportJob.message || ''}\n保存地址：${donePath || ''}`}
        >
          <span className="export-pill-bar" style={{ width: `${Math.max(4, exportPct)}%` }} />
          <span className="export-pill-txt">
            <Ic i={Loader2} className="spin" />
            导出中 {exportPct}%
          </span>
        </button>
      ) : exportJob?.status === 'done' ? (
        <button
          className="export-pill done"
          onClick={openExport}
          title={`导出完成，点击查看地址与预览\n${donePath || ''}`}
        >
          <Ic i={CheckCircle2} />
          已导出 · 查看地址
        </button>
      ) : null}
      <button className="primary" onClick={openExport}>
        <Ic i={Download} />导出
      </button>
      {editorPanel ? <EditorPanel onClose={() => useStore.setState({ editorPanel: false })} /> : null}
      {dlg ? <ExportDialog key={`${dialogSeq}-${(dlg.only ?? []).join(',')}`} /> : null}
    </div>
  );
};

/** open the export dialog pre-set to a transparent export of these items */
export const exportItems = (ids: string[]) => {
  const s = useStore.getState();
  if (s.exportJob && s.exportJob.status !== 'running') s.clearExportJob();
  dialogSeq++;
  useStore.setState({ exportDialog: { only: ids } });
};
