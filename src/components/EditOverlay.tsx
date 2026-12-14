// Direct manipulation on the preview: click an element to select it, drag to move,
// drag the corner handle to resize. Works for every effect by measuring its real
// on-screen bounds (each effect is wrapped in [data-fx-id] by Main.tsx).
import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { DEFS, type Field } from '../effects/registry';
import type { TimelineItem } from '../types';

type Box = { l: number; t: number; w: number; h: number };

const numField = (type: string, key: string) => DEFS[type]?.fields.find((f) => f.key === key && f.kind === 'number') as Extract<Field, { kind: 'number' }> | undefined;
const has = (type: string, key: string) => !!numField(type, key);
const clampField = (type: string, key: string, v: number) => {
  const f = numField(type, key);
  const c = f ? Math.min(f.max, Math.max(f.min, v)) : v;
  return Math.round(c * 10) / 10;
};

/** which prop grows when the corner handle is dragged */
const sizeKey = (it: TimelineItem): string | null => {
  if (it.type === 'annotate' || it.type === 'reticle' || it.type === 'sheen') return 'wh';
  for (const k of ['w', 'size', 'scale', 'radius']) if (has(it.type, k)) return k;
  return null;
};

/** union of the visible descendants' rects, relative to the preview (full-frame layers ignored) */
const measure = (wrap: HTMLElement, id: string): Box | null => {
  const host = wrap.querySelector(`[data-fx-id="${id}"]`);
  if (!host) return null;
  const W = wrap.getBoundingClientRect();
  let l = Infinity;
  let t = Infinity;
  let r = -Infinity;
  let b = -Infinity;
  host.querySelectorAll('*').forEach((el) => {
    const rc = el.getBoundingClientRect();
    if (rc.width < 2 || rc.height < 2) return;
    if (rc.width >= W.width * 0.97 && rc.height >= W.height * 0.97) return; // full-frame containers
    l = Math.min(l, rc.left);
    t = Math.min(t, rc.top);
    r = Math.max(r, rc.right);
    b = Math.max(b, rc.bottom);
  });
  if (!Number.isFinite(l)) return null;
  // clip to the frame
  l = Math.max(l, W.left);
  t = Math.max(t, W.top);
  r = Math.min(r, W.right);
  b = Math.min(b, W.bottom);
  if (r - l < 2 || b - t < 2) return null;
  return { l: l - W.left, t: t - W.top, w: r - l, h: b - t };
};

export const EditOverlay: React.FC<{ wrapRef: React.RefObject<HTMLDivElement | null> }> = ({ wrapRef }) => {
  const selectedId = useStore((s) => s.selectedId);
  const item = useStore((s) => s.project.items.find((i) => i.id === s.selectedId));
  const playing = useStore((s) => s.playing);
  const frame = useStore((s) => s.frame);
  const [box, setBox] = useState<Box | null>(null);
  const dragging = useRef(false);

  // follow the selected element (it animates), but not while a drag is in progress
  useEffect(() => {
    if (!selectedId) return setBox(null);
    let raf = 0;
    const tick = () => {
      const w = wrapRef.current;
      if (w && !dragging.current) {
        const m = measure(w, selectedId);
        setBox((old) => (!m && !old ? old : m && old && Math.abs(m.l - old.l) + Math.abs(m.t - old.t) + Math.abs(m.w - old.w) + Math.abs(m.h - old.h) < 0.5 ? old : m));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [selectedId, wrapRef]);

  const wrapRect = () => wrapRef.current!.getBoundingClientRect();

  /** drag helper: checkpoint once for undo, then live-update props */
  const drag = (e: React.PointerEvent, onMove: (dxPx: number, dyPx: number, ev: PointerEvent) => Record<string, number> | null, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    const sx = e.clientX;
    const sy = e.clientY;
    let started = false;
    dragging.current = true;
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      if (!started) {
        if (Math.abs(dx) + Math.abs(dy) < 3) return;
        started = true;
        useStore.getState().checkpoint();
      }
      const patch = onMove(dx, dy, ev);
      if (patch) useStore.getState().changeQuiet((p) => ({ ...p, items: p.items.map((i) => (i.id === id ? { ...i, props: { ...i.props, ...patch } } : i)) }));
    };
    const up = () => {
      dragging.current = false;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const startMove = (e: React.PointerEvent, it: TimelineItem) => {
    const hx = has(it.type, 'x');
    const hy = has(it.type, 'y');
    if (!hx && !hy) return;
    const x0 = Number(it.props.x ?? 50);
    const y0 = Number(it.props.y ?? 50);
    const box0 = box;
    drag(
      e,
      (dx, dy) => {
        const W = wrapRect();
        const out: Record<string, number> = {};
        if (hx) out.x = clampField(it.type, 'x', x0 + (dx / W.width) * 100);
        if (hy) out.y = clampField(it.type, 'y', y0 + (dy / W.height) * 100);
        if (box0) setBox({ ...box0, l: box0.l + (hx ? dx : 0), t: box0.t + (hy ? dy : 0) });
        return out;
      },
      it.id,
    );
  };

  const startResize = (e: React.PointerEvent, it: TimelineItem) => {
    const key = sizeKey(it);
    if (!key || !box) return;
    const box0 = box;
    const p0 = { ...it.props };
    const fromLeft = it.type === 'text' && it.props.align === 'left';
    drag(
      e,
      (dx, dy) => {
        const W = wrapRect();
        if (key === 'wh') {
          const w = clampField(it.type, 'w', Number(p0.w ?? 20) + ((dx * 2) / W.width) * 100);
          const h = clampField(it.type, 'h', Number(p0.h ?? 15) + ((dy * 2) / W.height) * 100);
          setBox({ l: box0.l - dx, t: box0.t - dy, w: box0.w + dx * 2, h: box0.h + dy * 2 });
          return { w, h };
        }
        const grow = fromLeft ? dx : dx * 2;
        const ratio = Math.max(0.1, (box0.w + grow) / box0.w);
        const nw = box0.w * ratio;
        const nh = box0.h * ratio;
        setBox(fromLeft ? { ...box0, w: nw, h: nh } : { l: box0.l + (box0.w - nw) / 2, t: box0.t + (box0.h - nh) / 2, w: nw, h: nh });
        const v = clampField(it.type, key, Number(p0[key] ?? (key === 'scale' ? 1 : 40)) * ratio);
        return { [key]: key === 'size' ? Math.round(v) : key === 'scale' ? Math.round(v * 100) / 100 : v };
      },
      it.id,
    );
  };

  /** camera effects: drag the focus point */
  const startFocus = (e: React.PointerEvent, it: TimelineItem) => {
    drag(
      e,
      (_dx, _dy, ev) => {
        const W = wrapRect();
        return { focusX: clampField(it.type, 'focusX', ((ev.clientX - W.left) / W.width) * 100), focusY: clampField(it.type, 'focusY', ((ev.clientY - W.top) / W.height) * 100) };
      },
      it.id,
    );
  };

  /** click anywhere on the preview: select the topmost element under the pointer */
  const onBackgroundDown = (e: React.PointerEvent) => {
    const w = wrapRef.current;
    if (!w || e.button !== 0) return;
    const W = w.getBoundingClientRect();
    const x = e.clientX - W.left;
    const y = e.clientY - W.top;
    const st = useStore.getState();
    const hosts = Array.from(w.querySelectorAll<HTMLElement>('[data-fx-id]'));
    for (let i = hosts.length - 1; i >= 0; i--) {
      const id = hosts[i].dataset.fxId!;
      const it = st.project.items.find((t) => t.id === id);
      // skip items that are only pre-mounted (not on screen at this frame)
      if (!it || st.frame < it.start || st.frame >= it.start + it.duration) continue;
      const b = measure(w, id);
      if (b && x >= b.l && x <= b.l + b.w && y >= b.t && y <= b.t + b.h) {
        useStore.getState().select(id);
        setBox(b);
        startMove(e, it);
        return;
      }
    }
    useStore.getState().select(null);
  };

  const inTime = item ? frame >= item.start && frame < item.start + item.duration : false;
  const label = item ? DEFS[item.type]?.label ?? item.type : '';
  const canMove = item ? has(item.type, 'x') || has(item.type, 'y') : false;
  const canResize = item ? !!sizeKey(item) : false;
  const isCamera = item ? has(item.type, 'focusX') && has(item.type, 'focusY') : false;

  return (
    <div className="edit-overlay" onPointerDown={playing ? undefined : onBackgroundDown} style={{ pointerEvents: playing ? 'none' : 'auto' }}>
      {item && inTime && !playing && isCamera ? (
        <div
          className="focus-cross"
          style={{ left: `${item.props.focusX ?? 50}%`, top: `${item.props.focusY ?? 50}%` }}
          onPointerDown={(e) => startFocus(e, item)}
          title="拖动改变镜头推近的焦点"
        >
          <span>{label} · 焦点</span>
        </div>
      ) : null}
      {item && inTime && box && !isCamera ? (
        <div
          className={`edit-box ${canMove ? 'movable' : ''}`}
          style={{ left: box.l, top: box.t, width: box.w, height: box.h }}
          onPointerDown={playing ? undefined : (e) => (canMove ? startMove(e, item) : e.stopPropagation())}
        >
          <span className="edit-tag">
            {label}
            {canMove || canResize ? <em>{canMove ? ' · 拖动移动' : ''}{canResize ? ' · 角上缩放' : ''}</em> : <em> · 位置在右侧调整</em>}
          </span>
          {canResize && !playing ? <span className="edit-handle" onPointerDown={(e) => startResize(e, item)} title="拖动缩放" /> : null}
        </div>
      ) : null}
    </div>
  );
};
