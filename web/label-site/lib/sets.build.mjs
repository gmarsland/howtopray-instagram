// Writes lib/sets.mjs: the stage sets there are, from the files in public/sets. Run after a change there: node lib/sets.build.mjs
import { readdir, writeFile } from 'node:fs/promises';
const names = (await readdir('public/sets')).filter((f) => /^[0-9a-f]{8}\.webp$/.test(f)).map((f) => f.slice(0, 8)).sort();
await writeFile('lib/sets.mjs', `// Written by lib/sets.build.mjs. The list only; what a stage set is stands in lib/stage.mjs.
export const SETS = new Set('${names.join(' ')}'.split(' '));
`);
console.log(names.length + ' sets');
