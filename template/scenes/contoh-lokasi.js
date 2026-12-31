// CONTOH banyak lokasi (tiru polanya, jangan ceritanya): 6 kalimat, 6 tempat, tiap kalimat 2 potongan gambar.
// Polanya: potongan 1 = lebar, tempatnya terlihat jelas. Potongan 2 = dekat, wajah atau benda yang disebut.
// Sebelum menjalankan:  node pf.mjs place modern-restaurant-cafe-01ea4c   lalu   office-794453   lalu   school-456eda
import { setThree, T, Classic, someone, lokasi, life, grade, loadMouth, renderShot, loadFonts, box, sign, texturize, direct, captions } from '../lib/blocky/index.js'

function gerobak() {   // satu benda buatan sendiri yang hanya ada di cerita ini; sisanya dari kit
  const g = new T.Group()
  box(g, 4.4, 1.7, 1.9, '#2f7de8', 0, 1.75, 0); box(g, 4.7, 0.2, 2.2, '#f4f1e8', 0, 2.7, 0)
  for (const x of [-1.9, 1.9]) box(g, 0.16, 2.6, 0.16, '#e9e4d6', x, 4.05, -0.8)
  box(g, 5, 0.25, 2.6, '#d8433b', 0, 5.4, -0.2)
  for (const x of [-1.5, 1.5]) { const w = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 0.25, 20), new T.MeshStandardMaterial({ color: '#22242c' })); w.rotation.x = Math.PI / 2; w.position.set(x, 0.75, 1.05); g.add(w) }
  const pot = new T.Mesh(new T.CylinderGeometry(0.75, 0.65, 0.8, 20), new T.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.4, roughness: 0.4 })); pot.position.set(1.1, 3.2, 0); g.add(pot)
  const s = sign('BAKSO', 3.4, 1.1, '#fff7e0', '#c8321f', 260); s.position.set(0, 1.8, 0.97); g.add(s)
  texturize(g); return g
}

export default {
  async create({ THREE, scene }) {
    setThree(THREE); await loadFonts()
    const S = { mouth: await loadMouth() }
    S.P = await lokasi(scene, {
      gang: { world: 'suburb', theme: 'sunny', seed: 4 },
      warung: { kit: 'modern-restaurant-cafe-01ea4c', mode: 'yard', seed: 7 },
      kelas: { room: 'classroom', seed: 3 },
      kantor: { kit: 'office-794453', mode: 'room', seed: 5 },
      lapangan: { kit: 'school-456eda', mode: 'yard', theme: 'autumn', seed: 9,
        must: ['football-goal-78fee1'], outside: ['football-goal-78fee1', 'school-long-bench-bef48d', 'ball-bin-3198fe', 'cycle-rack-with-bikes-7ad796', 'yard-basketball-post-b71ee3'] },
      kamar: { room: 'bedroom', seed: 2, night: true },
    })
    S.L = life(S.P.tempat.gang, { people: 4, cars: 2, seed: 8, stage: [[0, 2, 12]] }); scene.add(S.L.root)
    S.gerobak = gerobak(); S.P.tempat.warung.root.add(S.gerobak); S.gerobak.position.set(2.2, 0, 4.6); S.gerobak.rotation.y = -0.2; S.gerobak.userData.carried = true   // benda di dalam tempat: koordinat tempat itu
    const C = (o) => { const c = Classic(o); scene.add(c.root); return c }
    S.aku = C({ name: 'aku', skin: '#e6c3a5', top: { kind: 'hoodie', color: '#f07a1e' }, pants: { kind: 'jeans' }, hair: { style: 'swept', color: '#231d1c' }, seed: 11 })
    S.bakso = C({ name: 'bakso', skin: '#c9976b', top: { kind: 'stripes', color: '#f4f1e8', inner: '#2e9c6a' }, pants: { kind: 'plain', color: '#3a3f4a' }, hair: { style: 'swept', color: '#16161a' }, scale: 1.05, seed: 12 }); S.bakso.wear('bucket', '#f2c230')
    S.guru = C({ name: 'guru', skin: '#e8c2a2', top: { kind: 'suit', color: '#7a4fd6', tie: '#f2c230' }, pants: { kind: 'skirt', color: '#2b2440' }, hair: { style: 'bun', color: '#2b1c14' }, scale: 1.05, seed: 13 }); S.guru.wear('glasses')
    S.adik = C({ name: 'adik', skin: '#f0c9a6', top: { kind: 'tee', color: '#f5d020' }, pants: { kind: 'shorts', color: '#2e5fa3' }, hair: { style: 'messy', color: '#231d1c' }, scale: 0.78, seed: 14 })
    S.orang = [31, 32, 33, 34].map((n) => { const c = someone(n, { name: `orang${n}` }); scene.add(c.root); return c })   // figuran tetap untuk ruangan
    return S
  },
  update(env) {
    const { state: S, globalT: t, index: k } = env, d = direct(env, [S.aku, S.bakso, S.guru, S.adik, ...S.orang, ...S.L.people])
    const { aku, bakso, guru, adik, orang } = S, ssst = (c) => c.pose({ armR: [138, 4], head: [4, 0, 0] })   // telunjuk di bibir
    if (k === 0) {            // "Di kota ini, semua orang bicara bisik-bisik."
      const x = S.P.pindah('gang'), n = d.cut('semua')
      d.show(aku, x - 1.3, 0, 5, 8, n ? 'wink' : 'smile'); d.talk(aku); d.show(orang[0], x + 3.2, 0, 1.5, -20, 'oh'); ssst(orang[0])
      if (n) { ssst(aku); d.shot('medium', aku, { side: 12 }) } else d.cam([x + 1.5, 5, 21], [x + 0.6, 2.4, 2], 56, null)
      S.L.step(t)
    } else if (k === 1) {     // "Tukang bakso jualan sambil bisik-bisik."
      const x = S.P.pindah('warung'), n = d.cut('sambil')
      d.show(bakso, x - 2.4, 0, 5.2, 12, n ? 'squint' : 'smile'); d.talk(bakso)
      if (n) { ssst(bakso); d.shot('face', bakso, { side: 10 }) } else { d.gest(bakso); d.camFree([x + 1.4, 5, 21], [x + 0.2, 2.6, 4], 56, null) }
    } else if (k === 2) {     // "Bu guru mengajar sambil bisik-bisik."
      const x = S.P.pindah('kelas'), n = d.cut('sambil')
      d.show(guru, x + 0.6, 0, -6.4, 0, 'oh'); d.talk(guru); d.gest(guru)
      ;[-6, 0, 6].forEach((ox, i) => { d.show(orang[i], x + ox, 0, 1.6, 180, 'bored'); orang[i].touching = true })   // duduk di bangku: boleh menyentuh kursi
      if (n) { orang[1].root.visible = false; d.shot('medium', guru, { side: -14 })  } else d.cam([x + 3, 7.4, 15.5], [x + 0.4, 3.2, -4.5], 58, null)
    } else if (k === 3) {     // "Rapat kantor juga bisik-bisik."
      const x = S.P.pindah('kantor'), n = d.cut('juga')
      d.show(orang[1], x - 5, 0, 2, 30, 'oh'); d.show(orang[2], x, 0, 0.4, 0, 'talk'); d.show(orang[3], x + 5, 0, 2, -30, 'smirk')
      ssst(orang[1]); d.gest(orang[2]); ssst(orang[3])
      if (n) d.shot('medium', orang[2], { side: 8 }); else d.cam([x + 1, 5.4, 22], [x, 2.4, 0], 58, null)
    } else if (k === 4) {     // "Lapangan bola paling sepi sedunia."
      const x = S.P.pindah('lapangan'), n = d.cut('paling')
      d.walk(orang[0], x - 6, 0, -1, 90, 'happy', 3); d.show(orang[3], x + 3.4, 0, 4, -24, 'laugh'); orang[3].pose({ armL: [165, 12], armR: [165, 12] })
      if (n) d.shot('low', orang[3], { side: 25 }); else d.cam([x - 1, 6, 23], [x, 2.4, 1], 58, null)
    } else {                  // "Soalnya adikku baru saja tidur."
      const x = S.P.pindah('kamar'), n = d.cut('tidur')
      d.show(adik, x + 2.2, 0, 1.6, 6, 'sleep'); d.show(aku, x - 2.8, 0, 2, 22, n ? 'shock' : 'worried'); ssst(aku); adik.pose({ head: [10, 0, 8] })
      if (n) d.shot('face', adik, { side: 0 })
      else { d.talk(aku); d.cam([x + 1.4, 5, 19], [x - 0.6, 2.3, 0], 56, null) }
    }
    d.done()
  },
  render({ renderer, scene, camera, state }) { renderer.toneMapping = T.NoToneMapping; renderShot(renderer, scene, camera, { dof: state.dof }) },
  overlay(env) { grade(env.ctx, env.W, env.H, { look: env.state.tone ?? 'none' }); captions(env) },
}
