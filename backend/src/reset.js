// Mengembalikan basis data ke kondisi awal. Matikan server dulu.
const fs = require('node:fs');
const { dbFile } = require('./config');
try {
  fs.rmSync(dbFile, { force: true });
} catch {
  console.error('Gagal menghapus basis data. Matikan server (Ctrl+C) lalu ulangi.');
  process.exit(1);
}
require('./models/db');
console.log('Basis data dikembalikan ke data awal:', dbFile);
