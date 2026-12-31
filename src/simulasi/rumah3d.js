// Dari denah + data cahaya menjadi pemandangan Three.js. Semua cahaya sudah dihitung, jadi ringan di HP.
import * as THREE from './three.module.min.js';
import { bangunRumah, RUANG, LUAR, BUKAAN, TANAH } from './rumah.js';
import { acak } from './bangun.js';
import { ATLAS, KOTAK } from './cahaya-data.js';
import { WARNA } from './warna.js';
export { THREE, RUANG, LUAR, BUKAAN, TANAH };

const UMUM = /* glsl */`
uniform sampler2D tDet;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 terang(vec2 k){ float a = k.x * k.x * 2.; vec3 L = a * vec3(1.006, 1., .985) + k.y * vec3(1.2, 1.1, .92); vec3 e = max(L - .75, 0.); return min(L, .75) + (1. - exp(-e / .45)) * .45; }
vec4 keluar(vec3 c){ float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; return vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)) + n / 255., 1.); }
vec3 pantul(vec3 r){ float h = smoothstep(-.35, .85, r.y); vec3 c = mix(vec3(.30, .28, .26), vec3(.92, .94, .96), h); float jd = smoothstep(.62, .72, abs(r.x)) * smoothstep(.02, .10, r.y) * (1. - smoothstep(.46, .56, r.y)); jd *= smoothstep(.0, .02, abs(fract(atan(r.z, r.x) * 2.2) - .5) - .04); return c + jd * .9; }
float acak2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;

// tekstur detail: R serat kayu, G anyaman kain, B bintik halus, semua bisa diulang
function teksturDetail() {
  const N = 256, d = new Uint8Array(N * N * 4), r = acak(5), g = (n) => { const a = new Float32Array(n * n).map(() => r()); return (x, y) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y), f = x - i, h = y - j, s = t => t * t * (3 - 2 * t), q = (p, w) => a[((w % n + n) % n) * n + ((p % n + n) % n)]; const A = q(i, j) + (q(i + 1, j) - q(i, j)) * s(f), B = q(i, j + 1) + (q(i + 1, j + 1) - q(i, j + 1)) * s(f); return A + (B - A) * s(h); }; };
  const a = g(4), b = g(8), c = g(32), e = g(64), s1 = g(16), h = g(128);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, t = (y * N + x) * 4, w = v + .05 * (a(u, v) - .5);
    const serat = .5 + .2 * Math.sin((w * 9 + b(u, v) * .7) * Math.PI * 2) + .5 * (e(u * .06, w) - .5) + .35 * (h(u * .05, w) - .5);
    d[t] = 255 * Math.max(0, Math.min(1, serat)); d[t + 1] = 255 * (.5 + .25 * (Math.sin(x * Math.PI / 2 + .8) * (((y >> 2) & 1) ? 1 : -1)) + .25 * Math.sin(y * Math.PI / 2 + .8)); d[t + 2] = 255 * (a(u, v) * .35 + b(u, v) * .25 + s1(u, v) * .2 + c(u, v) * .2); d[t + 3] = 255 * h(u, v);
  }
  const T = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = 4; T.needsUpdate = true; return T;
}

const vMesh = /* glsl */`
attribute vec3 warna; attribute float bahan; attribute vec2 cahaya; attribute vec2 kain;
varying vec3 vW, vN, vP; varying vec2 vK, vU; varying float vB;
void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = mat3(modelMatrix) * normal; vW = warna; vK = cahaya; vU = kain; vB = bahan; gl_Position = projectionMatrix * viewMatrix * p; }`;
const fMesh = UMUM + /* glsl */`
varying vec3 vW, vN, vP; varying vec2 vK, vU; varying float vB; uniform float uKelip;
void main(){
  float b = floor(vB + .5); vec3 c = lin(vW), L = terang(vK), n = normalize(vN), V = normalize(vP - cameraPosition); if (dot(n, V) > 0. && b != 6.) n = -n;
  float am = min(1.1, L.g), F = pow(1. - max(0., -dot(n, V)), 5.); vec3 r = reflect(V, n), k;
  if (b == 5.) { gl_FragColor = keluar(c * 1.02); return; }
  if (b == 1.) { float s = texture2D(tDet, vU * vec2(.55, 1.9)).r, s2 = texture2D(tDet, vU * vec2(.21, .8) + .37).r; k = c * (.66 + .42 * s + .26 * s2) * L + pantul(r) * am * (.022 + .16 * F); }
  else if (b == 2.) { vec4 t = texture2D(tDet, vU * 7.), t2 = texture2D(tDet, vU * 1.1); k = c * (.84 + .2 * t.g + .16 * t2.b) * L + c * F * .18 * am; }
  else if (b == 3.) k = c * L * .97 + pantul(r) * am * (.04 + .55 * F);
  else if (b == 4.) k = c * (pantul(r) * .95 * mix(am, 1., .15)) + L * c * .12;
  else if (b == 7.) k = c * pantul(r) * mix(am, 1., .3) * .88;
  else if (b == 6.) { float t = texture2D(tDet, vP.xz * .9 + vP.y * .7).b; k = c * (.72 + .55 * t) * (L * .85 + .1); }
  else if (b == 8.) { vec2 g = vec2(vU.x / .24, vU.y / .33); float bar = floor(g.y); g.x += mod(bar, 2.) * .5; vec2 f = fract(g); float gel = .5 + .5 * cos((f.x - .5) * 6.2832), u = .62 + .42 * gel; u *= mix(.55, 1., smoothstep(0., .16, f.y)); u *= .86 + .26 * acak2(vec2(floor(g.x), bar)); float jauh = smoothstep(10., 34., length(vP - cameraPosition)); k = c * mix(u, .88, jauh) * (.55 + .6 * max(0., dot(n, vec3(-.6, .64, .48)))) * 1.25; }
  else k = c * (.96 + .08 * texture2D(tDet, vP.xz * .6 + vP.y * .5).b) * L + pantul(r) * am * F * .07;
  gl_FragColor = keluar(k);
}`;
const vRata = /* glsl */`
attribute vec2 peta; attribute vec2 meter; attribute float corak; varying vec2 vQ, vU; varying float vC; varying vec3 vP, vN;
void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = normal; vQ = peta; vU = meter; vC = corak; gl_Position = projectionMatrix * viewMatrix * p; }`;
const fLantai = '#ifdef GL_OES_standard_derivatives\n#extension GL_OES_standard_derivatives : enable\n#endif\n' + UMUM + /* glsl */`
uniform sampler2D tPeta; varying vec2 vQ, vU; varying float vC; varying vec3 vP, vN;
float nat(vec2 g, float w){ vec2 a = fwidth(g), f = abs(fract(g - .5) - .5); vec2 s = 1. - smoothstep(vec2(w), vec2(w) + a * 1.2, f); s *= clamp(vec2(w * 2.) / max(a, vec2(1e-5)) + .25, 0., 1.); return max(s.x, s.y); }
void main(){
  float c = floor(vC + .5); vec3 L = terang(texture2D(tPeta, vQ).rg), V = normalize(vP - cameraPosition), r = reflect(V, normalize(vN)), k; float am = min(1.1, L.g), F = pow(1. - max(0., abs(dot(normalize(vN), V))), 5.), kil = 0.; vec2 p = vP.xz;
  if (c == 0.) { vec2 g = p / .6, id = floor(g); vec2 ac = vec2(acak2(id), acak2(id + 7.)); float m = texture2D(tDet, p * .32 + ac * 3.).b, m2 = texture2D(tDet, p * 1.1 + ac).b; float urat = 1. - smoothstep(0., .05, abs(m - .5)); k = lin(vec3(.86, .835, .79)) * (.93 + .1 * m2 + .03 * ac.x) - urat * .035; float n = nat(g, .0032); k = mix(k, lin(vec3(.62, .60, .56)), n * .8); kil = (.05 + .5 * F) * (1. - n); }
  else if (c == 1.) { vec2 g = vec2(p.x / 1.3, p.y / .145); float br = floor(g.y); g.x += acak2(vec2(br, 3.)); vec2 id = vec2(floor(g.x), br); float a = acak2(id), s = texture2D(tDet, vec2(p.x * .5 + a * 5., p.y * 1.7 + a * 3.)).r, s2 = texture2D(tDet, vec2(p.x * .13 + a, p.y * .9)).r; k = lin(mix(vec3(.66, .48, .32), vec3(.76, .58, .41), a)) * (.72 + .36 * s + .2 * s2); vec2 fw = fwidth(vec2(p.x / 1.3, p.y / .145)), f = abs(fract(g - .5) - .5); float n = max(1. - smoothstep(.0014, .0014 + fw.x, f.x), 1. - smoothstep(.012, .012 + fw.y, f.y)) * clamp(.03 / max(fw.y, 1e-4), 0., 1.); k *= 1. - .5 * n; kil = .03 + .3 * F; }
  else if (c == 2.) { vec2 g = p / .3; float m = texture2D(tDet, p * .8 + acak2(floor(g))).b; k = lin(vec3(.70, .72, .71)) * (.86 + .22 * m + .06 * acak2(floor(g) + 2.)); float n = nat(g, .008); k = mix(k, lin(vec3(.86)), n * .75); kil = .03 + .3 * F; }
  else if (c == 3.) { vec2 g = p / .4; float m = texture2D(tDet, p * .9 + acak2(floor(g))).b, m2 = texture2D(tDet, p * 4.).a; k = lin(vec3(.66, .62, .56)) * (.8 + .3 * m + .1 * m2 + .08 * acak2(floor(g))); k = mix(k, lin(vec3(.45, .43, .4)), nat(g, .008) * .8); kil = .02 + .12 * F; }
  else if (c == 4.) { float a = texture2D(tDet, p * .11).b, b = texture2D(tDet, p * .9 + .3).b, h = texture2D(tDet, p * 5.3).a, h2 = texture2D(tDet, p * 1.9).a; k = lin(mix(vec3(.33, .43, .22), vec3(.52, .60, .33), a * .6 + b * .4)) * (.55 + .5 * h + .45 * h2); }
  else if (c == 6.) { vec2 g = vec2(p.y / .12, p.x); float a = acak2(vec2(floor(g.x), 1.)), s = texture2D(tDet, vec2(p.x * .5 + a * 4., p.y * 1.7)).r; k = lin(mix(vec3(.68, .50, .34), vec3(.76, .59, .42), a)) * (.72 + .45 * s); float fw = fwidth(p.y / .12); k *= 1. - .55 * (1. - smoothstep(.03, .03 + fw, abs(fract(g.x - .5) - .5))); }
  else if (c == 7.) { k = lin(vec3(.40, .41, .42)) * (.8 + .4 * texture2D(tDet, p * 1.3).a); }
  else k = vec3(.90, .895, .88);
  gl_FragColor = keluar(k * L + pantul(r) * am * kil);
}`;
const fDinding = UMUM + /* glsl */`
uniform sampler2D tPeta; uniform vec3 uA, uB; uniform float uT, uPilih; uniform vec2 uUk; varying vec2 vQ, vU; varying vec3 vP, vN;
void main(){
  vec3 L = terang(texture2D(tPeta, vQ).rg); vec4 d = texture2D(tDet, vU * 1.7), e = texture2D(tDet, vU * vec2(6., 1.2));
  float x = vU.x + (e.b - .5) * .35, tepi = uT * (uUk.x + .5) - .25; vec3 c = mix(uB, uA, smoothstep(-.02, .02, x - tepi));
  c *= .985 + .03 * d.a; vec3 V = normalize(vP - cameraPosition); float F = pow(1. - abs(dot(normalize(vN), V)), 5.);
  vec3 k = c * L + F * .05 * min(1., L.g);
  vec2 q = min(vU, uUk - vU); float t = min(q.x, q.y); float garis = 1. - smoothstep(.022, .03, abs(t - .05)); k = mix(k, vec3(1.), garis * uPilih);
  float luar = 1. - smoothstep(.006, .012, abs(abs(t - .05) - .034)); k = mix(k, vec3(.02), luar * uPilih * .55);
  gl_FragColor = keluar(k);
}`;

const linear = h => { const c = [1, 3, 5].map(k => (parseInt(h.slice(k, k + 2), 16) / 255) ** 2.2); return new THREE.Vector3(...c); };

function geometri(b, cahaya, mulai) {
  const g = new THREE.BufferGeometry(), n = b.mat.length; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b.nor.map(k => Math.round(k * 127))), 3, true)); g.setAttribute('warna', new THREE.BufferAttribute(new Uint8Array(b.col.map(Math.round)), 3, true)); g.setAttribute('bahan', new THREE.BufferAttribute(new Uint8Array(b.mat), 1)); g.setAttribute('kain', new THREE.BufferAttribute(new Float32Array(b.uv), 2));
  if (cahaya) g.setAttribute('cahaya', new THREE.BufferAttribute(cahaya.slice(mulai * 2, (mulai + n) * 2), 2, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b.idx), 1)); return g;
}
function geoBidang(daftar) {      // satu geometri dari beberapa bidang datar berlubang
  const P = [], N = [], Q = [], U = [], C = [], I = [], nomor = { ubin: 0, kayu: 1, ubinkecil: 2, teras: 3, rumput: 4, plafon: 5, plafonkayu: 6, aspal: 7 };
  for (const [B, k] of daftar) {
    const X = [0, B.w], Y = [0, B.h]; for (const l of B.lubang) { X.push(l.a, l.b); Y.push(Math.max(0, l.y0), Math.min(B.h, l.y1)); } const u = a => [...new Set(a.map(q => +q.toFixed(5)))].sort((p, q) => p - q), x = u(X), y = u(Y), a = P.length / 3;
    for (const t of y) for (const s of x) { for (let q = 0; q < 3; q++) P.push(B.o[q] + B.u[q] * s + B.v[q] * t); N.push(...B.n); U.push(s, t); Q.push((k[0] + .5 + s / B.w * (k[2] - 1)) / ATLAS, (k[1] + .5 + t / B.h * (k[3] - 1)) / ATLAS); C.push(nomor[B.corak] ?? 5); }
    const c = [B.u[1] * B.v[2] - B.u[2] * B.v[1], B.u[2] * B.v[0] - B.u[0] * B.v[2], B.u[0] * B.v[1] - B.u[1] * B.v[0]], maju = c[0] * B.n[0] + c[1] * B.n[1] + c[2] * B.n[2] > 0, n = x.length;
    for (let j = 0; j < y.length - 1; j++) for (let i = 0; i < n - 1; i++) { const cx = (x[i] + x[i + 1]) / 2, cy = (y[j] + y[j + 1]) / 2; if (B.lubang.some(l => cx > l.a && cx < l.b && cy > l.y0 && cy < l.y1)) continue; const p = a + j * n + i, q = p + 1, r = q + n, s = p + n; maju ? I.push(p, q, r, p, r, s) : I.push(p, r, q, p, s, r); }
  }
  const g = new THREE.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s)); f('position', P, 3); f('normal', N, 3); f('peta', Q, 2); f('meter', U, 2); f('corak', C, 1); g.setIndex(I); return g;
}

// warna awal tiap ruangan (kode katalog); sisi tertentu boleh beda
const AWAL = { tamu: ['207'], keluarga: ['220', { kiri: '220' }], dapur: ['100'], utama: ['205'], anak: ['222'], mandi: ['217'], cuci: ['718'], teras: ['710', { teras: '703' }] };

export function buatRumah(gambar) {
  const R = bangunRumah(), adegan = new THREE.Scene(), tDet = { value: teksturDetail() };
  const tp = new THREE.DataTexture(gambar.peta, ATLAS, ATLAS, THREE.RGBAFormat); tp.magFilter = tp.minFilter = THREE.LinearFilter; tp.needsUpdate = true; const tPeta = { value: tp };
  const mesh = new THREE.ShaderMaterial({ vertexShader: vMesh, fragmentShader: fMesh, uniforms: { tDet } }), lantai = new THREE.ShaderMaterial({ vertexShader: vRata, fragmentShader: fLantai, uniforms: { tDet, tPeta }, extensions: { derivatives: true } });
  const kaca = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { tDet }, vertexShader: 'varying vec3 vP, vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', fragmentShader: UMUM + 'varying vec3 vP, vN; void main(){ vec3 V = normalize(vP - cameraPosition), n = normalize(vN); float F = pow(1. - abs(dot(n, V)), 4.); vec3 c = pantul(reflect(V, n)); gl_FragColor = vec4(pow(min(c, 1.), vec3(.4545)), .07 + .5 * F); }' });
  const langit = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { tDet }, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * viewMatrix * vec4(position * 90. + cameraPosition, 1.); gl_Position = p; }', fragmentShader: UMUM + 'varying vec3 vD; void main(){ vec3 d = normalize(vD); float h = max(0., d.y); vec3 c = mix(vec3(.87, .93, .97), vec3(.36, .61, .86), pow(h, .55)); vec2 q = d.xz / (h + .22); float a = texture2D(tDet, q * .11).b * .6 + texture2D(tDet, q * .33 + .2).b * .3 + texture2D(tDet, q * .9).b * .1; c = mix(c, vec3(1.), smoothstep(.5, .68, a) * .85 * smoothstep(.0, .2, h)); gl_FragColor = vec4(c, 1.); }' });
  const tambah = (g, m, u) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.matrixAutoUpdate = false; q.renderOrder = u; adegan.add(q); return q; };
  let i = 0; const isi = tambah(geometri(R.utama, gambar.titik, 0), mesh, 1); i += R.utama.mat.length;
  const pintu = R.pintu.map(p => { const m = new THREE.Mesh(geometri(p.mesh, gambar.titik, i), mesh); i += p.mesh.mat.length; m.position.set(p.x, 0, p.z); m.rotation.y = p.tutup; m.renderOrder = 1; adegan.add(m); return { ...p, m, k: 0, terbuka: false }; });
  tambah(geoBidang(R.bidang.map((B, n) => [B, KOTAK[n]]).filter(([B]) => B.jenis !== 'dinding')), lantai, 2);
  const dinding = []; R.bidang.forEach((B, n) => { if (B.jenis !== 'dinding') return; const w = AWAL[B.ruang], kode = w[1]?.[B.sisi] || w[0], c = linear(WARNA.get(kode).hex); const m = new THREE.ShaderMaterial({ vertexShader: vRata, fragmentShader: fDinding, uniforms: { tDet, tPeta, uA: { value: c.clone() }, uB: { value: c.clone() }, uT: { value: 1 }, uPilih: { value: 0 }, uUk: { value: new THREE.Vector2(B.w, B.h) } } }); const q = tambah(geoBidang([[B, KOTAK[n]]]), m, 0); q.frustumCulled = true; dinding.push({ B, m, mesh: q, kode, ruang: B.ruang, nama: B.nama }); });
  tambah(new THREE.SphereGeometry(1, 24, 16), langit, 5); tambah(geometri(R.kaca), kaca, 9);
  return {
    adegan, dinding, pintu, padat: R.padat, isi,
    cat(d, kode, langsung) { const u = d.m.uniforms; if (u.uT.value < 1) u.uA.value.copy(u.uB.value); else u.uA.value.copy(u.uB.value); u.uB.value.copy(linear(WARNA.get(kode).hex)); u.uT.value = langsung ? 1 : 0; d.kode = kode; },
    // dinding pertama yang kena sinar dari kamera (lantai/plafon menghalangi, perabot tidak)
    bidik(o, d) { let t = 1e9, kena = null; for (const [n, B] of R.bidang.entries()) { const nd = B.n[0] * d.x + B.n[1] * d.y + B.n[2] * d.z; if (nd >= -1e-4) continue; const k = (B.n[0] * (B.o[0] - o.x) + B.n[1] * (B.o[1] - o.y) + B.n[2] * (B.o[2] - o.z)) / nd; if (k <= 0 || k >= t) continue; const p = [o.x + d.x * k - B.o[0], o.y + d.y * k - B.o[1], o.z + d.z * k - B.o[2]], s = p[0] * B.u[0] + p[1] * B.u[1] + p[2] * B.u[2], v = p[0] * B.v[0] + p[1] * B.v[1] + p[2] * B.v[2]; if (s < 0 || v < 0 || s > B.w || v > B.h || B.lubang.some(l => s > l.a && s < l.b && v > l.y0 && v < l.y1)) continue; t = k; kena = n; } return { jarak: t, dinding: kena === null ? null : dinding.find(q => q.B === R.bidang[kena]) || null }; },
  };
}
