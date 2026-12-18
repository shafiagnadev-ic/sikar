/* ============================================================
   commandPalette.js — Global Command Palette (Ctrl+K / Cmd+K)
   ============================================================ */
(function (global) {
  'use strict';

  const CommandPalette = {
    isOpen: false,
    layer: null,
    items: [],
    selectedIdx: 0,

    open() {
      if (CommandPalette.isOpen) return;
      CommandPalette.isOpen = true;

      const node = document.createElement('div');
      node.className = 'modal cmd-modal';
      node.style.width = 'min(580px, calc(100vw - 24px))';
      node.style.maxHeight = '520px';
      node.style.padding = '0';
      node.style.overflow = 'hidden';
      node.setAttribute('role', 'dialog');
      node.setAttribute('aria-modal', 'true');
      node.setAttribute('aria-label', 'Command Palette');

      node.innerHTML =
        '<div class="cmd-top" style="padding:12px 14px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px;background:var(--panel-2)">' +
        '  <svg class="ic" style="color:var(--ink-3);width:20px;height:20px"><use href="#i-search"/></svg>' +
        '  <input id="cmd-input" type="text" placeholder="Ketik menu, produk, atau aksi cepat… (Ctrl+K)" ' +
        '    style="width:100%;border:none;background:transparent;outline:none;font-size:var(--fs-15);color:var(--ink);" autofocus>' +
        '  <kbd style="font-size:11px;padding:3px 6px;border-radius:4px;border:1px solid var(--line-2);background:var(--panel);color:var(--ink-3)">ESC</kbd>' +
        '</div>' +
        '<div id="cmd-list" style="overflow-y:auto;max-height:380px;padding:8px 6px;"></div>' +
        '<div class="cmd-foot" style="padding:8px 14px;border-top:1px solid var(--line);background:var(--panel-2);display:flex;align-items:center;justify-content:space-between;font-size:var(--fs-11);color:var(--ink-3)">' +
        '  <div style="display:flex;gap:12px;align-items:center">' +
        '    <span><kbd style="padding:1px 4px;border:1px solid var(--line-2);border-radius:3px">Panah</kbd> navigasi</span>' +
        '    <span><kbd style="padding:1px 4px;border:1px solid var(--line-2);border-radius:3px">Enter</kbd> pilih</span>' +
        '  </div>' +
        '  <span>Sikar Command</span>' +
        '</div>';

      CommandPalette.layer = Util.openLayer(node, {
        onClose: () => {
          CommandPalette.isOpen = false;
          CommandPalette.layer = null;
        }
      });

      const inp = node.querySelector('#cmd-input');
      const listEl = node.querySelector('#cmd-list');

      inp.addEventListener('input', () => {
        CommandPalette.selectedIdx = 0;
        CommandPalette.renderList(inp.value.trim(), listEl);
      });

      node.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (CommandPalette.items.length) {
            CommandPalette.selectedIdx = (CommandPalette.selectedIdx + 1) % CommandPalette.items.length;
            CommandPalette.updateSelection(listEl);
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (CommandPalette.items.length) {
            CommandPalette.selectedIdx = (CommandPalette.selectedIdx - 1 + CommandPalette.items.length) % CommandPalette.items.length;
            CommandPalette.updateSelection(listEl);
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (CommandPalette.items.length && CommandPalette.items[CommandPalette.selectedIdx]) {
            CommandPalette.execute(CommandPalette.items[CommandPalette.selectedIdx]);
          }
        }
      });

      CommandPalette.renderList('', listEl);
    },

    close() {
      if (CommandPalette.layer) {
        Util.closeLayer(CommandPalette.layer);
      }
    },

    getAllActions() {
      const routes = [
        { id: 'r_dash', cat: 'Menu', title: 'Beranda / Dashboard', icon: 'home', act: () => App.go('dashboard') },
        { id: 'r_kasir', cat: 'Menu', title: 'Kasir (POS Transaksi)', kbd: 'F1', icon: 'cart', act: () => App.go('kasir') },
        { id: 'r_trx', cat: 'Menu', title: 'Riwayat Transaksi', icon: 'receipt', act: () => App.go('transaksi') },
        { id: 'r_prod', cat: 'Menu', title: 'Katalog Produk', icon: 'box', act: () => App.go('produk') },
        { id: 'r_stok', cat: 'Menu', title: 'Persediaan & Stok', icon: 'list', act: () => App.go('stok') },
        { id: 'r_lap', cat: 'Menu', title: 'Laporan & Laba Kotor', icon: 'chart', act: () => App.go('laporan') },
        { id: 'r_shift', cat: 'Menu', title: 'Shift Kasir (Buka / Tutup)', icon: 'wallet', act: () => App.go('shift') },
        { id: 'r_resto', cat: 'Menu', title: 'Dapur & Resep BOM (Mode Resto)', icon: 'utensils', act: () => App.go('resto') },
        { id: 'r_pel', cat: 'Menu', title: 'Pelanggan, Bon & Member Tier', icon: 'award', act: () => App.go('pelanggan') },
        { id: 'r_cfd', cat: 'Menu', title: 'Layar Pelanggan (CFD)', icon: 'display', act: () => App.bukaLayarPelanggan() },
        { id: 'r_set', cat: 'Menu', title: 'Pengaturan & Toko', icon: 'cog', act: () => App.go('pengaturan') },
        { id: 'r_road', cat: 'Menu', title: 'Roadmap Inovasi POS (Fase 2)', icon: 'compass', act: () => App.go('roadmap') }
      ];

      const quicks = [
        { id: 'a_a11y', cat: 'Aksi Cepat', title: 'Buka Mode Aksesibilitas (Kontras / Teks / Suara)', icon: 'a11y', act: () => A11y.dialog() },
        { id: 'a_theme', cat: 'Aksi Cepat', title: 'Ganti Tema (Terang / Gelap)', icon: 'moon', act: () => App.theme('toggle') },
        { id: 'a_cfd', cat: 'Aksi Cepat', title: 'Buka Layar Pelanggan di Tab/Monitor Kedua', icon: 'display', act: () => App.bukaLayarPelanggan() },
        { id: 'a_backup', cat: 'Aksi Cepat', title: 'Unduh Backup Data (.json)', icon: 'dl', act: () => { App.go('pengaturan'); setTimeout(() => { const b = document.querySelector('[data-act="backup"]'); if (b) b.click(); }, 100); } },
        { id: 'a_help', cat: 'Aksi Cepat', title: 'Panduan & Pintasan Keyboard (?)', icon: 'help', act: () => App.panduan() }
      ];

      return [...routes, ...quicks];
    },

    renderList(query, listEl) {
      const q = query.toLowerCase().trim();
      let matches = [];

      const baseActions = CommandPalette.getAllActions();
      if (!q) {
        matches = baseActions;
      } else {
        matches = baseActions.filter(x => (x.title + ' ' + x.cat).toLowerCase().includes(q));

        // Tambahkan pencarian produk
        if (Store.s && Store.s.produk) {
          const prods = Store.cariProduk(q).slice(0, 8);
          prods.forEach(p => {
            matches.push({
              id: 'p_' + p.id,
              cat: 'Produk (' + (p.kategori || 'Katalog') + ')',
              title: p.nama,
              sub: Util.rp(p.harga) + ' · Stok ' + p.stok + ' ' + p.satuan,
              icon: 'box',
              act: () => {
                App.go('kasir');
                setTimeout(() => {
                  if (App.current && App.current.tambahProduk) {
                    App.current.tambahProduk(p.id);
                  }
                }, 100);
              }
            });
          });
        }
      }

      CommandPalette.items = matches;
      if (CommandPalette.selectedIdx >= matches.length) {
        CommandPalette.selectedIdx = Math.max(0, matches.length - 1);
      }

      if (!matches.length) {
        listEl.innerHTML =
          '<div class="empty" style="padding:28px 12px">' +
          '  <strong>Tidak ditemukan</strong>' +
          '  <p>Coba kata kunci lain untuk menu, produk, atau aksi.</p>' +
          '</div>';
        return;
      }

      let curCat = '';
      let html = '';
      matches.forEach((item, idx) => {
        if (item.cat !== curCat) {
          curCat = item.cat;
          html += '<div style="padding:6px 12px 4px;font-size:11px;font-weight:700;color:var(--ink-3);letter-spacing:.05em;text-transform:uppercase">' + Util.esc(curCat) + '</div>';
        }
        const isSel = idx === CommandPalette.selectedIdx;
        html +=
          '<div class="cmd-item ' + (isSel ? 'is-selected' : '') + '" data-idx="' + idx + '" ' +
          '  style="display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:var(--r-sm);cursor:pointer;' +
          (isSel ? 'background:var(--accent-soft);color:var(--accent-ink);font-weight:600;' : 'color:var(--ink);') + '">' +
          '  <svg class="ic" style="width:18px;height:18px;' + (isSel ? 'color:var(--accent);' : 'color:var(--ink-3);') + '"><use href="#i-' + (item.icon || 'right') + '"/></svg>' +
          '  <div style="flex:1 1 auto;min-width:0">' +
          '    <div style="font-size:var(--fs-13);line-height:1.2">' + Util.esc(item.title) + '</div>' +
          (item.sub ? '    <div style="font-size:var(--fs-11);color:var(--ink-3);margin-top:2px">' + Util.esc(item.sub) + '</div>' : '') +
          '  </div>' +
          (item.kbd ? '  <kbd style="font-size:11px;padding:2px 5px;border-radius:4px;border:1px solid var(--line);background:var(--panel)">' + Util.esc(item.kbd) + '</kbd>' : '') +
          '</div>';
      });

      listEl.innerHTML = html;

      listEl.querySelectorAll('.cmd-item').forEach(el => {
        el.addEventListener('click', () => {
          const idx = Number(el.dataset.idx);
          if (CommandPalette.items[idx]) {
            CommandPalette.execute(CommandPalette.items[idx]);
          }
        });
        el.addEventListener('mouseenter', () => {
          CommandPalette.selectedIdx = Number(el.dataset.idx);
          CommandPalette.updateSelection(listEl);
        });
      });
    },

    updateSelection(listEl) {
      listEl.querySelectorAll('.cmd-item').forEach((el, idx) => {
        const isSel = idx === CommandPalette.selectedIdx;
        el.classList.toggle('is-selected', isSel);
        el.style.background = isSel ? 'var(--accent-soft)' : 'transparent';
        el.style.color = isSel ? 'var(--accent-ink)' : 'var(--ink)';
        el.style.fontWeight = isSel ? '600' : 'normal';
        const ic = el.querySelector('.ic');
        if (ic) ic.style.color = isSel ? 'var(--accent)' : 'var(--ink-3)';
        if (isSel) {
          el.scrollIntoView({ block: 'nearest' });
        }
      });
    },

    execute(item) {
      CommandPalette.close();
      if (item && typeof item.act === 'function') {
        item.act();
      }
    }
  };

  // Keyboard shortcut Ctrl+K / Cmd+K global
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      if (CommandPalette.isOpen) {
        CommandPalette.close();
      } else {
        CommandPalette.open();
      }
    }
  });

  global.CommandPalette = CommandPalette;
})(window);
