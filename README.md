# Panggungku — Versi Publik Statis

Website sewa panggung versi statis (HTML + CSS + JavaScript murni, tanpa build step)
untuk dideploy ke alamat gratis Render (`*.onrender.com`). Bahasa UI: Indonesia.

## File

| File | Isi |
| --- | --- |
| `index.html` | Kerangka halaman |
| `styles.css` | Tampilan responsif (nyaman di HP 360–430px) |
| `app.js` | Seluruh logika: auth, katalog, pemesanan, pembayaran demo, dashboard, kalender |
| `render.yaml` | Blueprint Render Static Site (service `panggungku`, publish path root) |
| `README.md` | Dokumen ini |

## Fitur

- **Login & Register** customer/vendor, plus akun demo customer/vendor/admin satu ketuk.
- **Dashboard Customer** dengan ringkasan pesanan.
- **Pencarian & Filter Panggung**: kata kunci, kategori, kota, harga maksimum, kapasitas minimal, urutan.
- **Detail Panggung** dengan kalender ketersediaan (tersedia / terpesan / diblokir vendor).
- **Form Pemesanan** dengan add-on (sound, lighting, dekorasi, dokumentasi, genset, kursi).
- **Pembayaran** DP 30% atau lunas via QRIS, e-wallet, Virtual Account, kartu, transfer bank.
- **Tracking Pesanan** 6 tahapan: Pesanan dibuat → Menunggu pembayaran → Terkonfirmasi →
  Persiapan vendor → Acara berlangsung → Selesai.
- **Dashboard Vendor**: statistik, pesanan masuk, majukan status pesanan.
- **Dashboard Admin**: statistik, persetujuan panggung baru, daftar pengguna, pesanan terbaru.
- **Kelola Panggung**: tambah / ubah / aktifkan-nonaktifkan / hapus.
  Panggung baru dari vendor berstatus *menunggu persetujuan* sampai disetujui admin.
- **Kalender Jadwal** dengan blokir tanggal oleh vendor.
- **Alur Sistem** untuk tiga peran (customer, vendor, admin).
- Katalog awal **12 panggung contoh** di Yogyakarta, Jakarta, Surabaya, Bandung,
  Semarang, Solo, Malang, dan Denpasar.

## Akun demo

Tombol demo di halaman login, atau manual (kata sandi semua: `demo123`):

- Customer: `customer@panggungku.id`
- Vendor: `vendor@panggungku.id` (Jogja Stage Pro)
- Admin: `admin@panggungku.id`

## Membuka secara lokal

Cara paling gampang: buka `index.html` langsung di browser.

Atau jalankan server statis kecil dari folder ini, contoh:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Deploy ke Render dari repo GitHub (alamat gratis)

1. Buat repo GitHub publik, misalnya `Panggungku`, lalu unggah **isi folder ini ke root repo**
   (`index.html`, `styles.css`, `app.js`, `render.yaml`, `README.md` berada di root, bukan di subfolder).
2. Buka [dashboard.render.com](https://dashboard.render.com) dan login (bisa pakai akun GitHub).
3. Klik **New +** → **Blueprint**, hubungkan akun GitHub bila diminta, lalu pilih repo `Panggungku`.
   Render membaca `render.yaml` dan membuat Static Site bernama `panggungku`.
   - Alternatif manual: **New +** → **Static Site** → pilih repo → Name: `panggungku`,
     Branch: `main`, Build Command: kosongkan / `echo ok`, Publish Directory: `.`
4. Klik **Apply / Create Static Site** dan tunggu deploy selesai.
5. Alamat gratisnya berbentuk `https://panggungku.onrender.com`
   (bila nama itu sudah dipakai orang lain, Render menambahkan akhiran acak;
   nama service bisa diganti di Settings).
6. Setiap push baru ke branch `main` akan otomatis dideploy ulang oleh Render.
   Setelah mengubah `app.js`/`styles.css`, naikkan versi di `index.html`
   (`app.js?v=2`, dst.) supaya browser pengunjung tidak memakai cache lama.

Catatan: Static Site Render gratis tidak "tidur" seperti web service gratis,
jadi halaman langsung terbuka. Domain berbayar (mis. `panggungku.id`) bisa
disambungkan belakangan lewat menu **Settings → Custom Domains** di Render.

## Batasan demo vs asli (penting)

Versi ini adalah **demo publik statis**, bukan sistem produksi:

- Akun, katalog, pesanan, dan pembayaran tersimpan di **localStorage browser masing-masing**.
  Data tidak tersinkron antar-perangkat/antar-pengunjung, dan hilang bila data browser dibersihkan.
- Kata sandi demo tersimpan apa adanya di browser — jangan pakai kata sandi asli saat register.
- Pembayaran hanya **tercatat di sistem**; belum terhubung ke payment gateway asli
  (tidak ada uang yang berpindah, QRIS/e-wallet/VA hanya pilihan tampilan).
- Katalog 12 panggung adalah data contoh; vendor/admin bisa mengubahnya dari halaman Kelola Panggung,
  tetapi perubahan hanya berlaku di browser yang sama.

Untuk menjadi produk asli, langkah berikutnya: backend + database
(mis. Supabase), autentikasi server, dan payment gateway (mis. Midtrans).
