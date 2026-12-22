// Replaces the back print of light label products with the v3 back (same code block on every colour).
// State lives in localStorage 'qrjobs'. Progress log in localStorage 'qrlog'.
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
  const log = m => { const l = localStorage.getItem('qrlog') || ''; localStorage.setItem('qrlog', (l + new Date().toISOString().slice(11, 19) + ' ' + m + '\n').slice(-6000)); };
  const Q = () => JSON.parse(localStorage.getItem('qrjobs'));
  const saveQ = q => localStorage.setItem('qrjobs', JSON.stringify(q));
  const api = async (path, opt = {}) => { const r = await fetch(B + path, {...opt, headers: {...__H(), ...(opt.headers || {})}}); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {} return {s: r.status, j, t}; };
  const setCombined = async (cid, ids) => { await __cset(cid, {combinedOffers: ids}); const c = await __cget(cid); return (c.combinedOffers || []).map(o => o.id).join(',') === ids.join(','); };
  const btnText = t => [...document.querySelectorAll('button')].find(b => b.textContent.replace(/\s+/g, '') === t.replace(/\s+/g, ''));
  const dragImgs = () => { const st = window.Konva && Konva.stages[0]; return st ? st.find('Image').filter(n => n.draggable() && n.isVisible()) : []; };
  const sizeLabel = () => [...document.querySelectorAll('*')].find(e => e.childElementCount === 0 && /^\d+\.\d+"\s*x\s*\d+\.\d+"$/.test(e.textContent.trim()));
  const selectArt = async () => {
    const st = Konva.stages[0]; const imgs = dragImgs(); const img = imgs[imgs.length - 1]; if (!img) return false;
    const r = img.getClientRect(); const c = st.container().getBoundingClientRect();
    const x = c.x + r.x + r.width / 2, y = c.y + r.y + r.height / 2; const el = document.elementFromPoint(x, y);
    const o = {bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: 1, pointerId: 1, pointerType: 'mouse', isPrimary: true, view: window};
    for (const t of ['pointerover', 'mouseover', 'pointermove', 'mousemove', 'pointerdown', 'mousedown']) el.dispatchEvent(t.startsWith('pointer') ? new PointerEvent(t, o) : new MouseEvent(t, o));
    await sleep(80);
    for (const t of ['pointerup', 'mouseup', 'click']) el.dispatchEvent(t.startsWith('pointer') ? new PointerEvent(t, {...o, buttons: 0}) : new MouseEvent(t, {...o, buttons: 0}));
    return !!(await until(sizeLabel, 5000, 200));
  };
  const upload = async (url, name) => { const r = await fetch(url); if (!r.ok) throw new Error('fetch ' + r.status); const b = await r.blob(); const f = new File([b], name, {type: 'image/png'}); const inp = [...document.querySelectorAll('input[type=file]')][1]; const dt = new DataTransfer(); dt.items.add(f); inp.files = dt.files; inp.dispatchEvent(new Event('change', {bubbles: true})); return b.size; };

  // In the designer for job i: replace the back, press Continue, wait for the product page.
  window.__qrDesigner = async (i) => {
    const q = Q(); const j = q[i]; const id = j.light[0];
    const back = await until(() => btnText('Back Printed') || btnText('Back'), 60000); if (!back) throw new Error('no back side');
    await until(() => window.Konva && Konva.stages[0] && dragImgs().length, 30000);
    back.click(); await sleep(2500);
    const before = dragImgs().length;
    if (!before) throw new Error('no artwork on back');
    if (!(await selectArt())) throw new Error('could not select back artwork');
    const lab = sizeLabel().textContent.trim();
    let p = sizeLabel(); for (let k = 0; k < 4 && p; k++) { if (p.querySelectorAll('button').length >= 2) break; p = p.parentElement; }
    const del = p && p.querySelectorAll('button')[0]; if (!del) throw new Error('no delete button');
    del.click();
    if (!(await until(() => dragImgs().length < before, 8000, 200))) throw new Error('artwork not deleted');
    log(i + ' deleted old back ' + lab);
    const sz = await upload(RAW + j.f, j.f);
    const ok = await until(() => dragImgs().length >= before && sizeLabel(), 120000, 500);
    if (!ok) throw new Error('new back did not appear');
    await sleep(1500);
    const lab2 = sizeLabel() ? sizeLabel().textContent.trim() : '?';
    log(i + ' uploaded ' + j.f + ' ' + sz + ' bytes, size ' + lab2);
    if (lab2 !== lab) throw new Error('size changed ' + lab + ' -> ' + lab2);
    const cont = await until(() => { const b = btnText('Continue'); return b && !b.disabled ? b : null; }, 30000); if (!cont) throw new Error('no continue');
    cont.click();
    const done = await until(() => location.pathname.includes('/products/all/' + id) && !/Uploading assets/.test(document.body.innerText) ? 1 : null, 600000, 1500);
    if (!done) throw new Error('did not reach product page');
    await sleep(2000);
    return true;
  };

  // Full job i: detach, open designer (by SPA if possible), replace, re-attach, verify.
  window.__qrRun = async (i) => {
    const q = Q(); const j = q[i]; const id = j.light[0];
    try {
      log(i + ' start ' + j.k + ' ' + j.g);
      if (!(await setCombined(j.c, j.order.filter(x => x !== id)))) throw new Error('detach failed');
      const o = await api('/offers/' + id); j.upd0 = o.j.updatedAt; j.cust = o.j.customizationId; saveQ(q);
      log(i + ' detached');
      return 'detached';
    } catch (e) { log(i + ' ERROR ' + e.message); return 'ERROR ' + e.message; }
  };
  window.__qrFinish = async (i) => {
    const q = Q(); const j = q[i]; const id = j.light[0];
    const ok = await setCombined(j.c, j.order);
    const o = await api('/offers/' + id);
    const changed = o.j.updatedAt !== j.upd0;
    j.done = (ok ? 'attached' : 'ATTACH FAILED') + ' ' + (changed ? 'updated' : 'NOT UPDATED') + ' ' + new Date().toISOString(); saveQ(q);
    log(i + ' finish ' + j.done);
    return j.done;
  };
  window.__qrDesignerUrl = (i) => { const j = Q()[i]; return ADM + '/admin/v3/designer/' + j.cust + '/offer/' + j.light[0]; };
  window.__qrLoaded = true;
})();
