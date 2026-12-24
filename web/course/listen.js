fetch('/api/course/status').then(r => r.json()).then(s => { const p = document.getElementById('learn'); if (!s.on) return;
  p.querySelector('span').textContent = s.cents < 10000 ? 'I am making a course: a welcome and fourteen short lessons, one small step at a time. It opens on 1 January. US$25 until 31 December. US$100 from 1 January.' : 'There is a course: a welcome and fourteen short lessons, one small step at a time. US$' + s.cents / 100 + '.';
  p.hidden = false; }).catch(() => {});
