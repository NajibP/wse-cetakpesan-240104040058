# Panduan langkah dan screenshot
Pakai Windows: tombol screenshot Win+Shift+S. Simpan dengan nama yang tertulis (mis. S01.png) ke `testing\bukti\`.

## A. Persiapan
1. Ekstrak ZIP ke `C:\Users\lenovo\Proyek_Pratikum_UAS_WSE\`.
2. Buka folder `CetakPesan` di VS Code, lalu buka Terminal.
3. `node -v` harus 22.13 atau lebih baru. 📸 S01
4. `cd backend` lalu `npm ci` (jika PowerShell menolak "running scripts is disabled", pakai `npm.cmd ci`). 📸 S02
5. `copy .env.example .env`, buka `.env`, isi `JWT_SECRET=` dengan teks acak minimal 32 karakter. Jangan screenshot isinya.
6. `npm test` -> semua pass. 📸 S03
7. `npm start` -> "CetakPesan berjalan di http://localhost:3000". 📸 S04

## B. Uji API di Postman (lakukan DULU, saat data masih awal)
1. Postman > Import > `testing\CetakPesan.postman_collection.json`. 📸 S05
2. Jalankan satu per satu dari atas ke bawah. "A00 Login operator" wajib dijalankan (persiapan token).
3. Tiap A01-A12: screenshot yang memperlihatkan metode, URL, body, status, waktu, dan hasil di tab Test Results. 📸 A01.png ... A12.png
   - Sukses: A01, A03, A05, A07, A08, A11
   - Ditolak (memang harus): A02, A04, A06, A09, A10, A12
   - Di tab Headers, tutupi nilai token.
4. Kirim "A03" 5 kali, catat waktunya di lembar uji. 📸 W01 (kali ke-5)
A11 hanya berhasil sekali. Untuk mengulang: Ctrl+C, `npm run reset`, `npm start`, mulai dari A01.

## C. Uji antarmuka
Kembalikan data dulu: Ctrl+C, `npm run reset`, `npm start`. Buka http://localhost:3000.
Pakai jendela biasa untuk pelanggan dan jendela Incognito untuk operator.
Kerjakan BERURUTAN karena tiap langkah memakai data langkah sebelumnya. Ambil screenshot saat pesan sukses/galat masih terlihat (4 detik).

| Foto | Akun | Lakukan | Yang harus terlihat |
|---|---|---|---|
| T01 | pelanggan | Login pelanggan / pelanggan123 | Dashboard |
| T02 | - | Logout, login sandi salah | Pesan ditolak |
| T03 | - | Klik Masuk dengan kolom kosong | Kolom merah |
| T04 | - | Ketik alamat http://localhost:3000/#produksi | Halaman login |
| T05 | pelanggan | Login, Spesifikasi > + Spesifikasi: Poster Acara, Poster, A3, Art paper, 3 | Data tersimpan |
| T06 | pelanggan | Tambah lagi tanpa judul | Galat judul wajib |
| T07 | pelanggan | Batal, tekan F5 | Data masih ada |
| T08 | pelanggan | Ubah judul: Poster Acara HUT | Judul baru |
| T09 | pelanggan | Cari "Poster", Terapkan | Hanya Poster |
| T10 | pelanggan | Kosongkan cari, buat "Uji Hapus", klik Hapus | Foto konfirmasi (T10a) dan hasil (T10b) |
| T11 | pelanggan | Desain > + Versi desain, pilih Poster, nama poster_v1.pdf | Status draf |
| T12 | pelanggan | + Versi desain, nama kosong | Galat |
| T13 | pelanggan | Batal, klik Ajukan pada Poster v1 | Status diajukan |
| T14 | operator | Desain > Periksa Poster v1: Perlu revisi, catatan kosong | Galat |
| T15 | operator | Isi catatan "Warna terlalu gelap" | Status revisi (juga foto menu Persetujuan) |
| T16 | pelanggan lalu operator | Unggah poster_v2.pdf, Ajukan; operator (F5) Periksa: Layak cetak | Status layak |
| T17 | pelanggan | F5, Jadikan final | Status disetujui |
| T18 | pelanggan | Spesifikasi > Ubah Poster > Simpan | Galat terkunci |
| T19 | operator | Desain (F5) > Masuk produksi; buka menu Produksi | Status antre |
| T20 | pelanggan | Desain > + Versi desain untuk Poster, poster_v3.pdf | Galat sudah produksi |
| T21 | operator | Produksi: Tandai diproses, Tandai selesai, Serah terima tanpa nama | Galat penerima |
| T22 | operator | Isi penerima "Pelanggan Satu" | Menu Serah terima berisi data |
| T23 | pelanggan | Riwayat revisi: filter hari ini (T23a), lalu "dari" = besok (T23b) | Ada data / kosong |
| T24 | pelanggan | Logout, buka http://localhost:3000/#dashboard | Halaman login |

Tambahan untuk laporan: R01 tampilan HP (F12 > ikon perangkat), R02 dashboard operator.

## D. Jika ada yang tidak sesuai
Screenshot dulu galatnya (E01, E02, ...), kirim ke Claude, perbaiki, lalu screenshot hasil uji ulang (E01-ulang). Panduan dosen meminta bukti sebelum dan sesudah.

## E. Setelah semua foto lengkap
Isi `testing\LEMBAR_UJI.md` (kolom Aktual dan Status sesuai hasilmu), isi `documentation\KEBUTUHAN.md`, lalu kirim screenshot-nya ke Claude untuk dibuatkan laporan Word.
