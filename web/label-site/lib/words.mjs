// The words of a piece, put right on the way in (24 December 2026). The facts are Fourthwall's own; none is added here.
// 1. "What you get: ..." stood among the words about the Scripture. It moves to "What you receive", where a buyer looks for it.
// 2. A character that cannot be shown stood where an ellipsis belongs, in the verse of two puzzles.
const mend = (t) => String(t).replace(/\u0000/g, '\u2026');
export function withWords(s) {
  for (const x of [...((s && s.products) || []), ...((s && s.pieces) || [])]) if ((x.piece || x.slug) === 'bucket-hat') x.order = -1; // the hat Graham asked for stands first among the hats
  for (const p of (s && s.products) || []) {
    const w = p.words; if (!w) continue;
    for (const k of ['gospel', 'receive']) if (w[k]) w[k] = mend(w[k]);
    if (!Array.isArray(w.more)) continue;
    w.more = w.more.map(mend);
    const i = w.more.findIndex((m) => /^What you get: \S/.test(m));
    if (i >= 0 && !w.receive) { const t = w.more.splice(i, 1)[0].slice(14); w.receive = t.charAt(0).toUpperCase() + t.slice(1); }
  }
  return s;
}
