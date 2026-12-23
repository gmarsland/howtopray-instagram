// Builds the pieces in localStorage 'fwquiet' one at a time in a second window.
// Needs 'fwjob' (__buildJob). Progress in localStorage 'fwquietdone' {name: address}, log in 'fwquietlog'.
// The runner lives in the second window (it opens with __qbButton()) and builds in the first, because
// Fourthwall saves only in a window that can be seen. In the second window: __qbAll(). Stop with window.__qbStop = true.
(() => {
  const S = '/store/howtoprayforthesickandexpectamiracle';
  const W0 = new Worker(URL.createObjectURL(new Blob(['onmessage=e=>setTimeout(()=>postMessage(e.data.id),e.data.ms)'], {type: 'text/javascript'})));
  const cb = {}; let n = 0; W0.onmessage = e => { const f = cb[e.data]; delete cb[e.data]; if (f) f(); };
  const sleep = ms => new Promise(r => { cb[++n] = r; W0.postMessage({id: n, ms}); });
  const until = async (fn, ms, step = 500) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = fn(); if (v) return v; } catch (e) {} await sleep(step); } return null; };
  const log = m => localStorage.setItem('fwquietlog', ((localStorage.fwquietlog || '') + new Date().toISOString().slice(11, 19) + ' ' + m + '\n').slice(-9000));
  const done = () => JSON.parse(localStorage.fwquietdone || '{}');
  const win = () => { if (window.opener && window.name === 'qbwork') return window.opener; if (!window.__qbW || window.__qbW.closed) throw new Error('second window is closed'); return window.__qbW; };
  window.__qbButton = () => {
    const b = document.createElement('button'); b.textContent = 'Open work window';
    b.style.cssText = 'position:fixed;left:20px;top:20px;z-index:2147483000;padding:24px 40px;font-size:22px;background:#13233f;color:#fff;border-radius:12px';
    b.onclick = () => { window.__qbW = window.open(S, 'qbwork', 'width=1300,height=950'); b.remove(); };
    document.body.appendChild(b);
  };
  window.__qbOne = async (j) => {
    const w = win(); w.__old = 1;
    // a design of ours that failed part way is thrown away without the "Leave site?" question, which would stop the run
    w.__qbDrop = 1;
    w.location.href = S + '/catalog/products/' + j.slug;
    const btn = await until(() => !w.__old && w.location.pathname.endsWith(j.slug) && [...w.document.querySelectorAll('button,a')].find(b => b.textContent.trim() === 'Design now'), 60000);
    if (!btn) throw new Error('no Design now'); await sleep(1500); btn.click();
    if (!(await until(() => /\/designer\//.test(w.location.pathname) && w.document.readyState === 'complete' && [...w.document.querySelectorAll('button')].some(b => /Back/.test(b.textContent)), 60000))) throw new Error('designer did not open');
    w.addEventListener('beforeunload', e => { if (w.__qbDrop) e.stopImmediatePropagation(); }, true); // put in before the page adds its own
    await sleep(3000); w.eval(localStorage.fwjob); w.__res = ''; w.__buildJob(j);
    const end = await until(() => (!/\/designer\//.test(w.location.pathname) && 'left') || (/DONE|ERROR|saving/.test(w.__res || '') && w.__res), 1800000, 700); // saving loads a new page
    if (!end || /ERROR/.test(w.__res || end)) throw new Error('build: ' + String(end).slice(-120));
    // a save asked for while the window was covered does nothing: ask again once it can be seen
    let at = null;
    for (let n = 0; n < 90 && !at; n++) {
      at = await until(() => !/\/designer\//.test(w.location.pathname) && w.location.pathname, 45000, 1000);
      const b = !at && w.document.visibilityState === 'visible' && [...w.document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Save as hidden' && !x.disabled);
      if (b) { log('saving again'); b.click(); }
    }
    if (!at) throw new Error('did not leave the designer after saving');
    await sleep(1500); return win().location.pathname;
  };
  window.__qbAll = async (max = 99) => {
    window.__qbStop = false; let fails = 0, made = 0;
    for (const j of JSON.parse(localStorage.fwquiet)) {
      if (window.__qbStop || made >= max) break; if (done()[j.name]) continue;
      if (win().document.visibilityState !== 'visible') { log('waiting for the window to be seen'); await until(() => win().document.visibilityState === 'visible', 6 * 3600000, 3000); }
      log('start ' + j.name);
      try { const at = await window.__qbOne(j); const d = done(); d[j.name] = at; localStorage.fwquietdone = JSON.stringify(d); made++; fails = 0; log('ok ' + at.split('/').pop()); }
      catch (e) { log('ERROR ' + e.message); if (++fails >= 5) break; }
    }
    log('RUN ENDED');
  };
})();
