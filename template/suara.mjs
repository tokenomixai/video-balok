// Suara dari SATU rekaman utuh, tanpa key ElevenLabs. Jalankan di folder yang berisi story.json:
//   node suara.mjs gemini [--voice Achird] [--gaya "santai, jahil"]   Gemini TTS, sekali panggil untuk semua kalimat
//   node suara.mjs rekaman suara.m4a                              rekaman sendiri (baca urut, beri jeda antar kalimat)
// Key Gemini: GEMINI_API_KEY di file .env (buat di aistudio.google.com). Jangan ditempel ke chat.
// Hasil: voice/voice.mp3, voice/timing.json, voice/mouth.json. Waktu per kalimat dicari dari jeda,
// waktu per kata dibagi menurut panjang kata.
// shortcut: waktu kata adalah perkiraan, pakai `node voice.mjs make --provider elevenlabs` kalau butuh waktu kata persis.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { ffmpegPath } from './lib/ffmpeg.mjs'

const SR = 16000, HOP = 160   // 10 ms per langkah
const berat = (t) => t.replace(/[^\p{L}\p{N}]/gu, '').length + 1

/** Cari jeda (detik) di antara suara. */
export function cariJeda(x) {
  const n = Math.floor(x.length / HOP), e = new Float32Array(n)
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < HOP; k++) s += x[i * HOP + k] ** 2; e[i] = Math.sqrt(s / HOP) }
  const puncak = [...e].sort((a, b) => a - b)[Math.floor(n * 0.95)] || 0, batas = puncak * 0.06
  let a = 0, b = n - 1
  if (puncak < 1e-3) throw new Error('Rekaman ini tidak berisi suara.')
  while (a < n && e[a] < batas) a++
  while (b > a && e[b] < batas) b--
  const jeda = []
  for (let i = a; i <= b; i++) if (e[i] < batas) { let j = i; while (j <= b && e[j] < batas) j++; if (j - i >= 6) jeda.push([i / 100, j / 100]); i = j }
  return { mulai: a / 100, selesai: (b + 1) / 100, jeda }
}

/** Pilih satu jeda untuk setiap batas kalimat: yang panjang, dan yang letaknya cocok dengan panjang teks. */
export function bagiKalimat(teks, { mulai, selesai, jeda }) {
  const N = teks.length, M = jeda.length
  if (M < N - 1) throw new Error(`Hanya ada ${M} jeda untuk ${N} kalimat. Rekam lagi dengan jeda sekitar setengah detik antar kalimat.`)
  const w = teks.map(berat), total = w.reduce((a, b) => a + b, 0), bicara = selesai - mulai - jeda.reduce((s, [a, b]) => s + b - a, 0)
  const bunyi = (a, b) => b - a - jeda.reduce((s, [p, q]) => s + (p >= a && q <= b ? q - p : 0), 0)
  const biaya = (k, a, b) => { const harap = (w[k] / total) * bicara; return ((bunyi(a, b) - harap) / (0.25 * harap + 0.15)) ** 2 }
  const D = Array.from({ length: N }, () => Array(M).fill(Infinity)), asal = Array.from({ length: N }, () => Array(M).fill(-1))
  const bonus = (j) => 6 * Math.min(1, jeda[j][1] - jeda[j][0])
  for (let k = 0; k < N - 1; k++) for (let j = k; j < M; j++) {
    if (k === 0) { D[0][j] = biaya(0, mulai, jeda[j][0]) - bonus(j); continue }
    for (let i = k - 1; i < j; i++) { const c = D[k - 1][i] + biaya(k, jeda[i][1], jeda[j][0]) - bonus(j); if (c < D[k][j]) { D[k][j] = c; asal[k][j] = i } }
  }
  if (N === 1) return [[mulai, selesai]]
  let j = -1, best = Infinity
  for (let i = N - 2; i < M; i++) { const c = D[N - 2][i] + biaya(N - 1, jeda[i][1], selesai); if (c < best) { best = c; j = i } }
  const batas = []
  for (let k = N - 2; k >= 0; k--) { batas.unshift(j); j = asal[k][j] }
  return teks.map((_, k) => [k ? jeda[batas[k - 1]][1] : mulai, k < N - 1 ? jeda[batas[k]][0] : selesai])
}

/** Bagi waktu bunyi kalimat ke kata-katanya; jeda di dalam kalimat dilewati. */
export function waktuKata(teks, a, b, jeda = []) {
  const kata = teks.split(/\s+/).filter(Boolean), t = kata.reduce((s, q) => s + berat(q), 0), dalam = jeda.filter(([p, q]) => p > a && q < b)
  const bunyi = b - a - dalam.reduce((s, [p, q]) => s + q - p, 0)
  const jam = (u, akhir) => { let w = a + u; for (const [p, q] of dalam) if (akhir ? w > p + 1e-6 : w >= p - 1e-6) w += q - p; return +w.toFixed(3) }
  let u = 0
  return kata.map((word) => { const start = jam(u, false); u += (bunyi * berat(word)) / t; return { word, start, end: jam(u, true) } })
}

async function gemini(kalimat, opsi) {
  for (const f of ['.env', path.join(path.dirname(fileURLToPath(import.meta.url)), '.env')]) if (fs.existsSync(f)) for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    const m = l.match(/^\s*(GEMINI_API_KEY)\s*=\s*["']?([^"'\s]+)/); if (m) process.env[m[1]] ??= m[2]
  }
  if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY belum ada di file .env. Buat key di aistudio.google.com, atau rekam sendiri: node suara.mjs rekaman <file>')
  // gaya dikirim sebagai metadata: kalau ditulis di dalam teks, Gemini ikut membacakannya
  const content = { type: 'text', text: kalimat.join(' <short pause> '), annotations: [{ type: 'speech_metadata', style: opsi.gaya ?? 'Cepat, santai, seperti bercerita ke teman, tanpa jeda di tengah kalimat.' }] }
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY }, signal: AbortSignal.timeout(180000),
    body: JSON.stringify({ model: 'gemini-3.8-flash-tts', input: [{ type: 'user_input', content: [content] }], response_format: { type: 'audio', mime_type: 'audio/wav' }, generation_config: { speech_config: [{ voice: opsi.voice ?? 'Achird' }] }, store: false }),
  })
  if (!r.ok) throw new Error(`Gemini menjawab ${r.status}: ${(await r.text()).slice(0, 300)}${r.status === 429 ? '\nJatah gratis hari ini habis. Coba besok, atau rekam sendiri.' : ''}`)
  const d = ((await r.json()).steps ?? []).flatMap((q) => q.content ?? []).find((q) => q.type === 'audio')?.data
  if (!d) throw new Error('Gemini tidak mengirim suara. Jalankan sekali lagi.')
  fs.writeFileSync('voice/mentah.wav', Buffer.from(d, 'base64'))
  return ['-i', 'voice/mentah.wav']
}

async function main() {
  const [mode, ...sisa] = process.argv.slice(2), opsi = {}, arg = []
  for (let i = 0; i < sisa.length; i++) sisa[i].startsWith('--') ? (opsi[sisa[i].slice(2)] = sisa[++i]) : arg.push(sisa[i])
  if (!['gemini', 'rekaman'].includes(mode) || (mode === 'rekaman' && !fs.existsSync(arg[0] ?? ''))) throw new Error('Pakai: node suara.mjs gemini   atau   node suara.mjs rekaman <file suara>')
  const kalimat = JSON.parse(fs.readFileSync('story.json', 'utf8')).beats.map((b) => b.line)
  fs.mkdirSync('voice', { recursive: true })
  const masuk = mode === 'gemini' ? await gemini(kalimat, opsi) : ['-i', arg[0]], FF = await ffmpegPath()
  const jalan = (a) => { const r = spawnSync(FF, ['-v', 'error', '-y', ...a], { maxBuffer: 1 << 29 }); if (r.status !== 0) throw new Error(`ffmpeg gagal: ${r.stderr}`); return r.stdout }
  jalan([...masuk, '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-ac', '1', '-b:a', '192k', 'voice/voice.mp3'])
  fs.rmSync('voice/mentah.wav', { force: true })
  const raw = jalan(['-i', 'voice/voice.mp3', '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-']), x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length - (raw.length % 4)))
  const suara = cariJeda(x), batas = bagiKalimat(kalimat, suara)
  const lines = kalimat.map((text, index) => ({ index, text, start: +batas[index][0].toFixed(3), end: +batas[index][1].toFixed(3), words: waktuKata(text, ...batas[index], suara.jeda) }))
  fs.writeFileSync('voice/timing.json', JSON.stringify({ provider: mode, voice: opsi.voice ?? mode, duration: +(x.length / SR).toFixed(3), lines }, null, 1))
  const m = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), 'mouth.mjs')], { encoding: 'utf8' })
  if (m.status !== 0) throw new Error(m.stderr)
  for (const l of lines) console.log(`${l.start.toFixed(2).padStart(6)} - ${l.end.toFixed(2).padStart(6)}  ${l.text}`)
  for (let i = 1; i < lines.length; i++) if (lines[i].start - lines[i - 1].end < 0.2) console.log(`PERIKSA: batas kalimat ${i} dan ${i + 1} meragukan, jedanya terlalu pendek.`)
  console.log('Dengarkan voice/voice.mp3 dan cocokkan waktunya. Meleset? Rekam ulang dengan jeda lebih jelas.')
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main().catch((e) => { console.error(e.message); process.exit(1) })
