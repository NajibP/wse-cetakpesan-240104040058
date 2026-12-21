-- Skema basis data CetakPesan (SQLite)
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  nama          TEXT NOT NULL,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  peran         TEXT NOT NULL CHECK (peran IN ('pelanggan','operator'))
);

CREATE TABLE IF NOT EXISTS token_dicabut (
  jti TEXT PRIMARY KEY,
  exp INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS spesifikasi (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  pelanggan_id INTEGER NOT NULL REFERENCES users(id),
  judul        TEXT NOT NULL,
  produk       TEXT NOT NULL,
  ukuran       TEXT NOT NULL,
  bahan        TEXT NOT NULL,
  jumlah       INTEGER NOT NULL CHECK (jumlah > 0),
  diarsipkan   INTEGER NOT NULL DEFAULT 0,
  dibuat_pada  TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS desain (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  spesifikasi_id INTEGER NOT NULL REFERENCES spesifikasi(id) ON DELETE CASCADE,
  versi          INTEGER NOT NULL,
  nama_file      TEXT NOT NULL,
  tautan         TEXT NOT NULL DEFAULT '',
  catatan        TEXT NOT NULL DEFAULT '',
  status         TEXT NOT NULL DEFAULT 'draf'
                 CHECK (status IN ('draf','diajukan','layak','revisi','disetujui','digantikan')),
  dibuat_pada    TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE (spesifikasi_id, versi)
);

-- Hanya satu versi final per spesifikasi
CREATE UNIQUE INDEX IF NOT EXISTS satu_versi_final
  ON desain(spesifikasi_id) WHERE status = 'disetujui';

CREATE TABLE IF NOT EXISTS persetujuan (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  desain_id   INTEGER NOT NULL REFERENCES desain(id),
  user_id     INTEGER NOT NULL REFERENCES users(id),
  keputusan   TEXT NOT NULL CHECK (keputusan IN ('layak','revisi','disetujui')),
  catatan     TEXT NOT NULL DEFAULT '',
  dibuat_pada TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS produksi (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  spesifikasi_id INTEGER NOT NULL UNIQUE REFERENCES spesifikasi(id),
  desain_id      INTEGER NOT NULL REFERENCES desain(id),
  status         TEXT NOT NULL DEFAULT 'antre' CHECK (status IN ('antre','diproses','selesai')),
  dibuat_pada    TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  selesai_pada   TEXT
);

CREATE TABLE IF NOT EXISTS serah_terima (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  produksi_id INTEGER NOT NULL UNIQUE REFERENCES produksi(id),
  penerima    TEXT NOT NULL,
  catatan     TEXT NOT NULL DEFAULT '',
  dibuat_pada TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS riwayat (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  spesifikasi_id INTEGER NOT NULL REFERENCES spesifikasi(id) ON DELETE CASCADE,
  user_id        INTEGER NOT NULL REFERENCES users(id),
  aksi           TEXT NOT NULL,
  keterangan     TEXT NOT NULL DEFAULT '',
  dibuat_pada    TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
