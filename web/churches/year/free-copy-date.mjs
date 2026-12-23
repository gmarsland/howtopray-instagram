// The ebook may leave Amazon only from the morning of Thursday 14 January 2027 in Melbourne (the exclusive term ends about
// 7 pm on the 13th), so /free-copy says the 14th. The build stops if the line is not found once.
import { readFileSync, writeFileSync } from 'node:fs';
const FILE = 'public/free-copy.html', FIND = 'The ebook comes here on 13 January.', PUT = 'The ebook comes here on 14 January.';
const text = readFileSync(FILE, 'utf8');
if (text.split(FIND).length !== 2) { console.error(`Ebook date: the line is not in ${FILE} once`); process.exit(1); }
writeFileSync(FILE, text.replace(FIND, PUT));
console.log('Ebook date: /free-copy says 14 January.');
