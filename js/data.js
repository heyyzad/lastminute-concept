/* Sample data for the Last Minute Printing concept. Every price, tier and
   timing here is a placeholder for the pitch, not the shop's real rate card. */
window.LM = {
  shop: {
    name: 'Last Minute Printing Services',
    addr: 'F-4-2, Blok F, Pangsapuri Mawar Sari, Jalan 17/56, Taman Setiawangsa, 54200 Kuala Lumpur',
    email: 'lastminuteprinting247@gmail.com',
    wa: '60177493169',
    phone: '017-749 3169',
    fb: 'https://facebook.com/lastminuteprinting247',
    maps: 'https://www.google.com/maps/search/?api=1&query=Apartment+Mawar+Sari+Taman+Setiawangsa+Kuala+Lumpur'
  },

  // price per printed side, RM
  sizes: {
    A4: { mm: '210 × 297', bw: 0.10, col: 0.50, group: 'doc' },
    A3: { mm: '297 × 420', bw: 0.30, col: 1.50, group: 'doc' },
    A2: { mm: '420 × 594', bw: 3.00, col: 8.00, group: 'plan' },
    A1: { mm: '594 × 841', bw: 5.00, col: 15.00, group: 'plan' },
    A0: { mm: '841 × 1189', bw: 10.00, col: 25.00, group: 'plan' }
  },

  papers: {
    doc: [
      { id: 'p80', bm: 'Kertas biasa 80gsm', en: 'Plain 80gsm', add: 0 },
      { id: 'p100', bm: 'Kertas tebal 100gsm', en: 'Thick 100gsm', add: 0.10 },
      { id: 'card', bm: 'Art card 260gsm', en: 'Art card 260gsm', add: 1.00 }
    ],
    plan: [
      { id: 'bond', bm: 'Kertas bond (plan)', en: 'Bond paper (plans)', mul: 1 },
      { id: 'matte', bm: 'Poster matte', en: 'Matte poster', mul: 1.5 },
      { id: 'photo', bm: 'Kertas foto', en: 'Photo paper', mul: 2 }
    ]
  },

  finish: {
    doc: [
      { id: 'none', bm: 'Tiada', en: 'None', per: 'set', price: 0 },
      { id: 'staple', bm: 'Staple', en: 'Staple', per: 'set', price: 0 },
      { id: 'comb', bm: 'Comb binding', en: 'Comb binding', per: 'set', price: 3 },
      { id: 'tape', bm: 'Tape binding', en: 'Tape binding', per: 'set', price: 2 },
      { id: 'soft', bm: 'Soft cover', en: 'Soft cover', per: 'set', price: 8 },
      { id: 'lam', bm: 'Laminate setiap helai', en: 'Laminate each sheet', per: 'page', price: 1.5 }
    ],
    plan: [
      { id: 'none', bm: 'Gulung (percuma)', en: 'Rolled (free)', per: 'sheet', price: 0 },
      { id: 'lam', bm: 'Laminate', en: 'Laminate', per: 'sheet', price: { A2: 6, A1: 10, A0: 18 } },
      { id: 'foam', bm: 'Tampal foam board', en: 'Mount on foam board', per: 'sheet', price: { A2: 15, A1: 25, A0: 45 } }
    ]
  },

  tiers: [
    { id: 'normal', bm: 'Biasa', en: 'Standard', hrs: 24, mul: 1, min: 0, note: { bm: 'Siap dalam 24 jam', en: 'Ready within 24 hours' } },
    { id: 'urgent', bm: 'Urgent', en: 'Urgent', hrs: 3, mul: 1.3, min: 5, note: { bm: 'Siap dalam 3 jam', en: 'Ready within 3 hours' } },
    { id: 'super', bm: 'Super urgent', en: 'Super urgent', hrs: 1, mul: 1.6, min: 10, note: { bm: 'Siap dalam 1 jam', en: 'Ready within 1 hour' } }
  ],

  thesis: {
    colors: [
      { id: 'black', bm: 'Hitam', en: 'Black', hex: '#17171b' },
      { id: 'navy', bm: 'Biru gelap', en: 'Navy', hex: '#16233f' },
      { id: 'maroon', bm: 'Maroon', en: 'Maroon', hex: '#5a1521' }
    ],
    logoFee: 10,
    foils: [
      { id: 'gold', bm: 'Emas', en: 'Gold', hex: '#d6b155' },
      { id: 'silver', bm: 'Perak', en: 'Silver', hex: '#cfd3d6' }
    ],
    tiers: [
      { id: 't6', bm: 'Super urgent (6 jam)', en: 'Super urgent (6 hours)', hrs: 6, price: 150 },
      { id: 't24', bm: 'Urgent (24 jam)', en: 'Urgent (24 hours)', hrs: 24, price: 80 },
      { id: 't3d', bm: '3 hari bekerja', en: '3 working days', hrs: 72, price: 45 },
      { id: 't5d', bm: '5 hari bekerja', en: '5 working days', hrs: 120, price: 30.9 }
    ]
  },

  collect: [
      { id: 'pickup', bm: 'Ambil sendiri', en: 'Self pickup', fee: 0, note: { bm: 'Dokumen disangkut di pintu grill F-4-2, atas nama anda', en: 'Left on the grill door of F-4-2 under your name' } },
      { id: 'rider', bm: 'Rider GrabExpress / Lalamove', en: 'GrabExpress / Lalamove rider', fee: 0, note: { bm: 'Anda tempah rider sendiri (motosikal). Kos rider dibayar dalam app', en: 'You book the rider yourself (motorcycle). Rider fee is paid in the app' } }
  ],

  pay: [
    { id: 'qr', bm: 'DuitNow QR', en: 'DuitNow QR' },
    { id: 'bank', bm: 'Pindahan bank', en: 'Bank transfer' },
    { id: 'tng', bm: "Touch 'n Go eWallet", en: "Touch 'n Go eWallet" }
  ],

  status: [
    { bm: 'Tempahan diterima', en: 'Order received' },
    { bm: 'Bayaran disahkan', en: 'Payment confirmed' },
    { bm: 'Sedang dicetak', en: 'Printing' },
    { bm: 'Sedia untuk diambil', en: 'Ready for pickup' },
    { bm: 'Selesai', en: 'Completed' }
  ]
};

/* Business info: services and wording from LMP's own Facebook infographic
   and WhatsApp catalogue. "from" prices are samples unless marked real. */
LM.services = [
  { id: 'doc', img: 'documents', bm: 'Cetak & fotostat dokumen', en: 'Document printing & photocopy', d: { bm: 'Assignment, laporan, nota dan dokumen pukal. Hitam putih atau warna, A4 dan A3.', en: 'Assignments, reports, notes and bulk documents. Black and white or colour, A4 and A3.' }, from: 0.10, unit: { bm: 'muka', en: 'page' }, order: '#/tempah/dokumen' },
  { id: 'poster', img: 'poster-fyp', bm: 'Poster & plan A3 hingga A0', en: 'Posters & plans, A3 to A0', d: { bm: 'Poster FYP, plan seni bina dan poster acara. Boleh siap segera.', en: 'FYP posters, architecture plans and event posters. Same-day options.' }, from: 3, unit: { bm: 'helai', en: 'sheet' }, order: '#/tempah/plan' },
  { id: 'thesis', img: 'binding', bm: 'Jilid tesis & binding', en: 'Thesis & binding', d: { bm: 'Hard cover tesis dengan tulisan emas, comb binding dan Wire-O binding.', en: 'Hard cover theses with gold lettering, comb and Wire-O binding.' }, from: 30.9, unit: { bm: 'naskhah', en: 'copy' }, real: true, order: '#/tempah/tesis' },
  { id: 'banner', img: 'banner-sukan', bm: 'Banner, bunting & backdrop', en: 'Banners, buntings & backdrops', d: { bm: 'Untuk kedai, sekolah dan acara. Bunting, banner panjang, backdrop dan beach flag.', en: 'For shops, schools and events. Buntings, long banners, backdrops and beach flags.' }, from: 25, unit: { bm: 'keping', en: 'piece' }, order: '#/tempah/lain' },
  { id: 'display', img: 'expo', bm: 'Standee & display', en: 'Standees & displays', d: { bm: 'Roll-up standee, foamboard dan display untuk booth, expo dan kedai.', en: 'Roll-up standees, foamboards and displays for booths, expos and shops.' }, from: 45, unit: { bm: 'unit', en: 'unit' }, order: '#/tempah/lain' },
  { id: 'flyer', img: 'flyer-combo', bm: 'Flyer, brosur & booklet', en: 'Flyers, brochures & booklets', d: { bm: 'Flyer promosi, brosur, company profile, booklet urgent dan buku program.', en: 'Promo flyers, brochures, company profiles, urgent booklets and event programmes.' }, from: 0.5, unit: { bm: 'keping', en: 'piece' }, order: '#/tempah/lain' },
  { id: 'card', img: 'card-eco', bm: 'Kad nama & letterhead', en: 'Business cards & letterheads', d: { bm: 'Kad nama, letterhead dan stationery syarikat atas art card hingga 260gsm.', en: 'Business cards, letterheads and company stationery on art card up to 260gsm.' }, from: 25, unit: { bm: '100 keping', en: '100 pcs' }, order: '#/tempah/lain' },
  { id: 'sticker', img: 'sticker', bm: 'Sticker custom', en: 'Custom stickers', d: { bm: 'Sticker label produk, bulat atau ikut bentuk, dipotong siap.', en: 'Product label stickers, round or custom shape, cut and ready.' }, from: 15, unit: { bm: 'helai A3', en: 'A3 sheet' }, order: '#/tempah/lain' },
  { id: 'passport', img: 'passport', bm: 'Gambar pasport urgent', en: 'Urgent passport photos', d: { bm: 'Untuk yang terlupa atau terlambat. 4, 8, 12 atau 16 keping.', en: 'For when you forgot or ran late. 4, 8, 12 or 16 pieces.' }, from: 10, unit: { bm: '4 keping', en: '4 pcs' }, order: '#/tempah/lain' }
];

LM.gallery = [
  { img: 'poster-fyp', cat: 'poster', bm: 'Poster FYP', en: 'FYP poster' },
  { img: 'banner-sukan', cat: 'banner', bm: 'Bunting Kejohanan Sukan, SK Taming Jaya', en: 'Sports day bunting, SK Taming Jaya' },
  { img: 'expo', cat: 'banner', bm: 'Banner booth di expo', en: 'Expo booth banner' },
  { img: 'binding', cat: 'buku', bm: 'Laporan dengan binding', en: 'Bound reports' },
  { img: 'company-profile', cat: 'buku', bm: 'Company profile Wire-O', en: 'Wire-O company profile' },
  { img: 'sticker', cat: 'sticker', bm: 'Sticker label bulat', en: 'Round label stickers' },
  { img: 'card-eco', cat: 'kad', bm: 'Kad nama', en: 'Business cards' },
  { img: 'poster-a2', cat: 'poster', bm: 'Poster A2 penyelidikan', en: 'A2 research poster' },
  { img: 'flyer-combo', cat: 'flyer', bm: 'Flyer promosi', en: 'Promo flyers' },
  { img: 'banner-baelissa', cat: 'banner', bm: 'Banner produk kecantikan', en: 'Beauty product banner' },
  { img: 'letterhead', cat: 'kad', bm: 'Set letterhead dan kad', en: 'Letterhead and card set' },
  { img: 'poster-thai', cat: 'poster', bm: 'Poster acara', en: 'Event poster' },
  { img: 'flyer-unifi', cat: 'flyer', bm: 'Flyer telco', en: 'Telco flyers' },
  { img: 'banner-bellabza', cat: 'banner', bm: 'Banner kedai makanan', en: 'Food stall banner' },
  { img: 'magazine', cat: 'buku', bm: 'Majalah dan buku program', en: 'Magazines and programmes' },
  { img: 'brochure-video', cat: 'flyer', bm: 'Brosur', en: 'Brochures' },
  { img: 'sticker2', cat: 'sticker', bm: 'Sticker produk', en: 'Product stickers' },
  { img: 'poster-opening', cat: 'poster', bm: 'Poster "Opening Soon"', en: '"Opening Soon" poster' },
  { img: 'banner-long', cat: 'banner', bm: 'Banner harga', en: 'Price banner' },
  { img: 'stationery', cat: 'kad', bm: 'Stationery kedai', en: 'Shop stationery' }
];

LM.extras = [
  { bm: 'Banner (setiap kaki persegi)', en: 'Banner (per sq ft)', p: 'RM 2.50' },
  { bm: 'Bunting dengan tiang', en: 'Bunting with pole', p: 'RM 45.00' },
  { bm: 'Roll-up standee, termasuk stand', en: 'Roll-up standee, stand included', p: 'RM 120.00' },
  { bm: 'Foamboard A1', en: 'Foamboard A1', p: 'RM 45.00' },
  { bm: 'Beach flag', en: 'Beach flag', p: 'RM 180.00' },
  { bm: 'Kad nama, 100 keping', en: 'Business cards, 100 pcs', p: 'RM 25.00' },
  { bm: 'Sticker custom, helai A3', en: 'Custom sticker, A3 sheet', p: 'RM 15.00' },
  { bm: 'Gambar pasport, 4 / 8 / 12 / 16 keping', en: 'Passport photos, 4 / 8 / 12 / 16 pcs', p: 'RM 10 / 15 / 20 / 25' },
  { bm: 'Scan dokumen ke PDF', en: 'Document scan to PDF', p: 'RM 0.30 / muka' },
  { bm: 'Reka grafik ringkas', en: 'Simple graphic design', p: 'dari RM 30.00' }
];
