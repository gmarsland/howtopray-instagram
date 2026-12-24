// Film covers on /watch without letters: the question stands under each picture already. Each cover is a frame of its own film.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
export default async function covers(read, root = '') {
  const page = `${root}public/watch.html`, dir = 'films/covers-v1/';
  let t = readFileSync(page, 'utf8'), n = 0;
  mkdirSync(`${root}public/${dir}`, { recursive: true });
  for (const f of read.all.filter((f) => f.endsWith('.webp'))) {
    const name = f.split('/').pop(), id = name.slice(0, -5);
    const old = new RegExp(`(<img src=")/films/(?:watch-v1|front-v3|course-v1)/${id}-v\\d+\\.webp(" alt="") width="720" height="1280"`);
    if (!old.test(t)) { console.log(`Covers: ${id} NOT FOUND on /watch`); continue; }
    t = t.replace(old, `$1/${dir}${name}$2 width="480" height="854"`);
    writeFileSync(`${root}public/${dir}${name}`, read(f)); n++;
  }
  writeFileSync(page, t);
  console.log(`Covers: ${n} films on /watch without letters.`);
}
