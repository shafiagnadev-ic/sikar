/* ============================================================
   a11y.js — Mode Aksesibilitas Terpusat & Audio Feedback
   ============================================================ */
(function (global) {
  'use strict';

  let audioCtx = null;

  const A11y = {
    state: {
      contrast: 'normal',   // 'normal' | 'high'
      fontSize: 'normal',   // 'normal' | 'large' | 'xlarge'
      reducedMotion: false, // boolean
      sound: true           // boolean
    },

    init() {
      // Muat preferensi dari localStorage atau store
      try {
        const raw = localStorage.getItem('sikar.a11y');
        if (raw) Object.assign(A11y.state, JSON.parse(raw));
      } catch (e) {}

      A11y.apply();
    },

    apply() {
      const doc = document.documentElement;
      // Kontras
      if (A11y.state.contrast === 'high') {
        doc.setAttribute('data-a11y-contrast', 'high');
      } else {
        doc.removeAttribute('data-a11y-contrast');
      }

      // Font size
      if (A11y.state.fontSize && A11y.state.fontSize !== 'normal') {
        doc.setAttribute('data-a11y-font', A11y.state.fontSize);
      } else {
        doc.removeAttribute('data-a11y-font');
      }

      // Reduced motion
      if (A11y.state.reducedMotion) {
        doc.setAttribute('data-a11y-motion', 'reduced');
      } else {
        doc.removeAttribute('data-a11y-motion');
      }

      try {
        localStorage.setItem('sikar.a11y', JSON.stringify(A11y.state));
      } catch (e) {}
    },

    beep(type) {
      if (!A11y.state.sound) return;
      try {
        if (!audioCtx) {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          if (AudioContext) audioCtx = new AudioContext();
        }
        if (!audioCtx) return;
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        const now = audioCtx.currentTime;
        if (type === 'success' || type === 'jual') {
          // Double chime (melodi sukses)
          osc.frequency.setValueAtTime(587.33, now); // D5
          osc.frequency.setValueAtTime(880, now + 0.08); // A5
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.start(now);
          osc.stop(now + 0.28);
        } else if (type === 'scan' || type === 'add') {
          // Crisp high click
          osc.frequency.setValueAtTime(1046.5, now); // C6
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.start(now);
          osc.stop(now + 0.09);
        } else if (type === 'warn' || type === 'err') {
          // Low alert tone
          osc.frequency.setValueAtTime(220, now); // A3
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
          osc.start(now);
          osc.stop(now + 0.22);
        }
      } catch (e) {
        // AudioContext tidak diizinkan atau dinonaktifkan browser
      }
    },

    dialog() {
      const s = A11y.state;
      const body =
        '<div class="col" style="gap:16px">' +
        // Kontras
        '<div class="set-row">' +
        '  <div class="txt"><strong>Mode Kontras Tinggi</strong><span>Garis pembatas lebih tegas dan teks ekstra pekat untuk kemudahan membaca.</span></div>' +
        '  <label class="switch"><input type="checkbox" id="a11y-contrast"' + (s.contrast === 'high' ? ' checked' : '') + '><span class="switch-track"></span></label>' +
        '</div>' +
        // Ukuran Teks
        '<div class="set-row">' +
        '  <div class="txt"><strong>Ukuran Teks Layar</strong><span>Perbesar teks dan elemen tombol secara menyeluruh.</span></div>' +
        '  <select id="a11y-font" class="select" style="width:130px">' +
        '    <option value="normal"' + (s.fontSize === 'normal' ? ' selected' : '') + '>Normal (100%)</option>' +
        '    <option value="large"' + (s.fontSize === 'large' ? ' selected' : '') + '>Besar (115%)</option>' +
        '    <option value="xlarge"' + (s.fontSize === 'xlarge' ? ' selected' : '') + '>Sangat Besar (130%)</option>' +
        '  </select>' +
        '</div>' +
        // Animasi
        '<div class="set-row">' +
        '  <div class="txt"><strong>Kurangi Gerakan (Reduced Motion)</strong><span>Matikan transisi dan animasi gerak untuk kenyamanan mata & sensitivitas vestibular.</span></div>' +
        '  <label class="switch"><input type="checkbox" id="a11y-motion"' + (s.reducedMotion ? ' checked' : '') + '><span class="switch-track"></span></label>' +
        '</div>' +
        // Suara
        '<div class="set-row">' +
        '  <div class="txt"><strong>Suara Feedback Kasir</strong><span>Nada konfirmasi lembut saat scan barcode, klik tombol, atau transaksi lunas.</span></div>' +
        '  <label class="switch"><input type="checkbox" id="a11y-sound"' + (s.sound ? ' checked' : '') + '><span class="switch-track"></span></label>' +
        '</div>' +
        '<div class="alert-strip info">' + Util.icon('help') +
        '  <span class="grow">Pengaturan aksesibilitas berlaku langsung dan disimpan otomatis di browser ini.</span>' +
        '</div>' +
        '</div>';

      Util.modal({
        title: 'Pusat Aksesibilitas',
        sub: 'Penyesuaian visual, teks, dan audio untuk semua pengguna.',
        body,
        actions: [
          {
            label: 'Tutup',
            class: 'btn-primary',
            onClick: (node, close) => {
              close();
            }
          }
        ],
        onMount: (node) => {
          const cBox = node.querySelector('#a11y-contrast');
          const fSel = node.querySelector('#a11y-font');
          const mBox = node.querySelector('#a11y-motion');
          const sBox = node.querySelector('#a11y-sound');

          cBox.addEventListener('change', () => {
            A11y.state.contrast = cBox.checked ? 'high' : 'normal';
            A11y.apply();
          });
          fSel.addEventListener('change', () => {
            A11y.state.fontSize = fSel.value;
            A11y.apply();
          });
          mBox.addEventListener('change', () => {
            A11y.state.reducedMotion = mBox.checked;
            A11y.apply();
          });
          sBox.addEventListener('change', () => {
            A11y.state.sound = sBox.checked;
            if (sBox.checked) A11y.beep('scan');
            A11y.apply();
          });
        }
      });
    }
  };

  global.A11y = A11y;
  A11y.init();
})(window);
