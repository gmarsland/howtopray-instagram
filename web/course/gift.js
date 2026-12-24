// Everything in gift-before-course.js, and one line about the course at the end of the first email, the one that brings the free audiobook (web/course, step.mjs).
// The price is the price of the hour in which the email is sent. When the sale is closed, the line stays away.
export * from './gift-before-course.js';
import { giftEmail as base } from './gift-before-course.js';
import { saleOn, price, OPENS } from './course.js';

const END = /(Graham Marsland<\/p>(?:<p style="margin:0 0 16px;">P\.S\.(?:(?!<\/p>).)*<\/p>)?)<\/td>/s, REASON = '\nYou asked for a free copy of the book at ';
export const courseLine = (now = Date.now()) => 'P.P.S. Would you like to be shown how? ' + (now < OPENS
  ? 'I am making a course: a welcome and fourteen short lessons, one small step at a time. It opens on 1 January. US$25 until 31 December. US$100 from 1 January.'
  : 'There is a course: a welcome and fourteen short lessons, one small step at a time. US$' + price(now).cents / 100 + '.');

export function giftEmail(opts) {
  const mail = base(opts);
  if (!mail || !saleOn() || !END.test(mail.html) || !mail.text.includes(REASON)) return mail;
  const url = opts.origin + '/course?utm_source=gift-email', line = courseLine();
  return {
    ...mail,
    html: mail.html.replace(END, (all, before) => `${before}<p style="margin:0 0 16px;">${line} <a href="${url}" style="color:#1f3a63;">See the course</a></p></td>`),
    text: mail.text.replace(REASON, () => `\n${line}\nSee the course: ${url}\n` + REASON),
  };
}
