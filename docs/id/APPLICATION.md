# Dokumentasi Aplikasi Nevatal

## Gambaran Umum
Nevatal adalah platform alat AI sumber terbuka dengan frontend React dan backend Django. Mendukung OpenAI, Google Gemini, dan OpenRouter.

## Bahasa yang Didukung
English, 简体中文, 日本語, हिन्दी, Bahasa Indonesia, Español, dan Русский.

## Internasionalisasi
- Menggunakan `i18next` dan `react-i18next`
- Terjemahan disimpan per namespace di `src/locales/<locale>/`
- `en` adalah bahasa bawaan dan fallback
- Pilihan bahasa disimpan di browser dan sesi backend

## URL Lokal
Halaman lokal menggunakan awalan `/id/`. Saat bahasa diganti, halaman setara tetap dipertahankan.

## SEO
Setiap halaman memiliki judul, deskripsi, canonical URL, dan hreflang lokal. Sitemap mencakup halaman statis yang dapat diindeks.

## Pedoman Terjemahan
- Jangan terjemahkan kode, enum, field API, URL, dan field database
- Pertahankan placeholder interpolasi
- Jangan menerjemahkan konten buatan pengguna secara otomatis
- Jangan menandai terjemahan tanpa peninjauan sebagai reviewed

## Validasi
Jalankan `npm --prefix hub run i18n:check` untuk memeriksa kunci, nilai kosong, dan placeholder.
