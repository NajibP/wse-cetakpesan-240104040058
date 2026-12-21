class Galat extends Error {
  constructor(status, pesan, errors) {
    super(pesan);
    this.status = status;
    this.errors = errors;
  }
}
function penanganGalat(err, req, res, next) {
  if (err instanceof Galat) {
    return res.status(err.status).json({ success: false, message: err.message, errors: err.errors });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Format JSON tidak valid' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'Isi permintaan terlalu besar' });
  }
  console.error(err);
  res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server' });
}
module.exports = { Galat, penanganGalat };
