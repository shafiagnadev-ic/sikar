# Sikar

**Kasir, stok, dan laba untuk toko kecil — jalan penuh di browser, tanpa server, tanpa langganan, tanpa internet.**

Sikar adalah aplikasi kasir (POS) *offline-first* berbasis web. Cukup buka `index.html`, dan toko langsung bisa jualan. Semua data tersimpan di perangkat lewat `localStorage`, bukan di cloud.

[![License: MIT](https://img.shields.io/badge/License-MIT-0f7a5a.svg)](LICENSE)
[![Offline-first](https://img.shields.io/badge/offline-first-0f7a5a.svg)](#)
[![Tanpa build step](https://img.shields.io/badge/build-none-0f7a5a.svg)](#)
[![Tanpa dependensi](https://img.shields.io/badge/dependencies-0-0f7a5a.svg)](#)
[![PWA](https://img.shields.io/badge/PWA-installable-0f7a5a.svg)](#)

**Demo online:** [shafiagnadev-ic.github.io/sikar](https://shafiagnadev-ic.github.io/sikar/)

---

## Tangkapan Layar

![Layar kasir Sikar](docs/screenshots/kasir.png)

| Beranda | Laporan |
| --- | --- |
| ![Beranda](docs/screenshots/dashboard.png) | ![Laporan](docs/screenshots/laporan.png) |

| Produk | Kasir (tema gelap) |
| --- | --- |
| ![Produk](docs/screenshots/produk.png) | ![Kasir tema gelap](docs/screenshots/kasir-gelap.png) |

---

## Kenapa Sikar

Kebanyakan aplikasi kasir gratis hanya memberi tahu **berapa uang masuk**. Yang menentukan untung atau rugi adalah **berapa yang tersisa setelah modal**. Sikar menyimpan HPP di setiap produk dan setiap baris transaksi, sehingga:

- **Laba kotor** dihitung otomatis (omzet dikurangi HPP dan pajak).
- **Produk rugi** (dijual di bawah modal) ditandai di laporan.
- **Barang mati** (tidak laku) dihitung beserta modal yang tertahan di rak.
- **Analisis ABC** menunjukkan produk yang menyumbang sebagian besar omzet.
- **Selisih kas** terlihat per shift saat tutup toko, bukan sekadar total penjualan.

Semua berjalan di browser, termasuk ekspor Excel asli (`.xlsx`) dan cetak struk thermal 58/80 mm.

---

## Fitur

### Kasir dan Transaksi

- Grid produk, pencarian instan, filter kategori, dan dukungan **scanner barcode USB** maupun kamera (`BarcodeDetector`).
- **Produk Andalan (Quick-Pick)** — sematkan produk favorit di baris atas kasir, lengkap dengan pengurutan dan lepas pin. Barisnya bisa digeser lewat tombol panah di header, scroll mouse, seret dengan mouse, atau swipe di layar sentuh.
- **Flash Sale berjangka waktu** dengan hitung mundur langsung dan harga promo otomatis.
- **Promo bertingkat otomatis** saat belanja mencapai batas minimal.
- **Smart Undo Toast** — transaksi 30 detik terakhir bisa dibatalkan dan stok dikembalikan.
- **Split payment** — tunai, QRIS, debit, e-wallet, transfer, dan bon pelanggan dalam satu transaksi.
- **Tahan pesanan (open bill)** dengan tombol `F4`.
- **Layar Pelanggan (Customer-Facing Display)** untuk monitor kedua, tersinkron langsung lewat `BroadcastChannel`.

### Mode Usaha: Resto dan Kafe

- **Resep dan BOM (Bill of Materials) ringan** — menu jadi terhubung ke bahan baku; stok bahan berkurang otomatis saat checkout dan kembali saat void.
- **Tiket Dapur (Kitchen Order Ticket)** — papan antrean dapur real-time (Antre, Dimasak, Selesai) dan cetak tiket thermal 58/80 mm.

### Pelanggan dan Loyalty

- **Tier member otomatis** (Bronze, Silver, Gold, Platinum) dari akumulasi belanja.
- **Kartu member digital** dengan animasi stempel transaksi.
- Poin member, nomor HP, catatan, serta buku **bon/piutang** dengan pembayaran parsial atau lunas.

### Struk dan Printer

- Cetak thermal **58 mm** atau **80 mm** dengan font monospace.
- **ESC/POS langsung ke printer thermal USB** lewat Web Serial.
- Kirim struk ke **WhatsApp** atau salin teks.
- QRIS toko pada layar pembayaran dan struk.
- **Z-report** saat tutup kasir.

### Stok dan Inventori

- **Batch dan kedaluwarsa** dengan metode **FEFO** (First Expired, First Out).
- **Stok masuk** per supplier; HPP dihitung ulang sebagai rata-rata tertimbang.
- **Stok opname** dan **kartu stok** berisi riwayat mutasi lengkap.

### Laporan dan Analitik

- Periode: hari ini, 7/30/90 hari, bulan ini, dan semua.
- KPI omzet, laba kotor, transaksi, keranjang rata-rata, grafik harian, dan heatmap jam sibuk.
- **Ekspor Excel 5 sheet** (`.xlsx` asli tanpa pustaka eksternal).
- **Simulasi margin promo** untuk melihat dampak promo bertingkat ke proyeksi omzet dan margin.

### Pengalaman Pengguna

- **Navigation Rail** yang bisa diciutkan dengan pengelompokan menu.
- **Command Palette global** (`Ctrl+K` / `Cmd+K`) untuk mencari menu, aksi cepat, dan produk.
- **Pusat Notifikasi** untuk stok kritis, barang kedaluwarsa, shift belum dibuka, flash sale aktif, dan piutang pelanggan.
- **Pusat Aksesibilitas** — kontras tinggi, skala teks, umpan balik suara (Web Audio), dan pengurangan gerak.
- **Tema terang dan gelap**.

### Fase 2 (Roadmap)

Eksplorasi modul lanjutan: Fashion dan matriks ukuran, Salon/Booking, Bengkel dan Servis, Laundry Kiloan, Apotek dan Resep Dokter, Event dan Sewa, serta Pesan Mandiri Meja lewat QR.

---

## Mulai Menjalankan

### Cara cepat

1. Buka folder proyek.
2. Klik dua kali `index.html`.
3. Selesai — data tersimpan di browser (Chrome, Edge, atau Firefox).

### Cara kedua (disarankan untuk install PWA, offline penuh, dan kamera scan)

```bash
python -m http.server 8099
```

Lalu buka `http://127.0.0.1:8099`. Dari menu browser pilih **Install app** atau **Tambahkan ke layar utama**. Service worker akan menyimpan seluruh aplikasi sehingga tetap terbuka walau internet mati.

> Kamera barcode dan PWA membutuhkan `http://` atau `https://`. Jika dibuka lewat `file://`, semua fitur tetap jalan kecuali dua hal itu (barcode bisa diketik manual atau memakai scanner USB).

### Deploy sendiri

Sikar hanyalah berkas statis. Repositori ini di-deploy otomatis ke GitHub Pages dari branch `main` (folder root). Untuk hosting sendiri, unggah isi repositori ke Netlify, Vercel, Cloudflare Pages, atau hosting statis lain — tidak perlu build step.

---

## Alur Harian yang Disarankan

1. **Pagi** — Shift kasir → *Buka kasir*, isi modal awal (uang kembalian di laci).
2. **Jualan** — klik produk, scan barcode, atau pakai quick-pick → `F2` → pilih metode → selesai → struk.
3. **Barang datang** — Stok → *Stok masuk*: qty, HPP baru, tanggal kedaluwarsa, supplier.
4. **Sore** — cek Tiket Dapur, Stok, dan Laporan Laba.
5. **Tutup** — Shift kasir → *Tutup kasir*, hitung pecahan, cetak Z-report.
6. **Mingguan** — Pengaturan → *Unduh backup (.json)*.

---

## Pintasan Keyboard

| Tombol | Fungsi |
| --- | --- |
| `Ctrl` / `Cmd` + `K` | Command Palette global (menu, aksi, produk) |
| `F1` | Ke layar kasir |
| `F2` | Buka pembayaran |
| `F3` | Fokus kolom cari / scan |
| `F4` | Tahan pesanan (open bill) |
| `Alt` + `1` | Layar Kasir |
| `Alt` + `2` | Layar Produk / Katalog |
| `Alt` + `3` | Layar Stok |
| `Alt` + `4` | Layar Riwayat Transaksi |
| `Alt` + `5` | Layar Laporan |
| `Alt` + `6` | Layar Shift Kasir |
| `Alt` + `7` | Layar Pengaturan |
| `Enter` | Tambah produk teratas / selesaikan pembayaran |
| `Esc` | Tutup dialog, command palette, atau keranjang HP |
| `?` | Panduan aplikasi |

Scanner barcode USB bekerja seperti keyboard: arahkan kursor ke halaman kasir, kode langsung masuk.

---

## Data, Batas, dan Kebiasaan Aman

- Data disimpan di **localStorage** browser ini (satu perangkat, satu browser).
- Data demo sekitar 260 KB untuk 380 transaksi — kira-kira muat **5.000–7.000 transaksi** sebelum mendekati batas 5 MB. Setelah itu: unduh backup, lalu arsipkan.
- **Jangan pakai mode Incognito** — data hilang saat tab ditutup.
- Ganti browser atau profil berarti data tidak ikut. Pindah perangkat: **backup lalu restore**.
- Dua tab bisa dibuka bersamaan (sinkron lewat `BroadcastChannel`), tetapi jangan dipakai dua kasir pada dua perangkat sekaligus — aplikasi ini lokal, bukan multi-server.
- **PIN bawaan `1234`**. Ganti di **Pengaturan → Keamanan** sebelum dipakai jualan sungguhan.
- **Backup JSON** (unduh) dan **restore** tersedia di Pengaturan. Data demo bisa dimuat ulang atau dikosongkan untuk mulai toko asli.

---

## Struktur Proyek

```text
index.html                 kerangka: rail, topbar, sprite ikon SVG
manifest.webmanifest       metadata PWA
sw.js                      service worker: cache offline
assets/
  icon.svg, icon-192.png, icon-512.png
  css/
    tokens.css             warna, tipe, jarak, radius (tema terang/gelap)
    base.css               reset, utilitas, aturan cetak
    layout.css             shell aplikasi, rail collapse, topbar, responsif
    components.css         tombol, kartu, tabel, form, modal, toast
    motion.css             animasi stempel, pulse glow, undo bar, aksesibilitas
    views.css              tampilan kasir, CFD, resto BOM/KOT, roadmap, shift
  js/
    util.js                format rupiah, tanggal, modal, toast, unduhan
    a11y.js                manajer aksesibilitas dan synthesizer Web Audio
    xlsx.js                penulis .xlsx (ZIP + OOXML) tanpa pustaka
    seed.js                data demo deterministik
    store.js               state v2 (promo, flash sale, quick-picks, BOM, CFD)
    cfd.js                 layar pelanggan (Customer-Facing Display)
    commandPalette.js      pencarian global dan aksi cepat (Ctrl+K)
    nav.js                 rail collapse dan pusat notifikasi
    print.js               struk 58/80 mm, teks WA, Z-report, ESC/POS
    scan.js                kamera barcode dan scanner USB
    views/
      dashboard.js         beranda analitik ringkasan toko
      kasir.js             layar transaksi POS, quick-pick, flash sale, undo
      katalog.js           produk, impor/ekspor
      stok.js              stok masuk, opname, kartu stok
      riwayat.js           transaksi, refund/void, pelanggan dan tier card
      laporan.js           KPI, grafik, ABC, ekspor Excel
      shift.js             buka/tutup kasir, Z-report
      resto.js             mode usaha resto: resep BOM dan tiket dapur KOT
      roadmap.js           fase 2: showcase modul masa depan
      pengaturan.js        toko, pajak, simulasi promo margin, PIN, backup
    app.js                 router 12 layar, tema, pintasan, PWA
docs/screenshots/          tangkapan layar untuk dokumentasi
```

Tanpa build step, tanpa framework, tanpa CDN. Semua ikon berupa sprite SVG di `index.html`, font memakai font sistem.

---

## Pengujian

Diuji langsung di Chromium headless (Playwright):

- Semua 12 layar (`dashboard`, `kasir`, `transaksi`, `produk`, `stok`, `laporan`, `shift`, `resto`, `pelanggan`, `pengaturan`, `cfd`, `roadmap`) render tanpa error konsol dan tanpa overflow horizontal.
- Baris kategori kasir tetap utuh (tinggi 34 px) pada viewport 1440×900, 1366×768, 1280×720, 1024×768, dan 390×844 — tidak lagi terpotong saat quick-pick aktif.
- Baris quick-pick bisa digeser lewat tombol panah, wheel mouse, seret mouse, maupun swipe; klik chip tanpa seret tetap menambah produk ke keranjang.
- Transaksi uji: keranjang Rp 6.000 → bayar uang pas → tersimpan, stok 140 → 139.
- Split payment: tunai 5.000 + QRIS 1.000 untuk total 6.000, kembalian 0.
- Diskon 10% pada Rp 5.000 → total Rp 4.500.
- Bon pelanggan: piutang 0 → Rp 4.500 dan tercatat di buku bon.
- Refund 1 item membuat transaksi refund negatif dan stok kembali.
- Void dengan PIN salah ditolak; PIN benar membatalkan dan stok pulih.
- FEFO: batch kedaluwarsa terdekat berkurang lebih dulu.
- HPP rata-rata: 14 × 62.000 + 10 × 64.000 → 62.833.
- Pajak 11% + pembulatan: 6.000 → 660 → total 6.700.
- Tutup kasir: kas seharusnya Rp 425.500, hitung otomatis pas, selisih 0, Z-report muncul.
- Ekspor Excel: ZIP valid, 5 sheet, nomor dan tanggal berformat, omzet/laba/HPP konsisten dengan layar.
- ESC/POS: byte diawali `1B 40`, diakhiri perintah cut `1D 56 42 00`.
- `file://` (klik dua kali) jalan: 43 produk tampil, localStorage aktif.
- Persistensi: reload → 380 transaksi, 1 void, shift aktif tetap ada.

---

## Kustomisasi Cepat

- **Warna dan radius**: `assets/css/tokens.css` (variabel `--accent` mengubah seluruh aksen).
- **Nama toko, alamat, footer struk**: Pengaturan (tanpa menyentuh kode).
- **Data demo**: Pengaturan → *Muat demo* atau *Mulai dari kosong*.
- **Lebar struk**: Pengaturan → 58/80 mm.
- **Pajak dan service**: Pengaturan → persentase dan sakelar.

---

## Kontribusi

Kontribusi, laporan bug, dan ide fitur sangat diterima. Baca [CONTRIBUTING.md](CONTRIBUTING.md) untuk panduan singkat sebelum membuka pull request.

---

## Lisensi

Dirilis di bawah [MIT License](LICENSE). Bebas dipakai, diubah, dan didistribusikan. Tidak ada dependensi pihak ketiga, tidak ada telemetri, dan tidak ada panggilan jaringan saat aplikasi dipakai.
