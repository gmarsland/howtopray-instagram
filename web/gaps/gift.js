// 24 December 2026: everything in gift-16.js, and one line onward in the emails of days 5, 6 and 7 (web/gaps, step.mjs).
export * from './gift-16.js';
import { giftDailyEmail as base } from './gift-16.js';

const HTML_END = '<p style="margin:0 0 4px;font-style:italic;color:#7d5f1c;">Jesus is the healer.</p>';
const TEXT_END = 'Jesus is the healer.\nGraham Marsland\n';
const ONWARD = {
  5: ['Is there somebody on your mind today? Here is a free prayer, with a place for their name.', 'Pray for them now', '/pray', '#them'],
  6: ['If they are far away, you can send them a prayer today. The words are ready.', 'Send them a prayer', '/send', ''],
  7: ['Would you like to go on?', 'What now? Choose one next step', '/next', ''],
};

export function giftDailyEmail(day, opts) {
  const mail = base(day, opts), on = ONWARD[day];
  if (!mail || !on || !mail.html.includes(HTML_END) || !mail.text.includes(TEXT_END)) return mail;
  const [say, label, page, at] = on, url = opts.origin + page + '?utm_source=email&utm_campaign=onward&utm_content=day-' + day + at;
  return {
    ...mail,
    html: mail.html.replace(HTML_END, () => `<p style="margin:0 0 16px;">${say} <a href="${url.replace(/&/g, '&amp;')}" style="color:#1f3a63;">${label}</a></p>` + HTML_END),
    text: mail.text.replace(TEXT_END, () => `${say}\n${label}: ${url}\n\n` + TEXT_END),
  };
}
