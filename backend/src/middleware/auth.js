const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const db = require('../models/db');
const { Galat } = require('./errors');

function wajibLogin(req, res, next) {
  const [jenis, token] = (req.headers.authorization || '').split(' ');
  if (jenis !== 'Bearer' || !token) throw new Galat(401, 'Silakan login terlebih dahulu');
  let data;
  try {
    data = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new Galat(401, 'Sesi tidak valid atau sudah berakhir');
  }
  if (db.get('SELECT 1 FROM token_dicabut WHERE jti = ?', data.jti)) {
    throw new Galat(401, 'Sesi sudah logout');
  }
  req.user = data;
  next();
}
const peran = (...boleh) => (req, res, next) => {
  if (!boleh.includes(req.user.peran)) throw new Galat(403, 'Anda tidak berhak melakukan tindakan ini');
  next();
};
module.exports = { wajibLogin, peran };
