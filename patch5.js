// Batch 3: citrus (موالح). Adds the citrus category, moves the existing citrus products
// into it, attaches the Navel 5kg boxshot to the existing navel product gallery, and
// creates the Sukkari and generic 5kg orange products. Cover images are never touched.
const fs = require('fs');
const CONTENT = 'assets/data/content.js';
const STORE = 'database/data_store.json';

const CITRUS = { ar: 'موالح', en: 'Citrus', fr: 'Agrumes', ru: 'Цитрусовые' };
const CID = 11;

const MOVE = ['valencia-orange', 'fresh-summer-orange', 'fresh-murcott-tangerine', 'fresh-navel-orange'];
const GALLERY = [
  { slug: 'fresh-navel-orange', img: 'assets/images/products/almasa_navel_oranges_5kg.jpg' },
  { slug: 'fresh-murcott-tangerine', img: 'assets/images/products/almasa_murcott_mandarins_5kg.jpg' }
];

const NEW = [
  { slug: 'oranges-5kg', img: 'almasa_oranges_5kg.jpg',
    ar: { name: 'برتقال مصري فاخر (5 كجم)', tag: 'جودة ممتازة - جودة تصدير', specs: 'برتقال مصري طازج معبأ في كرتونة 5 كجم، بدون إضافات أو مواد حافظة، غني بفيتامين C.' },
    en: { name: 'Premium Egyptian Oranges 5kg', tag: 'Premium Quality - Export Quality', specs: 'Fresh Egyptian oranges in a 5kg carton, no additives or preservatives, rich in vitamin C.' },
    fr: { name: 'Oranges Égyptiennes Premium 5 kg', tag: 'Qualité premium - Qualité export', specs: 'Oranges égyptiennes fraîches en carton de 5 kg, sans additifs ni conservateurs, riches en vitamine C.' },
    ru: { name: 'Египетские апельсины премиум 5 кг', tag: 'Превосходное качество - экспортное', specs: 'Свежие египетские апельсины в коробке 5 кг, без добавок и консервантов, богаты витамином C.' } },
  { slug: 'sukkari-oranges-5kg', img: 'almasa_sukkari_oranges_5kg.jpg',
    ar: { name: 'برتقال سكري (5 كجم)', tag: 'جودة ممتازة - جودة تصدير', specs: 'برتقال سكري مصري طازج عالي الحلاوة في كرتونة 5 كجم، بدون إضافات أو مواد حافظة.' },
    en: { name: 'Sukkari Oranges 5kg', tag: 'Premium Quality - Export Quality', specs: 'Fresh Egyptian Sukkari oranges, extra sweet, in a 5kg carton, no additives or preservatives.' },
    fr: { name: 'Oranges Sukkari 5 kg', tag: 'Qualité premium - Qualité export', specs: 'Oranges Sukkari égyptiennes fraîches, très sucrées, en carton de 5 kg, sans additifs.' },
    ru: { name: 'Апельсины Суккари 5 кг', tag: 'Превосходное качество - экспортное', specs: 'Свежие египетские апельсины Суккари, очень сладкие, в коробке 5 кг, без добавок.' } }
];

const IMG = (f) => 'assets/images/products/' + f;
const SEASON = { ar: 'نوفمبر - مارس', en: 'November - March', fr: 'Novembre - Mars', ru: 'Ноябрь - Март' };
const TEMP = { ar: 'يُحفظ مبرداً بين 4 و 8 درجات مئوية', en: 'Store chilled at 4-8°C', fr: 'À conserver entre 4 et 8 °C', ru: 'Хранить при 4-8°C' };
const SIZES = { ar: 'كرتونة 5 كجم', en: '5kg Carton', fr: 'Carton de 5 kg', ru: 'Коробка 5 кг' };
const PACK = { ar: 'كراتين 5 كجم للتصدير', en: '5kg Export Cartons', fr: 'Cartons export 5 kg', ru: 'Экспортные коробки 5 кг' };

let src = fs.readFileSync(CONTENT, 'utf8');
const heads = [...src.matchAll(/^  "(ar|en|fr|ru)": \{$/gm)].map((m) => ({ lang: m[1], start: m.index }));
if (heads.length !== 4) throw new Error('language blocks: ' + heads.length);
heads.forEach((h, i) => { h.end = i + 1 < heads.length ? heads[i + 1].start : src.length; });

let out = src;
for (let i = heads.length - 1; i >= 0; i--) {
  const h = heads[i], lang = h.lang;
  let block = out.slice(h.start, h.end);

  for (const slug of MOVE) {
    const idx = block.indexOf('"id": "' + slug + '"');
    if (idx === -1) throw new Error('missing product ' + slug + ' in ' + lang);
    let region = block.slice(idx, idx + 3000);
    region = region.replace(/"category": "[^"]*"/, '"category": "citrus"');
    region = region.replace(/"categoryName": "[^"]*"/, '"categoryName": ' + JSON.stringify(CITRUS[lang]));
    block = block.slice(0, idx) + region + block.slice(idx + 3000);
  }

  for (const g of GALLERY) {
    const idx = block.indexOf('"id": "' + g.slug + '"');
    if (idx === -1) throw new Error('missing product ' + g.slug + ' in ' + lang);
    let region = block.slice(idx, idx + 3000);
    if (!region.includes(g.img)) {
      const im = region.match(/"images": \[\s*("[^"]*")/);
      if (!im) throw new Error('no images array for ' + g.slug);
      region = region.replace(im[0], '"images": [' + im[1] + ', ' + JSON.stringify(g.img));
      block = block.slice(0, idx) + region + block.slice(idx + 3000);
    }
  }

  const pStart = block.indexOf('"products": [');
  if (pStart === -1) throw new Error('products array not found in ' + lang);
  let depth = 0, pEnd = -1;
  for (let k = block.indexOf('[', pStart); k < block.length; k++) {
    if (block[k] === '[') depth++;
    else if (block[k] === ']') { depth--; if (depth === 0) { pEnd = k; break; } }
  }
  if (pEnd === -1) throw new Error('products end not found in ' + lang);
  const objs = NEW.map((p) => {
    const o = {
      id: p.slug,
      name: p[lang].name,
      category: 'citrus',
      categoryName: CITRUS[lang],
      image: IMG(p.img),
      badge: p[lang].tag,
      season: SEASON[lang],
      origin: lang === 'ar' ? 'مصر' : lang === 'fr' ? 'Égypte' : lang === 'ru' ? 'Египет' : 'Egypt',
      sizes: SIZES[lang],
      packaging: PACK[lang],
      temp: TEMP[lang],
      specs: p[lang].specs,
      images: [IMG(p.img)]
    };
    return '    ' + JSON.stringify(o, null, 2).split('\n').join('\n    ');
  });
  block = block.slice(0, pEnd) + ',\n' + objs.join(',\n') + block.slice(pEnd);
  out = out.slice(0, h.start) + block + out.slice(h.end);
}
fs.writeFileSync(CONTENT, out, 'utf8');

const store = JSON.parse(fs.readFileSync(STORE, 'utf8'));
for (const slug of MOVE) {
  const p = store.products.find((x) => x.slug === slug);
  if (!p) throw new Error('store missing ' + slug);
  if ('category_id' in p) p.category_id = CID;
  if ('category' in p) p.category = 'citrus';
}
for (const g of GALLERY) {
  const p = store.products.find((x) => x.slug === g.slug);
  for (const key of ['images', 'gallery']) {
    if (Array.isArray(p[key]) && !p[key].includes(g.img)) p[key].splice(1, 0, g.img);
  }
}
const template = store.products.find((p) => p.slug === 'hibiscus-flowers');
const maxId = Math.max(...store.products.map((p) => Number(p.id) || 0));
NEW.forEach((p, n) => {
  if (store.products.some((x) => x.slug === p.slug)) return;
  const row = JSON.parse(JSON.stringify(template));
  row.id = maxId + 1 + n;
  row.slug = p.slug;
  row.category_id = CID;
  row.name_ar = p.ar.name;
  row.name_en = p.en.name;
  if ('name_fr' in row) row.name_fr = p.fr.name;
  if ('name_ru' in row) row.name_ru = p.ru.name;
  if ('tag_ar' in row) row.tag_ar = p.ar.tag;
  if ('tag_en' in row) row.tag_en = p.en.tag;
  if ('image_url' in row) row.image_url = IMG(p.img);
  if (Array.isArray(row.images)) row.images = [IMG(p.img)];
  if (Array.isArray(row.gallery)) row.gallery = [IMG(p.img)];
  store.products.push(row);
});
fs.writeFileSync(STORE, JSON.stringify(store, null, 2) + '\n', 'utf8');

console.log('citrus applied: moved', MOVE.length, 'products,', NEW.length, 'new products');
