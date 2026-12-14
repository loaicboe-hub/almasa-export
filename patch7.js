// Batch 5: murcott gift-box artwork into the existing murcott gallery, artichoke-hearts
// pouch into the existing frozen artichoke product, plus four new products
// (baladi mandarins 5kg citrus; frozen avocado chunks, taro cubes, falafel rounds 400g).
const fs = require('fs');
const CONTENT = 'assets/data/content.js';
const STORE = 'database/data_store.json';

const GALLERY = [
  { slug: 'fresh-murcott-tangerine', img: 'assets/images/products/almasa_murcott_gift_5kg.jpg' },
  { slug: 'frozen-artichoke-bottoms', img: 'assets/images/products/almasa_frozen_artichoke_hearts_400g.jpg' }
];

const CITRUS5 = {
  sizes: { ar: 'كرتونة 5 كجم', en: '5kg Carton', fr: 'Carton de 5 kg', ru: 'Коробка 5 кг' },
  packaging: { ar: 'كراتين 5 كجم للتصدير', en: '5kg Export Cartons', fr: 'Cartons export 5 kg', ru: 'Экспортные коробки 5 кг' },
  temp: { ar: 'يُحفظ مبرداً بين 8 و 12 درجة مئوية', en: 'Store chilled at 8-12°C', fr: 'À conserver entre 8 et 12 °C', ru: 'Хранить при 8-12°C' },
  season: { ar: 'نوفمبر - فبراير', en: 'November - February', fr: 'Novembre - Février', ru: 'Ноябрь - Февраль' }
};
const FROZEN400 = {
  sizes: { ar: 'كيس 400 جم', en: '400g Pouch', fr: 'Sachet de 400 g', ru: 'Пакет 400 г' },
  packaging: { ar: 'أكياس 400 جم للبيع بالتجزئة', en: '400g Retail Pouches', fr: 'Sachets 400 g', ru: 'Пакеты 400 г' },
  temp: { ar: 'يُحفظ مجمداً على -18 درجة مئوية', en: 'Store frozen at -18°C', fr: 'À conserver surgelé à -18 °C', ru: 'Хранить при -18°C' },
  season: { ar: 'طوال العام', en: 'All year', fr: 'Toute l\'année', ru: 'Круглый год' }
};

const NEW = [
  { slug: 'baladi-mandarins-5kg', img: 'almasa_baladi_mandarins_5kg.jpg', cat: 'citrus', catId: 11, t: CITRUS5,
    ar: { name: 'يوسفي بلدي مصري (5 كجم)', tag: 'جودة ممتازة - جودة تصدير', specs: 'يوسفي بلدي مصري طازج في كرتونة 5 كجم، بدون إضافات أو مواد حافظة، غني بفيتامين C.' },
    en: { name: 'Egyptian Baladi Mandarins 5kg', tag: 'Premium Quality - Export Quality', specs: 'Fresh Egyptian Baladi mandarins in a 5kg carton, no additives or preservatives, rich in vitamin C.' },
    fr: { name: 'Mandarines Baladi égyptiennes 5 kg', tag: 'Qualité premium - Qualité export', specs: 'Mandarines Baladi égyptiennes fraîches en carton de 5 kg, sans additifs ni conservateurs.' },
    ru: { name: 'Египетские мандарины Балади 5 кг', tag: 'Превосходное качество - экспортное', specs: 'Свежие египетские мандарины Балади в коробке 5 кг, без добавок и консервантов.' } },
  { slug: 'frozen-avocado-chunks-400g', img: 'almasa_frozen_avocado_chunks_400g.jpg', cat: 'frozen-fruits', catId: 4, t: FROZEN400,
    ar: { name: 'أفوكادو مقطع مجمد (400 جم)', tag: 'جودة ممتازة - تجميد طازج', specs: 'أفوكادو مقطع مجمد بالتجميد السريع (IQF) في كيس 400 جم، طبيعي 100% بدون إضافات أو مواد حافظة.' },
    en: { name: 'Frozen Avocado Chunks 400g', tag: 'Premium Quality - Freshly Frozen', specs: 'IQF frozen avocado chunks in a 400g pouch, 100% natural, no additives or preservatives.' },
    fr: { name: 'Avocat en morceaux surgelé 400 g', tag: 'Qualité premium - Surgelé frais', specs: 'Morceaux d\'avocat surgelés IQF en sachet de 400 g, 100 % naturel, sans additifs ni conservateurs.' },
    ru: { name: 'Замороженные кусочки авокадо 400 г', tag: 'Превосходное качество - шоковая заморозка', specs: 'Кусочки авокадо шоковой заморозки (IQF) в пакете 400 г, 100% натуральные, без добавок и консервантов.' } },
  { slug: 'frozen-taro-cubes-400g', img: 'almasa_frozen_taro_cubes_400g.jpg', cat: 'frozen-veg', catId: 5, t: FROZEN400,
    ar: { name: 'قلقاس مكعبات مجمد (400 جم)', tag: 'جودة ممتازة - تجميد طازج', specs: 'قلقاس مكعبات مجمد بالتجميد السريع (IQF) في كيس 400 جم، طبيعي 100% بدون إضافات أو مواد حافظة.' },
    en: { name: 'Frozen Taro Cubes 400g', tag: 'Premium Quality - Freshly Frozen', specs: 'IQF frozen taro cubes in a 400g pouch, 100% natural, no additives or preservatives.' },
    fr: { name: 'Dés de taro surgelés 400 g', tag: 'Qualité premium - Surgelé frais', specs: 'Dés de taro surgelés IQF en sachet de 400 g, 100 % naturel, sans additifs ni conservateurs.' },
    ru: { name: 'Замороженные кубики таро 400 г', tag: 'Превосходное качество - шоковая заморозка', specs: 'Кубики таро шоковой заморозки (IQF) в пакете 400 г, 100% натуральные, без добавок и консервантов.' } },
  { slug: 'frozen-falafel-rounds-400g', img: 'almasa_frozen_falafel_rounds_400g.jpg', cat: 'frozen-veg', catId: 5, t: FROZEN400,
    ar: { name: 'فلافل مجمدة (400 جم)', tag: 'جودة ممتازة - تجميد طازج', specs: 'أقراص فلافل مجمدة بالوصفة التقليدية في كيس 400 جم، غنية بالبروتين، تُقلى أو تُخبز مباشرة دون إذابة.' },
    en: { name: 'Frozen Falafel Rounds 400g', tag: 'Premium Quality - Freshly Frozen', specs: 'Traditional-recipe frozen falafel rounds in a 400g pouch, rich in protein, fry or bake straight from frozen.' },
    fr: { name: 'Falafels surgelés 400 g', tag: 'Qualité premium - Surgelé frais', specs: 'Falafels surgelés à la recette traditionnelle en sachet de 400 g, riches en protéines, à frire ou cuire au four sans décongélation.' },
    ru: { name: 'Замороженные фалафель 400 г', tag: 'Превосходное качество - шоковая заморозка', specs: 'Фалафель по традиционному рецепту в пакете 400 г, богат белком, обжаривать или запекать без размораживания.' } }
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
    const cm = block.match(new RegExp('"category": "' + p.cat + '",\\s*"categoryName": "([^"]+)"'));
    if (!cm) throw new Error('categoryName for ' + p.cat + ' in ' + lang);
    const o = {
      id: p.slug, name: p[lang].name, category: p.cat, categoryName: cm[1],
      image: IMG(p.img), badge: p[lang].tag, season: p.t.season[lang],
      origin: lang === 'ar' ? 'مصر' : lang === 'fr' ? 'Égypte' : lang === 'ru' ? 'Египет' : 'Egypt',
      sizes: p.t.sizes[lang], packaging: p.t.packaging[lang], temp: p.t.temp[lang], specs: p[lang].specs,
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
  row.category_id = p.catId;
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

console.log('batch 5 applied:', NEW.length, 'new products,', GALLERY.length, 'gallery additions');
