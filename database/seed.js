// Data simulasi. Dijalankan lewat: npm run reset (dari folder backend)
module.exports = function seed(db, hash) {
  const u = db.prepare('INSERT INTO users (nama, username, password_hash, peran) VALUES (?,?,?,?)');
  u.run('Operator Cetak', 'operator', hash('operator123'), 'operator');   // id 1
  u.run('Pelanggan Satu', 'pelanggan', hash('pelanggan123'), 'pelanggan'); // id 2
  u.run('Pelanggan Dua', 'pelanggan2', hash('pelanggan123'), 'pelanggan'); // id 3

  const s = db.prepare('INSERT INTO spesifikasi (pelanggan_id, judul, produk, ukuran, bahan, jumlah) VALUES (?,?,?,?,?,?)');
  s.run(2, 'Spanduk Seminar', 'Spanduk', '3 x 1 m', 'Flexi 280 gsm', 2);    // id 1: versi final ada
  s.run(2, 'Brosur Kampus', 'Brosur', 'A5', 'Art paper 150 gsm', 500);      // id 2: versi belum final
  s.run(3, 'Kartu Nama Toko', 'Kartu nama', '9 x 5,5 cm', 'Art carton 260 gsm', 100); // id 3

  const d = db.prepare('INSERT INTO desain (spesifikasi_id, versi, nama_file, tautan, catatan, status) VALUES (?,?,?,?,?,?)');
  d.run(1, 1, 'spanduk_v1.pdf', '', 'Versi awal', 'revisi');        // id 1
  d.run(1, 2, 'spanduk_v2.pdf', '', 'Logo diperbesar', 'disetujui'); // id 2
  d.run(2, 1, 'brosur_v1.pdf', '', 'Versi awal', 'diajukan');        // id 3

  const p = db.prepare('INSERT INTO persetujuan (desain_id, user_id, keputusan, catatan) VALUES (?,?,?,?)');
  p.run(1, 1, 'revisi', 'Logo terlalu kecil');
  p.run(2, 1, 'layak', 'Resolusi cukup');
  p.run(2, 2, 'disetujui', 'Ini versi final');

  const r = db.prepare('INSERT INTO riwayat (spesifikasi_id, user_id, aksi, keterangan) VALUES (?,?,?,?)');
  r.run(1, 2, 'unggah_desain', 'Versi 1');
  r.run(1, 1, 'revisi', 'Versi 1: Logo terlalu kecil');
  r.run(1, 2, 'unggah_desain', 'Versi 2');
  r.run(1, 1, 'layak', 'Versi 2');
  r.run(1, 2, 'disetujui', 'Versi 2 menjadi final');
  r.run(2, 2, 'unggah_desain', 'Versi 1');
};
