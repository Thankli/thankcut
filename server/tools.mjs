// Timeline tools shared by the built-in AI panel (server/ai.mjs) and the MCP plugin
// (server/mcp.mjs) used by Claude Desktop / Claude Code / Codex / Gemini CLI / Cursor.
// Every edit goes through the same validation (src/patch.ts) and is backed up first.
import fs from 'node:fs';
import path from 'node:path';
import {
  MEDIA,
  newId,
  readProject,
  writeProject,
  backupProject,
  timelineWords,
  ingest,
  transcribe,
  saveWords,
  placeSubtitles,
  readAiConfig,
} from './lib.mjs';
import { applyPatch, projectSummary, extractJson } from '../src/patch.ts';
import { reviewProject, formatReview } from '../src/review.ts';
import { autoSfx, SFX } from '../src/sfx.ts';
import { listTemplates, getTemplate, templatePrompt } from './templates.mjs';
import { PRESETS } from '../src/effects/registry.ts';
import { emptyProject } from '../src/defaults.ts';
import { writeCustomEffect, readCustomSource, lastScan, scanCustom } from './custom.mjs';
import { renderClipFile } from './still.mjs';
import { dims } from '../src/types.ts';

const UA = 'MotionWorkbench/1.0 (local video editor)';

export const loadProject = () => {
  const p = readProject();
  return p ? { ...emptyProject(), ...p } : emptyProject();
};
const saveProject = (p, tag) => {
  backupProject(tag);
  writeProject(p);
};

// ---------------- tool definitions (JSON schema, provider-neutral) ----------------
export const TOOL_DEFS = [
  {
    name: 'get_project',
    description: '查看当前工程：画面尺寸、帧率、素材（id、名称、时长、来源）、时间轴上所有片段（id、类型、起止秒数、文字）、字幕（起止秒数和内容）。每次开始工作先调用。',
    parameters: { type: 'object', properties: {}, required: [] },
  },
  {
    name: 'get_preset_defaults',
    description: '查看一个或多个预设的完整默认参数（用预设时可先看它带了哪些示例内容需要替换）。',
    parameters: { type: 'object', properties: { presets: { type: 'array', items: { type: 'string' }, description: '预设 id 列表，如 ["bar","t-blur"]' } }, required: ['presets'] },
  },
  {
    name: 'transcribe_media',
    description: '「听」一段口播：识别录音或视频里的语音，把字幕写进字幕轨，并返回带时间的字幕和逐字时间戳。素材没有字幕时先调用它。最好先用 apply_patch 把素材放到时间轴上（音频用 audioClip、视频用 clip），这样字幕时间会对齐到时间轴。一分钟口播大约需要 20~60 秒。',
    parameters: {
      type: 'object',
      properties: {
        media: { type: 'string', description: '素材 id 或文件名' },
        model: { type: 'string', enum: ['small', 'medium'], description: 'small 较快；medium 更准但慢。默认 small' },
      },
      required: ['media'],
    },
  },
  {
    name: 'get_words',
    description: '查看口播的逐字时间戳（时间轴秒数），用于把动效精确对准某个词。需要先识别过字幕。',
    parameters: { type: 'object', properties: { from: { type: 'number', description: '开始秒数' }, to: { type: 'number', description: '结束秒数' } }, required: [] },
  },
  {
    name: 'apply_patch',
    description: '修改时间轴：新增 / 修改 / 删除片段。patch_json 是编辑指令（patch）的 JSON 字符串，时间用秒。返回新增片段的 id，以及错误和提示；有错误时不会写入。',
    parameters: {
      type: 'object',
      properties: {
        patch_json: { type: 'string', description: '编辑指令 JSON 字符串，例如 {"items":[{"preset":"t-blur","at":1.2,"props":{"text":"美联储 【加息】"}}]}' },
        dry_run: { type: 'boolean', description: 'true 时只校验不写入' },
      },
      required: ['patch_json'],
    },
  },
  {
    name: 'search_media',
    description:
      '在网上搜索可以用在视频里的图片或视频素材，返回结果编号、标题、尺寸、作者和版权许可。来源：pexels / pixabay（免费图库，风景、人物、商业、城市等通用画面，可商用）；wikimedia（维基共享资源，真实人物、公司 logo、历史事件、地标，注意查看许可）。搜到合适的再用 import_media 导入。搜索词用英文效果更好。',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: '搜索词，建议英文，如 "stock market crash", "Jensen Huang"' },
        kind: { type: 'string', enum: ['photo', 'video'], description: '图片还是视频，默认 photo' },
        source: { type: 'string', enum: ['auto', 'pexels', 'pixabay', 'wikimedia'], description: '默认 auto：有图库 Key 时先用图库，否则用 wikimedia' },
        count: { type: 'number', description: '返回数量，最多 8，默认 6' },
      },
      required: ['query'],
    },
  },
  {
    name: 'import_media',
    description: '把 search_media 的某个结果（result_id）、一个图片/视频网址（url），或本机文件（path），导入到素材库，返回素材 id。导入后用 apply_patch 放到时间轴（图片/视频贴片用 type "image"，props.mediaId 填素材 id；铺满背景放 track "bg"）。',
    parameters: {
      type: 'object',
      properties: {
        result_id: { type: 'string', description: 'search_media 返回的结果编号，如 "r3"' },
        url: { type: 'string', description: '直接导入的图片或视频网址（http/https）' },
        path: { type: 'string', description: '本机文件的完整路径（例如 Remotion 工程 public 文件夹里的图片 / 视频 / 音频）' },
        name: { type: 'string', description: '素材名称（可选）' },
      },
      required: [],
    },
  },
  {
    name: 'list_templates',
    description: '列出可用的风格模板（视频整体风格：配色、结构、节奏、口播内容和画面的对应规则）。用户提到「模板」「风格」「做成某某那种」时先看这里。',
    parameters: { type: 'object', properties: {}, required: [] },
  },
  {
    name: 'get_template',
    description: '读取一个风格模板的完整制作说明。使用模板时必须严格按它的全局设置、结构、对照表和检查清单制作。',
    parameters: { type: 'object', properties: { id: { type: 'string', description: '模板 id 或名称，如 "orange-sunset-pro"' } }, required: ['id'] },
  },
  {
    name: 'generate_image',
    description:
      '用 AI 生成一张配图（插画、产品图、场景、信息图等），自动导入素材库并返回素材 id。每张会花一点用户的 API 额度、需要几十秒，所以只在搜不到合适素材、或需要特定风格插画时使用；一个视频一般不超过 6~8 张，除非用户要求更多。prompt 要具体：主体、动作、场景、风格（如 3D 卡通 / 扁平插画 / 写实摄影）、光线、构图，同一个视频保持统一风格。',
    parameters: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: '画面描述，中英文都可以，越具体越好' },
        aspect: { type: 'string', enum: ['16:9', '9:16', '1:1', '4:3', '3:4', '3:2', '2:3'], description: '画面比例；默认跟随工程横竖屏' },
        name: { type: 'string', description: '素材名称（可选）' },
      },
      required: ['prompt'],
    },
  },
  {
    name: 'write_custom_effect',
    description:
      '新建或修改一个「自定义动效」：用 Remotion + React 写一个组件文件，放进工作台的 custom-effects 文件夹，它会变成动效库里的一张卡片（预设 id = "c-" + name），参数自动出现在属性面板里，用户能直接改。动效库里没有、又需要精确还原的效果才用它。代码要求：1) `export const meta = { name: "中文名", icon: "emoji", seconds: 4, fields: [{ key, label, type: "text"|"textarea"|"number"|"color"|"bool"|"image"|"select", default, min, max, options }] }`；2) `export default function 组件(props)`，props 收到每个 field 的值（image 类型收到图片网址或 null）和 durationInFrames（片段总帧数）；3) 只能 import react、remotion（useCurrentFrame / useVideoConfig / spring / interpolate / AbsoluteFill / Img / Sequence 等）；4) 按整个画布画，尺寸用 useVideoConfig().width / 1920 等比换算，不要用 vw/vh，背景透明；5) 不要定义 x、y、scale、opacity 参数（工作台自动提供位置、缩放、不透明度）。代码有错误时不会写入，会返回错误让你修改；写入成功后用 apply_patch 放上时间轴：{"preset":"c-名字","at":秒,"props":{...}}，再用 render_still 检查。',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string', description: '英文文件名（字母、数字、-），如 "news-card"；同名会覆盖（旧版本自动备份）' },
        code: { type: 'string', description: '完整的 .tsx 组件代码' },
      },
      required: ['name', 'code'],
    },
  },
  {
    name: 'make_video_clip',
    description:
      '用 Remotion 做一段「视频片段」：写一个 Remotion 组件，工作台把它渲染成真正的视频文件（MP4，透明时为 WebM），放进素材库，可以直接放到视频轨上当画面用（像导入的视频素材一样剪、加镜头效果）。适合：开场动画、整屏的动画场景、数据动画、新闻 / 事件的动画演示、片尾等需要整段画面的内容。组件写法和 write_custom_effect 一样（export const meta = { name, icon, seconds, fields } + export default 组件），区别：1) 是整屏画面，要画满背景（或设 transparent: true 做透明叠加片段）；2) 所有可能要改的文字、数字、颜色、图片都做成 fields 参数——用户之后在工作台里选中这个片段就能改参数、一键重新渲染，不用再找你。同一个 name 再调用一次 = 重新生成并替换原来的片段（时间轴上的引用自动更新）；只改参数时可以不传 code。返回素材 id；传 place_at 会同时放到视频轨的这个时间点。',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string', description: '英文名（字母、数字、-），如 "intro-anim"；同名 = 重新生成替换' },
        code: { type: 'string', description: '完整的 .tsx 组件代码（第一次必填；只改参数重新渲染时可省略）' },
        props: { type: 'object', description: '参数值（覆盖 meta.fields 的默认值），image 类型填素材 id 或文件名' },
        seconds: { type: 'number', description: '片段时长（秒），默认用 meta.seconds' },
        transparent: { type: 'boolean', description: 'true = 透明背景（叠在其他画面上用），默认 false' },
        background: { type: 'string', description: '背景色（不透明时），默认用工程背景色' },
        place_at: { type: 'number', description: '同时放到时间轴的这个秒数（不透明的放视频轨；透明的放动效轨）' },
      },
      required: ['name'],
    },
  },
  {
    name: 'get_custom_effect',
    description: '读取一个已有自定义动效的源代码（修改它之前先读）。不传 name 时列出全部自定义动效和有错误的文件。',
    parameters: { type: 'object', properties: { name: { type: 'string', description: '自定义动效名，如 "news-card" 或 "c-news-card"' } }, required: [] },
  },
  {
    name: 'read_remotion_project',
    description:
      '读取用户电脑上一个 Remotion 工程（或单个组件文件）的源代码，用来把它「翻译」成工作台的时间轴：返回各个源文件的代码、素材文件路径。翻译方法：逐个场景把 Sequence 的 from / durationInFrames 换算成秒；能用动效库预设表达的用预设（文字、图表、图片卡、转场、镜头…）；库里没有的特殊效果用 write_custom_effect 把那段组件搬进来；素材用 import_media 的 path 导入。',
    parameters: { type: 'object', properties: { path: { type: 'string', description: 'Remotion 工程文件夹或 .tsx 文件的完整路径' } }, required: ['path'] },
  },
  {
    name: 'auto_sfx',
    description:
      '自动配音效：按时间轴上已有的画面（关键词弹出、图片卡飞入、章节目录、数字跳动、AI 对话框打字、评论卡、图表、重点放大、转场…）配上合适的音效，放到音效轨（sfx1 / sfx2），自动控制密度不扎堆。用了风格模板就传 template（模板里定义了这种风格的音效），之前自动加的音效会被替换，手动加的保留。动效基本做完后调用一次；之后改了画面可以再调用。想单独加某个音效就用 apply_patch：{"preset":"sfx-pop","at":秒}。',
    parameters: {
      type: 'object',
      properties: {
        template: { type: 'string', description: '风格模板 id（可选），如 "orange-sunset-pro"' },
        density: { type: 'string', enum: ['low', 'normal', 'high'], description: '音效密度：low 克制 / normal 适中（默认）/ high 热闹' },
        seed: { type: 'number', description: '换一个数字就换一组搭配（可选）' },
      },
      required: [],
    },
  },
  {
    name: 'review_edit',
    description:
      '剪辑师检查：扫描整个时间轴，列出剪辑问题（开头没钩子、画面空着或长时间不变、画面太挤、强调太密、聚焦模糊下面没内容、同一张图用太多次、图片太小、压到字幕区、没有章节提示、结尾空白…），每条带时间、片段 id 和修改建议。做完视频（或一大批修改）后必须调用，把「严重」的全部改掉、「建议」的尽量改，然后再调用一次确认。',
    parameters: { type: 'object', properties: {}, required: [] },
  },
  {
    name: 'render_still',
    description: '把时间轴上某几个时间点渲染成截图，用来检查动效的位置、大小和遮挡。一次最多 3 个时间点。',
    parameters: { type: 'object', properties: { seconds: { type: 'array', items: { type: 'number' }, description: '秒数列表，最多 3 个' } }, required: ['seconds'] },
  },
];

// ---------------- media search ----------------
const searchCache = new Map(); // result id -> { url, name, credit, kind }
let resultSeq = 0;

const getJson = async (url, headers = {}) => {
  const r = await fetch(url, { headers: { 'user-agent': UA, ...headers }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${new URL(url).hostname} 返回 ${r.status}`);
  return r.json();
};
const stripHtml = (s) => String(s ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const searchPexels = async (key, q, kind, n) => {
  if (kind === 'video') {
    const j = await getJson(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&per_page=${n}`, { authorization: key });
    return (j.videos ?? []).map((v) => {
      const files = (v.video_files ?? []).filter((f) => f.file_type === 'video/mp4' && f.width && f.width <= 1920).sort((a, b) => b.width - a.width);
      const f = files[0] ?? v.video_files?.[0];
      return f && { title: v.url?.split('/').filter(Boolean).pop()?.replace(/-\d+$/, '').replace(/-/g, ' ') ?? 'pexels video', url: f.link, thumb: v.image, kind: 'video', size: `${f.width}x${f.height}`, duration: v.duration, credit: { source: 'Pexels', author: v.user?.name, license: 'Pexels License（免费可商用，无需署名）', page: v.url } };
    });
  }
  const j = await getJson(`https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=${n}`, { authorization: key });
  return (j.photos ?? []).map((p) => ({ title: p.alt || 'pexels photo', url: p.src?.large2x ?? p.src?.original, thumb: p.src?.small ?? p.src?.medium, kind: 'photo', size: `${p.width}x${p.height}`, credit: { source: 'Pexels', author: p.photographer, license: 'Pexels License（免费可商用，无需署名）', page: p.url } }));
};

const searchPixabay = async (key, q, kind, n) => {
  const per = Math.max(3, n);
  if (kind === 'video') {
    const j = await getJson(`https://pixabay.com/api/videos/?key=${encodeURIComponent(key)}&q=${encodeURIComponent(q)}&per_page=${per}`);
    return (j.hits ?? []).slice(0, n).map((h) => {
      const v = h.videos?.large?.url ? h.videos.large : h.videos?.medium;
      return v?.url && { title: h.tags || 'pixabay video', url: v.url, thumb: h.videos?.tiny?.thumbnail ?? v.thumbnail, kind: 'video', size: `${v.width}x${v.height}`, duration: h.duration, credit: { source: 'Pixabay', author: h.user, license: 'Pixabay Content License（免费可商用）', page: h.pageURL } };
    });
  }
  const j = await getJson(`https://pixabay.com/api/?key=${encodeURIComponent(key)}&q=${encodeURIComponent(q)}&image_type=photo&per_page=${per}`);
  return (j.hits ?? []).slice(0, n).map((h) => ({ title: h.tags || 'pixabay photo', url: h.largeImageURL ?? h.webformatURL, thumb: h.previewURL ?? h.webformatURL, kind: 'photo', size: `${h.imageWidth}x${h.imageHeight}`, credit: { source: 'Pixabay', author: h.user, license: 'Pixabay Content License（免费可商用）', page: h.pageURL } }));
};

const searchWikimedia = async (q, kind, n) => {
  const filter = kind === 'video' ? 'filetype:video' : 'filetype:bitmap';
  const j = await getJson(
    `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=${n}&gsrsearch=${encodeURIComponent(`${q} ${filter}`)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1600`,
  );
  return Object.values(j.query?.pages ?? {})
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((pg) => {
      const ii = pg.imageinfo?.[0];
      if (!ii) return null;
      const meta = ii.extmetadata ?? {};
      return {
        title: String(pg.title ?? '').replace(/^File:/, ''),
        url: kind === 'video' ? ii.url : ii.thumburl ?? ii.url,
        thumb: ii.thumburl ? ii.thumburl.replace(/\/\d+px-/, '/330px-') : undefined,
        kind,
        size: `${ii.width}x${ii.height}`,
        credit: { source: 'Wikimedia Commons', author: stripHtml(meta.Artist?.value), license: stripHtml(meta.LicenseShortName?.value) || '见来源页面', page: ii.descriptionurl },
      };
    });
};

export const searchMedia = async ({ query, kind = 'photo', source = 'auto', count = 6 }) => {
  const q = String(query ?? '').trim();
  if (!q) throw new Error('缺少搜索词');
  const n = Math.min(8, Math.max(1, Number(count) || 6));
  const k = kind === 'video' ? 'video' : 'photo';
  const keys = readAiConfig().search ?? {};
  const order = source === 'auto' ? [keys.pexels && 'pexels', keys.pixabay && 'pixabay', 'wikimedia'].filter(Boolean) : [source];
  const errors = [];
  for (const s of order) {
    try {
      let rows = [];
      if (s === 'pexels') {
        if (!keys.pexels) throw new Error('没有设置 Pexels Key（在 AI 设置里填写）');
        rows = await searchPexels(keys.pexels, q, k, n);
      } else if (s === 'pixabay') {
        if (!keys.pixabay) throw new Error('没有设置 Pixabay Key（在 AI 设置里填写）');
        rows = await searchPixabay(keys.pixabay, q, k, n);
      } else rows = await searchWikimedia(q, k, n);
      rows = rows.filter((r) => r && r.url);
      if (!rows.length) {
        errors.push(`${s}：没有结果`);
        continue;
      }
      return rows.map((r) => {
        const id = `r${++resultSeq}`;
        searchCache.set(id, r);
        return { id, ...r };
      });
    } catch (e) {
      errors.push(`${s}：${e.message === 'fetch failed' ? '连不上（网络或地区限制）' : e.message}`);
    }
  }
  throw new Error('搜索失败：' + errors.join('；'));
};

// ---------------- media import ----------------
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'video/mp4': '.mp4', 'video/webm': '.webm', 'video/quicktime': '.mov', 'audio/mpeg': '.mp3', 'audio/wav': '.wav', 'audio/x-wav': '.wav', 'audio/mp4': '.m4a' };
const MAX_BYTES = 300 * 1024 * 1024;

const LOCAL_EXT = /^\.(jpe?g|png|webp|gif|svg|mp4|webm|mov|m4v|mp3|wav|m4a|aac|ogg|flac)$/i;
const importLocal = async (file, name) => {
  const f = path.resolve(String(file).replace(/^"|"$/g, ''));
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) throw new Error(`找不到文件：${f}`);
  const ext = path.extname(f).toLowerCase();
  if (!LOCAL_EXT.test(ext)) throw new Error(`不支持的文件类型 ${ext}（可用图片 / 视频 / 音频）`);
  if (fs.statSync(f).size > MAX_BYTES) throw new Error('文件太大（超过 300MB）');
  const dest = path.join(MEDIA, newId() + (ext === '.jpeg' ? '.jpg' : ext));
  fs.copyFileSync(f, dest);
  const asset = await ingest(dest, name ? (String(name).includes('.') ? String(name) : String(name) + ext) : path.basename(f));
  asset.credit = { source: '本机文件', page: f };
  const p = loadProject();
  p.media.push(asset);
  saveProject(p, 'import');
  return asset;
};

export const importMedia = async ({ result_id, url, name, credit, path: local }) => {
  if (local && !result_id && !url) return importLocal(local, name);
  let src = url;
  let cred = credit;
  let title = name;
  if (result_id) {
    const r = searchCache.get(String(result_id));
    if (!r) throw new Error(`找不到搜索结果 ${result_id}（结果只在本次运行中有效，请重新搜索）`);
    src = r.url;
    cred = r.credit;
    title ??= r.title;
  }
  if (!src || !/^https?:\/\//i.test(String(src))) throw new Error('需要 result_id 或 http/https 网址');
  const res = await fetch(src, { headers: { 'user-agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(120000) });
  if (!res.ok) throw new Error(`下载失败：${res.status}`);
  const type = String(res.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  const ext = EXT[type] ?? (path.extname(new URL(res.url).pathname).toLowerCase().match(/^\.(jpe?g|png|webp|gif|mp4|webm|mov|mp3|wav|m4a)$/)?.[0] ?? '');
  if (!ext) throw new Error(`不是图片/视频/音频文件（${type || '未知类型'}）`);
  const len = Number(res.headers.get('content-length') ?? 0);
  if (len > MAX_BYTES) throw new Error('文件太大（超过 300MB）');
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_BYTES) throw new Error('文件太大（超过 300MB）');
  const file = path.join(MEDIA, newId() + (ext === '.jpeg' ? '.jpg' : ext));
  fs.writeFileSync(file, buf);
  const baseName = String(title ?? path.basename(new URL(res.url).pathname) ?? 'download').replace(/[\\/:*?"<>|\r\n]/g, ' ').slice(0, 60).trim() || 'download';
  const asset = await ingest(file, baseName.includes('.') ? baseName : baseName + path.extname(file));
  asset.credit = cred ?? { source: new URL(res.url).hostname, page: String(src) };
  const p = loadProject();
  p.media.push(asset);
  saveProject(p, 'import');
  return asset;
};


// ---------------- Remotion project reader (for translating into the timeline) ----------------
const SRC_EXT = /\.(tsx|ts|jsx|js|mjs)$/i;
const SKIP_DIR = new Set(['node_modules', 'dist', 'build', 'out', '.git', '.next', '.cache', 'coverage']);
const ASSET_EXT = /\.(jpe?g|png|webp|gif|svg|mp4|webm|mov|mp3|wav|m4a|aac|ogg|ttf|otf|woff2?)$/i;
const FENCE = '```';
export const readRemotionProject = (p, limit = 90_000) => {
  const root = path.resolve(String(p ?? '').replace(/^"|"$/g, ''));
  if (!fs.existsSync(root)) throw new Error(`找不到：${root}`);
  if (fs.statSync(root).isFile()) {
    const code = fs.readFileSync(root, 'utf8');
    return `文件 ${root}\n\n${FENCE}tsx\n${code.slice(0, limit)}\n${FENCE}${code.length > limit ? '\n（太长，已截断）' : ''}`;
  }
  const files = [];
  const assets = [];
  const walk = (dir, depth = 0) => {
    if (depth > 8) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith('.') || SKIP_DIR.has(e.name)) continue;
      const f = path.join(dir, e.name);
      if (e.isDirectory()) walk(f, depth + 1);
      else if (SRC_EXT.test(e.name) && !e.name.endsWith('.d.ts')) files.push(f);
      else if (ASSET_EXT.test(e.name)) assets.push(f);
    }
  };
  walk(root);
  if (!files.length) throw new Error('这个文件夹里没有 .tsx / .ts / .jsx / .js 源代码');
  // Root / index / composition files first, config last
  const rank = (f) => (/Root\.(t|j)sx?$/.test(f) ? 0 : /index\.(t|j)sx?$/.test(f) ? 1 : /config/i.test(f) ? 9 : /[\\/]src[\\/]/.test(f) ? 2 : 5);
  files.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  const out = [`Remotion 工程：${root}\n`, `源文件 ${files.length} 个；素材文件 ${assets.length} 个\n`];
  const pkg = path.join(root, 'package.json');
  if (fs.existsSync(pkg)) {
    try {
      const j = JSON.parse(fs.readFileSync(pkg, 'utf8'));
      out.push('依赖：' + Object.keys({ ...j.dependencies }).join(', ') + '\n');
    } catch {}
  }
  if (assets.length) out.push('\n素材文件（用 import_media 的 path 导入）：\n' + assets.slice(0, 80).map((a) => '- ' + a).join('\n'));
  let used = out.join('\n').length;
  const skipped = [];
  for (const f of files) {
    const code = fs.readFileSync(f, 'utf8');
    const block = `\n\n### ${path.relative(root, f)}\n${FENCE}tsx\n${code}\n${FENCE}`;
    if (used + block.length > limit) {
      skipped.push(f);
      continue;
    }
    out.push(block);
    used += block.length;
  }
  if (skipped.length) out.push(`\n\n（内容太多，以下文件没有读入，需要时用 read_remotion_project 单独读：${skipped.join('、')}）`);
  return out.join('');
};


// ---------------- Remotion video clips (custom-effects/clips/*.tsx → video file in the media library) ----------------
const findMediaRef = (media, ref) => media.find((m) => m.id === ref) ?? media.find((m) => m.name === ref) ?? media.find((m) => m.name.replace(/\.[^.]+$/, '') === ref);

/**
 * Render a clip component into a video file and put it in the media library. When a clip made from
 * the same component (or the given mediaId) exists, it is re-rendered in place: same media id, so
 * timeline items keep pointing at it.
 */
export const makeVideoClip = async ({ type, props = {}, seconds, transparent, background, mediaId, name }, onProgress = () => {}) => {
  let meta = lastScan().effects.find((e) => e.type === type && e.kind === 'clip');
  if (!meta) meta = (await scanCustom()).effects.find((e) => e.type === type && e.kind === 'clip');
  if (!meta) throw new Error(`没有视频片段组件 ${type}（custom-effects/clips/ 里没有，或代码有错误）`);
  const p0 = loadProject();
  const existing = mediaId ? p0.media.find((m) => m.id === mediaId) : p0.media.find((m) => m.remotion?.type === type);
  const prev = existing?.remotion ?? {};
  const finalProps = { ...meta.defaults, ...(prev.props ?? {}), ...props };
  for (const f of meta.fields) {
    if (f.kind !== 'image' || !finalProps[f.key]) continue;
    const m = findMediaRef(p0.media, finalProps[f.key]);
    if (!m) throw new Error(`参数 ${f.key}：找不到素材「${finalProps[f.key]}」`);
    finalProps[f.key] = m.id;
  }
  const secs = Math.min(600, Math.max(0.5, Number(seconds ?? prev.seconds ?? meta.seconds) || meta.seconds));
  const alpha = transparent ?? prev.transparent ?? false;
  const bg = background ?? prev.background ?? p0.background ?? '#ffffff';
  const { width, height } = dims(p0);
  const id = existing?.id ?? newId();
  const file = path.join(MEDIA, `${id}-${Date.now().toString(36)}.${alpha ? 'webm' : 'mp4'}`);
  onProgress(0, `正在渲染视频片段「${meta.label}」…`);
  await renderClipFile({ type, props: finalProps, seconds: secs, fps: p0.fps, width, height, background: bg, transparent: alpha, media: p0.media }, file, (x) =>
    onProgress(x, `正在渲染视频片段「${meta.label}」… ${Math.round(x * 100)}%`),
  );
  const asset = await ingest(file, existing?.name ?? `${name || meta.label}.${alpha ? 'webm' : 'mp4'}`);
  asset.id = id;
  asset.credit = { source: 'Remotion 生成' };
  asset.remotion = { type, props: finalProps, seconds: secs, transparent: alpha, background: bg };
  // the render took a while: apply to the latest project, not the one read before rendering
  const p = loadProject();
  const fps = p.fps;
  const old = p.media.find((m) => m.id === id);
  if (old) {
    const oldFull = Math.round((old.duration || 0) * fps);
    const newFull = Math.round(asset.duration * fps);
    p.items = p.items.map((it) => {
      if (it.props?.mediaId !== id || !['clip', 'image'].includes(it.type)) return it;
      const trim = it.props.trimStart ?? 0;
      const wasFull = it.duration >= oldFull - trim - 1;
      const dur = Math.max(1, Math.min(wasFull ? newFull - trim : it.duration, newFull - trim));
      return { ...it, duration: dur };
    });
    p.media = p.media.map((m) => (m.id === id ? asset : m));
    if (old.src !== asset.src) {
      try {
        fs.rmSync(path.join(MEDIA, path.basename(String(old.src).split('?')[0])), { force: true });
      } catch {}
    }
  } else p.media.push(asset);
  saveProject(p, 'clip');
  return { asset, meta, created: !old };
};

// ---------------- AI image generation ----------------
export const IMAGE_GEN_DEFAULTS = {
  apimart: { name: 'APIMart（异步任务）', baseUrl: 'https://api.apimart.ai/v1', model: 'gpt-image-2.5-flare', keyUrl: 'https://apimart.ai' },
  openai: { name: 'OpenAI 兼容接口', baseUrl: 'https://api.openai.com/v1', model: '', keyUrl: '' },
};
export const imageGenConfig = () => {
  const c = readAiConfig().imageGen ?? {};
  const provider = c.provider in IMAGE_GEN_DEFAULTS ? c.provider : 'apimart';
  const d = IMAGE_GEN_DEFAULTS[provider];
  return { provider, baseUrl: (c.baseUrl || d.baseUrl).replace(/\/+$/, ''), model: c.model || d.model, quality: c.quality || 'medium', resolution: c.resolution || '2k', apiKey: c.apiKey || '' };
};

const ASPECT_PX = { '16:9': '1536x1024', '3:2': '1536x1024', '4:3': '1536x1024', '9:16': '1024x1536', '2:3': '1024x1536', '3:4': '1024x1536', '1:1': '1024x1024' };

const apiError = async (r) => {
  const t = await r.text().catch(() => '');
  let msg = t;
  try {
    const j = JSON.parse(t);
    msg = j.error?.message ?? j.message ?? t;
  } catch {}
  const hint = r.status === 401 ? '（Key 不对）' : r.status === 402 ? '（余额不足）' : r.status === 429 ? '（请求太频繁）' : '';
  return new Error(`生图接口返回 ${r.status}${hint}：${String(msg).slice(0, 300)}`);
};

/** save raw image bytes into the media library */
const saveImageBuffer = async (buf, ext, name, credit) => {
  const file = path.join(MEDIA, newId() + ext);
  fs.writeFileSync(file, buf);
  const asset = await ingest(file, name);
  asset.credit = credit;
  const p = loadProject();
  p.media.push(asset);
  saveProject(p, 'ai-image');
  return asset;
};

export const generateImage = async ({ prompt, aspect, name, quality }, onProgress = () => {}) => {
  const cfg = imageGenConfig();
  if (!cfg.apiKey) throw new Error('还没设置 AI 生图：在 AI 设置里填写生图服务的 Key');
  if (!cfg.model) throw new Error('还没设置生图模型');
  const text = String(prompt ?? '').trim();
  if (!text) throw new Error('缺少画面描述 prompt');
  const ratio = ASPECT_PX[aspect] ? aspect : loadProject().orientation === 'portrait' ? '9:16' : '16:9';
  const auth = { authorization: `Bearer ${cfg.apiKey}`, 'content-type': 'application/json' };
  const credit = { source: 'AI 生成', author: cfg.model, license: '用你自己的 API 生成', page: text.slice(0, 300) };
  const title = String(name || text.slice(0, 24)).replace(/[\\/:*?"<>|\r\n]/g, ' ').trim() + '.png';

  if (cfg.provider === 'apimart') {
    // async: submit a task, poll it, download the temporary URL
    const r = await fetch(`${cfg.baseUrl}/images/generations`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ model: cfg.model, prompt: text, size: ratio, resolution: cfg.resolution, quality: quality || cfg.quality, n: 1, output_format: 'png' }),
      signal: AbortSignal.timeout(60000),
    });
    if (!r.ok) throw await apiError(r);
    const j = await r.json();
    const taskId = (Array.isArray(j.data) ? j.data[0]?.task_id : j.data?.task_id) ?? j.task_id;
    if (!taskId) throw new Error('生图接口没有返回任务号：' + JSON.stringify(j).slice(0, 200));
    onProgress('图片生成中…');
    const t0 = Date.now();
    for (;;) {
      await new Promise((res) => setTimeout(res, 3000));
      const q = await fetch(`${cfg.baseUrl}/tasks/${encodeURIComponent(taskId)}?language=zh`, { headers: auth, signal: AbortSignal.timeout(30000) });
      if (!q.ok) throw await apiError(q);
      const qj = await q.json();
      const d = qj.data && typeof qj.data === 'object' && !Array.isArray(qj.data) ? qj.data : qj;
      if (d.status === 'completed') {
        const img = d.result?.images?.[0];
        const url = Array.isArray(img?.url) ? img.url[0] : img?.url;
        if (!url) throw new Error('生图完成但没有图片地址');
        const a = await importMedia({ url, name: title, credit });
        return a;
      }
      if (d.status === 'failed' || d.status === 'cancelled') throw new Error('生图失败：' + (d.error?.message ?? d.status));
      if (Date.now() - t0 > 300000) throw new Error('生图超过 5 分钟还没完成，请稍后再试');
      onProgress(`图片生成中…${d.progress != null ? ` ${d.progress}%` : ''}`);
    }
  }

  // OpenAI-compatible (synchronous): data[0].url or data[0].b64_json
  const r = await fetch(`${cfg.baseUrl}/images/generations`, {
    method: 'POST',
    headers: auth,
    body: JSON.stringify({ model: cfg.model, prompt: text, n: 1, size: ASPECT_PX[ratio] }),
    signal: AbortSignal.timeout(300000),
  });
  if (!r.ok) throw await apiError(r);
  const j = await r.json();
  const d = j.data?.[0] ?? {};
  if (d.b64_json) return saveImageBuffer(Buffer.from(d.b64_json, 'base64'), '.png', title, credit);
  if (d.url) return importMedia({ url: d.url, name: title, credit });
  throw new Error('生图接口没有返回图片：' + JSON.stringify(j).slice(0, 200));
};

// ---------------- transcription ----------------
export const transcribeMedia = async ({ media, model }, onProgress = () => {}) => {
  const p = loadProject();
  const m = p.media.find((x) => x.id === media) ?? p.media.find((x) => x.name === media) ?? p.media.find((x) => x.name.replace(/\.[^.]+$/, '') === media);
  if (!m) throw new Error(`找不到素材 "${media}"。可用：${p.media.map((x) => `${x.id}=${x.name}`).join('，') || '无'}`);
  if (m.kind === 'image') throw new Error('图片没有声音，不能识别');
  if (m.kind === 'video' && Array.isArray(m.peaks) && m.peaks.length === 0) throw new Error('这个视频没有声音轨道');
  const file = path.join(MEDIA, path.basename(m.src));
  const { lines, words } = await transcribe(file, { model: model === 'medium' ? 'medium' : 'small', maxChars: 16 }, onProgress);
  saveWords(m.id, words);
  const fresh = loadProject();
  const r = placeSubtitles(fresh, m.id, lines);
  saveProject(r.project, 'transcribe');
  return { media: m, ...r };
};

// ---------------- dispatcher ----------------
/**
 * Run one tool. Returns { text, images?: [{mime, data}], isError?, summary, changed? }.
 * ctx: { vision: boolean, renderStills?(project, secs), onProgress?(msg) }
 */
export const runTool = async (name, args, ctx = {}) => {
  try {
    switch (name) {
      case 'get_project':
        return { text: projectSummary(loadProject()), summary: '查看工程' };

      case 'get_preset_defaults': {
        const ids = Array.isArray(args.presets) ? args.presets.map(String) : [];
        const out = ids.map((id) => {
          const p = PRESETS.find((x) => x.id === id);
          return p ? `${id}（${p.label}，type=${p.type}，默认 ${p.seconds} 秒）：${JSON.stringify(p.props)}` : `${id}：没有这个预设`;
        });
        return { text: out.join('\n') || '没有指定预设', summary: `查看预设 ${ids.join('、')}` };
      }

      case 'transcribe_media': {
        ctx.onProgress?.('正在识别口播（第一次会加载模型，稍等）…');
        let last = '';
        const r = await transcribeMedia(args, (m) => {
          if (m.message && m.message !== last) ctx.onProgress?.((last = m.message));
        });
        const lines = r.subs.map((s) => `${(s.start / r.project.fps).toFixed(2)}–${((s.start + s.duration) / r.project.fps).toFixed(2)}s ${s.props.text}`);
        return {
          text: `识别完成：「${r.media.name}」共 ${r.count} 条字幕，已写入字幕轨${r.onTimeline ? '' : '（素材还不在时间轴上，字幕从 0 秒开始放；建议先把素材放上时间轴再识别）'}。需要精确到字时用 get_words。\n${lines.join('\n')}`,
          summary: `识别口播：${r.count} 条字幕`,
          changed: true,
        };
      }

      case 'get_words': {
        const from = Number.isFinite(Number(args.from)) ? Number(args.from) : 0;
        const to = Number.isFinite(Number(args.to)) ? Number(args.to) : Infinity;
        const words = timelineWords(loadProject(), from, to);
        if (!words.length) return { text: '没有逐字时间戳。先用 transcribe_media 识别口播；或者直接用 get_project 里的字幕时间。', summary: '查看逐字时间（无）' };
        return { text: words.map((w) => `${w.t.toFixed(2)} ${w.text}`).join('\n'), summary: `查看逐字时间（${words.length} 个字词）` };
      }

      case 'apply_patch': {
        let patch;
        try {
          patch = typeof args.patch_json === 'string' ? JSON.parse(args.patch_json) : args.patch_json ?? args.patch;
        } catch {
          try {
            patch = extractJson(String(args.patch_json));
          } catch (e) {
            return { text: 'patch_json 不是合法的 JSON：' + e.message, isError: true, summary: '修改时间轴（JSON 格式错误）' };
          }
        }
        if (!patch || typeof patch !== 'object') return { text: '缺少 patch_json', isError: true, summary: '修改时间轴（缺少参数）' };
        const r = applyPatch(loadProject(), patch);
        const head = `新增 ${r.added.length}（id：${r.added.join(', ') || '—'}）· 修改 ${r.updated.length} · 删除 ${r.removed.length}`;
        const notes = [...r.errors.map((e) => '错误：' + e), ...r.warnings.map((w) => '提示：' + w)].join('\n');
        if (r.errors.length) return { text: `${head}\n有 ${r.errors.length} 个错误，没有写入：\n${notes}`, isError: true, summary: `修改时间轴失败（${r.errors.length} 个错误，AI 会修正）` };
        if (args.dry_run) return { text: `校验通过（未写入）。${head}${notes ? '\n' + notes : ''}`, summary: '校验修改' };
        saveProject(r.project, 'ai');
        return { text: `已写入。${head}${notes ? '\n' + notes : ''}`, summary: `修改时间轴：新增 ${r.added.length} · 修改 ${r.updated.length} · 删除 ${r.removed.length}`, changed: true };
      }

      case 'search_media': {
        const rows = await searchMedia(args);
        const text = rows
          .map((r) => `${r.id}｜${r.kind === 'video' ? '视频' : '图片'}｜${r.title}｜${r.size}${r.duration ? `｜${r.duration}秒` : ''}｜来源 ${r.credit.source}，作者 ${r.credit.author || '未知'}，许可 ${r.credit.license}`)
          .join('\n');
        const images = ctx.vision ? await thumbs(rows) : [];
        return { text: `找到 ${rows.length} 个结果${images.length ? '（缩略图按顺序附上）' : ''}：\n${text}`, images, summary: `搜索素材「${args.query}」：${rows.length} 个结果` };
      }

      case 'import_media': {
        const a = await importMedia(args);
        return {
          text: `已导入素材 id=${a.id}「${a.name}」，${a.kind}${a.duration ? ` ${a.duration.toFixed(1)}秒` : ''}${a.width ? ` ${a.width}x${a.height}` : ''}。来源：${a.credit?.source ?? ''} ${a.credit?.license ?? ''}`,
          summary: `导入素材「${a.name}」`,
          changed: true,
        };
      }

      case 'list_templates': {
        const list = listTemplates();
        return {
          text: list.length ? list.map((t) => `${t.id}｜${t.name}｜${t.category}｜${t.description}${t.source ? `｜来源：${t.source}` : ''}`).join('\n') + '\n用 get_template 读取完整说明。' : '还没有风格模板。',
          summary: '查看风格模板',
        };
      }

      case 'get_template': {
        const t = getTemplate(String(args.id ?? ''));
        if (!t) return { text: `没有模板「${args.id}」。可用：${listTemplates().map((x) => x.id).join('、') || '无'}`, isError: true, summary: '读取模板（不存在）' };
        return { text: templatePrompt(t), summary: `读取风格模板「${t.name}」` };
      }

      case 'generate_image': {
        ctx.onProgress?.('正在用 AI 生成图片（约几十秒）…');
        const a = await generateImage(args, (m) => ctx.onProgress?.(m));
        return {
          text: `已生成并导入素材 id=${a.id}「${a.name}」${a.width ? ` ${a.width}x${a.height}` : ''}。用 apply_patch 放上时间轴（type "image"，props.mediaId 填这个 id）。`,
          summary: `AI 生成图片「${a.name}」`,
          changed: true,
        };
      }

      case 'write_custom_effect': {
        try {
          const r = await writeCustomEffect(args.name, args.code);
          const m = r.meta;
          const fields = m.fields.map((f) => `${f.key}（${f.label}，${f.kind}，默认 ${JSON.stringify(m.defaults[f.key])}）`).join('；') || '无';
          return {
            text: `${r.created ? '已新建' : '已更新'}自定义动效「${m.label}」，预设 id = "${m.type}"，默认 ${m.seconds} 秒。参数：${fields}。另外自动有 x、y（位置 %，50 = 居中）、scale（缩放）、opacity。\n放上时间轴：apply_patch {"items":[{"preset":"${m.type}","at":秒,"props":{…}}]}${r.created ? '' : '（时间轴上已有的这个动效会自动用新代码）'}，然后 render_still 检查画面。`,
            summary: `${r.created ? '新建' : '更新'}自定义动效「${m.label}」`,
            changed: true,
          };
        } catch (e) {
          return { text: `没有写入，代码有问题：${e.message}\n请修改后再调用 write_custom_effect。`, isError: true, summary: '写自定义动效（有错误，AI 会修正）' };
        }
      }

      case 'make_video_clip': {
        let meta;
        if (args.code) {
          try {
            meta = (await writeCustomEffect(args.name, args.code, 'clip')).meta;
          } catch (e) {
            return { text: `没有渲染，代码有问题：${e.message}\n请修改后再调用 make_video_clip。`, isError: true, summary: '做视频片段（代码有错误，AI 会修正）' };
          }
        }
        const type = 'v-' + String(args.name ?? '').replace(/^[cv]-/, '').replace(/\.(tsx|jsx)$/i, '').trim();
        const r = await makeVideoClip({ type, props: args.props ?? {}, seconds: args.seconds, transparent: args.transparent, background: args.background }, (_x, msg) => ctx.onProgress?.(msg));
        meta = r.meta;
        let placed = '';
        if (Number.isFinite(Number(args.place_at))) {
          const item = r.asset.remotion.transparent
            ? { preset: 'img-full', at: Number(args.place_at), dur: r.asset.duration, props: { mediaId: r.asset.id, kenBurns: 0, enter: 'none', exit: 'none' } }
            : { type: 'clip', media: r.asset.id, at: Number(args.place_at) };
          const pr = applyPatch(loadProject(), { items: [item] });
          if (pr.errors.length) placed = `\n放上时间轴失败：${pr.errors.join('；')}`;
          else {
            saveProject(pr.project, 'ai');
            placed = `\n已放到时间轴 ${Number(args.place_at).toFixed(2)} 秒（片段 id：${pr.added.join(', ')}）。`;
          }
        }
        const fields = meta.fields.map((f) => `${f.key}=${JSON.stringify(r.asset.remotion.props[f.key])}`).join('，') || '无';
        return {
          text: `${r.created ? '已生成' : '已重新生成'}视频片段「${r.asset.name}」：素材 id=${r.asset.id}，${r.asset.duration.toFixed(1)} 秒，${r.asset.width}x${r.asset.height}${r.asset.remotion.transparent ? '，透明背景' : ''}。参数：${fields}。${r.created ? '' : '时间轴上用到它的地方已自动更新。'}${placed}\n放上时间轴：视频轨 {"type":"clip","media":"${r.asset.id}","at":秒}${r.asset.remotion.transparent ? '；透明片段放动效轨 {"type":"image","at":秒,"props":{"mediaId":"' + r.asset.id + '","w":100}}' : ''}。用户选中它就能在右侧改参数、重新渲染。`,
          summary: `${r.created ? '生成' : '重新生成'}视频片段「${r.asset.name}」`,
          changed: true,
        };
      }

      case 'get_custom_effect': {
        if (!args.name) {
          const r = lastScan().at ? lastScan() : await scanCustom();
          const list = r.effects.map((e) => `${e.type}｜${e.label}｜${e.file}｜参数：${e.fields.map((f) => f.key).join(', ') || '无'}`).join('\n');
          const errs = r.errors.map((e) => `${e.file}：${e.message}`).join('\n');
          return { text: `自定义动效 ${r.effects.length} 个：\n${list || '（还没有）'}${errs ? `\n\n有错误、没有加载的文件：\n${errs}` : ''}`, summary: '查看自定义动效' };
        }
        const src = readCustomSource(args.name);
        if (!src) return { text: `没有自定义动效「${args.name}」`, isError: true, summary: '读取自定义动效（不存在）' };
        return { text: `custom-effects/${src.file}：\n${FENCE}tsx\n${src.code}\n${FENCE}`, summary: `读取自定义动效 ${src.file}` };
      }

      case 'read_remotion_project': {
        const text = readRemotionProject(args.path);
        return { text, summary: `读取 Remotion 工程 ${path.basename(String(args.path ?? ''))}` };
      }

      case 'auto_sfx': {
        const { getTemplate } = await import('./templates.mjs');
        const t = args.template ? getTemplate(String(args.template)) : null;
        const p = loadProject();
        const r = autoSfx(p, t?.sfx ?? {}, { density: args.density, seed: args.seed });
        saveProject({ ...p, items: r.items }, 'sfx');
        const used = {};
        for (const it of r.items) if (it.type === 'sfx' && it.props.auto) used[it.props.sound] = (used[it.props.sound] ?? 0) + 1;
        const list = Object.entries(used).map(([k, n]) => `${SFX.find((s) => s.id === k)?.label ?? k}×${n}`).join('、');
        return { text: `已自动配音效 ${r.count} 个，用了 ${r.variety} 种声音${r.top ? `（最多的「${r.top.sound}」${r.top.n} 次）` : ''}${t ? `，按模板「${t.name}」` : ''}${r.removed ? `，替换了之前自动加的 ${r.removed} 个` : ''}：${list || '没有合适的画面'}。音效跟着画面的动作和文字内容选，连续的同类画面会做成音调递进，重要时刻前有蓄力。`, summary: `自动配音效：${r.count} 个，${r.variety} 种声音`, changed: true };
      }

      case 'review_edit': {
        const r = reviewProject(loadProject());
        const severe = r.issues.filter((i) => i.level === 'severe').length;
        return { text: formatReview(r), summary: r.issues.length ? `剪辑师检查：${severe} 个严重、${r.issues.length - severe} 个建议` : '剪辑师检查：没有问题' };
      }

      case 'render_still': {
        if (!ctx.vision || !ctx.renderStills) return { text: '当前模型不能看图，不支持截图检查。', isError: true, summary: '截图（当前模型不支持）' };
        const secs = (Array.isArray(args.seconds) ? args.seconds : [args.seconds]).map(Number).filter((n) => Number.isFinite(n) && n >= 0).slice(0, 3);
        if (!secs.length) return { text: 'seconds 需要是秒数列表', isError: true, summary: '截图（参数错误）' };
        const images = await ctx.renderStills(loadProject(), secs);
        return { text: `已截图：${secs.map((s) => s.toFixed(2) + ' 秒').join('、')}（图片按顺序附上，尺寸为原画面的一半）`, images, summary: `截图检查 ${secs.map((s) => s.toFixed(1) + 's').join('、')}` };
      }
    }
    return { text: `没有工具 ${name}`, isError: true, summary: `未知工具 ${name}` };
  } catch (e) {
    return { text: `工具出错：${e?.message ?? e}`, isError: true, summary: `${name} 出错：${String(e?.message ?? e).slice(0, 60)}` };
  }
};

/** small thumbnails of the results for vision models */
const thumbs = async (rows) => {
  const out = [];
  for (const r of rows.slice(0, 6)) {
    const u = r.thumb ?? (r.kind === 'photo' ? r.url : null);
    if (!u) continue;
    try {
      const res = await fetch(u, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(15000) });
      const type = String(res.headers.get('content-type') ?? '').split(';')[0];
      if (!res.ok || !/^image\/(jpeg|png|webp|gif)$/.test(type)) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 600_000) continue;
      out.push({ mime: type, data: buf.toString('base64') });
    } catch {}
  }
  return out;
};
