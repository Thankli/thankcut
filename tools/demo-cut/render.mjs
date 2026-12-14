// node tools/demo-cut/render.mjs <folder containing screen-hi.mp4> <out.mp4>
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [publicDir, out] = process.argv.slice(2);
const here = path.dirname(fileURLToPath(import.meta.url));
const { bundle } = await import('@remotion/bundler');
const { selectComposition, renderMedia } = await import('@remotion/renderer');
const serveUrl = await bundle({ entryPoint: path.join(here, 'index.tsx'), publicDir: path.resolve(publicDir) });
const composition = await selectComposition({ serveUrl, id: 'DemoCut' });
let last = -1;
await renderMedia({
  composition,
  serveUrl,
  codec: 'h264',
  crf: 17,
  pixelFormat: 'yuv420p',
  outputLocation: out,
  muted: true,
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 10);
    if (p !== last) process.stdout.write(`${(last = p) * 10}% `);
  },
});
console.log(`\ndone: ${out} (${(composition.durationInFrames / composition.fps).toFixed(1)} s)`);
