import React from 'react';
import { Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlurReveal, ClipEnvelope, CREAM, CrossScene, EIO, fx, Glass, GlossyFrame, GREEN, Hi, Icon, LogoTile, OR2, Pill, SKY } from './_v7kit';

export const meta = {
  name: 'v7第1幕尾·双实证浮框与零门槛模板',
  icon: '🖼️',
  seconds: 8.65,
  fields: [
    { key: 'img1', label: '实证图1', type: 'image' },
    { key: 'img2', label: '实证图2', type: 'image' },
    { key: 'switchAt', label: '切没Claude提问秒数', type: 'number', min: 1, max: 7, step: 0.1, default: 2.38 },
  ],
};

export default function V7ProofShowcase({
  img1 = null,
  img2 = null,
  switchAt = 2.38,
  durationInFrames = 519,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  // Exact 3-sentence 1-to-1 CrossScenes inside 42.05 -> 50.70s:
  //   0.00 - 2.38s (42.05-44.43s): "我上条视频全篇都是这么跑的" -> Dual glossy proof frames
  //   2.38 - 6.03s (44.43-48.08s): "当然你说我没有 Claude 定初始模板怎么办？" -> Dedicated Question Scene!
  //   6.03 - 8.65s (48.08-50.70s): "没关系，我直接给你通用的照着填就行" -> Dedicated Universal Template Slot-Fill Scene!
  const sw = Number(switchAt) || 2.38;
  const s3 = 6.03;
  const floatY = 0;
  const focusR = fx(t, 1.15, 0.45, EIO);

  return (
    <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k}>
      {/* SCENE 1 (0.00 - 2.38s): "我上条视频全篇都是这么跑的" */}
      <CrossScene t={t} start={0} end={sw} k={k} noEnter>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 * k }}>
          <div style={{ display: 'flex', gap: 36 * k, alignItems: 'center' }}>
            <div style={{ transform: `translate3d(0, ${floatY.toFixed(2)}px, 0) scale(${(1.03 - 0.04 * focusR).toFixed(4)})`, opacity: 1 - 0.14 * focusR }}>
              <GlossyFrame w={770 * k} h={434 * k} k={k} tag="上条视频实证 · 120% 动效直出">
                {img1 ? <Img src={img1} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
              </GlossyFrame>
            </div>
            <div style={{ transform: `translate3d(0, ${(-floatY).toFixed(2)}px, 0) scale(${(0.99 + 0.04 * focusR).toFixed(4)})`, opacity: 0.86 + 0.14 * focusR }}>
              <GlossyFrame w={770 * k} h={434 * k} k={k} tag="上条视频实证 · 全篇按模板跑完">
                {img2 ? <Img src={img2} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
              </GlossyFrame>
            </div>
          </div>
          <Pill icon="check" size={22 * k}>
            我上条视频全篇都是这么跑出来的
          </Pill>
        </div>
      </CrossScene>

      {/* SCENE 2 (2.38 - 6.03s): "当然你说我没有 Claude 定初始模板怎么办？" (Zero early reveal!) */}
      <CrossScene t={t} start={sw} end={s3} k={k}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 * k }}>
          <div style={{ position: 'relative', transform: `translate3d(0, ${floatY.toFixed(2)}px, 0)` }}>
            <LogoTile b="claude" size={146 * k} glow={0.35} uid="zero_q" />
            <div style={{ position: 'absolute', right: -12 * k, top: -12 * k, width: 52 * k, height: 52 * k, borderRadius: 99, background: 'linear-gradient(135deg, #FF9A62, #DF5117)', border: '3px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 28 * k, fontWeight: 800, boxShadow: `0 ${10 * k}px ${24 * k}px rgba(223,81,23,0.5)` }}>
              ?
            </div>
          </div>

          <Glass r={24 * k} border="rgba(255,154,98,0.52)" style={{ padding: `${28 * k}px ${48 * k}px`, textAlign: 'center' }}>
            <div style={{ color: OR2, fontSize: 20 * k, fontWeight: 700 }}>常见问题 · 零门槛顾虑</div>
            <div style={{ color: '#FFFFFF', fontSize: 44 * k, fontWeight: 700, marginTop: 8 * k }}>
              <Hi s="我没有【Claude】定初始模板怎么办？" />
            </div>
          </Glass>
        </div>
      </CrossScene>

      {/* SCENE 3 (6.03 - 8.65s): "没关系，我直接给你通用的照着填就行" */}
      <CrossScene t={t} start={s3} end={14} k={k} noExit>
        <Glass
          r={28 * k}
          hi
          border={GREEN}
          style={{
            width: 960 * k,
            padding: `${38 * k}px ${48 * k}px`,
            display: 'flex',
            flexDirection: 'column',
            gap: 22 * k,
            transform: `translate3d(0, ${(floatY * 0.6).toFixed(2)}px, 0)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Pill green icon="file" size={19 * k}>
              现成通用模板 · 开箱即用
            </Pill>
            <span style={{ color: GREEN, fontSize: 20 * k, fontWeight: 700 }}>没关系 · 直接照着填 ✓</span>
          </div>
          <div style={{ color: '#FFFFFF', fontSize: 48 * k, fontWeight: 700, lineHeight: 1.25 }}>
            <Hi s="直接给你【通用模板】，照着填就行" />
          </div>
          <div style={{ display: 'flex', gap: 16 * k }}>
            {[
              { txt: '01 填主题文案', at: s3 + 0.15 },
              { txt: '02 填配音字幕', at: s3 + 0.55 },
              { txt: '03 填实拍素材', at: s3 + 0.95 },
            ].map((sl, i) => (
              <BlurReveal key={i} t={t} at={sl.at} dur={0.35} k={k} y={14} style={{ flex: 1 }}>
                <div
                  style={{
                    padding: `${13 * k}px ${16 * k}px`,
                    borderRadius: 13 * k,
                    background: 'rgba(61,220,132,0.18)',
                    border: `1.5px solid ${GREEN}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#FFFFFF',
                    fontSize: 19 * k,
                    fontWeight: 700,
                  }}
                >
                  <span>{sl.txt}</span>
                  <Icon n="check" size={18 * k} color={GREEN} />
                </div>
              </BlurReveal>
            ))}
          </div>
          <div style={{ color: CREAM, fontSize: 21 * k, fontWeight: 700 }}>
            不需要自己从零写视觉规范，Neon 拿到直接稳定复刻同款质感
          </div>
        </Glass>
      </CrossScene>
    </ClipEnvelope>
  );
}
