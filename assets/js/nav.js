/* ============================================================
   nav.js — Navigation Rail, Collapse/Expand, & Notification Center
   ============================================================ */
(function (global) {
  'use strict';

  const Nav = {
    isCollapsed: false,

    init() {
      // Pulihkan preferensi ciutkan rail
      try {
        Nav.isCollapsed = localStorage.getItem('sikar.rail_collapsed') === 'true';
      } catch (e) {
        Nav.isCollapsed = false;
      }
      Nav.applyCollapse();

      // Pasang tombol collapse
      const colBtn = document.getElementById('rail-collapse-btn');
      if (colBtn) {
        colBtn.addEventListener('click', () => Nav.toggleCollapse());
      }

      // Pasang tombol notifikasi
      const notifBtn = document.getElementById('tb-notif-btn');
      if (notifBtn) {
        notifBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          Nav.openNotifications();
        });
      }

      // Update badge notifikasi
      Nav.updateBadges();
      Store.sub(() => Nav.updateBadges());
    },

    toggleCollapse() {
      Nav.isCollapsed = !Nav.isCollapsed;
      try {
        localStorage.setItem('sikar.rail_collapsed', String(Nav.isCollapsed));
      } catch (e) {}
      Nav.applyCollapse();
    },

    applyCollapse() {
      const rail = document.getElementById('rail');
      const app = document.getElementById('app');
      const colBtn = document.getElementById('rail-collapse-btn');
      if (!rail || !app) return;

      if (window.innerWidth > 1024) {
        rail.dataset.collapsed = Nav.isCollapsed ? 'true' : 'false';
        app.dataset.railCollapsed = Nav.isCollapsed ? 'true' : 'false';
        if (colBtn) {
          colBtn.title = Nav.isCollapsed ? 'Lebarkan menu navigasi' : 'Ciutkan menu navigasi';
          colBtn.setAttribute('aria-expanded', !Nav.isCollapsed);
        }
      } else {
        rail.dataset.collapsed = 'false';
        app.dataset.railCollapsed = 'false';
      }
    },

    getNotifications() {
      const notifs = [];
      const s = Store.s;
      if (!s) return notifs;

      // 1. Shift Kasir
      const sh = Store.shiftAktif();
      if (!sh) {
        notifs.push({
          id: 'n_shift',
          type: 'warn',
          title: 'Shift Kasir Belum Dibuka',
          desc: 'Buka shift kasir dengan modal awal sebelum mulai melayani pembeli.',
          icon: 'wallet',
          action: 'Buka Shift',
          act: () => App.go('shift')
        });
      }

      // 2. Stok Kritis / Habis
      const kritis = Store.stokKritis();
      const habis = Store.stokHabis();
      if (habis.length) {
        notifs.push({
          id: 'n_habis',
          type: 'danger',
          title: habis.length + ' Produk Stok Habis',
          desc: habis.slice(0, 2).map(p => p.nama).join(', ') + (habis.length > 2 ? ' +' + (habis.length - 2) + ' lainnya' : ''),
          icon: 'alert',
          action: 'Cek Stok',
          act: () => App.go('stok')
        });
      } else if (kritis.length) {
        notifs.push({
          id: 'n_kritis',
          type: 'warn',
          title: kritis.length + ' Produk Stok Menipis',
          desc: 'Segera lakukan restock atau stok masuk untuk barang kritis.',
          icon: 'list',
          action: 'Lihat Stok',
          act: () => App.go('stok')
        });
      }

      // 3. Batch Hampir Kedaluwarsa (<30 hari)
      const exp = Store.hampirExp(30);
      if (exp.length) {
        notifs.push({
          id: 'n_exp',
          type: 'warn',
          title: exp.length + ' Batch Mendekati Kedaluwarsa',
          desc: 'Terapkan FEFO agar produk keluar lebih dulu sebelum jatuh tempo.',
          icon: 'clock',
          action: 'Periksa Batch',
          act: () => App.go('stok')
        });
      }

      // 4. Flash Sale Aktif
      if (s.flashSale && s.flashSale.aktif && s.flashSale.akhir > Date.now()) {
        const sisaMenit = Math.ceil((s.flashSale.akhir - Date.now()) / 60000);
        notifs.push({
          id: 'n_flash',
          type: 'info',
          title: 'Flash Sale Sedang Berjalan',
          desc: (s.flashSale.items || []).length + ' produk diskon. Berakhir dalam ' + sisaMenit + ' menit.',
          icon: 'bolt',
          action: 'Layar Kasir',
          act: () => App.go('kasir')
        });
      }

      // 5. Bon Piutang Menumpuk
      const bonList = (s.pelanggan || []).filter(c => Number(c.piutang) > 0);
      if (bonList.length) {
        const totalBon = Util.sum(bonList, c => Number(c.piutang) || 0);
        notifs.push({
          id: 'n_bon',
          type: 'info',
          title: bonList.length + ' Pelanggan Punya Bon',
          desc: 'Total piutang yang belum tertagih: ' + Util.rp(totalBon),
          icon: 'receipt',
          action: 'Buku Bon',
          act: () => App.go('pelanggan')
        });
      }

      return notifs;
    },

    updateBadges() {
      const notifs = Nav.getNotifications();
      const badge = document.getElementById('tb-notif-badge');
      if (badge) {
        badge.textContent = notifs.length;
        badge.hidden = !notifs.length;
      }
      const railBadge = document.getElementById('nav-stok-badge');
      if (railBadge) {
        const kritis = Store.stokKritis().length;
        railBadge.textContent = kritis;
        railBadge.hidden = !kritis;
      }
    },

    openNotifications() {
      const notifs = Nav.getNotifications();
      const body =
        '<div class="notif-center" style="display:flex;flex-direction:column;gap:10px">' +
        (!notifs.length
          ? '<div class="empty" style="padding:28px 12px">' +
            Util.icon('check', 'ic-lg') +
            '<strong>Semua Beres!</strong><p>Tidak ada pemberitahuan atau peringatan penting saat ini.</p></div>'
          : notifs.map(n =>
            '<div class="card" style="padding:12px 14px;border-left:4px solid var(--' + (n.type === 'danger' ? 'danger' : n.type === 'warn' ? 'warn' : 'accent') + ');display:flex;align-items:flex-start;gap:12px">' +
            '  <svg class="ic" style="width:20px;height:20px;color:var(--' + (n.type === 'danger' ? 'danger' : n.type === 'warn' ? 'warn' : 'accent') + ');flex:0 0 auto"><use href="#i-' + n.icon + '"/></svg>' +
            '  <div style="flex:1 1 auto;min-width:0">' +
            '    <div style="font-weight:650;font-size:var(--fs-13)">' + Util.esc(n.title) + '</div>' +
            '    <div style="font-size:var(--fs-12);color:var(--ink-3);margin-top:2px">' + Util.esc(n.desc) + '</div>' +
            '  </div>' +
            '  <button class="btn btn-sm btn-soft" data-act-notif="' + n.id + '">' + Util.esc(n.action) + '</button>' +
            '</div>'
          ).join('')
        ) +
        '</div>';

      Util.modal({
        title: 'Pemberitahuan Toko (' + notifs.length + ')',
        sub: 'Peringatan stok, shift, kedaluwarsa, dan aktivitas berjalan.',
        body,
        actions: [{ label: 'Tutup', class: 'btn-ghost' }],
        onMount: (node, close) => {
          node.querySelectorAll('[data-act-notif]').forEach(btn => {
            btn.addEventListener('click', () => {
              const id = btn.dataset.actNotif;
              const target = notifs.find(x => x.id === id);
              if (target && typeof target.act === 'function') {
                close();
                target.act();
              }
            });
          });
        }
      });
    }
  };

  window.addEventListener('resize', () => Nav.applyCollapse());
  global.Nav = Nav;
})(window);
