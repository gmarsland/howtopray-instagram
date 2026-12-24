/* The film and the first name stand after the # in the link. A browser never sends that part to us, and nothing is kept. */
const { clean } = (() => {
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
const clean = raw => {
  let s = String(raw ?? '').slice(0, 80).normalize('NFC');
  if (/[<>{}\[\]\\\/@#:;=&%$|^~`"_*+\d]|\.\S*\.|\w\.\w{2,}/u.test(s)) return '';                 /* code, addresses and numbers */
  s = s.replace(/\p{Cf}/gu, '').replace(/[’‘ʼ`]/g, "'").replace(/[^\p{L}\p{M}' -]/gu, ' ').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/\s+/g, ' ').replace(/^[ '\-]+|[ '\-]+$/g, '');
  if (!s || !/^\p{L}/u.test(s) || [...s].length > 24 || s.split(' ').length > 4 || rude(s)) return '';
  if (s === s.toLowerCase()) s = s.replace(/(^|[ -])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
  return s.replace(/'/g, '’');
};

return { clean };
})();
const CLIPS = {"rain":{"q":"Can I pray for you?","a":"Yes, please do.","alt":"A young man holds his yellow umbrella over an older stranger in the rain. He asks if he may pray, and they both smile."},"seasons":{"q":"What if it takes a while?","a":"We’re here to stay!","alt":"Four friends sit on a bench under a bare tree. Winter passes, the tree flowers, and they are still there."},"chair":{"low":1,"q":"How do you lift somebody?","a":"One, two, three, pray!","alt":"Three friends take hold of an armchair with a man in it. On “pray” it flies up over the street, and he laughs."},"letters":{"q":"What if I’m still sick, though?","a":"That is not your fault!","alt":"A woman in a headscarf sits on the floor among heaps of letters. They slide away under the door, and a friend sits down and holds her."},"cactus":{"q":"You touch the untouched.","a":"That’s just like You!","alt":"A man covered in thorns sits alone on a bench. An old lady hugs him, and he is covered in flowers."},"rugby":{"q":"How do you lift somebody?","a":"One, two, three, pray!","alt":"Two rugby teams lift an old man high above their heads, and he catches the ball."},"sheet":{"q":"Who’s got the last corner?","a":"That one is yours!","alt":"Three friends on a roof lift a white sheet by three corners. The fourth corner flies towards you."},"ceiling":{"q":"What did the Lord see there?","a":"Friends with a lot of faith!","alt":"A ceiling cracks open, and four friends look down through the hole against a blue sky."},"steps":{"low":1,"q":"What if the door is shut?","a":"Go in through the roof!","alt":"A woman knocks at a shut door. She leans on the wall, stairs grow out of it, and she runs up to the roof."},"taxi":{"q":"What if nobody moves?","a":"Find another way!","alt":"Four friends carry a man through a street full of yellow taxis, and go on over the roofs of the taxis."},"tower":{"low":1,"q":"How do you lift somebody?","a":"One, two, three, pray!","alt":"A whole village makes a tower of people, and a grandmother stands at the very top."},"land":{"q":"How do you lift somebody?","a":"One, two, three, pray!","alt":"A woman in a field takes hold of the ground and lifts all the fields like a blanket."},"boy":{"q":"What do I bring?","a":"Only yourself!","alt":"Visitors stand in a hospital corridor with huge presents. A small boy has nothing in his hands, and he gets the hug."},"plane":{"q":"What do I send to her?","a":"Send a prayer today!","alt":"A young man throws a paper plane at a hospital. It grows, and his friend flies down on it and waves."},"lasagne":{"q":"One more lasagne?","a":"Bring a prayer as well!","alt":"A woman finds a door blocked by dishes of lasagne. They fall, the door opens, and she prays with the man inside."},"storm":{"q":"You sleep in the storm,","a":"so I’ll sleep too!","alt":"A bed stands in a wild sea at night. A great wave rises, turns into a soft blanket, and the woman in the bed falls asleep."},"sheep":{"q":"You carry me home!","a":"That’s just like You!","alt":"A tired nurse falls asleep on the backs of a flock of sheep. They carry her through the city and lay her in her own bed."},"coat":{"q":"What do I do with fear?","a":"Cast it all on Him!","alt":"A woman drags a huge black coat over the sand. She throws it off, and it becomes a flock of birds."},"whale":{"q":"Does He ever sleep?","a":"No, He never does.","alt":"A diver shines a lamp on a wall in the dark sea. The wall opens an eye. It is a whale, wide awake and gentle."},"armchair":{"q":"Who’s sitting up with her?","a":"Somebody is.","alt":"An old woman sleeps beside an empty armchair. A warm light falls on the chair, and the whole room flowers."}};
const lt = document.querySelector('.lt'), $ = s => lt.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, who = lt.dataset.who;
const id = lt.dataset.film, c = CLIPS[id];
const hash = location.hash.slice(1), both = hash.includes('=') && new URLSearchParams(hash), first = s => { try { return clean(decodeURIComponent(s.replace(/\+/g, ' '))); } catch { return ''; } };
const name = both ? clean(both.get('to') || '') : first(hash), from = both ? clean(both.get('from') || '') : '';
const film = $('.film'), v = $('video'), play = $('.play'), seal = $('.seal'), h1 = $('#hail'), count = n => window.va?.('event', { name: n });
v.poster = `/films/letter-v1/${id}-first-v1.webp`; v.src = `/films/letter-v1/${id}-v1.mp4`; v.preload = navigator.connection?.saveData ? 'metadata' : 'auto';
film.classList.toggle('low', !!c.low); $('.q').textContent = c.q; $('.a').textContent = c.a; $('.what').textContent = 'A film of five seconds. ' + c.alt;
if (from && (who === 'sick' || who === 'carer')) h1.textContent = h1.textContent.replace('Someone', from);
else if (from) { const p = document.createElement('p'); p.className = 'from'; p.textContent = from; p.dir = 'auto'; $('.lead').after(p); }
if (name) {
  const on = $('.on'); on.textContent = name; on.style.fontSize = `min(${Math.min(8.6, 105 / [...name].length)}vw, 2.7rem)`;
  h1.textContent = `${name}, ${from && h1.textContent.startsWith(from) ? h1.textContent : h1.textContent[0].toLowerCase() + h1.textContent.slice(1)}`;
  if (who === 'sick') { $('.nm').textContent = name; $('.nm').classList.add('own'); }
}
const say = t => { play.lastElementChild.textContent = t; };
v.ontimeupdate = () => film.classList.toggle('said', v.currentTime > 2.25);
v.onplay = () => film.classList.add('runs'); v.onpause = () => film.classList.remove('runs');
v.onended = () => { film.classList.remove('runs'); say('Play it again'); };
v.onerror = () => { film.classList.add('said'); play.hidden = true; };          /* the picture and the words still stand */
const run = () => v.play().catch(() => { film.classList.remove('runs'); });
play.onclick = () => { count('Letter: played by hand'); v.currentTime = 0; run(); };
$('.go a').addEventListener('click', () => count('Letter: prays, ' + who)); $('.on-it a').addEventListener('click', () => count('Letter: sends one on, ' + id));
v.onclick = () => v.paused ? run() : v.pause();
seal.onclick = async () => {
  if (lt.classList.contains('opened')) return; count('Letter: opened, ' + who + ', ' + id);
  film.hidden = false;
  if (calm) { lt.classList.add('opened', 'done'); h1.focus({ preventScroll: true }); return; }
  const ready = v.play().then(() => { v.pause(); v.currentTime = 0; }, () => {});   /* the press allows the sound; the film begins when the letter is open */
  const from = $('.env').getBoundingClientRect(), a = seal.animate([{ scale: 1 }, { scale: .82, offset: .3 }, { scale: 1.25, opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' });
  film.style.opacity = 0; await a.finished; lt.classList.add('opened'); play.style.opacity = 0;
  const env = $('.env'), f = film.getBoundingClientRect(), e = env.getBoundingClientRect(), flap = $('.flap');
  const s = e.height * .9 / f.height, dy = e.top + e.height * .5 - (f.top + f.height / 2), dx = e.left + e.width / 2 - (f.left + f.width / 2);
  const at = (y, k, r = 0) => `translate(${dx * (k === 1 ? 0 : 1)}px,${y}px) scale(${k}) rotate(${r}deg)`;
  await env.animate([{ transform: `translateY(${from.top - e.top}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }).finished;
  film.style.opacity = 1; film.style.transform = at(dy, s);
  flap.style.zIndex = 4; await new Promise(r => setTimeout(r, 60)); await flap.animate([{ transform: 'perspective(900px) rotateX(0)' }, { transform: 'perspective(900px) rotateX(180deg)' }], { duration: 480, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }).finished;
  flap.style.zIndex = 0;
  await film.animate([{ transform: at(dy, s) }, { transform: at(dy - e.height * .72, s, -2) }], { duration: 520, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }).finished;
  film.style.zIndex = 7;
  env.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(60vh)', opacity: 0 }], { duration: 620, easing: 'ease-in', fill: 'forwards' });
  const big = film.animate([{ transform: at(dy - e.height * .72, s, -2) }, { transform: 'none' }], { duration: 680, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
  await big.finished; film.getAnimations().forEach(x => x.cancel()); film.style.cssText = ''; play.style.opacity = ''; lt.classList.add('done'); h1.focus({ preventScroll: true });
  await ready; run();
};
document.documentElement.classList.add('js', 'alive');
