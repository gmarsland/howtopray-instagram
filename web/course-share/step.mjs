// What Google and Facebook show of /course. The page itself changes its price at 7 pm on 1 January 2027 in Melbourne, by the server's clock.
// Its description and its share picture cannot: they are read without scripts, and they say "US$25 until 31 December" and "Opens 1 January 2027".
// So a release made after that hour writes the later words. A release made before it changes nothing. The shop's /course is the same file.
// It never stops a build: that evening a repair of the website may be urgent. If something does not fit, the page stays as it is and the log says so.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const OPENS = Date.parse('2027-01-01T08:00:00Z'), FILE = 'public/course.html', NEW = '/films/course-v1/share-v2.jpg';
const PICTURE = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/5dc1b3f86d926009ef3aa86df7b4221c02efee69/web/course-share/share-v2.jpg', SHA = '9b8ae0d1ba8c45a20f5a0897fa22a9d065f3fda3';
const now = process.env.COURSE_SHARE_NOW ? Date.parse(process.env.COURSE_SHARE_NOW) : Date.now(); // the variable is for a test only
if (now < OPENS) console.log('Course share: before the opening, nothing to change.');
else try {
  let t = readFileSync(FILE, 'utf8');
  const put = (a, b) => { if (t.split(a).length !== 2) throw Error('expected once: ' + a.slice(0, 70)); t = t.replace(a, () => b); };
  put('Pre-order for US$25 until 31 December. US$100 from 1 January 2027, when it opens.">', 'One small thing to do after each one. With Graham Marsland. US$100, tax included.">');
  put('content="The course opens on 1 January 2027. US$25 until 31 December, then US$100."', 'content="Fourteen short video lessons, and one small thing to do after each one. US$100, tax included."');
  put('/films/course-v1/share.jpg"', NEW + '"');
  put('The course, opens 1 January 2027.">', 'The course. Fourteen short lessons. With Graham Marsland.">');
  if (/<meta[^>]*(US\$25|31 December|1 January)/.test(t)) throw Error('an old line is left in the head of the page');
  const r = await fetch(PICTURE), b = r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0);
  if (createHash('sha1').update(b).digest('hex') !== SHA) throw Error('the picture could not be read');
  mkdirSync('public/films/course-v1', { recursive: true });
  writeFileSync('public' + NEW, b);
  writeFileSync(FILE, t);
  console.log('Course share: the words and the picture for after the opening.');
} catch (e) { console.error('COURSE SHARE NOT CHANGED, mend it by hand: ' + e.message); }
