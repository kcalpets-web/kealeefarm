// KEALEE FARM · 🏖️ ฉาก 3D ชายหาด (ผู้ออกแบบ 7 ธ.ค. · ภาพ src/art/beach.js · ตัวอย่าง tools/art/beach.html)
// แตะพื้น = เดิน (หาทางบนตาราง .5) · แตะเรือ/กระท่อม/ท่าน้ำ/ซุ้ม = เดินไปแล้ว hooks.onTarget(id) · ยืนริมน้ำ/ปลายท่า = ปุ่ม 🎣 → hooks.onFish(spot)
// fish(sec) เหวี่ยงเบ็ด + ทุ่นลอย + แถบรอ → hooks.onFishDone(spot) · fixAnim(id) คัตซีนซ่อมเสร็จ · cine(x,z,ข้อความ) โฟกัสกล้อง · สองนิ้วซูม
import * as THREE from '../../lib/three.module.min.js';
import { model, part as P } from '../art/kit.js';
import { farmerRig, animFarmer } from '../art/rig.js';
import { PETS } from '../art/creatures.js';
import { createFx } from '../art/fx.js';
import { beachScene, BEACH, SHALLOW } from '../art/beach.js';
import { boatParts } from '../intro/boat.js';

const SZ = .8, SPEED = 2.6, CELL = .5, B = BEACH;
const PIER_X = B.pier[0], PIER_Z0 = B.pier[1] + .2, pierEnd = ok => B.pier[1] - (ok ? B.pierN - 1 : B.pierN - 5) * .46 - .1;
/* จุดที่แตะได้ · at = ที่ยืน · lab = ตำแหน่งป้าย/เมนู */
const TGT = {
  boat: { at: [PIER_X + .35, B.boat[1] + .2], lab: [B.boat[0], 2.4, B.boat[1]], r: 1.8 },
  pier: { at: [PIER_X, -7.5], lab: [PIER_X, 1.3, -8.4], r: 1.2, fix: 1 },
  hut: { at: [B.hut[0] + .5, B.hut[1] + 1.7], lab: [B.hut[0], 2.7, B.hut[1]], r: 1.6, fix: 1 },
  gate: { at: [B.gate[0], B.gate[1] - 1.5], lab: [B.gate[0], 2.1, B.gate[1]], r: 1.4 },
};
const OBST = [[...B.hut, 1.35], [...B.pool, 1.4], [...B.umbrella, .4], [...B.castle, .55], ...B.palms.map(([x, z]) => [x, z, .4]), [-5.6, 6.6, .6], [5.6, 7, .6], [-3, -3.4, .4], [5.4, -1.8, .5]];

export function createBeachView({ renderer, canvas, overlay, hooks }) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9ad6ea); scene.fog = new THREE.Fog(0x9ad6ea, 30, 60);
  scene.add(new THREE.HemisphereLight(0xfaf6ff, 0x8a9a70, 1.5)); const sun = new THREE.DirectionalLight(0xfff0d8, 1.9); sun.position.set(3, 6, 4); scene.add(sun); const rim = new THREE.DirectionalLight(0xc8e0ff, .6); rim.position.set(-4, 2, -3); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(45, 1, .1, 140), fx = createFx(THREE, scene);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 90, 36, 36), new THREE.MeshLambertMaterial({ color: 0x4ab0d8, flatShading: true })); sea.rotation.x = -Math.PI / 2; sea.position.y = -.03; scene.add(sea);
  const seaP = sea.geometry.attributes.position, sph = Float32Array.from({ length: seaP.count }, (_, i) => (i * 7.31) % 6.28);
  { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshLambertMaterial({ color: SHALLOW.col })); m.rotation.x = -Math.PI / 2; m.scale.set(SHALLOW.rx, SHALLOW.rz, 1); m.position.set(SHALLOW.x, .03, SHALLOW.z); scene.add(m) }
  const boat = model(THREE, boatParts(), { shadow: 0 }); boat.position.set(B.boat[0], .05, B.boat[1]); boat.rotation.y = Math.PI / 2; scene.add(boat);
  const ui = document.createElement('div'); ui.className = 'islOv'; overlay.appendChild(ui); ui.style.display = 'none';
  let land = null, fixKey = '', cfg = {}, farmer = null, pet = null, active = false, path = null, goal = null, zoom = 1, cineOn = false, fishing = null, T = 0;
  const pos = new THREE.Vector2(B.gate[0], B.gate[1] - 1), camT = new THREE.Vector3(), camF = { on: false, x: 0, z: 0 };
  /* ---------- ป้าย ---------- */
  const labs = {}; for (const k of ['pier', 'hut']) { const e = document.createElement('div'); e.className = 'iFix go'; e.textContent = '🔨'; ui.appendChild(e); labs[k] = e }
  const fishBtn = document.createElement('div'); fishBtn.className = 'gatebtn bFish'; fishBtn.innerHTML = '<b>🎣</b><span>ตกปลา</span>'; ui.appendChild(fishBtn);
  fishBtn.onpointerdown = e => e.stopPropagation(); fishBtn.onclick = e => { e.stopPropagation(); const s = spot(); if (s && !fishing && !cineOn) hooks.onFish && hooks.onFish(s) };
  const bar = document.createElement('div'); bar.className = 'bBar'; bar.innerHTML = '<i></i>'; ui.appendChild(bar);
  /* ---------- เบ็ด + ทุ่น ---------- */
  const rod = model(THREE, [P('cyl', [.03, 1.5, .03], [0, .75, 0], 0x6a4a2a), P('cyl', [.05, .12, .05], [0, .08, 0], 0x3a2a1a)], { shadow: 0 }); rod.visible = false; scene.add(rod);
  const bob = model(THREE, [P('sphere', [.16, .16, .16], [0, .06, 0], 0xff4a3a), P('sphere', [.165, .08, .165], [0, .1, 0], 0xffffff)], { shadow: 0 }); bob.visible = false; scene.add(bob);
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xf4f0e0 })); line.visible = false; scene.add(line);

  function build() { const k = JSON.stringify(cfg.fix || {}); if (k === fixKey) return; fixKey = k; if (land) scene.remove(land); land = model(THREE, beachScene({ pier: !!(cfg.fix || {}).pier, hut: !!(cfg.fix || {}).hut }), { shadow: 0 }); scene.add(land) }
  function start(c) {
    cfg = c; fixKey = ''; build(); if (farmer) scene.remove(farmer.root); farmer = farmerRig(THREE, c.look || {}, { scale: SZ }); scene.add(farmer.root); farmer.yaw = farmer.yawT = Math.PI;
    if (pet) scene.remove(pet.o); pet = null; if (c.pet != null && PETS[c.pet]) { const o = model(THREE, PETS[c.pet][2](), { shadow: .2 }); o.scale.setScalar(SZ * .9); scene.add(o); pet = { o, p: new THREE.Vector2(pos.x + .8, pos.y + .6) } }
    pos.set(...(c.pos || TGT.gate.at)); path = goal = null; fishing = null; cineOn = false; camF.on = false; camT.set(pos.x, 0, pos.y); fx.clear(); stopFish();
  }
  /* ---------- พื้นที่เดิน ---------- */
  const onPier = (x, z) => Math.abs(x - PIER_X) < .58 && z <= PIER_Z0 && z >= pierEnd(!!(cfg.fix || {}).pier);
  const walk = (x, z) => onPier(x, z) || (x > -6.1 && x < 6.1 && z > -4.2 && z < 8.3 && !OBST.some(([ox, oz, r]) => Math.hypot(x - ox, z - oz) < r));
  const gy = (x, z) => onPier(x, z) && z < -3.3 ? .48 : z < -3 ? .14 : .25;
  const cellOf = v => Math.round(v / CELL);
  function route(tx, tz) {
    let g = [cellOf(tx), cellOf(tz)]; if (!walk(g[0] * CELL, g[1] * CELL)) { let best = null, bd = 1e9; for (let dx = -6; dx <= 6; dx++) for (let dz = -6; dz <= 6; dz++) { const x = g[0] + dx, z = g[1] + dz; if (walk(x * CELL, z * CELL) && dx * dx + dz * dz < bd) { bd = dx * dx + dz * dz; best = [x, z] } } if (!best) return null; g = best }
    const s0 = [cellOf(pos.x), cellOf(pos.y)], key = (x, z) => x + ',' + z, prev = new Map([[key(...s0), null]]), q = [s0];
    while (q.length) { const [x, z] = q.shift(); if (x === g[0] && z === g[1]) break; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nx = x + dx, nz = z + dz, k = key(nx, nz); if (prev.has(k) || !walk(nx * CELL, nz * CELL) || (dx && dz && (!walk((x + dx) * CELL, z * CELL) || !walk(x * CELL, (z + dz) * CELL)))) continue; prev.set(k, [x, z]); q.push([nx, nz]) } }
    if (!prev.has(key(...g))) return null; const out = []; for (let c = g; c; c = prev.get(key(...c))) out.unshift([c[0] * CELL, c[1] * CELL]); out.shift(); if (!out.length) out.push([g[0] * CELL, g[1] * CELL]); return out }
  function goTo(x, z, tgt = null) { if (cineOn) return false; const r = route(x, z); if (!r) return false; stopFish(true); path = r; goal = tgt; camF.on = false; return true }
  /* จุดตกปลา: ริมน้ำ (ทรายเปียก) · ปลายท่า */
  function spot() { if (!cfg.canFish || !cfg.canFish()) return null; if (onPier(pos.x, pos.y) && pos.y < pierEnd(true) + 1.3) return 'pier'; if (!onPier(pos.x, pos.y) && pos.y < -3.2) return 'shore'; return null }
  /* ---------- ตกปลา ---------- */
  function fish(sec) { const s = spot(); if (!s) return false; path = goal = null; fishing = { t: 0, sec, s }; farmer.yawT = Math.PI; rod.visible = bob.visible = line.visible = true; bar.style.display = ''; return true }
  function stopFish(cancel) { if (fishing && cancel) hooks.onFishCancel && hooks.onFishCancel(); fishing = null; rod.visible = bob.visible = line.visible = false; bar.style.display = 'none' }
  /* ---------- แตะ ---------- */
  const rel = e => { const r = overlay.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
  const ray = new THREE.Raycaster(), GP = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.25), hit = new THREE.Vector3();
  function scr(x, y, z) { const v = new THREE.Vector3(x, y, z).project(cam), r = canvas.getBoundingClientRect(), o = overlay.getBoundingClientRect(); return [(v.x + 1) / 2 * r.width + r.left - o.left, (1 - v.y) / 2 * r.height + r.top - o.top, v.z < 1] }
  function tap(px, py) { if (!active || cineOn) return; hooks.onTapAny && hooks.onTapAny();
    for (const [id, t] of Object.entries(TGT)) { const [sx, sy] = scr(...t.lab), [bx, by] = scr(t.lab[0], .3, t.lab[2]); if (Math.hypot(px - sx, py - sy) < 46 || Math.hypot(px - bx, py - by) < 60 * t.r) { if (Math.hypot(pos.x - t.at[0], pos.y - t.at[1]) < .6) return arrive(id); goTo(...t.at, id); return } }
    const r = canvas.getBoundingClientRect(), o = overlay.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((px + o.left - r.left) / r.width * 2 - 1, -((py + o.top - r.top) / r.height) * 2 + 1), cam); if (ray.ray.intersectPlane(GP, hit)) goTo(hit.x, hit.z) }
  function arrive(id) { const t = TGT[id]; farmer.yawT = Math.atan2(t.lab[0] - pos.x, t.lab[2] - pos.y); hooks.onTarget && hooks.onTarget(id) }
  let down = null, pinch = null; const pts = new Map(), two = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) };
  canvas.addEventListener('pointerdown', e => { if (!active) return; const p = rel(e); pts.set(e.pointerId, p); if (pts.size >= 2) { down = null; pinch = { d0: Math.max(20, two()), z0: zoom }; return } down = { p, id: e.pointerId } });
  canvas.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, rel(e)); if (pinch && pts.size >= 2) zoom = Math.max(.7, Math.min(1.5, pinch.z0 * pinch.d0 / Math.max(20, two()))) });
  const ptUp = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!down || down.id !== e.pointerId) return; const p = rel(e); if (e.type === 'pointerup' && Math.hypot(p[0] - down.p[0], p[1] - down.p[1]) < 14) tap(...down.p); down = null };
  addEventListener('pointerup', ptUp); addEventListener('pointercancel', ptUp);
  canvas.addEventListener('wheel', e => { if (active) zoom = Math.max(.7, Math.min(1.5, zoom * (e.deltaY > 0 ? 1.1 : .9))) }, { passive: true });
  /* ---------- คัตซีน ---------- */
  const wait = s => new Promise(r => setTimeout(r, s * 1000));
  async function cine(x, z, txt, sec = 2.6) { if (cineOn) return; cineOn = true; path = goal = null; stopFish(); camF.on = true; camF.x = x; camF.z = z;
    const el = document.createElement('div'); el.className = 'iCine'; el.innerHTML = '<i></i><i></i><p></p>'; ui.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    const p = el.querySelector('p'); if (txt) { p.textContent = txt; p.classList.add('on') } try { await wait(sec) } finally { el.classList.remove('on'); p.classList.remove('on'); await wait(.5); el.remove(); camF.on = false; cineOn = false } }
  async function fixAnim(id, txt) { const t = TGT[id]; cineOn = true; camF.on = true; camF.x = t.lab[0]; camF.z = t.lab[2]; await wait(.7);
    for (let i = 0; i < 3; i++) { fx.play('levelUp', new THREE.Vector3(t.lab[0] + (i - 1) * .7, .3, t.lab[2]), .8); await wait(.25) } await wait(.3); build(); fx.play('levelUp', new THREE.Vector3(t.lab[0], .3, t.lab[2]), 1.3); cineOn = false; await cine(t.lab[0], t.lab[2], txt, 2.2) }
  /* ---------- ทุกเฟรม ---------- */
  function update(dt) { if (!farmer) return; T += dt; let sp = 0;
    if (path && !cineOn) { const [tx, tz] = path[0], dx = tx - pos.x, dz = tz - pos.y, d = Math.hypot(dx, dz), st = SPEED * dt;
      if (d <= st) { pos.set(tx, tz); path.shift(); if (!path.length) { path = null; const g = goal; goal = null; if (g) arrive(g) } } else { pos.x += dx / d * st; pos.y += dz / d * st; farmer.yawT = Math.atan2(dx, dz) } sp = 1 }
    farmer.root.position.set(pos.x, gy(pos.x, pos.y), pos.y); animFarmer(farmer, sp, dt);
    if (pet) { const d = Math.hypot(pos.x - pet.p.x, pos.y - pet.p.y); if (d > 1.1) { const k = Math.min(1, dt * 3) * (d - 1.1) / d; pet.p.x += (pos.x - pet.p.x) * k; pet.p.y += (pos.y - pet.p.y) * k; pet.o.rotation.y = Math.atan2(pos.x - pet.p.x, pos.y - pet.p.y) } pet.o.position.set(pet.p.x, gy(pet.p.x, pet.p.y) + Math.abs(Math.sin(T * 8)) * (d > 1.15 ? .06 : 0), pet.p.y) }
    if (fishing) { const f = fishing; f.t += dt; const hx = pos.x + Math.sin(farmer.yaw) * .28, hz = pos.y + Math.cos(farmer.yaw) * .28, y0 = gy(pos.x, pos.y);
      rod.position.set(hx, y0 + .35, hz); rod.rotation.set(-.9, farmer.yaw, 0, 'YXZ'); const tip = new THREE.Vector3(0, 1.5, 0).applyEuler(rod.rotation).add(rod.position);
      const bite = f.t > f.sec - .9, bx = pos.x + Math.sin(farmer.yaw) * 2.2, bz = pos.y + Math.cos(farmer.yaw) * 2.2; bob.position.set(bx, bite ? -.04 + Math.sin(T * 30) * .05 : .02 + Math.sin(T * 3) * .03, bz);
      line.geometry.setFromPoints([tip, bob.position.clone().add(new THREE.Vector3(0, .14, 0))]); bar.firstChild.style.width = Math.min(100, f.t / f.sec * 100) + '%'; bar.classList.toggle('bite', bite);
      if (f.t >= f.sec) { const s = f.s; stopFish(); fx.play('hit', new THREE.Vector3(bx, .2, bz), 'water'); hooks.onFishDone && hooks.onFishDone(s) } }
    for (let i = 0; i < seaP.count; i++) seaP.setZ(i, Math.sin(T * 1.3 + sph[i]) * .05); seaP.needsUpdate = true; boat.position.y = .05 + Math.sin(T * 1.5) * .04; boat.rotation.z = Math.sin(T * 1.1) * .02;
    const want = camF.on ? new THREE.Vector3(camF.x, 0, camF.z) : new THREE.Vector3(Math.max(-3.2, Math.min(3.4, pos.x)), 0, Math.max(-7.6, Math.min(4.6, pos.y)));
    camT.lerp(want, Math.min(1, dt * (camF.on ? 2.4 : 5))); const o = new THREE.Vector3(0, 15.5, 12).multiplyScalar(.8 * zoom * (camF.on ? .8 : 1) * (cam.aspect < .7 ? 1.08 : 1)); cam.position.copy(camT).add(o); cam.lookAt(camT.x, 0, camT.z - .3); fx.update(dt, cam);
    /* ป้าย/ปุ่ม */
    const fix = cfg.fix || {}; for (const k of ['pier', 'hut']) { const e = labs[k], show = !fix[k] && !cineOn && (k === 'pier' || fix.pier); e.style.display = show ? '' : 'none'; if (show) { const [x, y] = scr(...TGT[k].lab); e.style.left = x + 'px'; e.style.top = y + 'px' } }
    const s = !fishing && !path && !cineOn && spot(); fishBtn.style.display = s ? '' : 'none'; if (s || fishing) { const [x, y] = scr(pos.x, gy(pos.x, pos.y) + 1.7, pos.y); fishBtn.style.left = x + 'px'; fishBtn.style.top = y + 'px'; bar.style.left = x + 'px'; bar.style.top = y + 'px' }
  }
  return {
    start, update, render: () => renderer.render(scene, cam), resize: (w, h) => { cam.aspect = w / h; cam.updateProjectionMatrix() },
    setActive: b => { active = b; ui.style.display = b ? '' : 'none'; if (!b) stopFish() }, sync: c => { Object.assign(cfg, c); build() },
    fish, stopFish, fixAnim, cineAt: cine, spot, goTo, scr, targetScreen: id => id === 'shore' ? scr(1.2, .6, -3.7) : TGT[id] ? scr(...TGT[id].lab) : null, farmerScreen: (h = 1.6) => scr(pos.x, gy(pos.x, pos.y) + h, pos.y),
    goTarget: id => goTo(...TGT[id].at, id), tp: (x, z) => { pos.set(x, z); path = goal = null; camT.set(Math.max(-3.2, Math.min(3.4, x)), 0, Math.max(-7.6, Math.min(4.6, z))) },
    get pos() { return [pos.x, pos.y] }, get fishing() { return !!fishing }, get cine() { return cineOn }, get busy() { return !!path }, TGT,
  };
}
