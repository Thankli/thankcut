import React, { useEffect, useState } from 'react';

interface Target {
  id: string;
  label: string;
  found: boolean;
  installed: boolean;
}
interface Report {
  id: string;
  label: string;
  ok: boolean;
  where?: string | null;
  error?: string;
}

const json = async (r: Response) => {
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `请求失败 ${r.status}`);
  return j;
};

/** install the MCP plugin into Antigravity / WorkBuddy / Codex / Claude / Cursor / Windsurf / Trae / Gemini CLI / Cline / Roo Code / Kimi CLI / OpenCode */
export const PluginPanel: React.FC<{ close: () => void; copy: (t: string) => Promise<boolean>; examples: string[] }> = ({ close, copy, examples }) => {
  const [targets, setTargets] = useState<Target[] | null>(null);
  const [manual, setManual] = useState<{ command: string; args: string[]; env?: Record<string, string> } | null>(null);
  const [report, setReport] = useState<Report[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    fetch('/api/plugin/status')
      .then(json)
      .then((j) => {
        setTargets(j.targets);
        setManual(j.manual);
      })
      .catch((e) => setErr(e.message));
  }, []);

  const act = async (ids: string[], remove = false) => {
    setBusy(true);
    setErr('');
    try {
      const j = await fetch('/api/plugin/install', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ids, remove }) }).then(json);
      setTargets(j.targets);
      setReport(j.report);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  const ordered = targets ? [...targets].sort((a, b) => Number(b.found) - Number(a.found)) : null;
  const found = targets?.filter((t) => t.found) ?? [];
  const manualJson = manual ? JSON.stringify({ mcpServers: { 'motion-workbench': manual } }, null, 2) : '';

  return (
    <>
      <p className="muted small" style={{ marginTop: 0 }}>
        装上 MCP 插件后，在 <strong>Antigravity（反重力）、WorkBuddy、Codex、Claude、Cursor、Windsurf、Trae</strong> 等任意支持 MCP 的 AI 对话框里直接说需求，它们就能识别口播、搜素材、修改这里的时间轴。界面会实时刷新，改错了按 Ctrl+Z 撤回，且用的是你在那些工具里的订阅额度，不消耗这里填的 API Key。
      </p>
      {err ? <p className="err-line small">{err}</p> : null}
      {!ordered ? (
        <p className="muted small">检测中…</p>
      ) : (
        <table className="agents">
          <tbody>
            {ordered.map((t) => (
              <tr key={t.id}>
                <td>
                  <strong>{t.label}</strong>
                </td>
                <td className="small">{!t.found ? <span className="muted">没检测到</span> : t.installed ? <span className="ok-line">已安装</span> : <span>未安装</span>}</td>
                <td style={{ textAlign: 'right' }}>
                  {t.found ? (
                    t.installed ? (
                      <button className="chip" disabled={busy} onClick={() => act([t.id], true)}>
                        卸载
                      </button>
                    ) : (
                      <button className="chip" disabled={busy} onClick={() => act([t.id])}>
                        安装
                      </button>
                    )
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {found.some((t) => !t.installed) ? (
        <button className="primary wide" disabled={busy} onClick={() => act(found.filter((t) => !t.installed).map((t) => t.id))}>
          {busy ? '安装中…' : `一键安装到 ${found.filter((t) => !t.installed).map((t) => t.label).join('、')}`}
        </button>
      ) : null}
      {report ? (
        <div className="check-result">
          {report.map((r) => (
            <div key={r.id} className={r.ok ? '' : 'err-line'}>
              <span className={r.ok ? 'ok-line' : 'err-line'}>{r.ok ? '成功' : '失败'}</span> {r.label}：{r.ok ? (r.where ? '完成' : '没有需要改的') : r.error}
            </div>
          ))}
          <div className="muted">安装 / 卸载后，<strong>重启</strong>对应的 AI 工具才会生效。改动前的配置文件都备份在原位置（.bak- 开头的文件）。</div>
        </div>
      ) : null}

      <div className="ex-sec">装好后可以这样说</div>
      <ul className="examples">
        {[
          '用动效工作台把「口播.wav」按黑白棋盘模板自动识别字幕并做成视频',
          '用动效工作台按橙色渐变模板剪辑当前口播，并跑剪辑师检查和抽帧自查',
          '在工作台里，第 12 秒那句话加一个柱状图，数据是 2020–2024 年美国通胀率',
          ...examples.slice(2, 3),
        ].map((x) => (
          <li key={x}>
            {x}{' '}
            <button className="chip" onClick={() => copy(x)}>
              复制
            </button>
          </li>
        ))}
      </ul>

      <details className="small">
        <summary className="muted">其他支持 MCP 的工具（Cherry Studio、自定义 Agent 等）手动配置</summary>
        <p className="muted">在它的 MCP 设置里添加下面这段（Stdio 方式，已自带 ffmpeg 与字幕 Python 环境）：</p>
        <pre className="err" style={{ color: 'var(--text)' }}>{manualJson}</pre>
        <button className="chip" onClick={() => copy(manualJson)}>
          复制配置
        </button>
        <p className="muted">
          不想用插件的话，也可以在工作台文件夹里直接启动 Antigravity / WorkBuddy / Codex / Claude Code / Cursor，它们会读项目里的 AGENTS.md，用 <code>node scripts/wb.mjs</code> 修改时间轴。
        </p>
      </details>

      <div className="row ex-actions">
        <div style={{ flex: 1 }} />
        <button onClick={close}>关闭</button>
      </div>
    </>
  );
};
