// Adds new product-category plumbing: content.js ui labels, the filter chip,
// the main.js label + category map, and the data_store.json category row.
const fs = require('fs');

// order matters: each chip is inserted after the previous one
const CATS = [
  { slug: 'dates', id: 7, key: 'filterDates', ar: 'التمر', en: 'Dates', fr: 'Dattes', ru: 'Финики', after: 'grains' },
  { slug: 'spices', id: 8, key: 'filterSpices', ar: 'توابل وأعشاب', en: 'Spices & Herbs', fr: 'Épices & Herbes', ru: 'Специи и травы', after: 'dates' },
  { slug: 'nuts', id: 9, key: 'filterNuts', ar: 'المكسرات', en: 'Nuts', fr: 'Fruits à coque', ru: 'Орехи', after: 'spices' },
  { slug: 'frozen-potato', id: 10, key: 'filterFrozenPotato', ar: 'البطاطس المجمدة', en: 'Frozen Potato', fr: 'Pommes de terre surgelées', ru: 'Замороженный картофель', after: 'nuts' },
  { slug: 'citrus', id: 11, key: 'filterCitrus', ar: 'موالح', en: 'Citrus', fr: 'Agrumes', ru: 'Цитрусовые', after: 'frozen-potato' }
];

// ---- 1. assets/data/content.js : ui.<key> in each language block
// Offsets are recomputed before every insertion so earlier edits never shift a later one.
let out = fs.readFileSync('assets/data/content.js', 'utf8');
for (const cat of CATS) {
  const heads = [...out.matchAll(/^  "(ar|en|fr|ru)": \{$/gm)].map((m) => ({ lang: m[1], start: m.index }));
  if (heads.length !== 4) throw new Error('language blocks: ' + heads.length);
  heads.forEach((h, i) => { h.end = i + 1 < heads.length ? heads[i + 1].start : out.length; });
  for (let i = heads.length - 1; i >= 0; i--) {
    const h = heads[i];
    let sec = out.slice(h.start, h.end);
    if (sec.includes('"' + cat.key + '"')) continue;
    const m = sec.match(/"filterGrains": "[^"]*",/);
    if (!m) throw new Error('filterGrains entry missing in ' + h.lang);
    const at = sec.indexOf(m[0]) + m[0].length;
    const insert = '\n      "' + cat.key + '": ' + JSON.stringify(cat[h.lang]) + ',';
    sec = sec.slice(0, at) + insert + sec.slice(at);
    out = out.slice(0, h.start) + sec + out.slice(h.end);
  }
}
fs.writeFileSync('assets/data/content.js', out, 'utf8');

// ---- 2. index.html : filter chips
let html = fs.readFileSync('index.html', 'utf8');
for (const cat of CATS) {
  if (html.includes('data-subcategory="' + cat.slug + '"')) continue;
  const anchor = '<button class="subfilter-btn" data-subcategory="' + cat.after + '" id="filter';
  const i = html.indexOf(anchor);
  if (i === -1) throw new Error(cat.after + ' filter chip not found');
  const lineEnd = html.indexOf('\n', i) + 1;
  const chip = '          <button class="subfilter-btn" data-subcategory="' + cat.slug +
    '" id="' + cat.key + '">' + cat.ar + '</button>\n';
  html = html.slice(0, lineEnd) + chip + html.slice(lineEnd);
}
fs.writeFileSync('index.html', html, 'utf8');

// ---- 3. assets/js/main.js : label bindings + category map
let js = fs.readFileSync('assets/js/main.js', 'utf8');
const binds = CATS.filter((c) => !js.includes("setElText('" + c.key + "'"))
  .map((c) => "  setElText('" + c.key + "', ui." + c.key + ");");
if (binds.length) {
  const anchor = "  setElText('filterGrains', ui.filterGrains);";
  if (!js.includes(anchor)) throw new Error('filterGrains setElText not found');
  js = js.replace(anchor, anchor + '\n' + binds.join('\n'));
}
const mapAdds = CATS.filter((c) => !new RegExp(c.id + ": '" + c.slug + "'").test(js))
  .map((c) => "          " + c.id + ": '" + c.slug + "'");
if (mapAdds.length) {
  const anchor = "          6: 'grains'";
  if (!js.includes(anchor)) throw new Error('catMap 6 not found');
  js = js.replace(anchor, "          6: 'grains',\n" + mapAdds.join(',\n'));
}
fs.writeFileSync('assets/js/main.js', js, 'utf8');

// ---- 4. database/data_store.json : category rows
const store = JSON.parse(fs.readFileSync('database/data_store.json', 'utf8'));
for (const cat of CATS) {
  if (store.categories.some((c) => c.slug === cat.slug)) continue;
  const base = store.categories.find((c) => c.slug === cat.after) || store.categories.find((c) => c.slug === 'grains');
  const row = JSON.parse(JSON.stringify(base));
  row.id = cat.id;
  row.slug = cat.slug;
  row.name_ar = cat.ar;
  row.name_en = cat.en;
  if ('name_ru' in row) row.name_ru = cat.ru;
  if ('name_fr' in row) row.name_fr = cat.fr;
  if ('sort_order' in row) row.sort_order = (Number(base.sort_order) || 0) + 1;
  store.categories.push(row);
}
fs.writeFileSync('database/data_store.json', JSON.stringify(store, null, 2) + '\n', 'utf8');

console.log('category plumbing applied:', CATS.map((c) => c.slug).join(', '));
