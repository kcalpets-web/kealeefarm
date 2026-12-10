// 🌐 ใส่ชื่ออังกฤษทับ name/t ของข้อมูลทุกชุดตอนเปิดเกม (โหมดอังกฤษเท่านั้น) · ชื่อเดิมเก็บไว้ที่ .th (ภาพที่ผูกกับชื่อไทยใช้ .th)
// ต้อง import เป็นอันแรกใน main.js (ก่อนโมดูลที่จำชื่อไว้ตอนโหลด)
import { isEN } from './i18n.js';
import { NAMES } from './names.js';
import * as D1 from '../data/bag.js'; import * as D2 from '../data/battle.js'; import * as D3 from '../data/beach.js'; import * as D4 from '../data/catch.js';
import * as D5 from '../data/craft.js'; import * as D6 from '../data/energy.js'; import * as D7 from '../data/farm.js'; import * as D8 from '../data/gem.js';
import * as D9 from '../data/home.js'; import * as D10 from '../data/islands.js'; import * as D11 from '../data/jobs.js'; import * as D12 from '../data/mine.js';
import * as D13 from '../data/orders.js'; import * as D14 from '../data/pets.js'; import * as D15 from '../data/smelt.js'; import * as D16 from '../data/soil.js'; import * as D17 from '../data/stages.js';
export let applied = 0;
if (isEN) {
  const seen = new Set(), fix = o => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
    for (const f of ['name', 't']) { const v = o[f]; if (typeof v === 'string' && NAMES[v] != null) { if (f === 'name' && o.th == null) o.th = v; o[f] = NAMES[v]; applied++ } } };
  for (const M of [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17]) for (const v of Object.values(M)) {
    if (Array.isArray(v)) v.forEach(fix); else if (v && typeof v === 'object') for (const q of Object.values(v)) fix(q) }
  for (const k in D14.ELEM) if (NAMES[D14.ELEM[k]]) D14.ELEM[k] = NAMES[D14.ELEM[k]];
  for (const el in D2.SK_NAME) for (const t in D2.SK_NAME[el]) { const N = D2.SK_NAME[el][t]; if (NAMES[N[0]]) N[0] = NAMES[N[0]] }
}
