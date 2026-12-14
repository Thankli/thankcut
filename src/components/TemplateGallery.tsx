// Style template picker: a grid of cards with preview image, description and source credit.
import React, { useMemo, useState } from 'react';
import { Palette } from 'lucide-react';
import { Ic } from './icons';

export interface TemplateInfo {
  id: string;
  name: string;
  description: string;
  category?: string;
  preview?: string;
  source?: string;
  sourceUrl?: string;
  license?: string;
}

export const TemplateGallery: React.FC<{
  templates: TemplateInfo[];
  value: string;
  onPick: (id: string) => void;
  onClose: () => void;
}> = ({ templates, value, onPick, onClose }) => {
  const [q, setQ] = useState('');
  const groups = useMemo(() => {
    const k = q.trim().toLowerCase();
    const list = templates.filter((t) => !k || [t.name, t.description, t.category, t.id].some((x) => String(x ?? '').toLowerCase().includes(k)));
    const map = new Map<string, TemplateInfo[]>();
    for (const t of list) {
      const c = t.category || '其他';
      map.set(c, [...(map.get(c) ?? []), t]);
    }
    return [...map.entries()];
  }, [templates, q]);
  const pick = (id: string) => {
    onPick(id);
    onClose();
  };

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal tpl-gallery" onClick={(e) => e.stopPropagation()}>
        <div className="tpl-top">
          <h3><Ic i={Palette} />选择风格模板</h3>
          <input className="search" placeholder="搜索：水墨、新闻、像素、3D…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
          <button onClick={() => pick('')} className={!value ? 'on' : ''}>不使用模板</button>
          <button onClick={onClose}>关闭</button>
        </div>
        <div className="tpl-scroll">
          {groups.map(([cat, list]) => (
            <section key={cat}>
              <h4>{cat}</h4>
              <div className="tpl-grid">
                {list.map((t) => (
                  <div key={t.id} className={`tpl-card ${value === t.id ? 'on' : ''}`} onClick={() => pick(t.id)} title={t.description}>
                    <div className="tpl-img">{t.preview ? <img src={t.preview} loading="lazy" alt={t.name} /> : <Ic i={Palette} s={24} />}</div>
                    <div className="tpl-name">{t.name}</div>
                    <div className="tpl-desc">{t.description}</div>
                    {t.source ? (
                      <div className="tpl-src" title={t.license}>
                        来源：
                        <a href={t.sourceUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                          {t.source}
                        </a>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ))}
          {!groups.length ? <p className="muted">没有找到匹配的模板</p> : null}
          {templates.some((t) => t.source) ? (
            <p className="muted small tpl-credit">
              带「来源」的模板来自 Lemo-Opuscar（LemoLab · Lemomo，
              <a href="https://github.com/lemomo-ai/lemo-opuscar" target="_blank" rel="noreferrer">
                github.com/lemomo-ai/lemo-opuscar
              </a>
              ）：风格说明 MIT 许可，预览图 CC BY 4.0（© LemoLab，已缩小）。用这些风格做的视频建议在简介里注明风格来源。
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
};
