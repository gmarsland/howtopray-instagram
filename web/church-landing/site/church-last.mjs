// The last word on /church, after every other step (Graham, 25 December 2026: churches can pay now, so no line says that their money pays for the app).
import { readFileSync, writeFileSync } from 'node:fs';
const page = 'public/church.html', html = readFileSync(page, 'utf8');
const from = 'The churches that take a year carry the cost of the app for everyone.', to = 'The app is free for every person. A church pays for a place of its own.';
if (html.split(from).length !== 2) { console.error('Church, last: the line about the cost was not found once'); process.exit(1); }
writeFileSync(page, html.replace(from, to));
console.log('Church, last: who pays');
