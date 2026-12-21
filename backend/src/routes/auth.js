const router = require('express').Router();
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const db = require('../models/db');
const { jwtSecret } = require('../config');
const { wajibLogin } = require('../middleware/auth');
const { periksa } = require('../middleware/validasi');
const { Galat } = require('../middleware/errors');

const batasLogin = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 20, skipSuccessfulRequests: true,
  message: { success: false, message: 'Terlalu banyak percobaan login, coba lagi nanti' },
});

router.post('/login', batasLogin, (req, res) => {
  const { username, password } = periksa(req.body, {
    username: { wajib: true, maks: 50 }, password: { wajib: true, maks: 72 },
  });
  const u = db.get('SELECT * FROM users WHERE username = ?', username);
  if (!u || !bcrypt.compareSync(password, u.password_hash)) {
    throw new Galat(401, 'Username atau kata sandi salah');
  }
  const user = { id: u.id, nama: u.nama, peran: u.peran };
  const token = jwt.sign({ ...user, jti: crypto.randomUUID() }, jwtSecret, { expiresIn: '2h' });
  res.json({ success: true, data: { token, user } });
});

router.post('/logout', wajibLogin, (req, res) => {
  db.run('DELETE FROM token_dicabut WHERE exp < ?', Math.floor(Date.now() / 1000));
  db.run('INSERT OR IGNORE INTO token_dicabut (jti, exp) VALUES (?,?)', req.user.jti, req.user.exp);
  res.json({ success: true, message: 'Berhasil logout' });
});

module.exports = router;
