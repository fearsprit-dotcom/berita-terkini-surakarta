# Berita Terkini Surakarta

Agregator berita kota Solo. Situs statis (HTML, CSS, JS) yang membaca `data/news.json`.

## Cara kerja
- `scripts/fetch_news.py` mengambil judul dari Google News RSS memakai kata kunci di `sources.json` dan `places.json`, lalu menyaring, mengelompokkan, dan menulis `data/news.json` dan `data/news.js`.
- `.github/workflows/update.yml` menjalankan skrip itu tiap 30 menit.
- Halaman hanya menampilkan judul, media, dan jam. Isi berita ada di media asal.

## Menjalankan lokal
    python3 scripts/fetch_news.py
    python3 -m http.server 8000

Buka http://localhost:8000
