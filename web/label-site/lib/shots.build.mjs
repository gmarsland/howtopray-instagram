// Writes lib/shots.mjs from the photographs named in public/shop-ui.js. Run after a change there: node lib/shots.build.mjs
import { readFile, writeFile } from 'node:fs/promises';
export const shotsOf = (js) => '// Written by lib/shots.build.mjs from public/shop-ui.js. Do not edit by hand.\nexport const SHOTS = ' + /var SHOTS = (\{.*?\});/.exec(js)[1] + ';\n';
if (process.argv[1] && process.argv[1].endsWith('shots.build.mjs')) await writeFile('lib/shots.mjs', shotsOf(await readFile('public/shop-ui.js', 'utf8')));
