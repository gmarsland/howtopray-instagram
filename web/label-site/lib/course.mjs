// The course in the shop (Graham, 24 December 2026): US$25 until 31 December 2026, US$100 from 1 January 2027.
// ON stays false until the thread "Sell the course before 1 January" says that the checkout is open. Then: ON = true, and release.
// Both prices stand in the page. shop-ui.js (course) shows the right one by the server's clock (api/now.mjs), so it changes by itself.
// Never a crossed-out price or "75% off": nobody has paid US$100 yet. No promise of healing.
import { BOOK } from './shell.mjs';
export const ON = false;
export const CHANGES = '2027-01-01T08:00:00Z'; // one moment for the whole world
const GO = (at) => `${BOOK}/course?utm_source=label&amp;utm_medium=${at}&amp;utm_content=course`;
const when = (a, b) => `<span data-until="${CHANGES}">${a}</span><span data-from="${CHANGES}" hidden>${b}</span>`;
export const coursePlace = () => `<section class="cs" id="course" aria-labelledby="course-h"><div class="sh-wide cs-in">
<div><h2 id="course-h">Learn to pray for the sick.</h2>
<p class="cs-w">A course taught by Graham Marsland. A welcome and fourteen lessons, to watch on your phone or computer.</p></div>
<div class="cs-buy"><p class="cs-p">${when('<b>US$25</b> until 31 December', '<b>US$100</b>')}</p>
<p class="cs-n">${when('US$100 from 1 January. Tax included.', 'Tax included.')}</p>
<a class="btn lx-btn-gold" href="${GO('front')}" data-course>${when('Pre-order the course', 'See the course')}</a></div></div></section>`;
