import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '天空Pro·MCP两轮工作流与投票卡',
  icon: '🔌',
  seconds: 12,
  fields: [
    { key: 'mode', label: '模式', type: 'select', options: ['MCP两轮流', '互动三选一'], default: 'MCP两轮流' },
    { key: 'heading', label: '顶部标题', type: 'text', default: '通用模板 + 本地多轨工作台 MCP · 两轮跑片流' },
    { key: 'node1', label: '节点1（标题:说明）', type: 'text', default: '第一轮 · MCP 铺轨:Neon 按模板铺好字幕·动效·音效，右边工作台实时刷新所见即所得' },
    { key: 'node2', label: '节点2（标题:说明）', type: 'text', default: '第二轮 · 视觉自检:交付前自动截屏审片，精准修掉裁边与压字问题' },
    { key: 'node3', label: '节点3（标题:说明）', type: 'text', default: '人工验收 · 像剪映拖轨:鼠标直接拖轨或单句微调，不满意一键撤回，只耗常规额度' },
    { key: 'footer', label: '底部强调条', type: 'text', default: '可视化 × 可编辑一次打穿 · 不额外烧 Token · 只消耗反重力常规额度' },
    { key: 'activeAt1', label: '节点1高亮秒', type: 'number', min: 0, max: 60, default: 0 },
    { key: 'activeAt2', label: '节点2高亮秒', type: 'number', min: 0, max: 60, default: 4.5 },
    { key: 'activeAt3', label: '节点3高亮秒', type: 'number', min: 0, max: 60, default: 8.5 },
  ],
};

export default function SkyWorkflowNodes({
  mode = 'MCP两轮流',
  heading = '通用模板 + 本地多轨工作台 MCP · 两轮跑片流',
  node1 = '第一轮 · MCP 铺轨:Neon 按模板铺好字幕·动效·音效，右边工作台实时刷新所见即所得',
  node2 = '第二轮 · 视觉自检:交付前自动截屏审片，精准修掉裁边与压字问题',
  node3 = '人工验收 · 像剪映拖轨:鼠标直接拖轨或单句微调，不满意一键撤回，只耗常规额度',
  footer = '可视化 × 可编辑一次打穿 · 不额外烧 Token · 只消耗反重力常规额度',
  activeAt1 = 0,
  activeAt2 = 4.5,
  activeAt3 = 8.5,
  durationInFrames = 720,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;
  const sec = frame / fps;

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 175, mass: 0.75 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.25));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const op = Math.max(0, Math.min(1, enter * exit));

  const isPoll = mode === '互动三选一';
  const rawNodes = [
    { raw: node1, at: Number(activeAt1) || 0, tag: isPoll ? '选项 A' : 'ROUND 01', icon: isPoll ? '📊' : '⚡' },
    { raw: node2, at: Number(activeAt2) || 4, tag: isPoll ? '选项 B' : 'ROUND 02', icon: isPoll ? '🙈' : '🔍' },
    { raw: node3, at: Number(activeAt3) || 8, tag: isPoll ? '选项 C' : 'EDITABLE', icon: isPoll ? '🔥' : '🎛️' },
  ].map((item) => {
    const idx = String(item.raw || '').indexOf(':');
    const title = idx >= 0 ? item.raw.slice(0, idx).trim() : String(item.raw || '');
    const desc = idx >= 0 ? item.raw.slice(idx + 1).trim() : '';
    return { ...item, title, desc };
  });

  // Animated traveling dot along connector lines
  const flowPos = ((sec * 0.7) % 1) * 100;
  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily }}>
      <div
        style={{
          position: 'absolute',
          top: 128 * k,
          left: 72 * k,
          right: 72 * k,
          bottom: 204 * k,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 24 * k,
          opacity: op,
          transform: `translate3d(0, ${((1 - enter) * 24 * k).toFixed(2)}px, 0)`,
        }}
      >
        {/* Top Banner */}
        <div
          style={{
            padding: `${18 * k}px ${30 * k}px`,
            borderRadius: 20 * k,
            background: 'linear-gradient(155deg, rgba(14,40,80,0.84), rgba(7,22,48,0.90))',
            border: `${Math.max(1, 1.2 * k)}px solid rgba(190,226,255,0.28)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ color: '#FFFFFF', fontSize: 30 * k, fontWeight: 700 }}>{heading}</div>
          <div
            style={{
              padding: `${7 * k}px ${18 * k}px`,
              borderRadius: 999,
              background: isPoll ? 'linear-gradient(135deg, #DF5117, #C43B0B)' : 'rgba(61,220,132,0.22)',
              border: `1px solid ${isPoll ? 'rgba(255,220,196,0.45)' : 'rgba(61,220,132,0.55)'}`,
              color: isPoll ? '#FFFFFF' : '#C8FFE0',
              fontSize: 18 * k,
              fontWeight: 700,
            }}
          >
            {isPoll ? '💬 评论区选出你的痛点' : 'MCP STANDARD · LIVE SYNC'}
          </div>
        </div>

        {/* 3 Connected Cards */}
        <div style={{ position: 'relative', display: 'flex', gap: 26 * k, flex: 1, alignItems: 'stretch' }}>
          {rawNodes.map((n, idx) => {
            const isLit = sec >= n.at;
            const isCur = isLit && (idx === rawNodes.length - 1 || sec < rawNodes[idx + 1].at);
            const cardEnter = spring({
              frame: Math.max(0, frame - Math.round(fps * (0.12 + idx * 0.14))),
              fps,
              config: { damping: 16, stiffness: 185, mass: 0.72 },
            });
            const floatY = isCur ? Math.sin(frame / (fps * 0.42)) * 4 * k : 0;

            return (
              <React.Fragment key={idx}>
                <div
                  style={{
                    flex: 1,
                    padding: `${30 * k}px ${28 * k}px`,
                    borderRadius: 24 * k,
                    background: isCur
                      ? 'linear-gradient(155deg, rgba(24,66,126,0.94), rgba(11,34,74,0.95))'
                      : 'linear-gradient(155deg, rgba(14,40,80,0.82), rgba(7,22,48,0.88))',
                    border: `${Math.max(1.4, 2 * k)}px solid ${isCur ? '#FF9A62' : isLit ? 'rgba(134,216,255,0.46)' : 'rgba(190,226,255,0.22)'}`,
                    boxShadow: isCur
                      ? `0 ${22 * k}px ${50 * k}px rgba(223,81,23,0.28), inset 0 1px 0 rgba(255,255,255,0.28)`
                      : `0 ${16 * k}px ${40 * k}px rgba(4,14,38,0.38)`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 16 * k,
                    opacity: cardEnter,
                    transform: `translate3d(0, ${(((1 - cardEnter) * 28 * k) + floatY).toFixed(2)}px, 0)`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div
                      style={{
                        padding: `${7 * k}px ${16 * k}px`,
                        borderRadius: 12 * k,
                        background: isCur ? 'linear-gradient(135deg, #DF5117, #C43B0B)' : 'rgba(134,216,255,0.16)',
                        border: `1px solid ${isCur ? 'rgba(255,220,196,0.45)' : 'rgba(134,216,255,0.38)'}`,
                        color: '#FFFFFF',
                        fontSize: 18 * k,
                        fontWeight: 800,
                      }}
                    >
                      {n.tag}
                    </div>
                    <div style={{ fontSize: 34 * k }}>{n.icon}</div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 * k }}>
                    <div style={{ color: '#FFFFFF', fontSize: 34 * k, fontWeight: 700, lineHeight: 1.25 }}>
                      {n.title}
                    </div>
                    <div style={{ color: '#D6EBFF', fontSize: 22 * k, fontWeight: 700, lineHeight: 1.48 }}>
                      {n.desc}
                    </div>
                  </div>

                  <div
                    style={{
                      height: 7 * k,
                      borderRadius: 999,
                      background: isCur
                        ? 'linear-gradient(90deg, #DF5117, #FF9A62)'
                        : isLit
                          ? 'linear-gradient(90deg, #3A9BDC, #86D8FF)'
                          : 'rgba(255,255,255,0.12)',
                    }}
                  />
                </div>

                {!isPoll && idx < 2 ? (
                  <div
                    style={{
                      width: 34 * k,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: 4 * k,
                        borderRadius: 999,
                        background: 'rgba(134,216,255,0.34)',
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          top: 0,
                          bottom: 0,
                          left: `${(flowPos - 25).toFixed(2)}%`,
                          width: '50%',
                          background: '#FF9A62',
                        }}
                      />
                    </div>
                  </div>
                ) : null}
              </React.Fragment>
            );
          })}
        </div>

        {/* Bottom Highlight Bar */}
        <div
          style={{
            padding: `${18 * k}px ${30 * k}px`,
            borderRadius: 18 * k,
            background: 'linear-gradient(135deg, rgba(223,81,23,0.92), rgba(188,52,10,0.94))',
            border: `${Math.max(1, 1.2 * k)}px solid rgba(255,222,196,0.45)`,
            boxShadow: `0 ${14 * k}px ${34 * k}px rgba(196,59,11,0.34)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            fontSize: 25 * k,
            fontWeight: 700,
            letterSpacing: 0.5 * k,
            textShadow: '0 1px 2px rgba(0,0,0,0.35)',
          }}
        >
          {footer}
        </div>
      </div>
    </AbsoluteFill>
  );
}
