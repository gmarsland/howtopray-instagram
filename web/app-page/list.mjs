// Lists every file of the page with its sha1, for the website's loader.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto';
const at = (f) => new URL('./' + f, import.meta.url), sha = (f) => createHash('sha1').update(readFileSync(at(f))).digest('hex');
const all = ['page.html', 'open.html', 'step.mjs', ...readdirSync(at('files')).sort().map((f) => 'files/' + f)];
writeFileSync(at('files.json'), JSON.stringify(Object.fromEntries(all.map((f) => [f, sha(f)])), null, 1)); console.log(all.length, 'files; files.json is', sha('files.json'));
