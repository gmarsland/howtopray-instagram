// The course in the shop (Graham, 24 December 2026): US$25 until 31 December 2026, US$100 from 1 January 2027.
// ON since 24 December 2026, when the thread "Sell the course before 1 January" wrote that the course can be bought. ON = false takes it away.
// Both prices stand in the page. shop-ui.js (course) shows the right one by the server's clock (api/now.mjs), so it changes by itself.
// Never a crossed-out price or "75% off": nobody has paid US$100 yet. No promise of healing.
import { BOOK } from './shell.mjs';
// OFF since 31 December 2026: /course says that the course is not open yet, because the first lessons are not recorded. It comes back with a new day and
// price: write them in the words below, set ON = true here and COURSE_ON = true in public/shop-ui.js, then build.
export const ON = false;
export const CHANGES = '2027-01-01T08:00:00Z'; // one moment for the whole world
const GO = (at) => `${BOOK}/course?utm_source=label&amp;utm_medium=${at}&amp;utm_content=course`;
const when = (a, b) => `<span data-until="${CHANGES}">${a}</span><span data-from="${CHANGES}" hidden>${b}</span>`;
export const coursePlace = () => `<section class="cs" id="course" aria-labelledby="course-h"><div class="sh-wide cs-in">
<img class="cs-im" src="/covers/course-rain-v1.webp" width="720" height="960" loading="lazy" decoding="async" alt="At night in the rain, a young man holds his yellow umbrella over an older woman">
<div class="cs-t"><h2 id="course-h">Learn how to pray for someone who is sick.</h2>
<p class="cs-w">Fourteen short video lessons with Graham Marsland, and one small step to do each week.</p>
<p class="cs-p">${when('<b>US$25</b> until 31 December', '<b>US$100</b>')}</p>
<p class="cs-n">${when('US$100 from 1 January. Tax included.', 'Tax included.')}</p>
<a class="btn lx-btn-gold" href="${GO('front')}" data-course>${when('Pre-order the course, US$25', 'Get the course, US$100')}</a>
<p class="cs-n cs-l">${when('This is a pre-order. The first lesson opens on 1&nbsp;January 2027, then two each Friday.', 'Two lessons open each Friday until 19 February 2027.')}</p></div></div></section>`;
