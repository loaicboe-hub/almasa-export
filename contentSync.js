// Regenerates assets/data/content.js from MySQL.
// Arabic/English come from the products table; French/Russian only from
// product_translations, so an English value can never overwrite fr/ru text.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { query, isDbConnected } = require('./db');

const CONTENT_PATH = path.join(__dirname, 'assets', 'data', 'content.js');
const HEADER = '// Trilingual & Quadrilingual Data Repository for ALMASA Development & Agro-Export\nvar ALMASA_DATA = ';

function loadCurrent() {
  const src = fs.readFileSync(CONTENT_PATH, 'utf8');
  const sb = {};
  vm.createContext(sb);
  vm.runInContext(src, sb);
  return sb.ALMASA_DATA;
}

function parseGallery(g) {
  try {
    const v = typeof g === 'string' ? JSON.parse(g) : g;
    return Array.isArray(v) ? v.filter(Boolean) : [];
  } catch (e) { return []; }
}

const pick = (v, cur) => (v === null || v === undefined || v === '') ? cur : v;

function parseMonths(raw, cur) {
  if (!raw) return cur;
  const list = String(raw).split(',').map(s => parseInt(s.trim(), 10)).filter(n => n >= 1 && n <= 12);
  return list.length ? list : cur;
}

async function regenerateContent() {
  try {
    if (!fs.existsSync(CONTENT_PATH)) return { ok: false, reason: 'content.js missing' };
    const D = loadCurrent();
    if (!D) return { ok: false, reason: 'ALMASA_DATA missing' };

    if (isDbConnected()) {
      const products = await query('SELECT * FROM products ORDER BY sort_order ASC, id ASC');
      const cats = await query('SELECT * FROM categories');
      const pt = await query('SELECT * FROM product_translations');
      const ct = await query('SELECT * FROM category_translations');
      const boardRows = await query('SELECT * FROM board_members ORDER BY sort_order ASC, id ASC');
      const bt = await query('SELECT * FROM board_translations');
      let certs = [];
      try { certs = await query('SELECT * FROM certifications WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'); } catch (e) { certs = []; }
      const productSlugById = new Map((products || []).map(p => [p.id, String(p.slug)]));
      const certByLang = (c, lang) => ({
        name: pick(lang === 'ar' ? c.name_ar : (lang === 'en' ? c.name_en : (lang === 'fr' ? c.name_fr : c.name_ru)), ''),
        issuer: pick(c.issuer, ''),
        number: pick(c.cert_number, ''),
        validUntil: c.valid_until ? String(c.valid_until).slice(0, 10) : '',
        image: pick(c.image_url, ''),
        scope: c.scope,
        productSlug: c.product_id ? (productSlugById.get(c.product_id) || '') : ''
      });

      const bySlug = new Map((products || []).map(p => [String(p.slug), p]));
      const catById = new Map((cats || []).map(c => [c.id, c]));
      const ptMap = new Map((pt || []).map(r => [r.product_id + '|' + r.lang, r]));
      const ctMap = new Map((ct || []).map(r => [r.category_id + '|' + r.lang, r]));
      const btMap = new Map((bt || []).map(r => [r.member_id + '|' + r.lang, r]));

      ['ar', 'en', 'fr', 'ru'].forEach(lang => {
        const sec = D[lang] || {};

        // Certifications: company-wide ones appear on every product page, product ones only on their own.
        const localized = (certs || []).map(c => certByLang(c, lang));
        sec.certifications = localized.filter(c => c.scope === 'company' && c.name);
        const certsBySlug = new Map();
        localized.filter(c => c.scope === 'product' && c.name).forEach(c => {
          if (!c.productSlug) return;
          if (!certsBySlug.has(c.productSlug)) certsBySlug.set(c.productSlug, []);
          certsBySlug.get(c.productSlug).push(c);
        });

        (sec.products || []).forEach(item => {
          const row = bySlug.get(String(item.id));
          if (!row) return;
          const cat = catById.get(row.category_id);
          const gallery = parseGallery(row.gallery);
          if (gallery.length) { item.images = gallery; item.image = gallery[0]; }
          else if (row.image_url) {
            item.image = row.image_url;
            if (!Array.isArray(item.images) || !item.images.length) item.images = [row.image_url];
          }
          if (row.trade_type && Object.prototype.hasOwnProperty.call(item, 'tradeType')) item.tradeType = row.trade_type;
          if (certsBySlug.has(String(row.slug))) item.certifications = certsBySlug.get(String(row.slug));
          if (cat) {
            item.category = cat.slug;
            if (lang === 'ar') item.categoryName = pick(cat.name_ar, item.categoryName);
            else if (lang === 'en') item.categoryName = pick(cat.name_en, item.categoryName);
            else {
              const t = ctMap.get(cat.id + '|' + lang);
              if (t) item.categoryName = pick(t.name, item.categoryName);
            }
          }
          if (lang === 'ar' || lang === 'en') {
            item.name = pick(lang === 'ar' ? row.name_ar : row.name_en, item.name);
            item.badge = pick(lang === 'ar' ? row.tag_ar : row.tag_en, item.badge);
            item.sizes = pick(lang === 'ar' ? row.variety_ar : row.variety_en, item.sizes);
            item.season = pick(lang === 'ar' ? row.season_ar : row.season_en, item.season);
            item.packaging = pick(lang === 'ar' ? row.packaging_ar : row.packaging_en, item.packaging);
            item.description = pick(lang === 'ar' ? row.description_ar : row.description_en, item.description);
            item.origin = pick(lang === 'ar' ? row.origin_ar : row.origin_en, item.origin);
            item.temp = pick(lang === 'ar' ? row.temp_ar : row.temp_en, item.temp);
            item.specs = pick(lang === 'ar' ? row.specs_ar : row.specs_en, item.specs);
            item.story = pick(lang === 'ar' ? row.story_ar : row.story_en, item.story);
            item.grade = pick(lang === 'ar' ? row.grade_ar : row.grade_en, item.grade);
            item.privateLabel = pick(lang === 'ar' ? row.private_label_ar : row.private_label_en, item.privateLabel);
            item.hsCode = pick(row.hs_code, item.hsCode);
            item.shelfLife = pick(row.shelf_life, item.shelfLife);
            item.seasonMonths = parseMonths(row.season_months, item.seasonMonths);
            item.peakMonths = parseMonths(row.peak_months, item.peakMonths);
          } else {
            const t = ptMap.get(row.id + '|' + lang);
            if (t) {
              item.name = pick(t.name, item.name);
              item.badge = pick(t.badge, item.badge);
              item.description = pick(t.description, item.description);
              item.sizes = pick(t.sizes, item.sizes);
              item.packaging = pick(t.packaging, item.packaging);
              item.season = pick(t.season, item.season);
              item.origin = pick(t.origin, item.origin);
              item.temp = pick(t.temp, item.temp);
              item.specs = pick(t.specs, item.specs);
              if (t.scientific_name) item.scientificName = t.scientific_name;
              if (t.brief) item.brief = t.brief;
              item.story = pick(t.story, item.story);
              item.grade = pick(t.grade, item.grade);
              item.privateLabel = pick(t.private_label, item.privateLabel);
              item.hsCode = pick(row.hs_code, item.hsCode);
              item.shelfLife = pick(row.shelf_life, item.shelfLife);
              item.seasonMonths = parseMonths(row.season_months, item.seasonMonths);
              item.peakMonths = parseMonths(row.peak_months, item.peakMonths);
            }
          }
        });

        if ((boardRows || []).length && Array.isArray(sec.board)) {
          sec.board = boardRows.map((b, i) => {
            const existing = sec.board[i] || {};
            if (lang === 'ar' || lang === 'en') {
              return Object.assign({}, existing, {
                name: pick(lang === 'ar' ? b.name_ar : b.name_en, existing.name),
                role: pick(lang === 'ar' ? b.role_ar : b.role_en, existing.role),
                desc: pick(lang === 'ar' ? b.bio_ar : b.bio_en, existing.desc),
                badge: pick(lang === 'ar' ? b.badge_ar : b.badge_en, existing.badge),
                image: b.image_url || existing.image
              });
            }
            const t = btMap.get(b.id + '|' + lang);
            return Object.assign({}, existing, {
              name: (t && pick(t.name, existing.name)) || existing.name,
              role: (t && pick(t.role, existing.role)) || existing.role,
              desc: (t && pick(t.bio, existing.desc)) || existing.desc,
              badge: (t && pick(t.badge, existing.badge)) || existing.badge,
              image: b.image_url || existing.image
            });
          });
        }
      });
    }

    const out = HEADER + JSON.stringify(D, null, 2) + ';\n';
    const tmp = CONTENT_PATH + '.tmp';
    fs.writeFileSync(tmp, out, 'utf8');
    try { fs.copyFileSync(CONTENT_PATH, CONTENT_PATH + '.bak'); } catch (e) {}
    fs.renameSync(tmp, CONTENT_PATH);
    return { ok: true, bytes: out.length };
  } catch (err) {
    console.error('⚠️ [ContentSync] ' + err.message);
    return { ok: false, reason: err.message };
  }
}

module.exports = { regenerateContent };
