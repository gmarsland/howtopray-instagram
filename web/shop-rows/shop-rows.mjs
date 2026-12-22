// 23 December 2026: two rows on /shop, above the clothes list: the puzzles, and the things that were really there in the Gospels.
// Each row fills itself from Fourthwall and shows only when it has enough pieces. Stops the build if shop-ui.js is not as expected.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const F = ['public/shop-ui.js', 'dist/shop-ui.js', 'shop-ui.js'].filter(f => existsSync(f));
if (!F.length) { console.error('Shop rows: shop-ui.js was not found'); process.exit(1); }
const one = (s, a, b, what) => { if (s.split(a).length !== 2) { console.error('Shop rows: ' + what + ' was not found exactly once'); process.exit(1); } return s.replace(a, () => b); };
const ROWS = `  // The puzzles, and the things that were really there. In this order; anything new goes last.
  var PUZZLES = [/ninety-nine/i, /what does it say/i, /last piece/i, /every word of mark/i, /not by sight/i, /where jesus healed/i];
  var THERE = [/^the cushion/i, /^the hem/i, /^come, have breakfast/i, /^the mat\\b/i, /someone sick/i];
  function rowOf(marks, any) {
    var at = function (g) { for (var i = 0; i < marks.length; i++) if (marks[i].test(g.kind)) return i; return any && any.test(g.kind) ? 90 : -1; };
    return GROUPS.filter(function (g) { return !g.base && at(g) >= 0; }).sort(function (a, b) { return at(a) - at(b); });
  }
  function inRow(g) { return rowOf(PUZZLES, /puzzle/i).indexOf(g) >= 0 || (rowOf(THERE).length > 2 && rowOf(THERE).indexOf(g) >= 0); }
  function puzzlesRail() {
    var list = rowOf(PUZZLES, /puzzle/i);
    if (list.length < 3) return '';
    return '<section class="lx-sec lx-gifts" id="puzzles" aria-labelledby="puzzles-h"><div class="sh-wide">' +
      railHead('puzzles-h', 'Puzzles you will not find anywhere else', 'The whole Gospel of Mark. A code you build, then scan. One lost sheep.', '') + rail(list, 'Puzzles') + '</div></section>';
  }
  function thereRail() {
    var list = rowOf(THERE);
    if (list.length < 3) return '';
    return '<section class="lx-sec lx-gifts" id="there" aria-labelledby="there-h"><div class="sh-wide">' +
      railHead('there-h', 'Things that were really there', 'There was a cushion in the boat. There was a mat. There was breakfast.', '') + rail(list, 'Things that were really there') + '</div></section>';
  }
`;
for (const f of F) {
  let s = readFileSync(f, 'utf8');
  s = one(s, '  function giftsRail() {', ROWS + '  function giftsRail() {', 'the gifts row');
  s = one(s, "return !g.base && !/socks/i.test(g.kind); })", "return !g.base && !/socks/i.test(g.kind) && !inRow(g); })", 'the gifts list');
  s = one(s, 'quietRail() + catalogue()', 'quietRail() + puzzlesRail() + thereRail() + catalogue()', 'the order of the page');
  s = one(s, '/calendar|candle|coaster|mug|puzzle|blanket/i', '/calendar|candle|coaster|mug|puzzle|blanket|cushion|placemat|breakfast|\\brug\\b|garden sign|map in pieces/i', 'the home list');
  new Function(s); // stops here if the script no longer reads as a script
  writeFileSync(f, s); console.log('Shop rows: added to ' + f);
}
