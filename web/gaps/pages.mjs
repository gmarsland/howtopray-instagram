// The words of the five pages that were missing: /jesus, /about, /next, /help and /hosts.
// Bible words: Berean Standard Bible, checked word for word on 24 December 2026.
// No windows on /jesus and /about: every window shows a person, and nobody may be taken for Jesus or for Graham.
// Facts about Graham: only what the book itself says. Prices of the course: the exact words agreed for it (see COURSE).
const MAIL = 'graham@howtoprayforthesickandexpectamiracle.com';
const SHOP = 'https://jesusisthehealer.shop';
const verse = (words, ref) => `<blockquote class='verse'><p>${words}</p><cite>${ref}</cite></blockquote>`;
const door = (href, title, line) => `<li><a href='${href}'><b>${title}</b><span>${line}</span></a></li>`;
const doors = (...d) => `<ul class='doors'>\n${d.join('\n')}\n</ul>`;
const band = (inner, o = {}) => `<section class='band${o.mist ? ' mist' : ''}'${o.id ? ` id='${o.id}'` : ''}><div class='wrap narrow stack'>\n${inner}\n</div></section>`;
const copy = (id, words, label) => `<p class='msg' id='${id}'>${words}</p>\n<p><button class='btn line' type='button' data-copy='${id}'>${label}</button></p>`;
const q = (id, ask, answer) => `<details id='${id}'><summary>${ask}</summary><div>${answer}</div></details>`;
/* True whether or not a script runs. After the change of price the script leaves only the second half. */
export const COURSE = `<span data-price>US$25 until 31 December. US$100 from 1 January. Tax included.</span>`;

export const pages = [
{
  path: '/jesus', windows: null, kicker: 'Begin here',
  title: 'Who is Jesus?', h1: 'Who is Jesus?',
  description: 'Who Jesus is, why He came, and how to begin with Him today, in the words of the Bible.',
  lede: 'Perhaps you came for a prayer, and you are wondering who we are praying to.',
  main: [
    band(`<h2>He came for you</h2>
<p>A man with leprosy came to Jesus. Nobody touched such a man. He was not sure that Jesus would want to help him.</p>
${verse('“If You are willing, You can make me clean.” Moved with compassion, Jesus reached out His hand and touched the man. “I am willing,” He said. “Be clean!”', 'Mark 1:40-41')}
<p>That is what God is like. Jesus is the Son of God, and He came close.</p>
${verse('For the Son of Man came to seek and to save the lost.', 'Luke 19:10')}`),
    band(`<h2>What He did</h2>
<p>All of us have turned away from God. Jesus did not wait for us to come back. He gave His life on a cross for our sins, and on the third day He rose from the dead.</p>
${verse('But God proves His love for us in this: While we were still sinners, Christ died for us.', 'Romans 5:8')}
${verse('For God so loved the world that He gave His one and only Son, that everyone who believes in Him shall not perish but have eternal life.', 'John 3:16')}
<p>You cannot earn it, and you do not have to. Who pays? Jesus.</p>`, { mist: 1 }),
    band(`<h2>How to begin</h2>
${verse('If you confess with your mouth, “Jesus is Lord,” and believe in your heart that God raised Him from the dead, you will be saved.', 'Romans 10:9')}
<p>Talk to Him. Your own words are enough. If you have no words, people in the Bible used very short ones, and Jesus heard them:</p>
<ul class='prayers'>
<li class='prayer'><p class='words'>“God, have mercy on me, a sinner!”</p><p class='care'>A man who did not dare to look up. Luke 18:13</p></li>
<li class='prayer'><p class='words'>“I do believe; help my unbelief!”</p><p class='care'>A father with a sick son. Mark 9:24</p></li>
<li class='prayer'><p class='words'>“Jesus, remember me when You come into Your kingdom!”</p><p class='care'>A man with only hours to live. Luke 23:42</p></li>
</ul>
<div class='stand'><p class='label'>His promise</p><p>“The one who comes to Me I will never drive away.”</p><p class='care ref'>John 6:37</p></div>`, { id: 'begin' }),
    band(`<h2>Your first steps</h2>
<ol class='steps2'>
<li><div><b>Tell one person.</b> Somebody you trust, today.</div></li>
<li><div><b>Read about Him.</b> Open a Bible at Mark. It is the shortest of the four books about His life. Read one page a day.</div></li>
<li><div><b>Find a church</b> that believes the Bible and prays for the sick. Tell them that you are new, and ask them about being baptised.</div></li>
<li><div><b>Talk to Him every day.</b> Out loud, in the car, in bed. Our <a href='/40'>forty days of prayer</a> can help you begin. They are free.</div></li>
</ol>`, { mist: 1 }),
    band(`<h2>If you are sick, or someone you love is</h2>
<p>You do not have to be well to come to Jesus, and being sick does not mean that He has turned away. Ask Him. Ask again. And please keep seeing your doctor.</p>
${doors(door('/pray', 'Pray with me now', 'A short prayer, for you or for someone you love.'), door('/night', 'It is night, and it is heavy', 'A quiet page for tonight, and people you can call.'))}`),
  ],
},
{
  path: '/about', windows: null, kicker: 'About',
  title: 'Who is Graham Marsland?', h1: 'Who is Graham?',
  description: 'Graham Marsland, of Melbourne, Australia, wrote How to Pray for the Sick and Expect a Miracle. Who Graham is, what the book teaches, and how this work is paid for.',
  lede: 'Graham Marsland wrote the book, and reads it to you in the audiobook.',
  main: [
    band(`<h2>A promise, and the one who makes it</h2>
<p>Graham lives in Melbourne, Australia, and spent more than twenty years in management consulting and private equity. In that work you learn to judge a promise by the person who makes it.</p>
<p>Then Graham did the same with the promises of God, and wrote:</p>
<div class='stand'><p>“He has never broken His word.”</p></div>
<p>The book is for ordinary believers. You do not have to be a pastor, and you do not have to be brave. Graham writes openly about “the fear of looking foolish”.</p>`),
    band(`<h2>What Graham teaches</h2>
<ul class='dont'>
<li>Find what God has said in His Word. Ask Him to do what He said. Expect Him to do it.</li>
<li>God is willing to heal. The man with leprosy asked, and Jesus said, “I am willing.”</li>
<li>“Never, ever blame the sick person.” Not their faith, and not yours.</li>
<li>“You will not see every person you pray for healed on the spot. I will be honest with you about that.”</li>
<li>Keep seeing your doctor, and keep taking your medicine.</li>
</ul>
<p><a href='/is-it-gods-will-to-heal-me'>Is it God’s will to heal me? Read what the Bible says.</a></p>`, { mist: 1 }),
    band(`<h2>How this work is paid for</h2>
<p>Who pays? Jesus. He paid for it all. So the prayers, the prayer cards, the films, the podcast, the forty days and the whole audiobook cost you nothing.</p>
<p>Some things have a price, and those who buy them help to pay for the rest: the printed book, <a href='/course'>the course</a> and <a href='${SHOP}/?utm_source=book-site&amp;utm_medium=about'>the clothes and gifts in our shop</a>. You never have to buy anything to find a prayer here.</p>
<p>This website is run by Infinite Intelligence Pty Ltd, Australia. The people and places in our films and in many of our pictures are made with artificial intelligence.</p>`),
    band(`<h2>Would you like to go on?</h2>
${doors(door('/free?utm_source=about', 'Hear the whole book, free', 'Read by Graham. A little under four hours.'), door('/hosts', 'Invite Graham to your show', 'For podcasts, radio and writers.'), door('/church', 'Bring this to your church', 'How your church can pray for its sick together.'), door('/help#write', 'Write to Graham', 'A question, or something that needs putting right.'))}`, { mist: 1 }),
  ],
},
{
  path: '/next', windows: ['prayer', 'pottery', 'roses'], kicker: 'You have begun',
  title: 'What now?', h1: 'What now?',
  description: 'You prayed, you listened, or you gave someone a prayer. One next step, wherever you are.',
  lede: 'You prayed, or you listened, or you sent a prayer. Choose one next step. One is enough.',
  main: [
    band(`<h2>I prayed for someone</h2>
<ol class='steps2'>
<li><div><b>Go back and ask.</b> “How is it now?”</div></li>
<li><div><b>Is it better?</b> Thank Jesus with them, and tell somebody. Ask them to go to their doctor, and not to stop any medicine by themselves.</div></li>
<li><div><b>Is it the same?</b> Ask if you may pray again. Never blame them, and do not blame yourself.</div></li>
<li><div><b>Tell them you have not forgotten.</b> “I am still praying for you.”</div></li>
</ol>
${doors(door('/send?utm_source=next', 'Send them a prayer', 'It takes less than a minute.'), door('/pray?utm_source=next#not-yet', 'I do not see it yet', 'Words for when you are still waiting.'), door('/40?utm_source=next', 'Keep praying, for forty days', 'One short prayer each morning. Free.'))}`),
    band(`<h2>I listened to the book</h2>
${doors(door('/free-copy?utm_source=next', 'Give it to one person', 'Somebody you know is praying for someone sick. The whole audiobook is free for them too.'), door('/course?utm_source=next', 'Learn it one step at a time', `The course: a welcome and fourteen lessons, from 1 January. Each ends with one thing to do that week. ${COURSE}`), door('/church/kit?utm_source=next', 'Do it with your church this Sunday', 'A free kit: the words, the slides and the cards.'))}`, { mist: 1 }),
    band(`<h2>I want to pray with other people</h2>
<p>You were never meant to do this alone. Find one friend who will pray with you each week, and find a church where the sick are prayed for.</p>
${doors(door('/the-app?utm_source=next', 'The free prayer app', 'Ask for prayer, and pray for others. Australia and New Zealand first, in January.'), door('/church?utm_source=next', 'Ask your pastor', 'A film and a few words you can send to them.'))}`),
    band(`<h2>I am only beginning with Jesus</h2>
${doors(door('/jesus', 'Who is Jesus?', 'Who He is, and how to begin with Him today.'))}
<p class='center'>Keep seeing your doctor. Jesus is the healer.</p>`, { mist: 1 }),
  ],
},
{
  path: '/help', windows: ['pottery', 'greeting', 'bumper'], kicker: 'Help',
  title: 'Help and contact', h1: 'How can we help?',
  description: 'Lost your audiobook or course link? A question about an order, a refund or our emails? The answers, and how to write to us.',
  lede: 'Find your question. If it is not here, write to us.',
  main: [
    band(`<div class='stand'><p class='label'>If it cannot wait</p><p>In an emergency, call your emergency services now.</p></div>
<p>If tonight feels too heavy, <a href='/night'>this page has people you can call</a>, at any hour.</p>
<h2>The audiobook</h2>
${q('free-link', 'I lost my link to the free audiobook', `<p>Look first in your email, and in your junk mail, for the letter with your link. If you cannot find it, <a href='/free'>type your first name and email again</a>, and the player opens.</p>`)}
${q('paid-link', 'I bought the audiobook and lost my link', `<p>Go to <a href='/audiobook'>the audiobook page</a> and look for “Already bought it?” Type the email address you paid with, and your link is sent again.</p>`)}
${q('app-listen', 'How do I listen on my phone?', `<p>Open your link and press play. It remembers where you stopped. There is nothing to install.</p>`)}
<h2>The course</h2>
${q('course-link', 'I lost my link to the course', `<p>At the foot of <a href='/course'>the course page</a>, type the email address you paid with, and your link is sent again.</p>`)}
${q('course-when', 'When does the course open?', `<p>The Welcome and Lesson One open on Friday 1 January 2027, 7 pm in Melbourne. Then two lessons open each Friday, until 19 February.</p>`)}
${q('course-back', 'Can I have my money back?', `<p>Yes. If a lesson does not open on its day, you can have all your money back. If you change your mind for any reason, tell us by 31 January 2027 and you will have all your money back. Reply to the email you received.</p>`)}
<h2>The book</h2>
${q('book-order', 'My book has not arrived, or it is damaged', `<p>The book is printed, sent and refunded by Amazon. Open “Your orders” on Amazon, and choose the book.</p>`)}
${q('book-lang', 'Is the book in my language?', `<p>For now the book is only in English. There are free prayers <a href='/es' lang='es' hreflang='es'>en español</a> and <a href='/pt' lang='pt' hreflang='pt'>em português</a>.</p>`)}
<h2>The shop</h2>
${q('shop-order', 'Where is my order? Can I change it or send it back?', `<p>Each piece is made after you order it, so it takes a little time. <a href='${SHOP}/postage-and-returns'>Postage, returns and contact</a> has the times and the prices, and the form for questions about an order. If a piece is faulty or damaged, tell us there within 30 days, with a photograph and your order number.</p>`)}
<h2>Our emails</h2>
${q('no-mail', 'The email did not come', `<p>Wait a few minutes, and look in your junk mail. Check that your address was typed correctly, and try once more.</p>`)}
${q('stop-mail', 'How do I stop the emails?', `<p>Press “unsubscribe” at the foot of any of our emails. One press is enough.</p>`)}
${q('details', 'What do you know about me?', `<p>Very little, and we never sell it. <a href='/privacy'>Our privacy page</a> says it in plain words. To see, correct or delete it, write to us.</p>`)}
<h2>Prayer</h2>
${q('pray-for-me', 'Will you pray for me?', `<p>Please begin here, now: <a href='/pray'>a prayer for you, or for someone you love</a>. Then ask your own church. The Bible tells the sick to call the elders of the church to pray over them (James 5:14).</p><p>Please do not send us details of an illness by email. Our <a href='/the-app'>free prayer app</a> is made for asking, and opens first in Australia and New Zealand, in January.</p>`)}
${q('promise', 'Do you promise that I will be healed?', `<p>No. Nobody should promise that. We tell you what the Bible says, we ask Jesus, and we never blame anyone who is still sick. Please keep seeing your doctor and keep taking your medicine.</p>`)}`),
    band(`<h2>Write to us</h2>
<p>For anything else, write to Graham: <a class='mail' href='mailto:${MAIL}?subject=A%20question%20from%20the%20website'>${MAIL}</a></p>
<p>If it is about something you bought, please write from the same email address, so that we can find it.</p>
<ul class='more'><li><a href='/church'>For churches</a></li><li><a href='/hosts'>For podcasts, radio and writers</a></li><li><a href='/about'>Who is Graham?</a></li></ul>`, { id: 'write', mist: 1 }),
  ],
},
{
  path: '/hosts', windows: ['stage', 'listen', 'greeting'], kicker: 'For podcasts, radio and writers',
  title: 'Invite Graham Marsland to your show', h1: 'Somebody listening tonight knows someone who is sick',
  description: 'For podcast hosts, radio and writers: who Graham Marsland is, six questions to ask, what the book teaches, and one address to give your listeners.',
  lede: 'Give them something they can do before they fall asleep. Here is all you need.',
  main: [
    band(`<h2>Six questions to ask Graham</h2>
<ol class='steps2'>
<li><div>A friend says, “I am sick.” What do I say first, and what should I never say?</div></li>
<li><div>What is “the fear of looking foolish”, and how do you pray with it?</div></li>
<li><div>After twenty years of business deals, what made you read God’s promises like a contract?</div></li>
<li><div>Why do so many prayers describe the problem and never ask?</div></li>
<li><div>What happened in a crowded foyer in Perth, when a young woman walked against the crowd and asked you to pray?</div></li>
<li><div>What do you say to someone who has prayed for years and is still sick?</div></li>
</ol>`),
    band(`<h2>So that nothing surprises you on air</h2>
<p>Christians do not all say the same about healing. This is what the book teaches, plainly:</p>
<ul class='dont'>
<li>God is willing to heal, and any believer may pray for the sick.</li>
<li>No one can promise that a person will be healed, and Graham does not.</li>
<li>The sick are never blamed.</li>
<li>Prayer is never instead of a doctor.</li>
</ul>`, { mist: 1 }),
    band(`<h2>Words you can read out</h2>
${copy('bio', 'Graham Marsland lives in Melbourne, Australia, and spent more than twenty years in management consulting and private equity, learning to judge a promise by the one who makes it. Graham is the author of How to Pray for the Sick and Expect a Miracle, and reads the audiobook.', 'Copy these words')}
<h3>One address for your listeners</h3>
<p>The whole audiobook is free. This address is short enough to say:</p>
${copy('say', 'JesusIsTheHealer.shop/free', 'Copy the address')}
<p class='hint'>It opens the sign-up page for the free audiobook. It asks for a first name and an email address.</p>`),
    band(`<h2>For you, before the show</h2>
${doors(door('/free?utm_source=hosts', 'Hear the whole book, free', 'A little under four hours, in fourteen chapters.'), door('/podcast', 'Our own podcast', 'Conversations that come from the book.'), door('/audiobook-cover.webp', 'The cover picture', 'Open it, and save it for your page.'))}`, { mist: 1 }),
    band(`<h2>Invite Graham</h2>
<p>Tell us the name of your show, who listens, and which question you would begin with. Graham is in Melbourne, so please say which country you are in, and we will look for a time that suits you both.</p>
<p><a class='btn gold' href='mailto:${MAIL}?subject=An%20invitation%20to%20our%20show&amp;body=The%20name%20of%20our%20show%3A%0AWho%20listens%3A%0AOur%20country%3A%0AThe%20question%20we%20would%20begin%20with%3A%0A'>Write the invitation</a></p>
<p class='hint'>Or write to <span class='mail'>${MAIL}</span></p>`, { id: 'write' }),
  ],
},
];
