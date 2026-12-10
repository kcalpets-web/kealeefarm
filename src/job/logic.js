// KEALEE FARM · 🐾 ตรรกะงานน้อง (ไม่มีภาพ · ตัวเลข src/data/jobs.js)
// s.jobs[site] = { pets: [id], lv, t (เวลาคิดล่าสุด), acc (เศษชิ้น), n (ชิ้นที่ค้าง ≤ เพดาน), got { key: n } }
// site: 'mill:<id สิ่งก่อสร้าง>' · 'mine' · 'fish' · tick = คิดย้อนหลังตามเวลาจริง · collect = เข้าคลัง (เต็ม = ค้างไว้)
import { JOB, PET_LV_BONUS, MINE_JOB, PET_EN } from '../data/jobs.js';
import { SPECIES } from '../data/pets.js';
import { QUAL, qKey } from '../data/farm.js';
import { ORES, oresOf, oreQMul, MINE } from '../data/mine.js';
import { FISH, RODS, RAR_ORDER, BOOK_GEM } from '../data/beach.js';
import { pay, canPay, roomFor, gainXp } from '../farm/logic.js';
import { rollOreQ } from '../mine/logic.js';

export const kindOf = site => site.split(':')[0];
export const J = site => JOB[kindOf(site)];
export function job(s, site) { s.jobs = s.jobs || {}; const j = s.jobs[site] || (s.jobs[site] = { pets: [], lv: 0, t: 0, acc: 0, n: 0, got: {} }); j.got = j.got || {}; return j }
export const has = (s, site) => !!(s.jobs && s.jobs[site]);
export const lvOf = (s, site) => has(s, site) ? s.jobs[site].lv || 0 : 0;
export const L = (s, site) => J(site).lvs[lvOf(s, site)];
export const slots = (s, site) => L(s, site).pets;
/* v0.51 งานละน้อง 1 ตัว (ผู้ออกแบบ 8 ธ.ค.) · เซฟเก่าที่มีเกิน = เรียกกลับ */
export function trim(s, site) { if (!has(s, site)) return 0; const j = s.jobs[site], n = slots(s, site); if (j.pets.length <= n) return 0; tick(s, site); const x = j.pets.length - n; j.pets = j.pets.slice(0, n); return x }
export const cap = (s, site) => L(s, site).cap;
/* น้องทำงานอยู่ที่ไหน (null = ว่าง) */
export const siteOf = (s, id) => { for (const [k, j] of Object.entries(s.jobs || {})) if (j.pets.includes(id)) return k; return null };
export const busy = (s, id) => !!siteOf(s, id);
/* ความเหมาะ: ธาตุ × เลเวล · tag 2 = เหมาะมาก · 1 = เหมาะ · 0 = ปกติ */
export const suitOf = (site, p) => J(site).suit[SPECIES[p.sp].el] || 1;
export const suitTag = (site, p) => { const v = suitOf(site, p); return v >= 1.5 ? 2 : v > 1 ? 1 : 0 };
export const mulOf = (site, p) => suitOf(site, p) * (1 + PET_LV_BONUS * ((p.lv || 1) - 1));
/* 🍲 พลังงาน: p.en (ไม่มี = เต็ม) · หมด = เหนื่อย (ไม่นับความเร็ว/ไม่ผลิต) */
export { PET_EN };
export const enOf = p => p.en == null ? PET_EN.max : p.en;
export const fresh = p => enOf(p) > 1e-6;
const drain = (list, ms) => { for (const p of list) { p.en = Math.max(0, enOf(p) - ms / PET_EN.ms); if (p.en < 1e-6) p.en = 0 } };
const exMs = list => Math.min(...list.map(p => enOf(p) * PET_EN.ms)); /* ms จนตัวแรกหมดแรง */
export const pets = (s, site) => has(s, site) ? s.jobs[site].pets.map(id => s.pets.find(p => p.id === id)).filter(Boolean) : [];
/* ชิ้นต่อชั่วโมง (ทุกตัวรวมกัน) */
export const perHour = (s, site, list = pets(s, site)) => list.filter(fresh).reduce((a, p) => a + mulOf(site, p), 0) * 3600 / J(site).sec;
/* 🏭 ที่ผลิต (JOB[k].st): site = '<ชนิด>:<id>' · ความเร็วคิว = รวมความเหมาะทุกตัว (0 = ไม่มีน้อง = ต่อคิวไม่ได้/หยุดรอ) */
export const isSt = site => !!(J(site) || {}).st;
export const siteOfObj = o => o.land ? o.k : o.k + ':' + o.id;
/* v0.53 ⛏️ เหมือง · 🎣 ท่าน้ำ = ที่ผลิตบนหาด (ไม่อยู่ใน s.objs) · ของเสมือน s.land[k] = { id: k, k, land: 1, q } */
export const landObj = (s, k) => { s.land = s.land || {}; const o = s.land[k] || (s.land[k] = { id: k, k, land: 1, q: [] }); o.q = o.q || []; return o };
export const speed = (s, site, list = pets(s, site)) => list.filter(fresh).reduce((a, p) => a + mulOf(site, p), 0) * (isSt(site) ? L(s, site).sp || 1 : 1);
/* ผู้ออกแบบ 8 ธ.ค.: ที่ผลิตน้อง 1 ตัว · เซฟเก่าที่มีหลายตัว = เก็บตัวที่เหมาะสุด ที่เหลือว่าง (เรียกหลังโหลดเซฟ) */
export function oneSt(s, now = Date.now()) { let n = 0; for (const [site, j] of Object.entries(s.jobs || {})) { if (!isSt(site) || j.pets.length <= 1) continue; advance(s, site, now); const sp0 = speed(s, site), best = pets(s, site).sort((a, b) => mulOf(site, b) - mulOf(site, a))[0]; j.pets = best ? [best.id] : []; retime(objOf(s, site), sp0, speed(s, site), now); n++ } return n }
const objOf = (s, site) => site.includes(':') ? (s.objs || []).find(o => o.id === +site.split(':')[1]) : JOB[site] && JOB[site].st ? landObj(s, site) : null;
/* น้องเปลี่ยน → เลื่อนเวลาเสร็จของคิวที่ยังไม่เสร็จ (ส่วนที่ทำไปแล้วเก็บไว้) · ความเร็ว 0 = หยุดรอ (j.left = งานที่เหลือ ms ที่ความเร็ว 1) */
export function retime(o, sp0, sp1, now = Date.now()) { if (!o || !o.q) return; let cur = now;
  for (const j of o.q) { if (j.end && j.end <= now) continue;
    const left = j.end ? (j.end - Math.max(now, j.st != null ? j.st : now)) * sp0 : j.left || 0;
    if (sp1 > 0) { j.st = cur; j.end = cur + left / sp1; j.sp = sp1; cur = j.end; delete j.left } else { j.left = left; delete j.end; delete j.st } } }
export const full = (s, site) => has(s, site) && s.jobs[site].n >= cap(s, site);

/* ---------- ผลิต ---------- */
function rollMine(lv, rnd) {
  if (rnd() < MINE_JOB.stone) return rnd() < MINE_JOB.coal ? 'coal' : 'stone';
  const band = rnd() < MINE_JOB.cur ? lv : Math.floor(rnd() * (lv + 1)), pool = oresOf(band).filter(k => k !== 'coal' || band === 0), k = pool[Math.floor(rnd() * pool.length) % pool.length];
  if (k === 'coal') return k; const q = rollOreQ(rnd, oreQMul(band, 0)); return qKey(k, q);
}
export function rollFish(lv, rnd) {
  const R = RODS[lv] || RODS[0], t = R.w.reduce((a, b) => a + b, 0); let u = rnd() * t, i = 0; for (; i < R.w.length - 1; i++) { if (u < R.w[i]) break; u -= R.w[i] }
  const pool = Object.keys(FISH).filter(k => i === 4 ? FISH[k].junk : FISH[k].rar === RAR_ORDER[i]); const k = pool[Math.floor(rnd() * pool.length) % pool.length];
  if (FISH[k].junk) return { k, q: 0 }; let v = rnd() * Math.max(.1, 1 - R.qb), q = 0; for (let j = QUAL.length - 1; j > 0; j--) { if (v < QUAL[j].p) { q = j; break } v -= QUAL[j].p } return { k, q };
}
/* 📖 สมุดปลา (s.beach.book/best) · ชนิดใหม่ = 💎 */
export function book(s, k, q) { s.beach = s.beach || { fix: [] }; const b = s.beach; b.book = b.book || {}; b.best = b.best || {}; const fresh = !b.book[k]; b.book[k] = (b.book[k] || 0) + 1; if (q > (b.best[k] || 0)) b.best[k] = q;
  s.stat = s.stat || {}; s.stat.fish = (s.stat.fish || 0) + 1; if (FISH[k].rar && FISH[k].rar !== 'B') s.stat['fish' + FISH[k].rar] = (s.stat['fish' + FISH[k].rar] || 0) + 1; return fresh && FISH[k].rar ? BOOK_GEM[FISH[k].rar] : 0 }
/* v0.53 ที่ผลิตบนหาด: สุ่มของ 1 ชิ้น (สมุดปลานับตอนเก็บ) */
export function rollUnit(kind, lv, rnd = Math.random) { const o = {}, add = (k, n = 1) => { o[k] = (o[k] || 0) + n };
  if (kind === 'mine') { add(rollMine(lv, rnd)); if (rnd() < MINE_JOB.gem(lv)) add('gem'); if (rnd() < MINE_JOB.spirit(lv)) add('spirit'); { const [p, a, b, m] = MINE_JOB.coin; if (rnd() < p) add('coin', a + Math.floor(rnd() * (b - a + 1)) + m * lv) } return o }
  const f = rollFish(lv, rnd); add(qKey(f.k, f.q)); return o }
function roll(s, site, j, rnd) {
  const kind = kindOf(site), add = (k, n = 1) => { j.got[k] = (j.got[k] || 0) + n };
  if (kind === 'mill') { add('wood'); return }
  if (kind === 'mine') { add(rollMine(j.lv, rnd)); if (rnd() < MINE_JOB.gem(j.lv)) add('gem'); if (rnd() < MINE_JOB.spirit(j.lv)) add('spirit'); { const [p, a, b, m] = MINE_JOB.coin; if (rnd() < p) add('coin', a + Math.floor(rnd() * (b - a + 1)) + m * j.lv) } return }
  const f = rollFish(j.lv, rnd); add(qKey(f.k, f.q)); const g = book(s, f.k, f.q); if (g) add('gem', g);
}
/* คิดย้อนหลัง: ทุกตัวช่วยกัน · เต็มเพดาน = หยุด (ไม่สะสมเศษ · ไม่กินอาหาร) · น้องกินอาหารตามเวลาทำงาน หมด = หยุด · คืนจำนวนชิ้นใหม่ */
export function tick(s, site, now = Date.now(), rnd = Math.random) {
  if (!has(s, site) || !J(site)) return 0; if (s.jobs[site].t && now < s.jobs[site].t) return 0; /* ไม่ย้อนเวลา */ if (isSt(site)) { advance(s, site, now); return 0 }
  const j = s.jobs[site], c = cap(s, site); if (!j.t) j.t = now; let t = j.t; j.t = now; let made = 0;
  while (t < now && j.n < c) { const act = pets(s, site).filter(fresh); if (!act.length) break;
    const rate = speed(s, site, act) / (J(site).sec * 1000); let end = Math.min(now, t + exMs(act)); const tc = t + (c - j.n - j.acc) / rate; if (tc < end) end = Math.max(t, tc);
    const dt = end - t; drain(act, dt); j.acc += dt * rate; let k = Math.min(Math.floor(j.acc + 1e-9), c - j.n); j.acc = Math.max(0, j.acc - k); made += k; while (k-- > 0) { roll(s, site, j, rnd); j.n++ }
    if (end >= now || j.n >= c) break; t = end }
  if (j.n >= c) j.acc = 0; return made;
}
/* 🏭 ที่ผลิต: เดินเวลาคิว · น้องกินอาหารเฉพาะตอนมีงานในคิว · ตัวไหนหมดแรง = ความเร็วลด/คิวหยุด (เลื่อนเวลาเสร็จ) */
export function advance(s, site, now = Date.now()) {
  if (!has(s, site)) return; const j = s.jobs[site], o = objOf(s, site); if (j.t && now < j.t) return; if (!j.t) j.t = now; let t = j.t; j.t = now; if (!o || !o.q) return;
  for (let guard = 0; guard < 20 && t < now; guard++) { const act = pets(s, site).filter(fresh), sp = speed(s, site, act); if (!sp) break;
    const qEnd = Math.max(0, ...o.q.filter(q => q.end && q.end > t).map(q => q.end)); if (!qEnd) break;
    const tx = t + exMs(act), stop = Math.min(now, tx, qEnd); drain(act, stop - t); t = stop;
    if (stop === tx && tx < Math.min(now, qEnd)) { retime(o, sp, speed(s, site), t); continue } if (stop >= tx) retime(o, sp, speed(s, site), t); break }
}
export const tickAll = (s, now = Date.now(), rnd = Math.random) => Object.keys(s.jobs || {}).reduce((a, k) => a + tick(s, k, now, rnd), 0);
/* 🍲 ให้อาหาร n ชิ้น (ไม่เกินที่ว่างในถัง) · คืนจำนวนที่ใส่ */
export const room = p => Math.max(0, Math.floor(PET_EN.max - enOf(p) + 1e-6));
export function feed(s, id, n, now = Date.now()) { const p = s.pets.find(q => q.id === id); if (!p) return 0; n = Math.min(Math.floor(n), room(p)); if (n <= 0) return 0;
  const site = siteOf(s, id); if (site) tick(s, site, now); const sp0 = site ? speed(s, site) : 0; p.en = Math.min(PET_EN.max, enOf(p) + n);
  if (site && isSt(site)) retime(objOf(s, site), sp0, speed(s, site), now); return n }
export const tired = (s, site) => pets(s, site).filter(p => !fresh(p));
/* ชั่วโมงที่ทำต่อได้ (ตัวที่หมดเร็วสุด) */
export const hoursLeft = (s, site) => { const a = pets(s, site).filter(fresh); return a.length ? exMs(a) / 3600e3 : 0 };
/* วินาทีถึงชิ้นถัดไป (null = ไม่มีน้อง/เต็ม) */
export const nextSec = (s, site) => { const j = has(s, site) && s.jobs[site], r = perHour(s, site) / 3600; return !j || !r || full(s, site) ? null : Math.max(0, (1 - j.acc) / r) };

/* ---------- น้อง ---------- */
export function can(s, site, id) { const p = s.pets.find(q => q.id === id); if (!p) return 'ไม่พบน้อง'; if (lockOf(s, site)) return lockOf(s, site); if (busy(s, id)) return 'น้องทำงานอยู่';
  if ((s.team || []).includes(id)) return 'น้องในทีมสู้ส่งไม่ได้'; if (Object.values(s.expe || {}).some(e => e.pets.includes(id))) return 'น้องออกสำรวจอยู่';
  if (pets(s, site).length >= slots(s, site)) return 'ที่ทำงานเต็ม'; return null }
export function assign(s, site, id, now = Date.now()) { if (can(s, site, id)) return false; tick(s, site, now); const j = job(s, site), sp0 = speed(s, site); if (!j.t) j.t = now; j.pets.push(id); if (isSt(site)) retime(objOf(s, site), sp0, speed(s, site), now); return true }
export function unassign(s, site, id, now = Date.now()) { if (!has(s, site)) return false; tick(s, site, now); const j = s.jobs[site], i = j.pets.indexOf(id), sp0 = speed(s, site); if (i < 0) return false; j.pets.splice(i, 1); if (isSt(site)) retime(objOf(s, site), sp0, speed(s, site), now); return true }
/* น้องที่ส่งได้ เรียงเหมาะสุดก่อน */
export const cands = (s, site) => s.pets.filter(p => !busy(s, p.id) && !(s.team || []).includes(p.id) && !Object.values(s.expe || {}).some(e => e.pets.includes(p.id))).sort((a, b) => mulOf(site, b) - mulOf(site, a));

/* ---------- เก็บ ---------- */
/* เข้าคลังเท่าที่ใส่ได้ (💎 เข้ากระเป๋าเสมอ) · คืน { got, n, left, full (ชื่อคลังที่เต็ม), up } */
export function collect(s, site, now = Date.now(), rnd = Math.random) {
  if (!has(s, site)) return null; tick(s, site, now, rnd); const j = s.jobs[site], got = {}; let n = 0, full = null;
  for (const [k, v] of Object.entries(j.got)) { if (!v) { delete j.got[k]; continue }
    const t = k === 'gem' || k === 'coin' ? v : Math.min(v, roomFor(s, k)); if (t < v) full = 1; if (!t) continue;
    s.inv[k] = (s.inv[k] || 0) + t; got[k] = t; j.got[k] -= t; if (!j.got[k]) delete j.got[k]; if (k !== 'gem' && k !== 'coin') { n += t; j.n -= t } }
  j.n = Math.max(0, j.n); s.stat = s.stat || {}; s.stat['job_' + kindOf(site)] = (s.stat['job_' + kindOf(site)] || 0) + n;
  return { got, n, left: j.n, full, up: n ? gainXp(s, Math.ceil(n / 2)) : 0 };
}

/* ---------- อัปเกรด ---------- */
export const upCost = (s, site) => { const n = J(site).lvs[lvOf(s, site) + 1]; if (!n) return null; return kindOf(site) === 'fish' ? RODS[lvOf(s, site) + 1].up : n.up };
/* ล็อก: ⛏️ เหมือง MINE.lv · 🎣 ท่าน้ำต้องซ่อมท่าน้ำ (ส่งน้อง) / กระท่อม (อัป) · คืนข้อความ หรือ null */
const fixed = (s, id) => ((s.beach || {}).fix || []).includes(id);
export const lockOf = (s, site) => site.includes(':') && (s.objs || []).some(o => o.id === +site.split(':')[1] && o.wild) ? 'ยังรก · ถางก่อน' : kindOf(site) === 'mine' && (s.lv || 1) < MINE.lv ? `ปลดล็อกที่ชาวสวน Lv ${MINE.lv}` : kindOf(site) === 'fish' && !fixed(s, 'pier') ? 'ซ่อมท่าน้ำที่ชายหาดก่อน' : null;
export const upLock = (s, site) => kindOf(site) === 'fish' && !fixed(s, 'hut') ? 'ซ่อมกระท่อมชาวประมงก่อน' : null;
export function upgrade(s, site, now = Date.now()) { const c = upCost(s, site); if (!c || upLock(s, site) || !pay(s, c)) return false; tick(s, site, now); const sp0 = speed(s, site); job(s, site).lv++; if (isSt(site)) retime(objOf(s, site), sp0, speed(s, site), now); return true }
export const canUp = (s, site) => { const c = upCost(s, site); return !!c && !upLock(s, site) && canPay(s, c) };
/* สิ่งก่อสร้างถูกรื้อ/เก็บ: น้องกลับ · ของที่ค้างเข้าคลัง (เต็ม = ขาย) */
export function close(s, site, stash) { if (!has(s, site)) return; const j = s.jobs[site]; const items = { ...j.got }; delete s.jobs[site]; if (Object.keys(items).length) stash(s, items) }

/* ---------- เซฟเก่า (v0.49): เบ็ด → ระดับท่าน้ำ · เหยื่อคืน 🪙 · ชั้นลึกสุด → ระดับเหมือง · อีเต้อคืนแท่ง + 🪙 ---------- */
export function migrate(s, BAIT, PICKS, bandOf) { if (s.jobv) return 0; s.jobv = 1; let n = 0; const give = c => { for (const [k, v] of Object.entries(c)) s.inv[k] = (s.inv[k] || 0) + v };
  if (s.beach) { const b = s.beach; if (b.rod) { job(s, 'fish').lv = Math.min(b.rod, JOB.fish.lvs.length - 1); n++ } let c = 0; for (const [k, v] of Object.entries(b.bait || {})) c += (BAIT[k] ? BAIT[k].coin : 0) * (v || 0); if (c) { give({ coin: c }); n++ } delete b.bait; delete b.rod; delete b.use; delete b.sel }
  if (s.mine) { const m = s.mine, L = Math.min(JOB.mine.lvs.length - 1, bandOf(m.deep || 0)); if (L) { job(s, 'mine').lv = L; n++ } for (let i = 1; i <= (m.pick || 0); i++) { const P = PICKS[i]; if (P) give({ [P.bar]: P.n, coin: P.coin }); n++ } m.pick = 0; m.cur = null }
  return n }
