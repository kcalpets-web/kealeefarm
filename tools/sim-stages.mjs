// จำลองด่าน (ปรับสมดุล) · v0.60 ต่อสู้เรียลไทม์ (ออโต้) · node tools/sim-stages.mjs
// ต่อด่าน: เลเวลต่ำสุดที่ทีม 3 ตัว (ใบ/ไฟ/น้ำ ระดับ B) ชนะหัวหน้าด่าน ≥60% ภายในเวลา (ธรรมดา 3 นาที · ตัวคุม/บอส 4 นาที) · เวลากลาง · % หมดเวลา · เทียบ REC_LV
import * as BL from '../src/battle/logic.js';
import * as SL from '../src/stage/logic.js';
import { STAGES, REC_LV, batSec, mobOf, mobKinds } from '../src/data/stages.js';
const P = (sp, lv) => ({ id: sp, sp, rar: 'B', lv });
function run(team, foes, lim, N = 60) { let w = 0, cp = 0; const r = []; for (let i = 0; i < N; i++) { const B = BL.create(team.map((p, j) => BL.petUnit(p, j)), foes.map((e, j) => BL.foeUnit(e.k, e.lv, j, e)), { lim, auto: true }); BL.simulate(B, .1); if (B.over === 'win') { w++; r.push(B.t) } if (B.capped) cp++ } r.sort((a, b) => a - b); return { w: w * 100 / N | 0, cp: cp * 100 / N | 0, med: Math.round(r[r.length >> 1] || 0) } }
const minLv = (mk, foes, lim) => { for (let L = 1; L <= 30; L++) { const r = run(mk(L), foes, lim, 40); if (r.w >= 60) return [L, run(mk(L), foes, lim)] } return ['-', {}] };
const only = process.argv[2];
for (const [kid, list] of Object.entries(STAGES)) { if (only && kid !== only) continue; list.forEach((st, i) => {
  const n = i + 1, foes = SL.foes(kid, n), lim = batSec(!!st.g), [tl, tr] = minLv(L => [0, 1, 2].map(s => P(s, L)), foes, lim);
  const mob = mobKinds(st).map(k => k + ' ' + (tl === '-' ? '-' : run([0, 1, 2].map(s => P(s, tl)), [mobOf(st, k)], 180).w + '%')).join(' ');
  console.log(`${kid}-${String(n).padStart(2)} ${st.g ? (st.boss ? '👑' : '⚔️') : '  '} ทีม3 Lv ${String(tl).padStart(2)} (แนะนำ ${REC_LV[kid][i]}) ชนะ ${tr.w}% หมดเวลา ${tr.cp}% เวลา ${tr.med}/${lim} วิ · มอนสเตอร์ ${mob}`);
}) }
