/* ============================================================
   cfd.js — Layar Pelanggan (Customer-Facing Display / CFD)
   ============================================================ */
(function (global) {
  'use strict';

  let channel = null;

  const CFD = {
    state: {
      status: 'idle', // 'idle' | 'cart' | 'success'
      items: [],
      subtotal: 0,
      diskon: 0,
      diskonKet: '',
      total: 0,
      bayar: 0,
      kembali: 0,
      saleNo: ''
    },

    init() {
      try {
        channel = new BroadcastChannel('sikar-cfd');
        channel.onmessage = (e) => {
          if (!e.data) return;
          if (e.data.type === 'update_cart') {
            CFD.state.status = (e.data.items && e.data.items.length) ? 'cart' : 'idle';
            CFD.state.items = e.data.items || [];
            CFD.state.subtotal = e.data.subtotal || 0;
            CFD.state.diskon = e.data.diskon || 0;
            CFD.state.diskonKet = e.data.diskonKet || '';
            CFD.state.total = e.data.total || 0;
            CFD.render();
          } else if (e.data.type === 'sale_success') {
            CFD.state.status = 'success';
            CFD.state.total = e.data.total || 0;
            CFD.state.bayar = e.data.bayar || 0;
            CFD.state.kembali = e.data.kembali || 0;
            CFD.state.saleNo = e.data.saleNo || '';
            CFD.render();
            // Kembali ke idle setelah 10 detik
            setTimeout(() => {
              if (CFD.state.status === 'success') {
                CFD.state.status = 'idle';
                CFD.state.items = [];
                CFD.render();
              }
            }, 10000);
          } else if (e.data.type === 'clear') {
            CFD.state.status = 'idle';
            CFD.state.items = [];
            CFD.render();
          }
        };
      } catch (e) {
        channel = null;
      }
    },

    broadcastCart(data) {
      if (!channel) return;
      try {
        channel.postMessage({
          type: 'update_cart',
          items: data.items,
          subtotal: data.subtotal,
          diskon: data.diskon,
          diskonKet: data.diskonKet,
          total: data.total
        });
      } catch (e) {}
    },

    broadcastSuccess(sale) {
      if (!channel) return;
      try {
        const totalBayar = Util.sum(sale.bayar || [], b => b.nominal);
        channel.postMessage({
          type: 'sale_success',
          total: sale.total,
          bayar: totalBayar,
          kembali: sale.kembali || 0,
          saleNo: sale.no
        });
      } catch (e) {}
    },

    broadcastClear() {
      if (!channel) return;
      try {
        channel.postMessage({ type: 'clear' });
      } catch (e) {}
    },

    viewMount(root) {
      root.innerHTML = '<div class="cfd-root" id="cfd-view" style="height:100%;display:flex;flex-direction:column"></div>';
      CFD.targetEl = root.querySelector('#cfd-view');
      CFD.render();
      return {
        refresh() {
          CFD.render();
        }
      };
    },

    render() {
      const el = CFD.targetEl || document.getElementById('cfd-view');
      if (!el) return;
      const toko = (Store.s && Store.s.toko) ? Store.s.toko : { nama: 'Sikar POS' };
      const s = CFD.state;

      if (s.status === 'success') {
        el.innerHTML =
          '<div style="flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:32px;background:var(--accent-soft);border-radius:var(--r-lg);border:2px solid var(--accent)">' +
          '  <div class="anim-stamp" style="width:72px;height:72px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;margin-bottom:16px">' +
          Util.icon('check', 'ic-2xl') +
          '  </div>' +
          '  <h1 style="font-size:var(--fs-38);letter-spacing:-.03em;color:var(--accent-ink);margin-bottom:8px">Terima Kasih!</h1>' +
          '  <p style="font-size:var(--fs-18);color:var(--ink-2);margin-bottom:24px">Transaksi #' + Util.esc(s.saleNo) + ' telah selesai.</p>' +
          '  <div class="card" style="padding:20px 32px;display:flex;gap:36px;background:var(--panel);box-shadow:var(--sh-2)">' +
          '    <div><div class="small dim" style="text-transform:uppercase">Total Bayar</div><div style="font-size:var(--fs-24);font-weight:750">' + Util.rp(s.total) + '</div></div>' +
          '    <div style="border-left:1px solid var(--line);padding-left:36px"><div class="small dim" style="text-transform:uppercase">Uang Kembalian</div><div style="font-size:var(--fs-30);font-weight:800;color:var(--accent)">' + Util.rp(s.kembali) + '</div></div>' +
          '  </div>' +
          '  <div class="small dim mt-5">' + Util.esc(toko.footer || 'Selamat berbelanja kembali!') + '</div>' +
          '</div>';
        return;
      }

      // Tampilan Berjalan (Idle / Cart)
      el.innerHTML =
        '<div style="height:100%;display:grid;grid-template-columns:minmax(0, 1.4fr) minmax(320px, 1fr);gap:18px;min-height:0">' +
        // Kolom Kiri: Keranjang Berjalan
        '  <div class="card card-flush" style="display:flex;flex-direction:column;height:100%">' +
        '    <div class="card-head" style="padding:14px 18px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between">' +
        '      <div><strong style="font-size:var(--fs-16)">' + Util.esc(toko.nama) + '</strong><div class="small dim">Layar Pelanggan (Customer Display)</div></div>' +
        '      <span class="badge badge-ok">Live Monitor</span>' +
        '    </div>' +
        '    <div style="flex:1 1 auto;overflow-y:auto;padding:12px 18px">' +
        (!s.items.length
          ? '<div class="empty" style="padding:60px 20px">' +
            Util.icon('cart', 'ic-lg') +
            '<strong>Keranjang Belum Terisi</strong><p class="small dim">Barang yang di-scan atau dipilih kasir akan tampil otomatis di sini.</p></div>'
          : '<table class="tbl"><thead><tr><th>Item Belanja</th><th class="right">Qty</th><th class="right">Harga</th><th class="right">Total</th></tr></thead><tbody>' +
            s.items.map(it =>
              '<tr>' +
              '  <td style="font-weight:600">' + Util.esc(it.nama) + '</td>' +
              '  <td class="num">' + it.qty + '</td>' +
              '  <td class="num">' + Util.rp(it.harga) + '</td>' +
              '  <td class="num strong">' + Util.rp((it.harga * it.qty) - (it.diskon || 0)) + '</td>' +
              '</tr>'
            ).join('') +
            '</tbody></table>'
        ) +
        '    </div>' +
        '    <div style="padding:12px 18px;border-top:1px solid var(--line);background:var(--panel-2);display:flex;justify-content:space-between;font-size:var(--fs-13)">' +
        '      <span>Jumlah Item: <strong>' + Util.sum(s.items, x => x.qty) + '</strong></span>' +
        '      <span>Subtotal: <strong>' + Util.rp(s.subtotal) + '</strong></span>' +
        '    </div>' +
        '  </div>' +

        // Kolom Kanan: Total & Promo
        '  <div style="display:flex;flex-direction:column;gap:14px;height:100%">' +
        '    <div class="card" style="padding:24px;background:var(--accent-soft);border:2px solid var(--accent);display:flex;flex-direction:column;justify-content:center">' +
        '      <div class="small dim" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700;color:var(--accent-ink)">Total Tagihan</div>' +
        '      <div style="font-size:var(--fs-38);font-weight:800;letter-spacing:-.03em;color:var(--accent-ink);margin:8px 0">' + Util.rp(s.total) + '</div>' +
        (s.diskon > 0 ? '<div class="badge badge-ok" style="align-self:flex-start">Hemat ' + Util.rp(s.diskon) + (s.diskonKet ? ' (' + Util.esc(s.diskonKet) + ')' : '') + '</div>' : '') +
        '    </div>' +

        (toko.qris
          ? '<div class="card" style="padding:16px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px">' +
            '  <strong style="font-size:var(--fs-13)">Scan QRIS Toko</strong>' +
            '  <img src="' + toko.qris + '" alt="QRIS" style="max-height:160px;max-width:160px;object-fit:contain;border-radius:8px;border:1px solid var(--line)">' +
            '  <span class="small dim">Mendukung BCA, GoPay, OVO, ShopeePay, Dana, dll.</span>' +
            '</div>'
          : '<div class="card" style="padding:16px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px">' +
            '  <svg class="ic" style="width:28px;height:28px;color:var(--accent)"><use href="#i-check"/></svg>' +
            '  <strong>Pembayaran Tunai &amp; Non-Tunai</strong>' +
            '  <p class="small dim">Beritahu kasir jika Anda memiliki kartu member atau ingin split payment.</p>' +
            '</div>'
        ) +

        '    <div class="card" style="margin-top:auto;padding:12px;background:var(--panel-2);font-size:var(--fs-12);color:var(--ink-3);display:flex;align-items:center;gap:8px">' +
        '      <svg class="ic" style="width:16px;height:16px"><use href="#i-display"/></svg>' +
        '      <span>Layar ini otomatis tersinkron langsung dengan kasir.</span>' +
        '    </div>' +
        '  </div>' +
        '</div>';
    }
  };

  global.CFD = CFD;
  global.Views = global.Views || {};
  global.Views.cfd = CFD.viewMount;
})(window);
