/* One hour, one name, wherever they are. The name and the hour stand after the # sign, which a browser never sends to a website. Nothing is kept here. */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], HOME = 'https://howtoprayforthesickandexpectamiracle.com/together', H = 36e5;
  const clean = (v) => v.replace(/[^\p{L}\p{M}' .\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24).replace(/^\p{Ll}/u, (c) => c.toUpperCase());
  const count = (n) => { try { window.va('event', { name: n }); } catch { /* counting is not needed to pray */ } };
  const hour = (at) => new Intl.DateTimeFormat('en-AU', { hour: 'numeric', minute: '2-digit' }).format(at);
  const day = (at) => { const a = new Date(at), b = new Date(), c = new Date(b.getFullYear(), b.getMonth(), b.getDate() + 1); return a.toDateString() === b.toDateString() ? (a.getHours() >= 17 ? 'Tonight' : 'Today') : a.toDateString() === c.toDateString() ? 'Tomorrow' : new Intl.DateTimeFormat('en-AU', { weekday: 'long', day: 'numeric', month: 'long' }).format(at); };
  const words = (at) => `${day(at)} at ${hour(at)}`;
  const wins = $$('.st .s-w');
  let t = window.__t, lock = null;

  const show = (own) => {
    $$('[data-tg="ask"]').forEach((e) => { e.hidden = true; }); $$('[data-tg="come"]').forEach((e) => { e.hidden = false; });
    $$('[data-n]').forEach((e) => { e.textContent = t.n || 'someone I love'; }); $$('[data-n2]').forEach((e) => { e.textContent = t.n || 'the one I love'; });
    $('#tg-when').textContent = words(t.at); document.title = `Will you pray for ${t.n || 'someone I love'} with me?`;
    if (own) $('#tg-cal').scrollIntoView({ block: 'center' });
    tick();
  };
  const send = (n, at, el) => {
    const link = `${HOME}#for=${encodeURIComponent(n)}&at=${Math.round(at / 1000)}`, x = `Will you pray for ${n || 'someone I love'} with me? ${words(at)}, my time. The link shows it in your time, and the words are there.`;
    const read = () => { el.textContent = `${x} ${link}`; }, copy = () => navigator.clipboard ? navigator.clipboard.writeText(`${x} ${link}`).then(() => { el.textContent = 'The words are copied. Paste them in a message to your friends.'; }, read) : read();
    count('Together: ask');
    if (navigator.share) navigator.share({ text: x, url: link }).then(() => { t = { n, at }; history.replaceState({ t }, ''); show(true); $('#tg-said2').textContent = 'Now put it in your own phone too.'; }, (e) => { if (!e || e.name !== 'AbortError') copy(); });
    else copy();
  };
  // an entry for the calendar, made on this phone (RFC 5545): five minutes, with one sound at the moment itself
  const ics = (n, at) => {
    const z = (d) => new Date(d).toISOString().replace(/[-:]|\.\d+/g, ''), esc = (s) => s.replace(/[\\;,]/g, '\\$&'), w = n || 'someone I love';
    const fold = (l) => { let o = '', b = 0; for (const c of l) { const k = new TextEncoder().encode(c).length; if (b + k > 73) { o += '\r\n '; b = 1; } o += c; b += k; } return o; };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//How to Pray for the Sick//Together//EN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', `UID:${at}-${Math.random().toString(36).slice(2)}@howtoprayforthesickandexpectamiracle.com`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(at)}`, `DTEND:${z(at + 3e5)}`, `SUMMARY:${esc(`Pray for ${w}, together`)}`, `DESCRIPTION:${esc(`Father, thank You that You are the LORD who heals. I bring ${w} to You now, in the name of Jesus.`)}\\n\\nThe whole prayer: https://howtoprayforthesickandexpectamiracle.com/pray`, 'URL:https://howtoprayforthesickandexpectamiracle.com/pray', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0S', `DESCRIPTION:${esc(`Pray for ${w}`)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].map(fold).join('\r\n');
  };
  window.__ics = ics;
  const tick = () => {
    const m = Math.round((t.at - Date.now()) / 6e4), l = $('#tg-left'); let s;
    if (m > 0) s = m >= 2880 ? `In ${Math.round(m / 1440)} days.` : m >= 120 ? `In about ${Math.round(m / 60)} hours, in your own time.` : m === 1 ? 'In 1 minute.' : `In ${m} minutes.`;
    else if (m > -30) { s = 'It is time. Your friends are asked to pray at this moment too.'; if (!lock && navigator.wakeLock) navigator.wakeLock.request('screen').then((x) => { lock = x; }, () => { /* the page works without it */ }); }
    else s = 'The hour has passed. You can still pray now. He hears you.';
    if (l.textContent !== s) l.textContent = s;
    if (m <= 0) wins.forEach((w, i) => setTimeout(() => w.classList.add('on'), i * 500)); // all the windows light up at the hour
    $('#tg-calrow').hidden = m <= 0; setTimeout(tick, Math.max(1000, Math.min(2e4, Math.abs(t.at - Date.now()) + 50)));
  };

  $('#tg-cal').addEventListener('click', () => {
    count('Together: in my phone'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics(t.n, t.at)], { type: 'text/calendar;charset=utf-8' }));
    if (!/iP(hone|ad|od)/.test(navigator.userAgent)) a.download = 'pray-together.ics';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    $('#tg-said2').textContent = `Your phone will ask to add it to your calendar. If it does not ask, set an alarm for ${hour(t.at)}.`;
  });
  $('#tg-on').addEventListener('click', () => send(t.n, t.at, $('#tg-said2')));

  const now = new Date(), at8 = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 20).getTime(), soon = Math.ceil((+now + 6e5) / (H / 2)) * (H / 2), pick = [at8 - now > H ? at8 : soon, at8 + 12 * H, at8 + 24 * H];
  $('#tg-w').innerHTML = pick.map((o, i) => `<div><input type="radio" name="w" id="w${i}" value="${o}"${i ? '' : ' checked'}><label for="w${i}"><span>${day(o)}<br>${hour(o)}</span></label></div>`).join('') + '<div><input type="radio" name="w" id="w9" value=""><label for="w9">Another time</label></div>';
  $('#tg-w').addEventListener('change', (e) => { $('#tg-own').hidden = e.target.id !== 'w9'; });
  $('#tg-form').addEventListener('submit', (e) => {
    e.preventDefault(); const v = $('[name=w]:checked').value, at = v ? +v : new Date($('#tg-d').value).getTime();
    if (!at || at < Date.now()) { $('#tg-said').textContent = 'Choose a day and a time that is still to come.'; $('#tg-own').hidden = false; $('#tg-d').focus(); return; }
    send(clean($('#tg-n').value), at, $('#tg-said'));
  });
  if (t && t.at) show();
})();
