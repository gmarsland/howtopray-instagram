// node make-list.mjs > list.json   The files the website reads from this folder, each with its mark. Make it again after every change.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SCENES, FILES } from './names.mjs';
const all = ['step.mjs', 'names.mjs', 'api-church-year.js', 'api-church-order.js', 'lib-church-order.js', 'terms.js', ...['main.html', 'church.css', 'gift.html', 'order.html', 'order.css', 'leaders.html', 'leaders.css', 'screen.json', ...FILES, ...SCENES.map((f) => 'scenes/' + f)].map((f) => 'files/' + f), 'locked/1.bin', 'locked/2.bin', 'locked/3.bin'];
console.log(JSON.stringify(Object.fromEntries(all.map((f) => [f, createHash('sha1').update(readFileSync(new URL(f, import.meta.url))).digest('hex')])), null, 1));
