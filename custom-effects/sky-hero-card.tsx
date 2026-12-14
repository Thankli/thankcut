import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const meta = {
  name: '天空Pro·视觉焦点卡片',
  icon: '✨',
  seconds: 4,
  fields: [
    { key: 'tag', label: '顶部标签', type: 'text', default: 'GEMINI 4 NEON · 60FPS 实测' },
    { key: 'title', label: '主标题（【】高亮）', type: 'text', default: '不需要 Claude · 照样跑出【丝滑科技感】' },
    { key: 'subtitle', label: '副标题（【】高亮）', type: 'text', default: '通用模板 + 本地多轨工作台 MCP 接口 · 只消耗反重力常规额度' },
    { key: 'pills', label: '底部特性标签（|分隔）', type: 'text', default: '视觉规范定死|组件封装复用|逐字 -0.1s 抢拍' },
    { key: 'image', label: '展示图片（可选）', type: 'image' },
    { key: 'layout', label: '版式', type: 'select', options: ['纯文字居中', '左图右文', '顶文大图'], default: '纯文字居中' },
    { key: 'accent', label: '高亮色', type: 'color', default: '#FF9A62' },
  ],
};

function renderHL(text: string, accent: string) {
  return String(text || '')
    .split(/(【[^】]+】)/g)
    .map((p, i) =>
      p.startsWith('【') && p.endsWith('】') ? (
        <span key={i} style={{ color: accent }}>
          {p.slice(1, -1)}
        </span>
      ) : (
        <React.Fragment key={i}>{p}</React.Fragment>
      )
    );
}

export default function SkyHeroCard({
  tag = 'GEMINI 4 NEON · 60FPS 实测',
  title = '不需要 Claude · 照样跑出【丝滑科技感】',
  subtitle = '通用模板 + 本地多轨工作台 MCP 接口 · 只消耗反重力常规额度',
  pills = '视觉规范定死|组件封装复用|逐字 -0.1s 抢拍',
  image = null,
  layout = '纯文字居中',
  accent = '#FF9A62',
  durationInFrames = 240,
}: any) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const k = width / 1920;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 170, mass: 0.75 } });
  const exitFrames = Math.max(8, Math.round(fps * 0.25));
  const exit = interpolate(frame, [Math.max(1, durationInFrames - exitFrames), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const op = Math.max(0, Math.min(1, enter * exit));
  const dy = (1 - enter) * 32 * k + Math.sin(frame / (fps * 0.9)) * 3.5 * k;

  const sheenX = interpolate(frame, [0, Math.round(fps * 1.4)], [-420 * k, 1680 * k], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const pillList = String(pills || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const fontFamily = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif";

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily }}>
      <div
        style={{
          position: 'absolute',
          top: 126 * k,
          left: 88 * k,
          right: 88 * k,
          bottom: 205 * k,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: op,
          transform: `translate3d(0, ${dy.toFixed(2)}px, 0)`,
        }}
      >
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            width: layout === '纯文字居中' ? 1420 * k : 1620 * k,
            padding: `${40 * k}px ${48 * k}px`,
            borderRadius: 26 * k,
            background: 'linear-gradient(155deg, rgba(14,40,80,0.82), rgba(7,22,48,0.88))',
            border: `${Math.max(1, 1.2 * k)}px solid rgba(190,226,255,0.32)`,
            boxShadow: `0 ${26 * k}px ${64 * k}px rgba(4,14,38,0.44), inset 0 1px 0 rgba(255,255,255,0.24)`,
            display: 'flex',
            flexDirection: layout === '左图右文' ? 'row' : 'column',
            alignItems: 'center',
            gap: 34 * k,
          }}
        >
          {/* Subtle glass sheen sweep */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: 260 * k,
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)',
              transform: `translate3d(${sheenX.toFixed(2)}px, 0, 0) skewX(-18deg)`,
              pointerEvents: 'none',
            }}
          />

          {image && layout === '左图右文' ? (
            <div
              style={{
                flex: '0 0 54%',
                borderRadius: 18 * k,
                overflow: 'hidden',
                border: `${Math.max(1, 1.5 * k)}px solid rgba(190,226,255,0.35)`,
                boxShadow: `0 ${14 * k}px ${36 * k}px rgba(0,0,0,0.42)`,
              }}
            >
              <Img src={image} style={{ width: '100%', height: 'auto', display: 'block' }} />
            </div>
          ) : null}

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: layout === '左图右文' ? 'flex-start' : 'center',
              textAlign: layout === '左图右文' ? 'left' : 'center',
              gap: 18 * k,
            }}
          >
            {String(tag || '').trim() ? (
              <div
                style={{
                  padding: `${8 * k}px ${22 * k}px`,
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, #DF5117, #C43B0B)',
                  border: `${Math.max(1, 1 * k)}px solid rgba(255,224,200,0.38)`,
                  color: '#FFFFFF',
                  fontSize: 20 * k,
                  fontWeight: 700,
                  letterSpacing: 1 * k,
                  textShadow: '0 1px 2px rgba(0,0,0,0.35)',
                }}
              >
                {tag}
              </div>
            ) : null}

            <div
              style={{
                color: '#FFFFFF',
                fontSize: layout === '纯文字居中' ? 60 * k : layout === '顶文大图' ? 42 * k : 44 * k,
                fontWeight: 700,
                lineHeight: 1.24,
                letterSpacing: 0.4 * k,
                textShadow: '0 2px 10px rgba(4,14,38,0.45)',
              }}
            >
              {renderHL(title, accent)}
            </div>

            {String(subtitle || '').trim() ? (
              <div
                style={{
                  color: '#D5E9FF',
                  fontSize: layout === '顶文大图' ? 24 * k : 26 * k,
                  fontWeight: 700,
                  lineHeight: 1.45,
                }}
              >
                {renderHL(subtitle, accent)}
              </div>
            ) : null}

            {image && layout === '顶文大图' ? (
              <div
                style={{
                  width: '78%',
                  borderRadius: 18 * k,
                  overflow: 'hidden',
                  border: `${Math.max(1, 1.5 * k)}px solid rgba(190,226,255,0.35)`,
                  boxShadow: `0 ${14 * k}px ${36 * k}px rgba(0,0,0,0.42)`,
                }}
              >
                <Img src={image} style={{ width: '100%', height: 'auto', display: 'block' }} />
              </div>
            ) : null}

            {pillList.length > 0 ? (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: layout === '左图右文' ? 'flex-start' : 'center',
                  gap: 14 * k,
                  marginTop: 8 * k,
                }}
              >
                {pillList.map((p, idx) => {
                  const pEnter = spring({
                    frame: Math.max(0, frame - Math.round(fps * (0.14 + idx * 0.1))),
                    fps,
                    config: { damping: 16, stiffness: 200, mass: 0.65 },
                  });
                  return (
                    <div
                      key={idx}
                      style={{
                        padding: `${11 * k}px ${22 * k}px`,
                        borderRadius: 14 * k,
                        background: 'rgba(134,216,255,0.12)',
                        border: `${Math.max(1, 1 * k)}px solid rgba(134,216,255,0.36)`,
                        color: '#EBF6FF',
                        fontSize: 22 * k,
                        fontWeight: 700,
                        opacity: pEnter,
                        transform: `translate3d(0, ${((1 - pEnter) * 14 * k).toFixed(2)}px, 0)`,
                      }}
                    >
                      <span style={{ color: '#86D8FF', marginRight: 8 * k }}>●</span>
                      {p}
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
