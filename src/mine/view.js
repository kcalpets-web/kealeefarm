// KEALEE FARM · ⛏️ ฉาก 3D เหมือง (ผู้ออกแบบ 8 ธ.ค. · ภาพ src/art/mine.js · ตัวอย่าง tools/art/mine.html)
// 1 ชั้น = ตาราง ROOM.w × ROOM.d (ช่องละ 1 หน่วย) · แตะหิน = เดินไปข้างๆ แล้วขุด (แถบเวลา) → hooks.onDig(i) · แตะบันได = hooks.onLadder · แตะลิฟต์ = hooks.onElev
// มอนสเตอร์เดินช้าๆ ในช่องว่าง · เข้าใกล้ = hooks.onMob(m) · สองนิ้วซูม
import * as THREE from '../../lib/three.module.min.js';
import { model } from '../art/kit.js';
import { make } from '../art/models.js';
import { farmerRig, animFarmer } from '../art/rig.js';
import { PETS } from '../art/creatures.js';
import { createFx } from '../art/fx.js';
import { BANDS, ROOM, room, stone, hardRock, oreRock, rubble, ladderHole, elevator, torch, beam, cart, floorSign, MINE_MOBS } from '../art/mine.js';
import { MINE, oresOf } from '../data/mine.js';
import * as M from './logic.js';
import { pickaxe } from '../art/smelt.js';

const SZ = .8, SPEED = 2.6, W = ROOM.w, D = ROOM.d, OX = (W - 1) / 2, OZ = (D - 1) / 2;
const wx = x => x - OX, wz = z => z - OZ, gx = x => Math.round(x + OX), gz = z => Math.round(z + OZ);
export const MOB_ART = { caveBat: MINE_MOBS.bat, mole: MINE_MOBS.mole, cgolem: MINE_MOBS.cgolem };

export function createMineView({ renderer, canvas, overlay, getState, hooks }) {
  const S = getState, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .1, 140), fx = createFx(THREE, scene);
  scene.add(new THREE.HemisphereLight(0xfff0e0, 0x3a3030, 1.25)); const sun = new THREE.DirectionalLight(0xffe8c8, 1.4); sun.position.set(2, 6, 4); scene.add(sun);
  const ui = document.createElement('div'); ui.className = 'islOv'; overlay.appendChild(ui); ui.style.display = 'none';
  const bar = document.createElement('div'); bar.className = 'bBar mBar'; bar.innerHTML = '<i></i>'; ui.appendChild(bar);
  let world = null, rocks = new Map(), lad = null, farmer = null, pet = null, active = false, path = null, then = null, dig = null, zoom = 1, T = 0, mobs = [], key = '', grace = 0, petK = -1;
  const pos = new THREE.Vector2(wx(MINE.entry[0]), wz(MINE.entry[1])), camT = new THREE.Vector3();
  const here = () => [gx(pos.x), gz(pos.y)];
  /* ---------- สร้างชั้น ---------- */
  function build() {
    const s = S(), c = M.cur(s), L = M.floor(s); if (!L) return; key = c.f + ':' + c.seed; if (world) scene.remove(world); world = new THREE.Group(); scene.add(world); rocks.clear(); lad = null;
    const B = BANDS[L.band]; scene.background = new THREE.Color(B.fog); scene.fog = new THREE.Fog(B.fog, 16, 34);
    const add = (parts, x, z, ry = 0, k) => { const m = k ? make(THREE, k, () => parts, { shadow: 0 }) : model(THREE, parts, { shadow: 0 }); m.position.set(x, 0, z); m.rotation.y = ry; world.add(m); return m };
    add(room(L.band, c.f), 0, 0); add(beam(4), 0, -OZ - .2); add(floorSign(), wx(MINE.entry[0]) - 2.2, wz(D - 1) + .1);
    for (const [x, z] of [[-OX - .6, -OZ + 1], [OX + .6, -OZ + 1], [-OX - .6, 1], [OX + .6, 1]]) { add(torch(), x, z); const l = new THREE.PointLight(0xffb050, 5, 6, 1.6); l.position.set(x * .9, 1.5, z); world.add(l) }
    add(cart(oresOf(L.band)[0]), wx(1), wz(D - 1) + .1, .3, 'mcart' + L.band);
    if (L.elev) { const m = add(elevator(1), wx(MINE.elevAt[0]) - .1, wz(MINE.elevAt[1]) + .1, 0, 'melev'); m.scale.setScalar(.75) }
    for (let i = 0; i < W * D; i++) { const q = L.cells[i]; if (!q) continue; const [x, z] = M.xy(i); if (c.dug.includes(i)) { if (i === L.lad) lad = add(ladderHole(), wx(x), wz(z), 0, 'mlad'); else if ((x * 7 + z * 3) % 5 < 2) add(rubble(L.band), wx(x), wz(z), x, 'mrub' + L.band); continue }
      const k = q.k === 'stone' ? 'mst' + L.band + q.v : q.k === 'hard' ? 'mhd' + L.band + q.v : 'mor' + q.ore + L.band + q.v;
      rocks.set(i, add(q.k === 'stone' ? stone(L.band, q.v) : q.k === 'hard' ? hardRock(L.band, q.v) : oreRock(q.ore, L.band, q.v), wx(x), wz(z), (x + z) * .7, k)) }
    for (const m of mobs) world.remove(m.o); mobs = [];
    for (const q of M.mobs(s)) { const [x, z] = M.xy(q.at), o = make(THREE, 'mmob' + q.k, MOB_ART[q.k], { shadow: .25 }); o.scale.setScalar(SZ * 1.15); world.add(o); mobs.push({ q, o, x: wx(x), z: wz(z), tx: wx(x), tz: wz(z), w: 1 + Math.random() * 2 }) }
  }
  function start(cfg) { if (farmer) scene.remove(farmer.root); farmer = farmerRig(THREE, cfg.look || {}, { scale: SZ }); scene.add(farmer.root); pickM = null; holdPick(); farmer.yaw = farmer.yawT = Math.PI;
    if (pet) scene.remove(pet.o); pet = null; if (cfg.pet != null && PETS[cfg.pet]) { const o = model(THREE, PETS[cfg.pet][2](), { shadow: .2 }); o.scale.setScalar(SZ * .9); scene.add(o); pet = { o, p: new THREE.Vector2() } }
    arrive() }
  /* เข้าชั้นใหม่: ยืนทางเข้า */
  function arrive() { build(); pos.set(wx(MINE.entry[0]), wz(MINE.entry[1])); path = then = null; stopDig(); grace = 2; camT.set(pos.x, 0, pos.y); if (pet) pet.p.set(pos.x - .8, pos.y + .3) }
  /* ---------- เดิน (BFS 8 ทิศ ไม่ตัดมุมหิน) ---------- */
  function route(goals) { const s = S(), [sx, sz] = here(), k = (x, z) => x + ',' + z, gs = new Set(goals.map(g => k(...g))); if (gs.has(k(sx, sz))) return [];
    const prev = new Map([[k(sx, sz), null]]), q = [[sx, sz]]; let end = null;
    while (q.length) { const [x, z] = q.shift(); if (gs.has(k(x, z))) { end = [x, z]; break }
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nx = x + dx, nz = z + dz, kk = k(nx, nz); if (prev.has(kk) || !M.walk(s, nx, nz) || (dx && dz && (!M.walk(s, x + dx, z) || !M.walk(s, x, z + dz)))) continue; prev.set(kk, [x, z]); q.push([nx, nz]) } }
    if (!end) return null; const out = []; for (let c = end; c && prev.get(k(...c)); c = prev.get(k(...c))) out.unshift([wx(c[0]), wz(c[1])]); return out }
  const nb = (x, z) => [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]];
  function goTo(goals, fn) { stopDig(); const r = route(goals); if (!r) { hooks.toast && hooks.toast('ไปไม่ถึง · ขุดหินข้างๆ ก่อน ⛏️'); return false } path = r; then = fn; if (!r.length) { path = null; then = null; fn && fn() } return true }
  /* ---------- ขุด ---------- */
  function startDig(i, sec) { const [x, z] = M.xy(i); farmer.yawT = Math.atan2(wx(x) - pos.x, wz(z) - pos.y); dig = { i, t: 0, sec }; bar.style.display = ''; bar.classList.remove('bite') }
  function stopDig() { const r = dig && rocks.get(dig.i); if (r) r.rotation.z = 0; dig = null; bar.style.display = 'none' }
  function tapRock(i) { if (hooks.canDig && !hooks.canDig(i)) return; const [x, z] = M.xy(i); goTo(nb(x, z), () => { const s = S(); if (!M.rock(s, i)) return; if (hooks.canDig && !hooks.canDig(i)) return; startDig(i, M.secOf(s, i)) }) }
  /* ---------- แตะ ---------- */
  const ray = new THREE.Raycaster(), GP = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.3), hit = new THREE.Vector3();
  function scr(x, y, z) { const v = new THREE.Vector3(x, y, z).project(cam), r = canvas.getBoundingClientRect(), o = overlay.getBoundingClientRect(); return [(v.x + 1) / 2 * r.width + r.left - o.left, (1 - v.y) / 2 * r.height + r.top - o.top] }
  function cellAt(px, py) { const r = canvas.getBoundingClientRect(), o = overlay.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((px + o.left - r.left) / r.width * 2 - 1, -((py + o.top - r.top) / r.height) * 2 + 1), cam); return ray.ray.intersectPlane(GP, hit) ? [gx(hit.x), gz(hit.z), hit.x, hit.z] : null }
  function tap(px, py) { if (!active || !farmer) return; const g = cellAt(px, py); if (!g) return; const s = S(), L = M.floor(s); let [x, z] = g; hooks.onTapAny && hooks.onTapAny();
    if (L.elev && Math.hypot(g[2] - wx(MINE.elevAt[0]), g[3] - wz(MINE.elevAt[1])) < .8) return goTo([[MINE.elevAt[0] - 1, D - 1], [MINE.elevAt[0], D - 2], [MINE.elevAt[0] + 1, D - 1]], () => { farmer.yawT = Math.atan2(wx(MINE.elevAt[0]) - pos.x, wz(MINE.elevAt[1]) - pos.y); hooks.onElev && hooks.onElev() });
    x = Math.max(0, Math.min(W - 1, x)); z = Math.max(0, Math.min(D - 1, z)); const i = M.idx(x, z);
    if (M.rock(s, i)) return tapRock(i);
    if (i === L.lad && M.ladderOpen(s)) return goTo([[x, z]], () => hooks.onLadder && hooks.onLadder());
    goTo([[x, z]]) }
  const rel = e => { const r = overlay.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
  let down = null, pinch = null; const pts = new Map(), two = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) };
  canvas.addEventListener('pointerdown', e => { if (!active) return; const p = rel(e); pts.set(e.pointerId, p); if (pts.size >= 2) { down = null; pinch = { d0: Math.max(20, two()), z0: zoom }; return } down = { p, id: e.pointerId } });
  canvas.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, rel(e)); if (pinch && pts.size >= 2) zoom = Math.max(.7, Math.min(1.5, pinch.z0 * pinch.d0 / Math.max(20, two()))) });
  const ptUp = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!down || down.id !== e.pointerId) return; const p = rel(e); if (e.type === 'pointerup' && active && Math.hypot(p[0] - down.p[0], p[1] - down.p[1]) < 14) tap(...down.p); down = null };
  addEventListener('pointerup', ptUp); addEventListener('pointercancel', ptUp);
  canvas.addEventListener('wheel', e => { if (active) zoom = Math.max(.7, Math.min(1.5, zoom * (e.deltaY > 0 ? 1.1 : .9))) }, { passive: true });
  /* ---------- ทุกเฟรม ---------- */
  /* ⛏️ อีเต้อในมือขวา (ตามขั้น s.mine.pick · src/data/smelt.js) · ด้ามชี้ไปข้างหน้า หัวตั้ง */
  let pickM = null, pickO = null;
  function holdPick() { const m = M.pick(S()).m; if (!farmer || m === pickM) return; if (pickO) pickO.parent && pickO.parent.remove(pickO); pickM = m;
    const o = make(THREE, 'pick:' + m, () => pickaxe(m), { shadow: 0 }), g = new THREE.Group(); g.add(o); o.position.y = -.2; o.scale.setScalar(.62);
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0))); g.position.set(0, -.27, .02); farmer.rig.armR.add(g); pickO = g }
  function update(dt) { if (!farmer) return; holdPick(); T += dt; grace = Math.max(0, grace - dt); let sp = 0; const s = S();
    if (M.cur(s) && (M.cur(s).f + ':' + M.cur(s).seed) !== key) arrive();
    if (path && path.length) { const [tx, tz] = path[0], dx = tx - pos.x, dz = tz - pos.y, d = Math.hypot(dx, dz), st = SPEED * dt;
      if (d <= st) { pos.set(tx, tz); path.shift(); if (!path.length) { path = null; const f = then; then = null; f && f() } } else { pos.x += dx / d * st; pos.y += dz / d * st; farmer.yawT = Math.atan2(dx, dz) } sp = 1 }
    if (dig) { dig.t += dt; const r = rocks.get(dig.i); if (r) r.rotation.z = Math.sin(T * 30) * .05; const [x, z] = M.xy(dig.i), [px, py] = scr(wx(x), 1.1, wz(z)); bar.style.left = px + 'px'; bar.style.top = py + 'px'; bar.firstChild.style.width = Math.min(100, dig.t / dig.sec * 100) + '%';
      if (dig.t >= dig.sec) { const i = dig.i; stopDig(); const res = hooks.onDig ? hooks.onDig(i) : null; if (res) { const m = rocks.get(i); if (m) { world.remove(m); rocks.delete(i) } fx.play('hit', new THREE.Vector3(wx(x), .3, wz(z)), res.k === 'ore' ? 'bolt' : 'earth');
          if (res.lad) { lad = make(THREE, 'mlad', ladderHole, { shadow: 0 }); lad.position.set(wx(x), 0, wz(z)); world.add(lad); fx.play('levelUp', new THREE.Vector3(wx(x), .2, wz(z)), 1) } else if ((x * 7 + z * 3) % 5 < 2) { const m2 = make(THREE, 'mrub' + M.floor(s).band, () => rubble(M.floor(s).band), { shadow: 0 }); m2.position.set(wx(x), 0, wz(z)); world.add(m2) } } } }
    farmer.root.position.set(pos.x, 0, pos.y); animFarmer(farmer, sp, dt, { work: !!dig });
    if (pet) { const d = Math.hypot(pos.x - pet.p.x, pos.y - pet.p.y); if (d > 1.1) { const k = Math.min(1, dt * 3) * (d - 1.1) / d; pet.p.x += (pos.x - pet.p.x) * k; pet.p.y += (pos.y - pet.p.y) * k; pet.o.rotation.y = Math.atan2(pos.x - pet.p.x, pos.y - pet.p.y) } pet.o.position.set(pet.p.x, Math.abs(Math.sin(T * 8)) * (d > 1.15 ? .06 : 0), pet.p.y) }
    /* 👾 มอนสเตอร์: เดินช่องว่างข้างๆ ช้าๆ · ใกล้ชาวสวน = เข้าสู้ */
    for (const m of mobs) { if ((m.w -= dt) <= 0 && Math.hypot(m.tx - m.x, m.tz - m.z) < .05) { const [x, z] = [gx(m.x), gz(m.z)], opts = nb(x, z).filter(([a, b]) => M.walk(s, a, b) && b < D - 1); if (opts.length) { const [a, b] = opts[Math.floor(Math.random() * opts.length)]; m.tx = wx(a); m.tz = wz(b) } m.w = 1.5 + Math.random() * 2.5 }
      const dx = m.tx - m.x, dz = m.tz - m.z, d = Math.hypot(dx, dz), st = dt * .9; if (d > .01) { if (d <= st) { m.x = m.tx; m.z = m.tz } else { m.x += dx / d * st; m.z += dz / d * st } m.o.rotation.y = Math.atan2(dx, dz) }
      m.o.position.set(m.x, m.q.k === 'caveBat' ? .25 + Math.sin(T * 4 + m.q.id) * .1 : Math.abs(Math.sin(T * 6)) * (d > .01 ? .05 : 0), m.z);
      if (active && !grace && Math.hypot(m.x - pos.x, m.z - pos.y) < .75 && hooks.onMob) { path = then = null; stopDig(); grace = 3; hooks.onMob(m.q); break } }
    const want = new THREE.Vector3(0, 0, Math.max(-OZ + 3.4, Math.min(OZ - 3.2, pos.y)) - 1.4); /* ห้องกว้างพอดีจอ: กล้องตามแค่แนวลึก */ camT.lerp(want, Math.min(1, dt * 5));
    const o = new THREE.Vector3(0, 15.5, 12).multiplyScalar(zoom * (cam.aspect < .7 ? 1.26 : .9)) /* มือถือแนวตั้ง: เห็นครบ 9 ช่อง */; cam.position.copy(camT).add(o); cam.lookAt(camT.x, 0, camT.z - .3); fx.update(dt, cam) }
  return {
    start, update, render: () => renderer.render(scene, cam), resize: (w, h) => { cam.aspect = w / h; cam.updateProjectionMatrix() },
    setActive: b => { active = b; ui.style.display = b ? '' : 'none'; if (!b) { stopDig(); path = then = null } }, rebuild: arrive,
    removeMob: id => { const j = mobs.findIndex(m => m.q.id === id); if (j >= 0) { world.remove(mobs[j].o); mobs.splice(j, 1) } }, pause: (sec = 3) => { grace = sec },
    scr, cellScreen: i => { const [x, z] = M.xy(i); return scr(wx(x), .3, wz(z)) }, elevScreen: () => scr(wx(MINE.elevAt[0]), .4, wz(MINE.elevAt[1])), farmerScreen: (h = 1.6) => scr(pos.x, h, pos.y),
    tp: (x, z) => { pos.set(wx(x), wz(z)); path = then = null; stopDig() }, tapRock, get here() { return here() }, get digging() { return !!dig }, get farmer() { return farmer }, popAt: (i, txt) => { const [x, z] = M.xy(i), [px, py] = scr(wx(x), 1.1, wz(z)), d = document.createElement('div'); d.className = 'pop'; d.textContent = txt; d.style.left = px + 'px'; d.style.top = py + 'px'; overlay.appendChild(d); setTimeout(() => d.remove(), 1100) }, /* ป้ายเด้ง +ของ ทุกก้อน (ผู้ออกแบบ 8 ธ.ค.) */ get cam() { return cam }, get busy() { return !!path }, get mobs() { return mobs.map(m => ({ id: m.q.id, x: m.x, z: m.z })) },
  };
}
