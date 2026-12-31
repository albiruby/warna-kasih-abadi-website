// Denah rumah, bukaan, dan perabot. Satuan meter; depan rumah (jalan) = +z, kiri dilihat dari jalan = -x.
import { Bangun, BAHAN, acak } from './bangun.js';
export { BAHAN };
export const T = 0.075, PLAFON = 3.0, TANAH = -0.3;       // setengah tebal dinding, tinggi plafon, muka tanah
const PI = Math.PI;

// ---- ruangan: x0,z0,x1,z1 = garis tengah dinding ----
export const RUANG = [
  { id: 'tamu', nama: 'Ruang tamu', k: [0, 8.6, 6, 12], lantai: 'ubin', lampu: [[2.2, 2.75, 10.3], [4.8, 2.9, 10.3]], blok: 'utama' },
  { id: 'keluarga', nama: 'Ruang keluarga', k: [0, 4.2, 6, 8.6], lantai: 'ubin', lampu: [[1.9, 2.9, 6.4], [4.6, 2.9, 6.4]], blok: 'utama' },
  { id: 'dapur', nama: 'Dapur & ruang makan', k: [0, 0, 6, 4.2], lantai: 'ubin', lampu: [[2.2, 1.95, 2.75], [2.4, 2.9, 1.1], [4.9, 2.9, 2]], blok: 'utama' },
  { id: 'utama', nama: 'Kamar tidur utama', k: [6, 7.4, 10, 12], lantai: 'kayu', lampu: [[8, 2.9, 9.7]] },
  { id: 'anak', nama: 'Kamar tidur anak', k: [6, 3.6, 10, 7.4], lantai: 'kayu', lampu: [[8, 2.9, 5.5]] },
  { id: 'mandi', nama: 'Kamar mandi', k: [6, 1.7, 10, 3.6], lantai: 'ubinkecil', lampu: [[7.4, 2.9, 2.65], [9.3, 2.9, 2.65]] },
  { id: 'cuci', nama: 'Area cuci', k: [6, 0, 10, 1.7], lantai: 'ubinkecil', lampu: [[8, 2.9, .9]] },
];
export const LUAR = { id: 'teras', nama: 'Teras & dinding luar' };

// ---- bukaan di garis dinding: sumbu 'x' = dinding membujur di x=at, 'z' = di z=at ----
export const BUKAAN = [
  { jenis: 'pintu', id: 'depan', nama: 'pintu depan', s: 'z', at: 12, a: 4.25, b: 5.25, y0: 0, y1: 2.25, engsel: 'b', arah: -1, warna: '#7a4a2a' },
  { jenis: 'pintu', id: 'utama', nama: 'pintu kamar utama', s: 'x', at: 6, a: 7.62, b: 8.47, y0: 0, y1: 2.15, engsel: 'a', arah: 1, warna: '#f1eee7' },
  { jenis: 'pintu', id: 'anak', nama: 'pintu kamar anak', s: 'x', at: 6, a: 6.33, b: 7.18, y0: 0, y1: 2.15, engsel: 'b', arah: 1, warna: '#f1eee7' },
  { jenis: 'pintu', id: 'mandi', nama: 'pintu kamar mandi', s: 'x', at: 6, a: 2.7, b: 3.48, y0: 0, y1: 2.15, engsel: 'b', arah: 1, warna: '#f1eee7' },
  { jenis: 'pintu', id: 'cuci', nama: 'pintu area cuci', s: 'x', at: 6, a: .8, b: 1.58, y0: 0, y1: 2.15, engsel: 'b', arah: 1, warna: '#f1eee7' },
  { jenis: 'lubang', s: 'z', at: 8.6, a: 3.5, b: 5.5, y0: 0, y1: 2.45 },
  { jenis: 'lubang', s: 'z', at: 4.2, a: 3.5, b: 5.5, y0: 0, y1: 2.45 },
  { jenis: 'jendela', s: 'z', at: 12, a: 1.0, b: 3.3, y0: .55, y1: 2.35, daun: 3 },
  { jenis: 'jendela', s: 'z', at: 12, a: 7.0, b: 9.0, y0: .8, y1: 2.35, daun: 2 },
  { jenis: 'jendela', s: 'x', at: 0, a: 9.5, b: 11.1, y0: 1.05, y1: 2.35, daun: 2 },
  { jenis: 'jendela', s: 'x', at: 0, a: 5.3, b: 7.6, y0: .3, y1: 2.4, daun: 3 },
  { jenis: 'jendela', s: 'x', at: 0, a: 2.0, b: 3.7, y0: .95, y1: 2.3, daun: 2 },
  { jenis: 'jendela', s: 'z', at: 0, a: 1.35, b: 3.05, y0: 1.15, y1: 2.2, daun: 2 },
  { jenis: 'jendela', s: 'x', at: 10, a: 4.8, b: 6.4, y0: .95, y1: 2.3, daun: 2 },
  { jenis: 'jendela', s: 'x', at: 10, a: 2.2, b: 3.0, y0: 1.75, y1: 2.35, daun: 1 },
  { jenis: 'jendela', s: 'z', at: 0, a: 7.6, b: 9.2, y0: 1.2, y1: 2.25, daun: 2 },
];
const GARIS = [['x', 0, 0, 12], ['x', 10, 0, 12], ['x', 6, 0, 12], ['z', 0, 0, 10], ['z', 12, 0, 10], ['z', 4.2, 0, 6], ['z', 8.6, 0, 6], ['z', 1.7, 6, 10], ['z', 3.6, 6, 10], ['z', 7.4, 6, 10]];

// ---- bidang datar yang punya peta cahaya: dinding, lantai, plafon, tanah ----
function bidangRata() {
  const B = [];
  const lubang = (s, at, u0, flip) => BUKAAN.filter(o => o.s === s && o.at === at).map(o => ({ a: flip ? u0 - o.b : o.a - u0, b: flip ? u0 - o.a : o.b - u0, y0: o.y0, y1: o.y1 }));
  // dinding: o = titik asal, u = arah mendatar, tinggi ke atas
  const dinding = (ruang, sisi, nama, s, at, geser, a0, a1, y0, y1, n) => {
    const p = [], L = a1 - a0; const o = s === 'x' ? [at + geser, y0, a0] : [a0, y0, at + geser], u = s === 'x' ? [0, 0, 1] : [1, 0, 0];
    for (const h of lubang(s, at, a0)) if (h.b > 0 && h.a < L) p.push({ a: Math.max(0, h.a), b: Math.min(L, h.b), y0: h.y0 - y0, y1: h.y1 - y0 });
    B.push({ jenis: 'dinding', ruang, sisi, nama, o, u, v: [0, 1, 0], n, w: L, h: y1 - y0, lubang: p, rapat: 26 });
  };
  for (const r of RUANG) {
    const [x0, z0, x1, z1] = r.k;
    dinding(r.id, 'belakang', 'dinding belakang', 'z', z0, T, x0 + T, x1 - T, 0, PLAFON, [0, 0, 1]);
    dinding(r.id, 'depan', 'dinding depan', 'z', z1, -T, x0 + T, x1 - T, 0, PLAFON, [0, 0, -1]);
    dinding(r.id, 'kiri', 'dinding kiri', 'x', x0, T, z0 + T, z1 - T, 0, PLAFON, [1, 0, 0]);
    dinding(r.id, 'kanan', 'dinding kanan', 'x', x1, -T, z0 + T, z1 - T, 0, PLAFON, [-1, 0, 0]);
    B.push({ jenis: 'lantai', ruang: r.id, corak: r.lantai, o: [x0 - (x0 === 6 ? 0 : 0), 0, z0], u: [1, 0, 0], v: [0, 0, 1], n: [0, 1, 0], w: x1 - x0, h: z1 - z0, lubang: [], rapat: 26 });
    B.push({ jenis: 'plafon', ruang: r.id, corak: 'plafon', o: [x0 + T, PLAFON, z0 + T], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0], w: x1 - x0 - 2 * T, h: z1 - z0 - 2 * T, lubang: [], rapat: 14 });
  }
  dinding('teras', 'teras', 'dinding teras', 'z', 12, T, -T, 6, TANAH, 3.05, [0, 0, 1]);
  dinding('teras', 'depankamar', 'dinding depan kamar', 'z', 12, T, 6, 10 + T, TANAH, 3.05, [0, 0, 1]);
  dinding('teras', 'luarkiri', 'dinding luar kiri', 'x', 0, -T, -T, 12 + T, TANAH, 3.05, [-1, 0, 0]);
  dinding('teras', 'luarkanan', 'dinding luar kanan', 'x', 10, T, -T, 12 + T, TANAH, 3.05, [1, 0, 0]);
  const datar = (corak, x0, z0, x1, z1, y, rapat, n = 1) => B.push({ jenis: n > 0 ? 'lantai' : 'plafon', ruang: 'teras', corak, o: [x0, y, z0], u: [1, 0, 0], v: [0, 0, 1], n: [0, n, 0], w: x1 - x0, h: z1 - z0, lubang: [], rapat });
  datar('teras', -T, 12, 6, 14.3, 0, 26);
  datar('plafonkayu', -T, 12 + T, 6, 14.3, 2.9, 14, -1);
  datar('rumput', -2.6, 12, 12.6, 18.6, TANAH, 14);
  datar('rumput', -2.6, -2.6, 0, 12, TANAH, 7); datar('rumput', 10, -2.6, 12.6, 12, TANAH, 7); datar('rumput', 0, -2.6, 10, 0, TANAH, 7);
  datar('aspal', -14, 18.6, 24, 25, TANAH - .02, 3);
  return B;
}

// ---- perabot ----
const KAYU = '#b98a5c', KAYUTUA = '#7d5232', PUTIH = '#f4f2ec', KREM = '#e6ddcf', ABU = '#8d9096', ARANG = '#33363a', MERAH = '#c4240f', HIJAU = '#4f7a45', HIJAU2 = '#86aa5c', TANAHLIAT = '#b5643f', BAJA = '#c3c6c8';

function perabot(b, rnd) {
  const kaki = (w, d, h, t, c, bh = 'kayu', x = 0, z = 0) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.kotak(x + sx * (w / 2 - t / 2), 0, z + sz * (d / 2 - t / 2), t, h, t, c, bh); };
  const sofa = (w, d, c, dudukan, bantal = []) => {
    kaki(w - .1, d - .12, .12, .05, KAYUTUA, 'kayu', 0, d / 2);
    b.kotak(0, .12, d / 2, w, .2, d, c, 'kain', { r: .04 });
    const L = (w - .36) / dudukan;
    for (let i = 0; i < dudukan; i++) { const x = -w / 2 + .18 + L * (i + .5); b.kotak(x, .31, d / 2 + .09, L - .012, .16, d - .2, c, 'kain', { r: .055, s: .2 }); b.di(x, .44, .27, 0, () => b.kotak(0, 0, 0, L - .02, .43, .17, c, 'kain', { r: .07, s: .2 }), -.16); }
    b.kotak(0, .3, .09, w - .04, .48, .16, c, 'kain', { r: .05 });
    for (const s of [-1, 1]) b.kotak(s * (w / 2 - .09), .2, d / 2 + .01, .18, .42, d - .02, c, 'kain', { r: .055, s: .25 });
    for (const [x, k, r] of bantal) b.bantal(x, .67, .43, .42, .42, .15, k, { rx: PI / 2 - .28, rz: r || 0 });
    b.halang(-w / 2, 0, w / 2, d);
  };
  const pot = (h, r, c) => b.putar(0, 0, 0, [[0, 0], [r * .72, 0], [r, h * .92], [r, h], [r * .88, h], [r * .84, h - .04], [0, h - .04]], c, 'polos', { n: 20 });
  const tanamanLebar = (h, r, n, pj) => { pot(h, r, PUTIH); for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd() * .5, t = .75 + rnd() * .65, p = pj * (.65 + rnd() * .5); b.helai(0, h - .05, 0, a, p, p * .3, t, .9 + rnd() * .5, '#2f5f37', i % 3 ? '#4d8a48' : '#79a95a'); } };
  const lidah = (h, r, n, pj) => { pot(h, r, TANAHLIAT); for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt(i / n) * r * .6; b.helai(Math.cos(a) * q, h - .05, Math.sin(a) * q, a + rnd(), pj * (.6 + rnd() * .5), .07, 1.5 - rnd() * .14, .1, '#3d6b46', '#9db36a'); } };
  const lukisan = (w, h, warna, gaya) => {   // bingkai menempel dinding, muka ke +z, alas y=0
    b.kotak(0, 0, .015, w, h, .03, KAYU, 'kayu', { tanpa: 'bawah' }); b.kotak(0, .025, .02, w - .05, h - .05, .026, '#faf8f2', 'polos');
    if (gaya === 'bukit') { warna.forEach((c, i) => { const y0 = .06, H = (h - .12) * (1 - i / warna.length); b.petak(13, 2, (p, q) => { const t = p / 12; return { p: [(t - .5) * (w - .14), y0 + (q ? H * (.86 + .14 * Math.sin(t * 5 + i * 2.1)) : 0), .034 + i * .0006], n: [0, 0, 1], u: 0, w: 0 }; }, [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)), 0); }); }
    else warna.forEach(([c, x, y, r]) => b.di(x, y, .0345 + r * .001, 0, () => b.petak(25, 2, (p, q) => { const t = p / 24 * PI * 2; return { p: [Math.cos(t) * r * q, Math.sin(t) * r * q, 0], n: [0, 0, 1], u: 0, w: 0 }; }, [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)), 0)));
  };
  const karpet = (w, d, c, c2) => { b.kotak(0, 0, 0, w, .014, d, c, 'kain', { s: .15 }); b.kotak(0, .001, 0, w - .24, .015, d - .24, c2, 'kain', { s: .15 }); b.kotak(0, .002, 0, w - .32, .016, d - .32, c, 'kain', { s: .15 }); };
  const lampuDinding = () => { b.silinder(0, 0, 0, .045, .02, PUTIH, 'polos'); };
  const gorden = (l, y0, y1, c) => { for (const s of [-1, 1]) { const w = .42, n = 37; b.petak(n, 9, (i, j) => { const t = i / (n - 1), q = j / 8, f = Math.sin(t * PI * 9), x = s * (l / 2 + .12 - t * w * (1 + .1 * (1 - q))); return { p: [x, y0 + (y1 - y0) * q, .1 + f * .026 * (1.15 - .4 * q)], n: [-Math.cos(t * PI * 9) * .75 * s, 0, .8], u: t * 1.4, w: q * 2 }; }, [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)), BAHAN.kain, true); } b.tabung([[-l / 2 - .24, y1 + .02, .1], [l / 2 + .24, y1 + .02, .1]], .013, KAYUTUA, 'kayu'); for (const s of [-1, 1]) b.bola(s * (l / 2 + .25), y1 + .02, .1, .026, KAYUTUA, 'kayu'); };
  const downlight = (x, z) => { b.putar(x, PLAFON - .012, z, [[.085, 0], [.1, .012]], PUTIH, 'polos', { n: 20 }); b.di(x, PLAFON - .006, z, 0, () => b.petak(21, 2, (i, q) => { const t = i / 20 * PI * 2; return { p: [Math.cos(t) * .085 * q, 0, Math.sin(t) * .085 * q], n: [0, -1, 0], u: 0, w: 0 }; }, [255, 250, 240], BAHAN.lampu)); };
  const gantung = (y, r, c) => { b.tabung([[0, PLAFON, 0], [0, y + .2, 0]], .006, ARANG, 'polos', 6); b.silinder(0, PLAFON - .03, 0, .05, .03, c, 'polos'); b.putar(0, y, 0, [[r, 0], [r * .86, r * .42], [r * .42, r * .78], [.03, r * .92], [.03, r * 1.1], [0, r * 1.1]], c, 'polos', { n: 28, dua: true }); b.bola(0, y + r * .3, 0, r * .28, '#fff6e0', 'lampu', { k: 6, n: 12 }); };
  const ac = () => { b.kotak(0, 0, .11, .9, .29, .2, PUTIH, 'kilap', { r: .04 }); b.kotak(0, .035, .2, .8, .02, .03, '#b9bcbd', 'polos'); b.kotak(0, .07, .212, .8, .004, .004, '#b9bcbd', 'polos'); };
  const buku = (w, d, tmax) => { let x = -w / 2; const W = ['#8c3b2e', '#2f4b63', '#d8b25a', '#e9e2d2', '#54705a', '#3a3d42', '#c98a5b', '#a9b7bd']; while (x < w / 2 - .03) { const t = .018 + rnd() * .028, h = tmax * (.68 + rnd() * .32); if (x + t > w / 2) break; b.kotak(x + t / 2, 0, 0, t - .002, h, d * (.8 + rnd() * .2), W[Math.floor(rnd() * W.length)], 'polos', { tanpa: 'bawah' }); x += t; } };
  const kursiMakan = () => { for (const sx of [-1, 1]) { b.tabung([[sx * .2, 0, .2], [sx * .19, .44, .19]], .016, KAYU, 'kayu'); b.tabung([[sx * .2, 0, -.21], [sx * .19, .44, -.19], [sx * .18, .86, -.25]], .016, KAYU, 'kayu'); } b.kotak(0, .42, 0, .44, .03, .43, KAYU, 'kayu', { r: .012 }); b.kotak(0, .445, 0, .41, .035, .4, KREM, 'kain', { r: .017 }); b.di(0, .64, -.225, 0, () => b.kotak(0, 0, 0, .4, .22, .022, KAYU, 'kayu', { r: .01 }), -.14); };
  const laci = (w, h, x, y, z, c, bh = 'polos', gagang = 'atas') => { b.kotak(x, y, z, w - .008, h - .008, .02, c, bh, { r: .003 }); if (gagang === 'atas') b.kotak(x, y + h - .05, z + .02, Math.min(.16, w * .4), .012, .014, BAJA, 'logam'); if (gagang === 'kiri' || gagang === 'kanan') b.kotak(x + (gagang === 'kiri' ? -1 : 1) * (w / 2 - .05), y + h / 2 - .1, z + .02, .012, .2, .014, BAJA, 'logam'); };

  // === TERAS ===
  for (const x of [.12, 5.88]) { b.kotak(x, 0, 14.12, .24, 2.92, .24, PUTIH, 'polos', { s: .4 }); b.kotak(x, 0, 14.12, .3, .3, .3, '#6d6f70', 'polos'); b.halang(x - .15, 13.97, x + .15, 14.27); }
  for (const x of [1.35, 2.95]) b.di(x, 0, 12.75, x < 2 ? .25 : -.25, () => {
    for (const sx of [-1, 1]) { b.kotak(sx * .29, 0, .25, .045, .62, .045, KAYUTUA, 'kayu'); b.kotak(sx * .29, 0, -.25, .045, .86, .045, KAYUTUA, 'kayu'); b.kotak(sx * .29, .6, 0, .06, .03, .58, KAYUTUA, 'kayu', { r: .01 }); }
    b.kotak(0, .34, 0, .56, .04, .54, KAYUTUA, 'kayu'); b.kotak(0, .38, .02, .53, .09, .5, KREM, 'kain', { r: .035 }); for (let i = 0; i < 6; i++) b.kotak(-.22 + i * .088, .38, -.25, .035, .44, .02, KAYUTUA, 'kayu'); b.kotak(0, .82, -.25, .6, .05, .035, KAYUTUA, 'kayu'); b.halang(-.32, -.3, .32, .3);
  });
  b.di(2.15, 0, 12.7, 0, () => { b.silinder(0, .5, 0, .27, .03, KAYUTUA, 'kayu', { n: 24 }); b.silinder(0, 0, 0, .025, .5, ARANG, 'logam'); b.silinder(0, 0, 0, .17, .02, ARANG, 'logam', { n: 20 }); b.putar(.08, .53, 0, [[0, 0], [.035, 0], [.042, .07], [.036, .07], [.03, .01], [0, .01]], PUTIH, 'kilap'); b.putar(-.1, .53, .05, [[0, 0], [.035, 0], [.042, .07], [.036, .07], [.03, .01], [0, .01]], PUTIH, 'kilap'); b.halang(-.2, -.2, .2, .2); });
  b.di(.5, 0, 12.5, 0, () => { tanamanLebar(.42, .22, 13, .8); b.halang(-.22, -.22, .22, .22); });
  b.di(5.6, 0, 12.45, 0, () => { lidah(.36, .19, 14, .75); b.halang(-.2, -.2, .2, .2); });
  b.kotak(4.75, 0, 12.55, .95, .018, .55, '#6b5a48', 'kain'); b.kotak(4.75, .002, 12.55, .83, .018, .43, '#8a765e', 'kain');
  for (const [x, a] of [[5.42, .12], [5.53, -.06]]) b.di(x, 0, 13.0, a, () => { b.kotak(0, 0, 0, .085, .022, .25, ARANG, 'polos', { r: .01 }); b.tabung([[-.035, .02, -.02], [0, .05, -.05], [.035, .02, -.02]], .006, MERAH, 'polos', 6); });
  b.di(3.75, 1.95, 12 + T, 0, () => { b.kotak(0, 0, .05, .12, .26, .1, ARANG, 'logam', { tanpa: 'bawah' }); b.kotak(0, .03, .055, .1, .2, .1, '#fff3d6', 'lampu'); });
  for (const x of [1.4, 4.4]) b.di(x, 2.9 - PLAFON, 13.2, 0, () => downlight(0, 0));
  b.kotak(3, -.15, 14.52, 2.6, .15, .45, '#c9c4ba', 'polos', { tanpa: 'bawah' }); b.kotak(3, -.3, 14.62, 2.9, .15, .75, '#bdb8ae', 'polos', { tanpa: 'bawah' });
  b.kotak(2.96, -.3, 14.2, 6.1, .29, .2, '#c9c4ba', 'polos', { tanpa: 'bawah' }); b.kotak(-.06, -.3, 13.2, .04, .29, 2.2, '#c9c4ba', 'polos'); b.kotak(6.0, -.3, 13.2, .04, .29, 2.2, '#c9c4ba', 'polos');

  // === RUANG TAMU ===
  b.di(T + .04, 0, 10.35, PI / 2, () => sofa(2.05, .88, '#8b9298', 3, [[-.72, MERAH, .12], [-.38, KREM, -.08], [.7, '#4c5a63', -.12]]));
  b.di(2.75, 0, 9.75, -PI / 2 + .15, () => sofa(.82, .8, KREM, 1, [[0, '#8b9298', .05]]));
  b.di(2.75, 0, 11.0, -PI / 2 - .12, () => sofa(.82, .8, KREM, 1));
  b.di(1.75, 0, 10.35, 0, () => karpet(2.0, 2.5, '#c9bfae', '#8d8577'));
  b.di(1.62, 0, 10.35, 0, () => { b.kotak(0, .34, 0, .6, .035, 1.05, KAYU, 'kayu', { r: .015 }); b.kotak(0, .14, 0, .5, .02, .92, KAYU, 'kayu'); kaki(.54, .98, .34, .045, KAYU); b.halang(-.3, -.52, .3, .52); b.di(-.02, .375, .22, .2, () => { b.kotak(0, 0, 0, .21, .022, .28, '#2f4b63', 'polos'); b.kotak(.01, .022, 0, .19, .018, .25, '#e9e2d2', 'polos'); }); b.di(.03, .375, -.22, 0, () => { b.putar(0, 0, 0, [[0, 0], [.05, 0], [.085, .06], [.05, .15], [.03, .19], [.036, .21], [.028, .21], [.022, .18], [0, .1]], '#d9d3c6', 'kilap', { n: 20 }); for (let i = 0; i < 7; i++) b.helai(0, .19, 0, i * 2.4, .24 + rnd() * .1, .05, 1.35 - rnd() * .3, .7, HIJAU, HIJAU2); }); });
  b.di(1.75, 0, 8.6 + T, 0, () => { b.kotak(0, .18, .2, 1.5, .5, .38, KAYU, 'kayu', { s: .3 }); for (let i = 0; i < 3; i++) laci(.49, .47, -.495 + i * .495, .195, .395, PUTIH, 'polos'); kaki(1.4, .3, .18, .035, ARANG, 'logam', 0, .2); b.halang(-.75, 0, .75, .4);
    b.di(-.5, .68, .2, 0, () => { b.silinder(0, 0, 0, .075, .02, ARANG, 'logam', { n: 20 }); b.silinder(0, .02, 0, .012, .3, ARANG, 'logam'); b.putar(0, .28, 0, [[.13, 0], [.095, .19]], '#fbf3e2', 'lampu', { dua: true, n: 24 }); });
    b.di(.3, .68, .2, 0, () => buku(.32, .17, .24)); b.putar(.62, .68, .2, [[0, 0], [.055, 0], [.075, .08], [.04, .2], [.045, .24], [.03, .24], [0, .1]], MERAH, 'kilap', { n: 20 });
    b.di(0, 1.35, 0, 0, () => lukisan(1.15, .78, ['#e8c9a0', '#d99a72', '#a86a56', '#5c4a52'], 'bukit')); });
  b.di(.42, 0, 9.02, 0, () => { tanamanLebar(.4, .2, 12, .85); b.halang(-.2, -.2, .2, .2); });
  b.di(6 - T, 0, 9.7, -PI / 2, () => { b.kotak(0, .08, .16, .95, .9, .3, PUTIH, 'polos', { s: .3 }); b.kotak(0, 0, .16, .9, .08, .26, ARANG, 'polos'); b.kotak(0, .98, .165, 1.0, .03, .33, KAYU, 'kayu', { r: .008 }); for (const s of [-1, 1]) for (const y of [.09, .53]) laci(.47, .44, s * .235, y, .315, PUTIH); b.halang(-.5, 0, .5, .33); b.di(-.3, 1.01, .16, 0, () => { b.silinder(0, 0, 0, .07, .1, TANAHLIAT, 'polos', { r1: .08 }); for (let i = 0; i < 12; i++) b.helai(0, .09, 0, i * 2.4, .16 + rnd() * .1, .07, 1.3 - rnd() * .7, .9, HIJAU, HIJAU2); }); b.kotak(.25, 1.01, .16, .24, .05, .17, KREM, 'polos', { r: .01 });
    b.di(0, 1.35, 0, 0, () => { b.putar(0, 0, 0, [[0, 0], [0, 0]], PUTIH); b.di(0, .28, .018, 0, () => b.petak(41, 2, (i, q) => { const t = i / 40 * PI * 2; return { p: [Math.cos(t) * .31 * q, Math.sin(t) * .31 * q, 0], n: [0, 0, 1], u: 0, w: 0 }; }, [235, 238, 240], BAHAN.cermin)); const c = []; for (let i = 0; i <= 40; i++) c.push([Math.cos(i / 40 * PI * 2) * .32, .28 + Math.sin(i / 40 * PI * 2) * .32, .015]); b.tabung(c, .016, KAYU, 'kayu', 8); }); });
  b.di(2.15, 0, 12 - T, PI, () => gorden(2.3, .06, 2.62, '#e9e3d8'));
  for (const [x, z] of [[2.2, 9.4], [2.2, 11.2], [4.8, 9.4], [4.8, 11.2]]) downlight(x, z);

  // === RUANG KELUARGA ===
  b.di(1.85, 0, 4.2 + T, 0, () => { b.kotak(0, .16, .22, 2.3, .36, .42, KAYU, 'kayu', { s: .3 }); b.kotak(0, 0, .22, 2.1, .16, .34, ARANG, 'polos'); for (let i = 0; i < 4; i++) if (i !== 1 && i !== 2) laci(.56, .33, -.855 + i * .57, .175, .43, PUTIH); b.kotak(0, .2, .425, 1.1, .28, .012, '#4a4d51', 'polos'); b.kotak(0, .335, .433, 1.1, .008, .006, ARANG, 'polos'); b.halang(-1.15, 0, 1.15, .44);
    b.kotak(0, .72, .05, 1.42, .82, .045, '#101214', 'kilap', { r: .008 }); b.kotak(0, .725, .073, 1.4, .8, .002, '#1c2126', 'kilap'); b.kotak(.02, .52, .3, .75, .055, .08, '#26282b', 'kain', { r: .02 });
    b.di(-.95, .52, .22, 0, () => { b.silinder(0, 0, 0, .065, .13, PUTIH, 'kilap', { r1: .075, n: 20 }); for (let i = 0; i < 11; i++) b.helai(0, .12, 0, i * 2.4, .2 + rnd() * .12, .06, 1.35 - rnd() * .7, .9, HIJAU, HIJAU2); }); b.di(.95, .52, .22, 0, () => { b.kotak(0, 0, 0, .2, .025, .15, MERAH, 'polos'); b.kotak(0, .025, 0, .18, .025, .14, KREM, 'polos'); b.bola(0, .085, 0, .035, BAJA, 'logam'); }); });
  b.di(1.85, 0, 8.05, PI, () => sofa(2.35, .92, '#5d6d72', 3, [[-.85, '#d8b25a', -.1], [.5, KREM, .1], [.86, '#8c9ea3', -.1]]));
  b.di(1.85, 0, 6.35, 0, () => karpet(2.6, 1.9, '#ddd5c7', '#a39a8b'));
  b.di(1.85, 0, 6.35, 0, () => { b.silinder(-.2, .36, 0, .38, .03, KAYU, 'kayu', { n: 32 }); b.silinder(.32, .28, .12, .26, .03, PUTIH, 'kilap', { n: 28 }); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + .4; b.tabung([[-.2 + Math.cos(a) * .3, 0, Math.sin(a) * .3], [-.2 + Math.cos(a) * .22, .36, Math.sin(a) * .22]], .016, KAYUTUA, 'kayu'); b.tabung([[.32 + Math.cos(a) * .2, 0, .12 + Math.sin(a) * .2], [.32 + Math.cos(a) * .15, .28, .12 + Math.sin(a) * .15]], .014, KAYUTUA, 'kayu'); } b.putar(-.2, .39, 0, [[0, 0], [.07, 0], [.14, .055], [.13, .055], [.06, .012], [0, .012]], '#c9b79a', 'kayu', { n: 24 }); for (const [x, z, c] of [[-.23, .02, '#d9822b'], [-.16, -.02, '#d9822b'], [-.2, .05, '#c9b23a']]) b.bola(x, .435, z, .036, c, 'polos', { n: 12 }); b.kotak(.33, .31, .1, .17, .018, .05, ARANG, 'polos', { r: .006 }); b.halang(-.55, -.36, .56, .36); });
  b.di(6 - T, 0, 5.2, -PI / 2, () => { const W = 1.5; b.kotak(0, 0, .015, W, 2.05, .02, KREM, 'polos'); for (const x of [-W / 2, 0, W / 2]) b.kotak(x, 0, .17, .028, 2.05, .32, KAYU, 'kayu', { s: .35 }); for (let i = 0; i <= 5; i++) b.kotak(0, .05 + i * .39, .17, W, .028, .31, KAYU, 'kayu', { tanpa: '' }); b.halang(-W / 2 - .02, 0, W / 2 + .02, .34);
    for (const [x, i, w] of [[-.42, 1, .55], [.3, 1, .4], [-.3, 2, .4], [.42, 3, .5], [-.42, 4, .5]]) b.di(x, .078 + i * .39, .17, 0, () => buku(w, .2, .28)); for (const x of [-.375, .375]) b.kotak(x, .08, .18, .66, .3, .27, '#b79f7c', 'kain', { r: .03 });
    b.di(.4, .078 + .78, .17, 0, () => { b.silinder(0, 0, 0, .06, .1, PUTIH, 'kilap', { r1: .07 }); for (let i = 0; i < 12; i++) b.helai(0, .09, 0, i * 2.4, .17 + rnd() * .1, .055, 1.1 - rnd() * .7, 1.3, HIJAU, HIJAU2); }); b.putar(-.45, .078 + 1.17, .17, [[0, 0], [.06, 0], [.1, .09], [.045, .19], [.05, .22], [0, .1]], '#54705a', 'kilap', { n: 20 }); b.putar(-.22, .078 + 1.17, .17, [[0, 0], [.045, 0], [.06, .05], [.03, .12], [0, .06]], '#d8b25a', 'kilap', { n: 20 }); b.di(.4, .078 + 1.56, .06, 0, () => lukisan(.24, .3, [['#c4240f', .02, .17, .05], ['#2f4b63', -.03, .11, .035]], 'x')); b.bola(.12, .078 + 1.56 + .07, .17, .07, KAYU, 'kayu'); });
  b.di(.45, 0, 8.15, 0, () => { b.silinder(0, 0, 0, .14, .025, ARANG, 'logam', { n: 24 }); b.silinder(0, .02, 0, .012, 1.4, ARANG, 'logam'); b.putar(0, 1.38, 0, [[.2, 0], [.14, .27]], '#fbf0da', 'lampu', { n: 28, dua: true }); b.halang(-.14, -.14, .14, .14); });
  b.di(.42, 0, 4.75, 0, () => { lidah(.34, .18, 13, .8); b.halang(-.18, -.18, .18, .18); });
  b.di(T, 0, 6.45, PI / 2, () => gorden(2.3, .04, 2.66, '#d9d4c8'));
  b.di(1.85, 2.5, 8.6 - T, PI, () => ac());
  b.di(1.85, 1.35, 8.6 - T, PI, () => { b.di(-.55, 0, 0, 0, () => lukisan(.5, .68, [['#d8b25a', .02, .42, .13], ['#5d6d72', -.05, .26, .1], ['#c98a5b', .08, .2, .06]], 'x')); lukisan(.5, .68, ['#cfd8d3', '#9db0a5', '#5f7a6d'], 'bukit'); b.di(.55, 0, 0, 0, () => lukisan(.5, .68, [['#8c3b2e', 0, .3, .13], ['#e8c9a0', .06, .46, .07]], 'x')); });
  for (const [x, z] of [[1, 5.4], [2.9, 5.4], [1, 7.4], [2.9, 7.4], [4.6, 5.4], [4.6, 7.4]]) downlight(x, z);

  // === DAPUR & RUANG MAKAN ===
  b.di(2.2, 0, T, 0, () => {     // meja dapur sepanjang dinding belakang
    const W = 4.0, x0 = -W / 2; b.kotak(0, .1, .29, W, .76, .56, PUTIH, 'polos', { s: .3 }); b.kotak(0, 0, .26, W - .04, .1, .46, ARANG, 'polos'); b.kotak(0, .86, .31, W + .02, .04, .64, '#dcd8d0', 'kilap', { r: .008, s: .25 }); b.halang(x0, 0, W / 2, .63);
    const hj = '#7f9183'; for (let i = 0; i < 8; i++) { const x = x0 + .25 + i * .5; if (i === 5 || i === 6) continue; if (i === 1) for (let j = 0; j < 3; j++) laci(.5, .25, x, .105 + j * .25, .58, hj); else laci(.5, .75, x, .105, .58, hj, 'polos', i % 2 ? 'kiri' : 'kanan'); }
    b.kotak(1.0, .11, .58, .98, .74, .02, '#26282b', 'kilap', { r: .005 }); b.kotak(1.0, .72, .61, .7, .02, .025, BAJA, 'logam', { r: .008 }); b.kotak(1.0, .16, .592, .78, .48, .004, '#0f1113', 'kilap');
    // kompor tanam
    b.kotak(1.0, .9, .3, .74, .012, .44, '#17191b', 'kilap', { r: .005 }); for (const [x, z] of [[.82, .3], [1.18, .3]]) { b.silinder(x, .912, z, .06, .014, '#3a3d40', 'logam', { n: 20 }); for (let k = 0; k < 4; k++) b.di(x, .925, z, k * PI / 2 + .78, () => b.kotak(0, 0, .07, .012, .014, .09, '#2b2d30', 'polos')); } for (const x of [.94, 1.0, 1.06]) b.silinder(x, .912, .48, .015, .016, BAJA, 'logam', { n: 12 });
    b.putar(1.18, .94, .3, [[0, 0], [.1, 0], [.105, .11], [.098, .11], [.092, .01], [0, .01]], '#b5472f', 'kilap', { n: 24 }); b.putar(1.18, 1.05, .3, [[.106, 0], [.07, .025], [.014, .032], [.018, .05], [0, .052]], '#b5472f', 'kilap', { n: 24 }); for (const s of [-1, 1]) b.kotak(1.18 + s * .125, 1.01, .3, .05, .015, .05, '#26282b', 'polos', { r: .005 });
    b.di(1.0, 1.62, 0, 0, () => { b.kotak(0, 0, .22, .8, .07, .42, BAJA, 'logam'); b.putar(0, .07, .2, [[.32, 0], [.14, .22], [.14, .8]], BAJA, 'logam', { n: 4, tajam: 2 }); });
    // bak cuci piring + keran
    b.kotak(0, .895, .3, .62, .008, .42, BAJA, 'logam', { r: .003 }); b.kotak(0, .9, .3, .54, .004, .34, '#6f7478', 'logam'); b.kotak(0, .903, .3, .5, .002, .3, '#4e5256', 'logam'); b.tabung([[0, .9, .1], [0, 1.12, .1], [0, 1.18, .14], [0, 1.19, .2], [0, 1.15, .26], [0, 1.11, .27]], .012, BAJA, 'logam', 10); b.kotak(.05, .95, .1, .07, .012, .012, BAJA, 'logam');
    // lemari atas
    for (const [x, w] of [[-1.55, .9], [1.72, .56]]) { b.kotak(x, 1.5, .17, w, .72, .33, PUTIH, 'polos', { s: .3 }); for (const s of [-1, 1]) laci(w / 2, .71, x + s * w / 4, 1.505, .345, PUTIH, 'polos', s < 0 ? 'kanan' : 'kiri'); }
    b.kotak(-1.55, 1.485, .3, .8, .012, .04, '#fff3d6', 'lampu');
    // penanak nasi, talenan, botol, piring
    b.di(-1.55, .9, .3, 0, () => { b.putar(0, 0, 0, [[0, 0], [.12, 0], [.14, .05], [.14, .17], [.12, .22], [.05, .24], [0, .24]], PUTIH, 'kilap', { n: 28 }); b.kotak(0, .06, .135, .09, .07, .02, ARANG, 'kilap', { r: .008 }); b.kotak(0, .24, 0, .09, .018, .03, ARANG, 'polos', { r: .006 }); });
    b.di(-1.05, .9, .1, 0, () => { b.di(0, 0, 0, 0, () => b.kotak(0, 0, 0, .24, .36, .02, KAYU, 'kayu', { r: .008 }), -.14); b.di(.13, 0, .04, 0, () => b.kotak(0, 0, 0, .18, .27, .018, KAYUTUA, 'kayu', { r: .008 }), -.14); });
    for (const [x, c, h] of [[.45, '#7a8f3c', .22], [.53, '#5b2f1c', .2], [.6, MERAH, .17]]) b.putar(x, .9, .12, [[0, 0], [.03, 0], [.032, h * .6], [.013, h * .8], [.013, h], [0, h]], c, 'kilap', { n: 14 });
    for (let i = 0; i < 5; i++) b.putar(-.55, .9 + i * .011, .32, [[0, 0], [.06, 0], [.115, .014], [.11, .017], [0, .006]], i % 2 ? '#e7e2d6' : PUTIH, 'kilap', { n: 24 }); });
  b.di(2.2, .9, T, 0, () => { b.kotak(0, 0, .004, 4.0, .25, .008, '#e9ece8', 'kilap', { s: .3, tanpa: 'bawah' }); b.kotak(-1.42, .25, .004, 1.14, .36, .008, '#e9ece8', 'kilap', { s: .3 }); b.kotak(1.43, .25, .004, 1.14, .6, .008, '#e9ece8', 'kilap', { s: .3 }); });
  b.di(4.72, 0, T + .02, 0, () => { b.kotak(0, .03, .34, .7, 1.78, .64, '#c9cccd', 'logam', { r: .02, s: .3 }); b.kotak(0, 1.24, .663, .7, .008, .006, '#5a5d60', 'polos'); b.kotak(-.28, .75, .685, .018, .42, .025, '#8b8e91', 'logam', { r: .006 }); b.kotak(-.28, 1.3, .685, .018, .3, .025, '#8b8e91', 'logam', { r: .006 }); b.halang(-.36, 0, .36, .68); for (const [x, y, c] of [[.1, 1.45, MERAH], [.17, 1.55, '#d8b25a'], [.02, 1.6, '#2f4b63']]) b.kotak(x, y, .662, .05, .05, .006, c, 'polos'); });
  b.di(5.6, 0, .38, 0, () => { b.kotak(0, 0, 0, .32, .95, .32, PUTIH, 'kilap', { r: .025, s: .3 }); b.kotak(0, .62, .15, .24, .2, .03, ARANG, 'polos', { r: .01 }); for (const x of [-.05, .05]) b.kotak(x, .76, .18, .025, .03, .04, x < 0 ? '#2f6fb0' : MERAH, 'polos'); b.putar(0, .95, 0, [[.05, 0], [.06, .03], [.13, .09], [.135, .34], [.1, .39], [0, .39]], '#9cc4dc', 'kilap', { n: 24 }); b.halang(-.17, -.17, .17, .17); });
  b.di(2.2, 0, 2.75, 0, () => { b.kotak(0, .71, 0, 1.7, .035, .88, KAYU, 'kayu', { r: .014, s: .25 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.tabung([[sx * .74, 0, sz * .36], [sx * .68, .71, sz * .32]], .026, KAYU, 'kayu', 10); b.kotak(0, .64, 0, 1.36, .07, .62, KAYU, 'kayu', { tanpa: '' }); b.halang(-.85, -.44, .85, .44);
    for (const [x, z, r] of [[-.45, .5, PI], [.45, .5, PI], [-.45, -.5, 0], [.45, -.5, 0]]) b.di(x, 0, z, r, () => { kursiMakan(); b.halang(-.2, -.24, .2, .1); });
    for (const [x, z] of [[-.45, .25], [.45, .25], [-.45, -.25], [.45, -.25]]) { b.kotak(x, .745, z, .42, .003, .28, '#a89c88', 'kain'); b.putar(x, .748, z, [[0, 0], [.07, 0], [.12, .014], [.115, .018], [0, .006]], PUTIH, 'kilap', { n: 28 }); b.putar(x + .16, .748, z - Math.sign(z) * .09, [[0, 0], [.026, 0], [.032, .1], [.029, .1], [.024, .01], [0, .01]], '#cfe0e4', 'kilap', { n: 14 }); }
    b.putar(0, .745, 0, [[0, 0], [.06, 0], [.15, .07], [.14, .07], [.05, .014], [0, .014]], '#54705a', 'kilap', { n: 28 }); for (const [x, y, z, c, r] of [[-.05, .8, .02, '#d9822b', .042], [.04, .8, .04, '#c9423a', .04], [.02, .8, -.05, '#a9b83f', .042], [0, .855, 0, '#d9822b', .04]]) b.bola(x, y, z, r, c, 'polos', { n: 14 }); });
  b.di(2.2, 0, 2.75, 0, () => { for (const x of [-.42, .42]) b.di(x, 0, 0, 0, () => gantung(1.85, .19, ARANG)); });
  for (const [x, z] of [[.9, 1.1], [2.4, 1.1], [4.0, 1.1], [4.8, 3]]) downlight(x, z);
  b.di(1.7, 1.45, 4.2 - T, PI, () => { b.silinder(0, 0, 0, .001, .001, PUTIH); b.di(0, .18, 0, 0, () => { b.silinder(0, 0, 0, .17, .035, ARANG, 'polos', { n: 32 }); b.silinder(0, .036, 0, .155, .001, PUTIH, 'polos', { n: 32 }); b.kotak(0, .038, -.045, .009, .003, .09, ARANG); b.di(0, 0, 0, 1.1, () => b.kotak(0, .042, -.06, .006, .003, .125, ARANG)); }, PI / 2); });
  b.di(2.6, 1.3, 4.2 - T, PI, () => lukisan(.6, .8, [['#c98a5b', .05, .5, .13], ['#54705a', -.08, .32, .11], ['#e8c9a0', .1, .27, .07]], 'x'));

  // === KAMAR UTAMA ===
  b.di(10 - T, 0, 10.0, -PI / 2, () => { ranjang(1.8, 2.05, KAYU, '#8fa3a3', 2); });
  function ranjang(w, l, kayu, selimut, n, sprei = PUTIH) {
    b.kotak(0, .0, .035, w + .1, 1.12, .07, kayu, 'kayu', { r: .02, s: .3 }); b.kotak(0, .12, l / 2 + .05, w + .04, .2, l, kayu, 'kayu', { r: .015, s: .3 }); kaki(w - .1, l - .2, .12, .06, KAYUTUA, 'kayu', 0, l / 2 + .05);
    b.kotak(0, .31, l / 2 + .06, w - .02, .22, l - .06, sprei, 'kain', { r: .06, s: .2 }); b.kotak(0, .42, l * .64 + .06, w + .05, .135, l * .7, selimut, 'kain', { r: .055, s: .15 }); b.kotak(0, .535, l * .33 + .06, w + .045, .03, .3, sprei, 'kain', { r: .014, s: .15 });
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w / n); b.bantal(x, .66, .34, Math.min(.7, w / n - .1), .46, .19, sprei, { rx: .62 }); } if (n > 1) b.bantal(0, .7, .52, .45, .32, .14, '#b5643f', { rx: .8 }); b.halang(-w / 2 - .05, 0, w / 2 + .05, l + .06); }
  for (const z of [8.77, 11.23]) b.di(10 - T, 0, z, -PI / 2, () => { b.kotak(0, .12, .2, .46, .4, .38, KAYU, 'kayu', { s: .25 }); laci(.43, .18, 0, .33, .395, PUTIH); laci(.43, .18, 0, .14, .395, PUTIH); kaki(.42, .32, .12, .035, KAYUTUA, 'kayu', 0, .2); b.halang(-.23, 0, .23, .4); b.putar(0, .52, .19, [[0, 0], [.055, 0], [.07, .06], [.03, .15], [.012, .17], [.012, .22]], '#c9b79a', 'kilap', { n: 20 }); b.putar(0, .72, .19, [[.13, 0], [.09, .18]], '#fbf0da', 'lampu', { n: 24, dua: true }); });
  b.di(8.72, 0, 7.4 + T, 0, () => { b.kotak(0, 0, .3, 2.3, 2.3, .58, PUTIH, 'polos', { s: .35 }); for (let i = 0; i < 4; i++) { const x = -.8625 + i * .575; b.kotak(x, .06, .595, .565, 2.2, .02, i === 1 || i === 2 ? '#ddd6c9' : KAYU, i === 1 || i === 2 ? 'polos' : 'kayu', { r: .003, s: .35 }); b.kotak(x + (i % 2 ? -1 : 1) * .24, .95, .612, .014, .4, .016, ARANG, 'logam'); } b.halang(-1.15, 0, 1.15, .61); });
  b.di(6 + T, 0, 10.2, PI / 2, () => { b.kotak(0, .7, .22, 1.15, .035, .42, KAYU, 'kayu', { r: .01 }); b.kotak(0, .57, .21, 1.1, .13, .38, PUTIH, 'polos'); for (const s of [-1, 1]) laci(.53, .11, s * .27, .58, .4, PUTIH); kaki(1.05, .36, .58, .035, KAYU, 'kayu', 0, .22); b.halang(-.58, 0, .58, .44); b.kotak(0, .95, .02, .72, .98, .03, KAYU, 'kayu', { r: .012 }); b.kotak(0, .98, .036, .66, .92, .004, '#e9edf0', 'cermin'); b.silinder(0, .42, .72, .19, .07, '#b5643f', 'kain', { n: 24 }); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .78; b.tabung([[Math.cos(a) * .17, 0, .72 + Math.sin(a) * .17], [Math.cos(a) * .12, .42, .72 + Math.sin(a) * .12]], .013, KAYU, 'kayu'); } b.halang(-.18, .55, .18, .9); for (const [x, c, h, r] of [[-.42, '#d9b7a8', .12, .025], [-.35, PUTIH, .09, .03], [.4, '#54705a', .14, .022], [.33, '#d8b25a', .07, .03]]) b.putar(x, .735, .2, [[0, 0], [r, 0], [r, h * .7], [r * .4, h * .8], [r * .4, h], [0, h]], c, 'kilap', { n: 14 }); });
  b.di(8.15, 0, 10.0, 0, () => karpet(2.4, 2.7, '#d8d0c3', '#b3a998'));
  b.di(8.0, 0, 12 - T, PI, () => gorden(2.0, .05, 2.62, '#cfc6b8'));
  b.di(10 - T, 1.45, 10.0, -PI / 2, () => lukisan(1.3, .65, ['#dfe5e2', '#b9c8c4', '#8fa3a3', '#5f7476'], 'bukit'));
  b.di(6 + T, 2.45, 10.9, PI / 2, () => ac());
  b.di(6.5, 0, 11.5, 0, () => { tanamanLebar(.36, .18, 11, .7); b.halang(-.18, -.18, .18, .18); });
  for (const [x, z] of [[7, 8.9], [9, 8.9], [7, 10.9], [9, 10.9]]) downlight(x, z);

  // === KAMAR ANAK ===
  b.di(10 - T, 0, 3.6 + T + .56, -PI / 2, () => ranjang(.95, 2.0, PUTIH, '#e3a93f', 1, '#eef1f2'));
  b.di(10 - T, 0, 5.75, -PI / 2, () => { b.kotak(0, .7, .28, 1.2, .03, .54, KAYU, 'kayu', { r: .01 }); for (const s of [-1, 1]) { b.kotak(s * .57, 0, .28, .035, .7, .5, PUTIH, 'polos'); } b.kotak(.36, .42, .27, .4, .28, .46, PUTIH, 'polos'); laci(.39, .135, .36, .425, .5, '#6fa3b5'); laci(.39, .135, .36, .56, .5, '#6fa3b5'); b.halang(-.6, 0, .6, .55);
    b.di(-.42, .73, .16, .5, () => { b.silinder(0, 0, 0, .07, .02, MERAH, 'polos', { n: 20 }); b.tabung([[0, .02, 0], [-.03, .22, -.02], [.04, .38, .06]], .009, MERAH, 'polos'); b.di(.05, .33, .08, 0, () => b.putar(0, 0, 0, [[.07, 0], [.03, .08], [0, .09]], MERAH, 'polos', { n: 18, dua: true }), -.4); }); b.di(.35, .73, .15, 0, () => buku(.26, .16, .22)); b.kotak(0, .73, .32, .3, .008, .21, '#faf8f2'); b.di(.06, .738, .33, .4, () => b.kotak(0, 0, 0, .008, .008, .15, '#d8b25a')); b.silinder(-.2, .73, .13, .032, .09, '#6fa3b5', 'polos', { n: 16 }); for (let i = 0; i < 4; i++) b.tabung([[-.2 + (i - 1.5) * .01, .76, .13], [-.2 + (i - 1.5) * .022, .88, .125]], .004, [MERAH, '#54705a', '#d8b25a', '#2f4b63'][i], 'polos', 6); });
  b.di(9.12, 0, 5.8, PI / 2 + .25, () => { for (let i = 0; i < 5; i++) b.di(0, .05, 0, i * PI * 2 / 5, () => { b.kotak(0, 0, .13, .03, .025, .24, ARANG, 'polos'); b.bola(0, -.02, .24, .026, ARANG, 'polos', { n: 10, k: 6 }); }); b.silinder(0, .06, 0, .025, .36, BAJA, 'logam'); b.kotak(0, .42, 0, .44, .07, .42, '#6fa3b5', 'kain', { r: .03 }); b.kotak(0, .5, -.2, .05, .2, .02, ARANG, 'polos'); b.di(0, .62, -.2, 0, () => b.kotak(0, 0, 0, .4, .34, .055, '#6fa3b5', 'kain', { r: .027 }), -.1); b.halang(-.2, -.2, .2, .2); });
  b.di(9.18, 0, 7.4 - T, PI, () => { b.kotak(0, 0, .28, 1.35, 2.05, .54, PUTIH, 'polos', { s: .35 }); for (let i = 0; i < 3; i++) { const x = -.45 + i * .45; b.kotak(x, .06, .555, .44, 1.95, .02, ['#6fa3b5', PUTIH, '#e3a93f'][i], 'polos', { r: .003, s: .35 }); b.kotak(x + .16, .9, .575, .014, .25, .016, KAYU, 'kayu'); } b.halang(-.68, 0, .68, .57); });
  b.di(6 + T, 0, 4.75, PI / 2, () => { const W = 1.4; for (const x of [-W / 2, -W / 6, W / 6, W / 2]) b.kotak(x, 0, .17, .025, .8, .32, PUTIH, 'polos'); for (const y of [.03, .4, .78]) b.kotak(0, y, .17, W + .02, .025, .33, y > .7 ? KAYU : PUTIH, y > .7 ? 'kayu' : 'polos', { tanpa: '' }); b.halang(-.72, 0, .72, .34); [['#6fa3b5', -1, .06], ['#e3a93f', 0, .06], [MERAH, 1, .06], ['#54705a', 1, .43]].forEach(([c, i, y]) => b.kotak(i * W / 3, y, .18, .4, .26, .27, c, 'kain', { r: .02 })); b.di(-W / 3, .425, .16, 0, () => buku(.38, .2, .27)); b.di(0, .425, .16, 0, () => buku(.3, .2, .25));
    // boneka beruang, bola, balok
    b.di(-.42, .805, .17, .3, () => { const c = '#b58a5e'; b.bola(0, .09, 0, .085, c, 'kain', { n: 14 }); b.bola(0, .21, .01, .065, c, 'kain', { n: 14 }); for (const s of [-1, 1]) { b.bola(s * .05, .265, 0, .024, c, 'kain', { n: 10, k: 6 }); b.bola(s * .09, .1, .04, .032, c, 'kain', { n: 10, k: 6 }); b.bola(s * .055, .03, .09, .038, c, 'kain', { n: 10, k: 6 }); b.bola(s * .024, .225, .068, .007, '#1b1b1b', 'kilap', { n: 8, k: 6 }); } b.bola(0, .195, .07, .024, '#e2c9a4', 'kain', { n: 10, k: 6 }); b.bola(0, .204, .093, .008, '#1b1b1b', 'kilap', { n: 8, k: 6 }); });
    for (const [x, y, c, r] of [[.1, 0, MERAH, .2], [.19, 0, '#6fa3b5', -.1], [.145, .07, '#e3a93f', .5]]) b.di(x, .805 + y, .18, r, () => b.kotak(0, 0, 0, .068, .068, .068, c, 'polos', { r: .006 })); b.bola(.46, .895, .17, .09, '#e9e2d2', 'polos', { n: 20, k: 12 }); });
  b.di(7.75, 0, 5.55, 0, () => { b.silinder(0, 0, 0, .8, .014, '#6fa3b5', 'kain', { n: 44 }); b.silinder(0, .001, 0, .62, .015, '#eef1f2', 'kain', { n: 44 }); b.silinder(0, .002, 0, .4, .016, '#e3a93f', 'kain', { n: 40 }); });
  b.di(10 - T, 0, 5.6, -PI / 2, () => gorden(1.6, .8, 2.56, '#e6ecee'));
  b.di(8.35, 1.5, 3.6 + T, 0, () => { b.di(-.35, 0, 0, 0, () => lukisan(.42, .52, [['#e3a93f', .06, .34, .08], ['#6fa3b5', -.05, .2, .09]], 'x')); b.di(.2, 0, 0, 0, () => lukisan(.42, .52, ['#cfe3ea', '#8fc0a0', '#54705a'], 'bukit')); });
  b.di(6.95, 2.45, 7.4 - T, PI, () => ac());
  for (const [x, z] of [[7.1, 4.6], [8.9, 4.6], [7.1, 6.5], [8.9, 6.5]]) downlight(x, z);

  // === KAMAR MANDI ===
  b.di(7.25, 0, 1.7 + T, 0, () => { b.kotak(0, .3, .24, .9, .5, .46, KAYU, 'kayu', { s: .25 }); for (const s of [-1, 1]) laci(.44, .48, s * .22, .31, .475, KAYU, 'kayu', s < 0 ? 'kanan' : 'kiri'); b.kotak(0, .8, .25, .94, .035, .5, '#e9e6df', 'kilap', { r: .008 }); b.putar(0, .835, .26, [[0, 0], [.12, 0], [.2, .1], [.205, .12], [.19, .12], [.11, .015], [0, .012]], PUTIH, 'kilap', { n: 32, sx: 1.1, sz: .85 }); b.tabung([[0, .83, .06], [0, 1.06, .06], [0, 1.09, .09], [0, 1.08, .17], [0, 1.05, .18]], .012, BAJA, 'logam', 10); b.kotak(0, 1.09, .06, .02, .012, .06, BAJA, 'logam'); b.halang(-.46, 0, .46, .5); b.kotak(0, 1.2, .025, .8, .85, .025, ARANG, 'polos', { r: .01 }); b.kotak(0, 1.215, .039, .77, .82, .003, '#e9edf0', 'cermin'); b.silinder(.34, .835, .16, .033, .1, '#cfd8d3', 'kilap', { n: 16 }); for (const [x, c] of [[.33, MERAH], [.35, '#2f6fb0']]) b.tabung([[x, .86, .16], [x + (x - .34) * 3, 1.02, .155]], .005, c, 'polos', 6); b.putar(-.35, .835, .15, [[0, 0], [.03, 0], [.03, .11], [.01, .13], [.01, .16], [0, .16]], '#54705a', 'kilap', { n: 16 }); });
  b.di(8.35, 0, 1.7 + T, 0, () => { b.kotak(0, .37, .1, .4, .42, .18, PUTIH, 'kilap', { r: .03 }); b.kotak(0, .785, .1, .42, .03, .2, PUTIH, 'kilap', { r: .012 }); b.silinder(0, .815, .1, .022, .008, BAJA, 'logam', { n: 14 }); b.putar(0, 0, .4, [[0, 0], [.12, 0], [.115, .12], [.15, .28], [.19, .37], [.185, .39], [.13, .39]], PUTIH, 'kilap', { n: 32, sz: 1.3 }); b.kotak(0, 0, .2, .22, .36, .25, PUTIH, 'kilap', { r: .03 }); b.putar(0, .39, .4, [[.19, 0], [.19, .022], [.17, .04], [0, .04]], PUTIH, 'kilap', { n: 32, sz: 1.28 }); b.halang(-.21, 0, .21, .66); b.tabung([[.32, .75, .02], [.32, .75, .07], [.44, .75, .07]], .008, BAJA, 'logam'); b.di(.375, .75, .07, 0, () => b.silinder(0, -.05, 0, .05, .1, PUTIH, 'kain', { n: 20 }), 0, PI / 2); });
  b.di(10 - T, 0, 2.1, -PI / 2, () => { b.tabung([[0, .95, .03], [0, 2.1, .03], [0, 2.17, .08], [0, 2.17, .34]], .011, BAJA, 'logam', 10); b.silinder(0, 2.13, .36, .12, .02, BAJA, 'logam', { n: 28 }); b.kotak(0, .98, .05, .24, .045, .05, BAJA, 'logam', { r: .015 }); });
  b.kotak(9.02, .015, 2.1, .02, 2.0, .015, BAJA, 'logam'); b.kotak(9.02, 0, 2.3, .03, .02, 1.05, BAJA, 'logam'); b.kotak(9.02, 2.0, 2.3, .03, .025, 1.05, BAJA, 'logam'); b.kotak(9.02, 0, 2.82, .03, 2.02, .025, BAJA, 'logam'); b.halang(8.99, 1.775, 9.05, 2.84);
  b.di(9.62, 0, 3.25, 0, () => { b.putar(0, 0, 0, [[0, 0], [.14, 0], [.18, .32], [.19, .33], [.17, .33], [.165, .26], [0, .26]], '#2f6fb0', 'polos', { n: 28 }); b.putar(.02, .27, .0, [[0, 0], [.065, 0], [.075, .09], [.07, .09], [.06, .01], [0, .01]], '#e3a93f', 'polos', { n: 20 }); b.kotak(-.12, .34, 0, .16, .018, .025, '#e3a93f', 'polos', { r: .006 }); b.halang(-.19, -.19, .19, .19); });
  b.di(8.4, 1.25, 3.6 - T, PI, () => { b.tabung([[-.35, .12, .02], [-.35, .12, .08], [.35, .12, .08], [.35, .12, .02]], .009, BAJA, 'logam'); b.kotak(-.12, -.42, .08, .34, .55, .03, '#b5643f', 'kain', { r: .012, s: .15 }); b.kotak(.2, -.25, .08, .22, .38, .028, PUTIH, 'kain', { r: .012, s: .15 }); });
  b.kotak(7.25, 0, 2.62, .75, .016, .45, '#cfd8d3', 'kain', { r: .006 });
  for (const [x, z] of [[7.2, 2.65], [8.9, 2.65]]) downlight(x, z);

  // === AREA CUCI ===
  b.di(7.15, 0, T, 0, () => { b.kotak(0, .02, .31, .6, .84, .58, PUTIH, 'kilap', { r: .02, s: .25 }); b.kotak(0, .73, .602, .58, .1, .008, '#dfe2e3', 'polos'); b.kotak(-.18, .755, .608, .16, .05, .006, PUTIH, 'polos'); b.di(.16, .78, .6, 0, () => b.silinder(0, 0, 0, .032, .025, BAJA, 'logam', { n: 20 }), PI / 2); b.di(0, .4, .595, 0, () => { b.putar(0, 0, 0, [[.215, 0], [.215, .025], [.17, .04], [.16, .02]], '#b9bdc0', 'logam', { n: 40 }); b.putar(0, .0, 0, [[.17, .02], [.1, .035], [0, .04]], '#22282e', 'kilap', { n: 32 }); }, PI / 2); b.halang(-.31, 0, .31, .62); b.kotak(.02, .86, .3, .42, .22, .3, '#c9b79a', 'kain', { r: .03 }); b.bantal(.02, 1.09, .3, .38, .27, .13, '#6fa3b5'); });
  b.di(8.15, 0, T, 0, () => { b.kotak(0, .0, .27, 1.2, .82, .5, '#e4e2dc', 'polos', { s: .3 }); for (const s of [-1, 1]) laci(.58, .72, s * .295, .06, .525, '#7f9183', 'polos', s < 0 ? 'kanan' : 'kiri'); b.kotak(0, .82, .28, 1.24, .035, .56, '#d3d0c8', 'kilap', { r: .008 }); b.kotak(.25, .852, .28, .56, .008, .4, BAJA, 'logam'); b.kotak(.25, .858, .28, .48, .004, .32, '#5e6367', 'logam'); b.tabung([[.25, .85, .06], [.25, 1.07, .06], [.25, 1.1, .1], [.25, 1.09, .2], [.25, 1.05, .22]], .011, BAJA, 'logam', 10); b.halang(-.62, 0, .62, .56); for (const [x, c, h] of [[-.45, '#2f6fb0', .24], [-.32, MERAH, .21], [-.2, '#e3a93f', .19]]) { b.kotak(x, .855, .2, .1, h * .75, .07, c, 'kilap', { r: .015 }); b.silinder(x, .855 + h * .75, .2, .02, h * .2, PUTIH, 'polos', { n: 14 }); } });
  b.di(9.45, 0, .95, 0, () => { const c = '#dfe2e3'; for (const z of [-.5, .5]) { b.tabung([[-.28, 0, z], [.28, 1.0, z]], .011, c, 'logam'); b.tabung([[.28, 0, z], [-.28, 1.0, z]], .011, c, 'logam'); } for (let i = 0; i < 6; i++) b.tabung([[-.28 + i * .112, 1.0, -.52], [-.28 + i * .112, 1.0, .52]], .007, c, 'logam', 6); b.halang(-.28, -.52, .28, .52); for (const [i, z, w, h, k] of [[0, -.25, .42, .5, '#c98a5b'], [2, .2, .5, .6, PUTIH], [4, -.2, .4, .42, '#5d6d72'], [5, .28, .34, .5, '#e3a93f']]) { const x = -.28 + i * .112; for (const s of [-1, 1]) b.petak(7, 7, (p, q) => { const a = p / 6 - .5, t = q / 6; return { p: [x + s * (.012 + .012 * Math.sin(a * 9 + t * 2) * t), 1.01 - h * t * (s > 0 ? 1 : .85), z + a * w], n: [s, .1, Math.cos(a * 9) * .15], u: a * w, w: t * h }; }, [1, 3, 5].map(n => parseInt(k.slice(n, n + 2), 16)), BAHAN.kain, true); } });
  b.di(6.55, 1.5, T, 0, () => { b.kotak(0, 0, .13, .6, .025, .24, KAYU, 'kayu', { tanpa: '' }); for (const [x, c] of [[-.18, '#e4e2dc'], [.02, '#7f9183'], [.2, '#c9b79a']]) b.kotak(x, .025, .13, .15, .17, .15, c, 'polos', { r: .015 }); });
  b.di(6.6, 0, .32, 0, () => { b.putar(0, 0, 0, [[0, 0], [.15, 0], [.19, .5], [.18, .5], [.14, .03], [0, .03]], '#c9b79a', 'kain', { n: 24 }); b.bola(.02, .43, 0, .15, '#8c9ea3', 'kain', { sy: .6, n: 14 }); b.halang(-.19, -.19, .19, .19); });
  for (const [x, z] of [[7.2, .9], [8.8, .9]]) downlight(x, z);
}

// ---- kusen, kaca, plint, lis, atap, halaman ----
function rangka(b, kaca, rnd) {
  const P = '#f6f5f1';
  for (const o of BUKAAN) {
    const L = o.b - o.a, m = (o.a + o.b) / 2, tebal = 2 * T + .03; const pasang = fn => o.s === 'z' ? b.di(m, 0, o.at, 0, fn) : b.di(o.at, 0, m, PI / 2, fn), pasangK = fn => o.s === 'z' ? kaca.di(m, 0, o.at, 0, fn) : kaca.di(o.at, 0, m, PI / 2, fn);
    const w = o.jenis === 'pintu' ? (o.id === 'depan' ? KAYUTUA : P) : P, bh = w === P ? 'polos' : 'kayu', t = o.jenis === 'jendela' ? .05 : .045;
    pasang(() => {
      for (const s of [-1, 1]) b.kotak(s * (L / 2 - t / 2), o.y0, 0, t, o.y1 - o.y0, tebal, w, bh, { s: .35 });
      b.kotak(0, o.y1 - t, 0, L - 2 * t, t, tebal, w, bh, { s: .35 });
      if (o.jenis === 'jendela') {
        b.kotak(0, o.y0, 0, L - 2 * t, t, tebal, w, bh, { s: .35, tanpa: '' }); b.kotak(0, o.y0 - .035, 0, L + .1, .035, tebal + .09, w, bh, { s: .35 });
        const n = o.daun, W = (L - 2 * t) / n; for (let i = 0; i < n; i++) { const x = -L / 2 + t + W * (i + .5), H = o.y1 - o.y0 - 2 * t, y = o.y0 + t; for (const s of [-1, 1]) b.kotak(x + s * (W / 2 - .0225), y, 0, .045, H, .05, w, bh); for (const q of [0, H - .045]) b.kotak(x, y + q, 0, W - .09, .045, .05, w, bh, { tanpa: '' }); }
      }
      if (o.jenis !== 'jendela') for (const s of [-1, 1]) { const c = .07, z = s * (T + .012); for (const q of [-1, 1]) b.kotak(q * (L / 2 + c / 2 - .012), 0, z, c, o.y1 + c - .012, .022, w, bh, { s: .4 }); b.kotak(0, o.y1 - .012, z, L - .024, c, .022, w, bh, { s: .4 }); }
    });
    if (o.jenis === 'jendela') pasangK(() => kaca.petak(2, 2, (i, j) => ({ p: [(i - .5) * (L - 2 * t), o.y0 + t + j * (o.y1 - o.y0 - 2 * t), 0], n: [0, 0, 1], u: i, w: j }), [214, 232, 238], BAHAN.kaca));
  }
  kaca.petak(2, 2, (i, j) => ({ p: [9.02, .02 + j * 1.98, 1.78 + i * 1.03], n: [1, 0, 0], u: i, w: j }), [205, 228, 226], BAHAN.kaca);
  // plint bawah + lis plafon, putus di pintu
  for (const r of RUANG) { const [x0, z0, x1, z1] = r.k; for (const [s, at, sg, a, c] of [['z', z0, 1, x0 + T, x1 - T], ['z', z1, -1, x0 + T, x1 - T], ['x', x0, 1, z0 + T, z1 - T], ['x', x1, -1, z0 + T, z1 - T]]) {
    const potong = BUKAAN.filter(o => o.s === s && o.at === at && o.y0 === 0 && o.b > a && o.a < c).sort((p, q) => p.a - q.a); let k = a; const ruas = []; for (const o of potong) { ruas.push([k, o.a - .058]); k = o.b + .058; } ruas.push([k, c]);
    for (const [p, q] of ruas) if (q - p > .03) { const m = (p + q) / 2, L = q - p, z = at + sg * (T + .007); s === 'z' ? b.kotak(m, 0, z, L, .09, .014, P, 'polos', { s: .35 }) : b.kotak(z, 0, m, .014, .09, L, P, 'polos', { s: .35 }); }
    const m = (a + c) / 2, L = c - a, z = at + sg * (T + .03); s === 'z' ? b.kotak(m, PLAFON - .055, z, L, .055, .06, P, 'polos', { s: .4 }) : b.kotak(z, PLAFON - .055, m, .06, .055, L, P, 'polos', { s: .4 }); } }
  // keramik dinding kamar mandi setinggi 1,5 m (di atasnya dinding yang dicat)
  const K = '#e6eae8'; const kr = (x, z, w, d, h = 1.5) => b.kotak(x, 0, z, w, h, d, K, 'kilap', { s: .3 }), x0 = 6 + T, x1 = 10 - T, z0 = 1.7 + T, z1 = 3.6 - T;
  kr((x0 + x1) / 2, z0 + .005, x1 - x0, .01); kr((x0 + x1) / 2, z1 - .005, x1 - x0, .01); kr(x1 - .005, (z0 + z1) / 2, .01, z1 - z0); kr(x0 + .005, (z0 + 2.64) / 2, .01, 2.64 - z0);
  // atap: perisai utama + pelana teras
  const G = '#a8553a', lereng = (p, n) => { b.petak(9, 7, (i, j) => { const u = i / 8, v = j / 6, A = p[0].map((k, q) => k + (p[1][q] - k) * u), B = p[3].map((k, q) => k + (p[2][q] - k) * u); const P3 = A.map((k, q) => k + (B[q] - k) * v); const datar = Math.abs(n[0]) > Math.abs(n[2]) ? P3[2] : P3[0], naik = (P3[1] - 3) / Math.hypot(n[0], n[2]) * 1; return { p: P3, n, u: datar, w: naik }; }, [168, 85, 58], BAHAN.genteng); };
  const X0 = -.8, X1 = 10.8, Z0 = -.8, Z1 = 12.75, Y = 3.12, H = 2.55, m = (X1 - X0) / 2, k = H / m, nn = 1 / Math.hypot(1, k), A = [X0 + m, Y + H, Z0 + m], B = [X0 + m, Y + H, Z1 - m];
  lereng([[X0, Y, Z1], [X0, Y, Z0], A, B], [-k * nn, nn, 0]); lereng([[X1, Y, Z0], [X1, Y, Z1], B, A], [k * nn, nn, 0]); lereng([[X0, Y, Z0], [X1, Y, Z0], A, A], [0, nn, -k * nn]); lereng([[X1, Y, Z1], [X0, Y, Z1], B, B], [0, nn, k * nn]);
  for (const [p, q] of [[A, B], [A, [X0, Y, Z0]], [A, [X1, Y, Z0]], [B, [X0, Y, Z1]], [B, [X1, Y, Z1]]]) b.tabung([p, p.map((t, i) => (t + q[i]) / 2), q], .085, '#96482f', 'polos', 8);
  b.kotak(5, Y - .1, X0 + (Z1 - Z0) / 2, X1 - X0 - .1, .04, Z1 - Z0 - .1, '#efede7', 'polos', { s: 1 });
  for (const [x, z, w, d] of [[5, Z1, X1 - X0, .03], [5, Z0, X1 - X0, .03], [X0, 5.975, .03, Z1 - Z0], [X1, 5.975, .03, Z1 - Z0]]) b.kotak(x, Y - .12, z, w, .17, d, KAYUTUA, 'kayu', { s: 1 });
  const tx0 = -.55, tx1 = 6.45, tz = 14.75, ty = 3.02, th = 1.5, tm = (tx0 + tx1) / 2, tk = th / (tm - tx0), tn = 1 / Math.hypot(1, tk); lereng([[tx0, ty, tz], [tx0, ty, 11.6], [tm, ty + th, 9.4], [tm, ty + th, tz]], [-tk * tn, tn, 0]); lereng([[tx1, ty, 11.6], [tx1, ty, tz], [tm, ty + th, tz], [tm, ty + th, 9.4]], [tk * tn, tn, 0]);
  b.tabung([[tm, ty + th, tz], [tm, ty + th, 11.5], [tm, ty + th, 9.4]], .085, '#96482f', 'polos', 8);
  for (const s of [-1, 1]) b.di(tm, 0, tz - .02, 0, () => b.petak(9, 2, (i, j) => { const u = i / 8, x = s * u * (tm - tx0); return { p: [x, ty + th * (1 - u) - (j ? 0 : .2), 0], n: [0, 0, 1], u: u * 3.8, w: j * .2 }; }, [125, 82, 50], BAHAN.kayu, true));
  for (let i = 0; i < 27; i++) { const x = tx0 + .55 + i * .2265, h = th * (1 - Math.abs(x - tm) / (tm - tx0)) - .1; if (h > .12) b.kotak(x, ty - .02, tz - .42, .13, h, .03, KAYU, 'kayu', { s: .5 }); }
  b.kotak(tm, 2.9, 14.24, 6.2, .22, .2, P, 'polos', { s: .4, tanpa: '' }); b.kotak(tm - .05, 2.94, 13.2, 6.3, .03, 2.6, '#efede7', 'polos', { s: .8 });
  for (const x of [tx0, tx1]) b.kotak(x, ty - .13, 13.3, .03, .17, 2.9, KAYUTUA, 'kayu', { s: .8 });
  // jalan setapak, pagar, gerbang, pohon, semak
  for (let i = 0; i < 5; i++) b.kotak(3 + (i % 2 ? .06 : -.06), TANAH, 15.35 + i * .68, 1.5, .035, .56, '#c6c1b6', 'polos', { r: .012, s: .25 });
  const pagar = (x, z, w, d, h) => { b.kotak(x, TANAH, z, w, h, d, '#ece8df', 'polos', { s: .6 }); b.kotak(x, TANAH + h, z, w + .06, .05, d + .06, '#6d6f70', 'polos', { s: .6 }); b.halang(x - w / 2, z - d / 2, x + w / 2, z + d / 2); };
  pagar(-2.6, 8, .15, 21.3, 1.9); pagar(12.6, 8, .15, 21.3, 1.9); pagar(5, -2.6, 15.3, .15, 2.1); pagar(-.4, 18.6, 4.3, .15, .8); pagar(8.35, 18.6, 8.5, .15, .8); b.halang(1.7, 18.55, 4.2, 18.7);
  for (const x of [1.8, 4.2]) b.kotak(x, TANAH, 18.6, .32, 1.7, .32, '#6d6f70', 'polos', { s: .4 });
  for (const [a, c] of [[-2.4, 1.6], [4.4, 12.5]]) { for (let x = a; x < c; x += .14) b.kotak(x, TANAH + .85, 18.6, .025, .7, .025, ARANG, 'polos'); for (const y of [.95, 1.45]) b.kotak((a + c) / 2, TANAH + y, 18.6, c - a, .03, .03, ARANG, 'polos', { s: 1 }); }
  for (let x = 2.02; x < 4.05; x += .12) b.kotak(x, TANAH + .08, 18.6, .025, 1.42, .025, ARANG, 'polos'); for (const y of [.12, .8, 1.45]) b.kotak(3, TANAH + y, 18.6, 2.1, .04, .035, ARANG, 'polos', { s: 1 });
  const rimbun = (x, y, z, r, n, c1, c2, sy = .8) => { const A = [1, 3, 5].map(q => parseInt(c1.slice(q, q + 2), 16)), C = [1, 3, 5].map(q => parseInt(c2.slice(q, q + 2), 16)); for (let i = 0; i < n; i++) { const t = Math.acos(1 - 2 * (i + .5) / n), a = i * 2.39996, q = r * (.72 + rnd() * .34), d = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)], p = [x + d[0] * q, y + d[1] * q * sy, z + d[2] * q], g = rnd(), w = A.map((v, j) => v + (C[j] - v) * (g * .5 + (d[1] * .5 + .5) * .5)); b.di(...p, a + rnd(), () => b.petak(3, 3, (I, J) => { const u = I - 1, v = J - 1, s = r * .2 * (.8 + g * .5); return { p: [u * s * (1 - .45 * Math.abs(v)), -(u * u + v * v) * s * .25, v * s * 1.3], n: [d[0] + u * .2, d[1] + .25, d[2]], u: 0, w: 0, c: w }; }, w, BAHAN.daun, true), rnd() * 1.6 - .5, rnd() * 1.2 - .6); } };
  for (const [x, z] of [[-1.4, 12.35], [-.55, 12.4], [10.75, 12.35], [11.7, 12.4]]) { b.kotak(x, TANAH, z, .8, 1.25, .5, '#38592f', 'daun', { r: .1 }); rimbun(x, .35, z, .52, 70, '#33582c', '#7da24e', 1.25); } b.halang(-2.6, 12.0, -T, 12.7); b.halang(10 + T, 12.0, 12.6, 12.7);
  const semak = (x, z, r, c2 = '#83a94f') => { b.bola(x, TANAH + r * .6, z, r * .8, '#34552c', 'daun', { n: 12, sy: .8 }); rimbun(x, TANAH + r * .65, z, r, 64, '#36602f', c2); b.halang(x - r * .8, z - r * .8, x + r * .8, z + r * .8); };
  for (const [x, z, r] of [[6.7, 12.65, .36], [7.5, 12.6, .3], [8.4, 12.65, .36], [9.3, 12.62, .32]]) semak(x, z, r); for (const [x, z, r] of [[-2, 16.2, .4], [-1.9, 17.3, .5], [11.9, 15.2, .45], [11.8, 17.6, .5], [6.2, 18, .36], [.6, 18, .36]]) semak(x, z, r, '#a3b85c');
  const pohon = (x, z, h, r, y = TANAH) => { b.tabung([[x, y, z], [x + .08, y + h * .4, z + .05], [x - .05, y + h * .75, z]], .1, '#6f5540', 'kayu', 9); for (const [a, q] of [[.4, .8], [2.6, .9], [4.4, .75]]) b.tabung([[x + .06, y + h * .45, z + .04], [x + Math.cos(a) * r * .35, y + h * .7, z + Math.sin(a) * r * .35], [x + Math.cos(a) * r * .6, y + h * q, z + Math.sin(a) * r * .6]], .045, '#6f5540', 'kayu', 7); for (const [a, q, s] of [[.4, .92, .62], [2.6, 1, .66], [4.4, .9, .6], [1.5, 1.15, .55]]) { const cx = x + Math.cos(a) * r * .5, cz = z + Math.sin(a) * r * .5, cy = y + h * q; b.bola(cx, cy, cz, r * s * .72, '#3a5f31', 'daun', { n: 12, sy: .75 }); rimbun(cx, cy, cz, r * s, 120, '#3b6a33', '#92b656', .75); } };
  pohon(9.6, 16.1, 3.4, 1.5); b.halang(9.45, 15.95, 9.75, 16.25); for (const [x, z, h, r] of [[-5, 7, 4.6, 2.2], [-5.4, 2, 5, 2.4], [15.4, 5, 4.6, 2.3], [3, -5.4, 4.8, 2.4], [8.6, -5.6, 4.4, 2.2], [-3.5, 27.5, 5, 2.6], [4, 28, 5.4, 2.8], [11.5, 27.4, 4.8, 2.5], [18, 27.8, 5, 2.6]]) pohon(x, z, h, r);
  b.kotak(5, TANAH, 26.2, 40, 1.5, .4, '#d9d4c8', 'polos', { s: 2 });
}

// ---- daun pintu: engsel di titik asal, membujur ke +x ----
function daunPintu(o) {
  const b = new Bangun(), L = o.b - o.a - .094, H = o.y1 - .05, c = o.warna, bh = o.id === 'depan' ? 'kayu' : 'polos';
  b.kotak(L / 2, .008, 0, L, H - .008, .04, c, bh, { s: .3, tanpa: '' });
  if (o.id === 'depan') { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) b.kotak(L / 2 - .1, .2 + i * .27, s * .022, L - .4, .2, .012, '#6a3f23', 'kayu', { r: .004 }); for (const s of [-1, 1]) { b.kotak(L - .09, .7, s * .055, .025, .75, .025, ARANG, 'logam', { r: .008 }); for (const y of [.78, 1.36]) b.kotak(L - .09, y, s * .035, .02, .02, .04, ARANG, 'logam'); } }
  else { for (const s of [-1, 1]) { for (const [y, h] of [[.18, .72], [1.02, .95]]) { b.kotak(L / 2, y, s * .021, L - .24, h, .006, '#e6e2d8', bh, { r: .003, s: .3 }); b.kotak(L / 2, y + .05, s * .025, L - .34, h - .1, .008, c, bh, { r: .004, s: .3 }); } b.di(L - .06, .98, s * .02, 0, () => { b.silinder(0, 0, 0, .026, .008, BAJA, 'logam', { n: 18 }); }, s * PI / 2); b.tabung([[L - .06, .98, s * .02], [L - .06, .98, s * .062], [L - .17, .98, s * .062]], .009, BAJA, 'logam', 8); } }
  // posisi engsel dan sudut
  const g = o.engsel === 'a' ? o.a + .047 : o.b - .047, x = o.s === 'z' ? g : o.at, z = o.s === 'z' ? o.at : g;
  const tutup = o.s === 'z' ? (o.engsel === 'a' ? 0 : PI) : (o.engsel === 'a' ? -PI / 2 : PI / 2);
  // arah = sisi tempat daun membuka (+1 ke +x/+z, -1 ke -x/-z)
  const mau = o.s === 'z' ? [0, o.arah] : [o.arah, 0], uji = s => { const a = tutup + s * PI / 2; return Math.cos(a) * mau[0] - Math.sin(a) * mau[1] > .5; };
  return { id: o.id, nama: o.nama, mesh: b, x, z, L, tutup, buka: tutup + (uji(1) ? 1 : -1) * PI * .5, o };
}

export function bangunRumah() {
  const b = new Bangun(), kaca = new Bangun(), rnd = acak(77);
  perabot(b, rnd); rangka(b, kaca, rnd);
  const pintu = BUKAAN.filter(o => o.jenis === 'pintu').map(daunPintu), padat = [...b.padat];
  for (const [s, at, a0, a1] of GARIS) { let k = a0 - T; const taruh = (p, q) => { if (q > p) padat.push(s === 'x' ? [at - T, p, at + T, q] : [p, at - T, q, at + T]); }; for (const o of BUKAAN.filter(o => o.s === s && o.at === at && o.y0 === 0).sort((p, q) => p.a - q.a)) { taruh(k, o.a + .045); k = o.b - .045; } taruh(k, a1 + T); }
  return { utama: b, kaca, pintu, bidang: bidangRata(), padat };
}
export const lampuBake = () => RUANG.flatMap(r => r.lampu.map(p => ({ p, r: r.id }))).concat([{ p: [1.4, 2.8, 13.2], r: 'teras' }, { p: [4.4, 2.8, 13.2], r: 'teras' }]);
