// Batch 4: three 5kg mango products by variety (Loai's pairing: yellow=Zebda, green=Keitt,
// red-blushed=Naoumi) plus packshots for the existing iceberg lettuce and pomegranate products.
const fs = require('fs');
const CONTENT = 'assets/data/content.js';
const STORE = 'database/data_store.json';

const GALLERY = [
  { slug: 'fresh-iceberg-lettuce', img: 'assets/images/products/almasa_iceberg_lettuce_crate.jpg' },
  { slug: 'fresh-pomegranates', img: 'assets/images/products/almasa_pomegranates_5kg.jpg' }
];

const CATNAME = { ar: 'فواكه طازجة', en: 'Fresh Fruits', fr: 'Fruits frais', ru: 'Свежие фрукты' };
const SEASON = { ar: 'يونيو - أكتوبر', en: 'June - October', fr: 'Juin - Octobre', ru: 'Июнь - Октябрь' };
const TEMP = { ar: 'يُحفظ مبرداً بين 8 و 12 درجة مئوية', en: 'Store chilled at 8-12°C', fr: 'À conserver entre 8 et 12 °C', ru: 'Хранить при 8-12°C' };
const SIZES = { ar: 'كرتونة 5 كجم', en: '5kg Carton', fr: 'Carton de 5 kg', ru: 'Коробка 5 кг' };
const PACK = { ar: 'كراتين 5 كجم للتصدير', en: '5kg Export Cartons', fr: 'Cartons export 5 kg', ru: 'Экспортные коробки 5 кг' };

const NEW = [
  { slug: 'zebda-mangoes-5kg', img: 'almasa_mangoes_yellow_5kg.jpg',
    ar: { name: 'مانجو زبدية (5 كجم)', tag: 'جودة ممتازة - جودة تصدير', specs: 'مانجو زبدية مصرية طازجة في كرتونة 5 كجم، بدون إضافات أو مواد حافظة، غنية بفيتامين C.' },
    en: { name: 'Zebda Mangoes 5kg', tag: 'Premium Quality - Export Quality', specs: 'Fresh Egyptian Zebda mangoes in a 5kg carton, no additives or preservatives, rich in vitamin C.' },
    fr: { name: 'Mangues Zebda 5 kg', tag: 'Qualité premium - Qualité export', specs: 'Mangues Zebda égyptiennes fraîches en carton de 5 kg, sans additifs ni conservateurs.' },
    ru: { name: 'Манго Зебда 5 кг', tag: 'Превосходное качество - экспортное', specs: 'Свежие египетские манго Зебда в коробке 5 кг, без добавок и консервантов.' } },
  { slug: 'keitt-mangoes-5kg', img: 'almasa_mangoes_green_5kg.jpg',
    ar: { name: 'مانجو كيت (5 كجم)', tag: 'جودة ممتازة - جودة تصدير', specs: 'مانجو كيت مصرية طازجة في كرتونة 5 كجم، بدون إضافات أو مواد حافظة، غنية بفيتامين C.' },
    en: { name: 'Keitt Mangoes 5kg', tag: 'Premium Quality - Export Quality', specs: 'Fresh Egyptian Keitt mangoes in a 5kg carton, no additives or preservatives, rich in vitamin C.' },
    fr: { name: 'Mangues Keitt 5 kg', tag: 'Qualité premium - Qualité export', specs: 'Mangues Keitt égyptiennes fraîches en carton de 5 kg, sans additifs ni conservateurs.' },
    ru: { name: 'Манго Кейтт 5 кг', tag: 'Превосходное качество - экспортное', specs: 'Свежие египетские манго Кейтт в коробке 5 кг, без добавок и консервантов.' } },
  { slug: 'naoumi-mangoes-5kg', img: 'almasa_mangoes_5kg.jpg',
    ar: { name: 'مانجو ناعومي (5 كجم)', tag: 'جودة ممتازة - جودة تصدير', specs: 'مانجو ناعومي مصرية طازجة في كرتونة 5 كجم، بدون إضافات أو مواد حافظة، غنية بفيتامين C.' },
    en: { name: 'Naoumi Mangoes 5kg', tag: 'Premium Quality - Export Quality', specs: 'Fresh Egyptian Naoumi mangoes in a 5kg carton, no additives or preservatives, rich in vitamin C.' },
    fr: { name: 'Mangues Naoumi 5 kg', tag: 'Qualité premium - Qualité export', specs: 'Mangues Naoumi égyptiennes fraîches en carton de 5 kg, sans additifs ni conservateurs.' },
    ru: { name: 'Манго Науми 5 кг', tag: 'Превосходное качество - экспортное', specs: 'Свежие египетские манго Науми в коробке 5 кг, без добавок и консервантов.' } }
];

const IMG = (f) => 'assets/images/products/' + f;

let src = fs.readFileSync(CONTENT, 'utf8');
const heads = [...src.matchAll(/^  "(ar|en|fr|ru)": \{$/gm)].map((m) => ({ lang: m[1], start: m.index }));
if (heads.length !== 4) throw new Error('language blocks: ' + heads.length);
heads.forEach((h, i) => { h.end = i + 1 < heads.length ? heads[i + 1].start : src.length; });

let out = src;
for (let i = heads.length - 1; i >= 0; i--) {
  const h = heads[i], lang = h.lang;
  let block = out.slice(h.start, h.end);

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
  let depth = 0, pEnd = -1;
  for (let k = block.indexOf('[', pStart); k < block.length; k++) {
    if (block[k] === '[') depth++;
    else if (block[k] === ']') { depth--; if (depth === 0) { pEnd = k; break; } }
  }
  if (pEnd === -1) throw new Error('products end not found in ' + lang);
  const objs = NEW.map((p) => {
    const o = {
      id: p.slug, name: p[lang].name, category: 'fresh-fruits', categoryName: CATNAME[lang],
      image: IMG(p.img), badge: p[lang].tag, season: SEASON[lang],
      origin: lang === 'ar' ? 'مصر' : lang === 'fr' ? 'Égypte' : lang === 'ru' ? 'Египет' : 'Egypt',
      sizes: SIZES[lang], packaging: PACK[lang], temp: TEMP[lang], specs: p[lang].specs,
      images: [IMG(p.img)]
    };
    return '    ' + JSON.stringify(o, null, 2).split('\n').join('\n    ');
  });
  block = block.slice(0, pEnd) + ',\n' + objs.join(',\n') + block.slice(pEnd);
  out = out.slice(0, h.start) + block + out.slice(h.end);
}
fs.writeFileSync(CONTENT, out, 'utf8');

const store = JSON.parse(fs.readFileSync(STORE, 'utf8'));
for (const g of GALLERY) {
  const p = store.products.find((x) => x.slug === g.slug);
  if (!p) throw new Error('store missing ' + g.slug);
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
  row.category_id = 1;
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

console.log('batch 4 applied:', NEW.length, 'mango products,', GALLERY.length, 'gallery additions');
