// ทดสอบ ⚡ พลังงาน: node tools/test/energy.mjs
import * as E from '../../src/energy/logic.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
const t0 = 1e12, s = { food: { kibble: 2, cake: 1 } };
ok(E.val(s, t0) === 100, 'เริ่มเต็ม 100');
ok(E.use(s, 30, t0) && E.val(s, t0) === 70 && !E.use(s, 71, t0), 'ใช้ 30 เหลือ 70 · ไม่พอ = ใช้ไม่ได้');
ok(E.val(s, t0 + 72e3 * 10) === 80, 'ฟื้น 1 หน่วยทุก 72 วิ (ปิดเกมก็ฟื้น)');
ok(E.val(s, t0 + 72e3 * 1000) === 100, 'ไม่เกิน 100');
const s2 = { food: {} }; E.use(s2, 60, t0); E.rest(s2, 72 * 5, 6, t0); ok(E.val(s2, t0) === 65, 'นอนเตียง ×6: 72×5 วิ = +25 เพิ่มจากปกติ (รวมฟื้นปกติที่นับตามเวลา)');
ok(E.restMul('bed') === 6 && E.restMul('sofa') === 3 && E.restMul('chair') === 2 && E.restMul('bench') === 2 && E.restPose('bed') === 'lie' && E.restPose('sofa') === 'sit' && !E.restMul('lamp'), 'ตัวคูณที่พัก');
ok(E.eat(s2, 'kibble', t0) === 0 && E.foodEn('kibble') === 5 && E.foodEn('cake') === 50, 'ไม่มีอาหาร = กินไม่ได้ · ขนมเม็ด 5 · เค้ก 50');
{ const s3 = { food: { kibble: 2, cake: 1 } }; E.use(s3, 30, t0); ok(E.eat(s3, 'cake', t0) === 30 && s3.food.cake === 0 && E.val(s3, t0) === 100, 'กินเค้ก: ฟื้นถึงเต็ม (ไม่เกิน)');
  ok(E.eat(s3, 'kibble', t0) === 0 && s3.food.kibble === 2, 'เต็มแล้วไม่กิน') }
ok(E.fullMin({ en: { v: 0, t: t0 } }, 1, t0) === 120 && E.fullMin({ en: { v: 0, t: t0 } }, 6, t0) === 20, '0 → เต็ม: ปกติ 120 นาที · เตียง 20 นาที');
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่าน'); process.exit(fail ? 1 : 0);
