// White and cream (24 December 2026). Seventy pieces are sold in both, but the list from the book's website calls each of them "white",
// so the shop showed one of the two and sold it as White. This gives each its own colour again, with its own sizes and pictures.
// Fourthwall's names: White; and Bone, Ivory or Natural, which the shop calls Cream. In its list the first light colour comes whole before the
// second: White first on the women's T-shirt, cream first on the others (read from Fourthwall's own product data on that day).
// BACK: the back of the second light colour, by the piece's address. FRONT: its front, which is the same on every line.
const CDN = 'https://cdn.fourthwall.com/customizations/sh_2a01bd64-d21f-407d-9c78-e2bb8221590d/';
const FRONT = {
  hoodie: '2d9250fc3a6b4d8eaa4a25b35cf85cbd', women: '71410a98fab048d89d981a09e4588b2c', tee: 'e55ec73e3bd746f882a4084e26a16cc1',
  jumper: '0aa5201dd13847108f744dc716915f0c', kids: '9bd6d3f509534abfbd93ba56a302897a',
};
const BACK = {
  'a-word-from-jesus-was-enough-heavyweight-t-shirt-from-the-book': '3c459ae49b1f44f08691b2277c163caf',
  'a-word-from-jesus-was-enough-premium-crew-jumper-from-the-book': 'b9227724c7a14150bea91fcf71f760a6',
  'a-word-from-jesus-was-enough-premium-hoodie-from-the-book': '3aafcde50fdc4253a830bd300836ffdc',
  'a-word-from-jesus-was-enough-womens-relaxed-t-shirt-from-the-book': 'bfcf0a5a7a3342c39b14d21d23da45da',
  'at-the-name-of-jesus-every-knee-should-bow-heavyweight-t-shirt-philippians-2-10': '529a21e440944c81aaa61a8f74489ee1',
  'at-the-name-of-jesus-every-knee-should-bow-premium-crew-jumper-philippians-2-10': 'b349f4fd8f3a4fafa7744f5ccad88f13',
  'at-the-name-of-jesus-every-knee-should-bow-premium-hoodie-philippians-2-10': '5d240e21c10d4d24abb3612d43b030ec',
  'at-the-name-of-jesus-every-knee-should-bow-womens-relaxed-t-shirt-philippians-2-10': 'ba584bea1b1e471ca9c830891c621f34',
  'by-his-stripes-we-are-healed-heavyweight-t-shirt-isaiah-53-5': 'aa9ff358d8d24bca89407b8b619ddbaf',
  'by-his-stripes-we-are-healed-premium-crew-jumper-isaiah-53-5': '9308e15d609e4e8d8d60ee72af7fda6f',
  'by-his-stripes-we-are-healed-premium-hoodie-isaiah-53-5': '2de8a9dc474344bd8db115e0e0e51b14',
  'by-his-stripes-we-are-healed-womens-relaxed-t-shirt-isaiah-53-5': '59753ca1ea9d4e0ca42ebe2a667d4b42',
  'god-anointed-jesus-of-nazareth-heavyweight-t-shirt-acts-10-38': '966d4b319d2644f6a7ae2f6b85e8e6bd',
  'god-anointed-jesus-of-nazareth-premium-crew-jumper-acts-10-38': '1ab91da964184f00b28847f78ae3a3b4',
  'god-anointed-jesus-of-nazareth-premium-hoodie-acts-10-38': '6351f0c3e96a45e999ef16050fb45446',
  'god-anointed-jesus-of-nazareth-womens-relaxed-t-shirt-acts-10-38': '26fdb3331e554225900c01e0c2ed620e',
  'god-who-cannot-lie-heavyweight-t-shirt-titus-1-2': 'f82fa6bc4d0e447693905ca43d1dbc82',
  'god-who-cannot-lie-premium-crew-jumper-titus-1-2': 'db784598d72a414e9486bb7c70eddc6b',
  'god-who-cannot-lie-premium-hoodie-titus-1-2': 'f7baa27eb0ef4282a8a5cfb095f8d4d8',
  'god-who-cannot-lie-womens-relaxed-t-shirt-titus-1-2': 'dd9aef38c82f413e9562d8f2e83adf9e',
  'greater-things-than-these-heavyweight-t-shirt-john-14-12': 'c1531e32032c46318de31305c92ff2af',
  'greater-things-than-these-premium-crew-jumper-john-14-12': '3aac899aa36c4cca885dfbc706c58160',
  'greater-things-than-these-premium-hoodie-john-14-12': '719c84fdc4f343969b9db05f6ccd2072',
  'greater-things-than-these-womens-relaxed-t-shirt-john-14-12': '25f80d3f9c1a4935804f823a6e0cee99',
  'heal-the-sick-heavyweight-t-shirt-matthew-10-8': '47cdec0436be46cba45fa35255455cd4',
  'heal-the-sick-premium-crew-jumper-matthew-10-8': 'b65050b74b404429a78e86ccb92137ba',
  'heal-the-sick-premium-hoodie-matthew-10-8': '3a014aaddcc24934a855a2cde50dc3f8',
  'heal-the-sick-womens-relaxed-t-shirt-matthew-10-8': 'e5b2b14a492f4fa38b33be3468ac6c7f',
  'i-am-watching-over-my-word-heavyweight-t-shirt-jeremiah-1-12': '47e9807d3ffa443ea94d8ff1b8df9f98',
  'i-am-watching-over-my-word-premium-crew-jumper-jeremiah-1-12': 'f6f427e49d2d4b8096d21525e9bd92df',
  'i-am-watching-over-my-word-premium-hoodie-jeremiah-1-12': 'b01047584e9841538b012de9d21b6366',
  'i-am-watching-over-my-word-womens-relaxed-t-shirt-jeremiah-1-12': '1e08743b70d54d0ba281e3ed3a071c7b',
  'i-am-willing-heavyweight-t-shirt-mark-1-41': 'd55bf264d8044967a3ac454d1ebe9c55',
  'i-am-willing-kids-t-shirt-mark-1-41': '746dd5c9b33c406781d9c3e6701efc1f',
  'i-am-willing-premium-crew-jumper-mark-1-41': '3552494c9e8c4642a0fadc4628d53025',
  'i-am-willing-premium-hoodie-mark-1-41': '12c795e20584483db812f550a22679b8',
  'i-am-willing-womens-relaxed-t-shirt-mark-1-41': '38813bd90e6d4bb7bf4e39d31fbf07b4',
  'i-asked-and-jesus-did-what-he-said-he-would-do-heavyweight-t-shirt-from-the-book': '4e89eb27e3a04253a705dbed9002c8f8',
  'i-asked-and-jesus-did-what-he-said-he-would-do-premium-crew-jumper-from-the-book': '10af51bf677c479c8c559536d2142216',
  'i-asked-and-jesus-did-what-he-said-he-would-do-premium-hoodie-from-the-book': '218354b2bcf944e4ab17013183da440f',
  'i-asked-and-jesus-did-what-he-said-he-would-do-womens-relaxed-t-shirt-from-the-book': '34c13a81abc34f5180efa73048fb2104',
  'it-is-finished-heavyweight-t-shirt-john-19-30': 'a1718b02717843bbad803ca021f765f1',
  'it-is-finished-premium-crew-jumper-john-19-30': 'c88713495ac04ec487bbeda94aa267b6',
  'it-is-finished-premium-hoodie-john-19-30': '8a8734afcc66405480f2131cb684b07f',
  'it-is-finished-womens-relaxed-t-shirt-john-19-30': '353f4decf99a4c469530abda0555030e',
  'it-is-written-heavyweight-t-shirt-matthew-4-4': '23c33a560d694a6c83dc0c2345479be2',
  'it-is-written-premium-crew-jumper-matthew-4-4': '00127e4d099e48b08922e88577e194b2',
  'it-is-written-premium-hoodie-matthew-4-4': 'd45c1fe651804b058405adedbb8f26c6',
  'it-is-written-womens-relaxed-t-shirt-matthew-4-4': 'd7662abd714246ca9470902bb06d4f64',
  'jesus-christ-is-the-same-yesterday-and-today-and-forever-heavyweight-t-shirt-hebrews-13-8': 'a41d4360585447519894a1c69823fc73',
  'jesus-christ-is-the-same-yesterday-and-today-and-forever-premium-crew-jumper-hebrews-13-8': '7003adaf64904a7284a1045489832359',
  'jesus-christ-is-the-same-yesterday-and-today-and-forever-premium-hoodie-hebrews-13-8': 'f0d77ccb4a574e4aa520a2221f616ee7',
  'jesus-christ-is-the-same-yesterday-and-today-and-forever-womens-relaxed-t-shirt-hebrews-13-8': 'f1f157d7dfc64499a00069bfda600566',
  'let-the-little-children-come-to-me-heavyweight-t-shirt-matthew-19-14': '393a4a157e3c4198b669d911e4e87566',
  'let-the-little-children-come-to-me-kids-t-shirt-matthew-19-14': '7e5b0ca4f90e46ae87cc778465dd5e88',
  'let-the-little-children-come-to-me-premium-crew-jumper-matthew-19-14': '5d2d43a8eae84e82a018ea49a5d6ab22',
  'let-the-little-children-come-to-me-premium-hoodie-matthew-19-14': '0247d99afc644a65b2fd40d041ba2219',
  'let-the-little-children-come-to-me-womens-relaxed-t-shirt-matthew-19-14': 'ac86521823bf4744888171e63957f9e7',
  'let-us-fix-our-eyes-on-jesus-heavyweight-t-shirt-hebrews-12-2': '916b601668474e6e81c3610cca4914de',
  'let-us-fix-our-eyes-on-jesus-premium-crew-jumper-hebrews-12-2': 'fd5ca7049ef642dd8556cf7645e03538',
  'let-us-fix-our-eyes-on-jesus-premium-hoodie-hebrews-12-2': '6d480f40c4654b72bf270f66929e7130',
  'let-us-fix-our-eyes-on-jesus-womens-relaxed-t-shirt-hebrews-12-2': '696a998603cd49adad9eafc69fbb1640',
  'moved-with-compassion-heavyweight-t-shirt-mark-1-41': '74a3c65fc50c4f9bbfe14aa882dfc43f',
  'moved-with-compassion-premium-crew-jumper-mark-1-41': 'b5e8d6a8433846c2bc762dfe64df4d15',
  'moved-with-compassion-premium-hoodie-mark-1-41': 'deec22199b094190b510d1de31482d2b',
  'moved-with-compassion-womens-relaxed-t-shirt-mark-1-41': '1639b20b5de14f998bdd2a6113b830a0',
  'taking-jesus-at-his-word-heavyweight-t-shirt-from-the-book': 'f72ed922fd9244b183eeefa8f1b518ba',
  'taking-jesus-at-his-word-premium-crew-jumper-from-the-book': '2c8327809f1446db8564bb0086c3fbf5',
  'taking-jesus-at-his-word-premium-hoodie-from-the-book': 'd51972346f3f4758808be466afce6dca',
  'taking-jesus-at-his-word-womens-relaxed-t-shirt-from-the-book': '243c705352ee43ceaa32a86c9bcc2822',
};
const at = (h) => CDN + h.replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-') + '.webp';
const LOOK = { white: { label: 'White', hex: '#ffffff' }, cream: { label: 'Cream', hex: '#f5e8ce' } };
const kindOf = (slug) => (/womens-/.test(slug) ? 'women' : /kids-/.test(slug) ? 'kids' : /hoodie/.test(slug) ? 'hoodie' : /jumper/.test(slug) ? 'jumper' : 'tee');

// Gives the list back with both light colours. A piece that is not named here, or that no longer has two, stays as it came.
export function withShades(s) {
  for (const p of (s && s.products) || []) {
    const back = BACK[p.slug], i = (p.colours || []).findIndex((c) => c.key === 'white'), had = {};
    if (!back || i < 0 || p.colours.some((c) => c.key === 'cream')) continue;
    const light = (p.variants || []).filter((v) => v.c === 'white'), kind = kindOf(p.slug), [one, two] = kind === 'women' ? ['white', 'cream'] : ['cream', 'white'];
    if (new Set(light.map((v) => v.s)).size * 2 !== light.length) continue;
    for (const v of light) { v.c = had[v.s] ? two : one; had[v.s] = 1; }
    const photos = [[FRONT[kind], 'the front', 'front'], [back, 'the back', 'back']].map(([h, words, k]) => ({ src: at(h), alt: p.name + ', ' + LOOK[two].label.toLowerCase() + ', ' + words, caption: '', kind: k }));
    p.colours.splice(i, 1, { ...p.colours[i], key: one, ...LOOK[one] }, { key: two, ...LOOK[two], image: photos[0].src, photos });
  }
  return s;
}
