/* ============================================================
   views/resto.js — Mode Usaha Resto/Kafe (BOM Resep & Tiket Dapur KOT)
   ============================================================ */
(function (global) {
  'use strict';

  let W = null;
  let tab = 'tiket'; // 'tiket' | 'resep'

  function mount(root) {
    root.innerHTML =
      '<div class="view-anim" id="v-resto">' +
      '<div class="view-head"><div class="vh-text"><h1>Mode Usaha: Resto &amp; Kafe</h1>' +
      '<p>Resep &amp; BOM (Bill of Materials) bahan baku otomatis mengurangi stok saat transaksi, serta tiket produksi dapur (KOT).</p></div>' +
      '<div class="view-actions" id="resto-actions"></div></div>' +
      '<div class="tabs">' +
      '<button class="tab ' + (tab === 'tiket' ? 'is-active' : '') + '" data-tab="tiket">Tiket Dapur (KOT)</button>' +
      '<button class="tab ' + (tab === 'resep' ? 'is-active' : '') + '" data-tab="resep">Resep &amp; BOM Bahan</button>' +
      '</div>' +
      '<div id="resto-body"></div></div>';

    W = root.querySelector('#v-resto');

    W.addEventListener('click', e => {
      const t = e.target.closest('[data-act]');
      if (!t) return;
      const act = t.dataset.act;
      if (act === 'tab') { tab = t.dataset.tab; render(); }
      else if (act === 'tambah-resep') formResep();
      else if (act === 'hapus-resep') hapusResep(t.dataset.id);
      else if (act === 'status-kot') ubahStatusTiket(t.dataset.id, t.dataset.status);
      else if (act === 'cetak-kot') cetakTiket(t.dataset.id);
    });

    render();
    return { refresh() { render(); } };
  }

  function render() {
    W.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('is-active', b.dataset.tab === tab));
    if (tab === 'tiket') renderTiket();
    else renderResep();
  }

  /* ---------------- 1. TIKET DAPUR (KOT) ---------------- */
  function renderTiket() {
    const list = (Store.s.dapurTiket || []).slice().reverse();
    const antre = list.filter(x => x.status === 'antre').length;
    const masak = list.filter(x => x.status === 'dimasak').length;

    W.querySelector('#resto-actions').innerHTML =
      '<div class="row row-tight">' +
      '<span class="badge badge-warn">' + antre + ' Antre</span>' +
      '<span class="badge badge-ok">' + masak + ' Dimasak</span>' +
      '</div>';

    if (!list.length) {
      W.querySelector('#resto-body').innerHTML =
        '<div class="empty">' + Util.icon('utensils') +
        '<strong>Belum ada tiket dapur</strong>' +
        '<p>Tiket pesanan otomatis dibuat saat transaksi menu makanan/minuman atau menu yang memiliki resep di kasir.</p></div>';
      return;
    }

    W.querySelector('#resto-body').innerHTML =
      '<div class="kot-board">' +
      list.map(k => {
        const statusMap = {
          antre: '<span class="badge badge-warn">Antre</span>',
          dimasak: '<span class="badge badge-ok">Sedang Dimasak</span>',
          selesai: '<span class="badge">Selesai</span>'
        };
        return '<div class="kot-card" data-status="' + k.status + '">' +
          '<div class="kot-head">' +
          '<div><strong style="font-size:var(--fs-15)">' + Util.esc(k.no) + '</strong>' +
          '<div class="tiny muted">' + Util.fmtTime(k.at) + ' · Kasir: ' + Util.esc(k.kasir || 'Kasir') + '</div></div>' +
          (statusMap[k.status] || k.status) +
          '</div>' +
          '<div class="kot-items">' +
          (k.items || []).map(it =>
            '<div class="kot-item"><b>' + it.qty + '× ' + Util.esc(it.nama) + '</b>' +
            (it.catatan ? '<span class="tiny muted">(' + Util.esc(it.catatan) + ')</span>' : '') +
            '</div>'
          ).join('') +
          '</div>' +
          '<div class="row row-between mt-2 pt-2" style="border-top:1px solid var(--line);gap:6px">' +
          '<button class="btn btn-sm btn-ghost" data-act="cetak-kot" data-id="' + k.id + '">' + Util.icon('printer') + ' Cetak KOT</button>' +
          (k.status === 'antre' ? '<button class="btn btn-sm btn-primary" data-act="status-kot" data-id="' + k.id + '" data-status="dimasak">Mulai Masak</button>' : '') +
          (k.status === 'dimasak' ? '<button class="btn btn-sm btn-primary" data-act="status-kot" data-id="' + k.id + '" data-status="selesai">Tandai Selesai</button>' : '') +
          (k.status === 'selesai' ? '<span class="tiny muted">Pesanan Selesai</span>' : '') +
          '</div></div>';
      }).join('') +
      '</div>';
  }

  function ubahStatusTiket(id, status) {
    const k = (Store.s.dapurTiket || []).find(x => x.id === id);
    if (!k) return;
    k.status = status;
    Store.save('dapur');
    if (global.A11y) A11y.beep('success');
    render();
  }

  function cetakTiket(id) {
    const k = (Store.s.dapurTiket || []).find(x => x.id === id);
    if (!k) return;
    const body =
      '<div style="font-family:monospace;padding:12px;background:#fff;color:#000;border-radius:8px;max-width:280px;margin:0 auto">' +
      '<div style="text-align:center;font-weight:bold;font-size:16px;border-bottom:1px solid #000;padding-bottom:6px">TIKET DAPUR (KOT)</div>' +
      '<div style="font-size:12px;margin-top:6px">No: ' + Util.esc(k.no) + '</div>' +
      '<div style="font-size:12px">Waktu: ' + Util.fmtTime(k.at) + '</div>' +
      '<div style="font-size:12px">Kasir: ' + Util.esc(k.kasir || 'Kasir') + '</div>' +
      '<div style="border-top:1px dashed #000;margin:8px 0"></div>' +
      '<div style="font-size:14px;font-weight:bold">' +
      (k.items || []).map(it => '<div>' + it.qty + '× ' + Util.esc(it.nama) + '</div>').join('') +
      '</div>' +
      '<div style="border-top:1px dashed #000;margin:8px 0"></div>' +
      '<div style="text-align:center;font-size:11px">--- SIAPKAN PESANAN ---</div>' +
      '</div>';

    Util.modal({
      title: 'Tiket Dapur ' + k.no,
      narrow: true,
      body,
      actions: [
        { label: 'Tutup', class: 'btn-ghost' },
        { label: 'Cetak Sekarang', class: 'btn-primary', icon: 'printer', onClick: () => window.print() }
      ]
    });
  }

  /* ---------------- 2. RESEP & BOM BAHAN BAKU ---------------- */
  function renderResep() {
    const list = Store.s.resep || [];
    W.querySelector('#resto-actions').innerHTML =
      '<button class="btn btn-primary" data-act="tambah-resep">' + Util.icon('plus') + ' Tambah Resep Menu</button>';

    if (!list.length) {
      W.querySelector('#resto-body').innerHTML =
        '<div class="empty">' + Util.icon('utensils') +
        '<strong>Belum ada resep BOM</strong>' +
        '<p>Hubungkan produk menu matang dengan bahan baku mentah agar stok bahan terpotong otomatis saat checkout.</p></div>';
      return;
    }

    W.querySelector('#resto-body').innerHTML =
      '<div class="table-wrap"><table class="table"><thead><tr>' +
      '<th>Menu Jadi</th><th>Bahan Baku (BOM)</th><th>Harga Jual Menu</th><th>Aksi</th>' +
      '</tr></thead><tbody>' +
      list.map((r, idx) => {
        const menuP = Store.p(r.menuPid);
        return '<tr>' +
          '<td><b>' + Util.esc(menuP ? menuP.nama : (r.nama || 'Menu')) + '</b>' +
          (menuP ? '<div class="tiny muted">Stok siap saji: ' + menuP.stok + '</div>' : '') + '</td>' +
          '<td><ul style="margin:0;padding-left:16px;font-size:var(--fs-13)">' +
          (r.bahan || []).map(b => {
            const bp = Store.p(b.pid);
            return '<li>' + Util.esc(b.nama || (bp ? bp.nama : 'Bahan')) + ': ' +
              '<b>' + b.qty + ' ' + (b.satuan || 'pcs') + '</b> ' +
              (bp ? '<span class="tiny muted">(sisa stok ' + bp.stok + ')</span>' : '') + '</li>';
          }).join('') +
          '</ul></td>' +
          '<td>' + (menuP ? Util.rp(menuP.harga) : '—') + '</td>' +
          '<td><button class="btn-icon" data-act="hapus-resep" data-id="' + r.id + '" title="Hapus Resep">' + Util.icon('trash') + '</button></td>' +
          '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  function formResep() {
    const prods = Store.s.produk.filter(p => p.aktif !== false);
    if (prods.length < 2) {
      Util.toast('Dibutuhkan minimal 2 produk (1 menu dan 1 bahan baku)', 'warn');
      return;
    }

    let barisBahan = [
      { pid: prods[1].id, qty: 1, satuan: 'porsi' }
    ];

    function renderModalRows(node) {
      const el = node.querySelector('#resep-rows');
      if (!el) return;
      el.innerHTML = barisBahan.map((bh, i) =>
        '<div class="row row-tight mb-2" data-row="' + i + '">' +
        '<select class="select grow" data-bpid="' + i + '">' +
        prods.map(p => '<option value="' + p.id + '"' + (p.id === bh.pid ? ' selected' : '') + '>' + Util.esc(p.nama) + ' (stok ' + p.stok + ')</option>').join('') +
        '</select>' +
        '<input class="input num" style="width:70px" data-bqty="' + i + '" value="' + bh.qty + '" inputmode="numeric" placeholder="Qty">' +
        '<input class="input" style="width:80px" data-bsat="' + i + '" value="' + Util.esc(bh.satuan || 'pcs') + '" placeholder="Satuan">' +
        (barisBahan.length > 1 ? '<button class="btn-icon" data-bdel="' + i + '" title="Hapus bahan" aria-label="Hapus bahan">' + Util.icon('x') + '</button>' : '') +
        '</div>'
      ).join('');

      el.querySelectorAll('[data-bpid]').forEach(sel => sel.addEventListener('change', e => {
        barisBahan[Number(e.target.dataset.bpid)].pid = e.target.value;
      }));
      el.querySelectorAll('[data-bqty]').forEach(inp => inp.addEventListener('input', e => {
        barisBahan[Number(e.target.dataset.bqty)].qty = Util.parseNum(e.target.value) || 1;
      }));
      el.querySelectorAll('[data-bsat]').forEach(inp => inp.addEventListener('input', e => {
        barisBahan[Number(e.target.dataset.bsat)].satuan = e.target.value.trim() || 'pcs';
      }));
      el.querySelectorAll('[data-bdel]').forEach(btn => btn.addEventListener('click', e => {
        barisBahan.splice(Number(e.target.dataset.bdel), 1);
        renderModalRows(node);
      }));
    }

    Util.modal({
      title: 'Buat Resep / BOM Bahan Baku',
      sub: 'Tiap transaksi menu ini di kasir akan otomatis mengurangi stok bahan mentahnya.',
      body:
        '<div class="field mb-3"><label class="label">Pilih Produk Menu (Hasil Jadi)</label>' +
        '<select id="r-menu-pid" class="select grow">' +
        prods.map(p => '<option value="' + p.id + '">' + Util.esc(p.nama) + ' (' + Util.rp(p.harga) + ')</option>').join('') +
        '</select></div>' +
        '<div class="field"><label class="label">Bahan Baku Mentah Yang Dipakai Per Porsi</label>' +
        '<div id="resep-rows"></div>' +
        '<button class="btn btn-sm btn-soft mt-2" id="btn-add-bahan">+ Tambah Bahan Baku</button>' +
        '</div>',
      actions: [
        { label: 'Batal', class: 'btn-ghost' },
        {
          label: 'Simpan Resep', class: 'btn-primary', icon: 'check', onClick: (node, close) => {
            const menuPid = node.querySelector('#r-menu-pid').value;
            const menuP = Store.p(menuPid);
            Store.s.resep = Store.s.resep || [];
            // replace if exists
            Store.s.resep = Store.s.resep.filter(x => x.menuPid !== menuPid);
            Store.s.resep.push({
              id: Util.uid('rsp'),
              menuPid,
              nama: 'Resep ' + (menuP ? menuP.nama : ''),
              bahan: barisBahan.map(b => {
                const bp = Store.p(b.pid);
                return {
                  pid: b.pid,
                  nama: bp ? bp.nama : 'Bahan',
                  qty: Number(b.qty) || 1,
                  satuan: b.satuan || 'pcs'
                };
              })
            });
            Store.save('resep');
            render();
            close();
            Util.toast('Resep berhasil disimpan', 'ok');
          }
        }
      ],
      onMount: (node) => {
        renderModalRows(node);
        node.querySelector('#btn-add-bahan').addEventListener('click', () => {
          barisBahan.push({ pid: prods[0].id, qty: 1, satuan: 'pcs' });
          renderModalRows(node);
        });
      }
    });
  }

  function hapusResep(id) {
    Store.s.resep = (Store.s.resep || []).filter(x => x.id !== id);
    Store.save('resep');
    render();
    Util.toast('Resep dihapus', 'ok');
  }

  global.Views = global.Views || {};
  global.Views.resto = mount;
})(window);
