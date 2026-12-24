// Two short letters a week to people who bought the course, about the course only: Friday, when the lessons open, and Tuesday, "What happened?".
// From 1 January to 23 February 2027. Nothing is for sale in them. Whoever has had the money back, or has stopped the letters, gets none.
//   COURSE_LETTERS=off   stops all of them (Vercel, Settings, Environment Variables, then a new release)
import { secretFor, sign, safeEqual } from './util.js';
import { LESSONS, letter } from './course.js';

const WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen'];
// For each lesson: what to say, and the one thing to do. The same words as on the page of the lesson.
const SAY = [, , ['“Jesus, thank You for the stripes on Your back. By Your stripes we are healed.”', 'Pray with one other person for somebody who is sick, and begin with this sentence.'],
  ['“Can I pray for you?”', 'Ask one person. If they say yes, lay a gentle hand on their shoulder, and pray.'],
  ['“Father, Your Word says that by His stripes we are healed. That is Your Word. I ask You to do what You said, for this person, in the name of Jesus.”', 'Write down one promise from God. Then pray it out loud with one person.'],
  ['“What would you like Jesus to do for you?”', 'Ask one person this question. Then ask Jesus for what they said.'],
  ['“How is it now?”', 'After you pray for someone, ask this, and listen.'],
  ['“God is good. His Word is true. I will not doubt.”', 'Write it on a card. Then read Mark 9:14-29 out loud with a friend.'],
  ['“Lord, let it be known that You are God.”', 'Pray for one person, even though you feel afraid.'],
  ['“Father, I ask You to heal ______, in the name of Jesus.” Say their name in the gap.', 'Pray for one person. Ask the Father first. Then speak to the sickness.'],
  ['“I am still praying for you.”', 'Send these words to somebody you have prayed for.'],
  ['“Try it out. What has changed?”', 'Use all nine steps once.'],
  ['“I asked. Jesus did it.”', 'Write down one thing God has done for you. Then tell it to one person.'],
  ['“Can I pray for you again?”', 'Go back to somebody you prayed for who is not better yet. Love them, and offer to pray again.'],
  ['“Would you mind if I prayed for you? It will only take a minute.”', 'Ask one friend to be your prayer partner. Pray for the sick together once a week.']];
const say = (n) => 'What to say: ' + SAY[n][0], act = (n) => 'What to do: ' + SAY[n][1], name = (n) => `Lesson ${WORDS[n]}, ${LESSONS[n].title}`;
const BEGIN = 'If you have not begun yet, begin where you are.', CARE = 'Jesus is the healer. Please keep seeing your doctor, and ask everyone you pray for to do the same.', US = 'How to Pray for the Sick';
const TELL = 'Would you like to tell us what happened? Reply to this email. Please leave out the name of the person who is sick.';
const WRITE = 'Write down what happened, even if it was nothing yet. There is a place for it on your course page.';

const DAY = 24 * 3600 * 1000, letters = [];
for (let w = 0; w < 8; w++) {
  const at = LESSONS[w * 2].opens, a = w * 2, b = w === 7 ? null : a + 1, needs = b === null ? [a] : [a, b];
  letters.push({ id: 'fri-' + w, at, needs, make: () => w === 0
    ? ['Your course is open', ['The Welcome and Lesson One are open. They take about twenty minutes together.',
      'Then, this evening, pray out loud, by name, for one person who is sick:', '“Lord, You are the LORD who heals, and You are willing.”', '“Father, I ask You to heal ______, in the name of Jesus.”',
      'Say their name in the gap. It is on the page for Lesson One, to print or to read on your phone.', BEGIN]]
    : b === null
      ? ['The last lesson: ' + LESSONS[a].title, [`${name(a)}, is open. It is the last one, and it takes about ten minutes.`, say(a), act(a), BEGIN]]
      : ['Open now: ' + LESSONS[a].title, [`${name(a)}, is open. It takes about ten minutes.`, say(a), act(a), `Lesson ${WORDS[b]} is open too. You may watch it today, or keep it for Tuesday.`, BEGIN]] });
  letters.push({ id: 'tue-' + w, at: at + 4 * DAY, needs, make: () => w === 0
    ? ['Did you pray for one person?', ['On Friday there were two things to do. Ask one friend to learn with you, and pray for one person who is sick.', 'Did you do one of them? ' + WRITE, 'If you did not, tonight is a good night. It takes less than a minute.', TELL, BEGIN]]
    : b === null
      ? ['Who prays with you?', ['All fourteen lessons are open now, and they stay on your page.', 'Have you asked a friend to pray with you once a week? If not, ask today. Then choose the day and the hour.',
        (site) => ['Forty days of praying for the sick have begun, and you can join on any day: one verse, one prayer and one person each morning, free, until Easter.', 'Join the forty days', site + '/40?utm_source=course&utm_campaign=last'], TELL]]
      : ['What happened?', [`Today is a good day for ${name(b)}.`, say(b), act(b), 'And on Friday, what happened? ' + WRITE, TELL, BEGIN]] });
}
export const LETTERS = letters;
export const HOURS = 20; // a letter may go from its hour until twenty hours later, so a late lesson or a fault for an hour does no harm
export const dueLetter = (now) => LETTERS.find((l) => now >= l.at && now < l.at + HOURS * 3600 * 1000) || null;

// The way out of the letters: a code that holds nothing about the buyer and does not open the course.
const secret = () => secretFor('course-letters', 'STRIPE_SECRET_KEY');
export const stopName = (id) => sign(secret(), 'letters:' + id);
export const stopCode = (id) => { const n = stopName(id); return n + '.' + sign(secret(), 'stop:' + n); };
export function readStop(code) {
  const [n, s, more] = String(code || '').split('.');
  return secret() && n && s && !more && n.length === 32 && safeEqual(s, sign(secret(), 'stop:' + n)) ? n : null;
}

export function courseLetter(l, { link, stop, site }) {
  const [subject, lines] = l.make();
  return letter(subject, [...lines.map((x) => (typeof x === 'function' ? x(site) : x)), CARE, US], ['Open my course', link], ['You receive two short letters a week until 23 February, because you bought the course.', 'Stop these letters', stop]);
}
