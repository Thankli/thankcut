import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { ClipEnvelope, CrossScene, Glass, HYBRID, MacWindow, SpringPop, ZH } from './_rankkit';

export const meta = {
  name: '横评第6幕·客观总结与主页指路',
  icon: '🎯',
  seconds: 27.72,
  fields: [
    { key: 'splitImg', label: '本地工作台+反重力真实图', type: 'image', default: '' },
    { key: 'jyRoughVid', label: '剪映Vlog粗剪预览视频', type: 'image', default: '' },
    { key: 'opusVid', label: 'Remotion动画实拍预览视频', type: 'image', default: '' },
    { key: 'starBg', label: '备用底图', type: 'image', default: '' },
  ],
};

// Timeline: 207.24s -> 234.96s (local t = globalT - 207.24)
export default function RankAct6Finale({
  splitImg = '',
  jyRoughVid = '',
  opusVid = '',
  durationInFrames = 1664,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const t = frame / fps;

  const finalBoard = [
    { rank: '夯爆了', name: '谷歌反重力 + MCP 本地多轨工作台', tag: '高质感 · 可微调 · 常规额度', role: 'orange' as const },
    { rank: '排第二', name: 'Remotion 纯代码 + 现成模板', tag: '质感顶级 · 但盲剪难改又贵', role: 'ink' as const },
    { rank: '中间档', name: '豆包连剪映 / 开源免费平替', tag: '粗剪顺手 · 缺自动高级动效', role: 'slate' as const },
    { rank: '拉完了', name: '一键成片网页黑盒工具', tag: '瞎配网图 · 死视频改不动', role: 'muted' as const },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: ZH }}>
      <ClipEnvelope frame={frame} durationInFrames={durationInFrames} fps={fps} k={k} fadeSec={0.44} noExit>
        {/* SCENE 1A (0.00 - 4.85s): 场景 01 日常实拍 Vlog -> 选剪映 */}
        <CrossScene t={t} start={0} end={4.85} fade={0.42} k={k} noEnter>
          <div style={{ marginBottom: Math.round(36 * k) }}>
            <MacWindow k={k} title="场景 01 · 纯拍生活 Vlog 日常" tag="选剪映 · 最省事" tagColor={HYBRID.slate}>
              {jyRoughVid ? (
                <Sequence from={0} durationInFrames={Math.round(5.6 * fps)} layout="none">
                  <OffthreadVideo src={jyRoughVid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </Sequence>
              ) : null}
            </MacWindow>
          </div>
        </CrossScene>

        {/* SCENE 1B (4.85 - 6.95s): 场景 02 纯写创意代码动画 -> 选 Remotion */}
        <CrossScene t={t} start={4.85} end={6.95} fade={0.40} k={k}>
          <div style={{ marginBottom: Math.round(36 * k) }}>
            <MacWindow k={k} title="场景 02 · 纯写创意代码动画" tag="选 Remotion · 很爽" tagColor={HYBRID.orange}>
              {opusVid ? (
                <Sequence from={Math.round(4.4 * fps)} durationInFrames={Math.round(3.2 * fps)} layout="none">
                  <OffthreadVideo src={opusVid} muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </Sequence>
              ) : null}
            </MacWindow>
          </div>
        </CrossScene>

        {/* SCENE 1C (6.95 - 15.10s): 场景 03 低成本日更高质感 -> 反重力 + MCP */}
        <CrossScene t={t} start={6.95} end={15.10} fade={0.44} k={k}>
          <div style={{ marginBottom: Math.round(36 * k) }}>
            <MacWindow k={k} title="场景 03 · 博主低成本日更高质感" tag="★ 最平衡解法：反重力 + MCP" tagColor={HYBRID.orange}>
              {splitImg ? <Img src={splitImg} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : null}
            </MacWindow>
          </div>
        </CrossScene>

        {/* SCENE 2 (15.10 - 21.10s): 主页持续更新 */}
        <CrossScene t={t} start={15.10} end={21.10} fade={0.44} k={k}>
          <div style={{ marginBottom: Math.round(36 * k) }}>
            <MacWindow k={k} title="本地多轨工作台 + 配套动效模板规范" tag="主页持续更新 · 去翻一下就行" tagColor={HYBRID.orange}>
              {splitImg ? <Img src={splitImg} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : null}
            </MacWindow>
          </div>
        </CrossScene>

        {/* SCENE 3 (21.10 - 27.72s): 无边悬浮物理弹簧最终总榜 + 呼吸微动 CTA */}
        <CrossScene t={t} start={21.10} end={27.72} fade={0.44} k={k} noExit>
          <div style={{ width: Math.round(1420 * k), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: Math.round(20 * k), paddingBottom: Math.round(38 * k) }}>
            <SpringPop t={t} at={21.10} k={k} y={14}>
              <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(14 * k), marginBottom: Math.round(6 * k) }}>
                <div style={{ width: Math.round(6 * k), height: Math.round(42 * k), borderRadius: 3, background: HYBRID.orange }} />
                <div style={{ fontSize: Math.round(42 * k), fontWeight: 700, color: HYBRID.ink }}>四套 AI 剪辑方案 · 最终榜单</div>
              </div>
            </SpringPop>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: Math.round(14 * k) }}>
              {finalBoard.map((row, idx) => {
                const isOrg = row.role === 'orange';
                const isInk = row.role === 'ink';
                const isMuted = row.role === 'muted';
                return (
                  <SpringPop key={row.rank} t={t} at={21.15 + idx * 0.16} k={k} x={-24} y={8} floatAmp={isOrg ? 2.5 : 0}>
                    <Glass
                      k={k}
                      pad={18}
                      radius={18}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '146px 1.15fr 0.85fr',
                        alignItems: 'center',
                        gap: Math.round(20 * k),
                        paddingLeft: Math.round(26 * k),
                        paddingRight: Math.round(26 * k),
                        boxShadow: isOrg
                          ? `0 ${Math.round(22 * k)}px ${Math.round(52 * k)}px rgba(217,83,34,0.18), 0 ${Math.round(4 * k)}px ${Math.round(14 * k)}px rgba(26,22,18,0.05)`
                          : undefined,
                      }}
                    >
                      <div
                        style={{
                          height: Math.round(40 * k), borderRadius: Math.round(10 * k),
                          background: isOrg ? HYBRID.orange : isInk ? HYBRID.ink : isMuted ? HYBRID.mutedBg : 'rgba(88,108,130,0.12)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: isOrg || isInk ? '#FFFFFF' : isMuted ? HYBRID.muted : HYBRID.slate,
                          fontSize: Math.round(19 * k), fontWeight: 700,
                        }}
                      >
                        {row.rank}
                      </div>
                      <div style={{ fontSize: Math.round(26 * k), fontWeight: 700, color: isMuted ? HYBRID.muted : HYBRID.ink, textDecoration: isMuted ? 'line-through' : 'none' }}>
                        {row.name}
                      </div>
                      <div style={{ fontSize: Math.round(19 * k), fontWeight: 600, color: isOrg ? HYBRID.orange : HYBRID.slate, textAlign: 'right' }}>
                        {row.tag}
                      </div>
                    </Glass>
                  </SpringPop>
                );
              })}
            </div>

            <SpringPop t={t} at={23.45} k={k} y={18} speed={8.5} floatAmp={2.2}>
              <div
                style={{
                  marginTop: Math.round(8 * k),
                  padding: `${Math.round(14 * k)}px ${Math.round(38 * k)}px`,
                  borderRadius: 99,
                  background: HYBRID.orange,
                  color: '#FFFFFF',
                  fontSize: Math.round(24 * k),
                  fontWeight: 700,
                  boxShadow: `0 ${Math.round(16 * k)}px ${Math.round(36 * k)}px rgba(217,83,34,0.32)`,
                }}
              >
                你在用哪一套，或踩过哪个大坑？评论区聊一聊！
              </div>
            </SpringPop>
          </div>
        </CrossScene>
      </ClipEnvelope>
    </AbsoluteFill>
  );
}
