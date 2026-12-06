// KEALEE FARM · ⛵ คัตซีนผจญภัยครั้งแรก (ผู้ออกแบบ 7 ธ.ค.): เจอเรือที่ท่าน้ำ → เดินขึ้นเรือ → เข้าห้องเรือเปลี่ยนชุด → ออกมาเป็นชุดนักผจญภัย → เรือออก
// ฉากแยกของตัวเอง (ทะเล · หาด · ท่าไม้ · เรือใบมีห้อง) · start(look, advLook) → Promise (จบ/ข้าม) · update(dt) ทุกเฟรม · skip()
import * as THREE from '../../lib/three.module.min.js';
import { model, part as P, pair } from '../art/kit.js';
import { farmerRig, animFarmer } from '../art/rig.js';
import { createFx } from '../art/fx.js';

const WOOD = 0xa0623a, WOOD2 = 0xc8945a, WOOD3 = 0x6a3a22, SAND = 0xf0d898, SAND2 = 0xe2c47e, CREAM = 0xf4e8ca;
export const boatParts = () => [
  P('rbox', [3.3, .55, 1.4], [0, .2, 0], WOOD, { k: .5 }), P('rbox', [3.1, .22, 1.25], [0, -.08, 0], WOOD3, { k: .5 }), P('rbox', [.9, .5, 1.0], [1.85, .26, 0], WOOD, { k: .7, r: [0, 0, .25] }),
  P('rbox', [3.38, .08, 1.46], [0, .47, 0], CREAM, { k: .4 }), P('box', [3.0, .05, 1.2], [0, .45, 0], WOOD2),
  P('rbox', [1.1, .78, 1.0], [-.3, .86, 0], CREAM, { k: .15 }), P('rbox', [1.32, .14, 1.2], [-.3, 1.3, 0], 0x4f80cc, { k: .3 }), P('rbox', [1.36, .05, 1.24], [-.3, 1.22, 0], 0x3a60a0),
  P('box', [.05, .6, .46], [-.86, .76, 0], 0x8a5a34), P('sphere', [.04, .04, .04], [-.9, .76, .14], 0xffd040), P('cyl', [.24, .05, .24], [-.3, .9, .5], 0x9ad6ea, { r: [Math.PI / 2, 0, 0] }), P('cyl', [.3, .04, .3], [-.3, .9, .49], 0x8a5a34, { r: [Math.PI / 2, 0, 0] }),
  P('cyl', [.09, 2.5, .09], [.75, 1.7, 0], WOOD3), P('box', [.04, 1.5, 1.05], [1.15, 1.85, 0], 0xfaf6ee, { r: [0, Math.PI / 2, 0] }), P('box', [.045, .22, 1.06], [1.15, 1.95, 0], 0xd04a3a, { r: [0, Math.PI / 2, 0] }),
  P('cyl', [.06, 1.1, .06], [1.2, 1.1, 0], WOOD3, { r: [0, 0, Math.PI / 2] }), P('tri', [.5, .3, .04], [.98, 3.0, 0], 0xffc83a, { r: [0, 0, -Math.PI / 2] }),
  P('ring', [.36, .36, .1], [.4, .62, .72], 0xff6a4a), ...pair([P('cyl', [.05, .2, .05], [1.2, .55, .62], WOOD3)]),
];
const dockParts = () => { const a = [];
  for (let i = 0; i < 13; i++) a.push(P('box', [.42, .08, 1.1], [-1.6 + i * .46, .42, 0], i % 2 ? WOOD2 : 0xb88450));
  for (const x of [-1.5, .5, 2.5, 4.3]) for (const z of [-.52, .52]) a.push(P('cyl', [.12, 1.1, .12], [x, .0, z], WOOD3));
  a.push(P('cyl', [.14, .25, .14], [4.3, .55, .52], WOOD3), P('ring', [.14, .14, .06], [4.3, .55, .52], 0xe6c46a)); return a };
const palm = (s = 1) => [P('cyl', [.16, 1.6, .16], [0, .8, 0], 0x8a5a34, { r: [0, 0, .12] }), P('cyl', [.18, .1, .18], [-.1, 1.0, 0], 0x6a4428), ...[0, 1, 2, 3, 4].map(i => P('drop', [.25, 1.0, .1], [-.18 + Math.cos(i * 1.26) * .45, 1.55, Math.sin(i * 1.26) * .45], i % 2 ? 0x4a9a3a : 0x5aa84a, { r: [Math.sin(i * 1.26) * 1.1, 0, -Math.cos(i * 1.26) * 1.1] })), P('sphere', [.14, .14, .14], [-.12, 1.5, .1], 0x8a5a34), P('sphere', [.13, .13, .13], [-.25, 1.48, -.05], 0x7a4a2a)].map(q => ({ ...q, z: q.z.map(v => v * s), p: q.p.map(v => v * s) }));
const beachParts = () => [
  P('rbox', [9, .6, 8], [-6.2, -.05, 0], SAND, { k: .4 }), P('rbox', [7, .3, 7], [-7.2, .25, -.4], SAND2, { k: .5 }), P('rbox', [5, .5, 4], [-9, .5, -2.4], 0x86c85a, { k: .5 }),
  P('sphere', [.5, .3, .4], [-3, .3, 2.2], 0xa8a8a0), P('sphere', [.3, .2, .3], [-2.5, .25, 2.6], 0xbab8ae), P('sphere', [.22, .12, .18], [-4.3, .3, 1.6], 0xff9a8a, { r: [0, .5, 0] }),
  P('rbox', [.5, .3, .4], [-3.6, .45, -1.2], 0x8a5a34), P('rbox', [.52, .06, .42], [-3.6, .62, -1.2], WOOD2),
];

export function createBoatScene({ renderer, canvas }) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9ad6ea); scene.fog = new THREE.Fog(0x9ad6ea, 18, 34);
  scene.add(new THREE.HemisphereLight(0xfaf6ff, 0x6a9ab0, 1.4)); const sun = new THREE.DirectionalLight(0xfff0d8, 2); sun.position.set(4, 8, 6); scene.add(sun);
  const cam = new THREE.PerspectiveCamera(36, 1, .1, 80), fx = createFx(THREE, scene);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(120, 120, 40, 40), new THREE.MeshLambertMaterial({ color: 0x4ab0d8, flatShading: true })); sea.rotation.x = -Math.PI / 2; scene.add(sea);
  const seaP = sea.geometry.attributes.position, seaZ = Float32Array.from({ length: seaP.count }, (_, i) => Math.random());
  const beach = model(THREE, beachParts(), { shadow: 0 }); scene.add(beach);
  const dock = model(THREE, dockParts(), { shadow: 0 }); dock.position.set(-1.6, 0, -1.3); scene.add(dock);
  for (const [x, z, s] of [[-6, -2.6, 1.2], [-8.2, -1, 1], [-4.6, 2.8, .8]]) { const m = model(THREE, palm(s), { shadow: 0 }); m.position.set(x, .3, z); scene.add(m) }
  const boat = new THREE.Group(), hull = model(THREE, boatParts(), { shadow: 0 }); boat.add(hull); boat.position.set(4.3, .05, -1.3); scene.add(boat);
  const foam = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.12, 0), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.visible = false; scene.add(m); foam.push({ m, t: i / 10 }) }
  let A = null, B = null, T = 0, done = null, cap = () => {}, x0 = 0, camX = -2, seq = null;
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, cl = v => Math.max(0, Math.min(1, v));
  /* ไทม์ไลน์ (วินาที) */
  const K = { walk: 4.2, door: 5.0, wob: 7.4, out: 7.6, pose: 9.6, sail: 13.6 };
  function start(look, adv, capFn) {
    if (A) scene.remove(A.root); if (B) boat.remove(B.root);
    A = farmerRig(THREE, look, { scale: .8 }); B = farmerRig(THREE, adv, { scale: .8, shadow: 0 }); scene.add(A.root); boat.add(B.root); B.root.visible = false; B.root.position.set(-1.15, .47, 0); B.root.position.z = 0;
    A.root.position.set(-6.5, .4, -1.3); A.yaw = A.yawT = Math.PI / 2; T = 0; camX = -5; cap = capFn || (() => {}); seq = 0; boat.position.set(4.3, .05, -1.3); boat.rotation.set(0, 0, 0); hull.scale.set(1, 1, 1); fx.clear();
    return new Promise(r => done = r);
  }
  const say = (n, t) => { if (seq < n) { seq = n; cap(t) } };
  function update(dt) {
    if (!A || !done) return; T += dt; const t = T; let sp = 0;
    /* 1 เดินจากหาด → ท่าน้ำ → ขึ้นเรือ → ประตูห้อง */
    if (t < K.walk) { say(1, '⛵ เจอเรือเก่าจอดอยู่ที่ท่าน้ำ!'); const k = ease(cl(t / K.walk)); A.root.position.x = -6.5 + k * 9.3; A.root.position.y = A.root.position.x > -3.4 ? .48 : .4; sp = .9 }
    else if (t < K.door) { const k = cl((t - K.walk) / (K.door - K.walk)); A.root.position.x = 2.8 + k * .45; A.root.position.y = .5 + Math.sin(k * Math.PI) * .35 + k * .02; sp = .6; say(2, '👕 เข้าไปเปลี่ยนชุดในห้องเรือ...') }
    else if (t < K.wob) { A.root.visible = false; const k = t - K.door; hull.scale.set(1 + Math.sin(k * 22) * .025, 1 - Math.sin(k * 22) * .02, 1); boat.rotation.z = Math.sin(k * 9) * .04;
      if (Math.floor(k * 3) !== Math.floor((k - dt) * 3)) fx.play('hit', new THREE.Vector3(boat.position.x - .3 + (Math.random() - .5) * .6, 1.7, boat.position.z + .6), 'wind') }
    else if (t < K.pose) { hull.scale.set(1, 1, 1); boat.rotation.z *= .9; if (!B.root.visible) { B.root.visible = true; B.yaw = B.yawT = Math.PI / 2; fx.play('levelUp', new THREE.Vector3(boat.position.x - 1.15, .5, boat.position.z), .7) }
      const k = t - K.out; say(3, '🧭 ชุดนักผจญภัย! พร้อมออกเดินทางแล้ว'); B.root.position.x = -1.15 - cl(k / .5) * .12; B.root.position.z = cl(k / .5) * .38; B.yawT = k > .6 ? 0 : Math.PI / 2; B.root.position.y = .47 + (k > .9 && k < 1.5 ? Math.sin((k - .9) / .6 * Math.PI) * .45 : 0) }
    else if (t < K.sail) { const k = cl((t - K.pose) / (K.sail - K.pose)); boat.position.x = 4.3 + ease(k) * 14; boat.rotation.z = Math.sin(t * 2) * .03; B.yawT = Math.PI / 2 + Math.sin(t * 1.3) * .2; say(4, '🏝️ มุ่งหน้าสู่เกาะผจญภัย!');
      for (const f of foam) { f.t = (f.t + dt * .8) % 1; f.m.visible = true; f.m.position.set(boat.position.x - 1.6 - f.t * 3, .05, boat.position.z + (Math.random() - .5) * 1.2 * f.t); f.m.scale.setScalar(1 - f.t) } }
    else return finish();
    if (A.root.visible) animFarmer(A, sp, dt); animFarmer(B, 0, dt);
    boat.position.y = .05 + Math.sin(t * 1.6) * .04; boat.rotation.x = Math.sin(t * 1.1) * .02;
    for (let i = 0; i < seaP.count; i++) seaP.setZ(i, Math.sin(t * 1.4 + seaZ[i] * 6.3) * .06); seaP.needsUpdate = true;
    const want = t < K.walk ? Math.min(4.3, A.root.position.x + 1.2) : t < K.out ? 4.5 : t < K.pose ? boat.position.x - 1.2 : boat.position.x + .5; camX += (want - camX) * Math.min(1, dt * (t > K.pose ? 3.5 : 2.2));
    const zm = t < K.walk ? .85 : t < K.out ? .72 : t < K.pose ? .45 : .95; const f = zm * Math.max(1, .95 / cam.aspect); cam.position.set(camX + .8 * f, 2.6 * f + 1.2, 7 * f - 1.3); cam.lookAt(camX, 1.1, -1.3); fx.update(dt, cam);
  }
  function finish() { if (!done) return; const r = done; done = null; cap(''); r() }
  return {
    start, update, skip: finish, get on() { return !!done },
    render: () => renderer.render(scene, cam), resize: (w, h) => { cam.aspect = w / h; cam.updateProjectionMatrix() },
    seek: t => { T = t }, get t() { return T }, /* ทดสอบ: ข้ามไปเวลา t */
  };
}
