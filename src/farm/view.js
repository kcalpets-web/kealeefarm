// KEALEE FARM · ฉากฟาร์ม 3D: พื้น · รั้ว · ของ · ชาวสวน · กล้อง · ลากนิ้วเดิน · แตะของ · โหมดสร้าง
import * as THREE from '../../lib/three.module.min.js';
import { make, model, eggParts, penParts, WOODTREE_PARTS, BUILD_PARTS, DEBRIS_PARTS, CROP_PARTS, SCENERY, fieldCrop, millPile, wildParts } from '../art/models.js';
import { BUILD, DEBRIS } from '../data/farm.js';
import { JOB } from '../data/jobs.js';
import { EGGS, SPECIES } from '../data/pets.js';
import { PETS } from '../art/creatures.js';
import * as F from './logic.js';
import { part as P } from '../art/kit.js';
import { palm, pier as pierArt, fishSpot, fishSpotBroken, hut as hutArt, hutBroken } from '../art/beach.js';
import { boatParts } from '../intro/boat.js';
import { mineCave } from '../art/mine.js'; import { MINE } from '../data/mine.js';
import { giantPot } from '../art/pot.js';
import { cardBench } from '../art/cards.js';
import { doneN } from '../craft/logic.js';

import { farmerRig, animFarmer, ease, makeDust } from '../art/rig.js';
import { restMul, restPose, restSeat } from '../energy/logic.js';
import { createFx } from '../art/fx.js';
const SPEED = 3.2, R = .22, SZ = .8; // ความเร็ว (ช่อง/วิ) · รัศมีชน · ขนาดตัวละคร (เล็กลง 20%)
const rnd = (() => { let s = 3; return () => (s = s * 16807 % 2147483647) / 2147483647 })();
/* พื้นแบบ ข. (ผู้ออกแบบ 5 ธ.ค.): สีเรียบ + แต้มสว่างนุ่มๆ (value noise ความถี่ต่ำ) · ในรั้วสว่างกว่านอกรั้ว */
const hsh = (x, z) => { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return v - Math.floor(v) }, sm = t => t * t * (3 - 2 * t);
const vnoise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), fx = sm(x - xi), fz = sm(z - zi), a = hsh(xi, zi), b = hsh(xi + 1, zi), c = hsh(xi, zi + 1), d = hsh(xi + 1, zi + 1); return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz };
const GIN = new THREE.Color(0x86c656), GIN2 = new THREE.Color(0x9ad468), GOUT = new THREE.Color(0x6fae46), GOUT2 = new THREE.Color(0x7dbc50);
const grassCol = (c, x, z, inside) => { const n = vnoise(x / 5.5, z / 5.5) * .7 + vnoise(x / 2.3 + 9, z / 2.3) * .3, k = Math.max(0, Math.min(1, (n - .45) * 2.6)); return c.copy(inside ? GIN : GOUT).lerp(inside ? GIN2 : GOUT2, k) };

export function createFarmView({ renderer, canvas, overlay, getState, hooks }) {
  const S = () => getState();
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9ad6ea); scene.fog = new THREE.Fog(0x9ad6ea, 30, 60);
  scene.add(new THREE.HemisphereLight(0xfaf6ff, 0x8a9a70, 1.5));
  const sun = new THREE.DirectionalLight(0xfff0d8, 1.9); sun.position.set(3, 6, 4); scene.add(sun);
  const rim = new THREE.DirectionalLight(0xc8e0ff, .6); rim.position.set(-4, 2, -3); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(45, 1, .1, 140);
  const efx = createFx(THREE, scene); /* เอฟเฟกต์เลเวลอัปชาวสวน */
  const world = new THREE.Group(), objs = new THREE.Group(); scene.add(world, objs);
  const nodes = new Map(); // id → {g, key}
  let builtSize = 0, farmer = null, farmerKey = '', wspd = 0;
  const pos = new THREE.Vector2(...(S().pos || [.5, 1.5])), face = { y: 0 };
  let path = null, onArrive = null, busy = null, walkT = 0, rest = null; /* 🪑 นั่งพักบนม้านั่ง (⚡ ฟื้นเร็วขึ้น) */
  const camT = new THREE.Vector3(pos.x, 0, pos.y); let zoom = 1, bz = 1, free = false, buildOn = false, ghost = null, expandOn = null; // zoom = ผู้เล่นย่อ/ขยาย · bz = โหมดสร้างถอยกล้อง · free = เลื่อนกล้องเอง (ไม่ตามตัว)

  // ---------- พื้น รั้ว ฉากรอบนอก ----------
  // พื้น + รั้ว สร้างใหม่เมื่อแปลงเปลี่ยน · แปลงละ 12×12 · รั้วเฉพาะขอบที่ไม่ติดแปลงอื่น · ประตูที่ขอบใต้ของแปลงใต้สุดแนวกลาง
  function buildWorld() {
    /* 🏝️ v0.50 ฟาร์มเป็นเกาะ (ผู้ออกแบบ 7 ธ.ค.): แปลงที่มี = หญ้า · รอบนอก = หาดทรายลาดลงทะเล (ไม่มีรั้ว) · ขยายฟาร์ม = เกาะใหญ่ขึ้น */
    const s = S(), N = F.CH_SIZE; builtSize = JSON.stringify(s.chunks); world.clear(); const gl = [];
    for (const [cx, cz] of s.chunks) {
      const [x0, z0] = F.chunkMin(cx, cz), mx = x0 + N / 2, mz = z0 + N / 2;
      let g = new THREE.PlaneGeometry(N, N, N * 2, N * 2); g.rotateX(-Math.PI / 2);
      const p = g.attributes.position, col = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { grassCol(c, mx + p.getX(i), mz + p.getZ(i), true); col.push(c.r, c.g, c.b) }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.position.set(mx, 0, mz); world.add(m);
      for (let i = 0; i <= N; i++) gl.push(x0 + i, .02, z0, x0 + i, .02, z0 + N, x0, .02, z0 + i, x0 + N, .02, z0 + i);
    }
    const rects = s.chunks.map(([cx, cz]) => { const [x0, z0] = F.chunkMin(cx, cz); return [x0, z0, x0 + N, z0 + N] });
    const dist = (x, z) => Math.min(...rects.map(([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d))));
    const bd = F.bounds(s), cx0 = (bd.x0 + bd.x1) / 2, cz0 = (bd.z0 + bd.z1) / 2, R = Math.max(bd.x1 - bd.x0, bd.z1 - bd.z0) / 2 + 40;
    const LP = landPts(bd), bump = (x, z) => LP.reduce((a, [px, pz, r, w]) => a + w * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (r * r)), 0);
    const beachW = (x, z) => 2.2 + vnoise(x / 4.5 + 3, z / 4.5 + 7) * 1.8 + bump(x, z); /* ความกว้างหาด 2.2–4 ช่อง · กว้างขึ้นรอบกระท่อม/เหมือง */
    { /* หาด + ใต้น้ำ (heightfield) */ const seg = Math.round(R * 2 * 1.5), g = new THREE.PlaneGeometry(R * 2, R * 2, seg, seg); g.rotateX(-Math.PI / 2);
      const p = g.attributes.position, col = [], c = new THREE.Color(), sand = new THREE.Color(0xf2dfa6), wet = new THREE.Color(0xd8c088), deep = new THREE.Color(0x3d8fb8), grass = new THREE.Color(0x8cc860);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx0, z = p.getZ(i) + cz0, d = dist(x, z), w = beachW(x, z), t = d / w;
        let y; if (d <= 0) { y = -.02; c.copy(grass) } else if (t < 1) { y = -.02 - Math.pow(t, 2.2) * .3; c.copy(sand).lerp(wet, Math.max(0, t - .6) / .4); if (d < .35) c.lerp(grass, 1 - d / .35) } else { y = -.32 - Math.min(1.4, (d - w) * .35); c.copy(wet).lerp(deep, Math.min(1, (d - w) / 3)) }
        p.setY(i, y); col.push(c.r, c.g, c.b) }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); m.position.set(cx0, 0, cz0); world.add(m) }
    { /* ทะเล: แบบเดียวกับชายหาด (สีเรียบ · คลื่นเบาๆ ใน loop) */ const g = new THREE.PlaneGeometry(R * 2.4, R * 2.4, 48, 48); sea = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x4ab0d8, flatShading: true, transparent: true, opacity: .82 }));
      sea.rotation.x = -Math.PI / 2; sea.position.set(cx0, -.2, cz0); world.add(sea); seaP = g.attributes.position; sph = Float32Array.from({ length: seaP.count }, (_, i) => (i * 7.31) % 6.28) }
    { /* ฟองคลื่นริมหาด: เส้นขาวตามระยะ ≈ ขอบน้ำ */ const pts = []; for (let x = Math.floor(cx0 - R); x < cx0 + R; x += .5) for (let z = Math.floor(cz0 - R); z < cz0 + R; z += .5) { const d = dist(x, z), w = beachW(x, z); if (Math.abs(d - w * .93) < .22 && rnd() < .55) pts.push([x, z]) }
      const f = make(THREE, 'foam', () => [P('sphere', [.32, .03, .2], [0, 0, 0], 0xffffff)], { shadow: 0 }); for (const [x, z] of pts) { const m = f.clone(); m.position.set(x, -.19, z); m.rotation.y = rnd() * 6; world.add(m) } }
    /* มะพร้าว + หินริมหาด (ไม่ทับฟาร์ม) */
    for (let i = 0; i < 90; i++) { const x = cx0 + (rnd() - .5) * (bd.x1 - bd.x0 + 12), z = cz0 + (rnd() - .5) * (bd.z1 - bd.z0 + 12), d = dist(x, z), w = beachW(x, z); if (d < .9 || d > w * .7 || LP.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + 2.4) || Object.values(LAND(bd)).some(([px, pz]) => Math.abs(x - px) < 1.6 && pz - z > -1 && pz - z < 8)) continue;
      if (i % 3) { const l = (rnd() - .5) * .3, t = make(THREE, 'palm' + Math.round(l * 20), () => palm(l)); t.position.set(x, -.02 - Math.pow(d / w, 2.2) * .3, z); t.rotation.y = rnd() * 6; t.scale.setScalar(.95 + rnd() * .3); world.add(t) }
      else { const r = make(THREE, 'brock' + (i % 2), () => [P('dome', [.36, .22, .3], [0, 0, 0], i % 2 ? 0xb0a898 : 0x9a9488)], { shadow: 0 }); r.position.set(x, -.05, z); r.rotation.y = rnd() * 6; world.add(r) } }
    landKey = ''; buildLand();
    gridLines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(gl, 3)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45 }));
    gridLines.visible = buildOn; world.add(gridLines);
  }
  let sea = null, seaP = null, sph = null;
  /* 🏝️ v0.51 จุดพิเศษบนหาดรอบเกาะ (ผู้ออกแบบ 8 ธ.ค.): 🎣 ท่าน้ำ + ⛵ เรือ ด้านบน (ทะเลเหนือ) · 🛖 กระท่อมชาวประมงข้างท่า · ⛏️ ปากถ้ำเหมืองด้านซ้าย · ขยับตามขอบเกาะเมื่อขยาย */
  const LAND = bd => { const cz = (bd.z0 + bd.z1) / 2; return { pier: [bd.x1 - 3.5, bd.z0 - .2], boat: [bd.x1 - 1.3, bd.z0 - 5.6], hut: [bd.x1 - 7.6, bd.z0 - 1.9], mine: [bd.x0 - 1.9, bd.z0 - 1.6] } };
  const landPts = bd => { const L = LAND(bd); return [[L.hut[0], L.hut[1] - .3, 2.2, 1.6], [L.mine[0] - .8, L.mine[1] - .8, 2.8, 2.8]] };
  const land = new THREE.Group(); scene.add(land); let landKey = '', boat = null, landAt = {}, workAt = {};
  function buildLand() {
    const s = S(), bd = F.bounds(s), L = LAND(bd), fix = id => ((s.beach && s.beach.fix) || []).includes(id), mOpen = (s.lv || 1) >= MINE.lv;
    const key = [bd.x0, bd.x1, bd.z0, bd.z1, fix('pier'), fix('hut'), mOpen].join(); if (key === landKey) return; landKey = key; land.clear();
    const put = (k, fn, x, y, z, ry = 0) => { const g = make(THREE, k, fn, { shadow: .5 }); g.position.set(x, y, z); g.rotation.y = ry; land.add(g); return g };
    const [px, pz] = L.pier; put('l_pier' + +fix('pier'), () => pierArt(15, !fix('pier')), px, -.1, pz);
    fix('pier') ? put('l_fspot', fishSpot, px, .34, pz - 6.5) : put('l_fspotB', fishSpotBroken, px, -.1, pz - 4.6);
    boat = put('l_boat', boatParts, L.boat[0], .05, L.boat[1], Math.PI / 2);
    put('l_hut' + +fix('hut'), fix('hut') ? hutArt : hutBroken, L.hut[0], -.22, L.hut[1]);
    put('l_mine' + +mOpen, () => mineCave(mOpen), L.mine[0], -.05, L.mine[1], -Math.PI / 4);
    workAt = { fish: [px + .3, .36, pz - 2.3, Math.PI * .6], mine: [L.mine[0] + 2.5, 0, L.mine[1] + 1.1, Math.PI * 1.35] }; /* v0.53 น้องทำงาน: ปลายท่าน้ำ · หน้าถ้ำ */
    landAt = { pier: [px, .9, pz - 3.5], boat: [L.boat[0], 1.6, L.boat[1]], hut: [L.hut[0], 2.2, L.hut[1]], mine: [L.mine[0] + .3, 2.6, L.mine[1] + .3] };
  }
  function landHit(cx, cy) { const r = overlay.getBoundingClientRect(); let best = null, bd = 60; for (const [id, p] of Object.entries(landAt)) { const [x, y] = toScreen(...p), d = Math.hypot(x + r.left - cx, y + r.top - cy); if (d < bd) { bd = d; best = id } } return best }
  let gridLines = null;

  // ---------- ของในฟาร์ม ----------
  const center = o => { if (o.deb) return [o.x + .5, o.z + .5]; const [w, d] = F.dims(o.k, o.r); return [o.x + w / 2, o.z + d / 2] };
  function cropKey(o, now) { if (!o.crop) return 'none'; const st = F.stage(o, now); return o.crop + ':' + (st >= 1 ? 2 : st >= .5 ? 1 : 0) }
  const treeKey = (o, now) => { const st = F.treeStage(o, now); return st >= 1 ? 2 : st >= .4 ? 1 : 0 };
  const stLv = o => ((S().jobs || {})[o.k + ':' + o.id] || {}).lv || 0;
  const pileOf = o => { const d = o.q && o.q.length ? doneN(o) : 0; if (!d) return 0; const r = d / (JOB.mill.lvs[stLv(o)].cap || 20); return r >= 1 ? 3 : r >= .4 ? 2 : 1 }; /* v0.52 ไม้ที่ทำเสร็จรอเก็บ */
  function nodeFor(o, now) {
    if (o.deb) return make(THREE, 'deb_' + o.k, DEBRIS_PARTS[o.k], { shadow: .32 });
    if (o.wild) { const rd = !F.wildNeed(S(), o); return make(THREE, 'wild_' + o.k + (rd ? 'r' : 'l'), () => wildParts(o.k, rd), { shadow: .5 }) } /* 🌿 v0.70 ที่ทำงานรก */
    if (BUILD[o.k].grow) { const st = treeKey(o, now); return make(THREE, 'wt' + st, WOODTREE_PARTS[st], { shadow: st ? .35 : 0 }) }
    const potOn = () => !!(S().pot && S().pot.end > Date.now()); const g = o.k === 'granary' ? make(THREE, 'b_pot' + +potOn(), () => giantPot(+potOn()), { shadow: .54 }) : o.k === 'cardbench' ? make(THREE, 'b_cardbench' + stLv(o), () => cardBench(stLv(o) + 1, 1), { shadow: .54 }) : o.k === 'pen' ? make(THREE, 'b_pen' + (o.lv || 0) + (o.open ? 'o' : 'c'), () => penParts(o.lv || 0, !!o.open), { shadow: .66 }) : make(THREE, 'b_' + o.k, BUILD_PARTS[o.k], { shadow: F.isField(o) || o.k === 'path' ? 0 : .3 + BUILD[o.k].w * .12 });
    if (o.k === 'pen' && Object.values(o.food || {}).some(v => v > 0)) g.add(make(THREE, 'penFood', () => [P('box', [.6, .08, .26], [.7, .21, -.9], 0xd89a50), ...[[.5, 0xe8403a], [.68, 0xf0a030], [.86, 0x8ad04a]].map(([x, c]) => P('sphere', [.12, .1, .12], [x, .27, -.9], c))], { shadow: 0 }));
    if (o.k === 'mill' && pileOf(o)) g.add(make(THREE, 'mpile' + pileOf(o), () => millPile(pileOf(o)), { shadow: 0 }));
    if (o.k === 'field' && o.crop) { const [c, st] = cropKey(o, now).split(':'), n = o.n || 9; g.add(make(THREE, 'fcrop_' + c + st + '_' + n, () => fieldCrop(c, +st, n), { shadow: 0 })) }
    if (o.k === 'plot' && o.crop) { const [c, st] = cropKey(o, now).split(':'); const m = make(THREE, 'crop_' + c + st, () => st === '0' ? CROP_PARTS.sprout() : st === '1' ? CROP_PARTS.grow(c) : CROP_PARTS[c](), { shadow: 0 }); g.add(m) }
    return g;
  }
  function sync() {
    const s = S(), now = Date.now(); if (JSON.stringify(s.chunks) !== builtSize) buildWorld(); buildLand();
    const live = new Set();
    for (const o of [...s.objs, ...s.debris]) {
      live.add(o.id); const key = o.k + o.x + ',' + o.z + ',' + o.r + (o.wild ? 'w' + (F.wildNeed(s, o) ? 'l' : 'r') : '') + (F.isField(o) ? cropKey(o, now) + (o.n || '') : BUILD[o.k] && BUILD[o.k].grow ? 't' + treeKey(o, now) : o.k === 'mill' ? 'p' + pileOf(o) : o.k === 'cardbench' ? 'c' + stLv(o) : o.k === 'granary' ? 'h' + +!!(s.pot && s.pot.end > now) : o.k === 'pen' ? 'f' + +Object.values(o.food || {}).some(v => v > 0) + (o.lv || 0) + (o.open ? 'o' : 'c') : '');
      let n = nodes.get(o.id); if (n && n.key === key) continue;
      if (n) objs.remove(n.g); const g = nodeFor(o, now), [cx, cz] = center(o); g.position.set(cx, 0, cz); g.rotation.y = -(o.r || 0) * Math.PI / 2;
      objs.add(g); nodes.set(o.id, { g, key, o });
    }
    for (const [id, n] of nodes) if (!live.has(id)) { objs.remove(n.g); nodes.delete(id) }
    const fk = JSON.stringify(s.look);
    syncPets();
    if (fk !== farmerKey) { const y = farmer ? farmer.yaw : 0; if (farmer) scene.remove(farmer.root); farmer = farmerRig(THREE, s.look, { scale: SZ }); farmer.yaw = farmer.yawT = y; scene.add(farmer.root); farmerKey = fk }
  }

  // ---------- 🐾 น้องเดินอิสระในฟาร์ม (v0.50 เอาคอกออก · ผู้ออกแบบ 7 ธ.ค.): โชว์ไม่เกิน PET_SHOW ตัว (ทีมก่อน แล้วเลเวลสูง) · ไม่โชว์ตัวที่ทำงาน/สำรวจ · แตะ = ป้อน ----------
  const PET_SHOW = 8; let petKey = '', petObjs = [];
  let petSyncT = 0;
  function syncPets() {
    const s = S(), busy = new Set([...Object.values(s.jobs || {}).flatMap(j => j.pets), ...Object.values(s.expe || {}).flatMap(e => e.pets || [])]), team = s.team || [];
    /* v0.58 ผู้ออกแบบ 8 ธ.ค.: ในฟาร์มมีแค่น้องที่ส่งไปทำงาน · กำลังผลิต = ยืนที่จุดงาน · ว่างงาน (ไม่มีคิว/เต็ม/หยุดรอ) = เดินเล่น · น้องที่ไม่ได้ทำงานอยู่ในหน้าสัตว์เลี้ยง (ฟาร์มโล่ง) */
    const now = Date.now(), objOf = site => site.includes(':') ? (s.objs || []).find(q => q.id === +site.split(':')[1]) : (s.land || {})[site], runs = site => { const o = objOf(site), j = o && o.q && o.q[0]; return !!(j && j.end && j.end > now) };
    const idle = new Set(Object.entries(s.jobs || {}).filter(([site]) => !runs(site)).flatMap(([, j]) => j.pets || [])); void busy; void team;
    const list = (s.pets || []).filter(p => idle.has(p.id)).sort((a, b) => b.lv - a.lv).slice(0, PET_SHOW);
    /* v0.53 น้องที่ทำงาน = ไปยืนทำงานที่จุดงาน (ท่าน้ำ เหมือง หน้าที่ผลิต) · ออกสำรวจ = ไม่อยู่ */
    const work = []; for (const [site, j] of Object.entries(s.jobs || {})) { if (!runs(site)) continue; const id = (j.pets || [])[0], p = id != null && (s.pets || []).find(q => q.id === id); if (!p) continue; let w = null;
      if (!site.includes(':')) w = workAt[site] && [...workAt[site]]; else { const o = (s.objs || []).find(q => q.id === +site.split(':')[1]); if (o && !o.deb) { const [cx, cz] = center(o), [w0, d0] = F.dims(o.k, 0), th = -(o.r || 0) * Math.PI / 2, lx = w0 / 2 - .35, lz = d0 / 2 + .4; w = [cx + lx * Math.cos(th) + lz * Math.sin(th), 0, cz - lx * Math.sin(th) + lz * Math.cos(th), th + Math.PI * .8] } }
      if (w) work.push({ p, site, w }) }
    const k = list.map(p => p.id + ':' + p.sp).join() + '|' + work.map(q => q.p.id + ':' + q.p.sp + '@' + q.w.map(v => v.toFixed(2)).join('/')).join() + '|' + JSON.stringify(s.chunks);
    if (k === petKey) return; petKey = k; const old = new Map(petObjs.map(q => [q.id, q])), oldTrip = new Map(petObjs.filter(q => q.trip).map(q => [q.id, q.trip])); petObjs.forEach(p => scene.remove(p.o)); petObjs = [];
    list.forEach((p, i) => {
      const o = make(THREE, 'pet' + p.sp, PETS[p.sp][2], { shadow: .24 }); o.scale.setScalar(SZ);
      let ps = old.get(p.id) && old.get(p.id).p; if (!ps) { for (let t = 0; t < 30 && !ps; t++) { const x = Math.floor(pos.x + (Math.random() - .5) * 10), z = Math.floor(pos.y + (Math.random() - .5) * 10); if (petFree(x, z)) ps = new THREE.Vector2(x + .5, z + .5) } ps = ps || new THREE.Vector2(pos.x + .8, pos.y + .8) }
      o.position.set(ps.x, 0, ps.y); scene.add(o); petObjs.push({ o, p: ps, tgt: null, wait: Math.random() * 2, i, id: p.id });
    });
    work.forEach(({ p, site, w }, i) => { const o = make(THREE, 'pet' + p.sp, PETS[p.sp][2], { shadow: .24 }); o.scale.setScalar(SZ); o.position.set(w[0], w[1], w[2]); o.rotation.y = w[3]; scene.add(o);
      const old = oldTrip.get(p.id); petObjs.push({ o, p: new THREE.Vector2(w[0], w[2]), tgt: null, wait: 0, i: i + 50, id: p.id, work: { site, x: w[0], y: w[1], z: w[2], ry: w[3] }, trip: old }) });
  }
  /* น้องยืน/เดินไปได้เฉพาะช่องว่าง (ไม่ทับแปลง/สิ่งก่อสร้าง → แตะของได้ไม่โดนน้องบัง) */
  const petFree = (x, z) => { const s = S(); if (!occCache.m || occCache.t !== syncN) { occCache.m = F.occupancy(s); occCache.t = syncN } return F.walkable(s, x, z, occCache.m) && !occCache.m.get(x + ',' + z) };
  function updPets(dt, T) {
    const s = S(), now = Date.now();
    for (const q of petObjs) {
      if (q.work && q.trip) { /* 🍲 v0.54 หิว → เดินไปกินที่หม้อยักษ์ → กลับไปทำงาน */ const W = q.work, tr = q.trip; tr.t += dt; const d = tr.d, e = 2.6, t = tr.t;
        if (t >= d * 2 + e) { q.trip = null; q.o.position.set(W.x, W.y, W.z); q.o.rotation.set(0, W.ry, 0); q.p.set(W.x, W.z); continue }
        const go = t < d, eat = !go && t < d + e, f = go ? t / d : eat ? 1 : 1 - (t - d - e) / d, x = W.x + (tr.x - W.x) * f, z = W.z + (tr.z - W.z) * f;
        q.o.position.set(x, eat ? Math.abs(Math.sin(t * 9)) * .12 : W.y * (1 - f) + Math.abs(Math.sin(t * 10)) * .06, z); q.o.rotation.set(0, eat ? Math.atan2(tr.cx - x, tr.cz - z) : go ? Math.atan2(tr.x - W.x, tr.z - W.z) : Math.atan2(W.x - tr.x, W.z - tr.z), 0); q.p.set(x, z);
        if (eat && !tr.pop) { tr.pop = 1; const [sx, sy] = toScreen(x, 1, z), dv = document.createElement('div'); dv.className = 'pop'; dv.textContent = '😋'; dv.style.left = sx + 'px'; dv.style.top = sy + 'px'; overlay.appendChild(dv); setTimeout(() => dv.remove(), 1400) } continue }
      if (q.work) { /* ทำงาน: ขยับตัวเป็นจังหวะตอนมีงาน (คิวยังไม่เสร็จ) · ว่าง = ยืนนิ่ง */ const W = q.work, o = W.site.includes(':') ? (s.objs || []).find(x => x.id === +W.site.split(':')[1]) : (s.land || {})[W.site], j = o && o.q && o.q[0], on = !!(j && j.end && j.end > now), ph = T * (W.site === 'fish' ? 2.2 : 6) + q.i;
        if (q.hop > 0) { q.hop -= dt; q.o.position.y = W.y + Math.abs(Math.sin(q.hop * 12)) * .25; continue }
        q.o.position.y = W.y + (on ? Math.abs(Math.sin(ph)) * (W.site === 'fish' ? .04 : .12) : 0); q.o.rotation.z = on && W.site !== 'fish' ? Math.sin(ph) * .12 : 0; q.o.rotation.x = on && W.site === 'fish' ? -.12 + Math.sin(ph * .5) * .05 : 0; continue }
      if (q.hop > 0) { q.hop -= dt; q.o.position.y = Math.abs(Math.sin(q.hop * 12)) * .25 }
      if (q.hold) { q.tgt = null; if (!(q.hop > 0)) q.o.position.y = 0; continue } /* เมนูอาหารเปิดอยู่ = ยืนรอ */
      if (q.wait > 0) { q.wait -= dt; if (!(q.hop > 0)) q.o.position.y = 0; continue }
      if (!q.tgt) { /* เดินเล่นสุ่มรอบตัว · ห่างชาวสวนเกิน 9 ช่อง = เดินกลับมาหา */
        const far = Math.hypot(q.p.x - pos.x, q.p.y - pos.y) > 9, bx = far ? pos.x : q.p.x, bz = far ? pos.y : q.p.y, x = Math.floor(bx + (Math.random() - .5) * 6), z = Math.floor(bz + (Math.random() - .5) * 6);
        const ok = petFree(x, z) && [.25, .5, .75].every(t => petFree(Math.floor(q.p.x + (x + .5 - q.p.x) * t), Math.floor(q.p.y + (z + .5 - q.p.y) * t))); /* ทางตรงไม่ผ่านแปลง/ตึก */
        if (ok) q.tgt = [x + .5, z + .5]; else q.wait = .4; continue }
      const dx = q.tgt[0] - q.p.x, dz = q.tgt[1] - q.p.y, L = Math.hypot(dx, dz), st = dt * 1.4;
      if (L <= st) { q.p.set(...q.tgt); q.tgt = null; q.wait = 1.5 + Math.random() * 3 } else { q.p.x += dx / L * st; q.p.y += dz / L * st; q.o.rotation.y = Math.atan2(dx, dz); q.o.position.y = Math.abs(Math.sin(T * 10 + q.i)) * .06 }
      q.o.position.x = q.p.x; q.o.position.z = q.p.y;
    }
  }
  // แตะน้อง (≤ 44px บนจอ) · คืน id
  function petAt(cx, cy) { const r = overlay.getBoundingClientRect(); let best = null, bd = 44; for (const q of petObjs) { if (q.work) continue; /* น้องทำงาน = แตะผ่านไปโดนตึก */ const [x, y] = toScreen(q.p.x, .35, q.p.y), d = Math.hypot(x + r.left - cx, y + r.top - cy) ; if (d < bd) { bd = d; best = q } } return best } /* น้องในคอกที่ปิด = ต้องแตะตรงตัว (ผู้ออกแบบ 6 ธ.ค.: แตะรั้ว/มุมคอก = ไอคอนคอก) */

  // ---------- จอ ↔ พื้น ----------
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  function groundAt(cx, cy) {
    const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), cam);
    return ray.ray.intersectPlane(plane, hit) ? [Math.floor(hit.x), Math.floor(hit.z), hit.x, hit.z] : null;
  }
  function toScreen(x, y, z) { const v = new THREE.Vector3(x, y, z).project(cam), r = canvas.getBoundingClientRect(), o = overlay.getBoundingClientRect(); return [(v.x + 1) / 2 * r.width + r.left - o.left, (1 - v.y) / 2 * r.height + r.top - o.top, v.z < 1] }

  // ---------- เดิน ----------
  const occCache = { t: 0, m: null };
  function blocked(x, z) { const s = S(); if (!occCache.m || occCache.t !== syncN) { occCache.m = F.occupancy(s); occCache.t = syncN } return !F.walkable(s, Math.floor(x), Math.floor(z), occCache.m) }
  let syncN = 0;
  function stand() { if (!rest) return; pos.set(rest.back[0], rest.back[1]); rest = null; if (farmer) { farmer.pose = null; farmer.seat = 0 } hooks.onRest && hooks.onRest(null) }
  function sit(o) { if (!restMul(o.k)) return false; stand(); rest = { o, pose: restPose(o.k), back: [pos.x, pos.y] }; path = null; onArrive = null; hooks.onRest && hooks.onRest(o); return true }
  function walkTo(o, then, quiet) {
    stand();
    const s = S(), from = [Math.floor(pos.x), Math.floor(pos.y)];
    const tgt = o ? [...F.around(s, o), ...(o.deb || !BUILD[o.k].walk ? [] : F.foot(o))] : null;
    if (tgt && tgt.some(([x, z]) => x === from[0] && z === from[1])) { then && then(); return true }
    const p = F.pathTo(s, from, tgt); if (!p) { quiet || hooks.toast && hooks.toast('ไปไม่ถึง 🚧'); return false }
    path = p.slice(1); onArrive = then; free = false; return true;
  }
  function walkTile(x, z) { stand(); const s = S(); if (!F.walkable(s, x, z)) return; const p = F.pathTo(s, [Math.floor(pos.x), Math.floor(pos.y)], [[x, z]]); if (p) { path = p.slice(1); onArrive = null; free = false } }

  // ---------- นิ้ว: ลาก = จอยสติ๊ก/เลื่อนกล้อง · แตะ = ใช้ของ ----------
  // สองนิ้ว: กาง = ซูมเข้า · หุบ = ซูมออก · ลากสองนิ้ว = เลื่อนดูรอบๆ (เดินอีกครั้งกล้องกลับมาตามตัว)
  let down = null, pinch = null; const pts = new Map();
  const ZMIN = .45, ZMAX = 1.8, two = () => { const [a, b] = [...pts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  let active = true; // ปิดเมื่อไปผจญภัย (ใช้ canvas เดียวกัน)
  canvas.addEventListener('pointerdown', e => {
    if (!active) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { canvas.setPointerCapture(e.pointerId) } catch (er) { /* ไม่มีนิ้วจริง (ทดสอบ) */ }
    if (pts.size === 2) { // เริ่มบีบ: ยกเลิกจอยสติ๊ก/แตะ
      down = null; const t = two(); pinch = { d0: t.d, z0: zoom, x0: t.x, y0: t.y, cx: camT.x, cz: camT.z }; return;
    }
    if (pts.size > 2) return;
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: camT.x, cz: camT.z, moved: false };
    // โหมดจัดฟาร์ม: กดที่ของแล้วลาก = ย้ายของตามนิ้ว (ไม่เลื่อนฉาก)
    if (buildOn && hooks.onBuildPress) { const g = groundAt(e.clientX, e.clientY); if (g) {
      const inG = ghost && g[0] >= ghost.x && g[1] >= ghost.z && g[0] < ghost.x + F.dims(ghost.k, ghost.r)[0] && g[1] < ghost.z + F.dims(ghost.k, ghost.r)[1];
      if (inG || hooks.onBuildPress(g[0], g[1], F.at(S(), g[0], g[1]))) { if (ghost) down.gd = [g[0] - ghost.x, g[1] - ghost.z] } } }
  });
  canvas.addEventListener('pointermove', e => {
    if (!active) return;
    if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size >= 2) {
      const t = two(); zoom = Math.max(ZMIN, Math.min(ZMAX, pinch.z0 * pinch.d0 / Math.max(20, t.d))); // กางนิ้ว = ซูมเข้า (ใกล้ขึ้น) · หุบนิ้ว = ซูมออก (ผู้ออกแบบยืนยัน 3 ธ.ค.)
      const k = 22 / canvas.clientWidth * zoom * bz; camT.x = pinch.cx - (t.x - pinch.x0) * k; camT.z = pinch.cz - (t.y - pinch.y0) * k * 1.3; clampCam();
      if (Math.hypot(t.x - pinch.x0, t.y - pinch.y0) > 8) free = true; return;
    }
    if (!down || e.pointerId !== down.id) return; const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.moved && Math.hypot(dx, dy) > 12) down.moved = true;
    if (!down.moved) return;
    if (down.gd && ghost) { const g = groundAt(e.clientX, e.clientY); if (g && (ghost.x !== g[0] - down.gd[0] || ghost.z !== g[1] - down.gd[1])) { ghost.x = g[0] - down.gd[0]; ghost.z = g[1] - down.gd[1]; placeGhost() } return }
    // ลากนิ้วเดียว = เลื่อนฉาก (ผู้ออกแบบ 3 ธ.ค. · เลิกใช้จอยสติ๊ก เดินด้วยการแตะ) · กล้องหยุดตามตัวจนกว่าจะสั่งเดินใหม่
    const k = 9.5 / canvas.clientWidth * (expandOn ? 4.4 : zoom * bz); /* ≈ ภาพเลื่อนตามนิ้วพอดี (กว้างจอ ≈ 9.5 ช่องที่ซูม 1) */
    camT.x = down.cx - dx * k; camT.z = down.cz - dy * k * 1.3; free = true; clampCam();
  });
  const up = e => {
    if (!active) { pts.clear(); down = null; pinch = null; return }
    pts.delete(e.pointerId); if (pinch) { if (pts.size < 2) pinch = null; return }
    if (!down || e.pointerId !== down.id) return; const d = down; down = null;
    if (d.gd && d.moved) { hooks.onGhostDrop && hooks.onGhostDrop(); return }
    if (d.moved) return; const g = groundAt(e.clientX, e.clientY); if (!g) return; const [x, z] = g, s = S();
    if (expandOn) { hooks.onExpandTap && hooks.onExpandTap(F.chunkOf(x, z)); return }
    if (buildOn) { hooks.onBuildTap && hooks.onBuildTap(x, z, F.at(s, x, z)); return }
    if (rest && F.at(s, x, z) === rest.o) return; stand();
    hideTools(); { const q = petAt(e.clientX, e.clientY); if (q) { q.hop = .5; q.wait = Math.max(q.wait, 1.2); q.tgt = null; q.o.rotation.y = Math.atan2(pos.x - q.p.x, pos.y - q.p.y); hooks.onPet && hooks.onPet(q.id); return } } /* แตะน้อง = ป้อนอาหาร */
    if (!F.inside(s, x, z)) { const id = landHit(e.clientX, e.clientY); if (id && hooks.onLand) { hooks.onLand(id); return } }
    const o = F.at(s, x, z); tapFx(g[2], g[3]);
    if (!o) { walkTile(x, z); hooks.onWalk && hooks.onWalk(); return }
    if (F.isField(o)) { hooks.onUse && hooks.onUse(o); return } // แปลงผัก: ใช้ได้จากระยะไกล ไม่ต้องเดินไป
    if (!o.deb && BUILD[o.k].walk) { walkTile(x, z); return } // ของที่เดินทับได้ (ทางเดินหิน) = เดินไปช่องที่แตะ เหมือนพื้นปกติ
    if (hooks.onObjTap) { hooks.onObjTap(o); return } /* ผู้ออกแบบ 6 ธ.ค.: แตะของ = เด้งไอคอนเหนือของ (ไม่ต้องเดินไป) · ชาวสวนเป็นคนงาน */
    walkTo(o, () => { face.y = Math.atan2(center(o)[0] - pos.x, center(o)[1] - pos.y); hooks.onUse && hooks.onUse(o) });
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { if (!active) return; zoom = Math.max(ZMIN, Math.min(ZMAX, zoom * (e.deltaY > 0 ? 1.1 : .9))) }, { passive: true });
  function tapFx(x, z) { const m = new THREE.Mesh(new THREE.RingGeometry(.15, .22, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.set(x, .03, z); scene.add(m); fx.push({ m, t: 0 }) }
  const fx = [], dust = makeDust(THREE, scene);
  function clampCam() { const b = F.bounds(S()); camT.x = Math.max(b.x0 - 4, Math.min(b.x1 + 2, camT.x)); camT.z = Math.max(b.z0 - 6, Math.min(b.z1 + 4, camT.z)) }

  // ---------- เคลียร์สิ่งกีดขวาง (ค้างแล้วทุบ) ----------
  function work(o, sec, done) { busy = { o, t: 0, sec, done, ring: ring() } }
  function ring() { const d = document.createElement('div'); d.className = 'prog'; d.innerHTML = '<i></i>'; overlay.appendChild(d); return d }

  // ---------- ป้ายเหนือแปลงผัก ----------
  const badges = new Map();
  // ผักพร้อมเก็บ (ผู้ออกแบบ 4 ธ.ค.: ✨ ลอยๆ ไม่เนียน) → ประกายเล็ก 3 ดวงในฉาก เกาะรอบต้นผัก ระยิบระยับ (แทนป้ายอีโมจิ)
  const spk = new Map(), SPK_G = new THREE.OctahedronGeometry(.11, 0), SPK_M = new THREE.MeshBasicMaterial({ color: 0xfff6a0 }), SPK_P = [[-.28, .34, .2], [.26, .52, -.12], [.04, .74, .24], [-.1, .5, -.26]];
  function sparkOn(o) { if (spk.has(o.id)) return; const g = new THREE.Group(), [cx, cz] = center(o); SPK_P.forEach(([x, y, z]) => { const m = new THREE.Mesh(SPK_G, SPK_M); m.position.set(x, y, z); m.scale.set(.7, 1.4, .7); g.add(m) }); g.position.set(cx, 0, cz); scene.add(g); spk.set(o.id, g) }
  function sparkAnim(T) { for (const g of spk.values()) g.children.forEach((m, i) => { const k = Math.max(0, Math.sin(T * 3.2 + i * 2.1)); m.scale.set(.35 + .65 * k, .7 + 1.2 * k, .35 + .65 * k); m.rotation.y = T * 2 + i }) }
  function updBadges(now) {
    const s = S(), want = new Set(), wantS = new Set();
    for (const o of s.objs) if (F.isField(o) && o.crop && F.stage(o, now) >= 1) { wantS.add(o.id); sparkOn(o); const g = spk.get(o.id); g.visible = !buildOn && !expandOn }
    for (const [id, g] of spk) if (!wantS.has(id)) { scene.remove(g); spk.delete(id) }
    for (const o of s.objs) if ((BUILD[o.k].grow && F.treeStage(o, now) >= 1)) {
      want.add(o.id); let b = badges.get(o.id); if (!b) { b = document.createElement('div'); b.className = 'badge'; overlay.appendChild(b); badges.set(o.id, b) }
      const [cx, cz] = center(o), [x, y, vis] = toScreen(cx, 1.9, cz); b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.display = vis && !buildOn && !expandOn ? '' : 'none'; b.textContent = '🪓';
    }
    for (const [id, b] of badges) if (!want.has(id)) { b.remove(); badges.delete(id) }
  }

  // ---------- เครื่องมือลาก (เคียว / เมล็ด): ลากผ่านหลายแปลงได้ในครั้งเดียว ----------
  const toolEl = document.createElement('div'); toolEl.className = 'tools'; overlay.appendChild(toolEl);
  let tool = null;
  function showTools(o, items, onOver) { const [cx, cz] = center(o); tool = { o, onOver, cx, cz }; toolEl.innerHTML = items.map(it => `<div class="tl" data-t="${it.id}">${it.html}</div>`).join('') + '<small class="thint">☝️ กดค้าง ลากผ่านหลายแปลงได้</small>'; toolEl.style.display = 'flex'; placeTools() }
  function placeTools() { if (!tool) return; const [x, y] = toScreen(tool.cx, .5, tool.cz); toolEl.style.left = x + 'px'; toolEl.style.top = y + 'px' }
  function hideTools() { tool = null; toolEl.style.display = 'none' }
  toolEl.addEventListener('pointerdown', e => {
    const t = e.target.closest('[data-t]'); if (!t || !tool) return; e.preventDefault(); e.stopPropagation();
    const id = t.dataset.t, cur = tool, x0 = e.clientX, y0 = e.clientY, seen = new Set(), drag = document.createElement('div');
    drag.className = 'tl drag'; drag.innerHTML = t.innerHTML; overlay.appendChild(drag); let moved = false;
    const at = ev => { const r = overlay.getBoundingClientRect(); drag.style.left = ev.clientX - r.left + 'px'; drag.style.top = ev.clientY - r.top + 'px' };
    const mv = ev => {
      at(ev); if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 10) return;
      if (!moved) { moved = true; toolEl.style.display = 'none'; seen.add(cur.o.x + ',' + cur.o.z); cur.onOver(id, cur.o.x, cur.o.z) }
      const g = groundAt(ev.clientX, ev.clientY); if (!g) return; const k = g[0] + ',' + g[1]; if (seen.has(k)) return; seen.add(k); cur.onOver(id, g[0], g[1]);
    };
    const end = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); drag.remove(); if (!moved) cur.onOver(id, cur.o.x, cur.o.z); hideTools(); hooks.onToolEnd && hooks.onToolEnd() };
    at(e); addEventListener('pointermove', mv); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  });

  // ---------- โหมดสร้าง ----------
  const footMat = new THREE.MeshBasicMaterial({ color: 0x5ad06a, transparent: true, opacity: .45, depthWrite: false });
  function setBuild(on) { buildOn = on; if (on) stand(); if (gridLines) gridLines.visible = on; if (!on) setGhost(null); bz = on ? 1.35 : 1; free = false; if (on) { camT.set(pos.x, 0, pos.y) } }
  function setGhost(g) { // g = {k, x, z, r, moving}
    if (ghost) { scene.remove(ghost.m); scene.remove(ghost.f); ghost.tag && ghost.tag.remove(); if (ghost.moving) { const n = nodes.get(ghost.moving.id); if (n) n.g.visible = true } } ghost = null; if (!g) return; // ยกเลิกย้าย → ของเดิมกลับมาแสดง
    const m = model(THREE, BUILD_PARTS[g.k]()), [w, d] = F.dims(g.k, g.r);
    m.traverse(q => { if (q.name === 'line') q.visible = false; else if (q.material) { q.material = q.material.clone(); q.material.transparent = true; q.material.opacity = .8; if (q.material.emissive) q.material.emissiveIntensity = 1 } });
    /* ผู้ออกแบบ 6 ธ.ค.: วางได้/ไม่ได้ให้ชัด · พื้นเป็นช่องๆ (ช่องที่ชน = แดง) + กรอบหนา + ตัวโมเดลอมสี + ป้ายบอก */
    const f = new THREE.Group(), tiles = [], tg = new THREE.PlaneGeometry(.9, .9);
    for (let i = 0; i < w * d; i++) { const t = new THREE.Mesh(tg, footMat.clone()); t.rotation.x = -Math.PI / 2; t.renderOrder = 2; f.add(t); tiles.push(t) }
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, .02, d)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, depthTest: false })); frame.renderOrder = 3; f.add(frame);
    const tag = document.createElement('div'); tag.className = 'gtag'; overlay.appendChild(tag);
    scene.add(m, f); ghost = { ...g, m, f, tiles, frame, tag, w, d }; placeGhost();
  }
  function placeGhost() {
    if (!ghost) return; const [w, d] = F.dims(ghost.k, ghost.r), cx = ghost.x + w / 2, cz = ghost.z + d / 2;
    ghost.m.position.set(cx, .02, cz); ghost.m.rotation.y = -ghost.r * Math.PI / 2;
    const s = S(), ok = F.canPlace(s, ghost.k, ghost.x, ghost.z, ghost.r, ghost.moving); ghost.ok = ok;
    if (ghost.tiles.length !== w * d) { setGhost({ k: ghost.k, x: ghost.x, z: ghost.z, r: ghost.r, moving: ghost.moving }); return } /* หมุนแล้วขนาดเปลี่ยน */
    let n = 0; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const x = ghost.x + i, z = ghost.z + j, o = F.inside(s, x, z) ? F.at(s, x, z) : 'out', bad = o && o !== ghost.moving, t = ghost.tiles[n++];
      t.position.set(x + .5, .035, z + .5); t.material.color.setHex(bad ? 0xff2a1a : 0x2ee05a); t.material.opacity = bad ? .85 : .7 }
    ghost.frame.position.set(cx, .05, cz); ghost.frame.scale.set(1, 1, 1); ghost.frame.material.color.setHex(ok ? 0xc8ffd0 : 0xffd0c8);
    ghost.m.traverse(q => { if (q.material && q.material.color && q.name !== 'line') { q.material.color.setHex(ok ? 0x8cffa0 : 0xff6a5a); if (q.material.emissive) q.material.emissive.setHex(ok ? 0x0a3a12 : 0x5a0800) } }); /* ทั้งตัวอมเขียว/แดง */
    ghost.tag.textContent = ok ? '✓ วางได้' : '✕ วางไม่ได้'; ghost.tag.classList.toggle('bad', !ok);
    if (ghost.moving) { const n = nodes.get(ghost.moving.id); if (n) n.g.visible = false }
  }
  function ghostTo(x, z) { if (!ghost) return; const [w, d] = F.dims(ghost.k, ghost.r); ghost.x = x - Math.floor((w - 1) / 2); ghost.z = z - Math.floor((d - 1) / 2); placeGhost() }
  function ghostRotate() { if (!ghost) return; ghost.r = (ghost.r + 1) % 4; placeGhost() }
  function screenCenterTile() { const r = canvas.getBoundingClientRect(), g = groundAt(r.left + r.width / 2, r.top + r.height * .45); return g ? [g[0], g[1]] : [0, 0] }

  // ---------- โหมดเลือกแปลงขยาย: กล้องถอยเห็นตาราง 3×3 · แปลงที่ซื้อได้มีกรอบ + ป้ายราคา ----------
  const expG = new THREE.Group(); scene.add(expG); const expTags = [];
  function setExpand(slots, sel, costTxt) {
    expG.clear(); expTags.forEach(t => t.el.remove()); expTags.length = 0; expandOn = slots ? { slots, sel } : null;
    if (!slots) { free = false; return }
    const N = F.CH_SIZE; camT.set(0, 0, 1.5); free = true;
    for (const q of slots) {
      const [x0, z0] = F.chunkMin(...q.c), on = sel && sel[0] === q.c[0] && sel[1] === q.c[1];
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(N - .3, N - .3), new THREE.MeshBasicMaterial({ color: on ? 0xffd24a : q.ok ? 0xffffff : 0x6a6a6a, transparent: true, opacity: on ? .42 : q.ok ? .2 : .14, depthWrite: false }));
      pl.rotation.x = -Math.PI / 2; pl.position.set(x0 + N / 2, .04, z0 + N / 2); expG.add(pl);
      const ln = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(N - .4, N - .4)), new THREE.LineDashedMaterial({ color: on ? 0xffd24a : 0xffffff, dashSize: .7, gapSize: .45 }));
      ln.rotation.x = -Math.PI / 2; ln.position.copy(pl.position).setY(.06); ln.computeLineDistances(); expG.add(ln);
      const el = document.createElement('div'); el.className = 'etag' + (on ? ' sel' : '') + (q.ok ? '' : ' lock'); el.dataset.c = q.c.join(',');
      el.innerHTML = q.ok ? `<b>＋</b>${on ? 'เลือกแล้ว' : 'ขยายที่นี่'}<br><small>${costTxt}</small>` : '<b>🔒</b><small>ยังซื้อไม่ได้</small>';
      el.onclick = () => hooks.onExpandTap && hooks.onExpandTap(q.c); overlay.appendChild(el); expTags.push({ el, x: x0 + N / 2, z: z0 + N / 2 });
    }
  }
  function placeExpandTags() { for (const t of expTags) { const [x, y] = toScreen(t.x, 0, t.z); t.el.style.left = x + 'px'; t.el.style.top = y + 'px' } }

  // ---------- ทุกเฟรม ----------
  let badgeT = 0, cropT = 0;
  function update(dt) {
    if (ghost && ghost.tag) { const [w, d] = F.dims(ghost.k, ghost.r), [x, y, vis] = toScreen(ghost.x + w / 2, 1.6, ghost.z + d / 2); ghost.tag.style.left = x + 'px'; ghost.tag.style.top = y + 'px'; ghost.tag.style.display = vis ? '' : 'none';
      if (!ghost.ok) { const a = .55 + Math.abs(Math.sin(performance.now() / 180)) * .4; for (const t of ghost.tiles) if (t.material.color.getHex() === 0xff2a1a) t.material.opacity = a } }
    const T = performance.now() / 1000, now = Date.now(); let moving = false;
    efx.update(dt, cam);
    // เดินตามทาง: ค่อยๆ เร่งออกตัว · ผ่อนก่อนถึงปลายทาง (แบบ KEALEE)
    if (path && path.length) {
      const [tx, tz] = path[0], gx = tx + .5, gz = tz + .5, dx = gx - pos.x, dz = gz - pos.y, L = Math.hypot(dx, dz);
      wspd = ease(wspd, SPEED * (path.length === 1 ? Math.max(.4, Math.min(1, L / .8)) : 1), dt); const st = wspd * dt;
      if (L <= st) { pos.set(gx, gz); path.shift(); if (!path.length) { path = null; const a = onArrive; onArrive = null; a && a() } }
      else { pos.x += dx / L * st; pos.y += dz / L * st; face.y = Math.atan2(dx, dz) } moving = true;
    } else wspd = 0;
    if (busy) {
      busy.t += dt; const [cx, cz] = center(busy.o), [x, y] = toScreen(cx, 1.0, cz); busy.ring.style.left = x + 'px'; busy.ring.style.top = y + 'px'; busy.ring.firstChild.style.width = Math.min(100, busy.t / busy.sec * 100) + '%';
      const n = nodes.get(busy.o.id); if (n) n.g.rotation.z = Math.sin(T * 30) * .06;
      if (busy.t >= busy.sec) { busy.ring.remove(); const b = busy; busy = null; b.done() }
    }
    if (farmer) {
      const s = S(); s.pos = [pos.x, pos.y]; walkT = moving ? walkT + dt : 0;
      if (rest) { const [cx, cz] = center(rest.o), yaw = -(rest.o.r || 0) * Math.PI / 2; farmer.pose = rest.pose; farmer.seat = restSeat(rest.o.k); farmer.root.position.set(cx, 0, cz); farmer.yaw = farmer.yawT = yaw; animFarmer(farmer, 0, dt) }
      else { farmer.root.position.set(pos.x, 0, pos.y); farmer.yawT = face.y; animFarmer(farmer, moving ? wspd / SPEED : 0, dt, { work: !!busy }) } dust.update(dt, pos.x, pos.y, moving ? wspd / SPEED : 0);
    }
    scene.fog.near = 30 * (expandOn ? 4.4 : zoom * bz); scene.fog.far = 60 * (expandOn ? 4.4 : zoom * bz); // หมอกถอยตามระยะกล้อง (ซูมออกแล้วไม่ขุ่น)
    if (expandOn) { placeExpandTags() }
    if (!buildOn && !free && !expandOn) camT.lerp(new THREE.Vector3(pos.x, 0, pos.y), Math.min(1, dt * 5));
    const mul = expandOn ? 4.4 : zoom * bz, off = new THREE.Vector3(0, 15.5, 12).multiplyScalar(mul * (cam.aspect < .7 ? 1.08 : 1)); cam.position.copy(camT).add(off); cam.lookAt(camT.x, 0, camT.z - .3);
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.m.scale.setScalar(1 + f.t * 4); f.m.material.opacity = 1 - f.t / .4; if (f.t > .4) { scene.remove(f.m); fx.splice(i, 1) } }
    updPets(dt, T); if ((petSyncT = (petSyncT || 0) + dt) > 1) { petSyncT = 0; syncPets() } /* v0.58 เริ่ม/หยุดงาน = น้องเดินเล่น ↔ ไปทำงาน */
    if (seaP) { for (let i = 0; i < seaP.count; i++) seaP.setZ(i, Math.sin(T * 1.3 + sph[i]) * .04); seaP.needsUpdate = true } if (boat) { boat.position.y = .05 + Math.sin(T * 1.5) * .04; boat.rotation.z = Math.sin(T * 1.1) * .02 } /* 🌊 คลื่น */
    if ((cropT -= dt) <= 0) { cropT = .5; sync() }
    placeTools();
    if ((badgeT -= dt) <= 0 || moving) { badgeT = .1; updBadges(now) } sparkAnim(T); clrTick(dt);
  }
  /* 🌿 v0.77 อนิเมชันถาง (ผู้ออกแบบ 10 ธ.ค. · แบบซ่อมบนเกาะ): กล้องเลื่อนไปหา → เถาวัลย์สั่น ใบไม้ปลิว → swap() ถางจริง → อาคารเด้งขึ้น + ประกาย
     clearAnim(o, swap, cap) → Promise · clearSkip() = เร่งจบ (แตะข้าม) */
  const PG = new THREE.BoxGeometry(1, 1, 1), parts = []; let clr = null, pop = null, clrSkip = false;
  function spark(x, y, z, vx, vy, vz, c, life, g, sz) { const m = new THREE.Mesh(PG, new THREE.MeshBasicMaterial({ color: c, transparent: true })); m.position.set(x, y, z); m.scale.setScalar(sz); m.rotation.set(Math.random() * 3, Math.random() * 3, 0); scene.add(m); parts.push({ m, v: new THREE.Vector3(vx, vy, vz), life, g, t: 0 }) }
  const RN = k => (Math.random() - .5) * 2 * k, pick = a => a[Math.floor(Math.random() * a.length)], back = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2) };
  const LEAF = [0x5fa83a, 0x7cc44a, 0x3f8a2e, 0x9ad86a, 0x8a5a30, 0xb07a44];
  function clrTick(dt) {
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; p.v.y += p.g * dt; p.v.multiplyScalar(1 - Math.min(.5, dt * 1.2)); p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += dt * 6; p.m.rotation.z += dt * 4; p.m.material.opacity = Math.max(0, 1 - p.t / p.life); if (p.t >= p.life) { scene.remove(p.m); p.m.material.dispose(); parts.splice(i, 1) } }
    if (clr) { clr.t += dt; const n = nodes.get(clr.o.id), [cx, cz] = center(clr.o), k = Math.min(1, clr.t / 1.2); if (n) { n.g.position.x = cx + Math.sin(clr.t * 48) * .05 * (.4 + k); n.g.rotation.z = Math.sin(clr.t * 29) * .03 * (.4 + k); n.g.scale.setScalar(1 + .04 * Math.sin(clr.t * 20)) }
      if ((clr.e -= dt) <= 0) { clr.e = .12; const [w, d] = F.dims(clr.o.k, clr.o.r); for (let i = 0; i < 5; i++) spark(cx + RN(w / 2), .4 + Math.random() * 1.2, cz + RN(d / 2), RN(1.6), 1.5 + Math.random() * 2, RN(1.6), pick(LEAF), 1.1, -5, .1 + Math.random() * .08) } }
    if (pop) { pop.t += dt; const n = nodes.get(pop.id), u = Math.min(1, pop.t / .5); if (n) n.g.scale.setScalar(.15 + .85 * back(u)); if (u >= 1) pop = null }
  }
  function clearAnim(o, swap, cap = () => {}) {
    clrSkip = false; const [cx, cz] = center(o), z0 = zoom, wait = sec => new Promise(r => { const t0 = performance.now(), f = () => clrSkip || performance.now() - t0 >= sec * 1e3 ? r() : setTimeout(f, 30); f() });
    return (async () => {
      free = true; camT.set(cx, 0, cz + .3); zoom = Math.max(ZMIN, Math.min(zoom, .7)); cap(0); await wait(.5);
      clr = { o, t: 0, e: 0 }; await wait(1.4); const n0 = nodes.get(o.id); clr = null; if (n0) { n0.g.position.x = cx; n0.g.rotation.z = 0; n0.g.scale.setScalar(1) }
      const [w, d] = F.dims(o.k, o.r); for (let i = 0; i < 40; i++) { const a = Math.random() * 6.283; spark(cx + Math.cos(a) * w * .3, .5 + Math.random(), cz + Math.sin(a) * d * .3, Math.cos(a) * (2 + Math.random() * 2.5), 2 + Math.random() * 3, Math.sin(a) * (2 + Math.random() * 2.5), pick(LEAF), 1.4, -6, .12 + Math.random() * .1) }
      swap(); pop = { id: o.id, t: 0 }; const n = nodes.get(o.id); if (n) n.g.scale.setScalar(.15);
      for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; spark(cx + Math.cos(a) * w * .55, .2, cz + Math.sin(a) * d * .55, Math.cos(a) * 2.4, 1 + Math.random() * 1.4, Math.sin(a) * 2.4, i % 3 ? 0xffffff : 0xfff2a0, .8, -2, .09) }
      for (let i = 0; i < 18; i++) spark(cx + RN(w * .4), 1 + Math.random() * 1.5, cz + RN(d * .4), RN(1.2), 2 + Math.random() * 2, RN(1.2), pick([0xffd84a, 0xfff2a0, 0xff9ad0, 0x9af07a]), 1.5, -3, .09);
      efx.play('levelUp', new THREE.Vector3(cx, 0, cz), 1.8); cap(1); await wait(2.2);
      if (pop) { const m = nodes.get(o.id); if (m) m.g.scale.setScalar(1); pop = null } zoom = z0; free = false })() }
  function resize(w, h) { cam.aspect = w / h; cam.updateProjectionMatrix() }
  function render() { renderer.render(scene, cam) }
  return {
    idle: () => !path && !busy && !rest, sit, stand, get rest() { return rest && { k: rest.o.k, pose: rest.pose, mul: restMul(rest.o.k) } }, freeCam: () => { free = true }, stop: () => { path = null; onArrive = null }, walkTile, faceTo: o => { face.y = Math.atan2(center(o)[0] - pos.x, center(o)[1] - pos.y) }, get working() { return busy && busy.o },
    setActive: b => { active = b; if (!b) { stand(); hideTools(); for (const b2 of badges.values()) b2.style.display = 'none' } }, get zoom() { return zoom }, get camTarget() { return [camT.x, camT.z] }, scene, cam, sync: () => { syncN++; sync() }, update, render, resize, work, walkTo, showTools, hideTools, setExpand,
    setBuild, setGhost, ghostTo, ghostRotate, get ghost() { return ghost }, screenCenterTile, tileAt: (x, y) => groundAt(x, y),
    toScreen, nodePos: o => center(o), farmerPos: () => [pos.x, pos.y], clearFx: o => { const [x, z] = center(o); efx.play('levelUp', new THREE.Vector3(x, 0, z), 1.8) }, lvFx: () => efx.play('levelUp', new THREE.Vector3(pos.x, 0, pos.y), 1.3), farmerTile: () => [Math.floor(pos.x), Math.floor(pos.y)], petCount: () => petObjs.length, holdPet: (id, on) => { for (const q of petObjs) q.hold = on && q.id === id; const q = petObjs.find(q => q.id === id); if (q && on) q.o.rotation.y = Math.atan2(cam.position.x - q.p.x, cam.position.z - q.p.y) }, gateAt: o => { const [cx, cz] = center(o); return local(o, cx, cz, 0, F.dims(o.k, 0)[1] / 2) } /* ตำแหน่งประตูหน้า คอก/บ้าน (โลก) */, petScreen: id => { const q = petObjs.find(q => q.id === id); return q && toScreen(q.p.x, .35, q.p.y) }, petsOut: () => petObjs.filter(q => q.box.out).map(q => q.id), heart: id => { const q = petObjs.find(q => q.id === id); if (!q) return; q.hop = .5; const [x, y] = toScreen(q.p.x, 1, q.p.y), d = document.createElement('div'); d.className = 'pop'; d.textContent = '💗'; d.style.left = x + 'px'; d.style.top = y + 'px'; overlay.appendChild(d); setTimeout(() => d.remove(), 1100) }, teleport: (x, z) => { pos.set(x, z); path = null; free = false },
    pop: (o, txt) => { const [cx, cz] = center(o), [x, y] = toScreen(cx, 1.1, cz), d = document.createElement('div'); d.className = 'pop'; d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; overlay.appendChild(d); setTimeout(() => d.remove(), 1100) },
    clearAnim, clearSkip: () => { clrSkip = true }, get clearing() { return !!clr || !!pop },
    lookAt: (x, z, zm) => { camT.x = x; camT.z = z; if (zm) zoom = zm; free = true },
    landPos: id => landAt[id], landIds: () => Object.keys(landAt),
    potEat: id => { const q = petObjs.find(q => q.id === id && q.work), o = S().objs.find(o => o.k === 'granary'); if (!q || !o || q.trip) return false; const [cx, cz] = center(o), W = q.work, a = Math.atan2(W.x - cx, W.z - cz), x = cx + Math.sin(a) * 1.35, z = cz + Math.cos(a) * 1.35; q.trip = { t: 0, x, z, cx, cz, d: Math.min(8, Math.max(1.2, Math.hypot(x - W.x, z - W.z) / 2.6)) }; return true }, /* 🍲 น้องเดินมากินที่หม้อ */
    clearOverlay: () => { for (const b of badges.values()) b.remove(); badges.clear() },
  };
}
