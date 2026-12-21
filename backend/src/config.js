const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const crypto = require('node:crypto');

const root = path.join(__dirname, '..');
if (!process.env.JWT_SECRET) {
  console.warn('PERINGATAN: JWT_SECRET kosong. Dipakai kunci acak sementara (login hangus saat server dimatikan).');
}
module.exports = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
  dbFile: process.env.DB_FILE === ':memory:' ? ':memory:'
    : path.resolve(root, process.env.DB_FILE || '../database/cetakpesan.db'),
};
