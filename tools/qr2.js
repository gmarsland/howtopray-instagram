// Runs every remaining back replacement inside a same-origin frame, so the driver survives page loads.
// Jobs in localStorage 'qrjobs'; log in 'qrlog'. Start with __qrAll(); stop with window.__qrStop = true.
(() => {
  const B = '/store/howtoprayforthesickandexpectamiracle/api';
  const ADM = '/store/howtoprayforthesickandexpectamiracle';
  const RAW = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/main/media/merchandise/label/';
  if (!window.__sleepW) {
    window.__sleepW = new Worker(URL.createObjectURL(new Blob(['onmessage=e=>setTimeout(()=>postMessage(e.data.id),e.data.ms)'], {type: 'text/javascript'})));
    window.__sleepCb = {}; window.__sleepN = 0;
    window.__sleepW.onmessage = e => { const f = window.__sleepCb[e.data]; delete window.__sleepCb[e.data]; if (f) f(); };
  }
  const sleep = ms => new Promise(r => { const id = ++window.__sleepN; window.__sleepCb[id] = r; window.__sleepW.postMessage({id, ms}); });
  const until = async (fn, ms = 90000, step = 400) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = fn(); if (v) return v; } catch (e) {} await sleep(step); } return null; };
  const log = m => { const l = localStorage.getItem('qrlog') || ''; localStorage.setItem('qrlog', (l + new Date().toISOString().slice(11, 19) + ' ' + m + '\n').slice(-12000)); };
  const Q = () => JSON.parse(localStorage.getItem('qrjobs'));
  const saveQ = q => localStorage.setItem('qrjobs', JSON.stringify(q));
  const api = async (path) => { const r = await fetch(B + path, {headers: __H()}); return r.json(); };
  const setCombined = async (cid, ids) => { await __cset(cid, {combinedOffers: ids}); const c = await __cget(cid); return (c.combinedOffers || []).map(o => o.id).join(',') === ids.join(','); };

  const frame = () => {
    let f = document.getElementById('__qrf');
    if (!f) { f = document.createElement('iframe'); f.id = '__qrf'; f.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483000;border:0;background:#fff'; document.body.appendChild(f); }
    return f;
  };
  const load = async (url) => { const f = frame(); await new Promise(res => { f.onload = () => res(); f.src = url; }); return f; };

  const designer = async (W, j) => {
    const D = W.document;
    const btnText = t => [...D.querySelectorAll('button')].find(b => b.textContent.replace(/\s+/g, '') === t.replace(/\s+/g, ''));
    const dragImgs = () => { const st = W.Konva && W.Konva.stages[0]; return st ? st.find('Image').filter(n => n.draggable() && n.isVisible()) : []; };
    const sizeLabel = () => [...D.querySelectorAll('*')].find(e => e.childElementCount === 0 && /^\d+\.\d+"\s*x\s*\d+\.\d+"$/.test(e.textContent.trim()));
    const back = await until(() => btnText('Back Printed') || btnText('Back'), 60000); if (!back) throw new Error('no back side');
    await until(() => W.Konva && W.Konva.stages[0] && dragImgs().length, 30000);
    await sleep(1000);
    back.click(); await sleep(2500);
    const before = dragImgs().length;
    if (!before) throw new Error('no artwork on back');
    // select the back artwork
    const st = W.Konva.stages[0]; const imgs = dragImgs(); const img = imgs[imgs.length - 1];
    const r = img.getClientRect(); const c = st.container().getBoundingClientRect();
    const x = c.x + r.x + r.width / 2, y = c.y + r.y + r.height / 2; const el = D.elementFromPoint(x, y);
    const o = {bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: 1, pointerId: 1, pointerType: 'mouse', isPrimary: true, view: W};
    for (const t of ['pointerover', 'mouseover', 'pointermove', 'mousemove', 'pointerdown', 'mousedown']) el.dispatchEvent(t.startsWith('pointer') ? new W.PointerEvent(t, o) : new W.MouseEvent(t, o));
    await sleep(80);
    for (const t of ['pointerup', 'mouseup', 'click']) el.dispatchEvent(t.startsWith('pointer') ? new W.PointerEvent(t, {...o, buttons: 0}) : new W.MouseEvent(t, {...o, buttons: 0}));
    if (!(await until(sizeLabel, 6000, 200))) throw new Error('could not select back artwork');
    const lab = sizeLabel().textContent.trim();
    let p = sizeLabel(); for (let k = 0; k < 4 && p; k++) { if (p.querySelectorAll('button').length >= 2) break; p = p.parentElement; }
    const del = p && p.querySelectorAll('button')[0]; if (!del) throw new Error('no delete button');
    del.click();
    if (!(await until(() => dragImgs().length < before, 8000, 200))) throw new Error('artwork not deleted');
    // upload the new back
    const resp = await fetch(RAW + j.f); if (!resp.ok) throw new Error('fetch ' + resp.status);
    const blob = await resp.blob(); const file = new W.File([blob], j.f, {type: 'image/png'});
    const inp = [...D.querySelectorAll('input[type=file]')][1]; const dt = new W.DataTransfer(); dt.items.add(file); inp.files = dt.files; inp.dispatchEvent(new W.Event('change', {bubbles: true}));
    if (!(await until(() => dragImgs().length >= before && sizeLabel(), 120000, 500))) throw new Error('new back did not appear');
    await sleep(1500);
    const lab2 = sizeLabel() ? sizeLabel().textContent.trim() : '?';
    if (lab2 !== lab) throw new Error('size changed ' + lab + ' -> ' + lab2);
    const cont = await until(() => { const b = btnText('Continue'); return b && !b.disabled ? b : null; }, 30000); if (!cont) throw new Error('no continue');
    cont.click();
    return lab + ' ' + blob.size;
  };

  window.__qrOne = async (i) => {
    const q = Q(); const j = q[i]; const id = j.light[0];
    log(i + ' start ' + j.k + ' ' + j.g);
    if (!(await setCombined(j.c, j.order.filter(x => x !== id)))) throw new Error('detach failed');
    const o = await api('/offers/' + id); j.upd0 = o.updatedAt; j.cust = o.customizationId; saveQ(q);
    let info;
    try {
      const f = await load(ADM + '/admin/v3/designer/' + o.customizationId + '/offer/' + id);
      info = await designer(f.contentWindow, j);
      // wait for the save to finish and the frame to land on the product page
      const ok = await until(() => { try { const w = frame().contentWindow; return w.location.pathname.includes('/products/all/' + id) && w.document.readyState === 'complete' && !/Uploading assets/.test(w.document.body.innerText); } catch (e) { return null; } }, 600000, 1500);
      if (!ok) throw new Error('save did not finish');
      await sleep(1500);
    } finally {
      const back = await setCombined(j.c, j.order);
      const o2 = await api('/offers/' + id);
      const q2 = Q(); q2[i].done = (back ? 'attached' : 'ATTACH FAILED') + ' ' + (o2.updatedAt !== j.upd0 ? 'updated' : 'NOT UPDATED') + ' ' + new Date().toISOString(); saveQ(q2);
      log(i + ' ' + q2[i].done + (info ? ' ' + info : ''));
      if (!back) { window.__qrStop = true; }
    }
    return info;
  };

  window.__qrAll = async () => {
    window.__qrStop = false; window.__qrState = 'running';
    let fails = 0;
    for (let i = 0; i < Q().length; i++) {
      if (window.__qrStop) break;
      const j = Q()[i]; if (j.done && /attached updated/.test(j.done)) continue;
      try { await window.__qrOne(i); fails = 0; }
      catch (e) { log(i + ' ERROR ' + e.message); fails++; if (fails >= 2) { window.__qrStop = true; log('stopped after two errors in a row'); } }
      await sleep(1500);
    }
    window.__qrState = 'finished'; log('ALL DONE or stopped');
    const f = document.getElementById('__qrf'); if (f) f.remove();
  };
  window.__qr2Loaded = true;
})();
