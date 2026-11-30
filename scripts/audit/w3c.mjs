#!/usr/bin/env node
// W3C Nu HTML Checker (vnu-jar, local) over a directory of saved HTML pages.
// Usage: node scripts/audit/w3c.mjs <html_dir> <out.json>
// Output: { tool, version, date, pages: { file: { errors:[...], warnings:[...] } } }
import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const vnuJar = require.resolve('vnu-jar/build/dist/vnu.jar');
const version = require('vnu-jar/package.json').version;
const [dir, out] = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => f.endsWith('.html')).sort().map((f) => path.join(dir, f));

let raw;
try {
  raw = execFileSync('java', ['-jar', vnuJar, '--format', 'json', '--exit-zero-always', ...files], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28,
  });
} catch (e) {
  raw = e.stderr || e.stdout;
}
// vnu writes its JSON report to stderr; execFileSync returns stdout. Re-run capturing stderr.
if (!raw || !raw.trim().startsWith('{')) {
  const { spawnSync } = await import('node:child_process');
  const r = spawnSync('java', ['-jar', vnuJar, '--format', 'json', '--exit-zero-always', ...files], {
    encoding: 'utf8', maxBuffer: 1 << 28,
  });
  raw = r.stderr.slice(r.stderr.indexOf('{'));
}
const data = JSON.parse(raw);
const pages = {};
for (const f of files) pages[path.basename(f)] = { errors: [], warnings: [] };
for (const m of data.messages) {
  const p = pages[path.basename(decodeURIComponent(m.url || '').replace('file:', ''))];
  if (!p) continue;
  const item = { line: m.lastLine, message: m.message, extract: (m.extract || '').slice(0, 160) };
  if (m.type === 'error' || m.subType === 'fatal') p.errors.push(item);
  else p.warnings.push(item);
}
writeFileSync(out, JSON.stringify({ tool: 'vnu-jar (W3C Nu HTML Checker)', version, date: new Date().toISOString(), pages }, null, 1));
const errs = Object.values(pages).reduce((a, p) => a + p.errors.length, 0);
const bad = Object.values(pages).filter((p) => p.errors.length).length;
console.log(`${files.length} pages, ${errs} errors, ${files.length - bad} pages with zero errors`);
