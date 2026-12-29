// Renders one MP4 per topic into ../assets/videos so the Flutter app can play them offline.
// Usage: npm run render
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '../assets/videos');
fs.mkdirSync(outDir, {recursive: true});

// Read every topic (and its video script) from the same JSON the app uses.
const courseDir = path.resolve(here, '../assets/course');
const index = JSON.parse(fs.readFileSync(path.join(courseDir, 'index.json'), 'utf8'));
const topics = index.modules.flatMap((file) => {
  const mod = JSON.parse(fs.readFileSync(path.join(courseDir, file), 'utf8'));
  return mod.topics.map((t) => ({
    id: t.id,
    title: t.title,
    summary: t.summary,
    points: t.video?.points ?? [],
    code: t.video?.code ?? '',
    formula: t.video?.formula ?? '',
  }));
});
const only = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const toRender = only ? topics.filter((t) => only.has(t.id)) : topics;
console.log(`Rendering ${toRender.length} of ${topics.length} topics`);

// Uses the Chrome already installed on this Mac (Remotion's own browser download can fail).
const browserExecutable = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const serveUrl = await bundle({entryPoint: path.resolve(here, 'src/index.ts')});

for (const t of toRender) {
  const inputProps = {title: t.title, summary: t.summary, points: t.points, code: t.code, formula: t.formula};
  const composition = await selectComposition({serveUrl, id: 'Explainer', inputProps, browserExecutable});
  const outputLocation = path.join(outDir, `${t.id}.mp4`);
  console.log(`Rendering ${t.id} -> ${outputLocation}`);
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    outputLocation,
    inputProps,
    browserExecutable,
  });
}
console.log('All videos rendered.');
