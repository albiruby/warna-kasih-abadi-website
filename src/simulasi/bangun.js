// Alat bentuk: kotak, silinder, tabung, bantal, daun. Semua jadi satu mesh dengan warna per titik.
export const BAHAN = { polos: 0, kayu: 1, kain: 2, kilap: 3, logam: 4, lampu: 5, daun: 6, cermin: 7, genteng: 8, kaca: 9 };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

export function acak(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class Bangun {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.col = []; this.mat = []; this.idx = []; this.M = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; this.padat = []; }
  // geser + putar (ry lalu rx lalu rz), berlaku untuk semua yang dibuat di dalam fn
  di(x, y, z, ry, fn, rx = 0, rz = 0) {
    const s = this.M, cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
    const R = [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx];
    const m = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m.push(s[i * 3] * R[j] + s[i * 3 + 1] * R[3 + j] + s[i * 3 + 2] * R[6 + j]);
    for (let i = 0; i < 3; i++) m.push(s[i * 3] * x + s[i * 3 + 1] * y + s[i * 3 + 2] * z + s[9 + i]);
    this.M = m; fn(); this.M = s;
  }
  titik(x, y, z) { const m = this.M; return [m[0] * x + m[1] * y + m[2] * z + m[9], m[3] * x + m[4] * y + m[5] * z + m[10], m[6] * x + m[7] * y + m[8] * z + m[11]]; }
  v(p, n, u, w, c, m) {
    const a = this.titik(...p), k = this.M; this.pos.push(...a);
    const nx = k[0] * n[0] + k[1] * n[1] + k[2] * n[2], ny = k[3] * n[0] + k[4] * n[1] + k[5] * n[2], nz = k[6] * n[0] + k[7] * n[1] + k[8] * n[2], l = Math.hypot(nx, ny, nz) || 1;
    this.nor.push(nx / l, ny / l, nz / l); this.uv.push(u, w); this.col.push(c[0], c[1], c[2]); this.mat.push(m); return this.mat.length - 1;
  }
  // petak titik (nu x nv) dengan arah muka mengikuti normal
  petak(nu, nv, f, c, m, dua) {
    for (const balik of dua ? [1, -1] : [1]) {
      const a = this.mat.length;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = f(i, j); this.v(q.p, balik > 0 ? q.n : q.n.map(k => -k), q.u, q.w, q.c || c, m); }
      const P = this.pos, N = this.nor;
      for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
        const A = a + j * nu + i, B = A + 1, C = A + nu + 1, D = A + nu;
        const e = (k, l) => [P[l * 3] - P[k * 3], P[l * 3 + 1] - P[k * 3 + 1], P[l * 3 + 2] - P[k * 3 + 2]];
        const u = e(A, C), w = e(B, D), g = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
        let s = 0; for (const k of [A, B, C, D]) s += g[0] * N[k * 3] + g[1] * N[k * 3 + 1] + g[2] * N[k * 3 + 2];
        s >= 0 ? this.idx.push(A, B, C, A, C, D) : this.idx.push(A, C, B, A, D, C);
      }
    }
  }
  // kotak: x,z di tengah, y = alas. r = lengkung sudut, tanpa = sisi yang dibuang ("bawah")
  kotak(x, y, z, w, h, d, warna, bahan = 'polos', o = {}) {
    const c = hex(warna), m = BAHAN[bahan], H = [w / 2, h / 2, d / 2], O = [x, y + h / 2, z], r = Math.min(o.r || 0, ...H.map(k => k * .98)), s = o.s || .32;
    const garis = H.map(k => { const t = k - r, n = Math.max(1, Math.ceil(2 * t / s)), a = []; if (r) a.push(-k, -t - r * .414); for (let i = 0; i <= n; i++) a.push(-t + 2 * t * i / n); if (r) a.push(t + r * .414, k); return a; });
    const pjg = H[0] >= H[1] ? (H[0] >= H[2] ? 0 : 2) : (H[1] >= H[2] ? 1 : 2);
    for (let ax = 0; ax < 3; ax++) for (const sg of [1, -1]) {
      if (ax === 1 && sg < 0 && (o.tanpa === 'bawah' || (y === 0 && !r && this.M[10] === 0))) continue;
      let a = (ax + 1) % 3, b = (ax + 2) % 3; if (b === pjg) [a, b] = [b, a];
      const ga = garis[a], gb = garis[b], geser = (x * 1.7 + z * 2.3 + y * .9 + ax * .37) % 3;
      this.petak(ga.length, gb.length, (i, j) => {
        const p = [0, 0, 0]; p[ax] = sg * H[ax]; p[a] = ga[i]; p[b] = gb[j];
        let n = [0, 0, 0]; n[ax] = sg;
        const u = p[a] + geser, v = p[b] + geser * .7;
        if (r) { const q = p.map((k, t) => Math.max(-H[t] + r, Math.min(H[t] - r, k))), e = p.map((k, t) => k - q[t]), l = Math.hypot(...e) || 1; n = e.map(k => k / l); for (let t = 0; t < 3; t++) p[t] = q[t] + n[t] * r; }
        return { p: [p[0] + O[0], p[1] + O[1], p[2] + O[2]], n, u, w: v };
      }, c, m);
    }
  }
  // badan putar: profil [[jari, tinggi], ...] dari bawah ke atas
  putar(x, y, z, profil, warna, bahan = 'polos', o = {}) {
    const c = hex(warna), n = o.n || 16, sx = o.sx || 1, sz = o.sz || 1; const P = [];
    for (let i = 0; i < profil.length - 1; i++) {       // tiap ruas punya normal sendiri kalau o.tajam
      const [r0, h0] = profil[i], [r1, h1] = profil[i + 1];
      P.push([[r0, h0], [r1, h1]]);
    }
    const nr = P.map(([a, b]) => { const dr = b[0] - a[0], dh = b[1] - a[1], l = Math.hypot(dr, dh) || 1; return [dh / l, -dr / l]; });
    P.forEach(([a, b], k) => {
      const hal = (q) => { if (q < 0 || q >= nr.length) return nr[k]; const t = nr[q][0] * nr[k][0] + nr[q][1] * nr[k][1]; if (t < (o.tajam ?? .55)) return nr[k]; const s = [nr[q][0] + nr[k][0], nr[q][1] + nr[k][1]], l = Math.hypot(...s); return [s[0] / l, s[1] / l]; };
      const na = hal(k - 1), nb = hal(k + 1);
      this.petak(n + 1, 2, (i, j) => { const t = i / n * Math.PI * 2, q = j ? b : a, w = j ? nb : na, cs = Math.cos(t), sn = Math.sin(t); return { p: [x + cs * q[0] * sx, y + q[1], z + sn * q[0] * sz], n: [cs * w[0] / sx, w[1], sn * w[0] / sz], u: t * Math.max(q[0], .05), w: q[1] + q[0] }; }, c, m(bahan), o.dua);
    });
    function m(b) { return BAHAN[b]; }
  }
  silinder(x, y, z, r, h, warna, bahan, o = {}) { const r1 = o.r1 ?? r; this.putar(x, y, z, [[0, 0], [r, 0], [r1, h], [0, h]], warna, bahan, o); }
  bola(x, y, z, r, warna, bahan, o = {}) { const k = o.k || 8, p = []; for (let i = 0; i <= k; i++) { const t = -Math.PI / 2 + Math.PI * i / k; p.push([Math.cos(t) * r, Math.sin(t) * r * (o.sy || 1)]); } this.putar(x, y, z, p, warna, bahan, { ...o, tajam: -1 }); }
  // tabung mengikuti titik-titik
  tabung(t, r, warna, bahan = 'logam', n = 8) {
    const c = hex(warna), arah = i => { const a = t[Math.max(0, i - 1)], b = t[Math.min(t.length - 1, i + 1)], d = b.map((k, j) => k - a[j]), l = Math.hypot(...d) || 1; return d.map(k => k / l); };
    const X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], N = a => { const l = Math.hypot(...a) || 1; return a.map(k => k / l); };
    let s = null; const rangka = t.map((_, i) => { const d = arah(i); s = N(X(d, X(s || (Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0]), d))); return [s, X(d, s)]; });
    this.petak(n + 1, t.length, (i, j) => { const a = i / n * Math.PI * 2, [S, B] = rangka[j], q = S.map((k, l) => k * Math.cos(a) + B[l] * Math.sin(a)); return { p: t[j].map((k, l) => k + q[l] * r), n: q, u: j * .1, w: a * r }; }, c, BAHAN[bahan]);
  }
  // bantal gembung (tebal menipis ke tepi)
  bantal(x, y, z, w, h, d, warna, o = {}) {
    const c = hex(warna), n = 9, f = (u, v, s) => { const e = (1 - Math.abs(u) ** 3.2) * (1 - Math.abs(v) ** 3.2), k = 1 - .07 * (1 - Math.abs(u * v)); return [u * w / 2 * k, s * (d / 2) * (Math.max(0, e) ** .55 * .96 + .04), v * h / 2 * k]; };
    this.di(x, y, z, o.ry || 0, () => { for (const s of [1, -1]) this.petak(n, n, (i, j) => { const u = i / (n - 1) * 2 - 1, v = j / (n - 1) * 2 - 1, p = f(u, v, s), a = f(Math.min(1, u + .08), v, s), a0 = f(Math.max(-1, u - .08), v, s), b = f(u, Math.min(1, v + .08), s), b0 = f(u, Math.max(-1, v - .08), s), A = a.map((k, t) => k - a0[t]), B = b.map((k, t) => k - b0[t]); let g = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; if (g[1] * s < 0) g = g.map(k => -k); return { p, n: g, u: p[0], w: p[2] }; }, c, BAHAN.kain); }, o.rx || 0, o.rz || 0);
  }
  // helai daun melengkung dari pangkal: arah ry, panjang, lebar, lengkung
  helai(x, y, z, ry, pjg, lbr, tegak, jatuh, warna, warna2) {
    const c = hex(warna), c2 = hex(warna2 || warna), n = 6;
    this.di(x, y, z, ry, () => this.petak(3, n, (i, j) => {
      const t = j / (n - 1), s = i - 1, a = tegak - jatuh * t, L = pjg * t, lb = lbr * Math.sin(Math.PI * Math.min(1, .12 + t * .88)) ** .8, py = L * Math.sin(tegak - jatuh * t * .5), pz = L * Math.cos(tegak - jatuh * t * .5);
      return { p: [s * lb / 2, py - Math.abs(s) * lb * .12, pz], n: [s * .35, Math.cos(a), -Math.sin(a)], u: s * .1, w: t, c: c.map((k, q) => k + (c2[q] - k) * t) };
    }, c, BAHAN.daun, true));
  }
  halang(x0, z0, x1, z1) { const p = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([a, b]) => this.titik(a, 0, b)), X = p.map(k => k[0]), Z = p.map(k => k[2]); this.padat.push([Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)]); }
}
