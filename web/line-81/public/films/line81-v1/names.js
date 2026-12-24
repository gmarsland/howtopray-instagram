/* First names in a link: letters only, no rude words, no code. The words that are not allowed are kept as numbers, so that nobody has to read them here. */
const L = '2,3,4,5,6,7,8,9,10'.split(',').map(Number), S = new Set('1ry26ve 1tcuoy ykn8e7 19mj789 1ogqgnx 15fvo3p ngd4e0 16dnyit 14fkbtf 1fhzz46 1q5twaw dn85c5 ukn0k 1jor9rb 19iei8w nzn55j 1py54ae 1axoqs0 1myapg5 1nwvla7 20ekfr rzttli x1gwtw wn47zj egxquc 1qe90v8 m1cv2d 10uwxrl dk39oj 1yv8fki s1z7ky 15jdodu 11hi33s 1yawuzt fee1dy 14oshhs 94e4qo zwanhs 1ob5fz3 mfjkdy 157bpup 9y1fov 1x0u1lm 11sx6ip 1mnte35 1bhywm2 nuosxp 1vudwcx 1idc5xj yvi33c 1xtvzuc 1rj1kjd 1k7c71c 1qlkhj5 u3ggcz ooq5e4 1lpeuxt ar4lhw zm4vj6 2w1uaa bjtuol jfh84o 1izbjpt 81g1wz'.split(' ')), E = new Set('1c8m2wt 14h9oi0 1m24kth 1e8pzr 1aphvlf o3bj36 oa70vd 1o3wg8m 1051mqh u74m7v 1fcbu2d 13ig1zx zmlmab 19x2mwg 1b111oc fw7bk 146nw1y gdno5 zk9ty6 19o6l49 1afm2y0 ysn4c2 u1wi4w qgxj9a 1roh10m vi8muy 1mb5nmv vm7u20 1aa0xqj 1g4wmwe 1tuoqs8 vy81mf 1frp2cz 1wqvgzk 1npkzk5 1y9t1r4 ov9t4v 1iodgnt 91hktu 1o1es41 1egnzfr 1ghghfx u9bc42 1jzxp0l 1nb9jq1 1lvp8co vk6wnu 11twqgs 1vtk539 7w40km 1jpkpg0 12bkfmp k09kal 1l21g8l 56j6i4 1jvn92d 1pu6mea 1v0tcym sbdgls 1os2wyf 1b1tk5q hbll45 z7l55s 1i095rn lz7hy9 n3ctlb z4446r 141oxyt 13d1t87 xxkpxd 11jflq4 5pekq6 18f92hz 180gc8s 1vtswo 1xdsv2g ccykyw aawr7v 1oydxjx 1qdw6ge 1vs9yxi 1k7p0gh 1c9qzi9 j8d275 1kp0e4d 1gzjdas sxd1u7'.split(' '));
const h = s => { let x = 2166136261; for (const c of s) { x ^= c.codePointAt(0); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); };
const plain = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
const LOOK = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', х: 'x', у: 'y', к: 'k', м: 'm', т: 't', і: 'i', ѕ: 's', в: 'b', н: 'h' }, latin = s => [...s].map(c => LOOK[c] || c).join('');
const rude = name => bad(plain(name)) || (/[a-z]/.test(plain(name)) && bad(latin(plain(name))));
const bad = all => {
  const words = all.split(/[\s'’-]+/).filter(Boolean), one = words.join('');
  for (const w of new Set([...words, one, ...words.map(x => x.replace(/(.)\1+/gu, '$1'))])) if (E.has(h(w)) || S.has(h(w))) return true;
  for (const t of new Set([one, one.replace(/(.)\1+/gu, '$1'), one.replace(/(.)\1{2,}/gu, '$1$1')])) { const c = [...t]; for (const n of L) for (let i = 0; i + n <= c.length; i++) if (S.has(h(c.slice(i, i + n).join('')))) return true; }
  return false;
};
/* a first name, or '' if it is not one */
export const clean = raw => {
  let s = String(raw ?? '').slice(0, 80).normalize('NFC');
  if (/[<>{}\[\]\\\/@#:;=&%$|^~`"_*+\d]|\.\S*\.|\w\.\w{2,}/u.test(s)) return '';                 /* code, addresses and numbers */
  s = s.replace(/\p{Cf}/gu, '').replace(/[’‘ʼ`]/g, "'").replace(/[^\p{L}\p{M}' -]/gu, ' ').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/\s+/g, ' ').replace(/^[ '\-]+|[ '\-]+$/g, '');
  if (!s || !/^\p{L}/u.test(s) || [...s].length > 24 || s.split(' ').length > 4 || rude(s)) return '';
  if (s === s.toLowerCase()) s = s.replace(/(^|[ -])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
  return s.replace(/'/g, '’');
};
/* #82.Graham.Anna : the line of the person who opens it, who passed it on, and their own name */
const enc = s => encodeURIComponent(s.replace(/’/g, "'")).replace(/%20/g, '+').replace(/[!'()*.]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const dec = s => { try { return clean(decodeURIComponent((s || '').replace(/\+/g, ' '))); } catch { return ''; } };
export const read = hash => { const [n, a, b] = String(hash).slice(1).split('.'), line = /^\d{2,4}$/.test(n) ? +n : 81; return line >= 82 ? { line, from: dec(a), to: dec(b) } : { line: 81, from: '', to: '' }; };
export const link = (base, line, from, to) => `${base}#${line}.${enc(from)}` + (to ? '.' + enc(to) : '');
