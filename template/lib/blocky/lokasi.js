// Many places in one video, one shown at a time. Every outdoor place has its own sun and sky: two shown together burn
// the picture white, and hidden props would still count as walls. This keeps light, fog and the frame check per place.
//   create(): S.P = await lokasi(scene, {
//               gang:   { world: 'suburb', theme: 'sunny', seed: 4 },                         // at most one world with life()
//               warung: { kit: 'modern-restaurant-cafe-01ea4c', mode: 'room', seed: 3 },      // node pf.mjs place <kit> first
//               kamar:  { room: 'bedroom', seed: 2 } })
//   update(): const x = S.P.pindah('warung')          // first line of the shot; everyone stands at x + ..., the camera too
//             S.P.pindah('gang', 'dusk')              // evening light (outdoor places)
import { T } from './core.js'
import { world, indoor } from './places.js'
import { loadKit, kitPlace } from './kitplace.js'

const CACHES = ['solids', 'spotCache', 'camCache', 'navCache'] // what the frame check measured, kept per place

export async function lokasi(scene, list) {
  const P = {}; let n = 0
  for (const [name, o] of Object.entries(list)) {
    const x = o.world ? 0 : 600 * ++n, at = [x, 0, 0]
    let p, build
    if (o.world) { p = world({ ...o, kind: o.world }); build = `world:${o.world}` }
    else if (o.kit) { await loadKit(o.kit); p = kitPlace({ ...o, at }); build = `kit:${o.kit}` }
    else if (o.room) { p = { root: indoor({ ...o, kind: o.room, at }) }; build = `room:${o.room}` }
    else throw new Error(`lokasi: "${name}" needs world, kit or room`)
    p.root.visible = false; scene.add(p.root); P[name] = { ...p, x, build, saved: {} }
  }
  // rooms have lamps but no sky light: one soft rig for all of them
  const rig = new T.Group(), sun = new T.DirectionalLight('#fff1dc', 1.5); rig.add(new T.HemisphereLight('#fff6ea', '#b8a48c', 1.0), sun, sun.target)
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 }); rig.visible = false; scene.add(rig)
  let now = null
  return { tempat: P, pindah(name, light = 'day') {
    const p = P[name]; if (!p) throw new Error(`lokasi: no place "${name}". Places: ${Object.keys(P).join(', ')}`)
    if (now !== p) {
      for (const k of CACHES) { if (now) now.saved[k] = scene.userData[k]; if (p.saved[k]) scene.userData[k] = p.saved[k]; else delete scene.userData[k] }
      for (const q of Object.values(P)) q.root.visible = q === p
      now = p
    }
    scene.fog = p.fog ?? null; rig.visible = !p.mood
    if (p.mood) p.mood(light, [0, 0, 3]) // the lights live inside the place, so this spot is in its own coordinates
    else { sun.position.set(p.x - 9, 20, 26); sun.target.position.set(p.x, 0, 0); sun.target.updateMatrixWorld() }
    ;(globalThis.FK_SHOWN ??= new Set()).add(p.build)
    return p.x
  } }
}
