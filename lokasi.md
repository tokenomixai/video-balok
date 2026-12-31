# Lokasi: supaya video tidak polos

Satu lokasi untuk seluruh cerita membuat video terlihat seperti belum jadi. Cerita kotanya terasa hidup kalau tiap contoh terjadi di tempatnya sendiri.

## Jumlah lokasi

| Panjang video | Lokasi berbeda |
|---|---|
| di bawah 12 detik | 1 |
| 15 detik | 2 |
| 25 detik | 4 |
| 35 detik | 5 |
| 42 detik ke atas | 6 |

`render.mjs video` menolak video yang lokasinya kurang, dan menolak lokasi yang ditulis di `story.json` tapi tidak pernah tampil. Kalau orangnya memang mau satu tempat, tulis alasannya: `"onePlace": "seluruh cerita terjadi di dalam lift"`.

## Katalog yang sudah dicek

Lihat `lokasi.jpg` untuk gambarnya.

| Cocok untuk | Isi `lokasi()` |
|---|---|
| Gang, jalan perumahan | `{ world: 'suburb' }` |
| Jalan pertokoan | `{ world: 'city' }` (orang berdiri di x 0; lihat tiang lampu di x 3) |
| Alun-alun, balai kota | `{ world: 'plaza' }` |
| Padang, kebun, piknik | `{ world: 'meadow' }` |
| Ruang tamu, kamar | `{ room: 'living' }`, `{ room: 'bedroom', night: true }` |
| Kelas, perpustakaan | `{ room: 'classroom' }`, `{ room: 'library' }` |
| Rumah makan | `{ room: 'diner' }` |
| Warung, kafe | `{ kit: 'modern-restaurant-cafe-01ea4c', mode: 'yard' }` atau `'room'` |
| Kantor, rapat | `{ kit: 'office-794453', mode: 'room' }` |
| Sekolah, lapangan bola | `{ kit: 'school-456eda', mode: 'room' }` atau `'yard'` |
| Klinik, rumah sakit | `{ kit: 'hospital-kit-2ebfcb', mode: 'room' }` |
| Desa, kandang | `{ kit: 'cozy-farm-cc979f', mode: 'yard' }` |
| Jalan kampung | `{ kit: 'neighborhood-pathways-kit-a992cf', mode: 'yard' }` |
| Kemah | `{ kit: 'campground-lake-ad32b0', mode: 'yard' }` |
| Stadion | `{ kit: 'stadium-5db167', mode: 'yard' }` |
| Pantai | `{ kit: 'coast-and-boardwalk-d883fd', mode: 'yard' }` |
| Proyek bangunan | `{ kit: 'construction-site-9e40b0', mode: 'yard' }` |

Kit diunduh dulu, sekali per kit: `node pf.mjs place <kit-id>`. Butuh internet. Tempat lain: `node pf.mjs kits <kata Inggris>`.

## Cara memakai

Selalu pakai `lokasi()` kalau tempatnya lebih dari satu. Setiap tempat luar punya matahari sendiri; dua tempat yang tampil bersamaan membuat gambar putih. `lokasi()` hanya menampilkan satu tempat dan mengurus cahaya, kabut, dan cek tabrakannya.

```js
// create()
S.P = await lokasi(scene, {
  gang: { world: 'suburb', theme: 'sunny', seed: 4 },
  warung: { kit: 'modern-restaurant-cafe-01ea4c', mode: 'yard', seed: 7 },
  kamar: { room: 'bedroom', seed: 2, night: true },
})
S.L = life(S.P.tempat.gang, { people: 4, cars: 2, seed: 8, stage: [[0, 2, 12]] }); scene.add(S.L.root)
S.P.tempat.warung.root.add(gerobak)          // benda milik satu tempat: koordinatnya dihitung dari tempat itu

// update(): baris pertama tiap kalimat
const x = S.P.pindah('warung')               // 'dusk' sebagai argumen kedua = cahaya sore (tempat luar)
d.show(bakso, x - 2.4, 0, 5, 12, 'smile')    // tokoh dan kamera selalu x + ...
d.cam([x + 1.4, 5, 21], [x, 2.6, 4], 56, null)
```

Jangan memanggil `S.mood()` atau mengatur `scene.fog` lagi. Panggil `S.L.step(t)` hanya di kalimat yang memakai tempat itu.

Contoh lengkap yang bisa dijalankan: `scenes/contoh-lokasi.js` (6 kalimat, 6 tempat).

## Resep satu kalimat

1. **Potongan 1, lebar:** tempatnya langsung dikenali. Kamera sekitar 21 langkah dari tokoh, lensa 56 sampai 58, argumen terakhir `null` supaya latarnya tajam.
2. **Potongan 2, dekat:** wajah atau benda yang disebut. `d.shot('medium' | 'face' | 'low', tokoh)`.
3. **Satu benda khas** yang hanya ada di cerita ini (gerobak bertulisan BAKSO, papan rapat) dan **satu orang lain** di latar.

## Cek kebersihan sebelum minta persetujuan

Buka `stills/sheet.jpg`, lalu periksa satu per satu:

- Tanpa membaca caption, tempatnya bisa disebut.
- Ada bangunan, dinding, atau perabot di belakang tokoh, bukan hanya rumput dan pohon.
- Tidak ada benda nyasar, misalnya lemari dapur di lapangan. Kalau ada, pilih sendiri isinya: `outside: [...]` atau `inside: [...]`, dan `must: [...]` untuk benda yang wajib ada.
- Tidak ada tiang, meja, atau punggung orang yang menutupi wajah.
- Nama di papan terbaca utuh, tidak tertutup tangan atau badan.
- Lantai kosong tidak mengisi separuh gambar. Kalau iya, dekatkan kamera atau turunkan titik lihatnya.
- Dua kalimat berurutan tidak memakai tempat dan jarak kamera yang sama.

Kurang bagus? Ganti `seed` dulu. Satu angka memberi susunan yang berbeda.
