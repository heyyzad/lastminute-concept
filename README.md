# Last Minute Printing Services: website concept

A design concept for Last Minute Printing Services (LMP), a 24/7 print shop in Taman Setiawangsa, KL. It is plain HTML, CSS and JS with no build step. Open `index.html` through any static server.

- The site has two parts. The info pages are Utama, Servis, Hasil kerja (gallery with filter and lightbox), Harga, and Tentang & lokasi. Ordering sits under "Tempah online" (`#/tempah`): document and poster builders, the thesis cover preview, a quote request for other items, the cart, and the WhatsApp send. The site also has a pickup and rider page (`#/ambil`) and an owner view (`#/pemilik`).
- `js/data.js` holds the shop details, rates, tiers, services, gallery and sample price rows. The thesis prices, shop details, services list and pickup/rider rules come from LMP's WhatsApp catalogue and Facebook page. The other prices and turnaround times are samples, and the site labels them "contoh".
- `img/work/` holds photos of LMP's own printed work, taken from their Facebook page.
- No files are uploaded and no payments are made. Pressing "Hantar ke WhatsApp" opens `wa.me` with the order written out.
- The site is marked `noindex` and shows a concept notice on every page.
