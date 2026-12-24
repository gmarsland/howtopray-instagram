// Makes terms.js (the words of a church's order) from church-order.md, which "Draft the app's terms and conditions" keeps.
// node make-terms.mjs church-order.md 2026-12-25 > terms.js . Change the words there, never in terms.js.
import { readFileSync } from 'node:fs';
const [, , file, version] = process.argv;
if (!/^\d{4}-\d\d-\d\d[a-z]?$/.test(version || '')) { console.error('Give the file and its version, for example 2026-12-25'); process.exit(1); }
const md = readFileSync(file, 'utf8'), body = md.slice(md.indexOf("## Terms for a church's year"), md.indexOf("## For the website's privacy page"));
const parts = body.split('\n### ').slice(1).map((s) => { const [head, ...rest] = s.trim().split('\n'); return [head.replace(/^\d+\. /, ''), rest.filter((l) => l.startsWith('- ')).map((l) => l.slice(2).replace(/'/g, '’').trim())]; });
if (parts.length !== 12 || parts.some(([h, l]) => !h || !l.length)) { console.error('The terms do not have their twelve parts.'); process.exit(1); }
console.log(`// Made by make-terms.mjs. Do not change by hand.\nexport const VERSION = ${JSON.stringify(version)};\nexport const TERMS = ${JSON.stringify(parts, null, 1)};`);
