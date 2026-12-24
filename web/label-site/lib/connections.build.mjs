// Writes the table of connections (lib/connections.json) into public/shop-ui.js. Run after a change there: node lib/connections.build.mjs
import { readFile, writeFile } from 'node:fs/promises';
const { lines, pieces } = JSON.parse(await readFile('lib/connections.json', 'utf8'));
const js = await readFile('public/shop-ui.js', 'utf8'), out = js.replace(/  var WAYS_ON = .*;\n/, () => '  var WAYS_ON = ' + JSON.stringify({ lines, pieces }) + ';\n');
if (!js.includes('  var WAYS_ON = ')) throw new Error('public/shop-ui.js has no place for the table');
await writeFile('public/shop-ui.js', out);
