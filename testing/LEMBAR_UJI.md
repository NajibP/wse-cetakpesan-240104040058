# Lembar Pengujian CetakPesan

Nama / NIM: Najib Rabbani Syarif / 240104040058   Versi aplikasi: 1.0.0   Tanggal: ________

## K.1 Antarmuka (black box)

| ID | Tindakan | Hasil diharapkan | Aktual | Status | Bukti |
|---|---|---|---|---|---|
| T01 | Login pelanggan dengan akun valid | Dashboard pelanggan muncul |  |  | T01.png |
| T02 | Login dengan sandi salah | Akses ditolak |  |  | T02.png |
| T03 | Kirim formulir login kosong | Kolom wajib ditandai merah |  |  | T03.png |
| T04 | Buka #produksi tanpa sesi | Login diminta |  |  | T04.png |
| T05 | Spesifikasi: tambah 'Poster Acara' jumlah 3 | Tersimpan dengan jumlah 3 |  |  | T05.png |
| T06 | Spesifikasi: tambah tanpa judul | Ditolak, tidak ada data baru |  |  | T06.png |
| T07 | Muat ulang (F5) daftar spesifikasi | Data tetap muncul |  |  | T07.png |
| T08 | Ubah judul menjadi 'Poster Acara HUT' | Judul baru muncul |  |  | T08.png |
| T09 | Cari judul 'Poster' | Hanya yang sesuai muncul |  |  | T09.png |
| T10 | Tambah 'Uji Hapus' lalu hapus | Muncul konfirmasi, data hilang |  |  | T10.png |
| T11 | Desain: unggah versi 1 untuk Poster | Versi 1 berstatus draf |  |  | T11.png |
| T12 | Desain: unggah tanpa nama berkas | Ditolak |  |  | T12.png |
| T13 | Ajukan versi 1 | Status diajukan |  |  | T13.png |
| T14 | Operator: revisi tanpa catatan | Ditolak |  |  | T14.png |
| T15 | Operator: revisi dengan catatan | Status revisi, tercatat di Persetujuan |  |  | T15.png |
| T16 | Pelanggan unggah dan ajukan v2, operator nyatakan layak | Status layak |  |  | T16.png |
| T17 | Pelanggan jadikan v2 final | Status disetujui |  |  | T17.png |
| T18 | Ubah spesifikasi yang sudah punya versi final | Ditolak (terkunci) |  |  | T18.png |
| T19 | Operator: v2 masuk produksi | Produksi berstatus antre |  |  | T19.png |
| T20 | Pelanggan unggah versi baru setelah produksi | Ditolak |  |  | T20.png |
| T21 | Tandai diproses, selesai, serah terima tanpa penerima | Status selesai; serah terima ditolak |  |  | T21.png |
| T22 | Serah terima dengan nama penerima | Tercatat di Serah terima |  |  | T22.png |
| T23 | Riwayat: filter hari ini, lalu 'dari' tanggal besok | Hari ini tampil; besok kosong |  |  | T23.png |
| T24 | Logout lalu buka #dashboard | Login diminta kembali |  |  | T24.png |

## K.2 API (Postman)

| ID | Metode dan jalur | Kondisi | HTTP | Aktual | Waktu (ms) | Status | Bukti |
|---|---|---|---|---|---|---|---|
| A01 | POST /auth/login | Akun valid | 200 |  |  |  | A01.png |
| A02 | POST /auth/login | Sandi salah | 401 |  |  |  | A02.png |
| A03 | GET /spesifikasi | Sesi valid | 200 |  |  |  | A03.png |
| A04 | GET /spesifikasi/99999 | ID tidak ada | 404 |  |  |  | A04.png |
| A05 | POST /spesifikasi | Pelanggan, data valid | 201 |  |  |  | A05.png |
| A06 | POST /spesifikasi | Judul kosong | 400 |  |  |  | A06.png |
| A07 | PUT /spesifikasi/{idBaru} | Data lengkap, valid | 200 |  |  |  | A07.png |
| A08 | DELETE /spesifikasi/{idBaru} | Tanpa riwayat | 204 |  |  |  | A08.png |
| A09 | GET /produksi | Tanpa sesi | 401 |  |  |  | A09.png |
| A10 | POST /produksi | Akun pelanggan | 403 |  |  |  | A10.png |
| A11 | POST /produksi | Versi disetujui | 201 |  |  |  | A11.png |
| A12 | POST /produksi | Versi belum disetujui | 409 |  |  |  | A12.png |

## Waktu respons: GET /api/spesifikasi diulang 5 kali
| Ke | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| ms |  |  |  |  |  |

Minimum: ____  Median: ____  Maksimum: ____  Lingkungan uji: ____

## Rekap
| Kelompok | Rencana | Lulus | Gagal | Belum diuji | Persentase |
|---|---|---|---|---|---|
| Antarmuka | 24 |  |  |  |  |
| API | 12 |  |  |  |  |
| Total | 36 |  |  |  |  |

## Catatan kegagalan dan uji ulang
| ID | Kondisi awal | Langkah reproduksi | Perbaikan | Hasil uji ulang |
|---|---|---|---|---|
|  |  |  |  |  |
