/* ============================================================
   views/roadmap.js — Fase 2: Showcase & Roadmap Fitur Masa Depan
   ============================================================ */
(function (global) {
  'use strict';

  const FITUR_FASE_2 = [
    {
      kategori: 'Mode Usaha Vertikal',
      judul: 'Fashion, Ukuran & Varian Matrix',
      deskripsi: 'Matriks ukuran (S/M/L/XL) × warna, cetak barcode label gantung (hangtag), dan manajemen koleksi musiman.',
      tag: 'Retail Fashion',
      icon: 'tag'
    },
    {
      kategori: 'Mode Usaha Vertikal',
      judul: 'Jasa, Salon & Kalender Booking',
      deskripsi: 'Jadwal terapis/stylist, komisi karyawan berbasis durasi atau persentase treatment, dan booking slot antrean.',
      tag: 'Service & Beauty',
      icon: 'star'
    },
    {
      kategori: 'Mode Usaha Vertikal',
      judul: 'Bengkel & Jasa Servis Kendaraan',
      deskripsi: 'Pencatatan nomor polisi/rangka kendaraan, kartu riwayat servis berkala (SPK), dan integrasi jasa teknisi + sparepart.',
      tag: 'Automotive',
      icon: 'bolt'
    },
    {
      kategori: 'Mode Usaha Vertikal',
      judul: 'Laundry Kiloan & Satuan',
      deskripsi: 'Penerimaan pakaian kotor dengan timbangan digital, penanda rak simpan, dan cetak nomor tag anti-luntur.',
      tag: 'Laundry',
      icon: 'box'
    },
    {
      kategori: 'Mode Usaha Vertikal',
      judul: 'Apotek & Resep Dokter',
      deskripsi: 'Pencatatan dokter penulis resep, nomor SIP, aturan pakai (signa 3x1), dan penelusuran batch obat keras (Daftar G).',
      tag: 'Healthcare',
      icon: 'heart'
    },
    {
      kategori: 'Mode Usaha Vertikal',
      judul: 'Event, Tiket & Rental / Sewa',
      deskripsi: 'Pemberian gelang barcode tiket sekali masuk, sewa harian/per jam dengan deposit jaminan dan denda keterlambatan.',
      tag: 'Event & Rental',
      icon: 'award'
    },
    {
      kategori: 'Pemesanan Mandiri',
      judul: 'Pesan Mandiri Pelanggan (QR Menu)',
      deskripsi: 'Pelanggan scan QR meja dari ponsel sendiri untuk memilih menu dan mengirim pesanan langsung ke kasir/dapur. (Catatan Arsitektur: Membutuhkan jembatan server lokal & socket API, di luar arsitektur browser murni saat ini).',
      tag: 'Self-Order QR',
      icon: 'compass'
    },
    {
      kategori: 'Gamifikasi & Loyalitas',
      judul: 'Gamifikasi & Misi Komunitas',
      deskripsi: 'Misi belanja mingguan, papan peringkat pelanggan tanpa nominal, serta lencana kehormatan komunitas toko.',
      tag: 'Loyalty Hub',
      icon: 'award'
    },
    {
      kategori: 'Analitik Mutakhir',
      judul: 'Analitik Prediksi & Keranjang Belanja',
      deskripsi: 'Prediksi kebutuhan stok minggu depan, analisis produk berpasangan (market basket analysis), dan peta menit tersibuk kasir.',
      tag: 'Intelligence',
      icon: 'chart'
    },
    {
      kategori: 'Keamanan & Audit',
      judul: 'Deteksi Anomali Void & Log Audit',
      deskripsi: 'Peringatan otomatis bila ada pola pembatalan nota (void) berulang di akhir shift, serta jejak audit akses data sensitif.',
      tag: 'Security & Audit',
      icon: 'lock'
    }
  ];

  function mount(root) {
    root.innerHTML =
      '<div class="view-anim" id="v-roadmap">' +
      '<div class="view-head"><div class="vh-text"><h1>Eksplorasi &amp; Roadmap (Fase 2)</h1>' +
      '<p>Rencana pengembangan vertikal multi-bisnis dan kapabilitas sistem tingkat lanjut untuk Sikar POS.</p></div>' +
      '<div class="view-actions"><span class="badge badge-accent">10 Modul Terencana</span></div></div>' +
      '<div class="alert-strip info mb-4">' + Util.icon('compass') +
      '<span class="grow">Semua modul di bawah ini adalah pratinjau spesifikasi arsitektur fase selanjutnya. Seluruh data inti toko Anda saat ini tetap aman &amp; kompatibel.</span></div>' +
      '<div class="roadmap-grid">' +
      FITUR_FASE_2.map(f =>
        '<div class="roadmap-card">' +
        '<div class="row row-between">' +
        '<span class="roadmap-badge">' + Util.esc(f.kategori) + '</span>' +
        '<span class="badge badge-warn">Segera Hadir</span>' +
        '</div>' +
        '<div class="row" style="gap:8px;align-items:center;margin-top:4px">' +
        '<div style="color:var(--accent)">' + Util.icon(f.icon) + '</div>' +
        '<strong style="font-size:var(--fs-15)">' + Util.esc(f.judul) + '</strong>' +
        '</div>' +
        '<p class="tiny muted" style="line-height:1.5;margin:0">' + Util.esc(f.deskripsi) + '</p>' +
        '<div class="mt-auto pt-2" style="border-top:1px dashed var(--line)">' +
        '<span class="chip" style="font-size:10px;padding:2px 8px">' + Util.esc(f.tag) + '</span>' +
        '</div>' +
        '</div>'
      ).join('') +
      '</div></div>';

    return { refresh() {} };
  }

  global.Views = global.Views || {};
  global.Views.roadmap = mount;
})(window);
