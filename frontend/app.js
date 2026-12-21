const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
let token = sessionStorage.getItem('token');
let user = JSON.parse(sessionStorage.getItem('user') || 'null');
const operator = () => user.peran === 'operator';

const MENU = [
  ['dashboard', 'Dashboard'], ['spesifikasi', 'Spesifikasi'], ['desain', 'Desain'],
  ['persetujuan', 'Persetujuan'], ['produksi', 'Produksi'], ['riwayat', 'Riwayat revisi'],
  ['serah-terima', 'Serah terima'],
];

async function api(path, method = 'GET', body) {
  let res;
  try {
    res = await fetch(window.API_BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Server tidak dapat dihubungi');
  }
  const json = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) { keluarLokal(); }
    const e = new Error(json.errors ? Object.values(json.errors).join(', ') : json.message || 'Permintaan gagal');
    e.errors = json.errors;
    throw e;
  }
  return json.data;
}

function notif(pesan, gagal) {
  const n = $('#notif');
  n.textContent = pesan;
  n.className = gagal ? 'gagal' : 'ok';
  clearTimeout(n.t);
  n.t = setTimeout(() => (n.className = ''), 4000);
}

function tandai(form, errors = {}) {
  form.querySelectorAll('[name]').forEach((i) => i.toggleAttribute('aria-invalid', false));
  Object.keys(errors).forEach((k) => $(`[name="${k}"]`, form)?.setAttribute('aria-invalid', 'true'));
}

/* ---------- Login ---------- */
function keluarLokal() {
  token = user = null;
  sessionStorage.clear();
  $('#dialog').close();
  tampil();
}
$('#formLogin').onsubmit = async (ev) => {
  ev.preventDefault();
  const f = ev.target;
  const data = Object.fromEntries(new FormData(f));
  const kosong = {};
  if (!data.username.trim()) kosong.username = 'Username wajib diisi';
  if (!data.password) kosong.password = 'Kata sandi wajib diisi';
  tandai(f, kosong);
  $('.galat', f).textContent = Object.values(kosong).join(', ');
  if (Object.keys(kosong).length) return;
  try {
    const r = await api('/auth/login', 'POST', data);
    token = r.token; user = r.user;
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('user', JSON.stringify(user));
    f.reset();
    location.hash = '#dashboard';
    tampil();
  } catch (e) {
    tandai(f, e.errors);
    $('.galat', f).textContent = e.message;
  }
};
$('#keluar').onclick = async () => {
  try { await api('/auth/logout', 'POST'); } catch { /* sesi lokal tetap dihapus */ }
  keluarLokal();
  location.hash = '';
};

/* ---------- Dialog formulir dan konfirmasi ---------- */
function dialog(judul, kolom, kirim, teksOk = 'Simpan', bahaya = false) {
  const d = $('#dialog');
  const f = $('#formDialog');
  $('h2', f).textContent = judul;
  $('.galat', f).textContent = '';
  $('#ok').textContent = teksOk;
  $('#ok').className = bahaya ? 'bahaya' : '';
  $('.kolom', f).innerHTML = kolom.map((k) => {
    const v = esc(k.nilai);
    let input = `<input name="${k.nama}" type="${k.tipe || 'text'}" value="${v}">`;
    if (k.opsi) input = `<select name="${k.nama}">${k.opsi.map(([a, b]) => `<option value="${esc(a)}">${esc(b)}</option>`).join('')}</select>`;
    if (k.tipe === 'area') input = `<textarea name="${k.nama}" rows="3">${v}</textarea>`;
    return `<label>${esc(k.label)}${input}</label>`;
  }).join('');
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    $('#ok').disabled = true;
    try {
      await kirim(Object.fromEntries(new FormData(f)));
      d.close();
      notif('Berhasil');
      render();
    } catch (e) {
      tandai(f, e.errors);
      $('.galat', f).textContent = e.message;
      notif(e.message, true);
    } finally {
      $('#ok').disabled = false;
    }
  };
  d.showModal();
}
$('#batal').onclick = () => $('#dialog').close();

/* ---------- Tabel umum ---------- */
const lencana = (s) => `<span class="lencana ${esc(s)}">${esc(s)}</span>`;
let tombol = [];
function aksi(label, fn, kelas = 'sekunder') {
  tombol.push(fn);
  return `<button class="${kelas}" data-i="${tombol.length - 1}">${label}</button>`;
}
function tabel(kepala, baris) {
  if (!baris.length) return '<div class="tabel kosong">Belum ada data.</div>';
  return `<div class="tabel"><table><tr>${kepala.map((k) => `<th>${k}</th>`).join('')}</tr>${
    baris.map((b) => `<tr>${b.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
}

/* ---------- Halaman ---------- */
const filter = {};
const qs = (hal) => '?' + new URLSearchParams(filter[hal] || {});

const kolomSpek = (s = {}) => [
  { nama: 'judul', label: 'Judul pesanan', nilai: s.judul },
  { nama: 'produk', label: 'Jenis produk (mis. Spanduk)', nilai: s.produk },
  { nama: 'ukuran', label: 'Ukuran', nilai: s.ukuran },
  { nama: 'bahan', label: 'Bahan', nilai: s.bahan },
  { nama: 'jumlah', label: 'Jumlah', tipe: 'number', nilai: s.jumlah },
];
const kolomDesain = (d = {}) => [
  { nama: 'nama_file', label: 'Nama berkas desain', nilai: d.nama_file },
  { nama: 'tautan', label: 'Tautan berkas (opsional, http/https)', nilai: d.tautan },
  { nama: 'catatan', label: 'Catatan', tipe: 'area', nilai: d.catatan },
];
const yakin = (judul, fn) => dialog(judul, [], fn, 'Ya, lanjutkan', true);

const HALAMAN = {
  async dashboard() {
    const d = await api('/dashboard');
    return `<h2>Dashboard ${esc(user.peran)}</h2><div class="angka">${Object.entries(d)
      .map(([k, v]) => `<div class="kartu"><b>${v}</b>${esc(k.replaceAll('_', ' '))}</div>`).join('')}</div>`;
  },

  async spesifikasi() {
    const data = await api('/spesifikasi' + qs('spesifikasi'));
    const f = filter.spesifikasi || {};
    return `<h2>Spesifikasi pesanan</h2>
    <form class="alat" data-filter="spesifikasi">
      <input name="cari" placeholder="Cari judul" value="${esc(f.cari)}">
      <input name="produk" placeholder="Filter jenis produk (persis)" value="${esc(f.produk)}">
      <select name="arsip"><option value="0">Aktif</option><option value="1" ${f.arsip === '1' ? 'selected' : ''}>Arsip</option></select>
      <button>Terapkan</button>
      ${operator() ? '' : aksi('+ Spesifikasi', () => dialog('Spesifikasi baru', kolomSpek(), (b) => api('/spesifikasi', 'POST', b)), '')}
    </form>
    ${tabel(['Judul', 'Pelanggan', 'Produk', 'Ukuran / bahan', 'Jumlah', 'Versi final', 'Aksi'], data.map((s) => [
      esc(s.judul), esc(s.pelanggan), esc(s.produk), `${esc(s.ukuran)}<br>${esc(s.bahan)}`, s.jumlah,
      s.versi_final ? 'v' + s.versi_final : '-',
      `<div class="aksi">${operator() ? '' :
        aksi('Ubah', () => dialog('Ubah spesifikasi', kolomSpek(s), (b) => api(`/spesifikasi/${s.id}`, 'PUT', b))) +
        aksi('Hapus', () => yakin(`Hapus "${s.judul}"?`, () => api(`/spesifikasi/${s.id}`, 'DELETE')), 'bahaya')}
        ${s.diarsipkan ? '' : aksi('Arsipkan', () => yakin(`Arsipkan "${s.judul}"?`, () => api(`/spesifikasi/${s.id}/arsip`, 'PATCH')))}</div>`,
    ]))}`;
  },

  async desain() {
    const [data, spek] = await Promise.all([api('/desain' + qs('desain')), operator() ? [] : api('/spesifikasi')]);
    const f = filter.desain || {};
    const tambah = () => dialog('Unggah versi desain', [
      { nama: 'spesifikasi_id', label: 'Pesanan', opsi: spek.map((s) => [s.id, s.judul]) }, ...kolomDesain(),
    ], (b) => api('/desain', 'POST', b));
    return `<h2>Desain dan versinya</h2>
    <form class="alat" data-filter="desain">
      <input name="cari" placeholder="Cari berkas atau judul" value="${esc(f.cari)}">
      <select name="status">${['', 'draf', 'diajukan', 'layak', 'revisi', 'disetujui', 'digantikan']
        .map((s) => `<option value="${s}" ${f.status === s ? 'selected' : ''}>${s || 'Semua status'}</option>`).join('')}</select>
      <button>Terapkan</button>
      ${operator() ? '' : aksi('+ Versi desain', tambah, '')}
    </form>
    ${tabel(['Pesanan', 'Versi', 'Berkas', 'Catatan', 'Status', 'Aksi'], data.map((d) => {
      let a = '';
      if (!operator() && d.status === 'draf') {
        a = aksi('Ajukan', () => dialog(`Ajukan versi ${d.versi}?`, [], () => api(`/desain/${d.id}/ajukan`, 'PATCH'), 'Ajukan'), '') +
          aksi('Ubah', () => dialog('Ubah desain', kolomDesain(d), (b) => api(`/desain/${d.id}`, 'PUT', b))) +
          aksi('Hapus', () => yakin(`Hapus versi ${d.versi}?`, () => api(`/desain/${d.id}`, 'DELETE')), 'bahaya');
      }
      if (operator() && d.status === 'diajukan') {
        a = aksi('Periksa', () => dialog(`Periksa ${d.judul} v${d.versi}`, [
          { nama: 'keputusan', label: 'Keputusan', opsi: [['layak', 'Layak cetak'], ['revisi', 'Perlu revisi']] },
          { nama: 'catatan', label: 'Catatan (wajib jika revisi)', tipe: 'area' },
        ], (b) => api(`/desain/${d.id}/periksa`, 'PATCH', b)), '');
      }
      if (!operator() && d.status === 'layak') {
        a = aksi('Jadikan final', () => dialog(`Jadikan versi ${d.versi} sebagai final?`, [],
          () => api(`/desain/${d.id}/setujui`, 'PATCH'), 'Setujui'), '');
      }
      if (operator() && d.status === 'disetujui' && !d.diproduksi) {
        a = aksi('Masuk produksi', () => dialog(`Produksi ${d.judul} v${d.versi}?`, [],
          () => api('/produksi', 'POST', { desain_id: d.id }), 'Mulai'), '');
      }
      return [esc(d.judul), 'v' + d.versi,
        d.tautan ? `<a href="${esc(d.tautan)}" target="_blank" rel="noopener">${esc(d.nama_file)}</a>` : esc(d.nama_file),
        esc(d.catatan), lencana(d.status), `<div class="aksi">${a}</div>`];
    }))}`;
  },

  async persetujuan() {
    const data = await api('/persetujuan');
    return `<h2>Persetujuan desain</h2>${tabel(['Waktu', 'Pesanan', 'Versi', 'Keputusan', 'Oleh', 'Catatan'],
      data.map((a) => [a.dibuat_pada, esc(a.judul), 'v' + a.versi, lencana(a.keputusan), esc(a.oleh), esc(a.catatan)]))}`;
  },

  async produksi() {
    const data = await api('/produksi' + qs('produksi'));
    const f = filter.produksi || {};
    return `<h2>Produksi</h2>
    <form class="alat" data-filter="produksi">
      <select name="status">${['', 'antre', 'diproses', 'selesai']
        .map((s) => `<option value="${s}" ${f.status === s ? 'selected' : ''}>${s || 'Semua status'}</option>`).join('')}</select>
      <button>Terapkan</button>
    </form>
    ${tabel(['Pesanan', 'Versi', 'Berkas', 'Jumlah', 'Status', 'Aksi'], data.map((p) => {
      const berikut = { antre: 'diproses', diproses: 'selesai' }[p.status];
      let a = '';
      if (operator() && berikut) {
        a = aksi(`Tandai ${berikut}`, () => dialog(`Tandai ${berikut}?`, [],
          () => api(`/produksi/${p.id}/status`, 'PATCH', { status: berikut }), 'Ya'), '');
      }
      if (operator() && p.status === 'selesai' && !p.diserahkan) {
        a = aksi('Serah terima', () => dialog('Serah terima pesanan', [
          { nama: 'penerima', label: 'Nama penerima' }, { nama: 'catatan', label: 'Catatan', tipe: 'area' },
        ], (b) => api('/serah-terima', 'POST', { ...b, produksi_id: p.id })), '');
      }
      return [esc(p.judul), 'v' + p.versi, esc(p.nama_file), p.jumlah, lencana(p.status), `<div class="aksi">${a}</div>`];
    }))}`;
  },

  async riwayat() {
    const data = await api('/riwayat' + qs('riwayat'));
    const f = filter.riwayat || {};
    return `<h2>Riwayat revisi</h2>
    <form class="alat" data-filter="riwayat">
      <input name="dari" type="date" aria-label="Dari tanggal" value="${esc(f.dari)}">
      <input name="sampai" type="date" aria-label="Sampai tanggal" value="${esc(f.sampai)}">
      <button>Terapkan</button>
    </form>
    ${tabel(['Waktu', 'Pesanan', 'Aksi', 'Keterangan', 'Oleh'], data.map((r) =>
      [r.dibuat_pada, esc(r.judul), esc(r.aksi.replaceAll('_', ' ')), esc(r.keterangan), esc(r.oleh)]))}`;
  },

  async 'serah-terima'() {
    const data = await api('/serah-terima');
    return `<h2>Serah terima</h2>${tabel(['Waktu', 'Pesanan', 'Versi', 'Penerima', 'Catatan'],
      data.map((t) => [t.dibuat_pada, esc(t.judul), 'v' + t.versi, esc(t.penerima), esc(t.catatan)]))}`;
  },
};

let urutan = 0;
async function render() {
  if (!token) return;
  const ini = ++urutan;
  const hal = HALAMAN[location.hash.slice(1)] ? location.hash.slice(1) : 'dashboard';
  $('#menu').innerHTML = MENU.map(([k, v]) => `<a href="#${k}" class="${k === hal ? 'aktif' : ''}">${v}</a>`).join('');
  const isi = $('#isi');
  isi.innerHTML = '<p class="kosong">Memuat...</p>';
  try {
    tombol = [];
    const html = await HALAMAN[hal]();
    if (ini !== urutan || !token) return;
    isi.innerHTML = html;
  } catch (e) {
    if (ini === urutan) isi.innerHTML = `<p class="kosong galat">${esc(e.message)}</p>`;
  }
}
$('#isi').onclick = (ev) => {
  const b = ev.target.closest('button[data-i]');
  if (b) { ev.preventDefault(); tombol[b.dataset.i](); }
};
$('#isi').onsubmit = (ev) => {
  ev.preventDefault();
  filter[ev.target.dataset.filter] = Object.fromEntries([...new FormData(ev.target)].filter(([, v]) => v));
  render();
};

function tampil() {
  $('#login').hidden = !!token;
  $('#app').hidden = !token;
  if (token) {
    $('#siapa').textContent = `${user.nama} (${user.peran})`;
    render();
  } else {
    $('#isi').innerHTML = '';
  }
}
window.onhashchange = render;
tampil();
