// Reuses the existing hibiscus / caraway products instead of creating duplicates:
// adds the new packshot to their gallery (2nd position, cover untouched) and moves
// them into the new "spices" category that Loai asked for.
const fs = require('fs');

const CONTENT = 'assets/images/../../assets/data/content.js';
const STORE = 'database/data_store.json';

const SPICE_LABELS = { ar: 'توابل وأعشاب', en: 'Spices & Herbs', fr: 'Épices & Herbes', ru: 'Специи и травы' };

const MOVES = [
  { slug: 'hibiscus-flowers', img: 'assets/images/products/almasa_aswani_hibiscus_400g.jpg' },
  { slug: 'caraway-seeds', img: 'assets/images/products/almasa_caraway_seeds_100g.jpg' },
  { slug: 'anise-seeds', img: 'assets/images/products/almasa_anise_seeds_100g.jpg' },
  { slug: 'sesame-seeds', img: 'assets/images/products/almasa_sesame_seeds_100g.jpg' }
];

let src = fs.readFileSync('assets/data/content.js', 'utf8');
const heads = [...src.matchAll(/^  "(ar|en|fr|ru)": \{$/gm)].map((m) => ({ lang: m[1], start: m.index }));
if (heads.length !== 4) throw new Error('language blocks: ' + heads.length);
heads.forEach((h, i) => { h.end = i + 1 < heads.length ? heads[i + 1].start : src.length; });

let out = src;
for (let i = heads.length - 1; i >= 0; i--) {
  const h = heads[i];
  let block = out.slice(h.start, h.end);
  for (const mv of MOVES) {
    const idx = block.indexOf('"id": "' + mv.slug + '"');
    if (idx === -1) throw new Error('product not found: ' + mv.slug + ' in ' + h.lang);
    let region = block.slice(idx, idx + 3000);
    region = region.replace(/"category": "[^"]*"/, '"category": "spices"');
    region = region.replace(/"categoryName": "[^"]*"/, '"categoryName": ' + JSON.stringify(SPICE_LABELS[h.lang]));
    const im = region.match(/"images": \[\s*("[^"]*")/);
    if (im && !region.slice(0, im.index + im[0].length).includes(mv.img)) {
      region = region.replace(im[0], '"images": [' + im[1] + ', ' + JSON.stringify(mv.img));
    }
    block = block.slice(0, idx) + region + block.slice(idx + 3000);
  }
  out = out.slice(0, h.start) + block + out.slice(h.end);
}
fs.writeFileSync('assets/data/content.js', out, 'utf8');

const store = JSON.parse(fs.readFileSync(STORE, 'utf8'));
for (const mv of MOVES) {
  const p = store.products.find((x) => x.slug === mv.slug);
  if (!p) throw new Error('store product not found: ' + mv.slug);
  if ('category_id' in p) p.category_id = 8;
  if ('category' in p) p.category = 'spices';
  for (const key of ['gallery', 'images']) {
    if (Array.isArray(p[key])) {
      if (!p[key].includes(mv.img)) p[key].splice(1, 0, mv.img);
    }
  }
}
fs.writeFileSync(STORE, JSON.stringify(store, null, 2) + '\n', 'utf8');

console.log('moved to spices + gallery:', MOVES.map((m) => m.slug).join(', '));
