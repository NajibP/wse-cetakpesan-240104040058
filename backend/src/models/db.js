// Akses basis data: SQLite bawaan Node.js (node:sqlite)
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');
const { dbFile } = require('../config');
const seed = require('../../../database/seed');

const db = new DatabaseSync(dbFile);
db.exec(fs.readFileSync(path.join(__dirname, '../../../database/schema.sql'), 'utf8'));

// seed.js berada di luar backend, sehingga fungsi hash dikirim dari sini
if (!db.prepare('SELECT COUNT(*) n FROM users').get().n) {
  seed(db, (kata) => bcrypt.hashSync(kata, 10));
}

const get = (sql, ...p) => db.prepare(sql).get(...p);
const all = (sql, ...p) => db.prepare(sql).all(...p);
const run = (sql, ...p) => db.prepare(sql).run(...p);

// Semua perubahan di dalam fn berhasil bersama atau dibatalkan bersama
function transaksi(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const hasil = fn();
    db.exec('COMMIT');
    return hasil;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}
module.exports = { get, all, run, transaksi };
