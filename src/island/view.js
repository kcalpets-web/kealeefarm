// KEALEE FARM · ฉาก 3D เกาะผจญภัย (ผู้ออกแบบ 6 ธ.ค. · docs/PLAN-island.md · ต้นแบบ tools/art/island3.html)
// แผนที่ทำมือจาก src/data/islands.js · ทางดิน · ผนังป่า/หิน/ภูเขา/ลำธาร/กำแพง (src/art/islands.js) · หมอกมืดบนช่องที่ยังไม่เปิด (shader ทุกวัสดุ)
// แตะพื้น = เดินไปตามทาง (หาทางบนตาราง) · แตะจุดด่าน/อุปสรรค/หีบ = เดินไปข้างๆ แล้วเรียก hooks.onArrive · กล้องตามตัวแบบแผนที่ด่าน
import * as THREE from '../../lib/three.module.min.js';
import { model, part as P } from '../art/kit.js';
import { farmerRig, animFarmer, makeDust } from '../art/rig.js';
import { PETS, MOBS } from '../art/creatures.js';
import { SCENES, OBS_ART, OBS_ROT, chestParts, place, campfire, REPAIR_ART, villager } from '../art/islands.js';
import { ISLANDS, MOB_SEE, MOB_SPD, MOB_HOME } from '../data/islands.js';
import { COZY } from '../core/cozy.js';
import { NODE as GAT_ART } from '../art/islemats.js'; /* 🧺 จุดเก็บของบนเกาะ */ /* 🌸 cozy: มอนสเตอร์ไม่วิ่งไล่ (เดินชนเอง = สู้) */

const SZ = .8, SPEED = 3.6, WDC = 0x8a5a2e, CAMP_R = 1.9, FOG_C = new THREE.Color(0x161a2c), GROUND = { forest: [0x8a6a48, 0xa07c52], dirt: [0xb08452, 0xcfa46a], grass: [0x8fd46a, 0xa6e07c], marsh: [0x8a7452, 0xa8905e], ash: [0x8a7468, 0xb09a88] };
/* โทนฉากต่อเกาะ (เกาะ 2 = พลบค่ำ) */
const THEMES = { night: { sky: 0x16284a, sea: 0x1e3a5e, hemi: [0xd8ecff, 0x34503e, 1.55], sun: [0xc8dcff, 1.35], lake: 0x2a6a8a, grass: [0x3e8e58, 0x388452], sand: [0x8a8060, 0x7e7456] }, day: { sky: 0x4aa0d8, sea: 0x4aa0d8, hemi: [0xfaf6ff, 0x8a9a70, 1.5], sun: [0xfff0d8, 1.9], lake: 0x4aa8e0, grass: [0x7cc65a, 0x72bc52], sand: [0xd6c7a4, 0xcbb994] }, volcano: { sky: 0x3a1e2e, sea: 0x2a2236, hemi: [0xffe0d0, 0x4a3438, 1.55], sun: [0xffb07a, 1.7], lake: 0xff6a1a, grass: [0x4e3e3c, 0x463838], sand: [0x5e4a44, 0x56443e], beach: 0x4a4048, rim: 0x3a3236, tuft: [0x8a6a4a, 0xa8804a], pad: 0x8a7468, map: ['#b09a88', '#4e3e3c'] }, dusk: { sky: 0x7a5a9a, sea: 0x3a6aa0, hemi: [0xffe0f0, 0x5a5a8a, 1.45], sun: [0xffb888, 1.6], lake: 0x3a8ac8, grass: [0x6ab878, 0x5eae70], sand: [0xb8b08a, 0xaaa27e] } };
export function createIslandView({ renderer, canvas, overlay, hooks }) {
  const scene = new THREE.Scene(), SEA = new THREE.Color(0x4aa0d8); scene.background = SEA;
  const hemi = new THREE.HemisphereLight(0xfaf6ff, 0x8a9a70, 1.5); scene.add(hemi); const sun = new THREE.DirectionalLight(0xfff0d8, 1.9); sun.position.set(3, 6, 4); scene.add(sun);
  const cam = new THREE.PerspectiveCamera(45, 1, .1, 200), dust = makeDust(THREE, scene);
  // ---------- หมอก: ทุกวัสดุบนเกาะมืดลงตามช่องที่ยังไม่เปิด (texture ตาราง · กรองเนียน) ----------
  const FU = { uFog: { value: null }, uO: { value: new THREE.Vector2() }, uS: { value: new THREE.Vector2(1, 1) }, uFC: { value: FOG_C.clone() }, uFA: { value: .1 } };
  const fogify = (m, base) => { m.onBeforeCompile = s => { if (base) base(s); Object.assign(s.uniforms, FU);
    s.vertexShader = 'varying vec2 vFW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvFW = (modelMatrix * vec4(transformed, 1.)).xz;');
    s.fragmentShader = 'uniform sampler2D uFog; uniform vec2 uO, uS; uniform vec3 uFC; uniform float uFA; varying vec2 vFW;\n' + s.fragmentShader.replace('#include <fog_fragment>', '#include <fog_fragment>\n{ vec2 u = (vFW - uO) / uS; float v = (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) ? 1. : texture2D(uFog, u).r; gl_FragColor.rgb = mix(uFC, gl_FragColor.rgb, uFA + (1. - uFA) * v); }') };
    m.customProgramCacheKey = () => 'islFog' + (base ? 'L' : '') + m.type; return m };
  const probe = model(THREE, [P('box', [1, 1, 1])]), TOON = fogify(probe.children[0].material.clone()), LINE0 = probe.children[0].children[0].material, LINE = fogify(LINE0.clone(), LINE0.onBeforeCompile);
  const fogMesh = o => o.traverse(q => { if (!q.isMesh) return; if (q.name === 'line') q.material = LINE; else if (q.material.isMeshToonMaterial) q.material = TOON });
  const flatMat = c => fogify(new THREE.MeshLambertMaterial({ color: c }));
  const mdl = (parts, sh = .3) => { const m = model(THREE, parts, { shadow: sh }); fogMesh(m); return m };

  const ui = document.createElement('div'); ui.className = 'islOv'; overlay.appendChild(ui); ui.style.display = 'none';
  let this_h = () => 0, kid = null, I = null, cfg = null, world = null, farmer = null, pet = null, active = false, frozen = false, fogTex = null, fogData = null;
  const pos = new THREE.Vector2(), petP = new THREE.Vector2(), safe = new THREE.Vector2(); let campLock = 0; let face = 0, sp = 0, path = null, goal = null, walked = 0, zoom = 1, lastStep = 0;
  const glows = []; let GT = null; const glowTex = () => { if (GT) return GT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return GT = new THREE.CanvasTexture(c) };
  function addGlow(x, y, z, col, r, still) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: col, blending: THREE.AdditiveBlending, transparent: true, opacity: .8, depthWrite: false })); m.position.set(x, y, z); m.scale.setScalar(r); world.add(m); const g = { m, x, y, z, r, still, ph: Math.random() * 6 }; glows.push(g); return g }
  function glowTick(T) { if (flare > 0) { flare = Math.max(0, flare - .006); for (const q of glows) q.m.scale.setScalar(q.r * (1 + 1.4 * Math.sin(flare * Math.PI))) } else if (glows.length && glows[0].m.scale.x !== glows[0].r) for (const q of glows) q.m.scale.setScalar(q.r); for (const q of glows) { q.m.visible = cfg.seenAt(q.x, q.z); if (!q.m.visible) continue; if (q.r < .6 && !q.still) { q.m.position.set(q.x + Math.sin(T * .7 + q.ph) * .4, q.y + Math.sin(T * 1.3 + q.ph) * .25, q.z + Math.cos(T * .6 + q.ph) * .4); q.m.material.opacity = .5 + .4 * Math.sin(T * 3 + q.ph) } } }
  const objs = { obs: {}, chest: {}, node: {}, fix: {}, folk: [], gat: {} }, labels = new Map(), mobs = []; let grace = 0;

  // ---------- สร้างเกาะ ----------
  function shape(o) { const s = new THREE.Shape(), X = I.hx + o, Z = I.hz + o, r = 6 + o * .5; let first = true;
    const pt = (x, z) => { const a = Math.atan2(z, x), n = .25 * Math.sin(a * 5 + 1) + .18 * Math.sin(a * 11); x += Math.cos(a) * n; z += Math.sin(a) * n; first ? s.moveTo(x, z) : s.lineTo(x, z); first = false };
    const corner = (cx, cz, a0) => { for (let i = 0; i <= 8; i++) { const a = a0 + i / 8 * Math.PI / 2; pt(cx + Math.cos(a) * r, cz + Math.sin(a) * r) } };
    corner(X - r, Z - r, 0); corner(-X + r, Z - r, Math.PI / 2); corner(-X + r, -Z + r, Math.PI); corner(X - r, -Z + r, Math.PI * 1.5); s.closePath(); return s }
  const slab = (o, h, c, y) => { const g = new THREE.ExtrudeGeometry(shape(o), { depth: h, bevelEnabled: false }); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, flatMat(c)); m.position.y = y; world.add(m) };
  const inIsland = (x, z) => { const ax = Math.abs(x), az = Math.abs(z), X = I.hx - 1.2, Z = I.hz - 1.2; if (ax > X || az > Z) return false; const cx = I.hx - 6, cz = I.hz - 6; return !(ax > cx && az > cz && Math.hypot(ax - cx, az - cz) > 4.8) };
  function start(k, c) {
    kid = k; I = ISLANDS[k]; cfg = c; if (world) scene.remove(world); world = new THREE.Group(); scene.add(world); ui.innerHTML = ''; labels.clear(); objs.obs = {}; objs.chest = {}; objs.node = {}; objs.fix = {}; objs.folk = []; objs.gat = {};
    const g = c.grid; FU.uO.value.set(-I.hx, -I.hz); FU.uS.value.set(g.W, g.H); fogData = new Uint8Array(g.W * g.H * 4); fogTex = new THREE.DataTexture(fogData, g.W, g.H); fogTex.magFilter = fogTex.minFilter = THREE.LinearFilter; FU.uFog.value = fogTex; fogSync();
    const TH = THEMES[I.theme] || THEMES.day; SEA.set(TH.sky); hemi.color.set(TH.hemi[0]); hemi.groundColor.set(TH.hemi[1]); hemi.intensity = TH.hemi[2]; sun.color.set(TH.sun[0]); sun.intensity = TH.sun[1];
    scene.background = c.snap ? null : SEA; FU.uFC.value.set(c.snap ? 0xeef3f8 : FOG_C); FU.uFA.value = c.snap ? .12 : .1; /* ภาพแผนที่โลก: ที่ยังไม่สำรวจ = เมฆขาว */ if (!c.snap) { const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ color: TH.sea })); sea.rotation.x = -Math.PI / 2; sea.position.y = -.4; world.add(sea) }
    slab(1.4, .4, TH.beach || 0xf2dca0, -.05); slab(0, .45, TH.rim || 0x7cc65a, -.02);
    // พื้น (ผู้ออกแบบ 7 ธ.ค.): ทางดินเนียนในร่อง · ตลิ่งลาดขึ้นสองข้าง (หิน/ทราย → หญ้าบนสัน) · ลำธารผ่ากลางตลิ่ง · ลานเรียบไม่มีตลิ่ง
    const dSeg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) };
    const rSeg = []; if (I.river) for (let i = 0; i < I.river.length - 1; i++) rSeg.push([I.river[i], I.river[i + 1]]);
    const dPath = (x, z) => Math.min(...g.segs.map(([a, b]) => dSeg(x, z, a, b))), dRiv = (x, z) => rSeg.length ? Math.min(...rSeg.map(([a, b]) => dSeg(x, z, a, b))) : 99;
    const flat = (x, z) => (I.flat || []).some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1), ss = t => t * t * (3 - 2 * t);
    /* 🏘️ ลานรอบจุดซ่อม (บนตลิ่ง): ยอดเรียบ PAD_H รัศมี R แล้วค่อยๆ กลืนกับพื้นรอบข้าง */
    const pads = ((I.village || {}).spots || []).map(q => [q.at[0], q.at[1], 1.5 * (q.s || 1)]), PAD_H = I.padH ?? 1.5, onPad = (x, z) => pads.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r + .2);
    /* 🏞️ ทะเลสาบกลางเกาะ (I.lake) + เกาะกลางน้ำ (I.isle) · dLake < 0 = ในน้ำ · ทางที่ผ่านน้ำ = สะพานไม้ */
    const LK = I.lake, IS = I.isle, dLake = (x, z) => LK ? (Math.hypot((x - LK[0]) / LK[2], (z - LK[1]) / LK[3]) - 1) * Math.min(LK[2], LK[3]) : 99, dIsle = (x, z) => IS ? Math.hypot(x - IS[0], z - IS[1]) - IS[2] : 99;
    const inWater = (x, z) => dLake(x, z) < 0 && dIsle(x, z) > 0;
    const height0 = (x, z) => { if (!inIsland(x, z)) return -.3; if (flat(x, z)) return 0; const dl = dLake(x, z), di = dIsle(x, z); if (di < 0) return 0; if (dl < 0) return -.38 * ss(Math.min(1, Math.min(-dl, di) / .9));
      const dp = dPath(x, z), dr = Math.min(dRiv(x, z), dl), d = Math.min(dp, dr);
      const top = (I.bank || 1.5) + .25 * Math.sin(x * .9 + 1) * Math.cos(z * .7) + .12 * Math.sin(x * 2.3 + z * 1.7); if (dr < dp && dr < .9) return -.12; return d < 1.1 ? 0 : d < 2.6 ? ss((d - 1.1) / 1.5) * top : top };
    const height = (x, z) => { let h = height0(x, z); if (h < -.1 || dPath(x, z) < 1.05) return h; for (const [px, pz, r] of pads) { const d = Math.hypot(x - px, z - pz); if (d < r + .9) { const w = ss(Math.min(1, (r + .9 - d) / .9)); h = h * (1 - w) + PAD_H * w } } return h };
    { const S = .4, nx = Math.round(I.hx * 2 / S) + 4, nz = Math.round(I.hz * 2 / S) + 4; let geo = new THREE.PlaneGeometry(nx * S, nz * S, nx, nz); geo.rotateX(-Math.PI / 2);
      { const P3 = geo.attributes.position; for (let i = 0; i < P3.count; i++) P3.setY(i, height(P3.getX(i), P3.getZ(i))) } geo = geo.toNonIndexed();
      /* สีทีละสามเหลี่ยม (ขอบคม แบบ low-poly) · ทาง = ดิน · ขอบทาง = ดินเข้ม · ตลิ่ง = หินทราย · สัน = หญ้า */
      const P3 = geo.attributes.position, col = [], c = new THREE.Color(), [, mid] = GROUND[I.ground] || GROUND.dirt;
      for (let i = 0; i < P3.count; i += 3) { const x = (P3.getX(i) + P3.getX(i + 1) + P3.getX(i + 2)) / 3, z = (P3.getZ(i) + P3.getZ(i + 1) + P3.getZ(i + 2)) / 3, h = (P3.getY(i) + P3.getY(i + 1) + P3.getY(i + 2)) / 3, dp = dPath(x, z), dr = dRiv(x, z), n = Math.sin(x * 12.9 + z * 78.2) * 43758.5, r = n - Math.floor(n);
        if (!inIsland(x, z)) c.setHex(TH.beach || 0xf2dca0); else if (dIsle(x, z) < 0) c.setHex(dp < 1.05 ? 0xe8dcc0 : r < .5 ? 0xd8ccb0 : 0xccc0a4); else if (dLake(x, z) < 0) c.setHex(0x4a7a8a); else if (dLake(x, z) < 1.2) c.setHex(r < .5 ? 0xd8c08a : 0xcbb37e); else if (dr < dp && dr < 1.2) c.setHex(h < -.05 ? 0x5ab4e8 : 0xd8c08a); else if (flat(x, z) || onPad(x, z)) c.setHex(dp < 1.05 ? mid : TH.pad || 0x8acc5e);
        else if (dp < 1.05) c.setHex(mid); else if (h < (I.bank || 1.5) * .7) c.setHex(r < .5 ? TH.sand[0] : TH.sand[1]); else c.setHex(r < .5 ? TH.grass[0] : TH.grass[1]);
        for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b) }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, fogify(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }))); world.add(m); this_h = height;
      /* กรวดริมทาง + หญ้าบนตลิ่ง (รวมเป็นก้อนเดียว) */ let sd2 = 5; const r2 = () => (sd2 = sd2 * 16807 % 2147483647) / 2147483647, pb = [];
      for (const [a, b] of g.segs) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx2 = -(b[1] - a[1]) / L, nz2 = (b[0] - a[0]) / L; for (let t = 0; t < L; t += .55) { const side = r2() < .5 ? -1 : 1, o = 1.0 + r2() * .35, x = a[0] + (b[0] - a[0]) * t / L + nx2 * o * side, z = a[1] + (b[1] - a[1]) * t / L + nz2 * o * side; if (flat(x, z) || dPath(x, z) < .9 || dRiv(x, z) < 1.2 || dLake(x, z) < 1 || dIsle(x, z) < .5) continue;
        if (r2() < .6) pb.push(...place([P('rbox', [.16 + r2() * .14, .09, .13 + r2() * .1], [0, .04, 0], r2() < .5 ? 0x9e9a90 : 0xb8b2a4, { k: .7 })], x, z, 1, r2() * 3, height(x, z)));
        else pb.push(...place([P('cone', [.1, .3, .1], [-.06, .15, 0], (TH.tuft || [0x6ab84a])[0]), P('cone', [.09, .24, .09], [.07, .12, .03], (TH.tuft || [, 0x7ac85a])[1])], x + nx2 * side * .5, z + nz2 * side * .5, 1, 0, height(x + nx2 * side * .5, z + nz2 * side * .5))) } }
      world.add(mdl(pb, 0));
      /* ทางดินขอบเนียน: แถบ 2 ชั้นวางทับพื้น (ขอบเข้ม · กลางอ่อน) ตามเส้นหัก + วงกลมที่ข้อต่อ */
      const wetSeg = ([a, b]) => inWater((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      const strip = (w, colr, y) => { const mt = flatMat(colr); for (const [a, b] of g.segs) { if (wetSeg([a, b])) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = new THREE.Mesh(new THREE.PlaneGeometry(w, L), mt); q.rotation.set(-Math.PI / 2, 0, Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI, 'YXZ'); q.rotation.order = 'YXZ'; q.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); q.rotation.x = -Math.PI / 2; q.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); world.add(q)
        for (const e of [a, b]) { const d = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 24), mt); d.rotation.x = -Math.PI / 2; d.position.set(e[0], y, e[1]); world.add(d) } } };
      strip(2.25, mid, .015); /* ทางสีเดียว (ผู้ออกแบบ 6 ธ.ค.: สองสีดูไม่เนียน) */
      /* น้ำในทะเลสาบ + สะพานไม้ตามทางที่ผ่านน้ำ (แผ่นไม้ · เสา · ราว) */
      if (LK) { const wm = new THREE.Mesh(new THREE.CircleGeometry(1, 48), flatMat(TH.lake)); wm.rotation.x = -Math.PI / 2; wm.scale.set(LK[2], LK[3], 1); wm.position.set(LK[0], -.008, LK[1]); world.add(wm); /* เหนือแผ่นฐานเกาะ (y -.02) */
        const bw = []; for (const [a, b] of g.segs.filter(wetSeg)) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / .42);
          for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; bw.push(...place([P('box', [2.1, .09, .36], [0, .05, 0], i % 2 ? 0xa87a4a : 0x9a6a3e)], x, z, 1, ry, 0));
            if (i % 4 === 0) for (const k of [-1, 1]) bw.push(...place([P('cyl', [.12, .9, .12], [k * 1.05, .1, 0], 0x6a4a2e), P('box', [.08, .08, 1.7], [k * 1.05, .5, .85], 0x8a5a34)], x, z, 1, ry, 0)) } }
        world.add(mdl(bw, 0)) } }
    // ฉาก (สุ่มแบบตายตัวต่อเกาะ) → รวมเป็นก้อนละช่อง 8×8
    let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const sc = (SCENES[k] || (() => ({ parts: [], water: [] })))({ dPath, inIsland, dLake, dIsle, isle: IS, tree: I.tree, peak: I.peak, folk: ((I.village || {}).folk || []).map(f => [f[0], f[1]]), start: I.start, h: this_h, vil: pads.map(([x, z, r]) => [x - r, z - r, x + r, z + r]) }, rnd), bins = new Map();
    /* ✨ แสงเรือง (หิ่งห้อย ดอกบัว โคม): sprite บวกแสง · ซ่อนในหมอก (glowTick) */
    glows.length = 0; for (const [x, y, z, col, r] of sc.glow || []) addGlow(x, y, z, col, r);
    for (const q of sc.parts) { const key = Math.floor(q.p[0] / 8) + ',' + Math.floor(q.p[2] / 8); if (!bins.has(key)) bins.set(key, []); bins.get(key).push(q) }
    for (const parts of bins.values()) world.add(mdl(parts, 0));
    const wm = flatMat(0x5ab4e8); for (const [x, z, l, w, r] of sc.water) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .04, l), wm); m.position.set(x, .03, z); m.rotation.y = r; world.add(m) }
    // จุดด่าน: วงบนพื้น
    // ⛺ แคมป์มอนสเตอร์ = จุดด่าน (ผู้ออกแบบ 7 ธ.ค.): เต็นท์ 2 หลังข้างทาง (บนตลิ่ง) + กองไฟ + ธง · หัวหน้าด่านยืนกลางทาง · เดินเข้ารัศมี = สู้ · ผ่านแล้ว = หัวหน้าหาย ธงเขียว
    const campPts = [];
    for (const [n, [x, z]] of Object.entries(I.nodes)) { const st = cfg.camp ? cfg.camp(+n) : {}, tc = st.boss ? 0x8a3a5a : st.g ? 0xc8503a : 0xd8a040, cand = [];
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, tx = x + Math.cos(a) * 1.9, tz = z + Math.sin(a) * 1.9; if (inIsland(tx, tz)) cand.push([dPath(tx, tz), tx, tz, a]) }
      cand.sort((p, q) => q[0] - p[0]); const picks = []; if ((I.bare || []).includes(+n)) cand.length = 0; for (const q of cand) { if (q[0] < 1.15) break; if (picks.every(p => Math.abs(Math.atan2(Math.sin(p[3] - q[3]), Math.cos(p[3] - q[3]))) > 1.2)) picks.push(q); if (picks.length >= 2) break }
      const parts = []; picks.forEach(([, tx, tz, a], i) => parts.push(...place([P('cone', [.95, 1.1, .95], [0, .55, 0], i ? tc : 0xe8d8b0), P('cone', [.3, .5, .3], [0, .3, .42], 0x3a2a1a), P('cyl', [.04, .4, .04], [0, 1.2, 0], WDC)], tx, tz, st.boss ? 1.25 : 1, -a + 1.57, this_h(tx, tz) - .05)));
      /* กองไฟ + ธง ข้างเต็นท์ (นอกทาง · ผู้ออกแบบ 7 ธ.ค.: กองไฟไม่ขวางทางเดิน) */
      const side = (q, da, r) => { for (const k of [1, -1]) { const a = q[3] + da * k, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (inIsland(px, pz) && dPath(px, pz) > 1.25) return [px, pz] } return null };
      const fp = picks[0] && side(picks[0], .55, 2.3); if (fp) parts.push(...place(campfire(), fp[0], fp[1], .6, 0, this_h(...fp)));
      const fl = picks[1] || picks[0], gp = fl && side(fl, -.5, 2.2); if (gp) { parts.push(...place([P('cyl', [.05, 1.8, .05], [0, .9, 0], WDC), P('box', [.6, .36, .04], [.3, 1.6, 0], st.boss ? 0x6a2a4a : 0xc8503a)], gp[0], gp[1], 1, 0, this_h(...gp))) }
      const o = new THREE.Group(), base = mdl(parts, .3); o.add(base); world.add(o);
      let lead = null; if (st.lead) { lead = mdl(st.lead(), .35); lead.scale.setScalar(SZ * (st.boss ? 1.9 : st.g ? 1.6 : 1.35)); lead.position.set(x, 0, z); lead.rotation.y = Math.atan2(c.pos[0] - x, c.pos[1] - z); world.add(lead) }
      const won = mdl([P('box', [.6, .36, .04], [.3, 1.6, 0], 0x5aa83a)], 0); world.add(won); won.visible = false; if (gp) won.position.set(gp[0], this_h(...gp) + .01, gp[1]); else won.position.set(x + 1.2, 0, z);
      objs.node[n] = { o, lead, won, x, z }; label('n' + n, 'iNode', x, z, st.boss ? 2.9 : 2.4) }
    for (const o of I.obs) label('o' + o.id, 'iObs', o.at[0], o.at[1], 2.4, o.ic);
    for (const ch of I.chests) label('c' + ch.id, 'iChest', ch.at[0], ch.at[1], 1.1, '🎁');
    for (const G of c.gather || []) { const m = mdl(GAT_ART[G.mat](), .3); m.scale.setScalar(.85); m.position.set(G.x, 0, G.z); m.rotation.y = (G.x * 7 + G.z * 3) % 6.28; world.add(m); objs.gat[G.id] = m; label('g' + G.id, 'iChest', G.x, G.z, 1.2, G.ic || '✋') }
    for (const q of (I.village || {}).spots || []) label('f' + q.id, 'iObs iFix', q.at[0], q.at[1], PAD_H + 2.2, '🔨');
    refresh();
    if (farmer) scene.remove(farmer.root); farmer = farmerRig(THREE, c.look || {}, { scale: SZ }); scene.add(farmer.root); farmer.root.visible = !c.snap;
    if (pet) scene.remove(pet); pet = null; if (c.pet != null && PETS[c.pet] && !c.snap) { pet = model(THREE, PETS[c.pet][2](), { shadow: .3 }); pet.scale.setScalar(SZ * .9); scene.add(pet) }
    spawnMobs();
    camC.x = c.pos[0]; camC.z = c.pos[1]; camC.y = 0; camC.zm = zoom; camC.on = false; camC.blend = false; fixFx = null;
    pos.set(...c.pos); safe.set(...c.pos); campLock = 1; grace = 1.5; petP.set(c.pos[0] - .8, c.pos[1] + .6); path = null; goal = null; walked = 0; frozen = false; setDest(null);
  }
  // 👾 มอนสเตอร์เดินในทาง: เดินเล่นรอบจุดเกิด · เห็นเรา (ใกล้ MOB_SEE + พ้นหมอก) = วิ่งเข้าหา (ช้ากว่าคน หนีทัน) · ชน = hooks.onMob
  function spawnMobs() { for (const m of mobs) world.remove(m.o); mobs.length = 0;
    for (const q of cfg.mobs || []) { const art = q.wild != null ? PETS[q.wild] && PETS[q.wild][2] : MOBS[q.k]; if (!art) continue; const o = mdl(art(), .26); /* 🪤 ภูตป่า = โมเดลน้อง */ o.scale.setScalar(SZ * 1.15); o.position.set(q.x, 0, q.z); world.add(o); mobs.push({ q, o, x: q.x, z: q.z, tx: q.x, tz: q.z, w: Math.random() * 2 }) } }
  function mobTick(dt, T) { let hit = null; grace = Math.max(0, grace - dt);
    for (const m of mobs) { const vis = cfg.seenAt(m.x, m.z); m.o.visible = vis; const d = Math.hypot(m.x - pos.x, m.z - pos.y), awake = vis && !frozen && !anim && grace <= 0, run = !COZY && awake && d < MOB_SEE;
      if (run) { m.tx = pos.x; m.tz = pos.y } else if ((m.w -= dt) < 0) { m.w = 1.5 + Math.random() * 2.5; m.tx = m.q.x + (Math.random() - .5) * MOB_HOME * 2; m.tz = m.q.z + (Math.random() - .5) * MOB_HOME * 2 }
      const dx = m.tx - m.x, dz = m.tz - m.z, l = Math.hypot(dx, dz), st = Math.min(l, (run ? MOB_SPD : .8) * dt * (frozen ? 0 : 1));
      if (l > .1 && st > 0) { const nx = m.x + dx / l * st, nz = m.z + dz / l * st; if (cfg.walkAt(nx, nz)) { m.x = nx; m.z = nz } else m.w = 0; m.o.rotation.y = Math.atan2(dx, dz) }
      m.o.position.set(m.x, Math.abs(Math.sin(T * (run ? 12 : 7) + m.q.x)) * .06, m.z);
      if ((run || COZY && awake) && d < (COZY ? .7 : .8) && !hit) hit = m }
    if (hit) { grace = 99; hooks.onMob && hooks.onMob(hit.q) } }
  // ---------- ✨ ท่าใช้ของเปิดทาง (ผู้ออกแบบ 6 ธ.ค.): ชาวสวนหันไปทำงาน · ของลอยเหนือหัว · เอฟเฟกต์ตามชนิด → อุปสรรคเปลี่ยนเป็นแบบเปิด (เด้ง + ฝุ่น) ----------
  const FX = { cliff: 'rope', door: 'key', gate: 'key', rubble: 'smash', boulder: 'smash', vine: 'fire', fire: 'water', cave: 'light', bridge: 'build', swamp: 'purify', lavaflow: 'water', ash: 'light', rockfall: 'smash', cbridge: 'build', geyser: 'water', sgolem: 'light', spikes: 'smash', nest: 'fire', dgate: 'key', smoke: 'light' };
  const FXC = { rope: [0xc89a5a, 0xffe08a], key: [0xffd84a, 0xfff6c0], smash: [0x9e9a90, 0x7a756c, 0xc8bfa8], fire: [0xff7a2a, 0xffc83a, 0xff4a2a], water: [0x5ab4e8, 0x9ad8ff], light: [0xfff2a0, 0xffd84a], build: [0xb07a44, 0x8a5a30], purify: [0x7ae86a, 0xd8ffb0] };
  const sparks = [], pG = new THREE.IcosahedronGeometry(1, 0), pM = {}, pmat = c => pM[c] || (pM[c] = new THREE.MeshBasicMaterial({ color: c }));
  const spark = (x, y, z, vx, vy, vz, c, life, g = -7, sz = .08) => { const m = new THREE.Mesh(pG, pmat(c)); m.position.set(x, y, z); sz *= 1.6; m.scale.setScalar(sz); scene.add(m); sparks.push({ m, v: new THREE.Vector3(vx, vy, vz), life, t: 0, g, sz }) };
  const R = (a = 1) => (Math.random() - .5) * 2 * a, pick = a => a[Math.floor(Math.random() * a.length)];
  function sparkTick(dt) { for (let i = sparks.length - 1; i >= 0; i--) { const q = sparks[i]; q.t += dt; q.v.y += q.g * dt; q.m.position.addScaledVector(q.v, dt); if (q.m.position.y < .02 && q.g < 0) { q.m.position.y = .02; q.v.set(q.v.x * .5, 0, q.v.z * .5) } q.m.scale.setScalar(q.sz * Math.max(0, 1 - q.t / q.life)); q.m.rotation.x += dt * 4; if (q.t >= q.life) { scene.remove(q.m); sparks.splice(i, 1) } } }
  let anim = null; const USE_T = 1.15, END_T = 1.9;
  function useAnim(id, ic) { const o = I.obs.find(q => q.id === id); if (!o) return Promise.resolve(); if (anim) anim.res();
    const el = document.createElement('div'); el.className = 'iUse'; el.textContent = ic || o.ic; ui.appendChild(el); path = null; goal = null; setDest(null); face = Math.atan2(o.at[0] - pos.x, o.at[1] - pos.y);
    return new Promise(res => { anim = { o, fx: FX[id] || 'key', t: 0, el, swap: false, emit: 0, res: () => { el.remove(); anim = null; res() } } }) }
  function animTick(dt) { const a = anim, [ox, oz] = a.o.at, C = FXC[a.fx], m = objs.obs[a.o.id]; a.t += dt; a.emit -= dt;
    const fx = pos.x + Math.sin(face) * .45, fz = pos.y + Math.cos(face) * .45; /* มือชาวสวน */
    if (!a.swap && a.emit <= 0) { a.emit = .05;
      if (a.fx === 'fire') for (let i = 0; i < 3; i++) spark(ox + R(.9), .2 + Math.random() * .6, oz + R(.9), R(.3), 1.5 + Math.random(), R(.3), pick(C), .7, 1.2, .09);
      else if (a.fx === 'water') for (let i = 0; i < 2; i++) { const dx = ox - fx, dz = oz - fz; spark(fx, .9, fz, dx * 1.4 + R(.3), 3.2 + R(.4), dz * 1.4 + R(.3), pick(C), .9, -8, .07) }
      else if (a.fx === 'smash') { if (Math.floor(a.t / .28) !== Math.floor((a.t - dt) / .28)) for (let i = 0; i < 9; i++) spark(ox + R(.4), .6, oz + R(.4), R(2.4), 2 + Math.random() * 2, R(2.4), pick(C), 1, -9, .08 + Math.random() * .06) }
      else if (a.fx === 'light') { const k = Math.random() * 6.3; spark(ox + Math.cos(k) * .4, .5 + Math.random(), oz + Math.sin(k) * .4, Math.cos(k) * 1.6, R(.4), Math.sin(k) * 1.6, pick(C), .8, 0, .07) }
      else if (a.fx === 'build') { if (Math.floor(a.t / .3) !== Math.floor((a.t - dt) / .3)) for (let i = 0; i < 4; i++) spark(ox + R(.8), .3, oz + R(.8), R(1), 2.6, R(1), pick(C), .8, -8, .1) }
      else if (a.fx === 'purify') for (let i = 0; i < 2; i++) spark(ox + R(1.1), .1, oz + R(1.1), 0, 1.2 + Math.random(), 0, pick(C), .9, .5, .07);
      else { const k = a.t * 9; spark(ox + Math.cos(k) * .8, .8 + Math.sin(a.t * 5) * .3, oz + Math.sin(k) * .8, 0, .4, 0, pick(C), .6, 0, .07) } }
    if (m && !a.swap) { const sh = a.fx === 'smash' ? .06 : a.fx === 'fire' ? .025 : .012; m.position.x = ox + Math.sin(a.t * 60) * sh; m.rotation.z = Math.sin(a.t * 37) * sh * .6 }
    if (!a.swap && a.t >= USE_T) { a.swap = true; refresh(); for (let i = 0; i < 16; i++) { const k = i / 16 * 6.3; spark(ox + Math.cos(k) * .5, .3, oz + Math.sin(k) * .5, Math.cos(k) * 2.2, .8 + Math.random(), Math.sin(k) * 2.2, i % 2 ? 0xffffff : 0xe8dcc0, .6, -2, .13) } }
    const n = objs.obs[a.o.id]; if (a.swap && n) { const u = Math.min(1, (a.t - USE_T) / .35), c1 = 1.70158; n.scale.setScalar(.3 + .7 * (1 + (c1 + 1) * (u - 1) ** 3 + c1 * (u - 1) ** 2)) } /* เด้งขึ้น (easeOutBack) */
    const [sx, sy] = scr(pos.x, 1.6 + Math.min(.5, a.t * .8), pos.y); a.el.style.left = sx + 44 + 'px'; a.el.style.top = sy + 'px'; a.el.style.opacity = a.t > END_T - .4 ? (END_T - a.t) / .4 : 1;
    if (a.t >= END_T) a.res() }
  // ---------- 🎬 คัตซีน (ผู้ออกแบบ 7 ธ.ค.): กล้องเลื่อนไปที่ของ · แถบดำบนล่าง + คำบรรยาย · ซ่อมเสร็จ = ของกลับมาทำงาน · เปิดทาง = กล้องเลื่อนไปตามทางที่เปิด ----------
  const camC = { x: 0, z: 0, y: 0, zm: 1, on: false, blend: false }, camF = { x: 0, z: 0, y: 0, zm: 1 }, waits = []; let cine = null, fixFx = null;
  const wait = t => new Promise(r => waits.push({ t, r }));
  const focus = (x, z, y = 0, zm = .7) => { Object.assign(camF, { x, z, y, zm }); camC.on = true };
  const ease = t => 1 - (1 - t) ** 3, back = u => { const c1 = 1.70158; return 1 + (c1 + 1) * (u - 1) ** 3 + c1 * (u - 1) ** 2 };
  function cineRun(fn) { if (cine) return cine; const wasF = frozen; frozen = true; path = null; goal = null; setDest(null);
    const el = document.createElement('div'); el.className = 'iCine'; el.innerHTML = '<i></i><i></i><p></p>'; ui.appendChild(el); requestAnimationFrame(() => el.classList.add('on')); hooks.onCine && hooks.onCine(true);
    const cap = t => { const p = el.querySelector('p'); p.textContent = t; p.classList.toggle('on', !!t) };
    return cine = (async () => { try { await fn(cap) } finally { cap(''); camC.on = false; camC.blend = true; el.classList.remove('on'); await wait(.7); el.remove(); frozen = wasF; grace = Math.max(grace, 1.5); campLock = Math.max(campLock, 1); cine = null; hooks.onCine && hooks.onCine(false) } })() }
  function camTick(dt) { for (let i = waits.length - 1; i >= 0; i--) if ((waits[i].t -= dt) <= 0) { waits[i].r(); waits.splice(i, 1) }
    const t = camC.on ? camF : { x: pos.x, z: pos.y, y: 0, zm: zoom }; if (!camC.on && !camC.blend) { Object.assign(camC, { x: t.x, z: t.z, y: t.y, zm: t.zm }); return }
    const k = 1 - Math.exp(-dt * 2.6); for (const q of ['x', 'z', 'y', 'zm']) camC[q] += (t[q] - camC[q]) * k; if (!camC.on && Math.hypot(t.x - camC.x, t.z - camC.z) + Math.abs(t.zm - camC.zm) < .03) camC.blend = false }
  /* ของที่ซ่อมแล้วขยับ: กังหันหมุน · ต้นกล้า/ทานตะวันแกว่ง · ควันลอย · น้ำไหล */
  function moveTick(T) { for (const m of Object.values(objs.fix)) { const v = m.userData.mv; if (!v) continue; const o = v.o;
      if (v.kind === 'spin') o.rotation.z = -T * 1.6;
      else if (v.kind === 'sway') { o.rotation.z = Math.sin(T * 1.3 + v.sd) * .06; o.rotation.x = Math.sin(T * .9 + v.sd) * .03 }
      else if (v.kind === 'smoke') { const u = (T * .4 + v.sd * .1) % 1; o.position.set(v.at[0] + u * .2, v.at[1] + u * .9, v.at[2]); o.scale.setScalar((.5 + u) * (u < .8 ? 1 : (1 - u) / .2)) }
      else if (v.kind === 'ring') { if (!v.lift) o.position.y = v.at[1] + Math.sin(T * 1.1) * .25; o.rotation.y = T * .6; o.rotation.z = Math.sin(T * .7) * .08 }
      else if (v.kind === 'orbit') { o.rotation.y = T * .8 + v.sd; o.position.y = v.at[1] + Math.sin(T * 1.6 + v.sd) * .12 }
      else if (v.kind === 'bob') { o.position.y = v.at[1] + Math.sin(T * 1.4 + v.sd) * .08; o.rotation.y = Math.sin(T * .5 + v.sd) * .08 }
      else if (v.kind === 'lift') o.position.y = v.at[1] + (1 - Math.cos(T * .55 + v.sd)) / 2 * (v.h || 3); /* 🧺 ลิฟต์ตะกร้าขึ้นลง */
      else if (v.kind === 'drip') o.position.set(v.at[0] + ((T * 1.4) % 1) * .03, v.at[1] - ((T * 1.4) % 1) * .17, v.at[2]) } }
  /* 🔨 ซ่อมเสร็จ: กล้องไปที่จุดซ่อม → ช่างทำงาน (ไม้/หินกระเด็น · สั่น) → ฝุ่นฟุ้ง → ของใหม่เด้งขึ้น + ประกาย → ทำงานได้ + คำบรรยาย */
  function fixAnim(id) { const q = ((I.village || {}).spots || []).find(v => v.id === id); if (!q) return Promise.resolve(); const A = REPAIR_ART[q.art], [x, z] = q.at, y = this_h(x, z);
    return cineRun(async cap => { focus(x, z + .4, y + .5, .6); cap(`${q.ic} กำลังซ่อม${q.t}…`); await wait(1.1);
      fixFx = { x, z, y, t: 0, m: objs.fix[id] }; await wait(1.5); fixFx = null; refresh(); const n = objs.fix[id], s0 = q.s || 1;
      for (let i = 0; i < 26; i++) { const k = i / 26 * 6.283; spark(x + Math.cos(k) * .6, y + .3, z + Math.sin(k) * .6, Math.cos(k) * 2.6, 1 + Math.random() * 1.5, Math.sin(k) * 2.6, i % 3 ? 0xffffff : 0xe8dcc0, .7, -2, .14) }
      for (let i = 0; i < 18; i++) spark(x + R(.8), y + 1 + Math.random(), z + R(.8), R(1.2), 2 + Math.random() * 2, R(1.2), pick([0xffd84a, 0xfff2a0, 0xff9ad0, 0x9af07a]), 1.4, -3, .08);
      const folk = objs.folk.filter(f => f.need === id && f.m.visible); let u = 0; while (u < 1) { await wait(.016); u = Math.min(1, u + .016 / .45); if (n) n.scale.setScalar(s0 * (.2 + .8 * back(u))); for (const f of folk) f.m.scale.setScalar(SZ * back(u)) }
      cap(`${q.ic} ${A.done || q.t + ' ซ่อมเสร็จ!'}`); focus(x, z + .4, y + .7, .72); await wait(2.6) }) }
  function fixTick(dt) { const f = fixFx; if (!f) return; f.t += dt; const m = f.m; if (m) { m.position.x = f.x + Math.sin(f.t * 55) * .04; m.rotation.z = Math.sin(f.t * 31) * .02 }
    if (Math.floor(f.t / .22) !== Math.floor((f.t - dt) / .22)) for (let i = 0; i < 6; i++) spark(f.x + R(.7), f.y + .5 + Math.random() * .6, f.z + R(.7), R(2), 2 + Math.random() * 2, R(2), pick([0xb07a44, 0x8a5a30, 0x9e9a90, 0xc8bfa8]), .9, -9, .07 + Math.random() * .06) }
  /* ⛩️ ฉากจบเกาะ (ผู้ออกแบบ 6 ธ.ค.): ศาลพังสั่น → ลูกแก้ววิญญาณลอยขึ้นกลับที่ → แสงระเบิด → แสงทั้งเกาะสว่างวาบ → กล้องกวาดรอบทะเลสาบ · onSwap = บันทึกว่าซ่อมแล้ว */
  function finaleCine(onSwap) { const F = I.finale; if (!F) return Promise.resolve(); const [x, z] = F.at, y = this_h(x, z), k = F.s || 1, C = F.caps || []; const FC = F.fx || [0x9af0ff, 0xffffff, 0xfff2a0, 0xffc8e8]; /* สีประกาย (เกาะ 4 = ไฟ) */
    const bl = objs.node[F.n] && objs.node[F.n].lead; if (bl) bl.visible = false; /* บอสหลบระหว่างฉากจบ (refresh คืนให้) */
    return cineRun(async cap => { focus(x, z + 1, y + 1, .62); cap(C[0] || ''); await wait(1.2);
      fixFx = { x, z, y, t: 0, m: objs.fix[F.id] }; await wait(1.4); fixFx = null; onSwap && onSwap(); refresh();
      const m = objs.fix[F.id], v = m && m.userData.mv; if (v) v.lift = 1; for (const g of (m && m.userData.gl) || []) g.m.visible = false;
      for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; spark(x + Math.cos(a) * 1.4, y + .4, z + Math.sin(a) * 1.4, Math.cos(a) * 3, 1 + Math.random() * 2, Math.sin(a) * 3, i % 3 ? FC[0] : FC[1], .9, -2, .14) }
      const top = v ? v.at[1] : 9; /* ความสูงลูกแก้ว/หัวใจ (หน่วยโมเดล) */ let u = 0; while (u < 1) { await wait(.016); u = Math.min(1, u + .016 / 2.2); if (m) m.scale.setScalar(k * (.3 + .7 * back(Math.min(1, u * 2)))); if (v) v.o.position.y = 1.2 + (v.at[1] - 1.2) * ease(u);
        focus(x, z + 1, y + 1 + 2.6 * ease(u), .62 + .2 * u); if (Math.random() < .5) spark(x + R(.4), y + (1.2 + (top - 1.2) * ease(u)) * k, z + R(.4), R(.6), -1, R(.6), pick(FC.slice(0, 3)), .8, 0, .1) }
      if (v) v.lift = 0; for (const g of (m && m.userData.gl) || []) g.m.visible = true;
      for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, b = Math.random() * 3.14; spark(x, y + top * k, z, Math.cos(a) * Math.sin(b) * 5, Math.cos(b) * 5, Math.sin(a) * Math.sin(b) * 5, pick(FC), 1.6, -1.5, .16) }
      cap(C[1] || ''); flare = 1; await wait(2.2);
      if (F.pan) { cap(C[2] || ''); for (const [px, pz, py, zm, t] of F.pan) { focus(px, pz, py, zm); await wait(t || 2) } focus(x, z + 1, y + 2.5, .8); await wait(1.4); return } /* กล้องกวาดตามจุดที่กำหนด (เกาะ 3: ยอดต้นไม้โลก → หมู่บ้าน) */
      const L = I.lake || [x, z, 6, 6]; focus(L[0] - L[2] * .7, L[1] + L[3] * .5, 0, .95); cap(C[2] || ''); await wait(2.2); focus(L[0] + L[2] * .7, L[1] + L[3] * .3, 0, .95); await wait(2); focus(x, z + 1, y + 2.5, .8); await wait(1.4) }) }
  let flare = 0;
  /* 👉 คัตซีนชี้จุด (ผู้ออกแบบ 7 ธ.ค.): เดินเข้าใกล้จุดซ่อม/อุปสรรคครั้งแรก → กล้องหันไปที่จุดนั้น · ลูกศรเด้งชี้ · คำบอก */
  function hintCine(x, z, txt) { const y = this_h(x, z);
    return cineRun(async cap => { focus(x, z + 1, y, .72); cap(txt); const a = document.createElement('div'); a.className = 'iArrow'; ui.appendChild(a);
      try { const t0 = performance.now(); let t = 0; while (t < 2.8) { await wait(.016); t = (performance.now() - t0) / 1e3; const [px, py] = scr(x, y + 2.6 + Math.abs(Math.sin(t * 4.5)) * .5, z); a.style.left = px + 'px'; a.style.top = py + 'px' } } finally { a.remove() } }) }
  /* 🚪 เปิดทางแล้ว: กล้องเลื่อนจากอุปสรรคไปตามทางสู่ด่านถัดไป · ประกายนำทาง */
  function openCine(id) { const o = I.obs.find(q => q.id === id); if (!o || !o.to || !I.nodes[o.to]) return Promise.resolve(); const [ox, oz] = o.at, [nx, nz] = I.nodes[o.to], d = Math.hypot(nx - ox, nz - oz) || 1, L = Math.min(d, 7), ux = (nx - ox) / d, uz = (nz - oz) / d;
    return cineRun(async cap => { focus(ox, oz, 0, .7); cap(`${o.ic} ${o.t} เปิดแล้ว!`); await wait(1);
      for (let i = 0; i <= 12; i++) { const t = i / 12, px = ox + ux * L * t, pz = oz + uz * L * t; setTimeout(() => { spark(px, .25, pz, 0, 1.4, 0, 0xfff2a0, 1.1, 0, .1); spark(px + R(.3), .15, pz + R(.3), 0, .9, 0, 0xffd84a, .9, 0, .07) }, i * 90) }
      focus(ox + ux * L, oz + uz * L, 0, .85); cap(`ไปต่อได้แล้ว → ด่าน ${o.to}`); await wait(2) }) }
  // อุปสรรค/หีบ เปลี่ยนสถานะ → สร้างโมเดลใหม่ · ป้ายจุดด่านตามสถานะ
  /* อุปสรรคที่ไม่ได้กำหนดมุม: หันตามทาง (แกน z ของโมเดล = แนวทางเดิน) */
  const segRot = ([x, z]) => { let best = null, bd = 1e9; for (const [a, b] of cfg.grid.segs) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < bd) { bd = d; best = Math.atan2(dx, dz) } } return best || 0 };
  function refresh() {
    for (const o of I.obs) { const open = cfg.isOpen(o.id); if (objs.obs[o.id] && objs.obs[o.id].userData.open === open) continue; if (objs.obs[o.id]) world.remove(objs.obs[o.id]);
      const A = OBS_ART[o.id] || OBS_ART.boulder, m = mdl((open ? A.open : A.shut)(), 0); m.position.set(o.at[0], 0, o.at[1]); m.rotation.y = OBS_ROT[o.id] ?? segRot(o.at); m.userData.open = open; world.add(m); objs.obs[o.id] = m }
    /* 🏘️ หมู่บ้าน: จุดซ่อม พัง/ซ่อมแล้ว · ชาวบ้านโผล่ตามที่ซ่อม */
    const V = I.village; if (V) { for (const q of [...V.spots, ...(I.finale ? [I.finale] : [])]) { const ok = q === I.finale ? !!(cfg.finDone && cfg.finDone()) : !!(cfg.fixed && cfg.fixed(q.id)); if (objs.fix[q.id] && objs.fix[q.id].userData.ok === ok) continue; if (objs.fix[q.id]) { world.remove(objs.fix[q.id]); for (const g of objs.fix[q.id].userData.gl || []) { world.remove(g.m); glows.splice(glows.indexOf(g), 1) } }
        const A = REPAIR_ART[q.art], m = mdl((ok ? A.fixed : A.broken)(), .35); m.scale.setScalar(q.s || 1); m.position.set(q.at[0], this_h(...q.at) - .02, q.at[1]); m.rotation.y = q.ry || 0; m.userData.ok = ok;
        if (ok && A.move) { const mv = A.move(), o = mdl(mv.parts, 0); o.position.set(...mv.at); if (mv.core) o.add(new THREE.Mesh(new THREE.SphereGeometry(mv.core[0], 20, 14), fogify(new THREE.MeshBasicMaterial({ color: mv.core[1] })))); /* แกนเรืองแสง (ไม่โดนเงา) */ m.add(o); m.userData.mv = { o, kind: mv.kind, at: mv.at, h: mv.h, sd: q.at[0] } } if (ok && A.glow) { const c = Math.cos(q.ry || 0), n = Math.sin(q.ry || 0), k = q.s || 1, y0 = m.position.y; m.userData.gl = A.glow().map(([gx, gy, gz, col, r]) => addGlow(q.at[0] + (gx * c + gz * n) * k, y0 + gy * k, q.at[1] + (-gx * n + gz * c) * k, col, r * k, 1)) } /* ✨ แสงเรืองของจุดที่ซ่อมแล้ว (ซ่อนในหมอกเหมือนแสงอื่น) */
        world.add(m); objs.fix[q.id] = m }
      if (!objs.folk.length) for (const [x, z, look, ry, need] of V.folk) { const m = mdl(villager(look), .3); m.scale.setScalar(SZ); m.position.set(x, this_h(x, z), z); m.rotation.y = ry; world.add(m); objs.folk.push({ m, need }) }
      for (const f of objs.folk) f.m.visible = !f.need || !!(cfg.fixed && cfg.fixed(f.need)) }
    for (const G of cfg.gather || []) if (objs.gat[G.id]) objs.gat[G.id].visible = !cfg.gotGat(G.id);
    for (const ch of I.chests) { const op = cfg.chestOpen(ch.id); if (objs.chest[ch.id] && objs.chest[ch.id].userData.open === op) continue; if (objs.chest[ch.id]) world.remove(objs.chest[ch.id]);
      const m = mdl(chestParts(op), .35); m.position.set(ch.at[0], 0, ch.at[1]); m.userData.open = op; world.add(m); objs.chest[ch.id] = m }
    for (const n of Object.keys(I.nodes)) { const st = cfg.nodeState(+n), el = labels.get('n' + n).el, C = objs.node[n], done = st.cls.includes('done'); el.className = 'iNode ' + st.cls; el.innerHTML = st.html; C.gone = !!st.gone; C.done = done; C.o.visible = !C.gone; if (C.lead) C.lead.visible = !C.gone; C.won.visible = done && !C.gone } /* ⛺ 3★ สัปดาห์นี้ = แคมป์หาย · ผ่านแล้ว = ธงเขียว หัวหน้ายังอยู่ (แตะ = สู้ซ้ำ) */
  }
  function fogSync() { const g = cfg.grid; for (let i = 0; i < g.W * g.H; i++) { const v = cfg.seen(i) ? 255 : 0; fogData[i * 4] = fogData[i * 4 + 1] = fogData[i * 4 + 2] = v; fogData[i * 4 + 3] = 255 } fogTex.needsUpdate = true }
  function label(key, cls, x, z, y, html = '') { const el = document.createElement('div'); el.className = cls; el.innerHTML = html; ui.appendChild(el); labels.set(key, { el, x, z, y }) }

  // ---------- แตะ / ซูม ----------
  const rel = e => { const r = overlay.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
  let pinch = null, down = null; const pts = new Map(), ZMIN = .6, ZMAX = 1.6, two = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) };
  canvas.addEventListener('pointerdown', e => { if (!active) return; const p = rel(e); pts.set(e.pointerId, p); if (pts.size >= 2) { down = null; pinch = { d0: Math.max(20, two()), z0: zoom }; return } down = { p, id: e.pointerId } });
  canvas.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, rel(e)); if (pinch && pts.size >= 2) zoom = Math.max(ZMIN, Math.min(ZMAX, pinch.z0 * pinch.d0 / Math.max(20, two()))) });
  const ptUp = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!down || down.id !== e.pointerId) return; const p = rel(e); if (e.type === 'pointerup' && Math.hypot(p[0] - down.p[0], p[1] - down.p[1]) < 14) tap(...down.p); down = null };
  addEventListener('pointerup', ptUp); addEventListener('pointercancel', ptUp);
  canvas.addEventListener('wheel', e => { if (active) zoom = Math.max(ZMIN, Math.min(ZMAX, zoom * (e.deltaY > 0 ? 1.1 : .9))) }, { passive: true });
  const mark = model(THREE, [P('cone', [.42, .5, .42], [0, .25, 0], 0xffc83a, { r: [Math.PI, 0, 0] }), P('cyl', [.18, .34, .18], [0, .66, 0], 0xffc83a)], { shadow: 0 }); mark.visible = false; scene.add(mark);
  const setDest = p => { mark.visible = !!p; if (p) mark.position.set(p[0], .2, p[1]) };
  const ray = new THREE.Raycaster(), GP = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), v3 = new THREE.Vector3();
  function scr(x, y, z) { v3.set(x, y, z).project(cam); const r = canvas.getBoundingClientRect(), o = overlay.getBoundingClientRect(); return [(v3.x + 1) / 2 * r.width + r.left - o.left, (1 - v3.y) / 2 * r.height + r.top - o.top] }
  function groundPt(x, y) { const r = canvas.getBoundingClientRect(), o = overlay.getBoundingClientRect(); ray.setFromCamera({ x: (x + o.left - r.left) / r.width * 2 - 1, y: -((y + o.top - r.top) / r.height * 2 - 1) }, cam); return ray.ray.intersectPlane(GP, hit) ? [hit.x, hit.z] : null }
  // ของที่แตะได้ (เห็นแล้วเท่านั้น): จุดด่าน · อุปสรรคที่ยังปิด · หีบที่ยังไม่เปิด
  const targets = () => [...Object.entries(I.nodes).filter(([n]) => !(objs.node[n] && objs.node[n].gone)).map(([n, p]) => ({ t: 'node', n: +n, p, y: .5 })), ...I.obs.filter(o => !cfg.isOpen(o.id)).map(o => ({ t: 'obs', id: o.id, p: o.at, y: 1 })), ...(cfg.gather || []).filter(G => !cfg.gotGat(G.id) && cfg.seenAt(G.x, G.z)).map(G => ({ t: 'gat', id: G.id, p: [G.x, G.z], y: .4 })), ...I.chests.filter(c => !cfg.chestOpen(c.id)).map(c => ({ t: 'chest', id: c.id, p: c.at, y: .4 })), ...((I.village || {}).spots || []).filter(q => !cfg.fixed(q.id)).map(q => ({ t: 'fix', id: q.id, p: q.at, y: 1 }))].filter(q => cfg.seenAt(...q.p));
  function tap(x, y) {
    if (frozen) return; let best = null, bd = 46; for (const q of targets()) { const [a, b] = scr(q.p[0], q.y, q.p[1]), d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; best = q } }
    if (best) return goTo(best);
    const g = groundPt(x, y); if (!g) return; const r = cfg.near(g, [pos.x, pos.y]); if (!r || r.d > 2.5) return hooks.onFar && hooks.onFar(); walk([r.x, r.z], null);
  }
  function goTo(q) { const r = cfg.near(q.p, [pos.x, pos.y]); if (!r || r.d > (q.t === 'obs' ? 2.4 : q.t === 'fix' ? 4 : 1.7)) return hooks.onFar && hooks.onFar(q); if (Math.hypot(r.x - pos.x, r.z - pos.y) < .6) { face = Math.atan2(q.p[0] - pos.x, q.p[1] - pos.y); return hooks.onArrive(q) } walk([r.x, r.z], q) }
  // เดินตามทาง: หาทางบนตาราง แล้วตัดจุดที่มองเห็นกันได้ออก (เดินเฉียงเนียน)
  function walk(to, q) { const r = cfg.route([pos.x, pos.y], to); if (!r) return; const sm = [r[0]]; let i = 0; while (i < r.length - 1) { let j = r.length - 1; while (j > i + 1 && !cfg.los(r[i], r[j])) j--; sm.push(r[j]); i = j }
    sm.shift(); sm[sm.length - 1] = to; path = sm; goal = q; setDest(q ? null : to); hooks.onWalk && hooks.onWalk() }

  // ---------- เดิน / กล้อง ----------
  function update(dt) {
    if (!I) return; const T = performance.now() / 1000; let moving = false;
    if (path && !path.length) path = null; /* ทางว่าง (แตะจุดที่ยืนอยู่) */
    if (path && !frozen && !anim) { const [tx, tz] = path[0], dx = tx - pos.x, dz = tz - pos.y, l = Math.hypot(dx, dz), st = Math.min(l, SPEED * dt);
      if (l < .05) { path.shift(); if (!path.length) { path = null; setDest(null); if (goal) { const q = goal; goal = null; face = Math.atan2(q.p[0] - pos.x, q.p[1] - pos.y); hooks.onArrive(q) } } }
      else { pos.x += dx / l * st; pos.y += dz / l * st; walked += st; face = Math.atan2(dx, dz); moving = true } }
    sp += ((moving ? 1 : 0) - sp) * Math.min(1, dt * 8);
    farmer.yawT = face; farmer.root.position.set(pos.x, 0, pos.y); animFarmer(farmer, sp, dt, { work: !!anim && !anim.swap && !['key', 'rope'].includes(anim.fx) }); dust.update(dt, pos.x, pos.y, sp);
    if (pet) { const bx = pos.x - Math.sin(face) * 1, bz = pos.y - Math.cos(face) * 1, dx = bx - petP.x, dz = bz - petP.y, l = Math.hypot(dx, dz); if (l > .15) { petP.x += dx * Math.min(1, dt * 3); petP.y += dz * Math.min(1, dt * 3); pet.rotation.y = Math.atan2(dx, dz) } pet.position.set(petP.x, Math.abs(Math.sin(T * 9)) * .06 * Math.min(1, l), petP.y) }
    if (anim) animTick(dt); sparkTick(dt); mobTick(dt, T); fixTick(dt); moveTick(T); camTick(dt); glowTick(T);
    if (mark.visible) mark.position.y = .12 + Math.abs(Math.sin(T * 5)) * .3;
    /* ⛺ เดินเข้ารัศมีแคมป์ที่ยังไม่ผ่าน = สู้ · จำจุดปลอดภัยล่าสุด (หนี/แพ้ = ถอยกลับไปที่นั่น) */
    if (!frozen && !anim && cfg.camp) { let inC = null, nearC = false; for (const [n, C] of Object.entries(objs.node)) { if (!C.lead || !C.lead.visible) continue; const d = Math.hypot(C.x - pos.x, C.z - pos.y); if (!C.done) { if (d < CAMP_R + .9) nearC = true; if (d < CAMP_R && !inC) inC = +n }
        C.lead.position.y = Math.abs(Math.sin(T * 2.2 + n)) * .05; if (d < 6) C.lead.rotation.y = Math.atan2(pos.x - C.x, pos.y - C.z) }
      if (!nearC) safe.set(pos.x, pos.y); if (inC && campLock <= 0) { campLock = 99; path = null; goal = null; setDest(null); hooks.onCamp && hooks.onCamp(inC) } }
    campLock = Math.max(0, campLock - dt);
    if (moving && T - lastStep > .15) { lastStep = T; if (hooks.onStep(pos.x, pos.y)) fogSync() }
  }
  function drawUi() { const W = overlay.clientWidth, H = overlay.clientHeight;
    for (const [k, L] of labels) { const t = k[0], show = cfg.seenAt(L.x, L.z) && (t === 'n' ? !objs.node[k.slice(1)].gone : (t === 'o' ? !cfg.isOpen(k.slice(1)) : t === 'f' ? !cfg.fixed(k.slice(1)) : t === 'g' ? !cfg.gotGat(k.slice(1)) : !cfg.chestOpen(k.slice(1)))); if (!show) { L.el.style.display = 'none'; continue }
      const [a, b] = scr(L.x, L.y, L.z); if (a < -40 || b < -40 || a > W + 40 || b > H + 40) { L.el.style.display = 'none'; continue } L.el.style.display = ''; if (t === 'f') L.el.classList.toggle('go', !!(cfg.fixReady && cfg.fixReady(k.slice(1)))); L.el.style.left = a + 'px'; L.el.style.top = b + 'px' } }
  function render() { cam.position.set(camC.x, camC.y + 10 * camC.zm, camC.z + 9 * camC.zm); cam.lookAt(camC.x, camC.y, camC.z - .2); renderer.render(scene, cam); if (active) drawUi() }
  // แผนที่ (เล็ก/ใหญ่): ทางที่เปิดแล้ว · จุดด่าน · ตัวเรา
  function drawMap(cv, big) { const g = cfg.grid, k = cv.width / Math.max(g.W, g.H), c = cv.getContext('2d'), ox = (cv.width - g.W * k) / 2, oy = (cv.height - g.H * k) / 2;
    c.fillStyle = '#1e2232'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#2e3a48'; c.fillRect(ox, oy, g.W * k, g.H * k);
    for (let i = 0; i < g.W * g.H; i++) { if (!cfg.seen(i)) continue; c.fillStyle = g.walk[i] ? ((THEMES[I.theme] || {}).map || ['#d8b078'])[0] : ((THEMES[I.theme] || {}).map || [, '#5a9a4a'])[1]; c.fillRect(ox + (i % g.W) * k, oy + Math.floor(i / g.W) * k, k + .5, k + .5) }
    const P2 = (x, z) => [ox + (x + I.hx) * k, oy + (z + I.hz) * k];
    for (const [n, p] of Object.entries(I.nodes)) { if (!cfg.seenAt(...p) || (objs.node[n] && objs.node[n].gone)) continue; const [a, b] = P2(...p), st = cfg.nodeState(+n); c.fillStyle = st.cls.includes('done') ? '#ffd24a' : st.cls.includes('cur') ? '#ff6a4a' : '#fffdf5'; c.beginPath(); c.arc(a, b, big ? 9 : 4, 0, 7); c.fill();
      if (big) { c.fillStyle = '#3a3020'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(+n === 10 ? '👑' : n, a, b + .5) } }
    if (big) for (const o of I.obs) { if (cfg.isOpen(o.id) || !cfg.seenAt(...o.at)) continue; const [a, b] = P2(...o.at); c.font = '13px sans-serif'; c.textAlign = 'center'; c.fillText(o.ic, a, b) }
    const [a, b] = P2(pos.x, pos.y); c.fillStyle = '#fff'; c.strokeStyle = '#e8503a'; c.lineWidth = 2; c.beginPath(); c.arc(a, b, big ? 6 : 3.5, 0, 7); c.fill(); c.stroke() }
  return {
    start, update, render, refresh, useAnim, fixAnim, openCine, finaleCine, hint: hintCine, get goal() { return goal }, get cine() { return !!cine },
    /* 🗺️ ภาพเกาะทั้งเกาะ (แผนที่โลก · ผู้ออกแบบ 7 ธ.ค.): มุมสูงเอียง · พื้นหลังโปร่งใส (start(..., { snap: 1 })) */
    snapshot(w, h) { const c2 = new THREE.PerspectiveCamera(34, w / h, .1, 300); c2.position.set(0, 52, 34); c2.lookAt(0, 0, 1.5); mark.visible = false; renderer.render(scene, c2) }, get animating() { return !!anim }, fogSync, scr, drawMap,
    resize: (w, h) => { cam.aspect = w / h; cam.fov = w / h < .7 ? 50 : 45; cam.updateProjectionMatrix() },
    setActive: b => { active = b; ui.style.display = b ? '' : 'none'; if (!b) { down = null; pts.clear(); pinch = null } },
    freeze: b => { frozen = b; if (b) { path = null; goal = null; setDest(null) } },
    gatherFx(id) { const m = objs.gat[id]; if (!m) return; m.visible = false; const G = cfg.gather.find(q => q.id === id); for (let i = 0; i < 14; i++) spark(G.x, .4, G.z, R(1.6), 2.5 + Math.random() * 2, R(1.6), pick([0xffe08a, 0xfff6c0, 0x9ae86a, 0xffb0d0]), .8) },
    pop(x, z, t) { const [a, b] = scr(x, 1.4, z), d = document.createElement('div'); d.className = 'exPop'; d.textContent = t; d.style.left = a + 'px'; d.style.top = b + 'px'; ui.appendChild(d); setTimeout(() => d.remove(), 1200) },
    get pos() { return [pos.x, pos.y] }, get walked() { return walked }, get busy() { return !!path }, tap, goTo, targets, backOff: () => { pos.copy(safe); petP.set(safe.x - .6, safe.y + .5); path = null; goal = null; setDest(null); campLock = 1.2 }, campLock: t => { campLock = t }, mobs: () => mobs.map(m => ({ ...m.q, x: m.x, z: m.z, vis: m.o.visible })),
    setMobs: list => { cfg.mobs = list; spawnMobs() }, scr: (x, y, z) => { const [a, b] = scr(x, y, z), o = overlay.getBoundingClientRect(); return [a + o.left, b + o.top] }, removeMob: id => { const i = mobs.findIndex(m => m.q.id === id); if (i >= 0) { world.remove(mobs[i].o); mobs.splice(i, 1) } }, grace: t => { grace = t }, tp: (x, z) => { pos.set(x, z); petP.set(x - .8, z + .6); path = null },
  };
}
