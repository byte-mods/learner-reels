// Turns the authored modules in content/ into JSON files in assets/course/.
// The Flutter app and the Remotion video renderer both read those JSON files.
// Run with: node content/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '../assets/course');
fs.mkdirSync(outDir, {recursive: true});

const moduleFiles = fs.readdirSync(here).filter((f) => /^m\d+\.mjs$|^unity\.mjs$|^unreal\.mjs$/.test(f)).sort(byOrder);
const feed = (await import(pathToFileURL(path.join(here, 'feed.mjs')).href)).default;
const deep = {
  ...(await import(pathToFileURL(path.join(here, 'deep1.mjs')).href)).default,
  ...(await import(pathToFileURL(path.join(here, 'deep2.mjs')).href)).default,
  ...(await import(pathToFileURL(path.join(here, 'deep3.mjs')).href)).default,
};
const index = [];
const seen = new Set();

for (const file of moduleFiles) {
  const mod = (await import(pathToFileURL(path.join(here, file)).href)).default;
  for (const t of mod.topics) {
    if (seen.has(t.id)) throw new Error(`duplicate topic id ${t.id}`);
    seen.add(t.id);
    const card = feed[t.id];
    if (!card) throw new Error(`${t.id} has no hook/notes in content/feed.mjs`);
    if (!card.hook || card.notes.length < 2) throw new Error(`${t.id} needs a hook and at least 2 notes`);
    if (!deep[t.id]) throw new Error(`${t.id} has no deep dive in content/deep*.mjs`);
    t.lesson = [...t.lesson, ...deep[t.id]];
    t.hook = card.hook;
    t.notes = card.notes;
    if (t.quiz.length < 3) throw new Error(`${t.id} needs at least 3 quiz questions`);
    for (const qq of t.quiz) {
      if (qq.answerIndex < 0 || qq.answerIndex >= qq.options.length) throw new Error(`bad answer in ${t.id}`);
    }
  }
  const out = `${mod.id}.json`;
  fs.writeFileSync(path.join(outDir, out), JSON.stringify(mod, null, 2));
  index.push(out);
}
fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify({modules: index}, null, 2));
for (const id of Object.keys(feed)) if (!seen.has(id)) throw new Error(`feed.mjs has unknown topic ${id}`);
console.log(`Wrote ${index.length} modules, ${seen.size} topics.`);

function byOrder(a, b) {
  const rank = (f) => (f.startsWith('m') ? Number(f.slice(1).split('.')[0]) : f === 'unity.mjs' ? 100 : 200);
  return rank(a) - rank(b);
}
