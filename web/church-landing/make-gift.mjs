// Makes a church's code for the book and the course, and puts its locked box into files/gifts.json.
//   node make-gift.mjs '{"church":"Hope Church","hear":"https://...","read":"https://...","course":"https://..."}' [CODE]
// Leave out what is not open yet: the ebook ("read") before 14 January 2027, the course before it is recorded.
// Give the church's old CODE to change its links. The code is printed once and is never kept in the repository, which is public.
// To close a church's page, take its entry out of files/gifts.json. The keys are the same sum as unlock() in files/gift.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { pbkdf2Sync, randomBytes, randomInt, createCipheriv } from 'node:crypto';

const FILE = new URL('./files/gifts.json', import.meta.url);
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // none that look alike

export function seal(gift, code) {
  const bits = pbkdf2Sync(code, 'church gift 1', 250000, 64, 'sha256'), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', bits.subarray(32), iv);
  const box = Buffer.concat([c.update(JSON.stringify(gift), 'utf8'), c.final(), c.getAuthTag()]);
  return [bits.subarray(0, 32).toString('hex'), { iv: iv.toString('base64'), box: box.toString('base64') }];
}
export const newCode = () => Array.from({ length: 12 }, () => LETTERS[randomInt(LETTERS.length)]).join('');

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop()) && process.argv[2]) {
  const gift = JSON.parse(process.argv[2]);
  if (!gift.church) throw new Error('Name the church.');
  if (gift.read && Date.now() < Date.UTC(2027, 0, 13, 13)) throw new Error('The ebook may be given to nobody before 14 January 2027.');
  const code = process.argv[3] ? process.argv[3].toUpperCase().replace(/[^A-Z0-9]/g, '') : newCode(), list = JSON.parse(readFileSync(FILE, 'utf8')), [lock, box] = seal(gift, code);
  list[lock] = box;
  writeFileSync(FILE, JSON.stringify(list, null, 1) + '\n');
  console.log(`${gift.church}: ${code.match(/.{1,4}/g).join('-')}\nhttps://howtoprayforthesickandexpectamiracle.com/church/gift#${code}`);
}
