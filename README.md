# video-balok

Skill untuk membuat video cerita 3D balok vertikal (9:16) lewat Claude Code atau agent lain: tokoh, dunia, suara, caption, dan efek suara. Semua digambar dari kode, tanpa Blender dan tanpa game apa pun.

Panduan lengkap: https://tokenomixai.com/panduan/video-balok

## Yang dibutuhkan

- Claude Code atau agent lain yang bisa menjalankan perintah
- Node.js 20 atau lebih baru
- Ruang kosong sekitar 400 MB untuk pemasangan pertama

## Pasang

```bash
git clone https://github.com/tokenomixai/video-balok ~/.claude/skills/video-balok
```

Buka Claude Code, lalu tulis:

```text
Pakai skill video-balok. Buat video 20 detik: "Di kota ini, semua orang ..."
```

## Tanpa agent

```bash
cp -R ~/.claude/skills/video-balok/template ~/video-balok
cd ~/video-balok
node setup.mjs
```

Setelah muncul `READY`, isi `story.json`, buat suara, lalu render:

```bash
node suara.mjs rekaman suara.m4a
node render.mjs stills 1,3,5
node render.mjs video
```

Hasilnya `out/video.mp4`.

## Suara

| Pilihan | Perintah |
|---|---|
| Rekam sendiri | `node suara.mjs rekaman suara.m4a` |
| Gemini TTS | `node suara.mjs gemini` (butuh `GEMINI_API_KEY` di `.env`) |
| Suara baca Edge, tanpa key | `node voice.mjs make --provider free --voice id-ID-ArdiNeural` |
| ElevenLabs atau Fish Audio | `node voice.mjs make` (butuh key) |

Jangan menempel API key ke chat. Simpan di file `.env`.

## Asal dan lisensi

Turunan dari Roblox Shorts Skill Suite 3.5.0 karya MyLisaAi (hackerlolord), lisensi MIT. Apa yang berubah: [PERUBAHAN.md](PERUBAHAN.md). Kredit semua aset: [CREDITS.md](CREDITS.md).

Proyek ini tidak berafiliasi dengan Roblox Corporation.
