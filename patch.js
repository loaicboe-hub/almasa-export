// Applies the ALMASA 400g retail packshots to the frozen-vegetable product galleries.
// Idempotent by design: run it against a clean checkout (git checkout -- the two data files first).
// Run from the repo root: node patch.js
const fs = require('fs');

const CONTENT = 'assets/data/content.js';
const STORE = 'database/data_store.json';

// existing product slug -> new packshot path (inserted as the 2nd gallery image, cover untouched)
const GALLERY_ADD = {
  'frozen-green-peas': 'assets/images/products/almasa_frozen_green_peas_400g.jpg',
  'frozen-green-beans': 'assets/images/products/almasa_frozen_green_beans_400g.jpg',
  'frozen-mixed-vegetables': 'assets/images/products/almasa_frozen_mixed_vegetables_400g.jpg',
  'frozen-molokhia': 'assets/images/products/almasa_frozen_molokhia_400g.jpg',
  'frozen-grape-leaves': 'assets/images/products/almasa_frozen_grape_leaves_400g.jpg',
  'frozen-sweet-corn': 'assets/images/products/almasa_frozen_sweet_corn_400g.jpg',
  'frozen-broccoli': 'assets/images/products/almasa_frozen_broccoli_400g.jpg',
  'frozen-okra-zero': 'assets/images/products/almasa_frozen_zero_okra_small_400g.jpg',
  'frozen-okra-extra': 'assets/images/products/almasa_frozen_premium_okra_medium_400g.jpg',
  'frozen-okra-excellence': 'assets/images/products/almasa_frozen_extra_okra_xl_400g.jpg',
  'frozen-roasted-eggplant': 'assets/images/products/almasa_frozen_grilled_eggplant_400g.jpg',
  'fava-beans': 'assets/images/products/almasa_fava_beans_400g.jpg',
  'white-navy-beans': 'assets/images/products/almasa_white_beans_400g.jpg',
  'black-eyed-peas': 'assets/images/products/almasa_lobia_black_eyed_peas_400g.jpg',
  'red-lentils': 'assets/images/products/almasa_egyptian_lentils_400g.jpg'
};

// products that do not exist yet: slug -> { anchorSlug, img, store:{...}, content:{ar,en,fr,ru} }
const NEW_PRODUCTS = {
  'frozen-spinach': {
    anchor: 'frozen-molokhia',
    img: 'assets/images/products/almasa_frozen_spinach_400g.jpg',
    store: {
      name_ar: 'سبانخ مصرية مجمدة مفرومة ناعم (IQF)',
      name_en: 'IQF Frozen Chopped Egyptian Spinach',
      tag_ar: 'مفرومة ناعم وجاهزة للطهي',
      tag_en: 'Finely Chopped & Ready to Cook',
      variety_ar: 'سبانخ مفرومة ناعم نمرة 1',
      variety_en: 'Finely Chopped Grade 1',
      season_ar: 'نوفمبر - مارس (ومتوافرة مدار السنة)',
      season_en: 'November - March (Year-Round Availability IQF)',
      packaging_ar: 'أكياس 400 جم، 1 كجم، 2.5 كجم، كراتين 10 كجم',
      packaging_en: '400g, 1kg, 2.5kg Bags / 10kg Master Export Box'
    },
    content: {
      ar: {
        name: 'سبانخ مصرية مجمدة مفرومة ناعم (IQF)',
        categoryName: 'خضروات مجمدة',
        badge: 'مفرومة ناعم وجاهزة للطهي',
        season: 'نوفمبر - مارس (ومتوافرة مدار السنة)',
        origin: 'مصر (مزارع النوبارية، البحيرة، والدلتا)',
        sizes: 'سبانخ مفرومة ناعم نمرة 1',
        packaging: 'أكياس 400 جم، 1 كجم، 2.5 كجم، كراتين 10 كجم',
        temp: '-18° مئوية أو أقل في عنابر تجميد عميق',
        specs: 'تجميد فردي سريع IQF بأحدث المعايير الأوروبية، خالي تماماً من المواد الحافظة والملونات الصناعية، جودة تصدير نخب أول.'
      },
      en: {
        name: 'IQF Frozen Chopped Egyptian Spinach',
        categoryName: 'Frozen Vegetables',
        badge: 'Finely Chopped & Ready to Cook',
        season: 'November - March (Year-Round Availability IQF)',
        origin: 'Egypt (Nubaria, Beheira & Nile Delta)',
        sizes: 'Finely Chopped Grade 1',
        packaging: '400g, 1kg, 2.5kg Bags / 10kg Master Export Box',
        temp: '-18°C or below deep-freeze reefer storage',
        specs: 'Individually Quick Frozen (IQF), 100% natural without additives, laser sorted and compliant with EU and US-FDA standards.'
      },
      fr: {
        name: "Épinards d'Égypte Surgelés Hachés (IQF)",
        categoryName: 'Légumes Surgelés',
        scientificName: 'Spinacia oleracea',
        brief: 'Épinards égyptiens surgelés, hachés finement et prêts à cuisiner.',
        badge: 'Hachés finement et prêts à cuisiner',
        season: 'Novembre - Mars (Disponible toute l’année)',
        origin: 'Égypte',
        sizes: 'Haché finement - Calibre 1',
        packaging: 'Sachets 400 g, 1 kg, 2,5 kg / Cartons export 10 kg',
        temp: '-18°C',
        specs: 'Surgélation individuelle rapide (IQF), 100 % naturel sans additifs, conforme aux normes UE et US-FDA.'
      },
      ru: {
        name: 'Замороженный измельченный египетский шпинат (IQF)',
        categoryName: 'Замороженные овощи',
        badge: 'Мелко нарезанный, готов к приготовлению',
        season: 'Ноябрь - Март (в наличии круглый год)',
        origin: 'Египет (фермы «Аль-Маса»)',
        sizes: 'Мелко нарезанный, сорт 1',
        packaging: 'Пакеты 400 г, 1 кг, 2,5 кг / Коробки 10 кг',
        temp: '-18°C или ниже',
        specs: 'Быстрая индивидуальная заморозка (IQF), 100% натуральный без добавок, соответствует стандартам ЕС и US-FDA.'
      }
    }
  },
  'frozen-cauliflower': {
    anchor: 'frozen-spinach',
    img: 'assets/images/products/almasa_frozen_cauliflower_400g.jpg',
    store: {
      name_ar: 'قرنبيط مصري مجمد (وردات ممتازة IQF)',
      name_en: 'IQF Frozen Cauliflower Florets',
      tag_ar: 'وردات كريمية متماسكة سريعة التجميد',
      tag_en: 'Creamy Firm Florets, Free-Flowing',
      variety_ar: 'وردات قرنبيط ممتازة، أحجام 20 - 40 مم',
      variety_en: 'Premium Florets, 20-40mm',
      season_ar: 'ديسمبر - إبريل (ومتوافرة مدار السنة)',
      season_en: 'December - April (Year-Round Availability IQF)',
      packaging_ar: 'أكياس 400 جم، 1 كجم، 2.5 كجم، كراتين 10 كجم',
      packaging_en: '400g, 1kg, 2.5kg Bags / 10kg Master Export Box'
    },
    content: {
      ar: {
        name: 'قرنبيط مصري مجمد (وردات ممتازة IQF)',
        categoryName: 'خضروات مجمدة',
        badge: 'وردات كريمية متماسكة سريعة التجميد',
        season: 'ديسمبر - إبريل (ومتوافرة مدار السنة)',
        origin: 'مصر (مزارع النوبارية، البحيرة، والدلتا)',
        sizes: 'وردات قرنبيط ممتازة، أحجام 20 - 40 مم',
        packaging: 'أكياس 400 جم، 1 كجم، 2.5 كجم، كراتين 10 كجم',
        temp: '-18° مئوية أو أقل في عنابر تجميد عميق',
        specs: 'تجميد فردي سريع IQF بأحدث المعايير الأوروبية، خالي تماماً من المواد الحافظة والملونات الصناعية، جودة تصدير نخب أول.'
      },
      en: {
        name: 'IQF Frozen Cauliflower Florets',
        categoryName: 'Frozen Vegetables',
        badge: 'Creamy Firm Florets, Free-Flowing',
        season: 'December - April (Year-Round Availability IQF)',
        origin: 'Egypt (Nubaria, Beheira & Nile Delta)',
        sizes: 'Premium Florets, 20-40mm',
        packaging: '400g, 1kg, 2.5kg Bags / 10kg Master Export Box',
        temp: '-18°C or below deep-freeze reefer storage',
        specs: 'Individually Quick Frozen (IQF), 100% natural without additives, laser sorted and compliant with EU and US-FDA standards.'
      },
      fr: {
        name: "Chou-fleur d'Égypte Surgelé (Fleurettes IQF)",
        categoryName: 'Légumes Surgelés',
        scientificName: 'Brassica oleracea var. botrytis',
        brief: 'Fleurettes de chou-fleur égyptien surgelées, fermes et prêtes à cuisiner.',
        badge: 'Fleurettes fermes, prêtes à cuisiner',
        season: 'Décembre - Avril (Disponible toute l’année)',
        origin: 'Égypte',
        sizes: 'Fleurettes premium 20-40 mm',
        packaging: 'Sachets 400 g, 1 kg, 2,5 kg / Cartons export 10 kg',
        temp: '-18°C',
        specs: 'Surgélation individuelle rapide (IQF), 100 % naturel sans additifs, conforme aux normes UE et US-FDA.'
      },
      ru: {
        name: 'Замороженная цветная капуста (соцветия IQF)',
        categoryName: 'Замороженные овощи',
        badge: 'Плотные кремовые соцветия',
        season: 'Декабрь - Апрель (в наличии круглый год)',
        origin: 'Египет (фермы «Аль-Маса»)',
        sizes: 'Соцветия премиум 20-40 мм',
        packaging: 'Пакеты 400 г, 1 кг, 2,5 кг / Коробки 10 кг',
        temp: '-18°C или ниже',
        specs: 'Быстрая индивидуальная заморозка (IQF), 100% натуральный без добавок, соответствует стандартам ЕС и US-FDA.'
      }
    }
  },
  'frozen-prickly-pear': {
    anchor: 'frozen-guava',
    category: 'frozen-fruits',
    categoryId: 4,
    img: 'assets/images/products/almasa_frozen_prickly_pear_400g.jpg',
    store: {
      name_ar: 'تين شوكي مصري مجمد (مقشر ومكعبات IQF)',
      name_en: 'IQF Frozen Egyptian Prickly Pear (Cactus Fig)',
      tag_ar: 'مقشر ومكعبات جاهزة للتقديم',
      tag_en: 'Peeled, Diced & Ready to Serve',
      variety_ar: 'تين شوكي مقشر مكعبات 20 مم أو حبات كاملة',
      variety_en: 'Peeled Diced 20mm or Whole Fruits',
      season_ar: 'يوليو - أكتوبر (ومتوافر مدار السنة)',
      season_en: 'July - October (Year-Round Availability IQF)',
      packaging_ar: 'أكياس 400 جم، 1 كجم، 2.5 كجم، كراتين 10 كجم',
      packaging_en: '400g, 1kg, 2.5kg Bags / 10kg Master Export Box'
    },
    content: {
      ar: {
        name: 'تين شوكي مصري مجمد (مقشر ومكعبات IQF)',
        categoryName: 'فواكه مجمدة',
        badge: 'مقشر ومكعبات جاهزة للتقديم',
        season: 'يوليو - أكتوبر (ومتوافر مدار السنة)',
        origin: 'مصر (مزارع النوبارية، البحيرة، والدلتا)',
        sizes: 'تين شوكي مقشر مكعبات 20 مم أو حبات كاملة',
        packaging: 'أكياس 400 جم، 1 كجم، 2.5 كجم، كراتين 10 كجم',
        temp: '-18° مئوية أو أقل في عنابر تجميد عميق',
        specs: 'تجميد فردي سريع IQF بأحدث المعايير الأوروبية، خالي تماماً من المواد الحافظة والملونات الصناعية، جودة تصدير نخب أول.'
      },
      en: {
        name: 'IQF Frozen Egyptian Prickly Pear (Cactus Fig)',
        categoryName: 'Frozen Fruits',
        badge: 'Peeled, Diced & Ready to Serve',
        season: 'July - October (Year-Round Availability IQF)',
        origin: 'Egypt (Nubaria, Beheira & Nile Delta)',
        sizes: 'Peeled Diced 20mm or Whole Fruits',
        packaging: '400g, 1kg, 2.5kg Bags / 10kg Master Export Box',
        temp: '-18°C or below deep-freeze reefer storage',
        specs: 'Individually Quick Frozen (IQF), 100% natural without additives, laser sorted and compliant with EU and US-FDA standards.'
      },
      fr: {
        name: "Figue de Barbarie d'Égypte Surgelée (IQF)",
        categoryName: 'Fruits Surgelés',
        scientificName: 'Opuntia ficus-indica',
        brief: 'Figues de barbarie égyptiennes surgelées, pelées et prêtes à servir.',
        badge: 'Pelées, en cubes, prêtes à servir',
        season: 'Juillet - Octobre (Disponible toute l’année)',
        origin: 'Égypte',
        sizes: 'Cubes 20 mm ou fruits entiers pelés',
        packaging: 'Sachets 400 g, 1 kg, 2,5 kg / Cartons export 10 kg',
        temp: '-18°C',
        specs: 'Surgélation individuelle rapide (IQF), 100 % naturel sans additifs, conforme aux normes UE et US-FDA.'
      },
      ru: {
        name: 'Замороженная египетская опунция (инжир кактусовый)',
        categoryName: 'Замороженные фрукты',
        badge: 'Очищенная, кубиками, готова к подаче',
        season: 'Июль - Октябрь (в наличии круглый год)',
        origin: 'Египет (фермы «Аль-Маса»)',
        sizes: 'Очищенная, кубики 20 мм или целые плоды',
        packaging: 'Пакеты 400 г, 1 кг, 2,5 кг / Коробки 10 кг',
        temp: '-18°C или ниже',
        specs: 'Быстрая индивидуальная заморозка (IQF), 100% натуральный без добавок, соответствует стандартам ЕС и US-FDA.'
      }
    }
  },
  'salted-white-pumpkin-seeds-100g': {
    anchor: 'white-pumpkin-seeds',
    category: 'grains',
    categoryId: 6,
    img: 'assets/images/products/almasa_salted_white_pumpkin_seeds_100g.jpg',
    store: {
      name_ar: 'لب أبيض مقرمش مملح (100 جم)',
      name_en: 'Salted Roasted White Pumpkin Seeds 100g',
      tag_ar: 'محمص ومملح خفيف 100% طبيعي',
      tag_en: 'Lightly Salted & Premium Roasted',
      variety_ar: 'لب أبيض مقشر محمص',
      variety_en: 'Hulled, Roasted & Lightly Salted',
      season_ar: 'متوافر طوال العام',
      season_en: 'Available Year-Round',
      packaging_ar: 'أكياس 100 جم جاهزة للعرض، كراتين تصدير',
      packaging_en: '100g Retail Bags / Export Cartons'
    },
    content: {
      ar: {
        name: 'لب أبيض مقرمش مملح (100 جم)',
        categoryName: 'حبوب ومحاصيل زراعية',
        badge: 'محمص ومملح خفيف 100% طبيعي',
        season: 'متوافر طوال العام',
        origin: 'مصر (مزارع النوبارية، البحيرة، والدلتا)',
        sizes: 'عبوة 100 جم جاهزة للرف',
        packaging: 'أكياس 100 جم جاهزة للعرض، كراتين تصدير',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'محمص ومملح خفيف، غني بالزنك والمغنيسيوم ومصدر جيد للألياف، بدون إضافات صناعية.'
      },
      en: {
        name: 'Salted Roasted White Pumpkin Seeds 100g',
        categoryName: 'Crops, Grains & Seeds',
        badge: 'Lightly Salted & Premium Roasted',
        season: 'Available Year-Round',
        origin: 'Egypt (Nubaria, Beheira & Nile Delta)',
        sizes: '100g Retail Pack',
        packaging: '100g Retail Bags / Export Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Lightly salted and roasted, high in zinc and magnesium, a good source of fiber, no artificial additives.'
      },
      fr: {
        name: 'Graines de Courge Blanches Grillées Salées 100 g',
        categoryName: 'Graines & Céréales',
        badge: 'Légèrement salées et grillées',
        season: 'Disponible toute l’année',
        origin: 'Égypte',
        sizes: 'Sachet de 100 g prêt à la vente',
        packaging: 'Sachets 100 g / Cartons export',
        temp: 'À conserver au sec',
        specs: 'Grillées et légèrement salées, riches en zinc et magnésium, source de fibres.'
      },
      ru: {
        name: 'Белые тыквенные семечки жареные соленые 100 г',
        categoryName: 'Зерновые и бобовые',
        badge: 'Слегка соленые, обжаренные',
        season: 'В наличии круглый год',
        origin: 'Египет (фермы «Аль-Маса»)',
        sizes: 'Пакет 100 г для розницы',
        packaging: 'Пакеты 100 г / Экспортные коробки',
        temp: 'Хранить в сухом месте',
        specs: 'Обжаренные и слегка подсоленные, богаты цинком и магнием, источник клетчатки.'
      }
    }
  },
  'salted-black-watermelon-seeds-100g': {
    anchor: 'super-melon-seeds',
    category: 'grains',
    categoryId: 6,
    img: 'assets/images/products/almasa_salted_black_watermelon_seeds_100g.jpg',
    store: {
      name_ar: 'لب أسود مملح (100 جم)',
      name_en: 'Salted Black Watermelon Seeds 100g',
      tag_ar: 'محمص ومملح خفيف 100% طبيعي',
      tag_en: 'Lightly Salted & Premium Roasted',
      variety_ar: 'لب بطيخ أسود محمص ومملح',
      variety_en: 'Roasted & Lightly Salted Black Seeds',
      season_ar: 'متوافر طوال العام',
      season_en: 'Available Year-Round',
      packaging_ar: 'أكياس 100 جم جاهزة للعرض، كراتين تصدير',
      packaging_en: '100g Retail Bags / Export Cartons'
    },
    content: {
      ar: {
        name: 'لب أسود مملح (100 جم)',
        categoryName: 'حبوب ومحاصيل زراعية',
        badge: 'محمص ومملح خفيف 100% طبيعي',
        season: 'متوافر طوال العام',
        origin: 'مصر (مزارع النوبارية، البحيرة، والدلتا)',
        sizes: 'عبوة 100 جم جاهزة للرف',
        packaging: 'أكياس 100 جم جاهزة للعرض، كراتين تصدير',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'محمص ومملح خفيف، غني بالزنك والمغنيسيوم ومصدر جيد للألياف، بدون إضافات صناعية.'
      },
      en: {
        name: 'Salted Black Watermelon Seeds 100g',
        categoryName: 'Crops, Grains & Seeds',
        badge: 'Lightly Salted & Premium Roasted',
        season: 'Available Year-Round',
        origin: 'Egypt (Nubaria, Beheira & Nile Delta)',
        sizes: '100g Retail Pack',
        packaging: '100g Retail Bags / Export Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Lightly salted and roasted, high in zinc and magnesium, a good source of fiber, no artificial additives.'
      },
      fr: {
        name: 'Graines de Pastèque Noires Salées 100 g',
        categoryName: 'Graines & Céréales',
        badge: 'Légèrement salées et grillées',
        season: 'Disponible toute l’année',
        origin: 'Égypte',
        sizes: 'Sachet de 100 g prêt à la vente',
        packaging: 'Sachets 100 g / Cartons export',
        temp: 'À conserver au sec',
        specs: 'Grillées et légèrement salées, riches en zinc et magnésium, source de fibres.'
      },
      ru: {
        name: 'Черные семечки арбуза соленые 100 г',
        categoryName: 'Зерновые и бобовые',
        badge: 'Слегка соленые, обжаренные',
        season: 'В наличии круглый год',
        origin: 'Египет (фермы «Аль-Маса»)',
        sizes: 'Пакет 100 г для розницы',
        packaging: 'Пакеты 100 г / Экспортные коробки',
        temp: 'Хранить в сухом месте',
        specs: 'Обжаренные и слегка подсоленные, богаты цинком и магнием, источник клетчатки.'
      }
    }
  },
  'salted-peanuts-100g': {
    anchor: 'raw-peanuts',
    category: 'grains',
    categoryId: 6,
    images: ['assets/images/products/almasa_salted_peanuts_100g.jpg', 'assets/images/products/almasa_salted_peanuts_in_shell_100g.jpg'],
    img: 'assets/images/products/almasa_salted_peanuts_100g.jpg',
    store: {
      name_ar: 'فول سوداني مملح (100 جم)',
      name_en: 'Salted Roasted Peanuts 100g',
      tag_ar: 'محمص ومملح خفيف 100% طبيعي',
      tag_en: 'Lightly Salted & Premium Roasted',
      variety_ar: 'فول سوداني بقشره ومقشر محمص ومملح',
      variety_en: 'Roasted & Lightly Salted In-Shell & Shelled',
      season_ar: 'متوافر طوال العام',
      season_en: 'Available Year-Round',
      packaging_ar: 'أكياس 100 جم جاهزة للعرض، كراتين تصدير',
      packaging_en: '100g Retail Bags / Export Cartons'
    },
    content: {
      ar: {
        name: 'فول سوداني مملح (100 جم)',
        categoryName: 'حبوب ومحاصيل زراعية',
        badge: 'محمص ومملح خفيف 100% طبيعي',
        season: 'متوافر طوال العام',
        origin: 'مصر (مزارع النوبارية، البحيرة، والدلتا)',
        sizes: 'عبوة 100 جم جاهزة للرف',
        packaging: 'أكياس 100 جم جاهزة للعرض، كراتين تصدير',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'محمص ومملح خفيف، غني بالزنك والمغنيسيوم ومصدر جيد للألياف، بدون إضافات صناعية.'
      },
      en: {
        name: 'Salted Roasted Peanuts 100g',
        categoryName: 'Crops, Grains & Seeds',
        badge: 'Lightly Salted & Premium Roasted',
        season: 'Available Year-Round',
        origin: 'Egypt (Nubaria, Beheira & Nile Delta)',
        sizes: '100g Retail Pack',
        packaging: '100g Retail Bags / Export Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Lightly salted and roasted, high in zinc and magnesium, a good source of fiber, no artificial additives.'
      },
      fr: {
        name: 'Cacahuètes Grillées Salées 100 g',
        categoryName: 'Graines & Céréales',
        badge: 'Légèrement salées et grillées',
        season: 'Disponible toute l’année',
        origin: 'Égypte',
        sizes: 'Sachet de 100 g prêt à la vente',
        packaging: 'Sachets 100 g / Cartons export',
        temp: 'À conserver au sec',
        specs: 'Grillées et légèrement salées, riches en zinc et magnésium, source de fibres.'
      },
      ru: {
        name: 'Арахис жареный соленый 100 г',
        categoryName: 'Зерновые и бобовые',
        badge: 'Слегка соленый, обжаренный',
        season: 'В наличии круглый год',
        origin: 'Египет (фермы «Аль-Маса»)',
        sizes: 'Пакет 100 г для розницы',
        packaging: 'Пакеты 100 г / Экспортные коробки',
        temp: 'Хранить в сухом месте',
        specs: 'Обжаренный и слегка подсоленный, богат цинком и магнием, источник клетчатки.'
      }
    }
  },
  'yellow-lentils': {
    anchor: 'red-lentils',
    category: 'grains',
    categoryId: 6,
    img: 'assets/images/products/almasa_yellow_lentils_400g.jpg',
    store: {
      name_ar: 'عدس أصفر مصري مجفف (مقشور)',
      name_en: 'Egyptian Yellow Lentils',
      tag_ar: 'حبوب ذهبية مقشورة جاهزة للطهي',
      tag_en: 'Golden Split Lentils, Ready to Cook',
      variety_ar: 'عدس أصفر مقشور نمرة 1',
      variety_en: 'Split Yellow Lentils, Grade 1',
      season_ar: 'متوافر طوال العام',
      season_en: 'Available Year-Round',
      packaging_ar: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
      packaging_en: '400g, 1kg Bags / 10kg Cartons'
    },
    content: {
      ar: {
        name: 'عدس أصفر مصري مجفف (مقشور)',
        categoryName: 'حبوب ومحاصيل زراعية',
        badge: 'حبوب ذهبية مقشورة جاهزة للطهي',
        season: 'متوافر طوال العام',
        origin: 'مصر (مزارع النوبارية، البحيرة، والدلتا)',
        sizes: 'عدس أصفر مقشور نمرة 1',
        packaging: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'عدس أصفر مقشور عالي الجودة، منزوع الشوائب بفرز إلكتروني، خالي من الإضافات الصناعية.'
      },
      en: {
        name: 'Egyptian Yellow Lentils',
        categoryName: 'Crops, Grains & Seeds',
        badge: 'Golden Split Lentils, Ready to Cook',
        season: 'Available Year-Round',
        origin: 'Egypt (Nubaria, Beheira & Nile Delta)',
        sizes: 'Split Yellow Lentils, Grade 1',
        packaging: '400g, 1kg Bags / 10kg Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'High-quality split yellow lentils, electronically sorted and free from artificial additives.'
      },
      fr: {
        name: "Lentilles Jaunes d'Égypte",
        categoryName: 'Graines & Céréales',
        badge: 'Lentilles jaunes dorées prêtes à cuisiner',
        season: 'Disponible toute l’année',
        origin: 'Égypte',
        sizes: 'Lentilles jaunes cassées - Calibre 1',
        packaging: 'Sachets 400 g, 1 kg / Cartons 10 kg',
        temp: 'À conserver au sec',
        specs: 'Lentilles jaunes de qualité supérieure, triées électroniquement, sans additifs.'
      },
      ru: {
        name: 'Египетская желтая чечевица',
        categoryName: 'Зерновые и бобовые',
        badge: 'Золотистая чечевица, готова к приготовлению',
        season: 'В наличии круглый год',
        origin: 'Египет (фермы «Аль-Маса»)',
        sizes: 'Колотая желтая чечевица, сорт 1',
        packaging: 'Пакеты 400 г, 1 кг / Коробки 10 кг',
        temp: 'Хранить в сухом месте',
        specs: 'Желтая чечевица высокого качества, электронная сортировка, без добавок.'
      }
    }
  },
  'raisins': {
    anchor: 'yellow-lentils',
    category: 'grains',
    categoryId: 6,
    img: 'assets/images/products/almasa_raisins_400g.jpg',
    store: {
      name_ar: 'زبيب مصري مجفف فاخر',
      name_en: 'Premium Egyptian Raisins',
      tag_ar: 'زبيب ذهبي وأسود مجفف طبيعياً',
      tag_en: 'Golden & Black Raisins, Naturally Dried',
      variety_ar: 'زبيب ذهبي وأسود (منزوع النوى)',
      variety_en: 'Golden & Black Seedless Raisins',
      season_ar: 'يوليو - أكتوبر (ومتوافر طوال العام)',
      season_en: 'July - October (Year-Round Availability)',
      packaging_ar: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
      packaging_en: '400g, 1kg Bags / 10kg Cartons'
    },
    content: {
      ar: {
        name: 'زبيب مصري مجفف فاخر',
        categoryName: 'حبوب ومحاصيل زراعية',
        badge: 'زبيب ذهبي وأسود مجفف طبيعياً',
        season: 'يوليو - أكتوبر (ومتوافر طوال العام)',
        origin: 'مصر (مزارع النوبارية، البحيرة، والدلتا)',
        sizes: 'زبيب ذهبي وأسود (منزوع النوى)',
        packaging: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'زبيب مجفف طبيعياً بدون سكر مضاف أو مواد حافظة، غني بالألياف ومصدر طبيعي للطاقة.'
      },
      en: {
        name: 'Premium Egyptian Raisins',
        categoryName: 'Crops, Grains & Seeds',
        badge: 'Golden & Black Raisins, Naturally Dried',
        season: 'July - October (Year-Round Availability)',
        origin: 'Egypt (Nubaria, Beheira & Nile Delta)',
        sizes: 'Golden & Black Seedless Raisins',
        packaging: '400g, 1kg Bags / 10kg Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Naturally dried raisins with no added sugar or preservatives, rich in fiber and a natural source of energy.'
      },
      fr: {
        name: "Raisins Secs d'Égypte",
        categoryName: 'Graines & Céréales',
        badge: 'Raisins blonds et noirs séchés naturellement',
        season: 'Juillet - Octobre (Disponible toute l’année)',
        origin: 'Égypte',
        sizes: 'Raisins secs blonds et noirs sans pépins',
        packaging: 'Sachets 400 g, 1 kg / Cartons 10 kg',
        temp: 'À conserver au sec',
        specs: 'Raisins secs séchés naturellement, sans sucre ajouté ni conservateurs, riches en fibres.'
      },
      ru: {
        name: 'Египетский изюм',
        categoryName: 'Зерновые и бобовые',
        badge: 'Золотистый и черный изюм естественной сушки',
        season: 'Июль - Октябрь (в наличии круглый год)',
        origin: 'Египет (фермы «Аль-Маса»)',
        sizes: 'Золотистый и черный изюм без косточек',
        packaging: 'Пакеты 400 г, 1 кг / Коробки 10 кг',
        temp: 'Хранить в сухом месте',
        specs: 'Изюм естественной сушки без добавленного сахара и консервантов, богат клетчаткой.'
      }
    }
  },
  'dried-apricots': {
    anchor: 'raisins',
    category: 'grains',
    categoryId: 6,
    img: 'assets/images/products/almasa_dried_apricots_400g.jpg',
    store: {
      name_ar: 'مشمش مجفف فاخر',
      name_en: 'Premium Dried Apricots',
      tag_ar: 'مشمش مجفف طبيعياً بدون سكر مضاف',
      tag_en: 'Naturally Dried, No Added Sugar',
      variety_ar: 'مشمش مجفف كامل منزوع النوى',
      variety_en: 'Whole Dried Apricots, Pitted',
      season_ar: 'يونيو - أغسطس (ومتوافر طوال العام)',
      season_en: 'June - August (Year-Round Availability)',
      packaging_ar: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
      packaging_en: '400g, 1kg Bags / 10kg Cartons'
    },
    content: {
      ar: {
        name: 'مشمش مجفف فاخر',
        categoryName: 'حبوب ومحاصيل زراعية',
        badge: 'مشمش مجفف طبيعياً بدون سكر مضاف',
        season: 'يونيو - أغسطس (ومتوافر طوال العام)',
        origin: 'مصر (مزارع النوبارية، البحيرة، والدلتا)',
        sizes: 'مشمش مجفف كامل منزوع النوى',
        packaging: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'مشمش مجفف طبيعياً بدون سكر مضاف أو مواد حافظة، غني بالألياف وفيتامين أ.'
      },
      en: {
        name: 'Premium Dried Apricots',
        categoryName: 'Crops, Grains & Seeds',
        badge: 'Naturally Dried, No Added Sugar',
        season: 'June - August (Year-Round Availability)',
        origin: 'Egypt (Nubaria, Beheira & Nile Delta)',
        sizes: 'Whole Dried Apricots, Pitted',
        packaging: '400g, 1kg Bags / 10kg Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Naturally dried apricots with no added sugar or preservatives, rich in fiber and vitamin A.'
      },
      fr: {
        name: "Abricots Secs d'Égypte",
        categoryName: 'Graines & Céréales',
        badge: 'Séchés naturellement, sans sucre ajouté',
        season: 'Juin - Août (Disponible toute l’année)',
        origin: 'Égypte',
        sizes: 'Abricots secs entiers dénoyautés',
        packaging: 'Sachets 400 g, 1 kg / Cartons 10 kg',
        temp: 'À conserver au sec',
        specs: 'Abricots séchés naturellement, sans sucre ajouté ni conservateurs, riches en fibres et en vitamine A.'
      },
      ru: {
        name: 'Египетские сушеные абрикосы',
        categoryName: 'Зерновые и бобовые',
        badge: 'Естественная сушка, без добавленного сахара',
        season: 'Июнь - Август (в наличии круглый год)',
        origin: 'Египет (фермы «Аль-Маса»)',
        sizes: 'Целые сушеные абрикосы без косточек',
        packaging: 'Пакеты 400 г, 1 кг / Коробки 10 кг',
        temp: 'Хранить в сухом месте',
        specs: 'Абрикосы естественной сушки без добавленного сахара и консервантов, богаты клетчаткой и витамином А.'
      }
    }
  },
  'dried-figs': {
    anchor: 'dried-apricots',
    category: 'grains',
    categoryId: 6,
    img: 'assets/images/products/almasa_dried_figs_400g.jpg',
    store: {
      name_ar: 'تين مجفف فاخر',
      name_en: 'Premium Dried Figs',
      tag_ar: 'تين مجفف طبيعياً غني بالألياف',
      tag_en: 'Naturally Dried, Rich in Fiber',
      variety_ar: 'تين مجفف كامل',
      variety_en: 'Whole Dried Figs',
      season_ar: 'يوليو - سبتمبر (ومتوافر طوال العام)',
      season_en: 'July - September (Year-Round Availability)',
      packaging_ar: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
      packaging_en: '400g, 1kg Bags / 10kg Cartons'
    },
    content: {
      ar: {
        name: 'تين مجفف فاخر',
        categoryName: 'حبوب ومحاصيل زراعية',
        badge: 'تين مجفف طبيعياً غني بالألياف',
        season: 'يوليو - سبتمبر (ومتوافر طوال العام)',
        origin: 'مصر (مزارع النوبارية، البحيرة، والدلتا)',
        sizes: 'تين مجفف كامل',
        packaging: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'تين مجفف طبيعياً بدون سكر مضاف أو مواد حافظة، غني بالألياف والمعادن.'
      },
      en: {
        name: 'Premium Dried Figs',
        categoryName: 'Crops, Grains & Seeds',
        badge: 'Naturally Dried, Rich in Fiber',
        season: 'July - September (Year-Round Availability)',
        origin: 'Egypt (Nubaria, Beheira & Nile Delta)',
        sizes: 'Whole Dried Figs',
        packaging: '400g, 1kg Bags / 10kg Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Naturally dried figs with no added sugar or preservatives, rich in fiber and minerals.'
      },
      fr: {
        name: "Figues Séchées d'Égypte",
        categoryName: 'Graines & Céréales',
        badge: 'Séchées naturellement, riches en fibres',
        season: 'Juillet - Septembre (Disponible toute l’année)',
        origin: 'Égypte',
        sizes: 'Figues séchées entières',
        packaging: 'Sachets 400 g, 1 kg / Cartons 10 kg',
        temp: 'À conserver au sec',
        specs: 'Figues séchées naturellement, sans sucre ajouté ni conservateurs, riches en fibres et en minéraux.'
      },
      ru: {
        name: 'Египетский сушеный инжир',
        categoryName: 'Зерновые и бобовые',
        badge: 'Естественная сушка, богат клетчаткой',
        season: 'Июль - Сентябрь (в наличии круглый год)',
        origin: 'Египет (фермы «Аль-Маса»)',
        sizes: 'Целый сушеный инжир',
        packaging: 'Пакеты 400 г, 1 кг / Коробки 10 кг',
        temp: 'Хранить в сухом месте',
        specs: 'Инжир естественной сушки без добавленного сахара и консервантов, богат клетчаткой и минералами.'
      }
    }
  },
  'saidi-dates': {
    anchor: 'dried-figs',
    category: 'dates',
    categoryId: 7,
    img: 'assets/images/products/almasa_saidi_dates_400g.jpg',
    store: {
      name_ar: 'تمر صعيدي فاخر',
      name_en: 'Premium Saidi Dates',
      tag_ar: 'تمر طبيعي غني بالطاقة',
      tag_en: 'Naturally Sweet, Energy Rich',
      variety_ar: 'تمر صعيدي كامل',
      variety_en: 'Whole Saidi Dates',
      season_ar: 'أغسطس - نوفمبر (ومتوافر طوال العام)',
      season_en: 'August - November (Year-Round Availability)',
      packaging_ar: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
      packaging_en: '400g, 1kg Bags / 10kg Cartons'
    },
    content: {
      ar: {
        name: 'تمر صعيدي فاخر',
        categoryName: 'التمر',
        badge: 'تمر طبيعي غني بالطاقة',
        season: 'أغسطس - نوفمبر (ومتوافر طوال العام)',
        origin: 'مصر (الوادي الجديد وأسوان)',
        sizes: 'تمر صعيدي كامل',
        packaging: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'تمر طبيعي بدون سكر مضاف أو مواد حافظة، غني بالألياف والمعادن ومصدر طبيعي للطاقة.'
      },
      en: {
        name: 'Premium Saidi Dates',
        categoryName: 'Dates',
        badge: 'Naturally Sweet, Energy Rich',
        season: 'August - November (Year-Round Availability)',
        origin: 'Egypt (New Valley & Aswan)',
        sizes: 'Whole Saidi Dates',
        packaging: '400g, 1kg Bags / 10kg Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Natural dates with no added sugar or preservatives, rich in fiber and minerals, a natural source of energy.'
      },
      fr: {
        name: "Dattes Saidi d'Égypte",
        categoryName: 'Dattes',
        badge: 'Naturellement sucrées, riches en énergie',
        season: 'Août - Novembre (Disponible toute l’année)',
        origin: 'Égypte',
        sizes: 'Dattes Saidi entières',
        packaging: 'Sachets 400 g, 1 kg / Cartons 10 kg',
        temp: 'À conserver au sec',
        specs: 'Dattes naturelles sans sucre ajouté ni conservateurs, riches en fibres et en minéraux.'
      },
      ru: {
        name: 'Египетские финики Саиди',
        categoryName: 'Финики',
        badge: 'Натуральная сладость, источник энергии',
        season: 'Август - Ноябрь (в наличии круглый год)',
        origin: 'Египет',
        sizes: 'Целые финики Саиди',
        packaging: 'Пакеты 400 г, 1 кг / Коробки 10 кг',
        temp: 'Хранить в сухом месте',
        specs: 'Натуральные финики без добавленного сахара и консервантов, богаты клетчаткой и минералами.'
      }
    }
  },
  'siwi-dates': {
    anchor: 'saidi-dates',
    category: 'dates',
    categoryId: 7,
    img: 'assets/images/products/almasa_siwi_dates_400g.jpg',
    store: {
      name_ar: 'تمر سيوي فاخر',
      name_en: 'Premium Siwi Dates',
      tag_ar: 'تمر سيوي من واحة سيوة',
      tag_en: 'Siwa Oasis Grown Dates',
      variety_ar: 'تمر سيوي كامل',
      variety_en: 'Whole Siwi Dates',
      season_ar: 'سبتمبر - نوفمبر (ومتوافر طوال العام)',
      season_en: 'September - November (Year-Round Availability)',
      packaging_ar: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
      packaging_en: '400g, 1kg Bags / 10kg Cartons'
    },
    content: {
      ar: {
        name: 'تمر سيوي فاخر',
        categoryName: 'التمر',
        badge: 'تمر سيوي من واحة سيوة',
        season: 'سبتمبر - نوفمبر (ومتوافر طوال العام)',
        origin: 'مصر (واحة سيوة)',
        sizes: 'تمر سيوي كامل',
        packaging: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'تمر طبيعي بدون سكر مضاف أو مواد حافظة، غني بالألياف والمعادن ومصدر طبيعي للطاقة.'
      },
      en: {
        name: 'Premium Siwi Dates',
        categoryName: 'Dates',
        badge: 'Siwa Oasis Grown Dates',
        season: 'September - November (Year-Round Availability)',
        origin: 'Egypt (Siwa Oasis)',
        sizes: 'Whole Siwi Dates',
        packaging: '400g, 1kg Bags / 10kg Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Natural dates with no added sugar or preservatives, rich in fiber and minerals, a natural source of energy.'
      },
      fr: {
        name: "Dattes Siwi d'Égypte",
        categoryName: 'Dattes',
        badge: 'Dattes de l’oasis de Siwa',
        season: 'Septembre - Novembre (Disponible toute l’année)',
        origin: 'Égypte (Oasis de Siwa)',
        sizes: 'Dattes Siwi entières',
        packaging: 'Sachets 400 g, 1 kg / Cartons 10 kg',
        temp: 'À conserver au sec',
        specs: 'Dattes naturelles sans sucre ajouté ni conservateurs, riches en fibres et en minéraux.'
      },
      ru: {
        name: 'Египетские финики Сиви',
        categoryName: 'Финики',
        badge: 'Финики из оазиса Сива',
        season: 'Сентябрь - Ноябрь (в наличии круглый год)',
        origin: 'Египет (оазис Сива)',
        sizes: 'Целые финики Сиви',
        packaging: 'Пакеты 400 г, 1 кг / Коробки 10 кг',
        temp: 'Хранить в сухом месте',
        specs: 'Натуральные финики без добавленного сахара и консервантов, богаты клетчаткой и минералами.'
      }
    }
  },
  'medjool-dates': {
    anchor: 'siwi-dates',
    category: 'dates',
    categoryId: 7,
    img: 'assets/images/products/almasa_medjool_dates_400g.jpg',
    store: {
      name_ar: 'تمر مجدول فاخر',
      name_en: 'Premium Medjool Dates',
      tag_ar: 'تمر مجدول كبير الحجم فاخر',
      tag_en: 'Jumbo Premium Medjool Dates',
      variety_ar: 'تمر مجدول كامل كبير الحجم',
      variety_en: 'Whole Jumbo Medjool Dates',
      season_ar: 'أغسطس - نوفمبر (ومتوافر طوال العام)',
      season_en: 'August - November (Year-Round Availability)',
      packaging_ar: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
      packaging_en: '400g, 1kg Bags / 10kg Cartons'
    },
    content: {
      ar: {
        name: 'تمر مجدول فاخر',
        categoryName: 'التمر',
        badge: 'تمر مجدول كبير الحجم فاخر',
        season: 'أغسطس - نوفمبر (ومتوافر طوال العام)',
        origin: 'مصر (الوادي الجديد وأسوان)',
        sizes: 'تمر مجدول كامل كبير الحجم',
        packaging: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'تمر مجدول فاخر بدون سكر مضاف أو مواد حافظة، غني بالألياف والمعادن ومصدر طبيعي للطاقة.'
      },
      en: {
        name: 'Premium Medjool Dates',
        categoryName: 'Dates',
        badge: 'Jumbo Premium Medjool Dates',
        season: 'August - November (Year-Round Availability)',
        origin: 'Egypt (New Valley & Aswan)',
        sizes: 'Whole Jumbo Medjool Dates',
        packaging: '400g, 1kg Bags / 10kg Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Premium Medjool dates with no added sugar or preservatives, rich in fiber and minerals, a natural source of energy.'
      },
      fr: {
        name: "Dattes Medjool d'Égypte",
        categoryName: 'Dattes',
        badge: 'Dattes Medjool jumbo premium',
        season: 'Août - Novembre (Disponible toute l’année)',
        origin: 'Égypte',
        sizes: 'Dattes Medjool entières jumbo',
        packaging: 'Sachets 400 g, 1 kg / Cartons 10 kg',
        temp: 'À conserver au sec',
        specs: 'Dattes Medjool premium sans sucre ajouté ni conservateurs, riches en fibres et en minéraux.'
      },
      ru: {
        name: 'Египетские финики Меджул',
        categoryName: 'Финики',
        badge: 'Крупные финики Меджул премиум',
        season: 'Август - Ноябрь (в наличии круглый год)',
        origin: 'Египет',
        sizes: 'Целые финики Меджул, крупный калибр',
        packaging: 'Пакеты 400 г, 1 кг / Коробки 10 кг',
        temp: 'Хранить в сухом месте',
        specs: 'Финики Меджул премиум без добавленного сахара и консервантов, богаты клетчаткой и минералами.'
      }
    }
  },
  'barhi-dates': {
    anchor: 'medjool-dates',
    category: 'dates',
    categoryId: 7,
    img: 'assets/images/products/almasa_barhi_dates_400g.jpg',
    store: {
      name_ar: 'تمر برحي فاخر',
      name_en: 'Premium Barhi Dates',
      tag_ar: 'تمر برحي ذهبي طري',
      tag_en: 'Golden Soft Barhi Dates',
      variety_ar: 'تمر برحي كامل',
      variety_en: 'Whole Barhi Dates',
      season_ar: 'يوليو - سبتمبر (ومتوافر طوال العام)',
      season_en: 'July - September (Year-Round Availability)',
      packaging_ar: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
      packaging_en: '400g, 1kg Bags / 10kg Cartons'
    },
    content: {
      ar: {
        name: 'تمر برحي فاخر',
        categoryName: 'التمر',
        badge: 'تمر برحي ذهبي طري',
        season: 'يوليو - سبتمبر (ومتوافر طوال العام)',
        origin: 'مصر (الوادي الجديد وأسوان)',
        sizes: 'تمر برحي كامل',
        packaging: 'أكياس 400 جم، 1 كجم، كراتين 10 كجم',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'تمر برحي طبيعي بدون سكر مضاف أو مواد حافظة، غني بالألياف والمعادن ومصدر طبيعي للطاقة.'
      },
      en: {
        name: 'Premium Barhi Dates',
        categoryName: 'Dates',
        badge: 'Golden Soft Barhi Dates',
        season: 'July - September (Year-Round Availability)',
        origin: 'Egypt (New Valley & Aswan)',
        sizes: 'Whole Barhi Dates',
        packaging: '400g, 1kg Bags / 10kg Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Natural Barhi dates with no added sugar or preservatives, rich in fiber and minerals, a natural source of energy.'
      },
      fr: {
        name: "Dattes Barhi d'Égypte",
        categoryName: 'Dattes',
        badge: 'Dattes Barhi dorées et fondantes',
        season: 'Juillet - Septembre (Disponible toute l’année)',
        origin: 'Égypte',
        sizes: 'Dattes Barhi entières',
        packaging: 'Sachets 400 g, 1 kg / Cartons 10 kg',
        temp: 'À conserver au sec',
        specs: 'Dattes Barhi naturelles sans sucre ajouté ni conservateurs, riches en fibres et en minéraux.'
      },
      ru: {
        name: 'Египетские финики Бархи',
        categoryName: 'Финики',
        badge: 'Золотистые мягкие финики Бархи',
        season: 'Июль - Сентябрь (в наличии круглый год)',
        origin: 'Египет',
        sizes: 'Целые финики Бархи',
        packaging: 'Пакеты 400 г, 1 кг / Коробки 10 кг',
        temp: 'Хранить в сухом месте',
        specs: 'Натуральные финики Бархи без добавленного сахара и консервантов, богаты клетчаткой и минералами.'
      }
    }
  },
  'tamarind': {
    anchor: 'raisins',
    category: 'grains',
    categoryId: 6,
    img: 'assets/images/products/almasa_tamarind_100g.jpg',
    store: {
      name_ar: 'تمر هندي فاخر (100 جم)',
      name_en: 'Premium Tamarind 100g',
      tag_ar: 'تمر هندي طبيعي بدون إضافات',
      tag_en: 'Natural Tamarind, No Additives',
      variety_ar: 'تمر هندي كامل منزوع القشور',
      variety_en: 'Whole Pods & Seedless Pulp',
      season_ar: 'متوافر طوال العام',
      season_en: 'Available Year-Round',
      packaging_ar: 'أكياس 100 جم جاهزة للعرض، كراتين تصدير',
      packaging_en: '100g Retail Bags / Export Cartons'
    },
    content: {
      ar: {
        name: 'تمر هندي فاخر (100 جم)',
        categoryName: 'حبوب ومحاصيل زراعية',
        badge: 'تمر هندي طبيعي بدون إضافات',
        season: 'متوافر طوال العام',
        origin: 'مصر (أسوان والصعيد)',
        sizes: 'عبوة 100 جم جاهزة للرف',
        packaging: 'أكياس 100 جم جاهزة للعرض، كراتين تصدير',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'تمر هندي طبيعي بدون سكر مضاف أو مواد حافظة، غني بالألياف ومصدر طبيعي للمعادن.'
      },
      en: {
        name: 'Premium Tamarind 100g',
        categoryName: 'Crops, Grains & Seeds',
        badge: 'Natural Tamarind, No Additives',
        season: 'Available Year-Round',
        origin: 'Egypt (Aswan & Upper Egypt)',
        sizes: '100g Retail Pack',
        packaging: '100g Retail Bags / Export Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Natural tamarind with no added sugar or preservatives, rich in fiber and a natural source of minerals.'
      },
      fr: {
        name: "Tamarin d'Égypte 100 g",
        categoryName: 'Graines & Céréales',
        badge: 'Tamarin naturel, sans additifs',
        season: 'Disponible toute l’année',
        origin: 'Égypte (Assouan)',
        sizes: 'Sachet de 100 g prêt à la vente',
        packaging: 'Sachets 100 g / Cartons export',
        temp: 'À conserver au sec',
        specs: 'Tamarin naturel sans sucre ajouté ni conservateurs, riche en fibres et en minéraux.'
      },
      ru: {
        name: 'Египетский тамаринд 100 г',
        categoryName: 'Зерновые и бобовые',
        badge: 'Натуральный тамаринд без добавок',
        season: 'В наличии круглый год',
        origin: 'Египет (Асуан)',
        sizes: 'Пакет 100 г для розницы',
        packaging: 'Пакеты 100 г / Экспортные коробки',
        temp: 'Хранить в сухом месте',
        specs: 'Натуральный тамаринд без добавленного сахара и консервантов, богат клетчаткой и минералами.'
      }
    }
  },
  'fenugreek-seeds': {
    anchor: 'tamarind',
    category: 'spices',
    categoryId: 8,
    img: 'assets/images/products/almasa_fenugreek_seeds_400g.jpg',
    store: {
      name_ar: 'حلبة فاخرة',
      name_en: 'Fenugreek Seeds',
      tag_ar: 'حلبة جودة ممتازة 100% طبيعي',
      tag_en: 'Premium Quality, 100% Natural',
      variety_ar: 'بذور حلبة كاملة',
      variety_en: 'Whole Fenugreek Seeds',
      season_ar: 'متوافر طوال العام',
      season_en: 'Available Year-Round',
      packaging_ar: 'أكياس 400 جم جاهزة للعرض، كراتين تصدير',
      packaging_en: '400g Retail Bags / Export Cartons'
    },
    content: {
      ar: {
        name: 'حلبة فاخرة',
        categoryName: 'توابل وأعشاب',
        badge: 'حلبة جودة ممتازة 100% طبيعي',
        season: 'متوافر طوال العام',
        origin: 'مصر (الصعيد)',
        sizes: 'عبوة 400 جم جاهزة للرف',
        packaging: 'أكياس 400 جم جاهزة للعرض، كراتين تصدير',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'بذور حلبة كاملة نظيفة ومنتقاة، بدون سكر مضاف أو مواد حافظة، غنية بالألياف والبروتين.'
      },
      en: {
        name: 'Fenugreek Seeds',
        categoryName: 'Spices & Herbs',
        badge: 'Premium Quality, 100% Natural',
        season: 'Available Year-Round',
        origin: 'Egypt (Upper Egypt)',
        sizes: '400g Retail Pack',
        packaging: '400g Retail Bags / Export Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Whole fenugreek seeds, cleaned and sorted, with no added sugar or preservatives, rich in fiber and protein.'
      },
      fr: {
        name: 'Graines de Fenugrec',
        categoryName: 'Épices & Herbes',
        badge: 'Qualité premium, 100 % naturel',
        season: 'Disponible toute l’année',
        origin: 'Égypte (Haute-Égypte)',
        sizes: 'Sachet de 400 g prêt à la vente',
        packaging: 'Sachets 400 g / Cartons export',
        temp: 'À conserver au sec',
        specs: 'Graines de fenugrec entières, nettoyées et triées, sans sucre ajouté ni conservateurs, riches en fibres et en protéines.'
      },
      ru: {
        name: 'Семена пажитника (фенугрек)',
        categoryName: 'Специи и травы',
        badge: 'Превосходное качество, 100% натуральный',
        season: 'В наличии круглый год',
        origin: 'Египет (Верхний Египет)',
        sizes: 'Пакет 400 г для розницы',
        packaging: 'Пакеты 400 г / Экспортные коробки',
        temp: 'Хранить в сухом месте',
        specs: 'Целые семена пажитника, очищенные и откалиброванные, без добавленного сахара и консервантов, богаты клетчаткой и белком.'
      }
    }
  },
  'popcorn-corn': {
    anchor: 'tamarind',
    category: 'grains',
    categoryId: 6,
    img: 'assets/images/products/almasa_popcorn_corn_400g.jpg',
    store: {
      name_ar: 'ذرة فشار',
      name_en: 'Popcorn Corn',
      tag_ar: 'ذرة فشار 100% طبيعية',
      tag_en: '100% Natural Popcorn Corn',
      variety_ar: 'حبوب ذرة فشار كاملة',
      variety_en: 'Whole Popcorn Kernels',
      season_ar: 'متوافر طوال العام',
      season_en: 'Available Year-Round',
      packaging_ar: 'أكياس 400 جم جاهزة للعرض، كراتين تصدير',
      packaging_en: '400g Retail Bags / Export Cartons'
    },
    content: {
      ar: {
        name: 'ذرة فشار',
        categoryName: 'حبوب ومحاصيل زراعية',
        badge: 'ذرة فشار 100% طبيعية',
        season: 'متوافر طوال العام',
        origin: 'مصر',
        sizes: 'عبوة 400 جم جاهزة للرف',
        packaging: 'أكياس 400 جم جاهزة للعرض، كراتين تصدير',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'حبوب ذرة فشار كاملة نظيفة ومنتقاة، بدون سكر مضاف أو مواد حافظة، غنية بالألياف.'
      },
      en: {
        name: 'Popcorn Corn',
        categoryName: 'Crops, Grains & Seeds',
        badge: '100% Natural Popcorn Corn',
        season: 'Available Year-Round',
        origin: 'Egypt',
        sizes: '400g Retail Pack',
        packaging: '400g Retail Bags / Export Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Whole popcorn kernels, cleaned and sorted, with no added sugar or preservatives, a good source of fiber.'
      },
      fr: {
        name: 'Maïs à Popcorn',
        categoryName: 'Graines & Céréales',
        badge: 'Maïs à popcorn 100 % naturel',
        season: 'Disponible toute l’année',
        origin: 'Égypte',
        sizes: 'Sachet de 400 g prêt à la vente',
        packaging: 'Sachets 400 g / Cartons export',
        temp: 'À conserver au sec',
        specs: 'Grains de maïs à popcorn entiers, nettoyés et triés, sans sucre ajouté ni conservateurs, riches en fibres.'
      },
      ru: {
        name: 'Кукуруза для попкорна',
        categoryName: 'Зерновые и бобовые',
        badge: '100% натуральная кукуруза для попкорна',
        season: 'В наличии круглый год',
        origin: 'Египет',
        sizes: 'Пакет 400 г для розницы',
        packaging: 'Пакеты 400 г / Экспортные коробки',
        temp: 'Хранить в сухом месте',
        specs: 'Целые зёрна кукурузы для попкорна, очищенные и откалиброванные, без добавленного сахара и консервантов, богаты клетчаткой.'
      }
    }
  },
  'freekeh': {
    anchor: 'popcorn-corn',
    category: 'grains',
    categoryId: 6,
    img: 'assets/images/products/almasa_freekeh_400g.jpg',
    store: {
      name_ar: 'فريك',
      name_en: 'Freekeh',
      tag_ar: 'فريك 100% طبيعي',
      tag_en: '100% Natural Freekeh',
      variety_ar: 'فريك قمح أخضر مشوي',
      variety_en: 'Roasted Green Wheat Freekeh',
      season_ar: 'متوافر طوال العام',
      season_en: 'Available Year-Round',
      packaging_ar: 'أكياس 400 جم جاهزة للعرض، كراتين تصدير',
      packaging_en: '400g Retail Bags / Export Cartons'
    },
    content: {
      ar: {
        name: 'فريك',
        categoryName: 'حبوب ومحاصيل زراعية',
        badge: 'فريك 100% طبيعي',
        season: 'متوافر طوال العام',
        origin: 'مصر',
        sizes: 'عبوة 400 جم جاهزة للرف',
        packaging: 'أكياس 400 جم جاهزة للعرض، كراتين تصدير',
        temp: 'يُحفظ في مكان جاف بعيداً عن الرطوبة',
        specs: 'فريك قمح أخضر مشوي نظيف ومنتقى، بدون سكر مضاف أو مواد حافظة، غني بالألياف والبروتين.'
      },
      en: {
        name: 'Freekeh',
        categoryName: 'Crops, Grains & Seeds',
        badge: '100% Natural Freekeh',
        season: 'Available Year-Round',
        origin: 'Egypt',
        sizes: '400g Retail Pack',
        packaging: '400g Retail Bags / Export Cartons',
        temp: 'Store in a cool, dry place',
        specs: 'Roasted green wheat freekeh, cleaned and sorted, with no added sugar or preservatives, rich in fiber and protein.'
      },
      fr: {
        name: 'Freekeh',
        categoryName: 'Graines & Céréales',
        badge: 'Freekeh 100 % naturel',
        season: 'Disponible toute l’année',
        origin: 'Égypte',
        sizes: 'Sachet de 400 g prêt à la vente',
        packaging: 'Sachets 400 g / Cartons export',
        temp: 'À conserver au sec',
        specs: 'Freekeh de blé vert grillé, nettoyé et trié, sans sucre ajouté ni conservateurs, riche en fibres et en protéines.'
      },
      ru: {
        name: 'Фрике',
        categoryName: 'Зерновые и бобовые',
        badge: '100% натуральный фрике',
        season: 'В наличии круглый год',
        origin: 'Египет',
        sizes: 'Пакет 400 г для розницы',
        packaging: 'Пакеты 400 г / Экспортные коробки',
        temp: 'Хранить в сухом месте',
        specs: 'Фрике из обжаренной зелёной пшеницы, очищенный и откалиброванный, без добавленного сахара и консервантов, богат клетчаткой и белком.'
      }
    }
  }
};

// ---------------------------------------------------------------- content.js
let src = fs.readFileSync(CONTENT, 'utf8');
const langHeaders = [];
for (const m of src.matchAll(/^  "(ar|en|fr|ru)": \{$/gm)) langHeaders.push({ lang: m[1], start: m.index });
if (langHeaders.length !== 4) throw new Error('expected 4 language blocks, found ' + langHeaders.length);
langHeaders.forEach((h, i) => { h.end = i + 1 < langHeaders.length ? langHeaders[i + 1].start : src.length; });

function indentOf(line) { return line.match(/^ */)[0].length; }

function addToGallery(section, slug, imgPath) {
  const idIdx = section.indexOf('"id": "' + slug + '"');
  if (idIdx === -1) return null;
  const arrIdx = section.indexOf('"images": [', idIdx);
  if (arrIdx === -1) throw new Error('no images array for ' + slug);
  const afterBracket = section.indexOf('\n', arrIdx) + 1;
  const firstItemEnd = section.indexOf('\n', afterBracket);
  const itemLine = section.slice(afterBracket, firstItemEnd);
  const indent = ' '.repeat(indentOf(itemLine));
  const insert = indent + JSON.stringify(imgPath) + ',\n';
  const head = section.slice(0, firstItemEnd);
  const fixed = head.endsWith(',') ? head : head + ',';
  return fixed + '\n' + insert + section.slice(firstItemEnd + 1);
}

function renderProduct(slug, c, def) {
  const img = def.img;
  const pad = (n) => ' '.repeat(n);
  const ordered = {};
  if (c.scientificName) {
    // French block ordering, mirroring the existing fr entries
    ordered.id = slug;
    ordered.tradeType = 'export';
    ordered.category = def.category || 'frozen-veg';
    ordered.categoryName = c.categoryName;
    ordered.name = c.name;
    ordered.scientificName = c.scientificName;
    ordered.brief = c.brief;
    ordered.description = c.badge;
    ordered.image = img;
    ordered.origin = c.origin;
    ordered.season = c.season;
    ordered.reeferTemp = c.temp;
    ordered.sizes = c.sizes;
    ordered.packaging = c.packaging;
    ordered.specs = c.specs;
    ordered.badge = c.badge;
    ordered.images = def.images || [img];
  } else {
    ordered.id = slug;
    ordered.tradeType = 'export';
    ordered.name = c.name;
    ordered.category = def.category || 'frozen-veg';
    ordered.categoryName = c.categoryName;
    ordered.image = img;
    ordered.badge = c.badge;
    ordered.season = c.season;
    ordered.origin = c.origin;
    ordered.sizes = c.sizes;
    ordered.packaging = c.packaging;
    ordered.temp = c.temp;
    ordered.specs = c.specs;
    ordered.description = c.badge;
    ordered.images = def.images || [img];
  }
  const lines = ['      {'];
  for (const [k, v] of Object.entries(ordered)) {
    if (Array.isArray(v)) {
      lines.push(pad(8) + JSON.stringify(k) + ': [');
      v.forEach((item, i) => lines.push(pad(10) + JSON.stringify(item) + (i < v.length - 1 ? ',' : '')));
      lines.push(pad(8) + ']');
    } else {
      lines.push(pad(8) + JSON.stringify(k) + ': ' + JSON.stringify(v) + ',');
    }
  }
  const last = lines.length - 1;
  if (lines[last] !== pad(8) + ']') lines[last] = lines[last].replace(/,$/, '');
  lines.push('      },');
  return lines.join('\n') + '\n';
}

function insertAfterProduct(section, anchorSlug, text) {
  const idIdx = section.indexOf('"id": "' + anchorSlug + '"');
  if (idIdx === -1) throw new Error('anchor not found: ' + anchorSlug);
  const arrIdx = section.indexOf('"images": [', idIdx);
  const arrEnd = section.indexOf('\n        ]', arrIdx);
  if (arrIdx === -1 || arrEnd === -1) throw new Error('images array end not found after ' + anchorSlug);
  const objEnd = section.indexOf('\n', arrEnd + 1) + 1;
  const objEndLine = section.indexOf('\n', objEnd) + 1;
  return section.slice(0, objEndLine) + text + section.slice(objEndLine);
}

let result = src;
for (let i = langHeaders.length - 1; i >= 0; i--) {
  const h = langHeaders[i];
  let section = result.slice(h.start, h.end);
  for (const [slug, img] of Object.entries(GALLERY_ADD)) {
    const next = addToGallery(section, slug, img);
    if (next === null) throw new Error('product not found in ' + h.lang + ': ' + slug);
    section = next;
  }
  for (const [slug, def] of Object.entries(NEW_PRODUCTS)) {
    const text = renderProduct(slug, def.content[h.lang], def);
    section = insertAfterProduct(section, def.anchor, text);
  }
  result = result.slice(0, h.start) + section + result.slice(h.end);
}
fs.writeFileSync(CONTENT, result, 'utf8');
console.log('content.js updated');

// --------------------------------------------------------- data_store.json
const store = JSON.parse(fs.readFileSync(STORE, 'utf8'));
for (const [slug, img] of Object.entries(GALLERY_ADD)) {
  const p = store.products.find((x) => x.slug === slug);
  if (!p) throw new Error('store product missing: ' + slug);
  p.images = Array.isArray(p.images) ? p.images : (p.image_url ? [p.image_url] : []);
  if (!p.images.includes(img)) p.images.splice(1, 0, img);
}
let nextId = Math.max(...store.products.map((p) => Number(p.id) || 0));
for (const [slug, def] of Object.entries(NEW_PRODUCTS)) {
  if (store.products.some((p) => p.slug === slug)) continue;
  const anchorIdx = store.products.findIndex((p) => p.slug === def.anchor);
  nextId += 1;
  const entry = {
    id: nextId,
    slug,
    category_id: def.categoryId || 5,
    trade_type: 'export',
    name_ar: def.store.name_ar,
    name_en: def.store.name_en,
    tag_ar: def.store.tag_ar,
    tag_en: def.store.tag_en,
    variety_ar: def.store.variety_ar,
    variety_en: def.store.variety_en,
    season_ar: def.store.season_ar,
    season_en: def.store.season_en,
    packaging_ar: def.store.packaging_ar,
    packaging_en: def.store.packaging_en,
    image_url: def.img,
    is_featured: 1,
    is_active: 1,
    images: def.images || [def.img]
  };
  store.products.splice(anchorIdx + 1, 0, entry);
}
fs.writeFileSync(STORE, JSON.stringify(store, null, 2) + '\n', 'utf8');
console.log('data_store.json updated');
