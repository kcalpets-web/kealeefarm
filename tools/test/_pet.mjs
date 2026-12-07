// ตัวช่วยเทสต์ v0.50: ส่งน้องธาตุลม (ปกติ ×1.0 ทุกที่ผลิต) Lv 1 ไปประจำที่ผลิต → ความเร็ว 1 = เวลาเท่าสูตร
import { SPECIES } from '../../src/data/pets.js';
export function staff(s, o) { s.pets = s.pets || []; s.seq = (s.seq || 0) + 1; const p = { id: 5000 + s.seq, sp: SPECIES.findIndex(q => q.el === 'wind'), lv: 1, exp: 0, b: 0, st: 0 }; s.pets.push(p);
  s.jobs = s.jobs || {}; const k = o.k + ':' + o.id; (s.jobs[k] = s.jobs[k] || { pets: [], lv: 0, t: 0, acc: 0, n: 0, got: {} }).pets.push(p.id); return p }
