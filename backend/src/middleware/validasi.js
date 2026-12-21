const { Galat } = require('./errors');

// aturan: { kolom: { wajib, tipe: 'teks'|'bulat'|'url', maks, min } }
function periksa(body, aturan) {
  const data = {};
  const errors = {};
  const isi = body && typeof body === 'object' ? body : {};
  for (const [k, a] of Object.entries(aturan)) {
    let v = isi[k];
    if (typeof v === 'string') v = v.trim();
    if (v === undefined || v === null || v === '') {
      if (a.wajib) errors[k] = `${k} wajib diisi`;
      else data[k] = '';
      continue;
    }
    if (a.tipe === 'bulat') {
      const n = Number(v);
      if (!Number.isInteger(n) || n < (a.min ?? 1) || n > (a.maks ?? 1000000)) {
        errors[k] = `${k} harus bilangan bulat ${a.min ?? 1} sampai ${a.maks ?? 1000000}`;
      } else data[k] = n;
    } else if (typeof v !== 'string') {
      errors[k] = `${k} harus berupa teks`;
    } else if (v.length > (a.maks ?? 200)) {
      errors[k] = `${k} maksimal ${a.maks ?? 200} karakter`;
    } else if (a.tipe === 'url' && !/^https?:\/\/\S+$/i.test(v)) {
      errors[k] = `${k} harus diawali http:// atau https://`;
    } else data[k] = v;
  }
  if (Object.keys(errors).length) throw new Galat(400, 'Masukan tidak valid', errors);
  return data;
}
module.exports = { periksa };
