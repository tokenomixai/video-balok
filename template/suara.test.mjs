// node --test suara.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { bagiKalimat, cariJeda, waktuKata } from './suara.mjs'
const suara = (...bagian) => { const x = []; for (const [detik, bunyi] of bagian) for (let i = 0; i < detik * 16000; i++) x.push(bunyi ? Math.sin(i / 5) * 0.5 : 0); return Float32Array.from(x) }

test('jeda koma di dalam kalimat tidak dianggap batas kalimat', () => {
  // kalimat 1 punya jeda koma 0,3 detik; batas aslinya jeda kedua
  const x = suara([0.2, 0], [0.5, 1], [0.3, 0], [1.5, 1], [0.35, 0], [1, 1], [0.2, 0])
  const [a, b] = bagiKalimat(['Halo, ini kalimat pertama yang panjang', 'Ini kalimat kedua'], cariJeda(x))
  assert.ok(Math.abs(a[1] - 2.5) < 0.05 && Math.abs(b[0] - 2.85) < 0.05, JSON.stringify([a, b]))
})
test('jeda kurang dari jumlah kalimat ditolak', () => assert.throws(() => bagiKalimat(['a', 'b', 'c'], cariJeda(suara([1, 1], [0.4, 0], [1, 1]))), /jeda/))
test('rekaman kosong ditolak', () => assert.throws(() => cariJeda(suara([1, 0])), /tidak berisi suara/))
test('waktu kata menutup seluruh kalimat berurutan', () => { const k = waktuKata('satu dua tiga', 1, 2); assert.equal(k[0].start, 1); assert.equal(k.at(-1).end, 2); assert.ok(k[1].start === k[0].end) })
test('kata sesudah jeda koma mulai setelah jedanya', () => { const k = waktuKata('satu, dua', 0, 3, [[1, 2]]); assert.ok(k[1].end === 3 && k[1].start >= 1 && k[0].end <= 3) })
