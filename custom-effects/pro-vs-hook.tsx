import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// Pro 级 · 对比开头钩子（左：平庸熟悉的 AI 模板味，到否定词时色差抖动变灰打红 ✕；右：真实成片/图发光打绿 ✓）
export const meta = {
  name: 'Pro 对比开头钩子(VS)',
  icon: '⚡',
  seconds: 4.5,
  fields: [
    {
      key: 'leftStyle',
      label: '左侧平庸 AI 风格',
      type: 'select',
      default: 'tech',
      options: [
        { value: 'tech', label: '科技蓝模板味（粒子+网格+黄字）' },
        { value: 'ppt', label: 'PPT 图文幻灯片味' },
      ],
    },
    { key: 'leftLabel', label: '左侧标题', type: 'text', default: '普通模型 · 一键成片' },
    { key: 'rightLabel', label: '右侧标题', type: 'text', default: '我 + AI 一起剪' },
    { key: 'rightImage', label: '右侧真实成片截图（可选）', type: 'image', default: '' },
    { key: 'winText', label: '右侧胜出标签', type: 'text', default: '有你的风格' },
    { key: 'failSec', label: '左侧翻车打✕秒数', type: 'number', min: 0.4, max: 10, step: 0.1, default: 2.0 },
    { key: 'note', label: '底部标注', type: 'text', default: '* 左：示意　右：真实成片' },
  ],
};

const EO = Easing.bezier(0.16, 1, 0.3, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const popScale = (t: number, at: number, dur = 0.42) => {
  if (t < at) return 0;
  const p = Math.min(1, (t - at) / dur);
  return p < 0.65 ? 0.55 + (p / 0.65) * 0.52 : 1.07 - ((p - 0.65) / 0.35) * 0.07;
};

export default function ProVsHook({
  durationInFrames = 135,
  leftStyle = 'tech',
  leftLabel = '普通模型 · 一键成片',
  rightLabel = '我 + AI 一起剪',
  rightImage = '',
  winText = '有你的风格',
  failSec = 2.0,
  note = '* 左：示意　右：真实成片',
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  const k = width / 1920;
  const zh = '"Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif';
  const yahei = '"Microsoft YaHei","SimHei",sans-serif';

  const fail = Math.max(0.3, Number(failSec) || 2.0);
  const inL = interpolate(t, [0, 0.48], [0, 1], { ...C, easing: EO });
  const inR = interpolate(t, [0.18, 0.66], [0, 1], { ...C, easing: EO });
  const g = interpolate(t, [fail, fail + 0.4], [0, 1], C);
  const fadeOut = interpolate(frame, [Math.max(0, durationInFrames - 8), durationInFrames], [1, 0], C);
  const shakeX = t >= fail && t < fail + 0.45 ? Math.sin((t - fail) * 58) * 14 * (1 - (t - fail) / 0.45) * k : 0;
  const split = t >= fail && t < fail + 0.6 ? 14 * (1 - (t - fail) / 0.6) * k : 0;

  const boxW = 800 * k;
  const innerW = 780 * k;
  const innerH = innerW * 0.5625;
  const words = ['人工智能', '正在', '深刻', '改变', '我们的', '生活'];
  const wi = Math.max(0, Math.min(words.length - 1, Math.floor((t + 0.3) / 0.36)));
  const sweep = ((t * 0.8) % 1.4) - 0.2;

  return (
    <AbsoluteFill style={{ opacity: fadeOut, pointerEvents: 'none' }}>
      {/* 左侧：平庸而熟悉的 AI 模板味 */}
      <div
        style={{
          position: 'absolute',
          left: 88 * k,
          top: 225 * k,
          opacity: inL,
          transform: `translateX(${(1 - inL) * -280 * k + shakeX}px) perspective(${1700 * k}px) rotateY(5deg)`,
          filter: g > 0 ? `grayscale(${g * 0.78}) brightness(${1 - g * 0.32})` : undefined,
        }}
      >
        <div
          style={{
            width: boxW,
            padding: 10 * k,
            borderRadius: 20 * k,
            background: '#0d0f14',
            boxShadow: split > 0.5
              ? `${-split}px 0 0 rgba(255,58,74,0.55), ${split}px 0 0 rgba(64,212,255,0.55), 0 ${30 * k}px ${80 * k}px rgba(4,12,30,0.6)`
              : `0 ${30 * k}px ${80 * k}px rgba(4,12,30,0.6)`,
            border: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div style={{ width: innerW, height: innerH, position: 'relative', overflow: 'hidden', borderRadius: 12 * k }}>
            {leftStyle === 'ppt' ? (
              <div style={{ position: 'absolute', inset: 0, background: '#f4f6fa', fontFamily: yahei }}>
                <div style={{ height: 76 * k, background: 'linear-gradient(90deg,#1e63d6,#3a8bff)', color: '#fff', fontSize: 34 * k, fontWeight: 700, lineHeight: `${76 * k}px`, paddingLeft: 28 * k }}>
                  AI 剪辑的三大优势
                </div>
                <div style={{ position: 'absolute', left: 48 * k, top: 120 * k, width: 170 * k, height: 170 * k, borderRadius: 24 * k, background: 'linear-gradient(135deg,#6fb1ff,#2a6be0)', display: 'grid', placeItems: 'center', fontSize: 88 * k }}>
                  💡
                </div>
                {['① 高效便捷', '② 智能识别', '③ 一键生成'].map((item, i) => {
                  const ip = interpolate(t, [i * 0.35, i * 0.35 + 0.35], [0, 1], { ...C, easing: EO });
                  return (
                    <div key={item} style={{ position: 'absolute', left: 270 * k + (1 - ip) * -180 * k, top: (130 + i * 62) * k, opacity: ip, fontSize: 34 * k, color: '#222', fontWeight: 700 }}>
                      {item}
                    </div>
                  );
                })}
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 20 * k, textAlign: 'center' }}>
                  <span style={{ padding: `${4 * k}px ${14 * k}px`, background: 'rgba(0,0,0,0.75)', color: '#fff', fontSize: 22 * k }}>AI 剪辑具有高效便捷等优势</span>
                </div>
              </div>
            ) : (
              <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, #1d5fd6 0%, #0a2a78 45%, #04113a 100%)' }}>
                <div
                  style={{
                    position: 'absolute',
                    left: -160 * k,
                    right: -160 * k,
                    bottom: -30 * k,
                    height: innerH * 0.55,
                    transform: `perspective(${360 * k}px) rotateX(62deg)`,
                    backgroundImage: 'linear-gradient(rgba(90,180,255,0.45) 1px, transparent 1px), linear-gradient(90deg, rgba(90,180,255,0.45) 1px, transparent 1px)',
                    backgroundSize: `${44 * k}px ${44 * k}px`,
                    backgroundPosition: `0 ${(t * 36 * k) % (44 * k)}px`,
                  }}
                />
                <div style={{ position: 'absolute', left: 0, right: 0, top: innerH * 0.22, textAlign: 'center', fontFamily: yahei, fontWeight: 700, fontSize: innerW * 0.08, color: '#fff', letterSpacing: 3 * k, textShadow: '0 0 18px rgba(80,170,255,0.95)' }}>
                  AI 剪辑 · 改变未来
                  <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(100deg, transparent ${sweep * 100 - 8}%, rgba(255,255,255,0.55) ${sweep * 100}%, transparent ${sweep * 100 + 8}%)`, mixBlendMode: 'overlay' }} />
                </div>
                <div style={{ position: 'absolute', left: 16 * k, top: 12 * k, fontFamily: yahei, fontSize: 16 * k, color: 'rgba(255,255,255,0.55)' }}>AI科技说</div>
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 32 * k, textAlign: 'center', fontFamily: yahei, fontWeight: 900, fontSize: innerW * 0.05 }}>
                  {words.map((w, i) => (
                    <span key={w} style={{ display: 'inline-block', margin: `0 ${4 * k}px`, color: i === wi ? '#ffe600' : '#fff', WebkitTextStroke: `${1.2 * k}px #000`, opacity: i <= wi ? 1 : 0 }}>
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 * k, padding: `${10 * k}px ${8 * k}px ${4 * k}px` }}>
            <div style={{ width: 0, height: 0, borderTop: `${7 * k}px solid transparent`, borderBottom: `${7 * k}px solid transparent`, borderLeft: `${12 * k}px solid #aaa` }} />
            <div style={{ fontFamily: '"Segoe UI",sans-serif', fontSize: 17 * k, color: '#bbb' }}>
              {leftStyle === 'ppt' ? 'AI图文成片_第3页.mp4' : 'AI一键成片_科技风模板.mp4'}
            </div>
            <div style={{ flex: 1, height: 5 * k, borderRadius: 3 * k, background: '#333', overflow: 'hidden' }}>
              <div style={{ width: `${Math.min(100, 12 + t * 14)}%`, height: '100%', background: '#888' }} />
            </div>
          </div>
        </div>
      </div>

      {/* 右侧：你的真实成片 */}
      <div
        style={{
          position: 'absolute',
          left: 1024 * k,
          top: 225 * k,
          opacity: inR,
          transform: `translateX(${(1 - inR) * 280 * k}px) perspective(${1700 * k}px) rotateY(-5deg)`,
        }}
      >
        <div
          style={{
            width: boxW,
            padding: 10 * k,
            borderRadius: 20 * k,
            background: 'rgba(255,255,255,0.94)',
            boxShadow: `0 ${36 * k}px ${84 * k}px rgba(4,14,36,0.55), 0 0 ${58 * g * k}px rgba(255,140,70,${0.82 * g})`,
          }}
        >
          <div style={{ width: innerW, height: innerH, borderRadius: 12 * k, overflow: 'hidden', position: 'relative', background: 'linear-gradient(155deg,#122952,#0b1c3c 55%,#f2703f)' }}>
            {rightImage ? (
              <Img src={rightImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 * k, color: '#fff', fontFamily: zh }}>
                <div style={{ padding: `${8 * k}px ${20 * k}px`, borderRadius: 999, background: 'linear-gradient(135deg,#FF9A62,#FF7A3D)', fontWeight: 900, fontSize: 28 * k }}>
                  {rightLabel}
                </div>
                <div style={{ fontSize: 20 * k, opacity: 0.85 }}>可在右侧面板选择你的成片封面/截图</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 顶部标签 */}
      <div style={{ position: 'absolute', left: 96 * k, top: 138 * k, transform: `scale(${popScale(t, 0.35)})`, transformOrigin: 'left center', padding: `${10 * k}px ${24 * k}px`, borderRadius: 999, background: 'rgba(14,32,68,0.84)', border: '1px solid rgba(190,225,255,0.28)', color: '#fff', fontFamily: zh, fontWeight: 800, fontSize: 30 * k }}>
        {leftLabel}
      </div>
      <div style={{ position: 'absolute', left: 1034 * k, top: 138 * k, transform: `scale(${popScale(t, 0.65)})`, transformOrigin: 'left center', padding: `${10 * k}px ${24 * k}px`, borderRadius: 999, background: 'linear-gradient(135deg,#FF9A62,#FF7A3D)', color: '#fff', fontFamily: zh, fontWeight: 800, fontSize: 30 * k, boxShadow: `0 ${10 * k}px ${28 * k}px rgba(255,122,61,0.45)` }}>
        ★ {rightLabel}
      </div>

      {/* 中间 VS 徽章 */}
      <div style={{ position: 'absolute', left: 905 * k, top: 396 * k, width: 110 * k, height: 110 * k, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'rgba(10,28,60,0.9)', border: `${2 * k}px solid rgba(255,255,255,0.45)`, fontFamily: zh, fontWeight: 900, fontSize: 40 * k, color: '#fff', transform: `scale(${popScale(t, 0.28)})` }}>
        VS
      </div>

      {/* 翻车红 ✕ */}
      {t >= fail ? (
        <div style={{ position: 'absolute', left: 392 * k, top: 332 * k, width: 184 * k, height: 184 * k, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#ff6a4d,#e8401f)', boxShadow: `0 ${18 * k}px ${48 * k}px rgba(232,64,31,0.55)`, color: '#fff', fontSize: 120 * k, fontWeight: 900, fontFamily: zh, lineHeight: 1, transform: `scale(${popScale(t, fail)}) rotate(-8deg)` }}>
          ✕
        </div>
      ) : null}

      {/* 胜出标签 */}
      {t >= fail + 0.22 ? (
        <div style={{ position: 'absolute', left: 1520 * k, top: 600 * k, transform: `scale(${popScale(t, fail + 0.24)}) rotate(-5deg)`, padding: `${10 * k}px ${24 * k}px`, borderRadius: 999, background: 'linear-gradient(135deg,#3ddc84,#1fb866)', color: '#072213', fontFamily: zh, fontWeight: 900, fontSize: 32 * k, boxShadow: `0 ${12 * k}px ${30 * k}px rgba(61,220,132,0.45)` }}>
          ✓ {winText}
        </div>
      ) : null}

      {note ? (
        <div style={{ position: 'absolute', left: 92 * k, top: 778 * k, fontFamily: zh, fontSize: 18 * k, color: '#FFE9D8', opacity: 0.85 }}>
          {note}
        </div>
      ) : null}
    </AbsoluteFill>
  );
}
