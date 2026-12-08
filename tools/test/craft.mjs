// ทดสอบตรรกะโต๊ะช่าง: node tools/test/craft.mjs
import { staff } from './_pet.mjs';
import * as F from '../../src/farm/logic.js';
import * as C from '../../src/craft/logic.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
const s = F.newFarm('ทดสอบ', {}, Math.random); s.debris.splice(0); s.lv = 4; Object.assign(s.inv, { coin: 999, wood: 50, stone: 50, fiber: 10, carrot: 5, wheat: 5 }); s.food = {};
const spot = (() => { for (let x = -6; x < 6; x++) for (let z = -6; z < 6; z++) if (F.canPlace(s, 'shed', x, z, 0)) return [x, z] })();
const w = F.stores(s, 'shed')[0]; staff(s, w); ok(w && !F.place(s, 'shed', ...spot), 'v0.49 โรงงานและคลังมีหลังเดียว (สร้างเพิ่มไม่ได้)');
const t0 = Date.now() + 1e7; ok(C.enqueue(s, w.id, 'plank', t0) && s.inv.wood === 50 - 3, 'ทำไม้แผ่น = ใช้ไม้ 3');
ok(!C.enqueue(s, w.id, 'plank', t0) && C.WB_Q === 1, 'ทำทีละงาน (ผู้ออกแบบ 8 ธ.ค.): งานแรกยังไม่เสร็จ = เริ่มใหม่ไม่ได้');
ok(!C.enqueue(s, w.id, 'fruit', t0), 'ผลไม้รวมล็อก (กะหล่ำยังไม่ปลดล็อก)'); ok(C.recipeLock(s, 'cake'), 'เค้กล็อก (ฟักทอง)');
ok(!C.enqueue(s, w.id, 'kibble', t0) && s.inv.wheat === 5, 'โต๊ะช่างทำอาหารไม่ได้ (ย้ายไป 🛖 ยุ้ง)');

ok(C.ready(w, t0 + 119e3) === 0 && C.ready(w, t0 + 120e3) === 1, 'ครบเวลาแล้วพร้อมเก็บ');
const g = C.collect(s, w.id, t0 + 120e3); ok(g.plank === 1 && s.inv.plank === 1 && w.q.length === 0, 'เก็บของที่เสร็จ: ไม้แผ่น 1');
ok(C.enqueue(s, w.id, 'rope', t0 + 120e3, 2) && C.cancelRun(s, w.id, t0 + 150e3) && s.inv.fiber === 10 && w.q.length === 0, 'ยกเลิกงานที่กำลังทำ = คืนของทั้งหมด');
C.enqueue(s, w.id, 'rope', t0 + 200e3);
{ const st = s.inv.stone; ok(!F.store(s, w.id) && s.inv.stone === st && w.q.length === 1, 'โรงงานหลังเดียว = เก็บเข้าคลังของไม่ได้ (คิวอยู่ครบ)') }
{ const t = F.newFarm('x', {}, Math.random); t.lv = 3; t.inv.wood = 9; const h = F.stores(t, 'shed')[0]; ok(!C.enqueue(t, h.id, 'plank') && C.recipeLock(t, 'plank').lv === 4, 'แปรรูปปลดล็อก Lv 4') }
// 🛖 ยุ้ง / 🍳 ครัวในบ้าน (ผู้ออกแบบ 6 ธ.ค.): ทำอาหารทันที เลือกจำนวน
{ const at = (() => { for (let x = -6; x < 6; x++) for (let z = -6; z < 6; z++) if (F.canPlace(s, 'granary', x, z, 0)) return [x, z] })(); ok(!F.place(s, 'granary', ...at) && F.atMax(s, 'granary'), 'ยุ้งฟรีหลังเดียว (สร้างเพิ่มไม่ได้)');
  s.inv.wheat = 7; s.inv.carrot = 5; ok(C.maxCook(s, 'kibble') === 5 && C.maxCook(s, 'fruit') === 0, 'ทำได้สูงสุด = วัตถุดิบพอ (ขนมเม็ด 5 ชุด · ผลไม้รวมล็อก = 0)');
  ok(!C.cook(s, 'kibble', 6) && !C.cook(s, 'kibble', 0) && !C.cook(s, 'plank', 1), 'เกินที่มี / 0 / ไม่ใช่อาหาร = ทำไม่ได้');
  const g = C.cook(s, 'kibble', 4); ok(g.kibble === 12 && s.food.kibble === 12 && s.inv.wheat === 3 && s.inv.carrot === 1, 'ทำขนมเม็ด 4 ชุด = ได้ 12 ทันที · ใช้ข้าวสาลี 4 แครอท 4');
  s.inv.wheat = 5000; s.inv.carrot = 5000; ok(C.maxCook(s, 'kibble') === 20 && C.maxN(s, 'kibble') === 20, 'สูงสุด 20 ชุดต่อครั้ง') }
// เซฟเก่า: โต๊ะครัว → ยุ้ง (ที่เดิม) · คิวที่ค้างคืนของ
{ const t = F.newFarm('เก่า', {}, Math.random); t.debris.splice(0); const at = (() => { for (let x = -6; x < 6; x++) for (let z = -6; z < 6; z++) if (F.canPlace(t, 'granary', x, z, 0)) return [x, z] })();
  t.objs.push({ id: ++t.seq, k: 'kitchen', x: at[0], z: at[1], r: 0, q: [{ r: 'kibble', end: 1 }] }); t.store = { kitchen: 1 }; t.food = {};
  ok(F.migKitchen(t) === 2 && !t.objs.some(o => o.k === 'kitchen') && t.objs.some(o => o.k === 'granary' && o.x === at[0] && o.z === at[1]) && t.store.granary === 1 && !t.store.kitchen && t.food.kibble === 3, 'เซฟเก่า: โต๊ะครัว → ยุ้งที่เดิม · ในคลังของก็เปลี่ยน · ของที่ทำเสร็จเข้าคลัง');
  ok(F.migKitchen(t) === 0, 'ย้ายครั้งเดียว') }
{ const t = F.newFarm('ทดสอบ', {}, Math.random); t.debris.splice(0); t.lv = 7; Object.assign(t.inv, { coin: 999, plank: 8, brick: 6, rope: 4 });
  const at = (() => { for (let x = -6; x < 6; x++) for (let z = -6; z < 6; z++) if (F.canPlace(t, 'windmill', x, z, 0)) return [x, z] })(); ok(F.place(t, 'windmill', ...at, 0, 'mat') && t.inv.plank === 0 && t.inv.rope === 0 && t.inv.coin === 999, 'สร้างกังหันลมด้วยไม้แผ่น อิฐ เชือก (🎒 สร้าง = ไม่ใช้เหรียญ)');
  const o = t.objs.find(q => q.k === 'windmill'); ok(F.remove(t, o.id) && t.inv.plank === 8 && t.inv.coin === 999, 'รื้อคืนวัตถุดิบตามที่จ่าย');
  const p = F.decoCoin('windmill'); t.inv.coin = p; ok(F.place(t, 'windmill', ...at) && t.inv.coin === 0 && t.inv.plank === 8, `🛒 ร้าน = เหรียญล้วน ${p}🪙 ไม่ใช้วัตถุดิบ`);
  const o2 = t.objs.find(q => q.k === 'windmill'); ok(F.remove(t, o2.id) && t.inv.coin === p && t.inv.plank === 8, 'รื้อของจากร้าน = คืนเหรียญ ไม่ได้วัตถุดิบฟรี') }
{ const t = { lv: 15 }; ok(!C.recipeLock(t, 'salad') && C.recipeLock(t, 'soup').lv === 16 && C.recipeLock({ lv: 11 }, 'salad').lv === 12, 'สลัด Lv 12 · ซุป Lv 16 (ล็อกตามอาหาร)') }
// 🐟 อาหารจากปลา: ล็อกจนซ่อมท่าน้ำ · ปลาทุกเกรดใช้ได้ (หักเกรดต่ำก่อน) · นับ fcook
{ const t = F.newFarm('ปลา', {}, Math.random); t.lv = 3; t.inv.f_minnow = 1; t.inv.f_minnow_q2 = 2; t.inv.f_minnow_q1 = 1; t.food = {};
  ok(C.recipeLock(t, 'grill') && C.recipeLock(t, 'grill').fix === 'beach:pier' && C.maxCook(t, 'grill') === 0, 'ยังไม่ซ่อมท่าน้ำ = ทำอาหารปลาไม่ได้');
  t.beach = { fix: ['pier'] }; ok(!C.recipeLock(t, 'grill') && C.have(t, 'f_minnow') === 4 && C.maxCook(t, 'grill') === 2, 'ซ่อมแล้ว · ปลารวมทุกเกรด 4 ตัว = 2 ชุด');
  const g = C.cook(t, 'grill', 1); ok(g.grill === 2 && t.inv.f_minnow === 0 && t.inv.f_minnow_q1 === 0 && t.inv.f_minnow_q2 === 2 && t.stat.fcook === 1, 'หักเกรดต่ำก่อน · นับทำอาหารปลา');
  ok(C.recipeLock(t, 'sushi').lv === 6, 'ซูชิ Lv 6') }
// 🌱 ผู้ออกแบบ 8 ธ.ค.: แปลงขั้น 1 = แครอท · อัปแปลง = ปลดผักถัดไป (ไม่ล็อกเลเวลผู้เล่น · ไม่เร็วขึ้น) · ผักขั้นสูงให้พลังงานมากกว่า
{ const JB = await import('../../src/job/logic.js'); const { CROPS } = await import('../../src/data/farm.js'); const { FOODS } = await import('../../src/data/pets.js');
  const t = F.newFarm('แปลง', {}, Math.random); t.debris.splice(0); t.lv = 30; t.inv.coin = 99999; const fd = t.objs.find(o => o.k === 'field'); staff(t, fd); fd.q = []; delete fd.crop;
  const site = 'field:' + fd.id, t1 = Date.now() + 1e7;
  ok(!C.enqueue(t, fd.id, 'g_wheat', t1) && C.why(t, fd.id, 'g_wheat') === 'lock', 'แปลงขั้น 1 ปลูกข้าวสาลีไม่ได้ (แม้ Lv 30)');
  ok(JB.upCost(t, site).coin === CROPS.wheat.seed * 10 && JB.upgrade(t, site, t1) && JB.lvOf(t, site) === 1, 'อัปแปลง = 🪙 เมล็ดข้าวสาลี × 10');
  ok(JB.L(t, site).sp === 1, 'อัปแล้วไม่เร็วขึ้น');
  ok(C.enqueue(t, fd.id, 'g_wheat', t1) && fd.crop === 'wheat' && fd.n === 9, 'ขั้น 2 ปลูกข้าวสาลีได้ 9 ต้น');
  ok(CROPS.carrot.en === 1 && CROPS.wheat.en === 2 && CROPS.grape.en === 12, 'พลังงานผัก: แครอท 1 · ข้าวสาลี 2 · องุ่น 12');
  ok(FOODS.kibble.en >= 1 && FOODS.soup.en > FOODS.kibble.en, 'อาหารปรุงมีพลังงาน (ซุป > ขนมเม็ด)') }
// 📦 ผลิตได้แล้วทีละชุด · เก็บบางส่วน (ผู้ออกแบบ 8 ธ.ค.)
{ const t = F.newFarm('เก็บ', {}, Math.random); t.debris.splice(0); Object.assign(t.inv, { wood: 30 }); t.lv = 5; const sh = F.stores(t, 'shed')[0]; staff(t, sh); const t0 = Date.now();
  ok(C.enqueue(t, sh.id, 'plank', t0, 3), 'ไม้แผ่น ×3'); const j = sh.q[0], per = 120e3 / (j.sp || 1);
  ok(C.doneN(sh, t0 + per * 1.5) === 1 && C.madeOf(sh, t0 + per * 1.5).plank === 1, 'ผ่าน 1.5 ชุด = ผลิตได้ 1');
  const g = C.collectDone(t, sh.id, t0 + per * 1.5); ok(g.plank === 1 && t.inv.plank === 1 && sh.q[0].n === 2 && sh.q[0].paid.wood === 6, 'เก็บบางส่วน: ได้ 1 · เหลือ 2 ชุด · ค่าคืนเหลือ 6 ไม้');
  ok(C.doneN(sh, t0 + per * 2.2) === 1, 'หลังเก็บนับต่อจากชุดที่เหลือ'); const g2 = C.collectDone(t, sh.id, t0 + per * 3.1); ok(g2.plank === 2 && t.inv.plank === 3 && !sh.q.length, 'ครบแล้วเก็บหมด · ว่าง') }
// 🌱 v0.50.1 แปลงผลิตต่อเนื่อง ทีละต้น · เพดาน 100 ค้างในแปลง · ไม่เก็บ = หยุด
{ const JB = await import('../../src/job/logic.js'); const t = F.newFarm('เพดาน', {}, Math.random); t.debris.splice(0); const fd = t.objs.find(o => o.k === 'field'); staff(t, fd); fd.q = []; delete fd.crop; const c0 = t.inv.coin, t0 = Date.now();
  ok(C.enqueue(t, fd.id, 'g_carrot', t0) && t.inv.coin === c0 && fd.q[0].n === C.FIELD_CAP && C.FIELD_CAP === 100, 'ปลูกฟรี · งานเดียว 100 ต้น');
  const j = fd.q[0], per = 60e3 / 9 / (j.sp || 1);
  ok(C.doneN(fd, t0 + per * 9.5) === 9 && C.madeOf(fd, t0 + per * 9.5).carrot === 9 && F.stage(fd, t0 + per * 9.5) === 1, 'ผ่าน 9.5 ต้น = โต 9 · แปลงสุก');
  ok(C.doneN(fd, t0 + per * 500) === 100, 'นานแค่ไหนก็ค้างได้แค่ 100');
  const g = C.collect(t, fd.id, t0 + per * 9.5); const got = Object.entries(g).filter(([k]) => k.startsWith('carrot')).reduce((a, [, v]) => a + v, 0);
  ok(got === 9 && C.doneN(fd, t0 + per * 9.5) === 0 && fd.crop === 'carrot', 'เก็บ 9 · แปลงยังปลูกต่อ');
  ok(C.doneN(fd, t0 + per * 10.5) === 1, 'ผลิตต่อจากที่ว่าง');
  const tf = t0 + per * 300; ok(C.doneN(fd, tf) === 100, 'ปล่อยไว้ = เต็ม 100 แล้วหยุด'); const g2 = C.collect(t, fd.id, tf); ok(C.doneN(fd, tf) === 0 && C.doneN(fd, tf + per * 1.5) === 1, 'เก็บแล้วผลิตต่อจากตอนเก็บ');
  const st = C.cancelRun(t, fd.id, tf + per * 5.5); ok(st && !fd.q.length && !fd.crop, 'หยุดปลูก = เก็บที่โตแล้วก่อน · แปลงว่าง') }
// 📦 ความจุต่อรอบ (ผู้ออกแบบ 8 ธ.ค.): ขั้น 1 = 10 ชิ้น · สั่งเกินได้แค่เท่าความจุ
{ const t = F.newFarm('จุ', {}, Math.random); t.debris.splice(0); Object.assign(t.inv, { wood: 300 }); t.lv = 5; const sh = F.stores(t, 'shed')[0]; staff(t, sh);
  ok(C.capOf(t, sh) === 20 && C.capN(t, sh, 'plank') === 20 && C.maxN(t, 'plank', sh) === 20, 'โรงงานขั้น 1 ความจุ 20 ไม้แผ่น');
  ok(C.enqueue(t, sh.id, 'plank', Date.now(), 30) && sh.q[0].n === 20 && t.inv.wood === 300 - 60, 'สั่ง 30 = ได้แค่ 20 (ใช้ไม้ 60)') }
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่าน'); process.exit(fail ? 1 : 0);
