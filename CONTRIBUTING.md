# Panduan Kontribusi

Terima kasih sudah tertarik membantu Sikar. Proyek ini sengaja dibuat sederhana: **tanpa build step, tanpa framework, dan tanpa dependensi eksternal**.

## Sebelum mulai

- Pastikan perubahan bisa dijalankan langsung dari `index.html` (klik dua kali) atau lewat server statis sederhana.
- Jangan menambahkan pustaka/CDN pihak ketiga tanpa diskusi di issue terlebih dahulu.
- Semua ikon memakai sprite SVG di `index.html`. Hindari emoji dan karakter simbol sebagai ikon di UI.
- Ikuti gaya kode yang sudah ada: IIFE, `'use strict'`, tanpa semicolon yang berlebihan, dan komentar berbahasa Indonesia.

## Menjalankan secara lokal

```bash
python -m http.server 8099
# lalu buka http://127.0.0.1:8099
```

## Alur kontribusi

1. Fork repositori dan buat branch baru: `git checkout -b fitur/nama-singkat`.
2. Lakukan perubahan dengan cakupan yang fokus.
3. Uji layar yang terdampak di desktop dan mobile, termasuk tema terang dan gelap.
4. Pastikan tidak ada error di konsol browser.
5. Commit dengan pesan yang jelas, lalu buka pull request.

## Melaporkan bug

Sertakan langkah reproduksi, hasil yang diharapkan, hasil yang terjadi, serta browser dan ukuran layar. Jika menyangkut data, sertakan cuplikan backup JSON yang sudah disensor.
