// The course: reads its pages, pictures and functions from one fixed commit, checks each one, and puts them on the site.
import { writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const base = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/cdcdab021eec445cb228ebcf731b7eb528100aa4/web/course/';
for (const d of ['public/films/course-v1', 'public/course', 'api/course', 'lib', 'scripts/course']) mkdirSync(d, { recursive: true });
await Promise.all([
  ['lib/course.js', 'lib/course.js', 'f6a54874b5bc0f638f590ca316f40dd1e7348766'],
  ['api/checkout.js', 'api/course/checkout.js', 'd177aa2232e5aaec7e1678bf45d368d27c34be88'],
  ['api/open.js', 'api/course/open.js', '09daef0f935cfc04f4fff1db2dedaafb81f07a8e'],
  ['api/send-link.js', 'api/course/send-link.js', '8bb456ae92602f2ef400343bb4ce1fdd32359904'],
  ['api/status.js', 'api/course/status.js', '81d4ddaa70ebc19ff01320ed3c81d3a868935521'],
  ['step.mjs', 'scripts/course/step.mjs', '84dafb0a949a76612db81b87a52b05b71a740dd7'],
  ['page.html', 'scripts/course/page.html', '858cb4c67b588343825de5531368cabea3950786'],
  ['page.js', 'scripts/course/page.js', '36286a90d8f348eb0c6c15d0aafa39c0fd3629a7'],
  ['watch.html', 'scripts/course/watch.html', 'a80d680c14d303ee773efb87c75bff23606680fb'],
  ['watch.js', 'scripts/course/watch.js', 'ba037fabb2f13645e43d54670190d5ecb19313ab'],
  ['common.css', 'scripts/course/common.css', 'a7663575ea370043f83e81f50e543757bd545d1e'],
  ['files/l1.webp', 'public/films/course-v1/l1.webp', '8d86cd33ca6acd3cc0968f7f0f287a580d818b6b'],
  ['files/l10.webp', 'public/films/course-v1/l10.webp', 'c730fa8320936bedf078b88b043eb59b95383372'],
  ['files/l11.webp', 'public/films/course-v1/l11.webp', '28d583143025455326d2fe5d04a1025c81e0328c'],
  ['files/l12.webp', 'public/films/course-v1/l12.webp', 'cc8b4da7c6f24ea254b7385764882492b24e1253'],
  ['files/l13.webp', 'public/films/course-v1/l13.webp', 'b218ed9cc76cb45ecfc37db223694203bc92ac38'],
  ['files/l14.webp', 'public/films/course-v1/l14.webp', '6006acad3776185f3013d6a9d270616b83ca5ef4'],
  ['files/l2.webp', 'public/films/course-v1/l2.webp', '891b4f95fde1e30787fac808ebc5505726fa07fa'],
  ['files/l3.webp', 'public/films/course-v1/l3.webp', 'e9bcec66eef5f0657f0d37cc21f4630c9a4d665d'],
  ['files/l4.webp', 'public/films/course-v1/l4.webp', '9fcabc9fd95814860d206146d5cc17e568c969a6'],
  ['files/l5.webp', 'public/films/course-v1/l5.webp', '87355a97d68bf02126fc6cf36c0bb90d476dba27'],
  ['files/l6.webp', 'public/films/course-v1/l6.webp', '648da95cb6b45be652d15cc87dcc972d4c9c77e0'],
  ['files/l7.webp', 'public/films/course-v1/l7.webp', '47f08a2becb7bcaf3812b4722c6270f952bb4d5c'],
  ['files/l8.webp', 'public/films/course-v1/l8.webp', '4fe59919d6c023b02a97e85b648802338eeb1e92'],
  ['files/l9.webp', 'public/films/course-v1/l9.webp', '229b3a58099b61f7cc6499a247e74ed57a6bcd8f'],
  ['files/lw.webp', 'public/films/course-v1/lw.webp', 'a379de93fa85c3a274a7968270a391f0d8ec42f8'],
  ['files/rain.mp4', 'public/films/course-v1/rain.mp4', '135760f288fb13c74e13ce0bf4cdf0dcb18b1e0e'],
  ['files/rain.webp', 'public/films/course-v1/rain.webp', 'fadb37e1cbee989aa9ce0a947572c1062939f1fc'],
  ['files/share.jpg', 'public/films/course-v1/share.jpg', '0c844df81cf8ba8fb9e8eae72da2a62680ede17d'],
  ['files/slide.webp', 'public/films/course-v1/slide.webp', '1f45b52f5685e232e72ec12ac72ebe4b9da561f5'],
].map(async ([from, to, sha]) => {
  const r = await fetch(base + from), data = r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0);
  if (createHash('sha1').update(data).digest('hex') !== sha) { console.error('Course: ' + from + ' could not be read'); process.exit(1); }
  writeFileSync(to, data);
}));
await import('./course/step.mjs');
