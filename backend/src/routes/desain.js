// Modul 2: Desain berversi (CRUD) dan Modul 3: Persetujuan
const router = require('express').Router();
const db = require('../models/db');
const { peran } = require('../middleware/auth');
const { periksa } = require('../middleware/validasi');
const { Galat } = require('../middleware/errors');
const { ambilSpesifikasi, ambilDesain, adaProduksi, catat } = require('../services/spesifikasi');

const aturan = {
  nama_file: { wajib: true, maks: 120 },
  tautan: { tipe: 'url', maks: 300 },
  catatan: { maks: 300 },
};
const pilih = `SELECT d.*, s.judul, s.pelanggan_id,
  EXISTS(SELECT 1 FROM produksi p WHERE p.spesifikasi_id = s.id) AS diproduksi FROM desain d JOIN spesifikasi s ON s.id = d.spesifikasi_id`;
const satu = (id) => db.get(`${pilih} WHERE d.id = ?`, id);

router.get('/', (req, res) => {
  const { spesifikasi_id, status, cari } = req.query;
  const w = ['1=1'];
  const p = [];
  if (req.user.peran === 'pelanggan') { w.push('s.pelanggan_id = ?'); p.push(req.user.id); }
  if (spesifikasi_id) { w.push('d.spesifikasi_id = ?'); p.push(Number(spesifikasi_id) || 0); }
  if (status) { w.push('d.status = ?'); p.push(String(status)); }
  if (cari) { w.push('(d.nama_file LIKE ? OR s.judul LIKE ?)'); p.push(`%${cari}%`, `%${cari}%`); }
  res.json({ success: true, data: db.all(`${pilih} WHERE ${w.join(' AND ')} ORDER BY d.spesifikasi_id DESC, d.versi DESC`, ...p) });
});

router.get('/:id', (req, res) => {
  const { d } = ambilDesain(req.params.id, req.user);
  res.json({ success: true, data: satu(d.id) });
});

router.post('/', peran('pelanggan'), (req, res) => {
  const { spesifikasi_id } = periksa(req.body, { spesifikasi_id: { wajib: true, tipe: 'bulat' } });
  const d = periksa(req.body, aturan);
  const s = ambilSpesifikasi(spesifikasi_id, req.user);
  if (adaProduksi(s.id)) throw new Galat(409, 'Sudah masuk produksi, versi baru tidak dapat ditambahkan');
  const data = db.transaksi(() => {
    const versi = db.get('SELECT COALESCE(MAX(versi),0)+1 v FROM desain WHERE spesifikasi_id = ?', s.id).v;
    const r = db.run('INSERT INTO desain (spesifikasi_id, versi, nama_file, tautan, catatan) VALUES (?,?,?,?,?)',
      s.id, versi, d.nama_file, d.tautan, d.catatan);
    catat(s.id, req.user.id, 'unggah_desain', `Versi ${versi}`);
    return satu(Number(r.lastInsertRowid));
  });
  res.status(201).json({ success: true, data });
});

function hanyaDraf(d) {
  if (d.status !== 'draf') throw new Galat(409, 'Hanya desain berstatus draf yang dapat diubah atau dihapus');
}

router.put('/:id', peran('pelanggan'), (req, res) => {
  const { d, s } = ambilDesain(req.params.id, req.user);
  hanyaDraf(d);
  const b = periksa(req.body, aturan);
  db.run('UPDATE desain SET nama_file=?, tautan=?, catatan=? WHERE id=?', b.nama_file, b.tautan, b.catatan, d.id);
  catat(s.id, req.user.id, 'ubah_desain', `Versi ${d.versi}`);
  res.json({ success: true, data: satu(d.id) });
});

router.delete('/:id', peran('pelanggan'), (req, res) => {
  const { d, s } = ambilDesain(req.params.id, req.user);
  hanyaDraf(d);
  db.run('DELETE FROM desain WHERE id = ?', d.id);
  catat(s.id, req.user.id, 'hapus_desain', `Versi ${d.versi}`);
  res.status(204).end();
});

router.patch('/:id/ajukan', peran('pelanggan'), (req, res) => {
  const { d, s } = ambilDesain(req.params.id, req.user);
  if (d.status !== 'draf') throw new Galat(409, 'Hanya desain draf yang dapat diajukan');
  db.transaksi(() => {
    db.run("UPDATE desain SET status='diajukan' WHERE id=?", d.id);
    catat(s.id, req.user.id, 'ajukan', `Versi ${d.versi}`);
  });
  res.json({ success: true, data: satu(d.id) });
});

// Operator memeriksa kelayakan cetak
router.patch('/:id/periksa', peran('operator'), (req, res) => {
  const { d, s } = ambilDesain(req.params.id, req.user);
  const b = periksa(req.body, { keputusan: { wajib: true, maks: 10 }, catatan: { maks: 300 } });
  if (!['layak', 'revisi'].includes(b.keputusan)) {
    throw new Galat(400, 'Masukan tidak valid', { keputusan: 'keputusan harus layak atau revisi' });
  }
  if (b.keputusan === 'revisi' && !b.catatan) {
    throw new Galat(400, 'Masukan tidak valid', { catatan: 'catatan wajib diisi untuk revisi' });
  }
  if (d.status !== 'diajukan') throw new Galat(409, 'Hanya desain yang sedang diajukan yang dapat diperiksa');
  db.transaksi(() => {
    db.run('UPDATE desain SET status=? WHERE id=?', b.keputusan, d.id);
    db.run('INSERT INTO persetujuan (desain_id, user_id, keputusan, catatan) VALUES (?,?,?,?)',
      d.id, req.user.id, b.keputusan, b.catatan);
    catat(s.id, req.user.id, b.keputusan, `Versi ${d.versi}${b.catatan ? ': ' + b.catatan : ''}`);
  });
  res.json({ success: true, data: satu(d.id) });
});

// Pelanggan menetapkan versi final
router.patch('/:id/setujui', peran('pelanggan'), (req, res) => {
  const { d, s } = ambilDesain(req.params.id, req.user);
  if (d.status !== 'layak') throw new Galat(409, 'Versi harus dinyatakan layak oleh operator terlebih dahulu');
  if (adaProduksi(s.id)) throw new Galat(409, 'Sudah masuk produksi, versi final tidak dapat diganti');
  db.transaksi(() => {
    db.run("UPDATE desain SET status='digantikan' WHERE spesifikasi_id=? AND status='disetujui'", s.id);
    db.run("UPDATE desain SET status='disetujui' WHERE id=?", d.id);
    db.run("INSERT INTO persetujuan (desain_id, user_id, keputusan) VALUES (?,?,'disetujui')", d.id, req.user.id);
    catat(s.id, req.user.id, 'disetujui', `Versi ${d.versi} menjadi final`);
  });
  res.json({ success: true, data: satu(d.id) });
});

module.exports = router;
