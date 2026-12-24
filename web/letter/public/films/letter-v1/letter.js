/* The film and the first name stand after the # in the link. A browser never sends that part to us, and nothing is kept. */
import { clean } from './names.js?cb11f035';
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
