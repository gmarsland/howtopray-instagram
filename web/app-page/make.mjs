// Writes the app's own page twice: page.html while the app opens soon, open.html for when it is open. Run: node make.mjs . The words are here; the look is files/app.css; what moves is files/app.js.
import { writeFileSync } from 'node:fs';
const F = '/films/app-v1/', HOST = 'https://howtoprayforthesickandexpectamiracle.com';
const svg = (vb, d, w = 1.8) => `<svg viewBox="0 0 ${vb} ${vb}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const sun = svg(64, '<circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10"/><path stroke-width="1.6" d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/>', 2.2);
const hands = svg(24, '<path d="M11.4 2.8C9.2 5.6 7.4 9.2 7 12.8l-.5 3.6 4.9 2.6z"/><path d="M12.6 2.8c2.2 2.8 4 6.4 4.4 10l.5 3.6-4.9 2.6z"/><path d="M5.2 17.6l5.4 3.2"/><path d="M18.8 17.6l-5.4 3.2"/>', 1.7);
const camera = svg(24, '<rect x="3" y="7" width="12" height="10" rx="2.6"/><path d="M15 10.6l5-3v8.8l-5-3"/>', 1.9);
const bell = svg(24, '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.6 2H4.4z"/><path d="M10 21h4"/>', 1.9);
const tri = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>';
const cross = svg(24, '<path d="M5 5l14 14M19 5L5 19"/>', 2.2);
const film = (name, { small, still = name, once, wait, cls = '', first } = {}) => `<img class="${cls}" src="${F}${still}.webp" alt="" ${first ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"><video class="${cls}" data-src="${F}${small ?? name}.mp4"${small ? ` data-wide="${F}${name}.mp4"` : ''} muted playsinline preload="none" tabindex="-1" aria-hidden="true"${once ? ' data-once' : ' loop'}${wait ? ' data-wait' : ''}></video>`;

// The first four who asked Him. Bible words: Berean Standard Bible, as in the films.
const four = [
  ['Bartimaeus', 'a blind man', 'He had to shout. You can whisper.', 'Rabboni, let me see again.', 'He sees.', 'And immediately he received his sight and followed Jesus along the road.', 'Mark 10:46–52'],
  ['A woman', 'sick for twelve years', 'She asked without a word. She only reached out.', 'If only I touch His garments', 'She is well.', 'Daughter, your faith has healed you.', 'Mark 5:25–34'],
  ['A man with leprosy', 'nobody would touch him', 'He asked if Jesus wanted to. He did.', 'If You are willing, You can make me clean.', 'He is clean.', 'And immediately the leprosy left him, and the man was cleansed.', 'Mark 1:40–42'],
  ['A man at the gate', 'he had never walked', 'He asked for money. Peter had something better.', '', 'He walked, and leaped, and praised God.', 'He sprang to his feet and began to walk.', 'Acts 3:1–8'],
];
const card = ([name, what, line, asked, now, verse, ref], i) => `<li class="one" data-in>
  <div class="pic"><div class="scene a">${film('a' + (i + 1))}</div><div class="scene b">${film('b' + (i + 1), { once: true, wait: true })}</div><span class="chip a">Asked</span><span class="chip b">Answered</span></div>
  <div class="txt" tabindex="-1"><h3>${name}</h3>
    <p class="a">${what[0].toUpperCase() + what.slice(1)}. ${line}</p>${asked ? `\n    <q class="a">${asked}</q>` : `\n    <q class="a">Silver or gold I do not have, but what I have I give you.</q>`}
    <p class="b">${now}</p><q class="b">${verse}</q>
    <p class="ref">${ref}</p>
    <button type="button" class="btn gold" data-turn aria-label="${name}: see what happened" hidden>See what happened</button></div><i class="rays"></i>
</li>`;

// What people would say first, and what the app does for each. Scene, how low the picture sits, their words, the answer.
const first = [
  ['stage', 100, 'I have nobody.', 'Look behind the curtain.', 'People open the app to find out who is asking. Whoever has had the least prayer today is shown to them first.'],
  ['dough', 60, 'It is three in the morning.', 'You will not wake anybody.', 'Ask now, in your pyjamas. Somewhere it is the middle of the day.', '/night?utm_source=app', 'Tonight, open the night page'],
  ['phones', 62, 'Somebody I love is sick.', 'Ask for them.', 'Press “For someone I love” and say it in your own words. Then send your link to the family. They can watch it without joining.'],
  ['scrap', 100, 'It is my child.', 'Then you do the talking.', 'You film yourself, not your child. And people pray.'],
  ['window', 60, 'I look after everybody else.', 'Who looks after you?', 'The app asks who the prayer is for. The first answer is “For me”.'],
  ['paper', 70, 'I would not know what to say.', 'Then say nothing.', 'Watch the person, pray in your own heart, and press Pray. They will know that somebody did.', '/pray?utm_source=app', 'Try it now, free'],
  ['glass', 70, 'I prayed. Nothing happened.', 'Do not pray alone this time.', 'Your request stays up for a week, and one tap keeps it up for another. You are not to blame.'],
  ['needle', 60, 'I do not believe any of this.', 'Come anyway.', 'Nobody asks if you go to church, and you do not have to be sure. Ask Him, and see.'],
  ['toll', 78, 'A Christian hurt me.', 'I am so sorry.', 'Nobody here will ask which church you belong to. And if you never want to see a person here again, you can hide them.'],
  ['stick', 88, 'I lost somebody.', 'You can cry on this one.', 'Ask for prayer for yourself. You do not have to look brave.'],
  ['whale', 95, 'He has already healed me.', 'Then you know what He can do.', 'Somebody may be asking for the very thing you were given. Go and pray for them.'],
  ['chapel', 72, 'I lead a church.', 'Bring everybody.', 'A place for churches that join. There, a person will be able to ask only their own church.', '/church?utm_source=app', 'See it for churches'],
];

// One line to the course, only on the page for when the app is open. The words come from the people who make the course.
const course = ['Learn to pray for the sick.', 'A course in fourteen short lessons, with new lessons on Fridays from 1 January 2027.', 'See the course'];

const page = (open) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>You do not have to pray alone · The free prayer app</title>
<meta name="description" content="A free app for the sick, and for everyone who loves them. Ask for prayer in a short video, and people you have never met will pray for you. ${open ? 'It is open now for people who are invited.' : 'It opens soon.'}">
<link rel="canonical" href="${HOST}/the-app">
<meta property="og:type" content="website">
<meta property="og:url" content="${HOST}/the-app">
<meta property="og:title" content="You do not have to pray alone.">
<meta property="og:description" content="A free prayer app for the sick, and for everyone who loves them. ${open ? 'It is open now for people who are invited.' : 'It opens soon.'}">
<meta property="og:image" content="${HOST}${F}share.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A woman sits awake in bed at night. Her bed is high above a city full of lit windows. The words say: You do not have to pray alone.">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b1528">
<link rel="preload" as="image" href="${F}night.webp">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gelasio:ital,wght@0,400;0,700;1,400;1,700&family=Carlito:ital,wght@0,400;0,700;1,400&display=swap">
<link rel="stylesheet" href="${F}app.css?5">
<script>document.documentElement.classList.add('js')</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
<a class="skip" href="#start">Skip to: tell me when I can join</a>
<header class="head">
  <a class="home" href="/?utm_source=app" style="color:#f5f0e4">${sun}<span>How to Pray for the Sick</span></a>
  <nav aria-label="Site" style="color:#f5f0e4"><a href="/pray?utm_source=app">Pray now, free</a><a href="/#book">The book</a><a href="/films">The films</a><a href="/church?utm_source=app">For churches</a></nav>
</header>
<main>

<section id="top" class="dark">
  <div class="scene">${film('night', { small: 'night-s', first: true })}</div>
  <div class="say">
    <h1>You do not have to pray alone.</h1>
    <p class="lede">A free app for the sick, and for everyone who loves them. ${open ? 'It is open now for people who are invited. Everyone else comes later.' : 'It opens soon, first to people who are invited.'}</p>
    <div class="row"><button type="button" class="btn gold" data-film="${F}nothing-at-all-2-wide.mp4" data-tall="${F}nothing-at-all-2-tall.mp4" data-words="${F}nothing-at-all-2.vtt" hidden>${tri}<span data-play>Play the film</span></button><a class="btn line" href="#start">Tell me when I can join</a></div>
    <p class="fine true">90 seconds, with a song. Jesus is the healer. This is not a promise of healing. Keep seeing your doctor. The people and places are made with AI.</p>
  </div>
</section>

<section id="you">
  <div class="wrap">
    <div class="ask1">
      <div><div class="head2" data-in><h2>What would you say first?</h2><p class="lede">Press the one that is true.</p></div>
      <ul class="lines" role="list">
${first.map(([scene, low, words, now, more, to, go]) => `        <li><button type="button" data-first="${scene}" data-low="${low}" aria-pressed="false">${words}</button><div class="ans"><h3>${now}</h3><p>${more}</p>${to ? `<p><a href="${to}">${go}</a></p>` : ''}</div></li>`).join('\n')}
      </ul></div>
      <div class="turn" hidden>
        <div class="pic"><img src="${F}y-stage-1.webp" alt="" loading="lazy" decoding="async" style="object-position:50% 100%"><video muted playsinline preload="none" tabindex="-1" aria-hidden="true"></video></div>
        <div class="card" role="status"><h3>She is alone.</h3><p>Or so she thinks. Press a line, and watch.</p></div>
        <button type="button" class="btn line" data-next>Another one</button>
      </div>
    </div>
  </div>
</section>

<section id="press" aria-label="Try it: one press">
  <div class="wrap">
    <div class="intro" data-in><h2 style="color:#f5f0e4">Somebody is asking. Press Pray.</h2><p class="lede" style="color:#eef0f4">She asks in a short video. You watch, and you pray. One press tells her so.</p></div>
    <div class="phone" data-in><div class="in">
      <div class="scene">${film('asks')}${film('come', { cls: 'come', wait: true })}</div>
      <p class="tabs" aria-hidden="true"><span>Testimonies</span><b>Prayer requests</b></p>
      <p class="toast" role="status" data-toast></p>
      <div class="who"><span class="chip">For her mother</span><strong>Ruth</strong><span class="said">Who is praying with&nbsp;me?</span></div>
      <button type="button" id="pray"><i>${hands}</i><span data-word>Pray</span><span class="vh"> for Ruth</span></button>
      <span class="bottom" aria-hidden="true"><i>${camera}</i>Ask for prayer</span>
    </div></div>
    <div class="sheet"><p class="on">On Ruth’s phone</p><h3>Your prayer request</h3><div class="n"><b data-n>214</b><p>people have prayed for you<small>Only you can see it.</small></p></div></div>
    <p class="note fine">Ruth and her number are made up, so that you can try it.</p>
  </div>
</section>

<section id="number">
  <div class="wrap">
    <div class="head2" data-in><h2>Who can see how many prayed?</h2></div>
    <div class="two" data-in>
      <div class="hers"><p class="cap">Ruth sees this.</p><b>214</b></div>
      <div class="others"><p class="cap">Everybody else sees this.</p><p class="cap">Nothing at all.</p></div>
    </div>
    <p class="lede end" data-in>No likes. No followers. Nobody is compared. And whoever has had the least prayer today is shown first.</p>
  </div>
</section>

<section id="ask">
  <div class="wrap">
    <div class="head2" data-in><h2>Your own words are enough.</h2><p class="lede">Three small steps, and people begin to pray.</p></div>
    <ol>
      <li data-in><img src="${F}screen-who.webp" alt="The app asks: Who is this prayer for? For me, or for someone I love." width="640" height="1385" loading="lazy" decoding="async"><div><h3>Say who it is for.</h3><p>For you, or for someone you love. If it is for them, ask them first.</p></div></li>
      <li data-in><img src="${F}screen-say.webp" alt="The app is recording. It says: Tell us what you need Jesus to do." width="640" height="1385" loading="lazy" decoding="async"><div><h3>Say it to your phone.</h3><p>Up to 60 seconds. You can watch it first, and film it again.</p></div></li>
      <li data-in><img src="${F}screen-up-2.webp" alt="The app says: Your request is up. Ask your family and your church to pray with you." width="640" height="1385" loading="lazy" decoding="async"><div><h3>It is up for a week.</h3><p>One tap keeps it up for another week. You can take it down at any time.</p></div></li>
    </ol>
  </div>
</section>

<section id="how">
  <div class="wrap">
    <div class="by" data-in><h2>How does it work?</h2><p class="lede">There is a song for that. From your phone number to “Tell everybody!” in 38 seconds.</p></div>
    <button type="button" class="show" data-in data-name="the song" data-film="${F}how-2${open ? '-open' : ''}.mp4" data-tall="${F}how-2${open ? '-open' : ''}.mp4" data-words="${F}how-2${open ? '-open' : ''}.vtt" hidden><img src="${F}how-1.webp" alt="" width="720" height="1280" loading="lazy" decoding="async"><span class="btn gold">${tri}<span><span data-play>Play the song</span><span class="vh">: How the app works, 38 seconds</span></span></span></button>
    <div class="more" data-in><div class="row"><button type="button" data-name="the real app" class="btn line" data-film="${F}real-app-wide.mp4" data-tall="${F}real-app-tall.mp4" data-words="${F}real-app.vtt" hidden>${tri}<span data-play>See the real app, 48 seconds</span></button></div>
    <p class="fine">All these screens are from the real app, with sample names. Plain colours stand where videos go.</p></div>
  </div>
</section>

<section id="table">
  <div class="wrap">
    <div class="by" data-in><h2>What good can a phone do?</h2><p class="lede" data-ask>Touch his, and see.</p></div>
    <div class="pool" data-in><img src="${F}deer-pool-v1-last.webp" width="720" height="1280" loading="lazy" decoding="async" alt="A kitchen table has become a pool with water lilies. A deer stands beside it, and a tired man laughs. A phone lies in the water, full of light."><img class="dry" src="${F}deer-pool-v1-first.webp" alt="" loading="lazy" decoding="async"><video data-src="${F}deer-pool-v1.mp4" data-small="${F}deer-pool-v1s.mp4" muted playsinline preload="none" tabindex="-1" aria-hidden="true"></video><button type="button" data-touch aria-label="Touch the dark phone on the table" hidden><i></i></button></div>
    <div class="wet" tabindex="-1"><p class="lede"><q>The parched ground will become a pool, the thirsty land springs of water.</q></p><p class="ref">Isaiah 35:7</p><p>The phone is only the door. Jesus is the healer.</p></div>
  </div>
</section>

<section id="answer" data-in-view>
  <div class="scene">${film('tell', { small: 'tell-s', once: true })}</div>
  <p class="told">${sun}<span>A prayer you prayed has been answered.</span></p>
  <div class="say">
    <h2>What if He answers?</h2>
    <p class="lede">Then you press “Jesus has answered my prayer” and tell everybody, in up to two minutes.</p>
    <p>Your request comes down. Your testimony takes its place. And everyone who prayed for you is told, in the app.</p>
  </div>
</section>

<section id="four">
  <div class="top"><div class="wrap"><div class="head2" data-in><h2>People have always asked Him.</h2><p class="lede">Here are four who did. Their stories are in the Bible, and they are true.</p></div></div></div>
  <div class="low"><div class="wrap">
    <ul class="cards" role="list">
${four.map(card).join('\n')}
    </ul>
    <div class="after" data-in><p class="lede">He is the same yesterday and today and forever. So we ask Him too.</p><p class="fine">Hebrews 13:8. I do not promise that anyone will be healed. If you are still sick, you are not to blame.</p><p><a class="btn navy" href="/films">Watch the four short films</a></p></div>
  </div></div>
</section>

<section id="free" class="part light">
  <div class="wrap">
    <h2 class="big" data-in>Free.</h2>
    <p class="lede" data-in>Who pays for it? Jesus. He paid for it all, and He gives it to you through His body, the church.</p>
    <p class="lede" style="margin-top:16px" data-in>You pay nothing to ask, to watch or to pray. There is no advertising in it. A church can have a place of its own, and a church pays for that by its size. When your church joins the app, you will be able to ask only your church.</p>
    <div class="row"><a class="btn line" href="/church?utm_source=app">I am here for my church</a></div>
    <div class="pair">
      <div data-in><h3>Later: pray on video</h3><p>You will be able to answer a request with a short video of your own prayer, so that a person can hear their name in it.</p></div>
      <div data-in><h3>Later: preach</h3><p>You will be able to share the good news of Jesus in a video, for people who have never heard it.</p></div>
    </div>
  </div>
</section>

<section id="start" class="light" style="padding:clamp(80px,12vw,150px) 0">
  <div class="wrap">
    ${open ? `<h2>It is open, first to people who are invited.</h2>
    <p class="lede" style="margin-top:16px">Were you invited? It is on the web, so there is nothing to download. You join with your mobile number from Australia or New Zealand, and a code comes to your phone.</p>
    <p style="margin-top:26px"><a class="btn navy" href="/app">Open the app</a></p>
    <h3 style="margin-top:64px">Everyone else comes later.</h3>
    <p class="lede" style="margin-top:10px">Leave your email. I will write to you when you can join.</p>` : `<h2>Be told when you can join.</h2>
    <p class="lede" style="margin-top:16px">The app opens soon. It opens first to people who are invited. Leave your email. I will write to you when you can join.</p>`}
    <form action="/api/subscribe" method="post" novalidate data-tell="${open ? 'the-app-elsewhere' : 'the-app'}">
      <div class="f2"><div><label for="fn">First name</label><input id="fn" name="firstName" autocomplete="given-name" required maxlength="60"></div>
      <div><label for="em">Email</label><input id="em" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="254"></div></div>
      <div class="hp" aria-hidden="true"><label for="co">Company</label><input id="co" name="company" tabindex="-1" autocomplete="off"></div>
      <input type="hidden" name="app" value="yes"><input type="hidden" name="page" value="/the-app">
      <button class="btn navy" type="submit">Tell me when I can join</button>
      <p class="msg" role="status" aria-live="polite"></p>
      <p class="fine">Free, with nothing to buy. The whole audiobook, read by me, comes to your email now. Then come seven short emails, one step a day, and one more two weeks later. You can stop them with one press.</p>
    </form>
    <div class="thanks" tabindex="-1" hidden><h3>Thank you, <span data-name></span>.</h3><p class="lede">I will tell you when you can join.</p><p data-mailed>The whole audiobook is on its way to your email now.</p><p>You do not have to wait to pray.</p><p><a class="btn gold" href="/pray?utm_source=app&amp;utm_medium=told">Pray for somebody now</a></p><p>Do you know somebody who should not pray alone? <a href="#send">Send them this page</a>.</p></div>
  </div>
</section>

<section id="now" class="part light">
  <div class="wrap">
    <div class="head2" data-in>${open ? `<h2>Wherever you live, you can pray now.</h2><p class="lede">He hears you. These are free, today.</p>` : `<h2>You do not have to wait.</h2><p class="lede">He hears you now. These are free, today.</p>`}</div>
    <div class="pair three">
      <a class="door" href="/pray?utm_source=app" data-in><h3>Pray for somebody now</h3><p>Put in their name and pray, one line at a time.</p><p><u>Pray now</u></p></a>
      <a class="door" href="/night?utm_source=app" data-in><h3>Awake at two in the morning</h3><p>A page for the night, when nobody else is up.</p><p><u>Open the night page</u></p></a>
      <a class="door" href="/audiobook?utm_source=app" data-in><h3>Learn how to pray for the sick</h3><p>The whole audiobook, free, read by me.</p><p><u>Listen free</u></p></a>
    </div>
    <p class="lede onward" data-in>Watch <a href="/watch?utm_source=app">every film, with its song</a>. You can also ${open ? '' : `buy <a href="/course?utm_source=app&amp;utm_medium=the-app">the course</a>, and `}wear “Jesus is the healer”, from <a href="https://jesusisthehealer.shop/?utm_source=book-site&amp;utm_medium=the-app">our shop</a>.</p>${open ? `
    <p class="lede" id="course" data-in><strong>${course[0]}</strong> ${course[1]} <a href="/course?utm_source=app&amp;utm_medium=the-app">${course[2]}</a></p>` : ''}
  </div>
</section>

<section id="today" class="part light">
  <div class="wrap grid">
    <div data-in><h2>Where it stands today</h2><p>${open ? `The app is open on the web, first to people who are invited, in Australia and New Zealand. We will open to more people, and in more countries, when we can. The short film higher up shows the real app. There is no iPhone or Android app yet. They come after.` : `Most of the app is built, and it is running on a test system. The short film higher up shows the real app. It opens soon, first to people who are invited. It is on the web, so there is nothing to download. Apps for iPhone and Android come after.`}</p><p>A Kickstarter campaign is coming too. A pledge helps build the app, so that every person can use it free. It is not open yet.</p></div>
    <div data-in><h2>What I do not promise</h2><p>I do not promise that anyone will be healed, and nobody who is still sick is to blame. This app is not medical advice. Keep seeing your doctor, and keep taking what your doctor gives you. In an emergency, call emergency services first.</p><p>Jesus is the healer.</p></div>
    <div data-in><h2>Prayer is not for sale</h2><p>Prayer is free for everyone who asks, whether they give or not. You never need to pay to be prayed for.</p><p>Graham Marsland</p></div>
    <div data-in><h2>How this page was made</h2><p>The moving pictures and the songs were made with AI. The people and the places in them are made up. The screens of the app are real.</p></div>
  </div>
</section>

<section id="questions" class="part light">
  <div class="wrap">
    <div class="head2"><h2>Before you ask</h2></div>
    <details>${open ? `<summary>Is it open?</summary><p>Yes, on the web, first to people who are invited, in Australia and New Zealand. If you were invited, <a href="/app">open the app</a>, and it opens in your browser. For everyone else there is no day yet. Leave your email and I will write to you when you can join.</p>` : `<summary>When does it open?</summary><p>Soon, on the web. It opens first to people who are invited, in Australia and New Zealand. We will open to more people, and in more countries, when we can. Leave your email and I will write to you when you can join.</p>`}</details>
    <details><summary>Who can use it?</summary><p>Adults, 18 and older. It ${open ? 'is open' : 'opens'} first to people who are invited. You do not need to belong to a church. ${open ? `For now, you need a mobile number from Australia or New Zealand. You join with your name, the year you were born and that number.` : `You join with your name, the year you were born and your mobile number.`} A code comes to your phone, so there is no password to remember.</p></details>
    <details><summary>I was invited. How do I get in?</summary><p>With the link that I send you myself. It opens in your browser, so there is nothing to download.</p></details>
    <details><summary>Can I ask for somebody else?</summary><p>Yes. You film yourself, and you tell people what you need Jesus to do for them. Please ask them first.</p></details>
    <details><summary>Who sees my request?</summary><p>People who have joined the app. You can also let people outside the app watch that one video with your link, and you can turn that off. You can take your request down at any time.</p></details>
    <details><summary>Who looks after what goes up?</summary><p>Each video goes through an automatic check before other people see it. Any person can report a video.</p></details>
    <details><summary>What if nothing happens?</summary><p>Then ask again. One tap keeps your request up for another week, and people keep praying. Keep seeing your doctor. You are not to blame, and you are not alone.</p></details>
    <details id="words"><summary>The 90 second film, in words</summary><ol><li>A man stands before a wall of dead telephones. All of them ring. <q>Who would pray for me?</q> <q>Pick one up and see!</q></li><li>A woman sits in a room full of crumpled paper. The paper turns into flowers. <q>What do I write to them?</q> <q>Nothing. Just say it!</q></li><li>An old man sits at the end of a long line. The line turns round, and he is first. <q>What if I’ve been left out?</q> <q>Here, the last comes first!</q></li><li>A camel stands before a needle as tall as a house, and walks through its eye. <q>What’s too hard for God?</q> <q>Nothing! Nothing at all!</q></li><li>A man lies in an empty pool. Water fills it and lifts him up. <q>What if I’m at the bottom?</q> <q>That is where He starts!</q></li><li>A woman taps a triangle, and a whole orchestra wakes up. <q>How can I pray for her?</q> <q>One tap, and you’ve begun!</q></li><li>A museum guard looks up at the bones of a whale. The whale comes alive and swims through the hall. <q>Can these bones come to life?</q> <q>Lord, only You know!</q></li><li>A man stands before a mountain of broken phones. They all light up, and the sun rises behind them. <q>Is it the phone that heals?</q> <q>No! It’s Jesus!</q></li><li>An old woman leans on a stick. The stick becomes a tree in flower. <q>What’s too hard for God?</q> <q>Nothing! Nothing at all!</q></li><li>A window cleaner wipes a grey window. Behind it is a green valley full of people who wave. <q>Who has a story to tell?</q> <q>Swipe across, and see!</q></li><li>A woman stands alone on a stage. The curtain opens on a kitchen full of friends. <q>Must everybody see?</q> <q>No. Just ask your church!</q></li><li>A woman waits in the street outside a hospital. A small church comes to her on wheels. <q>Can my church come to me?</q> <q>It’s on its way!</q></li><li>A driver stops at a toll gate. The gate becomes a tree in flower. <q>Who will pay for all this?</q> <q>Jesus paid for it all!</q> In small letters: “Free for you, through His church.”</li><li>Two women weep at a grave. Lazarus comes out. <q>Why did He come so late?</q> <q>Lazarus, come out!</q></li><li>A clockmaker watches the sand run out. The hourglass turns over by itself. <q>What if I don’t believe?</q> <q>Ask Him anyway!</q></li><li>A baker looks at flat dough. All of it rises. <q>How is that little girl?</q> <q>Your prayer’s been answered!</q></li><li>It is dark in the tomb of Jesus. The stone rolls away. <q>What’s too hard for God?</q> <q>Nothing! Nothing at all!</q></li><li>A man waits beside a giant egg. It opens, and a chick looks out. <q>When does it open?</q> <q>Soon! Very soon!</q></li></ol></details>
    <details><summary>The song “How the app works”, in words</summary><p>Somebody you love is sick? Here is the prayer app.</p><ol><li><q>How do I get in?</q> <q>My number, my code!</q> Swipe up to begin. Type the year you were born. Then type your mobile number, and the code that comes to your phone.</li><li><q>What do I do now?</q> <q>Pray for somebody!</q> Swipe up to meet the next person. Tap Pray. They will know.</li><li><q>What can I send them?</q> <q>Send a few kind words!</q> Tap the speech bubble, and write.</li><li><q>How do I ask, then?</q> <q>Ask on video!</q> Tap “Ask for prayer”. Say it in a short video, up to 60 seconds.</li><li><q>What if He answers?</q> <q>Tell everybody!</q> Tap “Jesus has answered my prayer”, and tell what He has done.</li><li><q>Who is the healer?</q> <q>Jesus is the healer!</q></li></ol><p>It is free. ${open ? 'It is open now.' : 'It opens in January.'} It opens first to people who are invited. Australia and New Zealand. 18 and older.</p></details>
    <details><summary>The film of the real app, in words</summary><p>A woman stands in the tea fields with a phone. A choir sings: “Who is praying with me? People everywhere!” The hills fill with people who wave to her.</p><p>Then comes the real app, one screen after another. Join with your mobile number. See who is asking for prayer. Tap Pray, and Maria will know. Ask for prayer, for you or for someone you love. Say it in a short video. Your request is up, for seven days. See how many people have prayed for you.</p><p>In a quiet library a man whispers to the woman at the desk. The choir sings: “What if He answers me? Tell the whole wide world!” All the books fly off the shelves.</p><p>At the end it says: Free. No likes. No followers. Nobody is compared. “Jesus Christ is the same yesterday and today and forever.” Hebrews 13:8.</p></details>
  </div>
</section>

<section id="send" class="part">
  <div class="wrap">
    <h2>Who should not pray alone tonight?</h2>
    <p class="bubble">I thought of you. This is a free app where people pray for you when you are sick. ${open ? 'It is open now for people who are invited:' : 'It opens soon, first to people who are invited:'} <span style="overflow-wrap:anywhere">howtoprayforthesickandexpectamiracle.com/the-app</span></p>
    <div class="row"><button type="button" class="btn gold" data-send hidden>Send it to them</button><button type="button" class="btn line" data-copy hidden>Copy the words</button></div>
    <p class="msg" role="status" data-did></p>
  </div>
</section>
</main>

<footer><div class="wrap">
  <p class="glory">Jesus is the healer.</p>
  <p>Please keep seeing your doctor and following any treatment you have been prescribed. In an emergency, call emergency services first.</p>
  <nav aria-label="Footer"><a href="/">Home</a><a href="/pray">Free prayer</a><a href="/cards">Prayer cards</a><a href="/films">The films</a><a href="/#book">The book</a><a href="/audiobook">The audiobook</a><a href="/podcast">The podcast</a><a href="/church">For churches</a><a href="/privacy">Privacy</a></nav>
  <p class="fine">© 2026 Graham Marsland. Run by Infinite Intelligence Pty Ltd, Australia.</p>
</div></footer>

<aside aria-label="Always near"><a id="pill" class="off" href="#start"><i>${bell}</i>Tell me when I can join</a>
<button type="button" id="hold" aria-pressed="false" aria-label="Hold the moving pictures still" hidden><svg class="p1" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/></svg><svg class="p2" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg></button></aside>
<div id="film" role="dialog" aria-modal="true" aria-label="The film" hidden><video playsinline controls preload="none"><track kind="captions" src="${F}nothing-at-all-2.vtt" srclang="en" label="Words of the song"></video><button type="button" id="shut" aria-label="Close the film">${cross}</button></div>
<script src="/site.js" defer></script>
<script src="${F}app.js?6" defer></script>
</body>
</html>
`;
for (const [name, html] of [['page.html', page(false)], ['open.html', page(true)]]) {
  if (/\b(don't|can't|won't|isn't|it's|you're|doesn't|I'll)\b|—/i.test(html)) throw new Error('a contraction or a long dash');
  writeFileSync(new URL('./' + name, import.meta.url), html); console.log(name, html.length);
}

