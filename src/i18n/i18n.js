// 🌐 v0.77 สองภาษา (ผู้ออกแบบ 10 ธ.ค.): ไทย / อังกฤษ · เก็บที่ localStorage kealeefarm_lang · ?lang=en|th ในลิงก์ = ตั้งค่า
// ข้อความ UI: T`ข้อความ ${x}` (แท็กเทมเพลต → คีย์ 'ข้อความ {0}') · tr('ข้อความ') · คำแปลใน src/i18n/en.js · ชื่อของ/น้อง/ศัตรู = src/i18n/names.js (ใส่ทับ name ตอนเปิดเกม ดู apply.js)
// READY = false: ยังแปลไม่ครบ → เครื่องภาษาอังกฤษยังเริ่มเป็นไทย · ปุ่มสลับซ่อน (เปิดได้ด้วย ?lang=en)
import { NAMES } from './names.js';
import { EN } from './en.js';
export const READY = false;
const KEY = 'kealeefarm_lang';
export const LANG = (() => { try {
  const q = new URLSearchParams(location.search).get('lang'); if (q === 'en' || q === 'th') { localStorage.setItem(KEY, q); return q }
  const s = localStorage.getItem(KEY); if (s === 'en' || s === 'th') return s;
  return READY && !/^th/i.test(navigator.language || '') ? 'en' : 'th' } catch (e) { return 'th' } })();
export const isEN = LANG === 'en';
export function setLang(l) { try { localStorage.setItem(KEY, l) } catch (e) { } }
export const tr = s => isEN && s ? (EN[s] ?? NAMES[s] ?? s) : s;
export function T(strs, ...v) { if (!isEN) { let o = strs[0]; for (let i = 0; i < v.length; i++) o += v[i] + strs[i + 1]; return o }
  let k = strs[0]; for (let i = 1; i < strs.length; i++) k += `{${i - 1}}` + strs[i]; const e = EN[k]; if (e == null) { let o = strs[0]; for (let i = 0; i < v.length; i++) o += v[i] + strs[i + 1]; return o }
  return e.replace(/\{(\d+)\}/g, (_, i) => v[+i]) }
export const nm = s => isEN ? NAMES[s] ?? s : s; /* ชื่อเดี่ยว (ไม่ได้มาจากข้อมูล) */
