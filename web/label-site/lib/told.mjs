// /somebody-told-me: thank the person who told you about Jesus. The page draws a picture with their name in it, to send.
// The name is drawn on the visitor's own device. It is never sent to us, counted, or put in the link.
import { page, SITE, BOOK } from './shell.mjs';
const PATH = '/somebody-told-me';
const TAG = '?utm_source=label&amp;utm_medium=told&amp;utm_content=';
export const toldPage = () => page({
  title: 'Somebody Told Me About Jesus: Thank the One Who Told You', path: PATH, image: SITE + '/told-og.jpg',
  ogTitle: 'Somebody told me about Jesus. Who told you?',
  description: 'Write the name of the person who told you about Jesus, and send them a picture that says thank you. It is free.',
  main: `<link rel="stylesheet" href="/told.css">
<div class="td" data-told="you">
<section class="td-top"><div class="td-in">
  <div class="td-words">
    <p class="td-sent" hidden>Somebody sent you here because you told them about Jesus. Thank you. Now it is your turn.</p>
    <h1>Who told you about Jesus?</h1>
    <p class="td-lede">A grandmother. A friend. A stranger at a bus stop. Somebody did. Write their name, and send them this.</p>
    <form class="td-form" novalidate>
      <label for="td-name">Their name</label>
      <input id="td-name" type="text" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Nan, Pastor Joe, Maria">
      <button type="submit" class="btn lx-btn-gold">Send it to them</button>
      <button type="button" class="btn lx-btn-ghost" data-told-save>Save the picture</button>
      <p class="td-said" role="status" aria-live="polite"></p>
      <p class="td-note">The name stays on your phone. We never see it. If they are with the Lord now, save the picture and keep it.</p>
    </form>
  </div>
  <canvas class="td-pic" width="1080" height="1350" role="img" aria-label="The picture: Somebody told me about Jesus. It was you. Thank you."></canvas>
</div></section>
<section class="td-film" aria-labelledby="td-film-h"><div class="td-in"><div class="td-frame"><button type="button" data-told-film="/song/somebody-told-me-90-v3.mp4" aria-label="Play the film with sound, ninety seconds"><img src="/song/somebody-told-me-90-v3.webp" alt="" width="720" height="1280" loading="lazy"><span class="btn lx-btn-gold" aria-hidden="true">Play the film</span></button></div>
  <div class="td-film-w"><h2 id="td-film-h">The question began with a song.</h2><p>\u201cSomebody Told Me\u201d is ninety seconds long. In eighteen places, somebody asks who told you. Listen for the answer.</p><p class="td-worn"><a class="btn lx-btn-gold" href="/?utm_source=label&amp;utm_medium=told-film#in-the-film">See the clothes in the film</a></p><p class="td-ai">The people, the places and the song are made with artificial intelligence. The clothes and their words are the ones in the shop.</p></div></div></section>
<section class="td-next"><div class="td-in3">
<div><h2>Ask everybody.</h2><p>Put the question in your church chat, your family chat or your story. Every answer will be a different name.</p><p><button type="button" class="btn navy" data-told-ask>Ask my group</button></p><p class="td-said3" role="status" aria-live="polite"></p></div>
  <div><h2>Now be somebody.</h2><p>Is there a person who came to mind, who is sick or worried? Send them a short, free prayer.</p><p><button type="button" class="btn navy" data-told-prayer>Send the free prayer</button></p><p class="td-said2" role="status" aria-live="polite"></p></div>
  <div><h2>Did nobody tell you?</h2><p>Then let this be the day. Jesus loves you, and you can speak to Him now. The words are ready for you.</p><p><a class="btn line" href="${BOOK}/pray${TAG}prayer#tonight">Read the prayer</a></p></div>
  <div><h2>Let your back tell them.</h2><p>Hoodies, jumpers and T-shirts with JESUS is the healer on the front, and a line on the back that people ask about.</p><p><a class="btn line" href="/${TAG}shop">See the clothes</a></p></div>
</div>
<p class="td-care">Nothing sold here is a promise of healing. Keep seeing your doctor.</p></section>
</div>
<script src="/told.js" defer></script>`,
});

// /christmas: the birthday of Jesus. People sign His card and send it on. Then what can be bought and used the same day
// (a download, and the Kindle book), and last the clothes, which are made after the order and do not arrive by Christmas.
const X = '?utm_source=label&amp;utm_medium=christmas&amp;utm_content=';
const PRAYERS = '/shop/52-prayers-for-the-sick-to-print-at-home';
const WEAR = [['hoodie', 'heavyweight-hoodie--jesus-is-the-healer', 'navy', '9100c628', 'The navy hoodie', 'A man in a navy hoodie that says JESUS is the healer, in an empty skate bowl'],
  ['hoodie', 'heavyweight-hoodie--jesus-is-the-healer', 'pink', '88d64ea6', 'The pink hoodie', 'A woman in a pink hoodie that says JESUS is the healer, with hot air balloons behind']];
export const christmasPage = () => page({
  title: 'Happy Birthday, Jesus: Sign His Christmas Card', path: '/christmas', image: SITE + '/christmas-og.jpg',
  ogTitle: 'Whose birthday is it? Sign His card.',
  description: 'Christmas is the birthday of Jesus. Sign His card and send it to a friend, free. Then print 52 prayers for the sick at home, tonight.',
  main: `<link rel="stylesheet" href="/told.css">
<div class="td" data-told="christmas">
<section class="td-top"><div class="td-in">
  <div class="td-words">
    <p class="td-sent" hidden>Somebody signed His card and sent it to you. Now add your name.</p>
    <h1>Whose birthday is it?</h1>
    <p class="td-lede">Christmas belongs to Jesus. Sign His card with your name, or your whole family, and send it to somebody you love.</p>
    <form class="td-form" novalidate>
      <label for="td-name">Your name</label>
      <input id="td-name" type="text" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Ruth, or the Taylor family">
      <button type="submit" class="btn lx-btn-gold">Sign it and send it</button>
      <button type="button" class="btn lx-btn-ghost" data-told-save>Save the card</button>
      <p class="td-said" role="status" aria-live="polite"></p>
      <p class="td-note">It is free. Your name stays on your phone. We never see it.</p>
      <p class="td-note"><a class="td-down" href="#tonight">Need a present today? See what you can have tonight.</a></p>
    </form>
  </div>
  <canvas class="td-pic" width="1080" height="1350" role="img" aria-label="The card: Happy birthday, Jesus."></canvas>
</div></section>
<section class="td-verse"><blockquote>“Today in the City of David a Savior has been born to you. He is Christ the Lord!”</blockquote><p>Luke 2:11</p></section>
<section class="td-next td-them"><div class="td-w"><h2>Is somebody not well this Christmas?</h2><p>There is a Christmas prayer for them. You say their name, and the words are free.</p><p><a class="btn navy" href="${BOOK}/christmas${X}them#them">Pray for them now</a></p></div></section>
<section class="td-next" id="tonight"><div class="td-w"><h2>Something to give tonight</h2><p>No parcel to wait for. You can have both of these today.</p></div>
<div class="td-in2">
  <div class="td-buy"><a href="${PRAYERS}${X}prayers"><img src="/christmas-prayers.jpg" alt="Five of the printed prayer cards: before an operation, when you cannot sleep, for a sick child" width="900" height="900" loading="lazy"></a>
    <h3>52 prayers for the sick, to print at home</h3>
    <p>Is somebody you love not well this Christmas? Print the cards tonight. Put one beside the bed, one in your pocket, and one in a Christmas card for the person who is caring for them. Each has a Bible verse, and a prayer with a gap for a name.</p>
    <p class="td-price">US$7. The files come to you by email.</p>
    <p><a class="btn navy" href="${PRAYERS}${X}prayers">Get the prayers</a></p></div>
  <div class="td-buy"><a href="${BOOK}/buy/kindle"><img src="${BOOK}/ebook-cover.webp" alt="The cover of the book, How to Pray for the Sick and Expect a Miracle" width="420" height="672" loading="lazy" class="td-cover"></a>
    <h3>The book, on Kindle</h3>
    <p>How to Pray for the Sick and Expect a Miracle. Fourteen short chapters, for the quiet hour when the visitors have gone. Read it tonight on your phone, tablet or Kindle.</p>
    <p class="td-price">Sold by Amazon.</p>
    <p><a class="btn navy" href="${BOOK}/buy/kindle">Buy the Kindle book</a></p></div>
</div></section>
<section class="td-next td-wear"><div class="td-w"><h2>Then wear His name into the new year</h2><p>Each piece is made after you order it, so it will not arrive for Christmas. It says JESUS is the healer on the front, and a line on the back that people ask about.</p></div>
<div class="td-in2">${WEAR.map(([s, k, c, id, name, alt]) => `<a class="td-piece" href="/shop/${s}?g=${k}&amp;c=${c}&amp;utm_source=label&amp;utm_medium=christmas&amp;utm_content=${c}-hoodie"><img src="/shop-people/${id}.webp" alt="${alt}" width="900" height="1200" loading="lazy"><b>${name}</b></a>`).join('')}</div>
<p class="td-w"><a class="btn line" href="/${X}shop">See the whole shop</a></p>
<p class="td-w sh-small">The people and places in these pictures are made with artificial intelligence.</p></section>
<section class="td-next td-last"><div class="td-w"><h2>Is there an empty chair this year?</h2><p>Send a short, free prayer to somebody who is sick. A message may be the best present they receive.</p><p><button type="button" class="btn navy" data-told-prayer>Send the free prayer</button></p><p class="td-said2" role="status" aria-live="polite"></p></div>
<p class="td-care">Nothing sold here is a promise of healing. Keep seeing your doctor.</p></section>
</div>
<script src="/told.js" defer></script>`,
});
