// Uji otomatis API: npm test (memakai basis data di memori, data asli tidak berubah)
process.env.NODE_ENV = 'test';
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'kunci-khusus-uji';
const test = require('node:test');
const assert = require('node:assert');
const app = require('../src/app');

let server, base, op, pel, pel2;
async function panggil(method, url, token, body) {
  const r = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: r.status, data: r.status === 204 ? null : (await r.json()).data };
}
const login = async (username, password) =>
  (await panggil('POST', '/auth/login', null, { username, password })).data.token;

test.before(async () => {
  server = app.listen(0);
  await new Promise((ok) => server.once('listening', ok));
  base = `http://127.0.0.1:${server.address().port}/api`;
  op = await login('operator', 'operator123');
  pel = await login('pelanggan', 'pelanggan123');
  pel2 = await login('pelanggan2', 'pelanggan123');
});
test.after(() => server.close());

test('hak akses: tanpa sesi, peran salah, data orang lain', async () => {
  assert.equal((await panggil('GET', '/produksi')).status, 401);
  assert.equal((await panggil('POST', '/produksi', pel, { desain_id: 2 })).status, 403);
  assert.equal((await panggil('GET', '/spesifikasi/1', pel2)).status, 404);
});

test('hanya versi yang disetujui dapat masuk produksi', async () => {
  assert.equal((await panggil('POST', '/produksi', op, { desain_id: 3 })).status, 409);
  assert.equal((await panggil('POST', '/produksi', op, { desain_id: 1 })).status, 409);
  assert.equal((await panggil('POST', '/produksi', op, { desain_id: 2 })).status, 201);
  assert.equal((await panggil('POST', '/produksi', op, { desain_id: 2 })).status, 409);
});

test('versi baru ditolak setelah masuk produksi', async () => {
  const r = await panggil('POST', '/desain', pel, { spesifikasi_id: 1, nama_file: 'v3.pdf' });
  assert.equal(r.status, 409);
});

test('serah terima hanya sekali dan setelah selesai', async () => {
  const body = { produksi_id: 1, penerima: 'Budi' };
  assert.equal((await panggil('POST', '/serah-terima', op, body)).status, 409);
  await panggil('PATCH', '/produksi/1/status', op, { status: 'diproses' });
  await panggil('PATCH', '/produksi/1/status', op, { status: 'selesai' });
  assert.equal((await panggil('POST', '/serah-terima', op, body)).status, 201);
  assert.equal((await panggil('POST', '/serah-terima', op, body)).status, 409);
});

test('token tidak berlaku setelah logout', async () => {
  assert.equal((await panggil('POST', '/auth/logout', pel2)).status, 200);
  assert.equal((await panggil('GET', '/spesifikasi', pel2)).status, 401);
});
