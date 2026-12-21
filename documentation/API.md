# Kontrak API CetakPesan
Basis: `http://localhost:3000/api`. Format JSON. Selain login, wajib header `Authorization: Bearer <token>`.

Berhasil: `{"success":true,"data":...}`. Gagal: `{"success":false,"message":"...","errors":{"kolom":"..."}}`.
Umum: 401 tanpa sesi, 403 peran salah, 404 tidak ditemukan (termasuk data milik pelanggan lain), 500 galat server.

| Metode dan jalur | Peran | Masukan | Berhasil | Gagal khusus | Perubahan data |
|---|---|---|---|---|---|
| POST /auth/login | publik | username, password | 200 token | 400, 401, 429 | - |
| POST /auth/logout | semua | - | 200 | - | token dicabut |
| GET /spesifikasi | semua | ?cari, produk, arsip | 200 daftar | - | - |
| GET /spesifikasi/:id | semua | - | 200 | 404 | - |
| POST /spesifikasi | pelanggan | judul, produk, ukuran, bahan, jumlah | 201 | 400 | spesifikasi baru |
| PUT /spesifikasi/:id | pelanggan | semua kolom | 200 | 400, 409 terkunci | diganti |
| PATCH /spesifikasi/:id | pelanggan | sebagian kolom | 200 | 400, 409 | diubah |
| PATCH /spesifikasi/:id/arsip | semua | - | 200 | 409 belum diserahkan | diarsipkan |
| DELETE /spesifikasi/:id | pelanggan | - | 204 | 409 ada riwayat | dihapus |
| GET /desain | semua | ?spesifikasi_id, status, cari | 200 daftar | - | - |
| GET /desain/:id | semua | - | 200 | 404 | - |
| POST /desain | pelanggan | spesifikasi_id, nama_file, tautan?, catatan? | 201 | 400, 409 sudah produksi | versi baru |
| PUT /desain/:id | pelanggan | nama_file, tautan?, catatan? | 200 | 409 bukan draf | diganti |
| DELETE /desain/:id | pelanggan | - | 204 | 409 bukan draf | dihapus |
| PATCH /desain/:id/ajukan | pelanggan | - | 200 | 409 | draf -> diajukan |
| PATCH /desain/:id/periksa | operator | keputusan (layak/revisi), catatan | 200 | 400, 409 | status + persetujuan |
| PATCH /desain/:id/setujui | pelanggan | - | 200 | 409 belum layak | versi final |
| GET /persetujuan | semua | - | 200 | - | - |
| GET /produksi | semua | ?status | 200 | - | - |
| POST /produksi | operator | desain_id | 201 | 409 belum disetujui / ganda | produksi baru |
| PATCH /produksi/:id/status | operator | status (diproses/selesai) | 200 | 409 urutan salah | status |
| GET /riwayat | semua | ?spesifikasi_id, dari, sampai | 200 | 404 | - |
| GET /serah-terima | semua | - | 200 | - | - |
| POST /serah-terima | operator | produksi_id, penerima, catatan? | 201 | 409 belum selesai / ganda | serah terima baru |
| GET /dashboard | semua | - | 200 ringkasan sesuai peran | - | - |

## Contoh
POST /api/spesifikasi

    {"judul":"Undangan Wisuda","produk":"Undangan","ukuran":"A6","bahan":"Art carton 260 gsm","jumlah":50}

400:

    {"success":false,"message":"Masukan tidak valid","errors":{"judul":"judul wajib diisi"}}
