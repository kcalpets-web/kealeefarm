// v0.49 เอาพลังงานออก (ผู้ออกแบบ 7 ธ.ค.): เหลือที่นั่ง/นอนเล่น · node tools/test/energy.mjs
import * as E from '../../src/energy/logic.js';
import * as F from '../../src/farm/logic.js';
import * as BG from '../../src/bag/logic.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
ok(E.restMul('bench') > 0 && E.restMul('bed') > 0 && !E.restMul('lamp'), 'ม้านั่ง/เตียง นั่ง/นอนได้ · ของอื่นไม่ได้');
ok(E.restPose('bed') === 'lie' && E.restPose('sofa') === 'sit' && E.restSeat('bench') === .42, 'ท่านอน/นั่ง + ความสูงที่นั่ง');
ok(!E.use && !E.val && !E.eat && !('cost' in E.EN) && !('max' in E.EN), 'ไม่มีหลอด ⚡ / ค่าใช้ / กินเติม');
const s = F.newFarm('x', {}); ok(!s.en && !BG.usable('kibble') && !BG.use(s, 0), 'เซฟใหม่ไม่มี s.en · เป้กินไม่ได้');
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่าน'); process.exit(fail ? 1 : 0);
