// The words of the five pages that were missing: /jesus, /about, /next, /help and /hosts.
// Bible words: Berean Standard Bible, checked word for word on 24 December 2026.
// No person is shown on these pages: nobody may be taken for Jesus or for Graham.
// One idea a page: a light that comes nearer (/jesus), a contract and a receipt (/about), four doors (/next), one question box (/help), a studio (/hosts).
// Facts about Graham: only what the book itself says. Prices of the course: the exact words agreed for it (see COURSE).
import { LETTERS, NAME, bold } from './gaps-letters.mjs';
const MAIL = 'graham@howtoprayforthesickandexpectamiracle.com';
const SHOP = 'https://jesusisthehealer.shop';
const verse = (words, ref) => `<blockquote class='verse'><p>${words}</p><cite>${ref}</cite></blockquote>`;
const door = (href, title, line) => `<li><a href='${href}'><b>${title}</b><span>${line}</span></a></li>`;
const doors = (...d) => `<ul class='doors'>\n${d.join('\n')}\n</ul>`;
const band = (inner, o = {}) => `<section class='band${o.mist ? ' mist' : ''}'${o.id ? ` id='${o.id}'` : ''}><div class='wrap ${o.wide ? 'wide' : 'narrow'} stack'>\n${inner}\n</div></section>`;
const say = (words, who, ref) => `<details class='say1'><summary><span>${words}</span><small>${who}</small></summary><div><p>Say it out loud, or in your heart.</p><p class='ref'>${ref}</p></div></details>`;
const copy = (id, words, label) => `<p class='msg' id='${id}'>${words}</p>\n<p><button class='btn line' type='button' data-copy='${id}'>${label}</button></p>`;
const q = (id, ask, answer) => `<details id='${id}'><summary>${ask}</summary><div>${answer}</div></details>`;
/* True whether or not a script runs. After the change of price the script leaves only the second half. */
export const COURSE = `<span data-price>US$25 until 31 December. US$100 from 1 January. Tax included.</span>`;

/* Seven Days to Pray for Someone You Love: day one in full on /seven, and one small page for the film of each day. */
const kept = (b) => {
  if (typeof b === 'string') return `<p>${bold(b)}</p>`;
  const [kind, title, body, small] = b, tag = kind === 'steps' ? 'ol' : 'ul';
  return `<div class='keep'><h3>${title}</h3>${kind === 'card' ? `<p class='big'>${bold(body)}</p><p>${bold(small)}</p>` : `<${tag}>${body.map((x) => `<li>${bold(x)}</li>`).join('')}</${tag}>`}</div>`;
};
const film = (n, title) => `<video controls playsinline preload='none' width='720' height='1280' poster='/films/gaps-v3/seven/${n}-tall.jpg' src='/films/gaps-v3/seven/${n}.mp4' aria-label='${title}'></video>`;
const one = LETTERS[0];
const seven = [{
  path: '/seven', kicker: 'One short email a day. Free', title: NAME, h1: NAME,
  description: 'Seven short emails, free: a story from the Bible, one thing to do, and one thing to keep. Read day one here, with no sign-up.',
  lede: 'A story from the Bible, one thing to do, and one thing to keep. On day six you put them together, and you are ready to begin with one person.',
  scene: `<ol class='seven-line' aria-label='What you keep from each day'>${LETTERS.map((d) => `<li${d.day === 1 ? " class='open'" : ''}><${d.day === 1 ? "a href='#day-one'" : 'div'}><small>Day ${d.day}</small><b>${d.keep}</b><span>${d.what}</span></${d.day === 1 ? 'a' : 'div'}></li>`).join('')}</ol><div class='s-band' aria-hidden='true'></div>`,
  main: [
    band(`<h2>Here is day one</h2>
<article class='letter' aria-label='The letter of day one'>
<h3>${one.subject}</h3>
<a class='still' href='/seven/1'><img src='/films/gaps-v3/seven/1.jpg' width='900' height='750' alt='The departures board of an airport says: It is all in the book'><span><b>${one.film}</b> Watch it, 5 seconds</span></a>
<p>Dear friend,</p>
${one.blocks.slice(0, -1).map(kept).join('\n')}
<p><a href='${one.button[1]}?utm_source=seven'>${one.button[0]}</a></p>
<p class='sign-off'><i>Jesus is the healer.</i><br>Graham Marsland</p>
</article>`, { id: 'day-one' }),
    band(`<h2>Send me the next six</h2>
<p>One a day, beginning tomorrow with day one, so that you have it to keep. The whole audiobook of How to Pray for the Sick and Expect a Miracle comes with it now, free.</p>
@@FORM@@
<p>Is it for somebody you know? <a href='/send?utm_source=seven'>Send them a prayer today</a>, and send them this page.</p>
<p class='hint'>Nobody can promise you a healing, and these letters do not. Keep seeing your doctor. Jesus is the healer.</p>`, { mist: 1, id: 'start-seven' }),
  ],
}, ...LETTERS.map((d) => ({
  path: '/seven/' + d.day, hidden: true, kicker: `Day ${d.day} of seven`, title: `Day ${d.day}: ${d.film}`, h1: d.film, lede: d.subject,
  description: `A film of five seconds from Seven Days to Pray for Someone You Love, day ${d.day}.`, scene: `<div class='s-band' aria-hidden='true'></div>`,
  main: [band(`<div class='five'>${film(d.day, `A film, five seconds: ${d.film}`)}
<div><p class='big'>${d.inbox}</p>
<p><a class='btn gold' href='${d.button[1].replace('#', '?utm_source=seven#')}'>${d.button[0]}</a></p>
<p>This film belongs to day ${d.day} of <a href='/seven'>${NAME}</a>, one short email a day, free.</p></div></div>`)],
}))];

export const pages = [
...seven,
{
  path: '/jesus', head: `<div class='jx'>
<div class='jx-sky' aria-hidden='true'><i class='jx-dawn'></i><i class='jx-stars'></i><i class='jx-light'></i>
<svg viewBox='0 0 1200 500' preserveAspectRatio='none'><path class='far' d='M0 236C170 190 330 214 470 180c60-15 84-26 130-26s76 12 130 27c150 40 320 4 470 48v271H0z'/><path class='near' d='M0 330c190-58 360-44 520-70 40-6 60-8 80-8s44 2 84 9c160 26 330 8 516 66v173H0z'/></svg><svg viewBox='400 0 400 500' preserveAspectRatio='xMidYMax meet'><path class='cross' d='M600 164V78M577 102h46'/><path class='road' d='M594 252c-8 26 46 34 30 62-20 36-104 44-112 92-6 36 40 62 24 94h190c-10-40-68-58-60-94 10-44 96-56 78-98-12-30-104-28-126-56z'/></svg></div>
<section class='jx-b first'><h1>Who is Jesus?</h1><p>Perhaps you came for a prayer, and you are wondering who we are praying to.</p></section>
<section class='jx-b'><h2>He came for you</h2><p>A man with leprosy came to Jesus. Nobody touched such a man. He was not sure that Jesus would want to help him.</p></section>
<section class='jx-b big'><blockquote><p>“If You are willing, You can make me clean.”</p><p>Moved with compassion, Jesus reached out His hand and touched the man.</p><p class='loud'>“I am willing,” He said. “Be clean!”</p><cite>Mark 1:40-41</cite></blockquote></section>
<section class='jx-b'><p class='loud'>That is what God is like.</p><p>Jesus is the Son of God, and He came close.</p><blockquote><p>For the Son of Man came to seek and to save the lost.</p><cite>Luke 19:10</cite></blockquote></section>
<section class='jx-b'><h2>What He did</h2><p>All of us have turned away from God. Jesus did not wait for us to come back.</p><blockquote><p>But God proves His love for us in this: While we were still sinners, Christ died for us.</p><cite>Romans 5:8</cite></blockquote></section>
<section class='jx-b'><p>He gave His life on a cross for our sins,</p><p class='loud'>and on the third day He rose from the dead.</p></section>
<section class='jx-b last'><blockquote><p>For God so loved the world that He gave His one and only Son, that everyone who believes in Him shall not perish but have eternal life.</p><cite>John 3:16</cite></blockquote><p>You cannot earn it, and you do not have to.</p><p class='loud'>Who pays? Jesus.</p></section>
</div>`,
  title: 'Who is Jesus?',
  description: 'Who Jesus is, why He came, and how to begin with Him today, in the words of the Bible.',
  main: [
    band(`<h2>How to begin</h2>
${verse('“Repent and believe in the gospel!”', 'Mark 1:15')}
<p>To repent is to turn round. Turn away from what is wrong, and turn to Him. He is already coming to meet you.</p>
${verse('If you confess with your mouth, “Jesus is Lord,” and believe in your heart that God raised Him from the dead, you will be saved.', 'Romans 10:9')}
<p>Talk to Him. Your own words are enough. If you have no words, people in the Bible used very short ones, and Jesus heard them. Open one, and say it.</p>
<div class='say3'>
${say('“God, have mercy on me, a sinner!”', 'A man who did not dare to look up', 'Luke 18:13')}
${say('“I do believe; help my unbelief!”', 'A father with a sick son', 'Mark 9:24')}
${say('“Jesus, remember me when You come into Your kingdom!”', 'A man with only hours to live', 'Luke 23:42')}
</div>
<div class='stand promise'><p class='label'>His promise</p><p>“The one who comes to Me I will never drive away.”</p><p class='care ref'>John 6:37</p></div>`, { id: 'begin' }),
    band(`<h2>Your first steps</h2>
<ol class='steps2'>
<li><div><b>Tell one person.</b> Somebody you trust, today.</div></li>
<li><div><b>Read about Him.</b> Open a Bible at Mark. It is the shortest of the four books about His life. Read one page a day.</div></li>
<li><div><b>Find a church</b> that believes the Bible and prays for the sick. Tell them that you are new, and ask them about being baptised.</div></li>
<li><div><b>Talk to Him every day.</b> Out loud, in the car, in bed. Our <a href='/40'>forty days of prayer</a> can help you begin. They are free.</div></li>
</ol>`, { mist: 1 }),
    band(`<h2>If you are sick, or someone you love is</h2>
<p>You do not have to be well to come to Jesus, and being sick does not mean that He has turned away. Ask Him. Ask again. And please keep seeing your doctor.</p>
${doors(door('/pray', 'Pray with me now', 'A short prayer, for you or for someone you love.'), door('/night', 'It is night, and it is heavy', 'A quiet page for tonight, and people you can call.'), door('/podcast/what-is-jesus-like', 'What is Jesus like?', 'To go on: an episode to listen to, twenty-two minutes.'))}`),
  ],
},
{
  path: '/about', windows: null, kicker: 'About',
  title: 'Who is Graham Marsland?', h1: 'Who is Graham?',
  description: 'Graham Marsland, of Melbourne, Australia, wrote How to Pray for the Sick and Expect a Miracle. Who Graham is, what the book teaches, and how this work is paid for.',
  lede: 'Graham Marsland wrote the book, and reads it to you in the audiobook.',
  main: [
    `<section class='band desk'><div class='wrap'><article class='deed'>
<header><h2>A promise, and the one who makes it</h2></header>
<p>Graham lives in Melbourne, Australia, and spent more than twenty years in management consulting and private equity. In that work you learn to <mark>judge a promise by the person who makes it.</mark></p>
<p>Then Graham did the same with the promises of God, and wrote:</p>
<p class='seal'><mark>“He has never broken His word.”</mark></p>
<p>The book is for ordinary believers. You do not have to be a pastor, and you do not have to be brave. Graham writes openly about “the fear of looking foolish”.</p>
<h3>What Graham teaches</h3>
<ol>
<li>Find what God has said in His Word. Ask Him to do what He said. Expect Him to do it.</li>
<li>God is willing to heal. The man with leprosy asked, and Jesus said, <mark>“I am willing.”</mark></li>
<li><mark>“Never, ever blame the sick person.”</mark> Not their faith, and not yours.</li>
<li>“You will not see every person you pray for healed on the spot. I will be honest with you about that.”</li>
<li>Keep seeing your doctor, and keep taking your medicine.</li>
</ol>
<p><a href='/is-it-gods-will-to-heal-me'>Is it God’s will to heal me? Read what the Bible says.</a></p>
</article></div></section>`,
    `<section class='band'><div class='wrap pay'><div class='stack'>
<h2>How this work is paid for</h2>
<p>Who pays? Jesus. He paid for it all. So none of the things on this list costs you anything.</p>
<p>Some things have a price, and those who buy them help to pay for the rest: the printed book, <a href='/course'>the course</a> and <a href='${SHOP}/?utm_source=book-site&amp;utm_medium=about'>the clothes and gifts in our shop</a>. You never have to buy anything to find a prayer here.</p>
<p>This website is run by Infinite Intelligence Pty Ltd, Australia. The people and places in our films and in many of our pictures are made with artificial intelligence.</p>
</div><div class='till'><p class='till-h'>For you</p><dl>${['The prayers|/pray', 'The prayer cards|/cards', 'The films|/watch', 'The podcast|/podcast', 'The forty days|/40', 'The whole audiobook|/free?utm_source=about'].map((x) => x.split('|')).map(([a, h]) => `<div><dt><a href='${h}'>${a}</a></dt><dd>free</dd></div>`).join('')}</dl><p class='till-t'>Who pays?</p><p class='till-j'>Jesus</p></div></div></section>`,
    band(`<h2>Would you like to go on?</h2>
${doors(door('/free?utm_source=about', 'Hear the whole book, free', 'Read by Graham. A little under four hours.'), door('/hosts', 'Invite Graham to your show', 'For podcasts, radio and writers.'), door('/church', 'Bring this to your church', 'How your church can pray for its sick together.'), door('/help#write', 'Write to Graham', 'A question, or something that needs putting right.'))}`, { mist: 1 }),
  ],
},
{
  path: '/next', kicker: 'You have begun', scene: `<nav class='ways' aria-label='Choose one next step'>${[['prayed', 'I prayed for someone'], ['myself', 'I prayed for myself'], ['listened', 'I listened to the book'], ['together', 'I want to pray with other people'], ['beginning', 'I am only beginning with Jesus'], ['grief', 'Somebody I love has died']].map(([h, t]) => `<a href='#${h}'><i class='lamp'></i><i class='in'></i><span class='leaf'><b>${t}</b><i class='knob'></i></span></a>`).join('')}</nav><div class='s-band' aria-hidden='true'></div>`,
  title: 'What now?', h1: 'What now?',
  description: 'You prayed, you listened, or you gave someone a prayer. One next step, wherever you are.',
  lede: 'You prayed, or you listened, or you sent a prayer. Open one door. One is enough.',
  main: [
    band(`<h2>I prayed for someone</h2>
<ol class='steps2'>
<li><div><b>Go back and ask.</b> “How is it now?”</div></li>
<li><div><b>Is it better?</b> <a href='/prayer/thank-you-for-healing'>Thank Jesus with them</a>, and tell somebody. Ask them to go to their doctor, and not to stop any medicine by themselves.</div></li>
<li><div><b>Is it the same?</b> Ask if you may pray again. Never blame them, and do not blame yourself.</div></li>
<li><div><b>Tell them you have not forgotten.</b> “I am still praying for you.”</div></li>
</ol>
${doors(door('/send?utm_source=next', 'Send them a prayer', 'It takes less than a minute.'), door('/pray?utm_source=next#not-yet', 'I do not see it yet', 'Words for when you are still waiting.'), door('/seven?utm_source=next', 'Do it once more, one day at a time', 'Seven Days to Pray for Someone You Love. One short email a day. Free.'), door('/40?utm_source=next', 'Keep praying, for forty days', 'From 10 February to Easter. One short prayer each morning. Free.'))}
<p class='center'><a href='/prayed?utm_source=next'>Tap once, and your prayer is counted.</a> No names.</p>`, { id: 'prayed' }),
    band(`<h2>I prayed for myself</h2>
<ul class='steps2 two'>
<li><div><b>Is it better?</b> <a href='/prayer/thank-you-for-healing'>Thank Him</a>, and tell somebody. Let your doctor confirm it, and do not stop any medicine by yourself.</div></li>
<li><div><b>Is it the same?</b> It is not your fault. You may ask again tomorrow, and you do not have to ask alone.</div></li>
</ul>
${doors(door('/evening?utm_source=next', 'Ask again tomorrow', 'One prayer, the same hour every evening.'), door('/prayer/ask-the-church-to-pray', 'Ask your church to pray for you', 'The words to say, and a prayer.'), door('/podcast/is-it-my-fault-i-am-still-sick', 'Is it my fault I am still sick?', 'Thirteen minutes to listen to. The answer is no.'))}`, { mist: 1, id: 'myself' }),
    band(`<h2>I listened to the book</h2>
${doors(door('/free-copy?utm_source=next', 'Give it to one person', 'Somebody you know is praying for someone sick. The whole audiobook is free for them too.'), door('/course?utm_source=next', 'Learn it one step at a time', `The course: a welcome and fourteen lessons, from 1 January. Each ends with one thing to do that week. ${COURSE}`), door('/church/kit?utm_source=next', 'Do it with your church this Sunday', 'A free kit: the words, the slides and the cards.'))}`, { id: 'listened' }),
    band(`<h2>I want to pray with other people</h2>
<p>You were never meant to do this alone. Find one friend who will pray with you each week, and find a church where the sick are prayed for.</p>
${doors(door('/the-app?utm_source=next', 'The free prayer app', 'Ask for prayer, and pray for others. It opens first to people who are invited.'), door('/church?utm_source=next', 'Ask your pastor', 'A film and a few words you can send to them.'), door('/81?utm_source=next', 'Take your place in the row', 'About eighty people passed it on to you. Write your name, and pass it on to one friend.'))}`, { mist: 1, id: 'together' }),
    band(`<h2>I am only beginning with Jesus</h2>
${doors(door('/jesus', 'Who is Jesus?', 'Who He is, and how to begin with Him today.'), door('/podcast/what-is-jesus-like', 'What is Jesus like?', 'You have read about Him already? Listen to this next. Twenty-two minutes.'))}`, { id: 'beginning' }),
    band(`<h2>Somebody I love has died</h2>
<p>Jesus stood at the grave of His friend, with the people who loved him.</p>
${verse('Jesus wept.', 'John 11:35')}
${verse('The LORD is near to the brokenhearted.', 'Psalm 34:18')}
<p>You do not have to do anything next. When you want words, they are here.</p>
${doors(door('/prayer/for-someone-who-is-grieving', 'A prayer for somebody who grieves', 'For you, or for someone beside you.'), door('/night', 'Awake in the night', 'A quiet page, and people you can call.'))}
<p class='center'>Keep seeing your doctor. Jesus is the healer.</p>`, { mist: 1, id: 'grief' }),
  ],
},
{
  path: '/help', kicker: 'Help', scene: `<form class='ask' role='search' hidden><label for='ask'>What do you need?</label><input id='ask' type='search' autocomplete='off' enterkeyhint='search' placeholder='lost link, order, money back'><p role='status'></p></form><div class='s-band' aria-hidden='true'></div>`,
  title: 'Help and contact', h1: 'How can we help?',
  description: 'Lost your audiobook or course link? A question about an order, a refund or our emails? The answers, and how to write to us.',
  lede: 'Every answer is on this page. If yours is not, write to us.',
  main: [
    band(`<div class='stand'><p class='label'>If it cannot wait</p><p>In an emergency, call your emergency services now.</p></div>
<p>If tonight feels too heavy, <a href='/night'>this page has people you can call</a>, at any hour.</p>
<div class='answers'>
<section class='ans'>
<h2>The audiobook</h2>
${q('free-link', 'I lost my link to the free audiobook', `<p>Look first in your email, and in your junk mail, for the letter with your link. If you cannot find it, <a href='/free'>type your first name and email again</a>, and the player opens.</p>`)}
${q('paid-link', 'I bought the audiobook and lost my link', `<p>Go to <a href='/audiobook'>the audiobook page</a> and look for “Already bought it?” Type the email address you paid with, and your link is sent again.</p>`)}
${q('app-listen', 'How do I listen on my phone?', `<p>Open your link and press play. It remembers where you stopped. There is nothing to install.</p>`)}
</section>
<section class='ans'>
<h2>The course</h2>
${q('course-link', 'I lost my link to the course', `<p>At the foot of <a href='/course'>the course page</a>, type the email address you paid with, and your link is sent again.</p>`)}
${q('course-when', 'When does the course open?', `<p>The Welcome and Lesson One open on Friday 1 January 2027, 7 pm in Melbourne. Then two lessons open each Friday, until 19 February.</p>`)}
${q('course-back', 'Can I have my money back?', `<p>Yes. If a lesson does not open on its day, you can have all your money back. If you change your mind for any reason, tell us by 31 January 2027 and you will have all your money back. Reply to the email you received.</p>`)}
</section>
<section class='ans'>
<h2>The book</h2>
${q('book-order', 'My book has not arrived, or it is damaged', `<p>The book is printed, sent and refunded by Amazon. Open “Your orders” on Amazon, and choose the book.</p>`)}
${q('book-lang', 'Is the book in my language?', `<p>For now the book is only in English. There are free prayers <a href='/es' lang='es' hreflang='es'>en español</a> and <a href='/pt' lang='pt' hreflang='pt'>em português</a>.</p>`)}
</section>
<section class='ans'>
<h2>The shop</h2>
${q('shop-order', 'Where is my order? Can I change it or send it back?', `<p>Each piece is made after you order it, so it takes a little time. <a href='${SHOP}/postage-and-returns'>Postage, returns and contact</a> has the times and the prices, and the form for questions about an order. If a piece is faulty or damaged, tell us there within 30 days, with a photograph and your order number.</p>`)}
</section>
<section class='ans'>
<h2>Our emails</h2>
${q('no-mail', 'The email did not come', `<p>Wait a few minutes, and look in your junk mail. Check that your address was typed correctly, and try once more.</p>`)}
${q('stop-mail', 'How do I stop the emails?', `<p>Press “unsubscribe” at the foot of any of our emails. One press is enough.</p>`)}
${q('details', 'What do you know about me?', `<p>Very little, and we never sell it. <a href='/privacy'>Our privacy page</a> says it in plain words. To see, correct or delete it, write to us.</p>`)}
</section>
<section class='ans'>
<h2>Prayer</h2>
${q('pray-for-me', 'Will you pray for me?', `<p>Please begin here, now: <a href='/pray'>a prayer for you, or for someone you love</a>. Then ask your own church. The Bible tells the sick to call the elders of the church to pray over them (James 5:14).</p><p>Please do not send us details of an illness by email. Our <a href='/the-app'>free prayer app</a> is made for asking, and it opens first to people who are invited.</p>`)}
${q('promise', 'Do you promise that I will be healed?', `<p>No. Nobody should promise that. We tell you what the Bible says, we ask Jesus, and we never blame anyone who is still sick. Please keep seeing your doctor and keep taking your medicine.</p>`)}
</section>
</div>
<p class='none' hidden>That is not on this page yet. <a href='#write'>Write to us</a>, and a person reads it.</p>`, { id: 'answers', wide: 1 }),
    band(`<h2>Write to us</h2>
<p>For anything else, write to Graham: <a class='mail' href='mailto:${MAIL}?subject=A%20question%20from%20the%20website'>${MAIL}</a></p>
<p>If it is about something you bought, please write from the same email address, so that we can find it.</p>
<ul class='more'><li><a href='/church'>For churches</a></li><li><a href='/hosts'>For podcasts, radio and writers</a></li><li><a href='/about'>Who is Graham?</a></li></ul>`, { id: 'write', mist: 1 }),
  ],
},
{
  path: '/hosts', kicker: 'For podcasts, radio and writers', scene: `<p class='air' aria-hidden='true'><span>On air</span></p><div class='s-band' aria-hidden='true'></div>`,
  title: 'Invite Graham Marsland to your show', h1: 'Somebody listening tonight knows someone who is sick',
  description: 'For podcast hosts, radio and writers: who Graham Marsland is, six questions to ask, what the book teaches, and one address to give your listeners.',
  lede: 'Give them something they can do before they fall asleep. Here is all you need.',
  main: [
    `<section class='band cues'><div class='wrap'><h2>Six questions to ask Graham</h2>
<ol id='six' tabindex='0' aria-label='Six questions'>
<li><p>A friend says, “I am sick.” What do I say first, and what should I never say?</p></li>
<li><p>What is “the fear of looking foolish”, and how do you pray with it?</p></li>
<li><p>After twenty years of business deals, what made you read God’s promises like a contract?</p></li>
<li><p>Why do so many prayers describe the problem and never ask?</p></li>
<li><p>What happened in a crowded foyer in Perth, when a young woman walked against the crowd and asked you to pray?</p></li>
<li><p>What do you say to someone who has prayed for years and is still sick?</p></li>
</ol>
<p class='row'><button class='btn line' type='button' data-copy='six'>Copy all six</button></p></div></section>`,
    band(`<h2>So that nothing surprises you on air</h2>
<p>Christians do not all say the same about healing. This is what the book teaches, plainly:</p>
<ul class='dont'>
<li>God is willing to heal, and any believer may pray for the sick.</li>
<li>No one can promise that a person will be healed, and Graham does not.</li>
<li>The sick are never blamed.</li>
<li>Prayer is never instead of a doctor.</li>
</ul>`, { mist: 1 }),
    band(`<h2>Words you can read out</h2>
<p>About twenty seconds.</p>
${copy('bio', 'Graham Marsland lives in Melbourne, Australia, and spent more than twenty years in management consulting and private equity, learning to judge a promise by the one who makes it. Graham is the author of How to Pray for the Sick and Expect a Miracle, and reads the audiobook.', 'Copy these words')}
<h3>One address for your listeners</h3>
<p>The whole audiobook is free. This address is short enough to say:</p>
<p class='sign' id='say'>JesusIsTheHealer<wbr>.shop/free</p>
<p><button class='btn line' type='button' data-copy='say'>Copy the address</button></p>
<p class='hint'>It opens the sign-up page for the free audiobook. It asks for a first name and an email address.</p>`),
    band(`<h2>For you, before the show</h2>
${doors(door('/free?utm_source=hosts', 'Hear the whole book, free', 'A little under four hours, in fourteen chapters.'), door('/podcast', 'Our own podcast', 'Conversations that come from the book.'), door('/about', 'Who is Graham?', 'The longer answer, from the book.'), door('/audiobook-cover.webp', 'The cover picture', 'Open it, and save it for your page.'))}`, { mist: 1 }),
    band(`<h2>Invite Graham</h2>
<p>Tell us the name of your show, who listens, and which question you would begin with. Graham is in Melbourne, so please say which country you are in, and we will look for a time that suits you both.</p>
<p><a class='btn gold' href='mailto:${MAIL}?subject=An%20invitation%20to%20our%20show&amp;body=The%20name%20of%20our%20show%3A%0AWho%20listens%3A%0AOur%20country%3A%0AThe%20question%20we%20would%20begin%20with%3A%0A'>Write the invitation</a></p>
<p class='hint'>Or write to <span class='mail'>${MAIL}</span></p>`, { id: 'write' }),
  ],
},
];
