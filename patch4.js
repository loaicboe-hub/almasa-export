// Batch 2: new retail products (spices, nuts, frozen potato) + fresh-produce packshots
// added to the galleries of products that already exist. Never touches a cover image.
const fs = require('fs');
const CONTENT = 'assets/data/content.js';
const STORE = 'database/data_store.json';

const CATNAME = {
  spices: { ar: 'توابل وأعشاب', en: 'Spices & Herbs', fr: 'Épices & Herbes', ru: 'Специи и травы' },
  grains: { ar: 'حبوب ومحاصيل زراعية', en: 'Crops, Grains & Seeds', fr: 'Graines & Céréales', ru: 'Зерновые и бобовые' },
  nuts: { ar: 'المكسرات', en: 'Nuts', fr: 'Fruits à coque', ru: 'Орехи' },
  'frozen-potato': { ar: 'البطاطس المجمدة', en: 'Frozen Potato', fr: 'Pommes de terre surgelées', ru: 'Замороженный картофель' }
};

// existing product slug -> packshot to append to its gallery
const GALLERY = [
  { slug: 'fresh-potatoes', img: 'assets/images/products/almasa_spunta_potatoes_25kg.jpg' },
  { slug: 'fresh-red-onion', img: 'assets/images/products/almasa_red_onions_25kg.jpg' },
  { slug: 'fresh-white-onion', img: 'assets/images/products/almasa_golden_onions_25kg.jpg' },
  { slug: 'fresh-carrots', img: 'assets/images/products/almasa_carrots_10kg.jpg' }
];

const SEASON = { ar: 'متوافر طوال العام', en: 'Available Year-Round', fr: 'Disponible toute l’année', ru: 'В наличии круглый год' };
const TEMP_DRY = { ar: 'يُحفظ في مكان جاف بعيداً عن الرطوبة', en: 'Store in a cool, dry place', fr: 'À conserver au sec', ru: 'Хранить в сухом месте' };
const TEMP_FROZEN = { ar: '-18° مئوية أو أقل في عنابر تجميد عميق', en: 'Store at -18°C or below', fr: 'À conserver à -18 °C ou moins', ru: 'Хранить при -18°C и ниже' };

const NEW = [
  { slug: 'black-pepper-100g', cat: 'spices', id: 8, img: 'almasa_black_pepper_100g.jpg', pack: 100,
    ar: { name: 'فلفل أسود مطحون (100 جم)', tag: 'فلفل أسود جودة ممتازة 100% طبيعي', specs: 'فلفل أسود طبيعي بدون إضافات أو مواد حافظة، غني بالنكهة والرائحة القوية.' },
    en: { name: 'Black Pepper 100g', tag: 'Premium Quality, 100% Natural', specs: 'Natural black pepper with no additives or preservatives, full flavour and aroma.' },
    fr: { name: 'Poivre Noir 100 g', tag: 'Qualité premium, 100 % naturel', specs: 'Poivre noir naturel sans additifs ni conservateurs, saveur et arôme intenses.' },
    ru: { name: 'Чёрный перец 100 г', tag: 'Превосходное качество, 100% натуральный', specs: 'Натуральный чёрный перец без добавок и консервантов, насыщенный вкус и аромат.' } },
  { slug: 'cumin-seeds-100g', cat: 'spices', id: 8, img: 'almasa_cumin_seeds_100g.jpg', pack: 100,
    ar: { name: 'كمون (100 جم)', tag: 'كمون جودة ممتازة 100% طبيعي', specs: 'بذور كمون كاملة نظيفة ومنتقاة، بدون إضافات، برائحة قوية ونكهة أصيلة.' },
    en: { name: 'Cumin Seeds 100g', tag: 'Premium Quality, 100% Natural', specs: 'Whole cumin seeds, cleaned and sorted, no additives, strong aroma and authentic flavour.' },
    fr: { name: 'Graines de Cumin 100 g', tag: 'Qualité premium, 100 % naturel', specs: 'Graines de cumin entières, nettoyées et triées, sans additifs, arôme puissant.' },
    ru: { name: 'Семена зиры (кумина) 100 г', tag: 'Превосходное качество, 100% натуральный', specs: 'Целые семена зиры, очищенные и откалиброванные, без добавок, сильный аромат.' } },
  { slug: 'black-seed-100g', cat: 'spices', id: 8, img: 'almasa_black_seed_100g.jpg', pack: 100,
    ar: { name: 'حبة البركة (100 جم)', tag: 'حبة البركة جودة ممتازة 100% طبيعي', specs: 'بذور حبة البركة (الحبة السوداء) نظيفة ومنتقاة، بدون إضافات، غنية بالزيوت الطبيعية.' },
    en: { name: 'Black Seed 100g', tag: 'Premium Quality, 100% Natural', specs: 'Cleaned and sorted black seed (nigella), no additives, rich in natural oils.' },
    fr: { name: 'Nigelle (Cumin noir) 100 g', tag: 'Qualité premium, 100 % naturel', specs: 'Graines de nigelle nettoyées et triées, sans additifs, riches en huiles naturelles.' },
    ru: { name: 'Чёрный тмин (калинджи) 100 г', tag: 'Превосходное качество, 100% натуральный', specs: 'Очищенные семена чёрного тмина без добавок, богаты натуральными маслами.' } },
  { slug: 'carob-100g', cat: 'grains', id: 6, img: 'almasa_carob_100g.jpg', pack: 100,
    ar: { name: 'خروب (100 جم)', tag: 'خروب جودة ممتازة 100% طبيعي', specs: 'خروب طبيعي بدون سكر مضاف أو مواد حافظة، غني بالألياف ومصدر طبيعي للطاقة.' },
    en: { name: 'Carob 100g', tag: 'Premium Quality, 100% Natural', specs: 'Natural carob with no added sugar or preservatives, rich in fiber and a natural source of energy.' },
    fr: { name: 'Caroube 100 g', tag: 'Qualité premium, 100 % naturel', specs: 'Caroube naturelle sans sucre ajouté ni conservateurs, riche en fibres.' },
    ru: { name: 'Рожковое дерево (кэроб) 100 г', tag: 'Превосходное качество, 100% натуральный', specs: 'Натуральный кэроб без добавленного сахара и консервантов, богат клетчаткой.' } },
  { slug: 'salted-pistachios-100g', cat: 'nuts', id: 9, img: 'almasa_salted_pistachios_100g.jpg', pack: 100,
    ar: { name: 'فستق مملح (100 جم)', tag: 'مملح قليلاً ومحمص فاخر', specs: 'فستق محمص مملح قليلاً، بدون مواد حافظة، غني بالزنك والماغنسيوم ومصدر جيد للألياف.' },
    en: { name: 'Salted Pistachios 100g', tag: 'Lightly Salted, Premium Roasted', specs: 'Roasted pistachios, lightly salted, no preservatives, high in zinc and magnesium, a good source of fiber.' },
    fr: { name: 'Pistaches Salées 100 g', tag: 'Légèrement salées, grillées', specs: 'Pistaches grillées légèrement salées, sans conservateurs, riches en zinc et magnésium.' },
    ru: { name: 'Солёные фисташки 100 г', tag: 'Слегка солёные, обжаренные', specs: 'Обжаренные фисташки, слегка солёные, без консервантов, богаты цинком и магнием.' } },
  { slug: 'salted-almonds-100g', cat: 'nuts', id: 9, img: 'almasa_salted_almonds_100g.jpg', pack: 100,
    ar: { name: 'لوز مملح (100 جم)', tag: 'مملح قليلاً ومحمص فاخر', specs: 'لوز محمص مملح قليلاً، بدون مواد حافظة، غني بالزنك والماغنسيوم ومصدر جيد للألياف.' },
    en: { name: 'Salted Almonds 100g', tag: 'Lightly Salted, Premium Roasted', specs: 'Roasted almonds, lightly salted, no preservatives, high in zinc and magnesium, a good source of fiber.' },
    fr: { name: 'Amandes Salées 100 g', tag: 'Légèrement salées, grillées', specs: 'Amandes grillées légèrement salées, sans conservateurs, riches en zinc et magnésium.' },
    ru: { name: 'Солёный миндаль 100 г', tag: 'Слегка солёный, обжаренный', specs: 'Обжаренный миндаль, слегка солёный, без консервантов, богат цинком и магнием.' } },
  { slug: 'salted-walnuts-100g', cat: 'nuts', id: 9, img: 'almasa_salted_walnuts_100g.jpg', pack: 100,
    ar: { name: 'عين جمل مملح (100 جم)', tag: 'مملح قليلاً ومحمص فاخر', specs: 'عين جمل محمص مملح قليلاً، بدون مواد حافظة، غني بالزنك والماغنسيوم ومصدر جيد للألياف.' },
    en: { name: 'Salted Walnuts 100g', tag: 'Lightly Salted, Premium Roasted', specs: 'Roasted walnuts, lightly salted, no preservatives, high in zinc and magnesium, a good source of fiber.' },
    fr: { name: 'Noix Salées 100 g', tag: 'Légèrement salées, grillées', specs: 'Noix grillées légèrement salées, sans conservateurs, riches en zinc et magnésium.' },
    ru: { name: 'Солёные грецкие орехи 100 г', tag: 'Слегка солёные, обжаренные', specs: 'Обжаренные грецкие орехи, слегка солёные, без консервантов, богаты цинком и магнием.' } },
  { slug: 'salted-hazelnuts-100g', cat: 'nuts', id: 9, img: 'almasa_salted_hazelnuts_100g.jpg', pack: 100,
    ar: { name: 'بندق مملح (100 جم)', tag: 'مملح قليلاً ومحمص فاخر', specs: 'بندق محمص مملح قليلاً، بدون مواد حافظة، غني بالزنك والماغنسيوم ومصدر جيد للألياف.' },
    en: { name: 'Salted Hazelnuts 100g', tag: 'Lightly Salted, Premium Roasted', specs: 'Roasted hazelnuts, lightly salted, no preservatives, high in zinc and magnesium, a good source of fiber.' },
    fr: { name: 'Noisettes Salées 100 g', tag: 'Légèrement salées, grillées', specs: 'Noisettes grillées légèrement salées, sans conservateurs, riches en zinc et magnésium.' },
    ru: { name: 'Солёный фундук 100 г', tag: 'Слегка солёный, обжаренный', specs: 'Обжаренный фундук, слегка солёный, без консервантов, богат цинком и магнием.' } },
  { slug: 'frozen-potato-fingers-straight-2-5kg', cat: 'frozen-potato', id: 10, img: 'almasa_potato_fingers_straight_2_5kg.jpg', pack: 2500, frozen: true,
    ar: { name: 'أصابع بطاطس سادة نص مقلية مجمدة (2.5 كجم)', tag: 'أصابع سادة نصف مقلية - مجمدة طازجة', specs: 'أصابع بطاطس سادة نصف مقلية ومجمدة بطريقة التجميد الطازج، بدون مواد حافظة، جاهزة للقلي أو الفرن.' },
    en: { name: 'Frozen Potato Fingers Straight Cut - Half Fried 2.5kg', tag: 'Straight Cut, Freshly Frozen', specs: 'Straight-cut half-fried frozen potato fingers, freshly frozen, no preservatives, ready to fry or bake.' },
    fr: { name: 'Frites Surgelées Droites - Précuites 2,5 kg', tag: 'Coupe droite, surgelées fraîches', specs: 'Frites droites précuites et surgelées, sans conservateurs, prêtes à frire ou à cuire au four.' },
    ru: { name: 'Картофельные палочки прямого реза, полужареные, 2,5 кг', tag: 'Прямой рез, свежая заморозка', specs: 'Картофельные палочки прямого реза, полужареные, без консервантов, готовы к жарке или запеканию.' } },
  { slug: 'frozen-potato-fingers-crinkle-2-5kg', cat: 'frozen-potato', id: 10, img: 'almasa_potato_fingers_crinkle_2_5kg.jpg', pack: 2500, frozen: true,
    ar: { name: 'أصابع بطاطس مضلع نص مقلية مجمدة (2.5 كجم)', tag: 'أصابع مضلعة نصف مقلية - مجمدة طازجة', specs: 'أصابع بطاطس مضلعة نصف مقلية ومجمدة بطريقة التجميد الطازج، بدون مواد حافظة، جاهزة للقلي أو الفرن.' },
    en: { name: 'Frozen Potato Fingers Crinkle Cut - Half Fried 2.5kg', tag: 'Crinkle Cut, Freshly Frozen', specs: 'Crinkle-cut half-fried frozen potato fingers, freshly frozen, no preservatives, ready to fry or bake.' },
    fr: { name: 'Frites Surgelées Ondulées - Précuites 2,5 kg', tag: 'Coupe ondulée, surgelées fraîches', specs: 'Frites ondulées précuites et surgelées, sans conservateurs, prêtes à frire ou à cuire au four.' },
    ru: { name: 'Картофельные палочки рифлёные, полужареные, 2,5 кг', tag: 'Рифлёный рез, свежая заморозка', specs: 'Рифлёные картофельные палочки, полужареные, без консервантов, готовы к жарке или запеканию.' } }
];

const IMG = (f) => 'assets/images/products/' + f;
const PACK = (g) => ({ ar: 'أكياس ' + g + ' جاهزة للعرض، كراتين تصدير', en: g + ' Retail Bags / Export Cartons', fr: 'Sachets ' + g + ' / Cartons export', ru: 'Пакеты ' + g + ' / Экспортные коробки' });
const PACK_KG = { ar: 'أكياس 2.5 كجم جاهزة للعرض، كراتين تصدير', en: '2.5kg Retail Bags / Export Cartons', fr: 'Sachets 2,5 kg / Cartons export', ru: 'Пакеты 2,5 кг / Экспортные коробки' };
const SIZES = (g) => ({ ar: 'عبوة ' + g + ' جاهزة للرف', en: g + ' Retail Pack', fr: 'Sachet de ' + g + ' prêt à la vente', ru: 'Пакет ' + g + ' для розницы' });

let src = fs.readFileSync(CONTENT, 'utf8');
const heads = [...src.matchAll(/^  "(ar|en|fr|ru)": \{$/gm)].map((m) => ({ lang: m[1], start: m.index }));
if (heads.length !== 4) throw new Error('language blocks: ' + heads.length);
heads.forEach((h, i) => { h.end = i + 1 < heads.length ? heads[i + 1].start : src.length; });

let out = src;
for (let i = heads.length - 1; i >= 0; i--) {
  const h = heads[i];
  const lang = h.lang;
  let block = out.slice(h.start, h.end);

  // gallery additions on existing products
  for (const g of GALLERY) {
    const idx = block.indexOf('"id": "' + g.slug + '"');
    if (idx === -1) throw new Error('product not found: ' + g.slug + ' (' + lang + ')');
    let region = block.slice(idx, idx + 3000);
    if (!region.includes(g.img)) {
      const im = region.match(/"images": \[\s*("[^"]*")/);
      if (!im) throw new Error('no images array for ' + g.slug);
      region = region.replace(im[0], '"images": [' + im[1] + ', ' + JSON.stringify(g.img));
      block = block.slice(0, idx) + region + block.slice(idx + 3000);
    }
  }

  // new products appended to the products array
  const pStart = block.indexOf('"products": [');
  if (pStart === -1) throw new Error('products array not found in ' + lang);
  let depth = 0, pEnd = -1;
  for (let k = block.indexOf('[', pStart); k < block.length; k++) {
    if (block[k] === '[') depth++;
    else if (block[k] === ']') { depth--; if (depth === 0) { pEnd = k; break; } }
  }
  if (pEnd === -1) throw new Error('products array end not found in ' + lang);
  const objs = NEW.map((p) => {
    const L = p[lang];
    const g = p.frozen ? null : String(p.pack) + 'g';
    const o = {
      id: p.slug,
      name: L.name,
      category: p.cat,
      categoryName: CATNAME[p.cat][lang],
      image: IMG(p.img),
      badge: L.tag,
      season: SEASON[lang],
      origin: lang === 'ar' ? 'مصر' : lang === 'fr' ? 'Égypte' : lang === 'ru' ? 'Египет' : 'Egypt',
      sizes: p.frozen ? (lang === 'ar' ? 'عبوة 2.5 كجم جاهزة للرف' : lang === 'fr' ? 'Sachet de 2,5 kg prêt à la vente' : lang === 'ru' ? 'Пакет 2,5 кг для розницы' : '2.5kg Retail Pack') : SIZES(g)[lang],
      packaging: p.frozen ? PACK_KG[lang] : PACK(g)[lang],
      temp: p.frozen ? TEMP_FROZEN[lang] : TEMP_DRY[lang],
      specs: L.specs,
      images: [IMG(p.img)]
    };
    return '    ' + JSON.stringify(o, null, 2).split('\n').join('\n    ');
  });
  const insert = ',\n' + objs.join(',\n');
  block = block.slice(0, pEnd) + insert + block.slice(pEnd);
  out = out.slice(0, h.start) + block + out.slice(h.end);
}
fs.writeFileSync(CONTENT, out, 'utf8');

// data store
const store = JSON.parse(fs.readFileSync(STORE, 'utf8'));
for (const g of GALLERY) {
  const p = store.products.find((x) => x.slug === g.slug);
  if (!p) throw new Error('store product missing: ' + g.slug);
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
  row.category_id = p.id;
  row.name_ar = p.ar.name;
  row.name_en = p.en.name;
  if ('name_fr' in row) row.name_fr = p.fr.name;
  if ('name_ru' in row) row.name_ru = p.ru.name;
  if ('tag_ar' in row) row.tag_ar = p.ar.tag;
  if ('tag_en' in row) row.tag_en = p.en.tag;
  if ('description_ar' in row) row.description_ar = p.ar.specs;
  if ('description_en' in row) row.description_en = p.en.specs;
  if ('image_url' in row) row.image_url = IMG(p.img);
  if (Array.isArray(row.images)) row.images = [IMG(p.img)];
  if (Array.isArray(row.gallery)) row.gallery = [IMG(p.img)];
  store.products.push(row);
});
fs.writeFileSync(STORE, JSON.stringify(store, null, 2) + '\n', 'utf8');

console.log('batch 2 applied:', NEW.length, 'new products,', GALLERY.length, 'gallery additions');
