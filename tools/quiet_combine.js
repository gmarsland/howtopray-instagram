// Runs in the second window beside quiet_build.js. As soon as the navy and the light piece of a pair exist, joins them into
// one Hidden listing with a line-first address. Listing ids are kept in localStorage 'fwquietcomb' {name: id}.
(() => {
  ['fwapi', 'fwcapi', 'fwcapi2', 'fwslug'].forEach(k => (0, eval)(localStorage[k]));
  const A = '/store/howtoprayforthesickandexpectamiracle/api';
  const get = async p => (await fetch(A + p)).json();
  const log = m => localStorage.setItem('fwquietclog', ((localStorage.fwquietclog || '') + m + '\n').slice(-6000));
  const made = () => JSON.parse(localStorage.fwquietcomb || '{}');
  window.__qcPass = async () => {
    const jobs = JSON.parse(localStorage.fwquiet), all = (await get('/offers?size=100')).offers;
    for (const name of [...new Set(jobs.map(j => j.combined))]) {
      if (made()[name]) continue;
      const pair = jobs.filter(j => j.combined === name), found = pair.map(j => all.filter(o => o.name === j.name));
      if (found.some(f => f.length > 1)) { log('TWICE ' + name); continue; }
      if (found.some(f => !f.length)) continue;
      const r = String(await __combine(found.map(f => f[0].id), name, pair[0].html, 'HIDDEN'));
      const id = (/[0-9a-f-]{36}/.exec(r) || [])[0];
      if (!/^200/.test(r) || !id) { log('FAILED ' + name + ' ' + r.slice(0, 200)); continue; }
      localStorage.fwquietcomb = JSON.stringify({...made(), [name]: id});
      await __cset(id, {slug: __lslug(name)});
      const c = await __cget(id);
      log(['ok', c.slug, c.status, c.combinedOffers.length].join(' '));
    }
  };
  clearInterval(window.__qcTimer);
  window.__qcTimer = setInterval(() => __qcPass().catch(e => log('ERROR ' + e.message)), 90000);
  return __qcPass().catch(e => log('ERROR ' + e.message));
})();
