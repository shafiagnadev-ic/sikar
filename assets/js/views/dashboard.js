/* ============================================================
   views/dashboard.js — Beranda / Home Dashboard Ringkasan Toko
   ============================================================ */
(function (global) {
  'use strict';

  let W = null;

  function mount(root) {
    root.innerHTML = '<div class="view-anim" id="v-dashboard"></div>';
    W = root.querySelector('#v-dashboard');
    render();
    return {
      refresh() {
        render();
      }
    };
  }

  function render() {
    if (!W) return;
    const now = Date.now();
    const startHari = Util.startOfDay(now);
    const endHari = Util.endOfDay(now);
    const salesHari = Store.penjualanRentang(startHari, endHari);
    const omzetHari = Util.sum(salesHari, x => x.total);
    const labaHari = Util.sum(salesHari, x => (x.total - (x.pajak || 0) - (x.hpp || 0)));
    const trxCount = salesHari.filter(x => x.status !== 'refund').length;
    const basketSize = trxCount > 0 ? Math.round(omzetHari / trxCount) : 0;
    const sh = Store.shiftAktif();
    const toko = Store.s.toko;
    const kritis = Store.stokKritis();
    const flash = Store.s.flashSale;
    const flashAktif = flash && flash.aktif && flash.akhir > now;

    // Greeting berdasarkan jam
    const jam = new Date().getHours();
    const salam = jam < 11 ? 'Selamat Pagi' : jam < 15 ? 'Selamat Siang' : jam < 18 ? 'Selamat Sore' : 'Selamat Malam';

    W.innerHTML =
      '<div class="view-head">' +
      '  <div class="vh-text">' +
      '    <h1>' + salam + ', ' + Util.esc(toko.nama || 'Toko') + '</h1>' +
      '    <p>' + Util.fmtDateFull(now) + ' · Ringkasan performa penjualan dan operasional toko hari ini.</p>' +
      '  </div>' +
      '  <div class="view-actions">' +
      '    <button class="btn btn-primary" data-act="ke-kasir">' + Util.icon('cart') + ' Buka Kasir (F1)</button>' +
      '    <button class="btn" data-act="ke-cfd">' + Util.icon('display') + ' Layar Pelanggan</button>' +
      '  </div>' +
      '</div>' +

      // KPI Grid
      '<div class="grid grid-4" style="margin-bottom:var(--s-4)">' +
      '  <div class="kpi kpi-accent">' +
      '    <div class="kpi-label">' + Util.icon('chart') + ' Omzet Hari Ini</div>' +
      '    <div class="kpi-value sm">' + Util.rp(omzetHari) + '</div>' +
      '    <div class="kpi-sub">' + salesHari.length + ' transaksi tercatat</div>' +
      '  </div>' +
      '  <div class="kpi">' +
      '    <div class="kpi-label">' + Util.icon('wallet') + ' Laba Kotor Hari Ini</div>' +
      '    <div class="kpi-value sm" style="color:var(--accent-ink)">' + Util.rp(labaHari) + '</div>' +
      '    <div class="kpi-sub">Setelah modal HPP &amp; pajak</div>' +
      '  </div>' +
      '  <div class="kpi">' +
      '    <div class="kpi-label">' + Util.icon('receipt') + ' Transaksi Lunas</div>' +
      '    <div class="kpi-value sm">' + trxCount + '</div>' +
      '    <div class="kpi-sub">Rata-rata: ' + Util.rp(basketSize) + '</div>' +
      '  </div>' +
      '  <div class="kpi">' +
      '    <div class="kpi-label">' + Util.icon('box') + ' Status Kasir</div>' +
      '    <div class="kpi-value sm" style="font-size:var(--fs-18)">' + (sh ? 'Aktif · ' + Util.esc(sh.kasir) : 'Belum Buka') + '</div>' +
      '    <div class="kpi-sub">' + (sh ? 'Modal awal ' + Util.rp(sh.modalAwal) : 'Buka di menu Shift') + '</div>' +
      '  </div>' +
      '</div>' +

      // Flash Sale Alert Banner (if active)
      (flashAktif
        ? '<div class="card badge-flash-live" style="margin-bottom:var(--s-4);background:linear-gradient(90deg, var(--warn-soft), var(--panel));border-color:var(--warn);display:flex;align-items:center;justify-content:space-between;padding:12px 18px">' +
          '  <div style="display:flex;align-items:center;gap:12px">' +
          '    <svg class="ic" style="color:var(--warn);width:24px;height:24px"><use href="#i-bolt"/></svg>' +
          '    <div><strong>Flash Sale Sedang Aktif!</strong><div class="small dim">Diskon khusus live di layar kasir untuk ' + (flash.items || []).length + ' produk terpilih.</div></div>' +
          '  </div>' +
          '  <button class="btn btn-sm btn-primary" data-act="ke-kasir">Buka Layar Kasir</button>' +
          '</div>'
        : '') +

      // Split Content
      '<div class="split">' +
      // Kolom Kiri: Pintasan & Operasional
      '  <div class="col" style="gap:var(--s-4)">' +
      '    <div class="card">' +
      '      <div class="card-head"><div><div class="card-title">Jalan Pintas Cepat</div><div class="card-sub">Akses satu klik ke fitur utama</div></div></div>' +
      '      <div class="grid grid-3" style="gap:8px">' +
      '        <button class="btn btn-soft" data-act="ke-kasir" style="height:48px;justify-content:flex-start">' + Util.icon('cart') + ' <span>Kasir (F1)</span></button>' +
      '        <button class="btn" data-act="ke-shift" style="height:48px;justify-content:flex-start">' + Util.icon('wallet') + ' <span>Shift Kasir</span></button>' +
      '        <button class="btn" data-act="ke-stok" style="height:48px;justify-content:flex-start">' + Util.icon('list') + ' <span>Stok Masuk</span></button>' +
      '        <button class="btn" data-act="ke-resto" style="height:48px;justify-content:flex-start">' + Util.icon('utensils') + ' <span>Dapur Resto</span></button>' +
      '        <button class="btn" data-act="ke-pelanggan" style="height:48px;justify-content:flex-start">' + Util.icon('award') + ' <span>Member Tier</span></button>' +
      '        <button class="btn" data-act="ke-promo" style="height:48px;justify-content:flex-start">' + Util.icon('tag') + ' <span>Atur Promo</span></button>' +
      '      </div>' +
      '    </div>' +

      // Status Stok & Peringatan
      '    <div class="card">' +
      '      <div class="card-head"><div><div class="card-title">Status Persediaan Kritis</div><div class="card-sub">' + kritis.length + ' produk membutuhkan perhatian</div></div>' +
      '        <button class="btn btn-sm" data-act="ke-stok">Lihat Semua</button>' +
      '      </div>' +
      (!kritis.length
        ? '<div class="empty" style="padding:20px 10px">' + Util.icon('check') + '<strong>Stok Aman</strong><p class="small dim">Seluruh stok di atas batas minimum.</p></div>'
        : '<div class="col" style="gap:6px">' +
          kritis.slice(0, 5).map(p =>
            '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:var(--r-sm);background:var(--panel-2)">' +
            '  <div><div style="font-weight:600;font-size:var(--fs-13)">' + Util.esc(p.nama) + '</div>' +
            '  <div class="small dim">' + Util.esc(p.kategori) + ' · Min ' + p.minStok + ' ' + p.satuan + '</div></div>' +
            '  <span class="badge ' + (Number(p.stok) <= 0 ? 'badge-danger' : 'badge-warn') + '">' +
            (Number(p.stok) <= 0 ? 'Habis' : 'Sisa ' + p.stok + ' ' + p.satuan) + '</span>' +
            '</div>'
          ).join('') +
          '</div>'
      ) +
      '    </div>' +
      '  </div>' +

      // Kolom Kanan: Transaksi Terakhir Hari Ini
      '  <div class="card card-flush">' +
      '    <div class="card-head"><div><div class="card-title">Transaksi Terkini Hari Ini</div><div class="card-sub">' + salesHari.length + ' transaksi terbaru</div></div>' +
      '      <button class="btn btn-sm" data-act="ke-trx">Semua Transaksi</button>' +
      '    </div>' +
      (!salesHari.length
        ? '<div class="empty" style="padding:48px 16px">' + Util.icon('receipt') + '<strong>Belum Ada Transaksi</strong><p class="small dim">Buka kasir dan mulai transaksi pertama hari ini.</p></div>'
        : '<div class="table-wrap">' +
          '<table class="tbl"><thead><tr><th>No. Nota</th><th>Jam</th><th class="right">Total</th><th>Status</th></tr></thead>' +
          '<tbody>' +
          salesHari.slice(-8).reverse().map(x =>
            '<tr class="is-click" data-act="detail-trx" data-id="' + x.id + '">' +
            '  <td class="mono tiny">' + Util.esc(x.no) + '</td>' +
            '  <td class="tiny muted">' + Util.fmtTime(x.at) + '</td>' +
            '  <td class="num strong">' + Util.rp(x.total) + '</td>' +
            '  <td><span class="badge ' + (x.status === 'void' ? 'badge-danger' : x.status === 'refund' ? 'badge-warn' : 'badge-ok') + '">' +
            ({ lunas: 'Lunas', void: 'Void', refund: 'Refund' }[x.status] || x.status) + '</span></td>' +
            '</tr>'
          ).join('') +
          '</tbody></table></div>'
      ) +
      '  </div>' +
      '</div>';

    // Pasang Event Listeners
    W.addEventListener('click', e => {
      const t = e.target.closest('[data-act]');
      if (!t) return;
      const act = t.dataset.act;
      if (act === 'ke-kasir') App.go('kasir');
      else if (act === 'ke-cfd') App.bukaLayarPelanggan();
      else if (act === 'ke-shift') App.go('shift');
      else if (act === 'ke-stok') App.go('stok');
      else if (act === 'ke-resto') App.go('resto');
      else if (act === 'ke-pelanggan') App.go('pelanggan');
      else if (act === 'ke-promo') App.go('pengaturan');
      else if (act === 'ke-trx') App.go('transaksi');
      else if (act === 'detail-trx') {
        const id = t.dataset.id;
        App.go('transaksi');
        setTimeout(() => {
          const row = document.querySelector('[data-id="' + id + '"]');
          if (row) row.click();
        }, 150);
      }
    });
  }

  global.Views = global.Views || {};
  global.Views.dashboard = mount;
})(window);
