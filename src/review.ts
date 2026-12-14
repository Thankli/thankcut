// 剪辑师检查: measurable editing problems on the timeline (static or empty stretches, clutter,
// emphasis with nothing under it, repeated images, a missing hook …). Pure TypeScript with
// explicit .ts imports so it runs in the browser, the server, the wb CLI and the MCP plugin.
import { fxTrackClashes, projectDuration, type Project, type TimelineItem } from './types.ts';

export type ReviewLevel = 'severe' | 'suggest';
export interface ReviewIssue {
  level: ReviewLevel;
  code: string;
  /** seconds */
  at: number;
  end?: number;
  ids: string[];
  title: string;
  fix: string;
}

const isPill = (i: TimelineItem) => i.type === 'text' && i.props.bg === 'pill';
const isSmallText = (i: TimelineItem) => i.type === 'text' && Number(i.props.size ?? 60) <= 28;

export const reviewProject = (p: Project): { issues: ReviewIssue[]; seconds: number } => {
  const fps = p.fps || 30;
  const sec = (f: number) => f / fps;
  const T = projectDuration(p);
  const issues: ReviewIssue[] = [];
  const add = (x: ReviewIssue) => issues.push(x);
  if (T <= 0) return { issues, seconds: 0 };

  const visual = p.items.filter((i) => !['sub', 'audio', 'music', 'sfx1', 'sfx2'].includes(i.track));
  // items that sit there for a whole chapter or the whole video (tags, logos, backgrounds)
  const persistent = (i: TimelineItem) =>
    i.type === 'chapterTag' || ['backdrop', 'ambient'].includes(i.type) || (i.type === 'image' && sec(i.duration) >= 20 && Number(i.props.w ?? 40) <= 16);
  const content = visual.filter((i) => i.track !== 'camera' && i.type !== 'focus' && !persistent(i) && !isSmallText(i));
  const subs = p.items.filter((i) => i.track === 'sub');
  const activeAt = (list: TimelineItem[], f: number) => list.filter((i) => f >= i.start && f < i.start + i.duration);
  const step = Math.max(1, Math.round(fps / 4)); // sample every 0.25 s

  // 1) hook: something on screen within the first 3 seconds
  if (!content.some((i) => i.start < 3 * fps)) add({ level: 'severe', code: 'hook', at: 0, end: 3, ids: [], title: '开头 3 秒没有画面', fix: '前 3 秒放最抓眼的东西：成果画面、结论关键词或一个问题（第一个视觉元素提前到 0~0.5 秒出现）。' });

  // 2) empty screen (nothing but subtitles) and 3) static stretches (nothing changes)
  const ranges = (pred: (f: number) => boolean) => {
    const out: [number, number][] = [];
    let s: number | null = null;
    for (let f = 0; f <= T; f += step) {
      if (pred(f) && f < T) s ??= f;
      else if (s != null) {
        out.push([s, f]);
        s = null;
      }
    }
    return out;
  };
  for (const [a, b] of ranges((f) => activeAt(content, f).length === 0)) {
    const len = sec(b - a);
    if (len < 2) continue;
    add({ level: len >= 4 ? 'severe' : 'suggest', code: 'empty', at: sec(a), end: sec(b), ids: [], title: `画面空了 ${len.toFixed(1)} 秒（只剩字幕）`, fix: '按这几秒在说的内容补一个画面：图片卡、关键词、数字或图表；或者把前一个元素延长到这里。' });
  }
  const changes = [...new Set(visual.filter((i) => !persistent(i)).flatMap((i) => [i.start, i.start + i.duration]))].filter((f) => f > 0 && f < T).sort((a, b) => a - b);
  const marks = [0, ...changes, T];
  for (let k = 1; k < marks.length; k++) {
    const len = sec(marks[k] - marks[k - 1]);
    if (len <= 5) continue;
    // an empty stretch is already reported above
    const mid = Math.round((marks[k] + marks[k - 1]) / 2);
    if (activeAt(content, mid).length === 0) continue;
    const moving = activeAt(content, mid).some((i) => Number(i.props.kenBurns ?? 0) > 0 || i.props.float || ['bar', 'line', 'pie', 'counter', 'timelineTravel', 'liveLine', 'promptBox', 'quoteCards'].includes(i.type));
    add({
      level: len > 8 && !moving ? 'severe' : 'suggest',
      code: 'static',
      at: sec(marks[k - 1]),
      end: sec(marks[k]),
      ids: activeAt(content, mid).map((i) => i.id),
      title: `${len.toFixed(1)} 秒没有画面变化${moving ? '（有缓慢运动，但还是偏长）' : ''}`,
      fix: '每 2~3 秒给一个新视觉：中间插一个关键词 / 标注 / 第二张图，或加一个推近镜头；长停留的图片打开 kenBurns 或 float。',
    });
  }

  // 4) clutter: too many things at once
  for (const [a, b] of ranges((f) => activeAt(content, f).filter((i) => !isPill(i)).length > 4)) {
    if (sec(b - a) < 0.5) continue;
    const mid = Math.round((a + b) / 2);
    add({ level: 'suggest', code: 'clutter', at: sec(a), end: sec(b), ids: activeAt(content, mid).map((i) => i.id), title: `同时叠了 ${activeAt(content, mid).length} 个元素，画面太挤`, fix: '同一时刻主要信息不超过 2 组：缩短或删掉次要元素，让它们错开出现。' });
  }

  // 5) effects sharing a track at the same time
  const clashes = fxTrackClashes(p.items);
  if (clashes) add({ level: 'suggest', code: 'tracks', at: 0, ids: [], title: `有 ${clashes} 处动效挤在同一条轨道上`, fix: '点时间轴上方的「☰ 整理轨道」（画面不会变），方便之后调整。' });

  // 6) focus blur with nothing to blur
  for (const fb of visual.filter((i) => i.type === 'focus')) {
    // something must be under the blur for at least half of its time
    let n = 0;
    let covered = 0;
    for (let f = fb.start; f < fb.start + fb.duration; f += step, n++) if (activeAt(content, f).some((i) => !isPill(i))) covered++;
    if (n && covered / n < 0.5)
      add({ level: 'severe', code: 'focus-empty', at: sec(fb.start), end: sec(fb.start + fb.duration), ids: [fb.id], title: '聚焦模糊下面没有内容（在模糊一片空白）', fix: '先在这段时间放一张相关的图卡 / 评论卡（提前 1~2 秒出现），或者删掉这个聚焦模糊，关键词直接放大显示。' });
  }

  // 7) emphasis density
  const emph = visual
    .filter((i) => isPill(i) || ['crash', 'shake'].includes(i.type) || (i.type === 'zoom' && Number(i.props.to ?? 1) >= 1.3 && i.props.mode === 'ramp') || ['slam', 'riso'].includes(String(i.props.style)))
    .map((i) => i.start)
    .sort((a, b) => a - b);
  const events: number[] = [];
  for (const f of emph) if (!events.length || f - events[events.length - 1] > fps * 0.6) events.push(f);
  const close = events.filter((f, k) => k > 0 && f - events[k - 1] < 4 * fps);
  if (events.length >= 3 && sec(T) / events.length < 6)
    add({ level: 'suggest', code: 'emphasis', at: 0, ids: [], title: `强调太密：${events.length} 次强调，平均 ${(sec(T) / events.length).toFixed(1)} 秒一次`, fix: '强调要稀缺，平均 8~15 秒一次：只留真正的核心句，其余改成普通文字或直接用字幕。' });
  else for (const f of close.slice(0, 5)) add({ level: 'suggest', code: 'emphasis', at: sec(f), ids: [], title: '两次强调相隔不到 4 秒', fix: '连续强调会互相抵消：保留更重要的那一个。' });

  // 8) repeated images, 9) small images, 10) long still images
  const imgs = visual.filter((i) => i.type === 'image' && !persistent(i));
  const byMedia = new Map<string, TimelineItem[]>();
  for (const i of imgs) if (i.props.mediaId) byMedia.set(i.props.mediaId, [...(byMedia.get(i.props.mediaId) ?? []), i]);
  for (const [mid, list] of byMedia) {
    // quick flip-book sequences (blinks etc.) count once
    const uses = list.filter((i, k) => k === 0 || i.start - (list[k - 1].start + list[k - 1].duration) > fps).length;
    if (uses > 2) {
      const name = p.media.find((m) => m.id === mid)?.name ?? mid;
      add({ level: 'suggest', code: 'reuse', at: sec(list[0].start), ids: list.map((i) => i.id), title: `「${name}」用了 ${uses} 次`, fix: '同一张图最多用 2 次：换成更贴合当时内容的图（搜索素材或 AI 生图）。' });
    }
  }
  for (const i of imgs) {
    const w = Number(i.props.w ?? 40);
    if (w < 24 && sec(i.duration) >= 1.5)
      add({ level: 'suggest', code: 'small', at: sec(i.start), end: sec(i.start + i.duration), ids: [i.id], title: `图片太小（宽 ${w}%）`, fix: '主图宽度至少 36~48%，并排两张至少 36%，四宫格至少 28%。' });
    if (sec(i.duration) > 6 && !Number(i.props.kenBurns) && !i.props.float)
      add({ level: 'suggest', code: 'still', at: sec(i.start), end: sec(i.start + i.duration), ids: [i.id], title: `图片静止停留 ${sec(i.duration).toFixed(1)} 秒`, fix: '打开缓慢推拉（kenBurns 0.06）或轻微浮动（float），或在中间加一个标注 / 关键词。' });
  }

  // 11) elements in the subtitle area
  if (subs.length)
    for (const i of content) {
      const y = Number(i.props.y);
      if (!Number.isFinite(y) || y < 86 || i.type === 'lowerThird') continue;
      if (subs.some((s) => s.start < i.start + i.duration && i.start < s.start + s.duration))
        add({ level: 'suggest', code: 'subzone', at: sec(i.start), ids: [i.id], title: '元素压到了字幕区（画面最下面 12%）', fix: '把它往上挪（y ≤ 80），字幕区不放东西。' });
    }

  // 12) no subtitles for speech
  const speech = p.items.some((i) => i.type === 'audioClip' || (i.type === 'clip' && p.media.find((m) => m.id === i.props.mediaId)?.kind === 'video'));
  if (speech && !subs.length) add({ level: 'suggest', code: 'subs', at: 0, ids: [], title: '没有字幕', fix: '先识别字幕（transcribe_media），很多观众是静音看视频的。' });

  // 13) chapters for longer videos
  if (sec(T) > 60 && !visual.some((i) => ['agenda', 'chapterTag'].includes(i.type) || ['paper', 'titleDemote'].includes(String(i.props.style))))
    add({ level: 'suggest', code: 'chapters', at: 0, ids: [], title: '超过 1 分钟但没有章节提示', fix: '按口播的「第一 / 第二……」分章：章节目录卡、章节标题或左上角角标，让观众知道讲到哪了。' });

  // 14) ending
  const tail = Math.max(0, T - 2 * fps);
  if (!content.some((i) => i.start + i.duration > tail)) add({ level: 'suggest', code: 'ending', at: sec(tail), end: sec(T), ids: [], title: '最后 2 秒画面是空的', fix: '结尾保持有画面：总结卡、logo 或结尾互动的关键词，延长到视频结束。' });

  issues.sort((a, b) => (a.level === b.level ? a.at - b.at : a.level === 'severe' ? -1 : 1));
  return { issues, seconds: sec(T) };
};

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;

/** readable report for AI tools / the CLI */
export const formatReview = (r: { issues: ReviewIssue[]; seconds: number }) => {
  if (!r.issues.length) return `剪辑师检查：没有发现问题（视频 ${r.seconds.toFixed(1)} 秒）。`;
  const severe = r.issues.filter((i) => i.level === 'severe').length;
  return [
    `剪辑师检查：${r.issues.length} 个问题（严重 ${severe} 个，建议 ${r.issues.length - severe} 个），视频 ${r.seconds.toFixed(1)} 秒。严重的必须改；改完再检查一次。`,
    ...r.issues.map(
      (i) =>
        `- 【${i.level === 'severe' ? '严重' : '建议'}】${mmss(i.at)}${i.end != null ? '–' + mmss(i.end) : ''} ${i.title} → ${i.fix}${i.ids.length ? `（片段 id：${i.ids.slice(0, 6).join(', ')}${i.ids.length > 6 ? '…' : ''}）` : ''}`,
    ),
  ].join('\n');
};
