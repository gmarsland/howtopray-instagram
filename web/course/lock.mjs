// Locks lesson files so that they can travel through this public repository: AES-256-GCM, a new key each time.
//   node lock.mjs <private folder for the key> <file> <its place in the store> [<file> <place> ...]
// Writes locked/<number>.bin and locked/list.json here, and the key into the private folder. The key never goes into the repository.
import { createCipheriv, createHash, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
const [dir, ...rest] = process.argv.slice(2), here = (f) => new URL('./locked/' + f, import.meta.url);
const key = randomBytes(32), list = [];
rmSync(here(''), { recursive: true, force: true }); mkdirSync(here(''), { recursive: true });
for (let i = 0; i < rest.length; i += 2) {
  const data = readFileSync(rest[i]), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv), body = Buffer.concat([c.update(data), c.final()]), out = Buffer.concat([iv, c.getAuthTag(), body]);
  if (out.length > 95e6) { console.error(rest[i] + ' is too large for one file'); process.exit(1); }
  writeFileSync(here(i / 2 + '.bin'), out);
  list.push({ file: i / 2 + '.bin', to: rest[i + 1], sha1: createHash('sha1').update(out).digest('hex'), size: data.length });
}
writeFileSync(here('list.json'), JSON.stringify(list, null, 1) + '\n');
writeFileSync(dir + '/KEY.txt', key.toString('hex') + '\n', { mode: 0o600 });
console.log(list.map((l) => l.to + ' ' + l.size).join('\n'));
