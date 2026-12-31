// Warna dari data katalog situs (src/data/), dalam bentuk yang dipakai simulasi.
import { COLORS } from '../data/colors';
import { FAMILIES } from '../data/families';

const KET = { 't-luc': 'Cat dinding interior dan eksterior', 'pedia-luc': 'Cat dinding interior dan eksterior', 'dry-seal': 'Pelapis anti bocor untuk atap, dinding, dan area basah' };
export const LINI = FAMILIES.map(f => ({ id: f.id, nama: f.label, ket: KET[f.id], warna: COLORS.filter(c => c.family === f.id).map(c => [c.code, c.name, c.hex]) }));
export const WARNA = new Map(LINI.flatMap(l => l.warna.map(([kode, nama, hex]) => [kode, { kode, nama, hex, lini: l.nama, idLini: l.id }])));
