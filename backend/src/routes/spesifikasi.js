// Modul 1: Spesifikasi (CRUD + arsip)
const router = require('express').Router();
const db = require('../models/db');
const { peran } = require('../middleware/auth');
const { periksa } = require('../middleware/validasi');
const { Galat } = require('../middleware/errors');
const { ambilSpesifikasi, adaProduksi, catat } = require('../services/spesifikasi');

const aturan = {
  judul: { wajib: true, maks: 100 }, produk: { wajib: true, maks: 50 },
  ukuran: { wajib: true, maks: 50 }, bahan: { wajib: true, maks: 80 },
  jumlah: { wajib: true, tipe: 'bulat' },
};
const pilih = `SELECT s.*, u.nama AS pelanggan,
  (SELECT versi FROM desain WHERE spesifikasi_id = s.id AND status = 'disetujui') AS versi_final
  FROM spesifikasi s JOIN users u ON u.id = s.pelanggan_id`;

router.get('/', (req, res) => {
  const { cari = '', produk = '', arsip = '0' } = req.query;
  const w = ['s.diarsipkan = ?'];
  const p = [arsip === '1' ? 1 : 0];
  if (req.user.peran === 'pelanggan') { w.push('s.pelanggan_id = ?'); p.push(req.user.id); }
  if (cari) { w.push('s.judul LIKE ?'); p.push(`%${cari}%`); }
  if (produk) { w.push('s.produk = ?'); p.push(String(produk)); }
  res.json({ success: true, data: db.all(`${pilih} WHERE ${w.join(' AND ')} ORDER BY s.id DESC`, ...p) });
});

router.get('/:id', (req, res) => {
  const s = ambilSpesifikasi(req.params.id, req.user);
  res.json({ success: true, data: db.get(`${pilih} WHERE s.id = ?`, s.id) });
});

router.post('/', peran('pelanggan'), (req, res) => {
  const d = periksa(req.body, aturan);
  const data = db.transaksi(() => {
    const r = db.run('INSERT INTO spesifikasi (pelanggan_id, judul, produk, ukuran, bahan, jumlah) VALUES (?,?,?,?,?,?)',
      req.user.id, d.judul, d.produk, d.ukuran, d.bahan, d.jumlah);
    const id = Number(r.lastInsertRowid);
    catat(id, req.user.id, 'buat_spesifikasi', d.judul);
    return db.get(`${pilih} WHERE s.id = ?`, id);
  });
  res.status(201).json({ success: true, data });
});

// Isi spesifikasi terkunci setelah ada versi final atau produksi
function pastikanBolehDiubah(s) {
  if (adaProduksi(s.id)) throw new Galat(409, 'Spesifikasi sudah masuk produksi');
  if (db.get("SELECT 1 FROM desain WHERE spesifikasi_id = ? AND status = 'disetujui'", s.id)) {
    throw new Galat(409, 'Spesifikasi terkunci karena sudah ada versi final');
  }
}
function simpan(req, res, d) {
  const s = ambilSpesifikasi(req.params.id, req.user);
  pastikanBolehDiubah(s);
  db.transaksi(() => {
    db.run('UPDATE spesifikasi SET judul=?, produk=?, ukuran=?, bahan=?, jumlah=? WHERE id=?',
      d.judul, d.produk, d.ukuran, d.bahan, d.jumlah, s.id);
    catat(s.id, req.user.id, 'ubah_spesifikasi', d.judul);
  });
  res.json({ success: true, data: db.get(`${pilih} WHERE s.id = ?`, s.id) });
}

router.put('/:id', peran('pelanggan'), (req, res) => simpan(req, res, periksa(req.body, aturan)));

router.patch('/:id', peran('pelanggan'), (req, res) => {
  const s = ambilSpesifikasi(req.params.id, req.user);
  simpan(req, res, periksa({ ...s, ...req.body }, aturan));
});

router.patch('/:id/arsip', (req, res) => {
  const s = ambilSpesifikasi(req.params.id, req.user);
  if (!db.get('SELECT 1 FROM serah_terima t JOIN produksi p ON p.id = t.produksi_id WHERE p.spesifikasi_id = ?', s.id)) {
    throw new Galat(409, 'Hanya pesanan yang sudah diserahterimakan yang dapat diarsipkan');
  }
  db.run('UPDATE spesifikasi SET diarsipkan = 1 WHERE id = ?', s.id);
  catat(s.id, req.user.id, 'arsip', s.judul);
  res.json({ success: true, message: 'Pesanan diarsipkan' });
});

router.delete('/:id', peran('pelanggan'), (req, res) => {
  const s = ambilSpesifikasi(req.params.id, req.user);
  if (adaProduksi(s.id) ||
      db.get('SELECT 1 FROM persetujuan p JOIN desain d ON d.id = p.desain_id WHERE d.spesifikasi_id = ?', s.id)) {
    throw new Galat(409, 'Spesifikasi memiliki riwayat persetujuan atau produksi, tidak dapat dihapus');
  }
  db.run('DELETE FROM spesifikasi WHERE id = ?', s.id);
  res.status(204).end();
});

module.exports = router;
