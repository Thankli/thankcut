#!/usr/bin/env node
// Import the film styles of Lemo-Opuscar (https://github.com/lemomo-ai/lemo-opuscar, by LemoLab / Lemomo)
// as workbench style templates, each with a preview image and a source credit.
//
//   node scripts/import-lemo.mjs <path to a local clone of lemo-opuscar>
//
// Licence of the source: code and docs (the STYLE.md prompts) MIT; demo films and stills (poster.jpg)
// CC BY 4.0 — credit LemoLab with a link to the repository and say what was changed. Re-run any time
// to pick up new styles; files are overwritten, nothing else in templates/ is touched.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.resolve(process.argv[2] || path.join(ROOT, '..', 'lemo-opuscar'));
const STYLES = path.join(SRC, 'styles');
const OUT = path.join(ROOT, 'templates', 'lemo');
const PREV = path.join(ROOT, 'templates', 'previews');
const REPO = 'https://github.com/lemomo-ai/lemo-opuscar';
const GALLERY = 'https://lemomo-ai.github.io/lemo-opuscar/';

if (!fs.existsSync(STYLES)) {
  console.error(`找不到 ${STYLES}（参数填 lemo-opuscar 文件夹路径）`);
  process.exit(1);
}
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(PREV, { recursive: true });

const one = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const ffmpeg = (args) => spawnSync('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: 'pipe' }).status === 0;

const adapter = (j, slug) => `## 在动效工作台里怎么用这个风格（工作台加的说明）

这是 Lemo-Opuscar 的一种**影片画风**。原项目用网页 canvas / WebGL 逐帧画出整支短片；在工作台里这样实现：

1. **口播和字幕照常**：录音放音频轨、transcribe_media 识别字幕；字幕的样式尽量按下方「Type & subtitles」一节调（settings.subtitleStyle，或做成风格化字幕的视频片段）。原文里关于配音（Voice / TTS）和配乐的部分可以忽略，除非用户要求。
2. **画面用「视频片段」做**：按口播分段（每段 3~15 秒），每段用 make_video_clip 写一个整屏 Remotion 组件，严格按下面原文的材质、配色、构图、运动规则来画（可以在组件里用 <canvas> + useCurrentFrame 逐帧绘制、用 SVG、用 CSS），放到视频轨对应时间（place_at）。同一种笔触 / 纸张 / 网格等通用画法写进 custom-effects/clips/ 里 \`_\` 开头的辅助文件反复用，保证整支片子统一。
3. **要跟着口播随时调的元素**（关键词、数字、标注）用这个风格的配色和字体，做成自定义动效（write_custom_effect）或用动效库预设并改颜色，叠在视频片段上面。
4. 所有文字、数字、颜色都做成参数（fields），方便用户在工作台里改完重新渲染。
5. 声音：动效做完后调用 auto_sfx 自动配音效；这个风格偏安静（手绘、水墨、纸艺、复古等）就把音效音量降到 0.3~0.5、少用重击类；原文里写的音乐氛围可以作为选背景音乐的参考，素材库里有合适的音乐再放到音乐轨。
6. 原文提到的参考作品只借鉴「语法」，不要复制其中的角色、构图和音乐；原文里的 demo 题材只是示例，按用户自己的口播内容来做。

> 来源：本风格说明来自 **Lemo-Opuscar**（LemoLab · Lemomo）${REPO} ，第 ${one(j.num)} 号风格「${one(j.en)} / ${one(j.cn)}」，原文以 MIT 许可发布；预览图取自其示范短片 *${one(j.film)}*（CC BY 4.0，© LemoLab，已缩小尺寸）。在线预览：${GALLERY}

---

## 风格原文（Lemo-Opuscar · styles/${slug}/STYLE.md，未改动）

`;

// gallery order, from the style index (styles/README.md lists the folders category by category)
const indexMd = fs.existsSync(path.join(STYLES, 'README.md')) ? fs.readFileSync(path.join(STYLES, 'README.md'), 'utf8') : '';
const order = [...indexMd.matchAll(/\[`([a-z0-9-]+)`\]/g)].map((m) => m[1]);

let n = 0;
const skipped = [];
for (const slug of fs.readdirSync(STYLES).sort()) {
  const dir = path.join(STYLES, slug);
  const styleMd = path.join(dir, 'STYLE.md');
  const meta = path.join(dir, 'style.json');
  if (slug.startsWith('_') || !fs.existsSync(styleMd) || !fs.existsSync(meta)) {
    if (fs.statSync(dir).isDirectory()) skipped.push(slug);
    continue;
  }
  const j = JSON.parse(fs.readFileSync(meta, 'utf8'));
  const id = `lemo-${slug}`;
  // preview: the style's poster, scaled down to 640 px wide
  let preview = '';
  const poster = path.join(dir, 'poster.jpg');
  if (fs.existsSync(poster)) {
    const dst = path.join(PREV, `${id}.jpg`);
    if (ffmpeg(['-i', poster, '-vf', 'scale=640:-2', '-q:v', '4', dst]) || (fs.copyFileSync(poster, dst), true)) preview = `previews/${id}.jpg`;
  }
  const head = [
    '---',
    `id: ${id}`,
    `name: ${one(j.cn)} · ${one(j.en)}`,
    `description: ${one(j.line_cn || j.line)}`,
    `category: ${one(j.category_cn)} · ${one(j.category_en)}`,
    `preview: ${preview}`,
    `source: Lemo-Opuscar · LemoLab（Lemomo）`,
    `sourceUrl: ${REPO}`,
    `license: 说明文字 MIT；预览图 CC BY 4.0（© LemoLab，已缩小）`,
    `uses: ${(j.uses ?? []).map(one).join('、')}`,
    `order: ${order.includes(slug) ? 100 + order.indexOf(slug) : 999}`,
    '---',
    '',
    `# 风格模板：${one(j.cn)} · ${one(j.en)}`,
    '',
    `> ${one(j.line_cn)}`,
    `> ${one(j.line)}`,
    '',
  ].join('\n');
  const body = fs.readFileSync(styleMd, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
  fs.writeFileSync(path.join(OUT, `${slug}.md`), head + adapter(j, slug) + body.trim() + '\n', 'utf8');
  n++;
}

// keep the credit next to the files too
fs.writeFileSync(
  path.join(OUT, 'CREDITS.md'),
  `# 来源与许可 · Credits

templates/lemo/ 里的风格模板和 templates/previews/lemo-*.jpg 预览图来自：

- **Lemo-Opuscar** — LemoLab（Lemomo，https://github.com/lemomo-ai），${REPO} ，在线画廊 ${GALLERY}
- 风格说明（styles/*/STYLE.md）：MIT License，Copyright (c) 2026 LemoLab。本工作台在每个模板前面加了一段「在动效工作台里怎么用」的中文说明，原文未改动。
- 预览图（styles/*/poster.jpg，示范短片的截图）：CC BY 4.0（https://creativecommons.org/licenses/by/4.0/），© LemoLab。改动：缩小到 640 像素宽。部分示范短片使用了第三方素材，这些素材保留各自的许可（见原项目各 demo 的 CREDITS）。

由 scripts/import-lemo.mjs 生成，${new Date().toISOString().slice(0, 10)}。
`,
  'utf8',
);
console.log(`✔ 导入 ${n} 个 Lemo-Opuscar 风格到 templates/lemo/，预览图在 templates/previews/`);
if (skipped.length) console.log(`  跳过：${skipped.join(', ')}`);
