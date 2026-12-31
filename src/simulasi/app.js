// Jalan-jalan, pintu, dan cat. Dipakai src/pages/Simulasi.tsx.
import { buatRumah, THREE, RUANG, LUAR, TANAH } from './rumah3d.js';
import { LINI, WARNA } from './warna.js';

const JARI = .22, MATA = 1.58, LAJU = 2.1, $ = id => document.getElementById(id);
export function ruangDi(x, z) { return RUANG.find(r => x > r.k[0] && x < r.k[2] && z > r.k[1] && z < r.k[3]) || LUAR; }
export function tinggiLantai(x, z) { if (z < 12.05) return 0; if (x > 0 && x < 6 && z < 14.3) return 0; if (x > 1.7 && x < 4.3 && z < 14.74) return -.15; return TANAH; }

export function mulai(kanvas, gambar, opsi = {}) {
  const win = opsi.win || window, wadah = kanvas.parentElement, putus = new win.AbortController(), sampai = { signal: putus.signal }, R = buatRumah(gambar), render = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance', ...opsi.gl });
  render.outputColorSpace = THREE.LinearSRGBColorSpace;            // shader sudah menulis sRGB sendiri
  const kam = new THREE.PerspectiveCamera(60, 1, .05, 130), S = { x: 3.3, z: 16.6, y: TANAH + MATA, arah: 0, tunduk: .02, vx: 0, vz: 0, joy: [0, 0], tombol: new Set(), pilih: null, seruangan: false, kode: null, lini: 't-luc' };
  kam.rotation.order = 'YXZ'; const tenang = win.matchMedia?.('(prefers-reduced-motion: reduce)').matches; let minta = 0, lalu = 0;
  const bangun = () => { if (!minta) minta = win.requestAnimationFrame(putaran); };

  // ---- jalan dan tabrakan ----
  const halangPintu = () => R.pintu.map(p => { if (p.k > .02 && p.k < .98) return null; const a = p.k > .5 ? p.buka : p.tutup, x = p.x + Math.cos(a) * p.L, z = p.z - Math.sin(a) * p.L; return [Math.min(p.x, x) - .02, Math.min(p.z, z) - .02, Math.max(p.x, x) + .02, Math.max(p.z, z) + .02]; }).filter(Boolean);
  function dorong(x, z) { for (let n = 0; n < 3; n++) for (const [a, b, c, d] of [...R.padat, ...halangPintu()]) { const px = Math.max(a, Math.min(c, x)), pz = Math.max(b, Math.min(d, z)), dx = x - px, dz = z - pz, q = dx * dx + dz * dz; if (q >= JARI * JARI) continue; if (q > 1e-9) { const l = Math.sqrt(q); x = px + dx / l * JARI; z = pz + dz / l * JARI; } else { const k = [x - a, c - x, z - b, d - z], m = k.indexOf(Math.min(...k)); if (m === 0) x = a - JARI; else if (m === 1) x = c + JARI; else if (m === 2) z = b - JARI; else z = d + JARI; } } return [x, z]; }
  function langkah(dt) {
    const T = S.tombol, ada = (...k) => k.some(q => T.has(q)) ? 1 : 0; let maju = ada('KeyW', 'ArrowUp') - ada('KeyS', 'ArrowDown') - S.joy[1], kanan = ada('KeyD') - ada('KeyA') + S.joy[0]; const l = Math.hypot(maju, kanan); if (l > 1) { maju /= l; kanan /= l; }
    S.arah += (ada('ArrowRight') - ada('ArrowLeft')) * dt * 1.7;
    const s = Math.sin(S.arah), c = Math.cos(S.arah), tx = (s * maju + c * kanan) * LAJU, tz = (-c * maju + s * kanan) * LAJU, h = 1 - Math.exp(-dt * 11); S.vx += (tx - S.vx) * h; S.vz += (tz - S.vz) * h;
    const v = Math.hypot(S.vx, S.vz), n = Math.max(1, Math.ceil(v * dt / .08)); for (let i = 0; i < n; i++) [S.x, S.z] = dorong(S.x + S.vx * dt / n, S.z + S.vz * dt / n);
    const y = tinggiLantai(S.x, S.z) + MATA; S.y += (y - S.y) * (1 - Math.exp(-dt * 9)); return v > .01 || Math.abs(y - S.y) > .002 || l > 0 || ada('ArrowLeft', 'ArrowRight') > 0;
  }
  // ---- pintu ----
  const pintuDekat = () => { let t = 1.7, k = null; for (const p of R.pintu) { const m = (p.o.a + p.o.b) / 2, x = p.o.s === 'z' ? m : p.o.at, z = p.o.s === 'z' ? p.o.at : m, d = Math.hypot(S.x - x, S.z - z); if (d < t) { t = d; k = p; } } return k; };
  const pintuKlik = p => { p.terbuka = !p.terbuka; bangun(); tulis(); };
  const kotakPintu = new THREE.Raycaster();
  // ---- pilih dinding dan cat ----
  function ketuk(px, py) {
    const r = kanvas.getBoundingClientRect(), v = new THREE.Vector2((px - r.left) / r.width * 2 - 1, 1 - (py - r.top) / r.height * 2); kotakPintu.setFromCamera(v, kam); const o = kotakPintu.ray.origin, d = kotakPintu.ray.direction, b = R.bidik(o, d);
    const kp = kotakPintu.intersectObjects(R.pintu.map(p => p.m), false)[0]; if (kp && kp.distance < b.jarak && kp.distance < 4) return pintuKlik(R.pintu.find(p => p.m === kp.object));
    if (b.dinding) pilih(b.dinding);
  }
  const namaRuang = id => (RUANG.find(r => r.id === id) || LUAR).nama;
  function pilih(d) { S.pilih = d; S.kode = null; if (d) S.lini = WARNA.get(d.kode).idLini; sorot(); isiPanel(); geserPandang(); bangun(); }
  function sorot() { for (const d of R.dinding) d.m.uniforms.uPilih.value = S.pilih && (d === S.pilih || (S.seruangan && d.ruang === S.pilih.ruang)) ? 1 : 0; }
  function catPilihan(kode) { if (!S.pilih) return; S.kode = kode; for (const d of R.dinding) if (d === S.pilih || (S.seruangan && d.ruang === S.pilih.ruang)) if (d.kode !== kode) R.cat(d, kode, tenang); isiPanel(); bangun(); }
  function lingkup(semua) { S.seruangan = semua; sorot(); if (semua && S.kode) catPilihan(S.kode); isiPanel(); bangun(); }

  // ---- tampilan ----
  function tulis() { const r = ruangDi(S.x, S.z); if ($('ruang').textContent !== r.nama) $('ruang').textContent = r.nama; const p = pintuDekat(), b = $('pintu'); b.hidden = !p; if (p) { const t = (p.terbuka ? 'Tutup ' : 'Buka ') + p.nama; if (b.textContent !== t) b.textContent = t; } }
  function isiPanel() {
    const d = S.pilih; $('panel').hidden = !d; wadah.classList.toggle('mengecat', !!d); if (!d) return; const w = WARNA.get(d.kode), l = LINI.find(q => q.id === S.lini);
    $('judul').textContent = namaRuang(d.ruang) + ', ' + d.nama; $('contoh').style.background = w.hex; $('namawarna').textContent = w.nama; $('kodewarna').textContent = w.lini + ' ' + w.kode;
    $('satu').setAttribute('aria-pressed', String(!S.seruangan)); $('semua').setAttribute('aria-pressed', String(S.seruangan));
    for (const q of LINI) $('lini-' + q.id).setAttribute('aria-pressed', String(q.id === S.lini)); $('ketlini').textContent = l.ket;
    const g = $('warna'); if (g.dataset.lini !== S.lini) { g.dataset.lini = S.lini; g.replaceChildren(...l.warna.map(([kode, nama, hex]) => { const b = document.createElement('button'), i = document.createElement('i'), s = document.createElement('span'); b.type = 'button'; b.dataset.kode = kode; i.style.background = hex; s.textContent = kode; b.title = nama; b.setAttribute('aria-label', `${nama}, ${l.nama} ${kode}`); b.append(i, s); b.addEventListener('click', () => catPilihan(kode)); return b; })); g.scrollTop = 0; }
    for (const b of g.children) b.setAttribute('aria-pressed', String(b.dataset.kode === d.kode));
  }
  $('satu').addEventListener('click', () => lingkup(false)); $('semua').addEventListener('click', () => lingkup(true)); $('tutup').addEventListener('click', () => { pilih(null); kanvas.focus?.(); }); for (const q of LINI) $('lini-' + q.id).addEventListener('click', () => { S.lini = q.id; isiPanel(); }); $('pintu').addEventListener('click', () => { const p = pintuDekat(); if (p) pintuKlik(p); });

  // ---- sentuh, tetikus, papan tik ----
  let lihat = null; kanvas.addEventListener('pointerdown', e => { if (lihat || (e.button ?? 0) !== 0) return; lihat = { id: e.pointerId, x: e.clientX, y: e.clientY, jauh: 0 }; kanvas.setPointerCapture?.(e.pointerId); });
  kanvas.addEventListener('pointermove', e => { if (!lihat || e.pointerId !== lihat.id) return; const dx = e.clientX - lihat.x, dy = e.clientY - lihat.y; lihat.x = e.clientX; lihat.y = e.clientY; lihat.jauh += Math.hypot(dx, dy); if (lihat.jauh < 5) return; const k = kam.fov * Math.PI / 180 / wadah.clientHeight * 1.25; S.arah -= dx * k; S.tunduk = Math.max(-1.2, Math.min(1.2, S.tunduk - dy * k)); bangun(); });
  const lepas = e => { if (!lihat || e.pointerId !== lihat.id) return; const q = lihat; lihat = null; if (e.type === 'pointerup' && q.jauh < 8) ketuk(e.clientX, e.clientY); }; kanvas.addEventListener('pointerup', lepas); kanvas.addEventListener('pointercancel', lepas);
  const J = $('joystick'); let jari = null; const gerakJoy = e => { const r = J.getBoundingClientRect(), m = r.width / 2 - 24; let x = (e.clientX - r.left - r.width / 2) / m, y = (e.clientY - r.top - r.height / 2) / m; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } S.joy = l < .12 ? [0, 0] : [x, y]; $('tuas').style.transform = `translate(${x * m}px, ${y * m}px)`; bangun(); };
  J.addEventListener('pointerdown', e => { jari = e.pointerId; J.setPointerCapture?.(jari); gerakJoy(e); e.preventDefault(); }); J.addEventListener('pointermove', e => { if (e.pointerId === jari) gerakJoy(e); }); const joyLepas = e => { if (e.pointerId !== jari) return; jari = null; S.joy = [0, 0]; $('tuas').style.transform = ''; bangun(); }; J.addEventListener('pointerup', joyLepas); J.addEventListener('pointercancel', joyLepas);
  const GERAK = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']; win.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (GERAK.includes(e.code)) { S.tombol.add(e.code); e.preventDefault(); bangun(); } else if (e.code === 'KeyE' && !e.repeat) { const p = pintuDekat(); if (p) pintuKlik(p); } else if (e.code === 'Escape') pilih(null); }, sampai); win.addEventListener('keyup', e => S.tombol.delete(e.code), sampai); win.addEventListener('blur', () => { S.tombol.clear(); S.joy = [0, 0]; }, sampai);

  function ukuran() { const w = Math.max(1, wadah.clientWidth), h = Math.max(1, wadah.clientHeight); render.setPixelRatio(opsi.rasio || Math.min(win.devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (w * h)))); render.setSize(w, h, false); kam.aspect = w / h; kam.fov = w > h ? 62 : 76; geserPandang(); bangun(); }
  // panel menutup sebagian layar, jadi pusat pandangan digeser ke bagian yang masih terlihat
  function geserPandang() { const w = Math.max(1, wadah.clientWidth), h = Math.max(1, wadah.clientHeight); if (S.pilih) w > 760 ? kam.setViewOffset(w, h, 178, 0, w, h) : kam.setViewOffset(w, h, 0, h * .23, w, h); else kam.clearViewOffset(); kam.updateProjectionMatrix(); }
  function putaran(t) {
    minta = 0; const dt = Math.min(.05, lalu ? (t - lalu) / 1000 : .016); let hidup = langkah(dt);
    for (const p of R.pintu) { const mau = p.terbuka ? 1 : 0; if (p.k !== mau) { p.k = tenang ? mau : Math.max(0, Math.min(1, p.k + Math.sign(mau - p.k) * dt / .7)); hidup = true; const e = p.k * p.k * (3 - 2 * p.k); p.m.rotation.y = p.tutup + (p.buka - p.tutup) * e; } }
    for (const d of R.dinding) { const u = d.m.uniforms.uT; if (u.value < 1) { u.value = Math.min(1, u.value + dt / .7); hidup = true; } }
    kam.position.set(S.x, S.y, S.z); kam.rotation.set(-S.tunduk, -S.arah, 0); kam.updateMatrixWorld(); render.render(R.adegan, kam); tulis(); lalu = hidup ? t : 0; if (hidup) bangun();
  }
  const pantau = new win.ResizeObserver(ukuran); pantau.observe(wadah); kanvas.addEventListener('webglcontextrestored', bangun); ukuran();
  // dipanggil saat pindah halaman: lepas pendengar jendela dan memori GPU
  function berhenti() { win.cancelAnimationFrame(minta); minta = -1; putus.abort(); pantau.disconnect(); render.dispose(); render.forceContextLoss(); }
  return { berhenti, S, R, kam, render, ketuk, pilih, catPilihan, lingkup, dorong, pintuKlik, ruangDi };
}
