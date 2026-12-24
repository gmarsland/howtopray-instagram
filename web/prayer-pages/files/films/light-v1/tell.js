/* Nothing on this page is kept or sent to us. The letter goes from the visitor's own phone. */
{
const $ = s => document.querySelector(s), v = id => $(id).value.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().replace(/[.!]+$/, '');
const END = ['I am well, and my doctor has looked at it. Thank You, Jesus.', 'It is better, but not all the way yet. We are still praying. Thank You, Jesus.', 'I am still waiting. But I was not alone, and Jesus has not left me.'];
const write = () => {
  const who = v('#t-who'), what = v('#t-what'), by = v('#t-by'), i = [...document.getElementsByName('t-end')].findIndex(r => r.checked);
  const t = `${who ? who + ', ' : ''}${who ? 'may' : 'May'} I tell you something?\n${what ? `This is what was wrong: ${what}. ` : 'I was sick. '}${by ? by[0].toUpperCase() + by.slice(1) : 'Somebody'} prayed for me.\n${END[i < 0 ? 0 : i]}\nWho can I pray for, for you?`;
  $('#t-letter').textContent = t; $('#t-wa').href = 'https://wa.me/?text=' + encodeURIComponent(t); $('#t-sms').href = 'sms:?&body=' + encodeURIComponent(t);
};
$('#tell').addEventListener('input', write); $('#tell').addEventListener('submit', e => e.preventDefault()); write();
$('#t-copy').addEventListener('click', e => navigator.clipboard?.writeText($('#t-letter').textContent).then(() => { e.target.textContent = 'Copied. Paste it in your message.'; }));
$('.tl-row').addEventListener('click', e => { if (e.target.closest('a,button')) window.va?.('event', { name: 'Tell: told somebody' }); });
}
