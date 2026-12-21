// Logika bisnis bersama: kepemilikan data dan pencatatan riwayat
const db = require('../models/db');
const { Galat } = require('../middleware/errors');

function ambilSpesifikasi(id, user) {
  const s = db.get('SELECT * FROM spesifikasi WHERE id = ?', Number(id) || 0);
  // Milik orang lain dijawab 404 agar keberadaannya tidak bocor
  if (!s || (user.peran === 'pelanggan' && s.pelanggan_id !== user.id)) {
    throw new Galat(404, 'Spesifikasi tidak ditemukan');
  }
  return s;
}
function ambilDesain(id, user) {
  const d = db.get('SELECT * FROM desain WHERE id = ?', Number(id) || 0);
  if (!d) throw new Galat(404, 'Desain tidak ditemukan');
  const s = ambilSpesifikasi(d.spesifikasi_id, user);
  return { d, s };
}
const adaProduksi = (spesifikasiId) =>
  !!db.get('SELECT 1 FROM produksi WHERE spesifikasi_id = ?', spesifikasiId);

const catat = (spesifikasiId, userId, aksi, keterangan = '') =>
  db.run('INSERT INTO riwayat (spesifikasi_id, user_id, aksi, keterangan) VALUES (?,?,?,?)',
    spesifikasiId, userId, aksi, keterangan);

module.exports = { ambilSpesifikasi, ambilDesain, adaProduksi, catat };
