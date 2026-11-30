// Compares the reproduced WordPress search ordering with result lists captured
// from the live WordPress site (docs/audit/search-truth.txt).
import fs from 'node:fs';
import { search } from '../../src/lib/search.js';

const truth = fs.readFileSync('docs/audit/search-truth.txt', 'utf8').trim().split('\n').map((l) => {
  const [q, ids] = l.split(' => ');
  return [q, ids.split(',').filter((x) => x && x !== '0')];
});
let fail = 0;
for (const [q, want] of truth) {
  const got = [];
  for (let p = 1; ; p += 1) {
    const r = search(q, p);
    if (!r.items.length) break;
    got.push(...r.items.map((i) => i.id));
  }
  const same = JSON.stringify(got) === JSON.stringify(want);
  if (!same) fail += 1;
  console.log(`${same ? 'MATCH' : 'DIFF '} "${q}" got ${got.length} want ${want.length}`);
  if (!same) console.log(`  got  ${got.join(',')}\n  want ${want.join(',')}`);
}
process.exit(fail ? 1 : 0);
