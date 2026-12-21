// Modul 3 (daftar), 4 Produksi, 5 Riwayat revisi, 6 Serah terima, dan dashboard
const router = require('express').Router();
const db = require('../models/db');
const { peran } = require('../middleware/auth');
const { periksa } = require('../middleware/validasi');
const { Galat } = require('../middleware/errors');
const { ambilSpesifikasi, ambilDesain, adaProduksi, catat } = require('../services/spesifikasi');

const milik = (req) => (req.user.peran === 'pelanggan'
  ? { sql: 's.pelanggan_id = ?', p: [req.user.id] }
  : { sql: '1=1', p: [] });
const tanggal = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : null);

router.get('/persetujuan', (req, res) => {
  const m = milik(req);
  res.json({ success: true, data: db.all(`SELECT a.*, d.versi, s.judul, u.nama AS oleh FROM persetujuan a
    JOIN desain d ON d.id = a.desain_id JOIN spesifikasi s ON s.id = d.spesifikasi_id
    JOIN users u ON u.id = a.user_id WHERE ${m.sql} ORDER BY a.id DESC`, ...m.p) });
});

const pilihProduksi = `SELECT p.*, s.judul, s.jumlah, d.versi, d.nama_file,
  EXISTS(SELECT 1 FROM serah_terima t WHERE t.produksi_id = p.id) AS diserahkan
  FROM produksi p JOIN spesifikasi s ON s.id = p.spesifikasi_id JOIN desain d ON d.id = p.desain_id`;

router.get('/produksi', (req, res) => {
  const m = milik(req);
  const w = [m.sql];
  const p = [...m.p];
  if (req.query.status) { w.push('p.status = ?'); p.push(String(req.query.status)); }
  res.json({ success: true, data: db.all(`${pilihProduksi} WHERE ${w.join(' AND ')} ORDER BY p.id DESC`, ...p) });
});

router.post('/produksi', peran('operator'), (req, res) => {
  const { desain_id } = periksa(req.body, { desain_id: { wajib: true, tipe: 'bulat' } });
  const { d, s } = ambilDesain(desain_id, req.user);
  if (d.status !== 'disetujui') throw new Galat(409, 'Hanya versi yang disetujui yang dapat masuk produksi');
  if (adaProduksi(s.id)) throw new Galat(409, 'Pesanan ini sudah masuk produksi');
  const data = db.transaksi(() => {
    const r = db.run('INSERT INTO produksi (spesifikasi_id, desain_id) VALUES (?,?)', s.id, d.id);
    catat(s.id, req.user.id, 'masuk_produksi', `Versi ${d.versi}`);
    return db.get(`${pilihProduksi} WHERE p.id = ?`, Number(r.lastInsertRowid));
  });
  res.status(201).json({ success: true, data });
});

router.patch('/produksi/:id/status', peran('operator'), (req, res) => {
  const { status } = periksa(req.body, { status: { wajib: true, maks: 10 } });
  const p = db.get('SELECT * FROM produksi WHERE id = ?', Number(req.params.id) || 0);
  if (!p) throw new Galat(404, 'Produksi tidak ditemukan');
  const lanjut = { antre: 'diproses', diproses: 'selesai' };
  if (lanjut[p.status] !== status) throw new Galat(409, `Status ${p.status} tidak dapat diubah menjadi ${status}`);
  db.transaksi(() => {
    db.run(`UPDATE produksi SET status = ?,
      selesai_pada = CASE WHEN ? = 'selesai' THEN datetime('now','localtime') END WHERE id = ?`, status, status, p.id);
    catat(p.spesifikasi_id, req.user.id, 'status_produksi', status);
  });
  res.json({ success: true, data: db.get(`${pilihProduksi} WHERE p.id = ?`, p.id) });
});

router.get('/riwayat', (req, res) => {
  const m = milik(req);
  const w = [m.sql];
  const p = [...m.p];
  if (req.query.spesifikasi_id) {
    w.push('s.id = ?');
    p.push(ambilSpesifikasi(req.query.spesifikasi_id, req.user).id);
  }
  if (tanggal(req.query.dari)) { w.push('date(r.dibuat_pada) >= ?'); p.push(req.query.dari); }
  if (tanggal(req.query.sampai)) { w.push('date(r.dibuat_pada) <= ?'); p.push(req.query.sampai); }
  res.json({ success: true, data: db.all(`SELECT r.*, s.judul, u.nama AS oleh FROM riwayat r
    JOIN spesifikasi s ON s.id = r.spesifikasi_id JOIN users u ON u.id = r.user_id
    WHERE ${w.join(' AND ')} ORDER BY r.id DESC`, ...p) });
});

const pilihSerah = `SELECT t.*, s.judul, d.versi FROM serah_terima t
  JOIN produksi p ON p.id = t.produksi_id JOIN spesifikasi s ON s.id = p.spesifikasi_id
  JOIN desain d ON d.id = p.desain_id`;

router.get('/serah-terima', (req, res) => {
  const m = milik(req);
  res.json({ success: true, data: db.all(`${pilihSerah} WHERE ${m.sql} ORDER BY t.id DESC`, ...m.p) });
});

router.post('/serah-terima', peran('operator'), (req, res) => {
  const b = periksa(req.body, {
    produksi_id: { wajib: true, tipe: 'bulat' }, penerima: { wajib: true, maks: 80 }, catatan: { maks: 300 },
  });
  const p = db.get('SELECT * FROM produksi WHERE id = ?', b.produksi_id);
  if (!p) throw new Galat(404, 'Produksi tidak ditemukan');
  if (p.status !== 'selesai') throw new Galat(409, 'Produksi belum selesai');
  if (db.get('SELECT 1 FROM serah_terima WHERE produksi_id = ?', p.id)) {
    throw new Galat(409, 'Pesanan sudah diserahterimakan');
  }
  const data = db.transaksi(() => {
    const r = db.run('INSERT INTO serah_terima (produksi_id, penerima, catatan) VALUES (?,?,?)', p.id, b.penerima, b.catatan);
    catat(p.spesifikasi_id, req.user.id, 'serah_terima', `Diterima ${b.penerima}`);
    return db.get(`${pilihSerah} WHERE t.id = ?`, Number(r.lastInsertRowid));
  });
  res.status(201).json({ success: true, data });
});

router.get('/dashboard', (req, res) => {
  const m = milik(req);
  const hitung = (sql) => db.get(sql, ...m.p).n;
  res.json({ success: true, data: {
    pesanan: hitung(`SELECT COUNT(*) n FROM spesifikasi s WHERE ${m.sql} AND s.diarsipkan = 0`),
    menunggu_diperiksa: hitung(`SELECT COUNT(*) n FROM desain d JOIN spesifikasi s ON s.id=d.spesifikasi_id WHERE ${m.sql} AND d.status='diajukan'`),
    menunggu_persetujuan: hitung(`SELECT COUNT(*) n FROM desain d JOIN spesifikasi s ON s.id=d.spesifikasi_id WHERE ${m.sql} AND d.status='layak'`),
    produksi_berjalan: hitung(`SELECT COUNT(*) n FROM produksi p JOIN spesifikasi s ON s.id=p.spesifikasi_id WHERE ${m.sql} AND p.status<>'selesai'`),
    serah_terima: hitung(`SELECT COUNT(*) n FROM serah_terima t JOIN produksi p ON p.id=t.produksi_id JOIN spesifikasi s ON s.id=p.spesifikasi_id WHERE ${m.sql}`),
  } });
});

module.exports = router;
