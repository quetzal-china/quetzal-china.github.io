// Optional preflight for the public static site. No network or browser needed.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
global.window = {};
require('../game/maps.js');
require('../works.js');
require('../content.js');
require('../content-model.js');
const { Content: content, portfolioContent: source } = window;
const list = (values) => (Array.isArray(values) ? values : []);
const records = new Set();
const repos = new Set();
for (const p of list(source.projects)) {
  assert(content.text(p.name) || p.repo, 'Missing project name or repository');
  if (p.url) assert(content.url(p.url), 'Invalid project URL');
  if (p.repo) {
    assert(!repos.has(p.repo), 'Duplicate repository ' + p.repo);
    repos.add(p.repo);
    assert(/^[\w.-]+\/[\w.-]+$/.test(p.repo), 'Check repository slug ' + p.repo);
  }
  if (p.island) assert(content.name(p.island), 'Unknown island ' + p.island);
  if (source.collection?.style === 'stamps') {
    assert(Number.isSafeInteger(p.stars) && p.stars >= 0, 'Missing repository stars');
    assert(content.text(p.story), 'Missing story for ' + p.repo);
  }
}
for (const l of list(source.letters)) {
  const key = l.repo + '#' + l.number;
  assert(!records.has(key), 'Duplicate PR ' + key);
  records.add(key);
  assert(repos.has(l.repo), 'Unknown repository ' + key);
  assert(Number.isSafeInteger(l.number) && l.number > 0);
  assert(Number.isFinite(Date.parse(l.sent)), 'Invalid creation date ' + key);
  assert(!l.merged || !l.closed, 'Ambiguous status ' + key);
  for (const k of ['reply', 'merged', 'closed'])
    if (l[k]) assert(Date.parse(l[k]) >= Date.parse(l.sent), 'Check ' + k + ' for ' + key);
}
for (const p of content.projects) {
  if (source.collection?.style === 'stamps')
    assert(p.own || p.merged.length || p.pending.length, 'No project status ' + p.repo);
  if (!content.connectGame) assert(!p.island);
}
for (const entry of list(source.identity?.contacts)) assert(content.url(entry.url), 'Invalid contact link');
const htmlFile = path.join(root, 'index.html');
const html = fs.readFileSync(htmlFile, 'utf8');
for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (!ref.includes(':')) assert(fs.existsSync(path.join(root, ref.split('?')[0])), 'Missing ' + ref);
}

// Social cards often read raw HTML without running scripts.
const { title, description, image } = content.landing('zh');
const esc = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const desc = description || '一段从风铃港出发的像素冒险。探索群岛、解开机关、点亮灯塔。';
const preview = html
  .replace(/<title>.*?<\/title>/, () => '<title>' + esc(title) + '</title>')
  .replace(
    /(<meta (?:name="description"|property="og:description") content=")[^"]*/g,
    (_, prefix) => prefix + esc(desc),
  )
  .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix) => prefix + esc(title))
  .replace(
    /(<meta property="og:image" content=")[^"]*/,
    (_, prefix) => prefix + esc(image || 'assets/art/day.webp'),
  );
if (process.argv.includes('--sync-meta')) fs.writeFileSync(htmlFile, preview);
else assert(preview === html, 'Refresh share metadata with node tools/verify-content.cjs --sync-meta');
console.log(
  'OK',
  content.projects.length,
  'projects,',
  records.size,
  'pull requests,',
  content.mail.length,
  'events.',
);
