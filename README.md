# CetakPesan
Sistem Informasi Pemesanan Jasa Percetakan Terintegrasi Berbasis Web Service untuk Mendukung Pengendalian Versi Desain Produksi.

Proyek Akhir Web Service Engineering - Najib Rabbani Syarif (240104040058), TI24B, absen 07b. Dosen: Muhayat, M.IT.

## Kebutuhan
Node.js 22.13 atau lebih baru (basis data memakai `node:sqlite` bawaan Node; pesan "ExperimentalWarning: SQLite" boleh diabaikan).

## Instalasi dan menjalankan
    cd backend
    npm ci
    copy .env.example .env      (Linux/Mac: cp .env.example .env)
    npm start
Buka http://localhost:3000. Satu perintah menjalankan backend (/api) sekaligus frontend.

## Variabel lingkungan (backend/.env)
| Nama | Keterangan |
|---|---|
| PORT | Port server, bawaan 3000 |
| JWT_SECRET | Kunci rahasia token, isi teks acak panjang |
| DB_FILE | Lokasi basis data, bawaan ../database/cetakpesan.db |

## Data awal
Basis data dan data simulasi dibuat otomatis saat pertama dijalankan. Untuk mengembalikan kondisi awal: matikan server, lalu `npm run reset`.

## Akun simulasi
| Username | Kata sandi | Peran |
|---|---|---|
| operator | operator123 | operator |
| pelanggan | pelanggan123 | pelanggan |
| pelanggan2 | pelanggan123 | pelanggan |

## Pengujian
`npm test` (otomatis), koleksi Postman dan lembar uji ada di folder `testing/`.

## Modul
1. Spesifikasi (CRUD + arsip)  2. Desain berversi (CRUD)  3. Persetujuan  4. Produksi  5. Riwayat revisi  6. Serah terima

## Keterbatasan
- Berkas desain tidak diunggah; yang disimpan nama berkas dan tautannya.
- Berjalan lokal (HTTP). Untuk publik wajib HTTPS.
- Belum ada registrasi akun dan pembayaran.

## Sumber kode dan penggunaan AI
Kode awal, dokumentasi, dan skenario uji dibuat dengan bantuan AI (Claude, Anthropic). Pustaka: express, helmet, morgan, bcryptjs, jsonwebtoken, express-rate-limit, dotenv.

Bagian yang saya ubah dan cara saya memeriksanya (isi sendiri):
-
