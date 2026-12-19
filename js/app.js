/* Last Minute Printing Services: website concept. Plain JS, hash routes, no build.
   Info pages first; ordering lives under #/tempah and ends in a WhatsApp message. */
(function () {
  'use strict';
  const D = window.LM;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const store = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  const S = {
    lang: load('lm.lang', 'bm'),
    cart: load('lm.cart', []),
    orders: load('lm.orders', []),
    prod: load('lm.prod', { on: true, resume: null })
  };
  const T = (bm, en) => (S.lang === 'en' ? en : bm);
  const L = (o) => (o ? (S.lang === 'en' ? o.en : o.bm) : '');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rm = (n) => 'RM ' + (Math.round(n * 100) / 100).toFixed(2);
  const byId = (arr, id) => arr.find((x) => x.id === id) || arr[0];
  const img = (n) => `img/work/${n}.jpg`;
  const waLink = (text, num) => `https://wa.me/${num || D.shop.wa}?text=${encodeURIComponent(text)}`;
  const custWa = (phone) => { let d = String(phone).replace(/\D/g, ''); if (d.startsWith('0')) d = '6' + d; return d; };

  /* ---------- time ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  function clock(d, secs) {
    const h = d.getHours(), m = d.getMinutes();
    const suf = S.lang === 'en' ? (h < 12 ? 'am' : 'pm') : (h < 12 ? 'pagi' : h < 14 ? 'tengah hari' : h < 19 ? 'petang' : 'malam');
    return (h % 12 || 12) + ':' + pad(m) + (secs ? ':' + pad(d.getSeconds()) : '') + ' ' + suf;
  }
  const DAYS = { bm: ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
  function dayLabel(d) {
    const a = new Date(); a.setHours(0, 0, 0, 0);
    const b = new Date(d); b.setHours(0, 0, 0, 0);
    const diff = Math.round((b - a) / 864e5);
    if (diff === 0) return T('Hari ini', 'Today');
    if (diff === 1) return T('Esok', 'Tomorrow');
    return DAYS[S.lang][b.getDay()] + ' ' + b.getDate() + '/' + (b.getMonth() + 1);
  }
  const when = (d) => dayLabel(d) + ', ' + clock(d);
  function resumeAt() {
    if (S.prod.resume) return new Date(S.prod.resume);
    const d = new Date(); d.setDate(d.getDate() + (d.getHours() >= 8 ? 1 : 0)); d.setHours(8, 0, 0, 0); return d;
  }
  function etaFrom(hrs, from) {
    const start = from ? new Date(from) : (S.prod.on ? new Date() : resumeAt());
    const d = new Date(start.getTime() + hrs * 36e5);
    d.setSeconds(0, 0); d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15);
    return d;
  }

  /* ---------- pricing ---------- */
  function priceItem(it) {
    if (it.kind === 'thesis') {
      const t = byId(D.thesis.tiers, it.tier);
      const inner = it.printInner ? (it.bwPages || 0) * D.sizes.A4.bw + (it.colPages || 0) * D.sizes.A4.col : 0;
      const each = t.price + inner + (it.logo ? D.thesis.logoFee : 0);
      return { each, total: each * it.copies, hrs: t.hrs };
    }
    if (it.kind === 'other') return { total: 0, hrs: 0, quote: true };
    const g = it.group;
    const sheets = g === 'doc' && it.sides === 2 ? Math.ceil(it.pages / 2) : it.pages;
    const rate = D.sizes[it.size][it.colour];
    const one = g === 'doc' ? it.pages * rate + sheets * byId(D.papers.doc, it.paper).add : it.pages * rate * byId(D.papers.plan, it.paper).mul;
    const f = byId(D.finish[g], it.finish);
    const fin = g === 'doc' ? (f.per === 'set' ? f.price * it.copies : f.price * sheets * it.copies) : (typeof f.price === 'object' ? f.price[it.size] : f.price) * it.pages * it.copies;
    const sub = one * it.copies + fin;
    const t = byId(D.tiers, it.tier);
    return { sub, total: t.id === 'normal' ? sub : Math.max(sub * t.mul, sub + t.min), hrs: t.hrs };
  }
  const cartTotal = () => S.cart.reduce((a, it) => a + priceItem(it).total, 0);
  const cartHrs = () => S.cart.reduce((a, it) => Math.max(a, priceItem(it).hrs), 0);
  const hasQuote = () => S.cart.some((it) => it.kind === 'other');

  function describe(it) {
    if (it.kind === 'thesis') {
      const c = byId(D.thesis.colors, it.color), f = byId(D.thesis.foils, it.foil), t = byId(D.thesis.tiers, it.tier);
      return { title: T('Jilid tesis hard cover', 'Thesis hard cover binding'), bits: [L(c) + ', ' + T('tulisan', 'lettering') + ' ' + L(f).toLowerCase(), it.copies + ' ' + T('salinan', 'copies'), L(t)].concat(it.logo ? [T('Dengan logo', 'With logo')] : [], it.title ? ['"' + it.title + '"'] : [], it.name ? [it.name] : [], it.printInner ? [T('Cetak isi', 'Print pages') + ': ' + (it.bwPages || 0) + ' H/P, ' + (it.colPages || 0) + ' ' + T('warna', 'colour')] : []) };
    }
    if (it.kind === 'other') {
      return { title: it.item, bits: [it.spec, it.qty && T('Kuantiti', 'Qty') + ': ' + it.qty, it.design === 'need' ? T('Perlu reka design', 'Needs design') : T('Design dah siap', 'Design ready'), it.date && T('Perlu sebelum', 'Needed by') + ' ' + it.date, it.note].filter(Boolean) };
    }
    const p = byId(D.papers[it.group], it.paper), f = byId(D.finish[it.group], it.finish), t = byId(D.tiers, it.tier);
    return {
      title: (it.group === 'doc' ? T('Cetak dokumen', 'Document print') : T('Poster & plan', 'Poster & plan')) + ' ' + it.size,
      bits: [it.colour === 'col' ? T('Warna', 'Colour') : T('Hitam putih', 'Black & white'), it.pages + ' ' + (it.group === 'plan' ? T('helai', 'sheets') : T('muka', 'pages')) + ' × ' + it.copies + ' ' + T('salinan', 'copies'), it.group === 'doc' ? (it.sides === 2 ? T('Dua belah', 'Double sided') : T('Sebelah', 'Single sided')) : null, L(p), f.id !== 'none' ? L(f) : null, L(t)].filter(Boolean)
    };
  }

  /* ---------- brand mark: CMYK crop marks, as in LMP's own infographic ---------- */
  const mark = (s = 34) => `<svg class="mark" width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke-width="4.5" stroke-linecap="square"><path d="M5 15V5h10" stroke="#0a8fd8"/><path d="M25 5h10v10" stroke="#e6007e"/><path d="M5 25v10h10" stroke="#151b2c"/><path d="M35 25v10H25" stroke="#ffc400"/></svg>`;
  const icon = {
    wa: '<svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.8 2 6.8L3 29l6.6-2c1.9 1 4.1 1.6 6.4 1.6 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.3c-2.1 0-4-.6-5.7-1.6l-.4-.2-3.9 1.2 1.2-3.8-.3-.4c-1.1-1.7-1.7-3.6-1.7-5.7C5.2 10 10 5.3 16 5.3S26.8 10 26.8 15.8 22 26.3 16 26.3zm5.9-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.8 5 .8.3 1.4.5 1.9.7.8.3 1.6.2 2.2.1.7-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/></svg>',
    door: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 21V4h11v17M3 21h18M13 12h.01"/><path d="M16 6h3v15"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    arrow: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>'
  };

  /* ---------- shell ---------- */
  const NAV = () => [
    ['#/', T('Utama', 'Home')],
    ['#/servis', T('Servis', 'Services')],
    ['#/hasil-kerja', T('Hasil kerja', 'Our work')],
    ['#/harga', T('Harga', 'Prices')],
    ['#/tentang', T('Tentang & lokasi', 'About & location')]
  ];
  function shell() {
    document.documentElement.lang = S.lang === 'en' ? 'en' : 'ms';
    $('#shell').innerHTML = `
    <div class="concept">${T('Konsep website oleh', 'Website concept by')} <a href="https://heyyzad.github.io/" target="_blank" rel="noopener">Haizad</a>. ${T('Harga bertanda "contoh" bukan harga sebenar. Tiada tempahan atau bayaran sebenar.', 'Prices marked "sample" are not real. No real orders or payments.')}</div>
    <div class="util"><div class="wrap util-in">
      <span>${T('Buka 24 jam, 7 hari', 'Open 24 hours, 7 days')}</span>
      <a class="prod" href="#/pemilik" title="${T('Status produksi', 'Production status')}"><i></i><span id="prodTxt"></span></a>
      <span class="u-hide">Kuala Lumpur & Selangor</span>
      <span class="util-r"><a href="#" data-act="wa-hello">WhatsApp ${D.shop.phone}</a><button class="lang" data-act="lang">${S.lang === 'en' ? 'BM' : 'EN'}</button></span>
    </div></div>
    <header class="hdr"><div class="wrap top-in">
      <a class="brand" href="#/">${mark(34)}<span><b>Last Minute Printing</b><small>Print anytime. We've got you.</small></span></a>
      <nav class="nav" id="nav">${NAV().map(([h, t]) => `<a href="${h}" data-nav="${h}">${t}</a>`).join('')}<a class="btn nav-cta" href="#/tempah">${T('Tempah online', 'Order online')}</a></nav>
      <div class="top-r">
        <a class="cart" href="#/troli" aria-label="${T('Tempahan', 'Order')}">${icon.bag}<b id="cartN">0</b></a>
        <a class="btn top-cta" href="#/tempah">${T('Tempah online', 'Order online')}</a>
        <button class="burger" data-act="menu" aria-label="Menu"><i></i><i></i><i></i></button>
      </div>
    </div></header>
    <main id="view"></main>
    <footer class="foot">
      <div class="wrap foot-cta">
        <div><h2>${T('Ada fail nak dicetak malam ni?', 'Got something to print tonight?')}</h2><p>${T('Hantar butiran di WhatsApp, kami cetak, dan anda ambil bila-bila masa.', 'Send the details on WhatsApp, we print it, and you collect any time.')}</p></div>
        <div class="cta"><a class="btn light" href="#/tempah">${T('Tempah online', 'Order online')}</a><a class="btn wa" href="#" data-act="wa-hello">${icon.wa} WhatsApp</a></div>
      </div>
      <div class="wrap foot-in">
        <div class="foot-brand">${mark(40)}<p><b>Last Minute Printing Services 24/7</b><br>${esc(D.shop.addr)}</p></div>
        <div><h4>${T('Servis', 'Services')}</h4><a href="#/servis">${T('Cetak & fotostat', 'Print & photocopy')}</a><a href="#/servis">${T('Poster & plan A3 hingga A0', 'Posters & plans A3 to A0')}</a><a href="#/servis">${T('Tesis & binding', 'Thesis & binding')}</a><a href="#/servis">${T('Banner & display', 'Banners & displays')}</a></div>
        <div><h4>${T('Maklumat', 'Information')}</h4><a href="#/harga">${T('Senarai harga', 'Price list')}</a><a href="#/hasil-kerja">${T('Hasil kerja', 'Our work')}</a><a href="#/ambil">${T('Ambil dokumen & rider', 'Pickup & rider')}</a><a href="#/tentang">${T('Soalan lazim', 'FAQ')}</a></div>
        <div><h4>${T('Hubungi', 'Contact')}</h4><a href="#" data-act="wa-hello">WhatsApp ${D.shop.phone}</a><a href="mailto:${D.shop.email}">${D.shop.email}</a><a href="${D.shop.fb}" target="_blank" rel="noopener">Facebook</a><a href="${D.shop.maps}" target="_blank" rel="noopener">Google Maps</a></div>
      </div>
      <div class="wrap foot-base"><span>© 2026 Last Minute Printing Services 24/7</span><span>DuitNow QR · ${T('Pindahan bank', 'Bank transfer')} · Touch 'n Go</span><a href="#/pemilik">${T('Paparan pemilik (demo)', 'Owner view (demo)')}</a></div>
    </footer>
    <a class="wa-float" href="#" data-act="wa-hello" aria-label="WhatsApp">${icon.wa}</a>
    <div id="lb"></div><div id="toast"></div>`;
  }
  function refreshChrome() {
    const n = S.cart.length, c = $('#cartN');
    if (c) { c.textContent = n; c.parentElement.classList.toggle('has', n > 0); }
    const p = $('#prodTxt'); if (p) { p.textContent = S.prod.on ? T('Produksi dibuka', 'Production open') : T('Produksi ditutup sementara', 'Production paused'); p.parentElement.classList.toggle('off', !S.prod.on); }
    const h = location.hash || '#/';
    $$('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === '#/' ? (h === '#/' || h === '') : h.startsWith(a.dataset.nav)));
    $$('.nav-cta, .top-cta').forEach((a) => a.classList.toggle('on', h.startsWith('#/tempah') || h.startsWith('#/troli')));
  }
  function toast(msg) {
    const t = $('#toast'); t.innerHTML = `<div class="toast">${msg}</div>`;
    clearTimeout(toast.t); toast.t = setTimeout(() => (t.innerHTML = ''), 2800);
  }
  function copyText(t, btn) {
    const ok = () => { if (btn) { const o = btn.textContent; btn.textContent = T('Disalin', 'Copied'); btn.classList.add('done'); setTimeout(() => { btn.textContent = o; btn.classList.remove('done'); }, 1400); } };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, () => toast(esc(t))); else toast(esc(t));
  }
  const sec = (eyebrow, title, sub, extra = '') => `<div class="sec-head reveal ${extra}"><div><p class="eyebrow">${eyebrow}</p><h2>${title}</h2></div>${sub ? `<p class="sub">${sub}</p>` : ''}</div>`;
  function head(eyebrow, title, sub) {
    return `<section class="page-head"><div class="wrap"><p class="crumb"><a href="#/">${T('Utama', 'Home')}</a> <span>/</span> ${esc(eyebrow)}</p><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div></section>`;
  }

  /* =====================================================================
     INFO PAGES
     ===================================================================== */
  function svcCard(s) {
    return `<a class="svc reveal" href="${s.order}"><div class="svc-img"><img src="${img(s.img)}" alt="${esc(L(s))}" loading="lazy"></div>
      <div class="svc-body"><h3>${esc(L(s))}</h3><p>${esc(L(s.d))}</p><span class="from">${T('Dari', 'From')} <b>${rm(s.from)}</b> / ${esc(L(s.unit))}${s.real ? '' : ` <em>${T('contoh', 'sample')}</em>`}</span></div></a>`;
  }
  function pageHome() {
    const used = ['poster-fyp', 'banner-sukan', 'company-profile', 'expo'].concat(D.services.slice(0, 6).map((x) => x.img));
    const work = D.gallery.filter((g) => !used.includes(g.img)).slice(0, 8);
    return `
    <section class="hero"><div class="wrap hero-in">
      <div class="hero-copy">
        <p class="eyebrow"><span class="dots"><i></i><i></i><i></i><i></i></span>Setiawangsa, Kuala Lumpur</p>
        <h1>${T('Kedai printing yang buka <em>24 jam</em>, untuk kerja yang tak boleh tunggu esok.', 'A print shop open <em>24 hours</em>, for work that cannot wait until tomorrow.')}</h1>
        <p class="lead">${T('Dokumen, poster A1, tesis hard cover, banner dan kad nama. Hantar fail di WhatsApp, kami cetak, dan anda ambil bila-bila masa atau hantar rider.', 'Documents, A1 posters, hard cover theses, banners and business cards. Send your file on WhatsApp, we print, and you collect any time or send a rider.')}</p>
        <div class="cta"><a class="btn" href="#/servis">${T('Lihat servis', 'See services')}</a><a class="btn ghost" href="#/tempah">${T('Tempah online', 'Order online')} ${icon.arrow}</a></div>
        <ul class="facts"><li><b>24/7</b><span>${T('buka setiap hari', 'open every day')}</span></li><li><b>A3–A0</b><span>${T('poster & plan', 'posters & plans')}</span></li><li><b>70–260gsm</b><span>${T('pilihan kertas', 'paper range')}</span></li></ul>
      </div>
      <div class="hero-art" aria-hidden="true">
        <figure class="ha ha1"><img src="${img('poster-fyp')}" alt=""></figure>
        <figure class="ha ha2"><img src="${img('banner-sukan')}" alt=""></figure>
        <figure class="ha ha3"><img src="${img('company-profile')}" alt=""></figure>
        <figure class="ha ha4"><img src="${img('expo')}" alt=""></figure>
        <div class="ha-card"><i class="live"></i><div><b id="heroStatus"></b><small id="heroEta"></small></div></div>
      </div>
    </div></section>

    <section class="usp"><div class="wrap usp-in">
      <div class="reveal">${icon.clock}<div><b>${T('Operasi 24 jam', '24-hour operation')}</b><span>${T('Termasuk hujung minggu', 'Weekends included')}</span></div></div>
      <div class="reveal">${icon.bolt}<div><b>${T('Tempahan urgent diterima', 'Urgent jobs accepted')}</b><span>${T('Poster A1 hingga A3 siap segera', 'A1 to A3 posters, same day')}</span></div></div>
      <div class="reveal">${icon.door}<div><b>${T('Ambil tanpa beratur', 'No-queue pickup')}</b><span>${T('Di pintu grill F-4-2, atas nama anda', 'From the F-4-2 grill door, under your name')}</span></div></div>
      <div class="reveal">${icon.pin}<div><b>KL & Selangor</b><span>${T('Rider GrabExpress / Lalamove', 'GrabExpress / Lalamove rider')}</span></div></div>
    </div></section>

    <section class="sec"><div class="wrap">
      ${sec(T('Servis kami', 'Our services'), T('Dari satu muka surat hingga backdrop acara.', 'From a single page to an event backdrop.'), T('Semua dicetak di kedai kami sendiri di Setiawangsa. Klik servis untuk tempah atau minta sebut harga.', 'All printed in our own shop in Setiawangsa. Tap a service to order or ask for a quote.'))}
      <div class="svc-grid">${D.services.slice(0, 6).map(svcCard).join('')}</div>
      <div class="center reveal"><a class="btn ghost" href="#/servis">${T('Semua servis', 'All services')} ${icon.arrow}</a></div>
    </div></section>

    <section class="sec tint"><div class="wrap">
      ${sec(T('Hasil kerja', 'Our work'), T('Dicetak di Last Minute Printing.', 'Printed at Last Minute Printing.'), T('Gambar sebenar dari tempahan pelanggan. Klik untuk lihat lebih besar.', 'Real photos of customer orders. Tap to enlarge.'))}
      <div class="work-strip">${work.map((g) => `<button class="w-item reveal" data-act="lb" data-i="${D.gallery.indexOf(g)}"><img src="${img(g.img)}" alt="${esc(L(g))}" loading="lazy"><span>${esc(L(g))}</span></button>`).join('')}</div>
      <div class="center reveal"><a class="btn ghost" href="#/hasil-kerja">${T('Lihat semua hasil kerja', 'See all our work')} ${icon.arrow}</a></div>
    </div></section>

    <section class="sec"><div class="wrap thesis-band">
      <div class="reveal">
        <p class="eyebrow">${T('Jilid tesis hard cover', 'Thesis hard cover binding')}</p>
        <h2>${T('Siap seawal 6 jam, untuk tarikh hantar yang dah dekat.', 'Ready in as little as 6 hours, for a deadline that is close.')}</h2>
        <p class="sub">${T('Kulit hitam, biru gelap atau maroon dengan tulisan emas. Tambah logo universiti dengan RM 10.', 'Black, navy or maroon covers with gold lettering. Add the university logo for RM 10.')}</p>
        <a class="btn" href="#/tempah/tesis">${T('Tempah & pratonton kulit', 'Order & preview the cover')} ${icon.arrow}</a>
      </div>
      <div class="tiers-real reveal">${D.thesis.tiers.map((t, i) => `<div class="tr tr${i}"><span>${esc(L(t))}</span><b>${rm(t.price)}</b></div>`).join('')}<p class="small muted">${T('Harga dari katalog Last Minute Printing.', 'Prices from the Last Minute Printing catalogue.')}</p></div>
    </div></section>

    <section class="sec tint"><div class="wrap">
      ${sec(T('Cara tempah', 'How to order'), T('Empat langkah, tanpa perlu datang awal.', 'Four steps, no need to come in early.'), '')}
      <ol class="steps">
        <li class="reveal"><b>01</b><h3>${T('Isi borang atau WhatsApp', 'Fill in the form or WhatsApp us')}</h3><p>${T('Pilih saiz, kuantiti dan bila perlu siap. Semua butiran sampai dalam satu mesej.', 'Pick size, quantity and when you need it. Everything arrives in one message.')}</p></li>
        <li class="reveal"><b>02</b><h3>${T('Hantar fail & bayar', 'Send the file & pay')}</h3><p>${T('PDF paling selamat. Bayar melalui DuitNow QR, pindahan bank atau TNG.', 'PDF is safest. Pay by DuitNow QR, bank transfer or TNG.')}</p></li>
        <li class="reveal"><b>03</b><h3>${T('Kami cetak', 'We print')}</h3><p>${T('Cetakan bermula selepas bayaran diterima. Kami maklumkan di WhatsApp bila siap.', 'Printing starts once paid. We message you on WhatsApp when it is ready.')}</p></li>
        <li class="reveal"><b>04</b><h3>${T('Ambil atau rider', 'Collect or rider')}</h3><p>${T('Ambil di pintu grill bila-bila masa, atau tempah GrabExpress / Lalamove.', 'Collect from the grill door any time, or book GrabExpress / Lalamove.')}</p></li>
      </ol>
      <div class="center reveal"><a class="btn" href="#/tempah">${T('Mula tempah', 'Start an order')} ${icon.arrow}</a></div>
    </div></section>

    ${locationBlock()}`;
  }
  const MAPQ = encodeURIComponent('Pangsapuri Mawar Sari, Jalan 17/56, Taman Setiawangsa, Kuala Lumpur');
  function locationBlock() {
    return `<section class="sec" id="lokasi"><div class="wrap loc">
      <div class="loc-map reveal"><iframe title="Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${MAPQ}&z=16&output=embed"></iframe></div>
      <div class="loc-info reveal">
        <p class="eyebrow">${T('Lokasi', 'Location')}</p>
        <h2>${T('Kami di Setiawangsa', 'Find us in Setiawangsa')}</h2>
        <p class="addr">${esc(D.shop.addr)}</p>
        <dl>
          <dt>${T('Waktu', 'Hours')}</dt><dd>${T('24 jam, 7 hari. Waktu operasi dikemas kini dari semasa ke semasa, jadi sila semak status produksi atau WhatsApp kami sebelum datang.', '24 hours, 7 days. Hours change from time to time, so please check the production status or WhatsApp us before coming.')}</dd>
          <dt>WhatsApp</dt><dd>${D.shop.phone}</dd>
          <dt>Email</dt><dd>${D.shop.email}</dd>
        </dl>
        <div class="cta"><a class="btn" href="${D.shop.maps}" target="_blank" rel="noopener">${T('Buka di Google Maps', 'Open in Google Maps')}</a><a class="btn ghost" href="#/ambil">${T('Panduan ambil dokumen', 'Pickup guide')}</a></div>
      </div>
    </div></section>`;
  }

  function pageServices() {
    return `
    ${head(T('Servis', 'Services'), T('Semua yang kami cetak', 'Everything we print'), T('Klik mana-mana servis untuk tempah terus atau minta sebut harga.', 'Tap any service to order directly or ask for a quote.'))}
    <section class="sec first"><div class="wrap"><div class="svc-grid">${D.services.map(svcCard).join('')}</div></div></section>
    <section class="sec tint"><div class="wrap svc-lists">
      <div class="reveal"><h3>${T('Servis harian', 'Everyday services')}</h3><ul>${['Printing', 'Scanning', T('Fotostat', 'Photocopy'), T('Reka grafik', 'Graphic design'), 'Laminating', T('Gambar pasport urgent', 'Urgent passport photo'), 'Binding (Comb, Wire-O)'].map((x) => `<li>${x}</li>`).join('')}</ul></div>
      <div class="reveal"><h3>${T('Format besar', 'Large format')}</h3><ul>${['Banner', 'Bunting', 'Foamboard', 'Poster', 'Standee', 'Beach flag', 'Backdrop'].map((x) => `<li>${x}</li>`).join('')}</ul></div>
      <div class="reveal"><h3>${T('Lain-lain', 'Other items')}</h3><ul>${[T('Booklet urgent', 'Urgent booklets'), T('Buku program', 'Event programmes'), T('Sticker custom', 'Custom stickers'), 'Letterhead', T('Kad nama', 'Business cards'), 'Display stand'].map((x) => `<li>${x}</li>`).join('')}</ul></div>
      <div class="reveal"><h3>${T('Jenis kertas', 'Paper')}</h3><p>${T('Dari 70gsm hingga 260gsm: art card, glossy card, linen card, two sheet card, ivory card dan digital card.', 'From 70gsm to 260gsm: art card, glossy card, linen card, two sheet card, ivory card and digital card.')}</p></div>
    </div></section>`;
  }

  let GF = 'all';
  function pageWork() {
    const cats = [['all', T('Semua', 'All')], ['poster', 'Poster'], ['banner', T('Banner & display', 'Banners & displays')], ['flyer', T('Flyer & brosur', 'Flyers & brochures')], ['buku', T('Buku & binding', 'Books & binding')], ['kad', T('Kad & stationery', 'Cards & stationery')], ['sticker', 'Sticker']];
    return `
    ${head(T('Hasil kerja', 'Our work'), T('Hasil kerja kami', 'Our work'), T('Gambar sebenar dari tempahan pelanggan, dari halaman Facebook Last Minute Printing.', 'Real photos of customer orders, from the Last Minute Printing Facebook page.'))}
    <section class="sec first"><div class="wrap">
      <div class="filters">${cats.map(([k, t]) => `<button data-act="gf" data-k="${k}" class="${GF === k ? 'on' : ''}">${t}<small>${k === 'all' ? D.gallery.length : D.gallery.filter((g) => g.cat === k).length}</small></button>`).join('')}</div>
      <div class="masonry" id="mas">${galleryItems()}</div>
      <div class="center"><a class="btn ghost" href="${D.shop.fb}" target="_blank" rel="noopener">${T('Lagi di Facebook', 'More on Facebook')} ${icon.arrow}</a></div>
    </div></section>`;
  }
  const galleryItems = () => D.gallery.map((g, i) => (GF === 'all' || g.cat === GF) ? `<button class="m-item" data-act="lb" data-i="${i}"><img src="${img(g.img)}" alt="${esc(L(g))}" loading="lazy"><span>${esc(L(g))}</span></button>` : '').join('');
  function lightbox(i) {
    const onWork = location.hash.startsWith('#/hasil-kerja');
    const list = D.gallery.map((g, k) => k).filter((k) => !onWork || GF === 'all' || D.gallery[k].cat === GF);
    let pos = Math.max(0, list.indexOf(i));
    const draw = () => {
      const g = D.gallery[list[pos]];
      $('#lb').innerHTML = `<div class="lb" data-act="lbclose"><figure><img src="${img(g.img)}" alt="${esc(L(g))}"><figcaption>${esc(L(g))}<span>${pos + 1} / ${list.length}</span></figcaption></figure>
        <button class="lb-x" data-act="lbclose" aria-label="${T('Tutup', 'Close')}">×</button><button class="lb-p" data-act="lbstep" data-d="-1" aria-label="${T('Sebelum', 'Previous')}">‹</button><button class="lb-n" data-act="lbstep" data-d="1" aria-label="${T('Seterusnya', 'Next')}">›</button></div>`;
    };
    lightbox.step = (d) => { pos = (pos + d + list.length) % list.length; draw(); };
    draw();
    document.body.classList.add('lock');
  }
  const closeLb = () => { $('#lb').innerHTML = ''; document.body.classList.remove('lock'); };

  function pagePrices() {
    const row = (a, b, c) => `<tr><td>${a}</td><td>${b}</td><td>${c}</td></tr>`;
    return `
    ${head(T('Harga', 'Prices'), T('Senarai harga', 'Price list'), T('Harga tesis diambil dari katalog sebenar. Harga lain ialah contoh untuk konsep ini dan akan ditukar kepada harga kedai.', 'Thesis prices come from the real catalogue. Other prices are samples for this concept and will be replaced with the shop\u2019s rates.'))}
    <section class="sec first"><div class="wrap price-grid">
      <div class="pcard reveal"><div class="pc-head"><h3>${T('Jilid tesis hard cover', 'Thesis hard cover')}</h3><span class="tag real">${T('Harga sebenar', 'Real price')}</span></div>
        <table class="pt">${D.thesis.tiers.map((t) => `<tr><td>${esc(L(t))}</td><td>${rm(t.price)}</td></tr>`).join('')}<tr><td>${T('Logo universiti', 'University logo')}</td><td>+ ${rm(D.thesis.logoFee)}</td></tr></table>
        <a class="link" href="#/tempah/tesis">${T('Tempah tesis', 'Order a thesis')} ${icon.arrow}</a></div>
      <div class="pcard reveal"><div class="pc-head"><h3>${T('Cetak dokumen', 'Document printing')}</h3><span class="tag">${T('Contoh', 'Sample')}</span></div>
        <table class="pt"><thead><tr><th></th><th>${T('Hitam putih', 'B&W')}</th><th>${T('Warna', 'Colour')}</th></tr></thead>${['A4', 'A3'].map((s) => row(s, rm(D.sizes[s].bw), rm(D.sizes[s].col))).join('')}</table>
        <p class="small muted">${T('Setiap muka. Kertas 100gsm +RM 0.10, art card 260gsm +RM 1.00 sehelai.', 'Per page. 100gsm +RM 0.10, 260gsm art card +RM 1.00 per sheet.')}</p>
        <a class="link" href="#/tempah/dokumen">${T('Kira & tempah', 'Price & order')} ${icon.arrow}</a></div>
      <div class="pcard reveal"><div class="pc-head"><h3>${T('Poster & plan', 'Posters & plans')}</h3><span class="tag">${T('Contoh', 'Sample')}</span></div>
        <table class="pt"><thead><tr><th></th><th>${T('Hitam putih', 'B&W')}</th><th>${T('Warna', 'Colour')}</th></tr></thead>${['A2', 'A1', 'A0'].map((s) => row(s, rm(D.sizes[s].bw), rm(D.sizes[s].col))).join('')}</table>
        <p class="small muted">${T('Sehelai atas kertas bond. Poster matte ×1.5, kertas foto ×2.', 'Per sheet on bond. Matte poster ×1.5, photo paper ×2.')}</p>
        <a class="link" href="#/tempah/plan">${T('Kira & tempah', 'Price & order')} ${icon.arrow}</a></div>
      <div class="pcard reveal"><div class="pc-head"><h3>${T('Kemasan', 'Finishing')}</h3><span class="tag">${T('Contoh', 'Sample')}</span></div>
        <table class="pt">${D.finish.doc.filter((f) => f.price).map((f) => `<tr><td>${esc(L(f))}</td><td>${rm(f.price)}</td></tr>`).join('')}<tr><td>Laminate A1</td><td>${rm(10)}</td></tr><tr><td>Foamboard A1</td><td>${rm(25)}</td></tr></table></div>
      <div class="pcard wide reveal"><div class="pc-head"><h3>${T('Banner, display & lain-lain', 'Banners, displays & more')}</h3><span class="tag">${T('Contoh', 'Sample')}</span></div>
        <table class="pt two">${D.extras.map((x) => `<tr><td>${esc(L(x))}</td><td>${esc(x.p)}</td></tr>`).join('')}</table>
        <a class="link" href="#/tempah/lain">${T('Minta sebut harga', 'Ask for a quote')} ${icon.arrow}</a></div>
      <div class="pcard reveal"><div class="pc-head"><h3>${T('Masa siap', 'Turnaround')}</h3><span class="tag">${T('Contoh', 'Sample')}</span></div>
        <table class="pt">${D.tiers.map((t) => `<tr><td>${esc(L(t))}<small>${esc(L(t.note))}</small></td><td>${t.id === 'normal' ? T('Harga biasa', 'Standard') : '+' + Math.round((t.mul - 1) * 100) + '%'}</td></tr>`).join('')}</table></div>
    </div></section>`;
  }

  function pageAbout() {
    const faq = [
      [T('Kenapa perlu WhatsApp dulu sebelum datang?', 'Why message before coming?'), T('Supaya tak bertembung dengan pelanggan lain dan masa menunggu jadi lebih lama. Borang tempahan di website ini terus masuk WhatsApp bersama masa anda nak datang.', 'So you do not clash with other customers and wait longer. The order form on this site goes straight to WhatsApp with the time you plan to come.')],
      [T('Bila cetakan bermula?', 'When does printing start?'), T('Hanya selepas bayaran diterima. Bayar melalui DuitNow QR, pindahan bank atau Touch \u2019n Go.', 'Only after payment is received, by DuitNow QR, bank transfer or Touch \u2019n Go.')],
      [T('Boleh ambil tengah malam?', 'Can I collect at midnight?'), T('Boleh. Dokumen disangkut di pintu grill F-4-2 atas nama anda, jadi anda boleh ambil bila-bila masa selepas kami maklum siap.', 'Yes. Your job is left on the F-4-2 grill door under your name, so you can collect any time after we say it is ready.')],
      [T('Tak sempat datang. Ada penghantaran?', 'Can you deliver?'), T('Pelanggan tempah rider GrabExpress atau Lalamove sendiri. Butiran pickup dan nota rider boleh disalin terus dari halaman Ambil & rider.', 'Customers book their own GrabExpress or Lalamove rider. The pickup details and rider note can be copied from the Pickup & rider page.')],
      [T('Fail Word atau PDF?', 'Word or PDF?'), T('PDF paling selamat kerana susunan dan font tak berubah. Fail besar boleh dihantar sebagai link Google Drive.', 'PDF is safest because layout and fonts stay put. Large files can be sent as a Google Drive link.')],
      [T('Tiada fail digital, hanya kertas?', 'Only have a paper copy?'), T('Scan guna WhatsApp: tekan ikon lampiran, pilih Document, kemudian Imbas dokumen, dan hantar PDF itu kepada kami.', 'Scan it with WhatsApp: tap attach, choose Document, then Scan document, and send us the PDF.')]
    ];
    return `
    ${head(T('Tentang & lokasi', 'About & location'), 'Print anytime. We\u2019ve got you.', T('Last Minute Printing Services 24/7 ialah kedai printing di Taman Setiawangsa yang buka sepanjang masa, untuk pelajar, pejabat dan peniaga di Kuala Lumpur dan Selangor.', 'Last Minute Printing Services 24/7 is a print shop in Taman Setiawangsa that never closes, serving students, offices and small businesses across Kuala Lumpur and Selangor.'))}
    <section class="sec first"><div class="wrap about">
      <div class="about-img reveal"><img src="${img('poster-a2')}" alt="" loading="lazy"><img src="${img('binding')}" alt="" loading="lazy"></div>
      <div class="about-copy reveal">
        <h2>${T('Untuk saat-saat terakhir.', 'For the last minute.')}</h2>
        <p>${T('Poster FYP yang perlu dihantar pagi esok, tesis yang perlu dijilid hari ini, banner untuk acara hujung minggu. Kami buka 24 jam supaya kerja anda tak tersangkut hanya kerana kedai dah tutup.', 'An FYP poster due tomorrow morning, a thesis that must be bound today, a banner for this weekend\u2019s event. We stay open 24 hours so your work is never stuck because the shop has closed.')}</p>
        <p>${T('Tempahan diterima melalui WhatsApp, dan dokumen siap boleh diambil di pintu grill kami bila-bila masa, tanpa perlu menunggu staf.', 'Orders come in on WhatsApp, and finished jobs can be collected from our grill door any time, without waiting for staff.')}</p>
        <ul class="facts"><li><b>24/7</b><span>${T('operasi', 'operation')}</span></li><li><b>KL & Selangor</b><span>${T('kawasan servis', 'service area')}</span></li></ul>
      </div>
    </div></section>
    <section class="sec tint" id="faq"><div class="wrap narrow">${sec(T('Soalan lazim', 'FAQ'), T('Sebelum anda tempah', 'Before you order'), '')}<div class="faq reveal">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div></section>
    ${locationBlock()}`;
  }

  /* =====================================================================
     ORDERING (separate section, reached via "Tempah online")
     ===================================================================== */
  function orderHead(title, sub, active) {
    const steps = [['#/tempah', T('Pilih', 'Choose')], ['', T('Butiran', 'Details')], ['#/troli', T('Hantar ke WhatsApp', 'Send to WhatsApp')]];
    return `<section class="order-head"><div class="wrap">
      <ol class="o-steps">${steps.map(([h, t], i) => `<li class="${i < active ? 'done' : i === active ? 'on' : ''}"><b>${i + 1}</b>${h && i < active ? `<a href="${h}">${t}</a>` : `<span>${t}</span>`}</li>`).join('')}</ol>
      <h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}
    </div></section>`;
  }
  function pageOrderHub() {
    const choices = [
      ['#/tempah/dokumen', 'documents', T('Cetak dokumen', 'Print documents'), 'A4 · A3 · ' + T('fotostat', 'photocopy'), T('Harga dikira terus', 'Instant price')],
      ['#/tempah/plan', 'poster-a2', T('Poster & plan', 'Posters & plans'), 'A2 · A1 · A0', T('Harga dikira terus', 'Instant price')],
      ['#/tempah/tesis', 'binding', T('Tesis hard cover', 'Thesis hard cover'), T('dengan pratonton kulit', 'with a live cover preview'), T('Harga sebenar', 'Real price')],
      ['#/tempah/lain', 'banner-bellabza', T('Banner, kad, sticker & lain-lain', 'Banners, cards, stickers & more'), T('minta sebut harga', 'ask for a quote'), T('Sebut harga di WhatsApp', 'Quote on WhatsApp')]
    ];
    return `
    ${orderHead(T('Apa yang anda nak cetak?', 'What would you like to print?'), T('Isi butiran sekali, tekan WhatsApp, dan semua maklumat sampai kepada kami dalam satu mesej. Tak perlu jawab soalan yang sama berulang kali.', 'Fill in the details once, tap WhatsApp, and everything reaches us in one message. No answering the same questions twice.'), 0)}
    <section class="sec first"><div class="wrap">
      <div class="choice-grid">${choices.map(([h, im, t, s, tag]) => `<a class="choice reveal" href="${h}"><div class="c-img"><img src="${img(im)}" alt="" loading="lazy"></div><div class="c-body"><span class="tag">${tag}</span><h3>${t}</h3><p>${s}</p><span class="go">${icon.arrow}</span></div></a>`).join('')}</div>
    </div></section>
    <section class="sec tint"><div class="wrap cut-in">
      ${sec(T('Masa siap', 'Turnaround'), T('Hantar pukul berapa, siap pukul berapa.', 'Send at this time, ready at that time.'), T('Gerakkan peluncur untuk lihat bila kerja anda siap.', 'Move the slider to see when your job will be ready.'))}
      <div class="cut-card reveal">
        <label class="cut-q">${T('Kalau saya hantar fail pada', 'If I send my file at')} <b id="cutT"></b></label>
        <input type="range" id="cutR" min="0" max="95" step="1" value="${Math.min(95, new Date().getHours() * 4 + Math.floor(new Date().getMinutes() / 15))}" aria-label="${T('Masa hantar', 'Send time')}">
        <div class="cut-scale"><span>12 ${T('pg', 'am')}</span><span>6 ${T('pg', 'am')}</span><span>12 ${T('tgh', 'pm')}</span><span>6 ${T('ptg', 'pm')}</span><span>12 ${T('mlm', 'am')}</span></div>
        <div class="cut-rows" id="cutRows"></div>
        <p class="small muted">${T('Contoh masa siap untuk cetakan format besar.', 'Sample turnaround for large format prints.')}</p>
      </div>
    </div></section>
    <section class="sec"><div class="wrap two-col">
      <a class="info-card reveal" href="#/ambil"><p class="eyebrow">${T('Selepas siap', 'Once ready')}</p><h3>${T('Ambil di pintu grill, atau hantar rider', 'Collect from the grill door, or send a rider')}</h3><p>${T('Panduan langkah demi langkah, dan butiran pickup yang boleh disalin terus ke app GrabExpress / Lalamove.', 'Step-by-step directions, and pickup details you can copy straight into GrabExpress / Lalamove.')}</p><span class="link">${T('Panduan ambil & rider', 'Pickup & rider guide')} ${icon.arrow}</span></a>
      <a class="info-card reveal" href="#/tentang"><p class="eyebrow">${T('Tiada fail digital?', 'No digital file?')}</p><h3>${T('Scan dokumen guna WhatsApp', 'Scan documents with WhatsApp')}</h3><p>${T('Lampiran, Document, Imbas dokumen, hantar. PDF lebih kemas daripada gambar.', 'Attach, Document, Scan document, send. A PDF is cleaner than a photo.')}</p><span class="link">${T('Soalan lazim', 'FAQ')} ${icon.arrow}</span></a>
    </div></section>`;
  }
  function mountOrderHub() { const r = $('#cutR'); r.addEventListener('input', renderCut); renderCut(); }
  function renderCut() {
    const v = +$('#cutR').value;
    const base = new Date(); base.setHours(0, 0, 0, 0);
    const at = new Date(base.getTime() + v * 9e5);
    $('#cutT').textContent = clock(at);
    $('#cutRows').innerHTML = D.tiers.map((t) => {
      const ready = etaFrom(t.hrs, at);
      const startPct = (v / 96) * 50, w = Math.min(100 - startPct, (t.hrs / 48) * 100);
      return `<div class="cut-row ${t.id}"><div class="cut-lbl"><b>${esc(L(t))}</b><small>${t.id === 'normal' ? T('harga biasa', 'standard price') : '+' + Math.round((t.mul - 1) * 100) + '%'}</small></div>
        <div class="cut-track"><i style="left:${startPct}%;width:${w}%"></i><span class="cut-mid"></span></div>
        <div class="cut-ready">${T('siap', 'ready')} <b>${dayLabel(ready) === T('Hari ini', 'Today') ? '' : esc(dayLabel(ready)) + ', '}${clock(ready)}</b></div></div>`;
    }).join('');
  }

  /* ---------- print builder ---------- */
  let P = null;
  const newPrint = (group) => ({ kind: 'print', group, size: group === 'doc' ? 'A4' : 'A1', colour: group === 'doc' ? 'bw' : 'col', sides: 1, pages: 1, copies: 1, paper: group === 'doc' ? 'p80' : 'bond', finish: 'none', tier: 'normal', file: null });
  function pagePrint(group) {
    if (!P || P.group !== group) P = newPrint(group);
    const sizes = Object.keys(D.sizes).filter((k) => D.sizes[k].group === group);
    const doc = group === 'doc';
    return `
    ${orderHead(doc ? T('Cetak dokumen', 'Print documents') : T('Poster & plan', 'Posters & plans'), doc ? T('Assignment, laporan, nota dan dokumen pukal.', 'Assignments, reports, notes and bulk documents.') : T('Poster FYP, plan seni bina dan poster acara, A2 hingga A0.', 'FYP posters, architecture plans and event posters, A2 to A0.'), 1)}
    <section class="builder"><div class="wrap b-grid">
      <div class="b-form">
        <div class="blk"><h3><b>1</b>${T('Fail anda', 'Your file')}</h3>
          <label class="drop ${P.file ? 'has' : ''}" id="drop"><input type="file" id="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" hidden>
            ${P.file ? `<span class="file-chip"><b>${esc(P.file.ext)}</b>${esc(P.file.name)}</span><span class="muted small">${P.file.auto ? T(`Kami kesan ${P.file.pages} muka surat. Betulkan di bawah jika perlu.`, `We found ${P.file.pages} pages. Correct it below if needed.`) : T('Masukkan bilangan muka surat di bawah.', 'Enter the page count below.')}</span><span class="link">${T('Tukar fail', 'Change file')}</span>`
              : `<span class="drop-big">${T('Pilih fail atau seret ke sini', 'Choose a file or drop it here')}</span><span class="muted small">${T('PDF, JPG atau PNG. Muka surat dikira automatik.', 'PDF, JPG or PNG. Pages are counted for you.')}</span>`}
          </label>
          <p class="small muted">${T('Demo: fail tidak dimuat naik. Anda lampirkan fail di WhatsApp selepas tempah.', 'Demo: nothing is uploaded. You attach the file on WhatsApp after ordering.')}</p>
        </div>
        <div class="blk"><h3><b>2</b>${T('Saiz', 'Size')}</h3>
          <div class="sizes ${doc ? '' : 'plan'}">${sizes.map((s) => `<button class="size ${P.size === s ? 'on' : ''}" data-act="pset" data-k="size" data-v="${s}"><i class="pg" style="--k:${{ A4: .5, A3: .62, A2: .74, A1: .87, A0: 1 }[s]}"></i><span><b>${s}</b><small>${D.sizes[s].mm} mm</small></span><em>${T('dari', 'from')} ${rm(D.sizes[s].bw)}</em></button>`).join('')}</div>
        </div>
        <div class="blk"><h3><b>3</b>${T('Warna & kuantiti', 'Colour & quantity')}</h3>
          <div class="seg">${[['bw', T('Hitam putih', 'Black & white')], ['col', T('Warna', 'Colour')]].map(([k, t]) => `<button class="${P.colour === k ? 'on' : ''}" data-act="pset" data-k="colour" data-v="${k}">${t}<small>${rm(D.sizes[P.size][k])} / ${doc ? T('muka', 'page') : T('helai', 'sheet')}</small></button>`).join('')}</div>
          ${doc ? `<div class="seg">${[[1, T('Sebelah', 'Single sided')], [2, T('Dua belah', 'Double sided')]].map(([k, t]) => `<button class="${P.sides === k ? 'on' : ''}" data-act="pset" data-k="sides" data-v="${k}">${t}</button>`).join('')}</div>` : ''}
          <div class="nums"><label>${doc ? T('Muka surat', 'Pages') : T('Helai berbeza', 'Different sheets')}<span class="num"><button data-act="nstep" data-k="pages" data-d="-1" aria-label="-">−</button><input type="number" min="1" max="2000" value="${P.pages}" data-num="pages"><button data-act="nstep" data-k="pages" data-d="1" aria-label="+">+</button></span></label>
            <label>${T('Salinan', 'Copies')}<span class="num"><button data-act="nstep" data-k="copies" data-d="-1" aria-label="-">−</button><input type="number" min="1" max="500" value="${P.copies}" data-num="copies"><button data-act="nstep" data-k="copies" data-d="1" aria-label="+">+</button></span></label></div>
        </div>
        <div class="blk"><h3><b>4</b>${T('Kertas & kemasan', 'Paper & finishing')}</h3>
          <p class="q">${T('Kertas', 'Paper')}</p>
          <div class="opts">${D.papers[group].map((p) => `<button class="${P.paper === p.id ? 'on' : ''}" data-act="pset" data-k="paper" data-v="${p.id}"><span>${esc(L(p))}</span><small>${doc ? (p.add ? '+' + rm(p.add) : T('termasuk', 'included')) : (p.mul === 1 ? T('termasuk', 'included') : '× ' + p.mul)}</small></button>`).join('')}</div>
          <p class="q">${T('Kemasan', 'Finishing')}</p>
          <div class="opts">${D.finish[group].map((f) => { const pr = typeof f.price === 'object' ? f.price[P.size] : f.price; return `<button class="${P.finish === f.id ? 'on' : ''}" data-act="pset" data-k="finish" data-v="${f.id}"><span>${esc(L(f))}</span><small>${pr ? rm(pr) + ' / ' + (f.per === 'set' ? 'set' : T('helai', 'sheet')) : T('percuma', 'free')}</small></button>`; }).join('')}</div>
        </div>
        <div class="blk"><h3><b>5</b>${T('Bila perlu siap?', 'When do you need it?')}</h3>
          <div class="tiers" id="tiers"></div>
          ${S.prod.on ? '' : `<p class="warn">${T('Produksi ditutup sementara. Masa siap dikira dari', 'Production is paused. Ready times count from')} ${when(resumeAt())}.</p>`}
        </div>
      </div>
      <aside class="b-side"><div class="summary" id="job"></div></aside>
    </div></section>`;
  }
  function renderJob() {
    const p = priceItem(P), d = describe(P);
    $('#tiers').innerHTML = D.tiers.map((t) => {
      const pr = priceItem(Object.assign({}, P, { tier: t.id }));
      return `<button class="tier ${P.tier === t.id ? 'on' : ''}" data-act="pset" data-k="tier" data-v="${t.id}"><span class="t-name">${esc(L(t))}</span><span class="t-note">${esc(L(t.note))}</span><b>${rm(pr.total)}</b><small>${T('siap', 'ready')} ${when(etaFrom(t.hrs))}</small></button>`;
    }).join('');
    $('#job').innerHTML = `
      <p class="eyebrow">${T('Ringkasan', 'Summary')}</p>
      <h3>${esc(d.title)}</h3>
      <ul>${d.bits.map((b) => `<li>${esc(b)}</li>`).join('')}${P.file ? `<li>${esc(P.file.name)}</li>` : ''}</ul>
      <div class="sum-total"><span>${T('Jumlah', 'Total')}</span><b>${rm(p.total)}</b></div>
      <div class="sum-eta">${T('Siap dijangka', 'Expected ready')} <b>${when(etaFrom(p.hrs))}</b></div>
      <button class="btn block" data-act="padd">${T('Tambah ke tempahan', 'Add to order')}</button>
      <p class="small muted">${T('Cetakan bermula selepas bayaran diterima.', 'Printing starts once payment is received.')}</p>`;
  }
  function mountPrint() {
    renderJob();
    const inp = $('#file'), drop = $('#drop');
    inp.addEventListener('change', () => inp.files[0] && readFile(inp.files[0]));
    ['dragover', 'dragenter'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', (e) => e.dataTransfer.files[0] && readFile(e.dataTransfer.files[0]));
    $$('[data-num]').forEach((el) => el.addEventListener('input', () => { P[el.dataset.num] = Math.max(1, Math.min(+el.max, parseInt(el.value, 10) || 1)); renderJob(); }));
  }
  function readFile(f) {
    const ext = (f.name.split('.').pop() || '').toUpperCase();
    const done = (pages, auto) => { P.file = { name: f.name, ext, pages, auto }; if (pages) P.pages = pages; keepScroll(route); };
    if (ext === 'PDF') {
      const r = new FileReader();
      r.onload = () => {
        const s = new TextDecoder('latin1').decode(new Uint8Array(r.result));
        const counts = Array.from(s.matchAll(/\/Type\s*\/Pages\b[^>]*?\/Count\s+(\d+)/g)).map((m) => +m[1]);
        const n = counts.length ? Math.max(...counts) : (s.match(/\/Type\s*\/Page(?![s\w])/g) || []).length;
        done(n || 1, !!n);
      };
      r.readAsArrayBuffer(f);
    } else if (['JPG', 'JPEG', 'PNG'].includes(ext)) done(1, true);
    else done(0, false);
  }

  /* ---------- thesis builder ---------- */
  let B = null;
  const newThesis = () => ({ kind: 'thesis', color: 'black', foil: 'gold', uni: '', title: '', name: '', degree: '', year: '2026', copies: 3, tier: 't24', logo: false, printInner: false, bwPages: 120, colPages: 10 });
  function bookHTML(b) {
    const c = byId(D.thesis.colors, b.color).hex, f = byId(D.thesis.foils, b.foil).hex;
    const uni = esc(b.uni || 'UNIVERSITI MALAYA'), title = esc(b.title || T('TAJUK TESIS ANDA', 'YOUR THESIS TITLE'));
    const name = esc(b.name || T('NAMA PENUH', 'FULL NAME')), deg = esc(b.degree || T('Ijazah Sarjana Muda', "Bachelor's Degree")), yr = esc(b.year || '2026');
    return `<div class="book" style="--cover:${c};--foil:${f}">
      <div class="face front">${b.logo ? '<i class="f-logo"></i>' : ''}<span class="f-uni">${uni}</span><span class="f-title">${title}</span><span class="f-name">${name}</span><span class="f-deg">${deg}</span><span class="f-yr">${yr}</span></div>
      <div class="face back"></div>
      <div class="face spine"><span>${name}</span><span>${deg}</span><span>${yr}</span></div>
      <div class="face edge"></div><div class="face top"></div><div class="face bottom"></div>
    </div>`;
  }
  function pageThesis() {
    if (!B) B = newThesis();
    return `
    ${orderHead(T('Jilid tesis hard cover', 'Thesis hard cover binding'), T('Taip teks kulit dan semak pratonton sebelum hantar. Kurang salah eja, kurang cetak semula.', 'Type the cover text and check the preview before sending. Fewer typos, fewer reprints.'), 1)}
    <section class="builder"><div class="wrap th-grid">
      <div class="th-stage">
        <div class="book-stage" id="stage">${bookHTML(B)}<div class="book-shadow"></div></div>
        <div class="th-views"><button data-act="turn" data-d="24">${T('Depan', 'Front')}</button><button data-act="turn" data-d="78">${T('Tulang', 'Spine')}</button><button data-act="turn" data-d="180">${T('Belakang', 'Back')}</button><span>${T('Seret untuk pusing', 'Drag to turn')}</span></div>
      </div>
      <div class="b-form">
        <div class="blk"><h3><b>1</b>${T('Warna kulit', 'Cover colour')}</h3>
          <div class="swatches">${D.thesis.colors.map((c) => `<button class="sw ${B.color === c.id ? 'on' : ''}" data-act="bset" data-k="color" data-v="${c.id}" style="--c:${c.hex}"><i></i><span>${esc(L(c))}</span></button>`).join('')}</div>
          <div class="seg">${D.thesis.foils.map((f) => `<button class="${B.foil === f.id ? 'on' : ''}" data-act="bset" data-k="foil" data-v="${f.id}"><span><i class="foil" style="--f:${f.hex}"></i>${T('Tulisan', 'Lettering')} ${esc(L(f).toLowerCase())}</span></button>`).join('')}</div>
        </div>
        <div class="blk"><h3><b>2</b>${T('Teks pada kulit', 'Cover text')}</h3>
          <div class="fields">
            <label class="wide">${T('Universiti', 'University')}<input data-b="uni" value="${esc(B.uni)}" placeholder="UNIVERSITI MALAYA" maxlength="60"></label>
            <label class="wide">${T('Tajuk tesis', 'Thesis title')}<textarea data-b="title" rows="2" maxlength="140" placeholder="${T('Tajuk penuh seperti dalam tesis', 'Full title as in the thesis')}">${esc(B.title)}</textarea></label>
            <label>${T('Nama penuh', 'Full name')}<input data-b="name" value="${esc(B.name)}" maxlength="60"></label>
            <label>${T('Ijazah', 'Degree')}<input data-b="degree" value="${esc(B.degree)}" maxlength="60"></label>
            <label>${T('Tahun', 'Year')}<input data-b="year" value="${esc(B.year)}" maxlength="4" inputmode="numeric"></label>
          </div>
          <label class="check"><input type="checkbox" data-bc="logo" ${B.logo ? 'checked' : ''}><span>${T('Letak logo universiti di kulit', 'Add the university logo')}</span><em>+${rm(D.thesis.logoFee)}</em></label>
        </div>
        <div class="blk"><h3><b>3</b>${T('Salinan & isi', 'Copies & pages')}</h3>
          <div class="nums"><label>${T('Salinan', 'Copies')}<span class="num"><button data-act="bstep" data-k="copies" data-d="-1" aria-label="-">−</button><input type="number" min="1" max="50" value="${B.copies}" data-bn="copies"><button data-act="bstep" data-k="copies" data-d="1" aria-label="+">+</button></span></label></div>
          <label class="check"><input type="checkbox" data-bc="printInner" ${B.printInner ? 'checked' : ''}><span>${T('Cetak isi tesis sekali (A4, 80gsm)', 'Print the inner pages too (A4, 80gsm)')}</span></label>
          <div class="nums ${B.printInner ? '' : 'dim'}" id="innerNums"><label>${T('Muka hitam putih', 'B&W pages')}<input type="number" min="0" max="1000" value="${B.bwPages}" data-bn="bwPages"></label><label>${T('Muka warna', 'Colour pages')}<input type="number" min="0" max="1000" value="${B.colPages}" data-bn="colPages"></label></div>
        </div>
        <div class="blk"><h3><b>4</b>${T('Bila perlu siap?', 'When do you need it?')}</h3><div class="tiers four" id="btiers"></div></div>
        <div class="summary inline" id="bsum"></div>
      </div>
    </div></section>`;
  }
  function renderBookSum() {
    $('#btiers').innerHTML = D.thesis.tiers.map((t, i) => `<button class="tier tt${i} ${B.tier === t.id ? 'on' : ''}" data-act="bset" data-k="tier" data-v="${t.id}"><span class="t-name">${esc(L(t))}</span><b>${rm(t.price)}</b><small>${T('siap', 'ready')} ${when(etaFrom(t.hrs))}</small></button>`).join('');
    const p = priceItem(B);
    $('#bsum').innerHTML = `<div><span class="muted small">${B.copies} × ${rm(p.each)}</span><div class="sum-total"><span>${T('Jumlah', 'Total')}</span><b>${rm(p.total)}</b></div><div class="sum-eta">${T('Siap dijangka', 'Expected ready')} <b>${when(etaFrom(p.hrs))}</b></div></div><button class="btn" data-act="badd">${T('Tambah ke tempahan', 'Add to order')}</button>`;
  }
  let bookRot = { ry: 24, rx: 6 };
  function applyBook(anim) { const b = $('#stage .book'); if (!b) return; b.style.transition = anim ? 'transform .8s cubic-bezier(.2,.8,.2,1)' : ''; b.style.transform = `rotateX(${bookRot.rx}deg) rotateY(${bookRot.ry}deg)`; }
  function updateBook() { const st = $('#stage'); const tmp = document.createElement('div'); tmp.innerHTML = bookHTML(B); $('.book', st).replaceWith(tmp.firstElementChild); applyBook(false); }
  function mountThesis() {
    renderBookSum(); applyBook(false);
    const st = $('#stage'); let drag = null;
    st.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, ry: bookRot.ry, rx: bookRot.rx }; st.setPointerCapture(e.pointerId); st.classList.add('grab'); });
    st.addEventListener('pointermove', (e) => { if (!drag) return; bookRot.ry = drag.ry + (e.clientX - drag.x) * 0.5; bookRot.rx = Math.max(-20, Math.min(20, drag.rx - (e.clientY - drag.y) * 0.3)); applyBook(false); });
    const end = () => { drag = null; st.classList.remove('grab'); };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    $$('[data-b]').forEach((el) => el.addEventListener('input', () => { B[el.dataset.b] = el.value; updateBook(); }));
    $$('[data-bn]').forEach((el) => el.addEventListener('input', () => { B[el.dataset.bn] = Math.max(+el.min, parseInt(el.value, 10) || 0); renderBookSum(); }));
    $$('[data-bc]').forEach((el) => el.addEventListener('change', () => { B[el.dataset.bc] = el.checked; if (el.dataset.bc === 'printInner') $('#innerNums').classList.toggle('dim', !el.checked); else updateBook(); renderBookSum(); }));
  }

  /* ---------- other items: quote request ---------- */
  const OQ = { item: '', spec: '', qty: '', design: 'ready', date: '', note: '' };
  const OTHER = () => ['Banner', 'Bunting', 'Backdrop', 'Roll-up standee', 'Foamboard', 'Beach flag', T('Kad nama', 'Business cards'), 'Letterhead', T('Flyer / brosur', 'Flyer / brochure'), T('Booklet / buku program', 'Booklet / programme'), T('Sticker custom', 'Custom sticker'), T('Gambar pasport', 'Passport photo'), T('Reka grafik', 'Graphic design'), T('Lain-lain', 'Other')];
  function pageOther() {
    if (!OQ.item) OQ.item = OTHER()[0];
    return `
    ${orderHead(T('Banner, kad, sticker & lain-lain', 'Banners, cards, stickers & more'), T('Item ini perlukan sebut harga ikut saiz dan kuantiti. Isi apa yang anda tahu, kami balas harga di WhatsApp.', 'These items are quoted by size and quantity. Fill in what you know and we reply with a price on WhatsApp.'), 1)}
    <section class="builder"><div class="wrap b-grid">
      <div class="b-form">
        <div class="blk"><h3><b>1</b>Item</h3><div class="chips">${OTHER().map((x) => `<button class="${OQ.item === x ? 'on' : ''}" data-act="oset" data-k="item" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>
        <div class="blk"><h3><b>2</b>${T('Butiran', 'Details')}</h3>
          <div class="fields">
            <label>${T('Saiz / spesifikasi', 'Size / spec')}<input data-o="spec" value="${esc(OQ.spec)}" placeholder="${T('cth. 3 x 8 kaki, art card 260gsm', 'e.g. 3 x 8 ft, 260gsm art card')}"></label>
            <label>${T('Kuantiti', 'Quantity')}<input data-o="qty" value="${esc(OQ.qty)}" placeholder="${T('cth. 2 keping', 'e.g. 2 pieces')}"></label>
            <label>${T('Perlu sebelum', 'Needed by')}<input type="date" data-o="date" value="${esc(OQ.date)}"></label>
            <label class="wide">${T('Nota', 'Note')}<input data-o="note" value="${esc(OQ.note)}" placeholder="${T('cth. untuk acara sekolah Sabtu ini', 'e.g. for a school event this Saturday')}"></label>
          </div>
          <div class="seg">${[['ready', T('Design dah siap', 'Design is ready')], ['need', T('Perlu reka design', 'Need a design')]].map(([k, t]) => `<button class="${OQ.design === k ? 'on' : ''}" data-act="oset" data-k="design" data-v="${k}">${t}</button>`).join('')}</div>
        </div>
      </div>
      <aside class="b-side"><div class="summary"><p class="eyebrow">${T('Sebut harga', 'Quote')}</p><h3 id="oqTitle">${esc(OQ.item)}</h3><p class="small muted">${T('Harga dimaklumkan di WhatsApp. Anda boleh gabungkan dengan item lain dalam satu tempahan.', 'We reply with a price on WhatsApp. You can combine this with other items in one order.')}</p><button class="btn block" data-act="oadd">${T('Tambah ke tempahan', 'Add to order')}</button></div></aside>
    </div></section>`;
  }
  function mountOther() { $$('[data-o]').forEach((el) => el.addEventListener('input', () => { OQ[el.dataset.o] = el.value; })); }

  /* ---------- pickup & rider ---------- */
  const STEPS = [
    { bm: ['Pondok pengawal', 'Beritahu pengawal anda nak ambil printing di rumah F-4-2, Blok F.'], en: ['Guard post', 'Tell the guard you are picking up printing at house F-4-2, Block F.'] },
    { bm: ['Parkir', 'Ikut jalan masuk ke kawasan parkir dan parkir di petak yang kosong.'], en: ['Parking', 'Follow the road into the car park and take any free bay.'] },
    { bm: ['Tangga ke lobi, lif ke tingkat 4', 'Selepas parkir, pandang ke kanan. Naik tangga ke lobi Blok F, kemudian lif ke tingkat 4.'], en: ['Stairs to lobby, lift to level 4', 'After parking, look right. Take the stairs to the Block F lobby, then the lift to level 4.'] },
    { bm: ['Pintu grill F-4-2', 'Keluar lif, belok kanan kemudian kiri, dan cari papan tanda LMP. Dokumen anda di pintu grill, atas nama anda.'], en: ['Grill door, F-4-2', 'Out of the lift, turn right then left and look for the LMP sign. Your job is on the grill door under your name.'] }
  ];
  const RD = { name: load('lm.co', {}).name || '' };
  const riderNote = () => T('Pickup item di pintu grill F-4-2 atas nama ', 'Pick up the item on the grill door of F-4-2 under the name ') + (RD.name.trim() || T('[nama anda]', '[your name]'));
  const copyRow = (label, val, id) => `<div class="cp-row"><span>${label}</span><b ${id ? `id="${id}"` : ''}>${esc(val)}</b><button class="cp" data-act="copy" data-v="${esc(val)}">${T('Salin', 'Copy')}</button></div>`;
  function pageAmbil() {
    return `
    ${head(T('Ambil & rider', 'Pickup & rider'), T('Ambil sendiri, atau hantar rider', 'Collect it yourself, or send a rider'), T('Dokumen siap disangkut di pintu grill F-4-2 atas nama anda. Ambil bila-bila masa selepas kami maklum siap.', 'Finished jobs are left on the F-4-2 grill door under your name. Collect any time after we say it is ready.'))}
    <section class="sec first"><div class="wrap pk">
      <div class="reveal"><p class="eyebrow">${T('Ambil sendiri', 'Self pickup')}</p><h2>${T('Dari pondok pengawal ke pintu grill', 'From the guard post to the grill door')}</h2>
        <ol class="pk-steps">${STEPS.map((s, i) => `<li><b>${i + 1}</b><div><strong>${esc((S.lang === 'en' ? s.en : s.bm)[0])}</strong><p>${esc((S.lang === 'en' ? s.en : s.bm)[1])}</p></div></li>`).join('')}</ol></div>
      <div class="loc-map tall reveal"><iframe title="Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${MAPQ}&z=17&output=embed"></iframe></div>
    </div></section>
    <section class="sec tint" id="rider"><div class="wrap">
      ${sec(T('Rider', 'Rider'), T('Tempah rider dalam satu minit', 'Book a rider in a minute'), T('Pelanggan tempah rider sendiri. LMP tidak mengatur rider.', 'Customers book their own rider. LMP does not arrange riders.'))}
      <div class="rider-grid">
        <ol class="pk-steps">
          <li><b>1</b><div><strong>${T('Cari di aplikasi', 'Search in the app')}</strong><p>${T('Cari "Last Minute Printing" dalam GrabExpress atau Lalamove.', 'Search for "Last Minute Printing" in GrabExpress or Lalamove.')}</p></div></li>
          <li><b>2</b><div><strong>${T('Masukkan butiran pickup', 'Enter the pickup details')}</strong><p>${T('Salin setiap baris di sebelah.', 'Copy each line alongside.')}</p></div></li>
          <li><b>3</b><div><strong>${T('Letak nota rider (wajib)', 'Add the rider note (required)')}</strong><p>${T('Taip nama anda dan nota sedia untuk disalin.', 'Type your name and the note is ready to copy.')}</p></div></li>
          <li><b>4</b><div><strong>${T('Motosikal sahaja', 'Motorcycle only')}</strong><p>${T('Kecuali kereta dipersetujui dengan LMP. Untuk Lalamove, pilih Priority jika urgent. Rider wajib naik ke tingkat 4.', 'Unless a car is agreed with LMP. On Lalamove choose Priority if urgent. The rider must go up to level 4.')}</p></div></li>
        </ol>
        <div class="cp-card reveal">
          <div class="cp-head"><span>${T('Butiran pickup', 'Pickup details')}</span><button class="cp" data-act="copyall">${T('Salin semua', 'Copy all')}</button></div>
          ${copyRow(T('Nama', 'Name'), 'Last Minute Printing Services 24/7')}${copyRow('Unit', 'F-4-2')}${copyRow(T('Alamat', 'Address'), D.shop.addr)}${copyRow(T('Telefon', 'Phone'), '0177493169')}
          <label class="rd-name">${T('Nama anda (untuk nota rider)', 'Your name (for the rider note)')}<input id="rdName" value="${esc(RD.name)}" placeholder="${T('cth. Aisyah', 'e.g. Aisyah')}"></label>
          ${copyRow(T('Nota rider', 'Rider note'), riderNote(), 'rdNote')}
        </div>
      </div>
    </div></section>`;
  }
  function mountAmbil() {
    const i = $('#rdName'); if (!i) return;
    i.addEventListener('input', () => { RD.name = i.value; const n = $('#rdNote'); n.textContent = riderNote(); n.nextElementSibling.dataset.v = riderNote(); });
    if (location.hash === '#/ambil/rider') setTimeout(() => window.scrollTo({ top: $('#rider').getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }), 80);
  }

  /* ---------- cart / send ---------- */
  const CO = Object.assign({ name: '', phone: '', collect: 'pickup', come: 'ready', comeAt: '', pay: 'qr', note: '' }, load('lm.co', {}));
  if (!D.pay.some((p) => p.id === CO.pay)) CO.pay = 'qr';
  if (!D.collect.some((c) => c.id === CO.collect)) CO.collect = 'pickup';
  function pageCart() {
    if (!S.cart.length) return `${orderHead(T('Tempahan anda kosong', 'Your order is empty'), '', 2)}<section class="sec first"><div class="wrap center"><a class="btn" href="#/tempah">${T('Pilih apa nak dicetak', 'Choose what to print')}</a></div></section>`;
    return `
    ${orderHead(T('Semak & hantar ke WhatsApp', 'Review & send to WhatsApp'), '', 2)}
    <section class="builder"><div class="wrap b-grid">
      <div class="b-form">
        <div class="blk"><h3><b>1</b>Item</h3>
          <div class="lines">${S.cart.map((it, i) => { const d = describe(it), p = priceItem(it); return `<div class="line"><div><b>${esc(d.title)}</b><p>${d.bits.map(esc).join(' · ')}</p>${it.file ? `<span class="file-chip sm"><b>${esc(it.file.ext)}</b>${esc(it.file.name)}</span>` : ''}</div><div class="line-r"><b>${p.quote ? T('Sebut harga', 'Quote') : rm(p.total)}</b><button class="link" data-act="rm" data-i="${i}">${T('Buang', 'Remove')}</button></div></div>`; }).join('')}</div>
          <a class="link" href="#/tempah">+ ${T('Tambah item lain', 'Add another item')}</a>
        </div>
        <div class="blk"><h3><b>2</b>${T('Butiran anda', 'Your details')}</h3>
          <div class="fields">
            <label>${T('Nama', 'Name')}<input data-co="name" value="${esc(CO.name)}" placeholder="${T('Nama untuk sampul dokumen', 'Name for the envelope')}" autocomplete="name"></label>
            <label>${T('No. WhatsApp', 'WhatsApp no.')}<input data-co="phone" value="${esc(CO.phone)}" placeholder="012-345 6789" inputmode="tel" autocomplete="tel"></label>
            <label class="wide">${T('Nota (pilihan)', 'Note (optional)')}<input data-co="note" value="${esc(CO.note)}" placeholder="${T('cth. muka 3 hingga 10 sahaja warna', 'e.g. only pages 3 to 10 in colour')}"></label>
          </div>
        </div>
        <div class="blk"><h3><b>3</b>${T('Cara ambil', 'How to collect')}</h3>
          <div class="opts">${D.collect.map((c) => `<button class="${CO.collect === c.id ? 'on' : ''}" data-act="coset" data-k="collect" data-v="${c.id}"><span>${esc(L(c))}<small class="sub">${esc(L(c.note))}</small></span></button>`).join('')}</div>
          ${CO.collect === 'pickup' ? `<p class="q">${T('Bila anda akan datang? Ini elak bertembung dengan pelanggan lain.', 'When will you come? This avoids clashing with other customers.')}</p>
            <div class="seg"><button class="${CO.come === 'ready' ? 'on' : ''}" data-act="coset" data-k="come" data-v="ready">${T('Bila dah siap', 'Once it is ready')}</button><button class="${CO.come === 'at' ? 'on' : ''}" data-act="coset" data-k="come" data-v="at">${T('Pada masa tertentu', 'At a set time')}</button></div>
            ${CO.come === 'at' ? `<input type="datetime-local" data-co="comeAt" value="${esc(CO.comeAt)}" aria-label="${T('Masa datang', 'Arrival time')}">` : ''}`
            : `<p class="small muted">${T('Selepas kami maklum siap, tempah rider guna', 'Once ready, book the rider using the')} <a href="#/ambil/rider">${T('butiran pickup yang boleh disalin', 'copyable pickup details')}</a>.</p>`}
        </div>
        <div class="blk"><h3><b>4</b>${T('Cara bayar', 'Payment')}</h3>
          <div class="seg">${D.pay.map((p) => `<button class="${CO.pay === p.id ? 'on' : ''}" data-act="coset" data-k="pay" data-v="${p.id}">${esc(L(p))}</button>`).join('')}</div>
        </div>
      </div>
      <aside class="b-side"><div class="summary" id="coSum"></div></aside>
    </div></section>`;
  }
  function draftOrder(id) {
    return { id: id || '', items: S.cart.slice(), name: CO.name.trim() || T('[nama]', '[name]'), phone: CO.phone.trim() || T('[no. telefon]', '[phone]'), note: CO.note.trim(), collect: CO.collect, come: CO.come, comeAt: CO.comeAt, pay: CO.pay, total: cartTotal(), quote: hasQuote(), eta: etaFrom(cartHrs()).toISOString() };
  }
  const fmtWA = (text) => esc(text).replace(/\*(.+?)\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  function renderCoSum() {
    const o = draftOrder();
    $('#coSum').innerHTML = `<p class="eyebrow">${T('Ringkasan', 'Summary')}</p>
      <div class="sum-total"><span>${T('Jumlah', 'Total')}</span><b>${rm(o.total)}${o.quote ? '<small> + ' + T('sebut harga', 'quote') + '</small>' : ''}</b></div>
      ${cartHrs() ? `<div class="sum-eta">${T('Siap dijangka', 'Expected ready')} <b>${when(new Date(o.eta))}</b></div>` : ''}
      <p class="wa-lbl">${T('Mesej yang akan dihantar', 'Message to be sent')}</p>
      <div class="wa-mini"><div class="bubble">${fmtWA(waText(o))}</div></div>
      <button class="btn wa block" data-act="place">${icon.wa} ${T('Hantar ke WhatsApp', 'Send to WhatsApp')}</button>
      <p class="small muted">${T('WhatsApp akan terbuka dengan semua butiran. Lampirkan fail dalam chat yang sama.', 'WhatsApp opens with everything filled in. Attach your file in the same chat.')}</p>`;
  }
  function mountCart() {
    if (!S.cart.length) return;
    renderCoSum();
    $$('[data-co]').forEach((el) => el.addEventListener('input', () => { CO[el.dataset.co] = el.value; store('lm.co', CO); el.classList.remove('err'); renderCoSum(); }));
  }
  function waText(o) {
    const lines = [o.id ? `*${T('TEMPAHAN', 'ORDER')} #${o.id}*` : `*${T('TEMPAHAN BARU', 'NEW ORDER')}*`, `${T('Nama', 'Name')}: ${o.name}`, `${T('Telefon', 'Phone')}: ${o.phone}`, ''];
    o.items.forEach((it, i) => { const d = describe(it), p = priceItem(it); lines.push(`*${i + 1}) ${d.title}*`); d.bits.forEach((b) => lines.push('- ' + b)); if (it.file) lines.push('- ' + T('Fail', 'File') + ': ' + it.file.name); lines.push('- ' + (p.quote ? T('Mohon sebut harga', 'Please quote') : rm(p.total))); });
    lines.push('');
    let col = L(byId(D.collect, o.collect));
    col += o.collect === 'pickup' ? ', ' + (o.come === 'at' && o.comeAt ? T('datang ', 'arriving ') + when(new Date(o.comeAt)) : T('datang bila siap', 'will come once ready')) : ', ' + T('saya tempah rider sendiri', 'I will book the rider');
    lines.push(`${T('Ambil', 'Collect')}: ${col}`, `${T('Bayaran', 'Payment')}: ${L(byId(D.pay, o.pay))}`);
    if (o.note) lines.push(`${T('Nota', 'Note')}: ${o.note}`);
    lines.push(`*${T('Jumlah', 'Total')}: ${rm(o.total)}${o.quote ? ' + ' + T('sebut harga', 'quote') : ''}*`);
    if (o.items.some((it) => priceItem(it).hrs)) lines.push(`${T('Siap dijangka', 'Expected ready')}: ${when(new Date(o.eta))}`);
    lines.push('', T('Fail saya lampirkan selepas mesej ini.', 'I will attach my file after this message.'));
    return lines.join('\n');
  }
  function placeOrder() {
    let bad = false;
    ['name', 'phone'].forEach((k) => { const el = $(`[data-co="${k}"]`); if (!CO[k].trim()) { el.classList.add('err'); bad = true; } });
    if (bad) { toast(T('Sila isi nama dan nombor WhatsApp.', 'Please fill in your name and WhatsApp number.')); $('[data-co].err').focus(); return; }
    const o = draftOrder('LM' + (2100 + Math.floor(Math.random() * 7800)));
    o.at = new Date().toISOString();
    S.orders.unshift(o); store('lm.orders', S.orders);
    S.cart = []; store('lm.cart', S.cart);
    window.open(waLink(waText(o)), '_blank', 'noopener');
    location.hash = '#/tempahan/' + o.id;
  }

  /* ---------- order sent ---------- */
  function qrSVG(seed) {
    let h = 0; for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296);
    let cells = '';
    const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#151b2c"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#151b2c"/>`;
    for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) { const inF = (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16); if (!inF && rnd() > 0.52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
    return `<svg viewBox="-2 -2 29 29" class="qr" aria-label="DuitNow QR"><rect x="-2" y="-2" width="29" height="29" fill="#fff"/><g fill="#151b2c">${cells}</g>${finder(0, 0)}${finder(18, 0)}${finder(0, 18)}</svg>`;
  }
  const findOrder = (id) => S.orders.find((o) => o.id.toUpperCase() === String(id).toUpperCase());
  const hrsOf = (o) => o.items.reduce((a, it) => Math.max(a, priceItem(it).hrs), 0);
  function pageSent(id) {
    const o = findOrder(id);
    if (!o) return `${head(T('Tempahan', 'Order'), T('Tempahan tidak dijumpai', 'Order not found'), '')}<section class="sec first"><div class="wrap"><a class="btn" href="#/tempah">${T('Buat tempahan', 'Place an order')}</a></div></section>`;
    const payBox = o.pay === 'bank'
      ? `<div class="bank-box"><div class="kv"><span>Bank</span><b>Maybank (${T('contoh', 'sample')})</b></div><div class="kv"><span>${T('Nama akaun', 'Account name')}</span><b>Last Minute Printing Services</b></div><div class="kv"><span>${T('No. akaun', 'Account no.')}</span><b>5140 XXXX XXXX</b></div><div class="kv"><span>${T('Rujukan', 'Reference')}</span><b>${o.id}</b></div></div>`
      : `<div class="qr-box">${qrSVG(o.id)}<div><b>${o.pay === 'qr' ? 'DuitNow QR' : "Touch 'n Go eWallet"}</b><p>${T('Imbas dengan aplikasi bank atau e-wallet. Rujukan:', 'Scan with any bank or e-wallet app. Reference:')} <code>${o.id}</code></p><span class="tag">${T('Contoh sahaja', 'Sample only')}</span></div></div>`;
    return `
    <section class="sent-head"><div class="wrap"><span class="tick">✓</span><p class="eyebrow">${T('Tempahan dihantar ke WhatsApp', 'Order sent to WhatsApp')}</p><h1>#${o.id}</h1>
      <p class="sub">${hrsOf(o) ? T('Siap dijangka', 'Expected ready') + ' <b>' + when(new Date(o.eta)) + '</b>. ' : ''}${T('WhatsApp tak terbuka?', 'WhatsApp did not open?')} <a href="${waLink(waText(o))}" target="_blank" rel="noopener">${T('Buka semula', 'Open it again')}</a></p></div></section>
    <section class="sec first"><div class="wrap b-grid">
      <ol class="next">
        <li><b>1</b><div><h3>${T('Lampirkan fail dalam chat yang sama', 'Attach your file in the same chat')}</h3><p>${T('PDF paling selamat. Fail besar boleh dihantar sebagai link Google Drive.', 'PDF is safest. Large files can go as a Google Drive link.')}</p></div></li>
        <li><b>2</b><div><h3>${o.quote ? T('Tunggu sebut harga, kemudian bayar', 'Wait for the quote, then pay') : T('Bayar', 'Pay') + ' ' + rm(o.total) + ' ' + T('dan hantar resit', 'and send the receipt')}</h3>${payBox}</div></li>
        <li><b>3</b><div><h3>${T('Kami cetak dan WhatsApp bila siap', 'We print and message you when ready')}</h3><p>${T('Cetakan bermula selepas bayaran diterima.', 'Printing starts once payment is received.')}</p></div></li>
        <li><b>4</b><div><h3>${o.collect === 'pickup' ? T('Ambil di pintu grill F-4-2', 'Collect from the F-4-2 grill door') : T('Tempah rider', 'Book your rider')}</h3><p>${o.collect === 'pickup' ? T('Dokumen dalam sampul atas nama', 'Your job is in an envelope under the name') + ' <b>' + esc(o.name) + '</b>.' : T('Guna butiran pickup dan nota rider yang boleh disalin.', 'Use the copyable pickup details and rider note.')}</p><a class="link" href="${o.collect === 'pickup' ? '#/ambil' : '#/ambil/rider'}">${o.collect === 'pickup' ? T('Panduan ambil dokumen', 'Pickup guide') : T('Butiran rider', 'Rider details')} ${icon.arrow}</a></div></li>
      </ol>
      <aside class="b-side"><div class="summary"><p class="eyebrow">${T('Tempahan', 'Order')} #${o.id}</p>
        ${o.items.map((it) => { const d = describe(it), p = priceItem(it); return `<div class="kv top"><span><b>${esc(d.title)}</b><small>${d.bits.map(esc).join(' · ')}</small></span><b>${p.quote ? T('Sebut harga', 'Quote') : rm(p.total)}</b></div>`; }).join('')}
        <div class="sum-total"><span>${T('Jumlah', 'Total')}</span><b>${rm(o.total)}</b></div></div></aside>
    </div></section>`;
  }

  /* ---------- owner view ---------- */
  function readyText(o) {
    return o.collect === 'pickup'
      ? T(`Hi ${o.name}, tempahan #${o.id} dah siap dan disangkut di pintu grill F-4-2 atas nama anda. Terima kasih!`, `Hi ${o.name}, order #${o.id} is ready and on the F-4-2 grill door under your name. Thank you!`)
      : T(`Hi ${o.name}, tempahan #${o.id} dah siap. Boleh tempah rider sekarang. Nota rider: Pickup item di pintu grill F-4-2 atas nama ${o.name}.`, `Hi ${o.name}, order #${o.id} is ready. You can book your rider now. Rider note: Pick up the item on the grill door of F-4-2 under the name ${o.name}.`);
  }
  function pageOwner() {
    const today = S.orders.filter((o) => new Date(o.at).toDateString() === new Date().toDateString());
    const rs = resumeAt(), local = new Date(rs.getTime() - rs.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
    return `
    ${head(T('Paparan pemilik', 'Owner view'), T('Papan kawalan kedai', 'Shop control panel'), T('Dua kerja sahaja untuk staf: tukar status produksi, dan maklum pelanggan bila siap. Tempahan tetap masuk WhatsApp seperti biasa.', 'Just two jobs for staff: flip the production status, and tell customers when a job is ready. Orders still arrive on WhatsApp.'))}
    <section class="sec first"><div class="wrap own-grid">
      <div class="blk prod-ctl"><h3>${T('Status produksi', 'Production status')}</h3>
        <button class="switch ${S.prod.on ? 'on' : ''}" data-act="prod" role="switch" aria-checked="${S.prod.on}"><i></i><span>${S.prod.on ? T('Dibuka', 'Open') : T('Ditutup', 'Paused')}</span></button>
        <label class="${S.prod.on ? 'dim' : ''}">${T('Dibuka semula pada', 'Reopens at')}<input type="datetime-local" id="resume" value="${local}"></label>
        <p class="small muted">${T('Ganti mesej automatik "PRODUCTION: OFF". Status dipaparkan di bahagian atas setiap halaman.', 'Replaces the "PRODUCTION: OFF" auto reply. The status shows at the top of every page.')}</p></div>
      <div class="stats"><div><small>${T('Tempahan hari ini', 'Orders today')}</small><b>${today.length}</b></div><div><small>${T('Nilai hari ini', 'Value today')}</small><b>${rm(today.reduce((a, o) => a + o.total, 0))}</b></div><div><small>${T('Belum dimaklum siap', 'Not yet told ready')}</small><b>${S.orders.filter((o) => !o.ready).length}</b></div></div>
      <div class="blk own-orders"><h3>${T('Tempahan dari website', 'Orders from the website')}</h3>
        ${S.orders.length ? `<div class="o-table">${S.orders.map((o) => `<div class="o-row"><div><b>#${o.id}</b><small>${esc(o.name)} · ${clock(new Date(o.at))}</small></div><div>${o.items.map((it) => esc(describe(it).title)).join(', ')}<small>${esc(L(byId(D.collect, o.collect)))}</small></div><div><b>${rm(o.total)}</b><small>${esc(L(byId(D.pay, o.pay)))}</small></div><div>${o.ready ? `<span class="tag real">${T('Dimaklum siap', 'Told ready')}</span>` : `<a class="btn sm wa" href="${waLink(readyText(o), custWa(o.phone))}" target="_blank" rel="noopener" data-act="ready" data-id="${o.id}">${T('Maklum siap', 'Tell ready')}</a>`}</div></div>`).join('')}</div><button class="link" data-act="reset">${T('Padam tempahan demo', 'Clear demo orders')}</button>`
          : `<p class="muted">${T('Belum ada tempahan. Cuba buat satu dari', 'No orders yet. Try one from')} <a href="#/tempah">${T('Tempah online', 'Order online')}</a>.</p>`}
      </div>
    </div></section>`;
  }
  function mountOwner() { const r = $('#resume'); if (r) r.addEventListener('change', () => { S.prod.resume = r.value ? new Date(r.value).toISOString() : null; store('lm.prod', S.prod); toast(T('Masa dibuka semula disimpan', 'Reopen time saved')); }); }

  /* =====================================================================
     ROUTER, REVEAL & EVENTS
     ===================================================================== */
  let io = null;
  function reveal() {
    if (io) io.disconnect();
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -6% 0px' });
    els.forEach((e) => io.observe(e));
  }
  function heroStatus() {
    const s = $('#heroStatus'); if (!s) return;
    s.textContent = S.prod.on ? T('Produksi dibuka sekarang', 'Production open now') : T('Produksi ditutup sementara', 'Production paused');
    $('#heroEta').textContent = T('Poster A1 urgent siap', 'Urgent A1 poster ready') + ' ' + dayLabel(etaFrom(3)).toLowerCase() + ', ' + clock(etaFrom(3));
    s.closest('.ha-card').classList.toggle('off', !S.prod.on);
  }
  function keepScroll(fn) { const y = window.scrollY; fn(); window.scrollTo(0, y); }
  function route() {
    const h = (location.hash || '#/').slice(2).split('/');
    let html, mount = null;
    switch (h[0]) {
      case '': html = pageHome(); mount = heroStatus; break;
      case 'servis': html = pageServices(); break;
      case 'hasil-kerja': html = pageWork(); break;
      case 'harga': html = pagePrices(); break;
      case 'tentang': html = pageAbout(); break;
      case 'tempah':
        if (h[1] === 'dokumen') { html = pagePrint('doc'); mount = mountPrint; }
        else if (h[1] === 'plan') { html = pagePrint('plan'); mount = mountPrint; }
        else if (h[1] === 'tesis') { html = pageThesis(); mount = mountThesis; }
        else if (h[1] === 'lain') { html = pageOther(); mount = mountOther; }
        else { html = pageOrderHub(); mount = mountOrderHub; }
        break;
      case 'ambil': html = pageAmbil(); mount = mountAmbil; break;
      case 'troli': html = pageCart(); mount = mountCart; break;
      case 'tempahan': html = pageSent(h[1]); break;
      case 'pemilik': html = pageOwner(); mount = mountOwner; break;
      default: html = pageHome(); mount = heroStatus;
    }
    $('#view').innerHTML = html;
    document.body.classList.remove('nav-open');
    if (mount) mount();
    refreshChrome();
    reveal();
  }
  window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act, k = a.dataset.k, v = a.dataset.v;
    switch (act) {
      case 'lang': S.lang = S.lang === 'en' ? 'bm' : 'en'; store('lm.lang', S.lang); shell(); route(); break;
      case 'menu': document.body.classList.toggle('nav-open'); break;
      case 'wa-hello': e.preventDefault(); window.open(waLink(T('Hi LMP, saya nak tanya tentang cetakan.', 'Hi LMP, I have a question about printing.')), '_blank', 'noopener'); break;
      case 'gf': GF = k; $$('.filters button').forEach((b) => b.classList.toggle('on', b === a)); { const m = $('#mas'); m.classList.add('fade'); setTimeout(() => { m.innerHTML = galleryItems(); m.classList.remove('fade'); }, 180); } break;
      case 'lb': lightbox(+a.dataset.i); break;
      case 'lbstep': e.stopPropagation(); lightbox.step(+a.dataset.d); break;
      case 'lbclose': if (e.target === a || a.classList.contains('lb-x')) closeLb(); break;
      case 'pset': P[k] = k === 'sides' ? +v : v; if (['size', 'colour', 'sides'].includes(k)) keepScroll(route); else { $$(`[data-act="pset"][data-k="${k}"]`).forEach((b) => b.classList.toggle('on', b === a)); renderJob(); } break;
      case 'nstep': e.preventDefault(); P[k] = Math.max(1, (P[k] || 1) + +a.dataset.d); $(`[data-num="${k}"]`).value = P[k]; renderJob(); break;
      case 'padd': S.cart.push(JSON.parse(JSON.stringify(P))); store('lm.cart', S.cart); P = newPrint(P.group); refreshChrome(); location.hash = '#/troli'; break;
      case 'bset': B[k] = v; $$(`[data-act="bset"][data-k="${k}"]`).forEach((b) => b.classList.toggle('on', b === a)); if (k === 'tier') renderBookSum(); else updateBook(); break;
      case 'bstep': e.preventDefault(); B[k] = Math.max(1, (B[k] || 1) + +a.dataset.d); $(`[data-bn="${k}"]`).value = B[k]; renderBookSum(); break;
      case 'badd': S.cart.push(JSON.parse(JSON.stringify(B))); store('lm.cart', S.cart); B = newThesis(); refreshChrome(); location.hash = '#/troli'; break;
      case 'turn': bookRot = { ry: +a.dataset.d, rx: 6 }; applyBook(true); break;
      case 'oset': OQ[k] = v; $$(`[data-act="oset"][data-k="${k}"]`).forEach((b) => b.classList.toggle('on', b === a)); if (k === 'item') $('#oqTitle').textContent = v; break;
      case 'oadd': S.cart.push(Object.assign({ kind: 'other' }, OQ)); store('lm.cart', S.cart); Object.assign(OQ, { item: '', spec: '', qty: '', date: '', note: '', design: 'ready' }); refreshChrome(); location.hash = '#/troli'; break;
      case 'copy': copyText(a.dataset.v, a); break;
      case 'copyall': copyText($$('.cp-card .cp-row').map((r) => r.children[0].textContent + ': ' + r.children[1].textContent).join('\n'), a); break;
      case 'rm': S.cart.splice(+a.dataset.i, 1); store('lm.cart', S.cart); route(); break;
      case 'coset': CO[k] = v; store('lm.co', CO); keepScroll(route); break;
      case 'place': placeOrder(); break;
      case 'prod': S.prod.on = !S.prod.on; store('lm.prod', S.prod); route(); toast(S.prod.on ? T('Produksi dibuka. Pelanggan nampak status ini serta-merta.', 'Production open. Customers see it right away.') : T('Produksi ditutup. Masa siap kini dikira dari waktu dibuka semula.', 'Production paused. Ready times now count from reopening.')); break;
      case 'ready': { const o = S.orders.find((x) => x.id === a.dataset.id); if (o) { o.ready = true; store('lm.orders', S.orders); setTimeout(route, 300); } break; }
      case 'reset': S.orders = []; store('lm.orders', S.orders); route(); break;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (!$('#lb') || !$('#lb').innerHTML) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') lightbox.step(1);
    if (e.key === 'ArrowLeft') lightbox.step(-1);
  });
  window.addEventListener('storage', (e) => { if (e.key === 'lm.prod' || e.key === 'lm.orders') { S.prod = load('lm.prod', S.prod); S.orders = load('lm.orders', []); route(); } });
  window.addEventListener('scroll', () => document.body.classList.toggle('scrolled', window.scrollY > 40), { passive: true });
  setInterval(heroStatus, 30000);

  // links from the first concept
  if (/^#\/(cetak|panduan|jejak)/.test(location.hash)) location.hash = location.hash.startsWith('#/cetak/plan') ? '#/tempah/plan' : location.hash.startsWith('#/cetak') ? '#/tempah/dokumen' : '#/tentang';
  shell();
  route();
})();
