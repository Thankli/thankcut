import React from 'react';
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { TextFx } from './text';
import { Agenda, ChapterTag, FocusBlur, PromptBox, QuoteCards } from './explainer';
import { Ambient, FrameSnap, Parallax, QuadSplit, Reticle, Ripple, Scanline, Sheen, Spotlight } from './fx2';
import { BeforeAfter, Gauge, LiveLine, TimelineTravel } from './data2';
import { ALL_LAYERS, fxTrackIds, type CompositionProps, type TimelineItem } from '../types';
import { FONT } from './anim';
import { assetMap, computeCamera, findActive } from './camera';
import { Annotate, Backdrop, LowerThird, Transition } from './scene';
import { ImageFx } from './image';
import { CustomFx } from './custom';
import { musicVolume, sfxById, sfxUrl } from '../sfx';
import { isCustomType } from '../effects/registry';
import { BarChart, Candles, CompareBars, Counter, LineChart, PieChart } from './charts';

const FX: Record<string, React.FC<{ item: TimelineItem }>> = {
  transition: Transition,
  lowerThird: LowerThird,
  annotate: Annotate,
  backdrop: Backdrop,
  bar: BarChart,
  line: LineChart,
  pie: PieChart,
  compare: CompareBars,
  candles: Candles,
  counter: Counter,
  text: TextFx,
  spotlight: Spotlight,
  sheen: Sheen,
  reticle: Reticle,
  scanline: Scanline,
  ripple: Ripple,
  frameSnap: FrameSnap,
  ambient: Ambient,
  gauge: Gauge,
  timelineTravel: TimelineTravel,
  liveLine: LiveLine,
  focus: FocusBlur,
  chapterTag: ChapterTag,
  agenda: Agenda,
  promptBox: PromptBox,
  quoteCards: QuoteCards,
};

/** effects that need image urls */
const FX_IMG: Record<string, React.FC<{ item: TimelineItem; url: (id: string) => string | null }>> = {
  quadSplit: QuadSplit,
  parallax: Parallax,
  beforeAfter: BeforeAfter,
};

/** 0 = normal content, 1 = focus blur, 2 = keyword pill, 3 = chapter tag */
const emphasisRank = (it: TimelineItem) => (it.type === 'focus' ? 1 : it.type === 'text' && it.props.bg === 'pill' ? 2 : it.type === 'chapterTag' ? 3 : 0);

export const Main: React.FC<CompositionProps> = ({ project, mediaBase, layers }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const L = layers ?? ALL_LAYERS;
  const media = assetMap(project.media);
  const fxLanes = fxTrackIds(project);
  // speech = subtitle spans (used to duck the music), whether or not subtitles are drawn
  const speech = project.items.filter((i) => i.track === 'sub').map((i) => ({ start: i.start - Math.round(fps * 0.1), end: i.start + i.duration + Math.round(fps * 0.1) }));
  const url = (id: string) => {
    const m = media.get(id);
    return m ? mediaBase + m.src : null;
  };
  const by = (track: string) => {
    if (track === 'video' && !L.video) return [];
    if ((track === 'audio' || track === 'music' || track === 'sfx1' || track === 'sfx2') && !L.audio) return [];
    if (track === 'sub' && !L.subs) return [];
    if (track === 'camera' && !L.camera) return [];
    if (track === 'bg' && L.bg === false) return [];
    const list = project.items.filter((i) => i.track === track);
    return L.only && (track.startsWith('fx') || track === 'bg') ? list.filter((i) => L.only!.includes(i.id)) : list;
  };
  /** an effect / overlay item (fx tracks and the background track) */
  const renderFx = (it: TimelineItem) => {
    const C = FX[it.type];
    const CI = it.type in FX_IMG ? FX_IMG[it.type] : undefined;
    return (
      <Sequence key={it.id} from={it.start} durationInFrames={it.duration} premountFor={CI || it.type === 'image' || isCustomType(it.type) ? fps : 0}>
        {/* data-fx-id lets the editor overlay find and measure this item in the preview */}
        <div data-fx-id={it.id} style={{ position: 'absolute', inset: 0 }}>
          {it.type === 'image' ? <ImageFx item={it} src={url(it.props.mediaId)} media={media.get(it.props.mediaId)} /> : isCustomType(it.type) ? <CustomFx item={it} url={url} /> : CI ? <CI item={it} url={url} /> : C ? <C item={it} /> : null}
        </div>
      </Sequence>
    );
  };
  const bg = L.background ? project.background : 'transparent';

  const cam = computeCamera(findActive(by('camera'), frame), frame, fps, width, height, url);
  const sub = findActive(by('sub'), frame);
  const ss = project.subtitleStyle;
  const k = Math.min(width, height) / 1080;
  const showVideoLayer = L.video || L.camera;

  return (
    <AbsoluteFill style={{ background: bg, WebkitFontSmoothing: 'antialiased' }}>
      <style>{`
        @font-face { font-family: 'HarmonyOS Sans SC'; src: url('${mediaBase}/media/HarmonyOS_Sans_SC_Regular.ttf') format('truetype'); font-weight: 400; font-style: normal; font-display: block; }
        @font-face { font-family: 'HarmonyOS Sans SC'; src: url('${mediaBase}/media/HarmonyOS_Sans_SC_Medium.ttf') format('truetype'); font-weight: 500 600; font-style: normal; font-display: block; }
        @font-face { font-family: 'HarmonyOS Sans SC'; src: url('${mediaBase}/media/HarmonyOS_Sans_SC_Bold.ttf') format('truetype'); font-weight: 700; font-style: normal; font-display: block; }
        @font-face { font-family: 'HarmonyOS Sans SC'; src: url('${mediaBase}/media/HarmonyOS_Sans_SC_Black.ttf') format('truetype'); font-weight: 800 900; font-style: normal; font-display: block; }
      `}</style>
      {cam.background}

      {/* background track: under the main video, visible around picture-in-picture / split / 3D moves */}
      {by('bg').map(renderFx)}

      {/* main video layer, moved by the camera track */}
      {showVideoLayer ? <div
        style={{
          position: 'absolute',
          left: `${cam.box.l}%`,
          top: `${cam.box.t}%`,
          width: `${cam.box.w}%`,
          height: `${cam.box.h}%`,
          overflow: 'hidden',
          borderRadius: cam.radius,
          boxShadow: cam.shadow ? '0 16px 50px rgba(0,0,0,0.35)' : undefined,
          border: cam.shadow ? `${Math.round(6 * k)}px solid #fff` : undefined,
          boxSizing: 'border-box',
          background: bg,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `perspective(${width * 1.4}px) translate(${cam.tx}%, ${cam.ty}%) rotateX(${cam.rotateX}deg) rotateY(${cam.rotateY}deg) scale(${cam.scale})`,
            transformOrigin: `${cam.originX}% ${cam.originY}%`,
            filter: cam.blur > 0.3 || cam.grayscale > 0 ? `${cam.blur > 0.3 ? `blur(${cam.blur.toFixed(1)}px)` : ''} ${cam.grayscale > 0 ? `grayscale(${cam.grayscale})` : ''}` : undefined,
          }}
        >
          <Freeze frame={cam.freezeAt ?? 0} active={cam.freezeAt != null}>
          {by('video').map((it) => {
            const m = media.get(it.props.mediaId);
            if (!m) return null;
            const src = mediaBase + m.src;
            const fit = it.props.fit ?? 'cover';
            return (
              <Sequence key={it.id} from={it.start} durationInFrames={it.duration} premountFor={fps}>
                {m.kind === 'image' ? (
                  <Img src={src} style={{ width: '100%', height: '100%', objectFit: fit }} />
                ) : (
                  <OffthreadVideo
                    src={src}
                    trimBefore={Math.max(0, Math.round(it.props.trimStart ?? 0))}
                    volume={it.props.muted ? 0 : it.props.volume ?? 1}
                    style={{ width: '100%', height: '100%', objectFit: fit }}
                  />
                )}
              </Sequence>
            );
          })}
          </Freeze>
        </div>
      </div> : null}
      {cam.overlay}

      {/* Emphasis layers are drawn in a fixed order regardless of lane, so the look never depends on
          the order things were added: content → focus blur → keyword pills → chapter tags (HUD). */}
      {fxLanes.flatMap((lane) => by(lane).filter((it) => emphasisRank(it) === 0).map(renderFx))}
      {[1, 2, 3].flatMap((rank) => fxLanes.flatMap((lane) => by(lane).filter((it) => emphasisRank(it) === rank).map(renderFx)))}

      {sub && sub.props.text ? (() => {
        const raw = String(sub.props.text);
        const [zhLine, ...enLines] = raw.split('\n');
        const enLine = enLines.join(' ').trim();
        const fadeIn = Math.min(1, Math.max(0, (frame - sub.start) / Math.max(1, fps * 0.16)));
        const fadeOut = Math.min(1, Math.max(0, (sub.start + sub.duration - frame) / Math.max(1, fps * 0.12)));
        const subOp = Math.min(fadeIn, fadeOut);
        const renderZh = (s: string) =>
          s.split(/(【[^】]*】)/).map((part, idx) =>
            part.startsWith('【') && part.endsWith('】') ? (
              <span key={idx} style={{ color: '#FF9A62' }}>{part.slice(1, -1)}</span>
            ) : (
              <React.Fragment key={idx}>{part}</React.Fragment>
            )
          );
        const isGlass = !!ss.background;
        return (
          <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', pointerEvents: 'none', opacity: subOp }}>
            <div
              style={{
                marginBottom: `${ss.bottom}%`,
                maxWidth: '88%',
                textAlign: 'center',
                padding: isGlass ? `${12 * k}px ${36 * k}px` : undefined,
                borderRadius: isGlass ? 18 * k : 10 * k,
                background: isGlass ? 'rgba(10,26,56,0.80)' : undefined,
                border: isGlass ? `${Math.max(1, 1 * k)}px solid rgba(195,228,255,0.24)` : undefined,
                boxShadow: isGlass
                  ? `0 ${14 * k}px ${36 * k}px rgba(4,12,30,0.32), inset 0 1px 0 rgba(255,255,255,0.18)`
                  : undefined,
              }}
            >
              <div
                style={{
                  fontFamily: ss.font ? `"${ss.font}", ${FONT}` : FONT,
                  fontWeight: 700,
                  fontSize: ss.fontSize * k,
                  lineHeight: 1.3,
                  letterSpacing: '0.03em',
                  color: ss.color,
                  WebkitTextStroke: isGlass || ss.outline === false ? undefined : `${Math.max(2, ss.fontSize * k * 0.12)}px ${ss.strokeColor}`,
                  paintOrder: 'stroke fill',
                  textShadow: ss.shadow ? `0 ${1 * k}px ${3 * k}px rgba(0,0,0,0.45)` : undefined,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {renderZh(zhLine)}
              </div>
              {enLine ? (
                <div
                  style={{
                    fontFamily: '"Bahnschrift","Segoe UI","Noto Sans SC",sans-serif',
                    fontWeight: 600,
                    fontSize: Math.round(ss.fontSize * 0.48) * k,
                    lineHeight: 1.25,
                    color: 'rgba(230,240,255,0.88)',
                    marginTop: 2 * k,
                    textShadow: isGlass ? undefined : `0 ${1 * k}px ${4 * k}px rgba(0,0,0,0.75)`,
                  }}
                >
                  {enLine}
                </div>
              ) : null}
            </div>
          </AbsoluteFill>
        );
      })() : null}

      {by('audio').map((it) => {
        const m = media.get(it.props.mediaId);
        if (!m) return null;
        return (
          <Sequence key={it.id} from={it.start} durationInFrames={it.duration} premountFor={fps}>
            <Audio src={mediaBase + m.src} trimBefore={Math.max(0, Math.round(it.props.trimStart ?? 0))} volume={it.props.muted ? 0 : it.props.volume ?? 1} />
          </Sequence>
        );
      })}

      {/* background music: fades + ducking under speech (subtitle timing stands in for "someone is talking") */}
      {by('music').map((it) => {
        const m = media.get(it.props.mediaId);
        if (!m) return null;
        return (
          <Sequence key={it.id} from={it.start} durationInFrames={it.duration} premountFor={fps}>
            <Audio src={mediaBase + m.src} trimBefore={Math.max(0, Math.round(it.props.trimStart ?? 0))} volume={(f) => musicVolume(it, it.start + f, fps, speech)} />
          </Sequence>
        );
      })}

      {/* sound effects from the built-in library */}
      {[...by('sfx1'), ...by('sfx2')].map((it) =>
        sfxById(it.props.sound) ? (
          <Sequence key={it.id} from={it.start} durationInFrames={it.duration} premountFor={fps}>
            <Audio src={mediaBase + sfxUrl(it.props.sound)} volume={it.props.muted ? 0 : it.props.volume ?? 0.6} playbackRate={Number(it.props.rate ?? 1) || 1} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};
