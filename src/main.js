// KEALEE FARM · บูต + หน้าจอ + HUD + ป๊อปอัป
import './i18n/apply.js'; /* 🌐 ชื่ออังกฤษ (ต้องมาก่อนทุกอย่าง) */
import * as THREE from '../lib/three.module.min.js';
import { COZY } from './core/cozy.js'; /* 🌸 โหมด cozy ทดลอง (ลิงก์ /cozy/) */
import { VER, CROPS, BUILD, DEBRIS, ITEMS, LOOK, QUAL, xpNeed, fmt } from './data/farm.js';
import * as F from './farm/logic.js';
import { restMul } from './energy/logic.js';
import { load, save, put, wipe, setWho, getWho, onSaved, parse } from './core/save.js';
import * as Cloud from './core/cloud.js';
import { createFarmView } from './farm/view.js';
import { createHomeView } from './home/view.js';
import * as H from './home/logic.js';
import { createBattleView } from './battle/view.js';
import * as BL from './battle/logic.js';
import { FOES, expFor, elemMul, PET_STATS, statAt, GAUGE, SHIELD_NEED, HP_MUL, HIT_POW, SK_TIER, BEATS } from './data/battle.js';
import { FURN, ROOM, ROOM_COST } from './data/home.js';
import * as AC from './ach/logic.js';
import * as PL from './pets/logic.js';
import * as CR from './craft/logic.js';
import * as SL from './stage/logic.js';
import { STAGES, KINGDOMS, STAR_MAX, FIRST_COIN, FIRST_GEM, REVIVE_GEM, STAGE_SHARD, SHARD_WEEK, REC_LV, RUN_SEC, GRACE, BAT_SEC, batSec, STAR_SEC, FAIL_PART, mobOf, mobKinds } from './data/stages.js';
import * as EL from './explore/logic.js';
import { createExploreView } from './explore/view.js';
import * as IL from './island/logic.js';
import * as XL from './expe/logic.js';
import * as CT from './catch/logic.js';
import * as JB from './job/logic.js';
import { JOB } from './data/jobs.js';
import * as OR from './order/logic.js';
import { ORD_N, ORD_GEM } from './data/orders.js';
import { createIslandView } from './island/view.js';
import { ISLANDS, ITEMS as IITEMS, FRAG_NEED, FRAG_AT, HEAL_SEC, HEAL_FOOD, EXPE, EXPE_MIN, EXPE_MAX, EXPE_PETS, EXPE_GEM } from './data/islands.js';
import { SPECIES, ELEM, RAR, BORDER, STARS, UP_SHARD, STARTERS, EGGS, FOODS, TEAM, petExpNeed, eggName, capOf, isMaxUp } from './data/pets.js';
import { EL_INFO } from './art/monsters.js';
import { PETS, MOBS } from './art/creatures.js';
import { model, farmerParts, BUILD_PARTS, WOODTREE_PARTS, advLook } from './art/models.js';
import { createBoatScene } from './intro/boat.js';
import * as BEL from './beach/logic.js';
import { BFIX, BAIT, SPOTS, rarCol, FISH, RODS, BOOK_GEM } from './data/beach.js';
import { PICKS } from './data/smelt.js';
import { FURN_PARTS } from './art/home.js';
import { setLineRes } from './art/kit.js';
import * as MN from './mine/logic.js';
import { MINE, ORES, BANDS, bandOf } from './data/mine.js';
import { ICONS_SMELT } from './art/smelt.js';
import { ICONS_SOIL } from './art/soil.js';
import { SOIL } from './data/soil.js';
import { CHEST_MAT, IMATS } from './data/islemats.js'; /* 🧺 v0.77.1 ของเก็บบนเกาะ (cozy) */
import { ICON as IM_ICON } from './art/islemats.js';
const ICONS_ISLE = Object.values(IMATS).flat().map(([k, ic, nm]) => [k, ic, nm, IM_ICON[k]]);
import { ICONS_CARD } from './art/cards.js';
import { ICONS_GEM } from './art/gem.js';
import * as GM from './gem/logic.js';
import * as MS from './mshop/logic.js';
import { ICONS_ORE } from './art/mine.js';
import * as SM from './smelt/logic.js';
import * as BG from './bag/logic.js';
import * as POT from './pot/logic.js'; /* 🍲 v0.54 หม้อยักษ์ */
import { AU } from './core/audio.js';
import { ICONS, ICONS2, ICONS4, ICONS5, ICONS1B, ICONS_K2, ICONS_LATE, ICONS_K3, ICONS_K4, ICON_ALIAS } from './art/icons.js';

// รูปทรงที่ไม่มี index อยู่แล้ว → คืนตัวเดิม (กัน warning เต็ม console)
const _tni = THREE.BufferGeometry.prototype.toNonIndexed; THREE.BufferGeometry.prototype.toNonIndexed = function () { return this.index ? _tni.call(this) : this };
const $ = id => document.getElementById(id), app = $('app'), cv = $('c'), ov = $('ov');
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hex = c => '#' + c.toString(16).padStart(6, '0');
const cost = c => Object.entries(c || {}).map(([k, v]) => `${ITEMS[k].ic}${v}`).join(' ');
/* v0.71.4 ผู้ออกแบบ 10 ธ.ค.: ค่าใช้จ่าย = ใช้/มี (🪵3/200) · ไม่พอ = แดง · เหรียญไม่ต่อท้าย (ดูที่ HUD) */
const costH = c => Object.entries(c || {}).map(([k, v]) => { const h = (S.inv[k] || 0); return `<span class="chv ${h >= v ? '' : 'bad'}">${ITEMS[k].ic}${fmt(v)}${k === 'coin' ? '' : `<small>/${fmt(h)}</small>`}</span>` }).join(' ');
/* 🌱 v0.50 แปลง = ที่ผลิต (ผู้ออกแบบ 8 ธ.ค.): ผักที่ปลูกแบบเดิม → งานในคิว · แจกน้องช่วยปลูก 1 ตัว (ธาตุพืช นอกทีม) ประจำแปลงแรก (ครั้งเดียว · ต้องมีน้องตัวแรกแล้ว) */
function fieldMig(s) { if (!s || !s.objs) return 0; const FC = CR.FIELD_CAP;
  for (const o of s.objs) if (o.k === 'field' && o.crop && o.at && !(o.q && o.q.length)) { const ms = CROPS[o.crop].sec * 1000; o.q = [{ r: 'g_' + o.crop, n: 1, st: o.at, end: o.at + ms, paid: {}, tot: ms, sp: 1 }]; delete o.at }
  for (const o of s.objs) { const j = o.k === 'field' && o.q && o.q[0]; if (!j || j.n === FC || !CR.RECIPES[j.r]) continue; const per1 = CR.RECIPES[j.r].sec * 1000, sp = j.sp || 1, now = Date.now(), add = (FC - 9) * per1; /* 🌱 v0.50.1 งานแบบเก่า (ทั้งแปลง 9 ต้น) → ผลิตต่อเนื่อง 100 (9 ต้นแรกโตตามเวลาเดิม) */
    if (j.end) { j.end = Math.max(j.end, j.end <= now ? now : j.end) + add / sp; if (j.end - add / sp <= now) j.st = now } else j.left = (j.left || 0) + add; j.n = FC; j.tot = FC * per1; o.n = 9 }
  if (s.fldp || !(s.pets && s.pets.length)) return 0; s.fldp = 1; const fs = s.objs.filter(o => o.k === 'field'); if (!fs.length || fs.some(o => JB.pets(s, 'field:' + o.id).length)) return 0;
  const sp = [6, 7, 8, 0, 9, 10].find(i => !s.pets.some(p => p.sp === i)); if (sp == null) return 0; const r = PL.gain(s, sp, false); if (!r || !r.pet) return 0; JB.assign(s, 'field:' + fs[0].id, r.pet.id); try { CT.dex(s) } catch (e) { } return r.pet.id }
/* v0.51.2 สูตรที่ตัดออก (brick2 rope2 plank2) ค้างในคิว = คืนวัตถุดิบ */
const recipeMig = s => { for (const o of s.objs || []) if (o.q && o.q.some(j => !CR.RECIPES[j.r])) { for (const j of o.q) if (!CR.RECIPES[j.r]) for (const [k, v] of Object.entries(j.paid || {})) s.inv[k] = (s.inv[k] || 0) + v; o.q = o.q.filter(j => CR.RECIPES[j.r]) } };
/* v0.52 🪵 โรงไม้เป็นที่ผลิต: ไม้ที่ค้างเข้าคลัง · 🃏 โต๊ะทำการ์ดฟรี 1 ตัว (ผู้เล่นเดิม Lv 3 ขึ้นไป · วางเองจากร้าน) */
const v52Mig = s => { if (s.v52 || !s.objs) return; s.v52 = 1; for (const o of s.objs) { const j = (s.jobs || {})['mill:' + o.id]; if (o.k !== 'mill' || !j) continue; for (const [k, v] of Object.entries(j.got || {})) s.inv[k] = (s.inv[k] || 0) + v; j.got = {}; j.n = 0; j.acc = 0; j.lv = Math.min(j.lv || 0, 2) }
  if ((s.lv || 1) >= 3 && !s.objs.some(o => o.k === 'cardbench')) { s.store = s.store || {}; s.store.cardbench = (s.store.cardbench || 0) + 1; s.cardFree = 1 } };
/* v0.53 เหมือง/ท่าน้ำเป็นที่ผลิต: ของที่ค้างเข้าคลัง · น้องทำงานต่อ (ขั้นเดิม) */
const v53Mig = s => { if (s.v53) return; s.v53 = 1; for (const k of ['mine', 'fish']) { const j = (s.jobs || {})[k]; if (!j) continue; s.inv = s.inv || {}; for (const [i, v] of Object.entries(j.got || {})) s.inv[i] = (s.inv[i] || 0) + v; j.got = {}; j.n = 0; j.acc = 0 } };
/* v0.54 โรงครัว → 🍲 หม้อยักษ์: คิวอาหารในโรงครัวคืนของ (เสร็จแล้ว = ได้อาหาร) · น้องที่ประจำโรงครัวกลับมาว่าง */
const v54Mig = s => { if (s.v54) return; s.v54 = 1; s.food = s.food || {}; const now = Date.now();
  for (const o of s.objs || []) { if (o.k !== 'granary') continue; for (const j of o.q || []) { const R = CR.RECIPES[j.r]; if (!R) continue; const done = j.end && j.end <= now; for (const [k, v] of Object.entries(done ? R.out : j.paid || R.in)) { const n = done ? v * (j.n || 1) : v; if (done && FOODS[k]) s.food[k] = (s.food[k] || 0) + n; else s.inv[k] = (s.inv[k] || 0) + n } } o.q = [] }
  for (const k of Object.keys(s.jobs || {})) if (k.startsWith('granary:')) delete s.jobs[k] };
/* v0.56 เอาเกรดออก: ของเกรด (_q1–4) ทุกที่รวมเป็นชนิดเดียว */
const v56Mig = s => { if (s.v56) return; s.v56 = 1; const st = k => typeof k === 'string' ? k.replace(/_q\d$/, '') : k, mv = o => { if (!o) return o; const r = {}; for (const [k, v] of Object.entries(o)) { const b = st(k); r[b] = typeof v === 'number' ? (r[b] || 0) + v : v } return r };
  s.inv = mv(s.inv || {}); if (s.food) s.food = mv(s.food); if (s.bag && s.bag.sl) for (const q of s.bag.sl) if (q && q.k) q.k = st(q.k);
  for (const p of s.pets || []) if (p.eq) for (const sl in p.eq) if (p.eq[sl]) p.eq[sl] = st(p.eq[sl]);
  const fixQ = o => { for (const j of (o && o.q) || []) { if (j.r) j.r = st(j.r); if (j.paid) j.paid = mv(j.paid); if (j.roll) j.roll = j.roll.map(mv) } };
  for (const o of s.objs || []) fixQ(o); for (const o of Object.values(s.land || {})) fixQ(o); for (const j of Object.values(s.jobs || {})) if (j.got) j.got = mv(j.got);
  if (s.pot && s.pot.k) s.pot.k = st(s.pot.k); if (s.potLast && s.potLast.k) s.potLast.k = st(s.potLast.k); for (const o of (s.ord && s.ord.list) || []) for (const L of o.lines || []) delete L.q };
/* ♾️ v0.55 โรงไม้/เหมือง/ท่าน้ำ ผลิตต่อเนื่อง: งานที่สั่งไว้ขยายเป็น 100 */
const v55Mig = s => { if (s.v55) return; s.v55 = 1; for (const o of [...(s.objs || []).filter(o => o.k === 'mill'), ...Object.values(s.land || {})]) CR.loopMig(s, o) };
const helpQ = []; /* 🐾 น้องผู้ช่วยรอโชว์ */
const mig = s => { if (!s) return s; { const hp = PL.giveHelpers(s); if (hp.length) helpQ.push(...hp) } /* 🐾 v0.77.0 น้องผู้ช่วย (เซฟเก่า Lv 4+) */ if (s.egEv == null && (s.lv || 1) >= 5) s.egEv = 1; if (!s.nbv) { s.nbv = 1; BG.noBagMig(s) } /* 🏜️ v0.76.7 ดินในเป้ → คลัง */ /* 🥚 v0.76.6 เซฟเก่าเลยช่วงแล้ว = ไม่มีอีเวนต์ */ recipeMig(s); v52Mig(s); v53Mig(s); v54Mig(s); v55Mig(s); v56Mig(s); PL.migrate(F.migrate(s)); if (F.migKitchen(s)) { const h = H.ensure(s); h.store.kitchen = (h.store.kitchen || 0) + 1; s.kitv = 1 } if (s.objs && F.migStores(s)) s.stMsg = 1; if (s.objs && F.migField(s)) s.fldMsg = 1; if (s.objs && JB.migrate(s, BAIT, PICKS, bandOf)) s.jobMsg = 1; /* 🏚️ โต๊ะครัว → ยุ้ง + ชุดครัวในบ้านฟรี (v0.27.7) */ if (s.objs && F.migPen(s)) s.penMsg = 1; if (s.objs && F.migCold(s)) s.coldMsg = 1; if (s.objs && GM.migJewel(s, CR.RECIPES)) s.jwlMsg = 1; if (s.objs && F.migSites(s)) s.siteMsg = 1; /* 🌿 v0.70 ที่ทำงานอย่างละ 1 */ if (s.inv && CT.migrate(s)) s.cageMsg = 1; if (s.jobs) JB.oneSt(s); /* ที่ผลิตน้อง 1 ตัว */ if (fieldMig(s)) s.fldpMsg = 1; return s }; /* v0.50 เอาคอกออก · 🪤 กรงไม้ฟรี */
let S = mig(load()), user = null, cloudOk = false, mode = 'title', view = null, low = localStorage.getItem('kealeefarm_low') === '1';
/* 🎵 เสียง (ผู้ออกแบบ 7 ธ.ค.): เพลงตามที่ (ฟาร์ม เกาะ ต่อสู้ เหมือง หาด) · เสียงเอฟเฟกต์ · ระดับเสียงเก็บในเครื่องนี้ (kealeefarm_vol) · เปิดเสียงหลังแตะจอครั้งแรก */
const MUS = { island: 'island', explore: 'island', battle: 'battle', mine: 'mine', beach: 'beach', boat: 'beach' };
try { AU.setVol(JSON.parse(localStorage.getItem('kealeefarm_vol') || '{}')) } catch (e) { }
const sfx = k => AU.sfx(k);
addEventListener('pointerdown', () => AU.unlock(), true);
addEventListener('click', e => { if (e.target.closest && e.target.closest('.btn,[data-tab],.row.tap,.it,.cell.tap,.qs,[data-tog]')) sfx('tap') }, true);
document.addEventListener('visibilitychange', () => AU.pause(document.hidden));
setInterval(() => { const w = MUS[mode] || 'farm'; if (AU.track !== w) AU.music(w) }, 300);

const R = new THREE.WebGLRenderer({ canvas: cv, antialias: !low });
function resize() { const w = app.clientWidth, h = app.clientHeight; R.setPixelRatio(low ? 1 : Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); setLineRes(w, h); view && view.resize(w, h); home && home.resize(w, h); bv && bv.resize(w, h); ex && ex.resize(w, h); iv && iv.resize(w, h); bs && bs.resize(w, h); mini && mini.resize(w, h) }

// ---------- ฉากเล็ก: หน้าเริ่ม / สร้างตัว ----------
let mini = null, bs = null; /* bs = ⛵ ฉากเรือ */
function miniScene() {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x9ad6ea);
  sc.add(new THREE.HemisphereLight(0xfaf6ff, 0x8a9a70, 1.5)); const d = new THREE.DirectionalLight(0xfff0d8, 1.9); d.position.set(3, 6, 4); sc.add(d);
  const g = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.35, .3, 9), new THREE.MeshLambertMaterial({ color: 0x86c85a, flatShading: true })); g.position.y = -.15; sc.add(g);
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 50); let fm = null, spin = .5, drag = null;
  const set = look => { if (fm) sc.remove(fm); fm = model(THREE, farmerParts(look), { shadow: .3 }); fm.rotation.y = spin; sc.add(fm) };
  const setParts = (parts, sc2 = 1.6) => { if (fm) sc.remove(fm); fm = model(THREE, parts, { shadow: .35 }); fm.scale.setScalar(sc2); fm.rotation.y = spin; sc.add(fm) };
  cv.onpointerdown = e => drag = e.clientX; cv.onpointermove = e => { if (drag != null && fm) { spin += (e.clientX - drag) * .01; drag = e.clientX } }; cv.onpointerup = () => drag = null;
  return {
    set, setParts, resize: (w, h) => { cam.aspect = w / h; cam.setViewOffset(w, h, 0, mode === 'create' || mode === 'starter' ? h * .2 : -h * .02, w, h); cam.updateProjectionMatrix() },
    render: dt => { if (fm) { if (drag == null) spin += dt * .4; fm.rotation.y = spin } cam.position.set(0, 1.5, mode === 'create' ? 5.2 : 6.5); cam.lookAt(0, .5, 0); R.render(sc, cam) },
    cam,
  };
}

// ---------- หน้าจอ ----------
function show(id) { for (const x of ['title', 'create', 'game']) $(x).classList.toggle('on', x === id) }
// ---------- หน้าเริ่ม = หน้าเข้าสู่ระบบ ----------
// Google: เซฟขึ้นคลาวด์ เล่นได้ทุกเครื่อง · Guest: เซฟอยู่บนเครื่องนี้เท่านั้น
let fbReady = false, logStat = '';
function toTitle() {
  if (view) { view.clearOverlay(); view.hideTools(); view.setBuild(false) } mode = 'title'; show('title'); if (!mini) mini = miniScene(); mini.set(S ? S.look : { skin: 0, hair: 0, outfit: 0 }); resize(); $('verT').textContent = 'v' + VER; drawTitle();
}
function drawTitle() {
  if (mode !== 'title') return; mini && mini.set(S ? S.look : { skin: 0, hair: 0, outfit: 0 });
  const g = user ? `<div class="pill" style="margin-bottom:10px">${user.photo ? `<img src="${esc(user.photo)}" referrerpolicy="no-referrer" style="width:24px;height:24px;border-radius:50%">` : '👤'} ${esc(user.name || 'บัญชี Google')}</div>
      <div class="btn big tap" data-l="play" style="width:250px;margin:0 auto">${!cloudOk ? 'กำลังโหลดเซฟ…' : S ? 'เล่นต่อ' : 'เริ่มเกม'}</div>
      <div class="s tap" data-l="out" style="margin-top:12px;color:#fff;text-decoration:underline">ออกจากระบบ</div>`
    : `${fbReady ? `<div class="btn big tap gbtn" data-l="google" style="width:250px;margin:0 auto 10px">เข้าสู่ระบบด้วย Google</div>` : ''}
      <div class="btn big tap ${fbReady ? 'blue' : ''}" data-l="guest" style="width:250px;margin:0 auto">${S ? 'เล่นต่อ (Guest)' : 'เล่นแบบ Guest'}</div>
      <div class="s" style="margin-top:10px;color:#fff">${fbReady ? 'Google: เซฟบนคลาวด์ เล่นได้ทุกเครื่อง · Guest: เซฟอยู่บนเครื่องนี้' : ''}</div>`;
  $('logBox').innerHTML = g + (logStat ? `<div class="s" style="margin-top:8px;color:#fff">${esc(logStat)}</div>` : '');
}
$('logBox').addEventListener('click', async e => {
  const t = e.target.closest('[data-l]'); if (!t) return; const a = t.dataset.l;
  if (a === 'guest') { S ? startGame() : openCreate() }
  if (a === 'play') { if (!cloudOk) return; S ? startGame() : openCreate(user.name.split(' ')[0]) }
  if (a === 'out') { await Cloud.signOut() }
  if (a === 'google') { logStat = 'กำลังเปิดหน้าต่าง Google…'; drawTitle(); try { await Cloud.signIn(); logStat = '' } catch (er) { logStat = er.code === 'auth/popup-closed-by-user' || er.code === 'auth/cancelled-popup-request' ? 'ยกเลิกการเข้าสู่ระบบ' : 'เข้าสู่ระบบไม่สำเร็จ ' + (er.code || ''); } drawTitle() }
});
// ผู้เล่นเปลี่ยน (เข้า/ออกระบบ) → สลับเซฟ แล้วเทียบกับคลาวด์ (อันใหม่กว่าชนะ)
function onUser(u) {
  if (u && user && u.uid === user.uid) return;
  if (S && mode === 'game') save(S);
  user = u; cloudOk = !u; setWho(u ? 'g_' + u.uid : ''); S = mig(load());
  if (mode !== 'title' && mode !== 'create') { toTitle() } else drawTitle();
  if (u) cloudSync();
}
let syncTry = 0;
async function cloudSync() {
  clearTimeout(syncTry); const me = user; if (!me) return;
  try {
    const c = mig(parse(await Cloud.pull(me.uid))); if (user !== me) return;
    if (c && (!S || (c.t || 0) > (S.t || 0))) { S = c; put(S); toast('☁️ โหลดเซฟจากคลาวด์แล้ว') }
    else if (!c && !S) { const gst = (setWho(''), mig(load())); setWho('g_' + me.uid); if (gst) { S = gst; put(S); toast('📦 ย้ายเซฟ Guest เข้าบัญชีนี้แล้ว') } }
    cloudOk = true; if (S && (!c || (S.t || 0) > (c.t || 0))) pushNow();
    if (mode === 'game') reloadGame(); drawTitle();
  } catch (er) { console.log('cloud read failed', er); cloudOk = true; logStat = 'โหลดคลาวด์ไม่ได้ · เล่นเซฟในเครื่องไปก่อน'; drawTitle(); syncTry = setTimeout(cloudSync, 15000) }
}
let pushT = 0, pushAt = 0;
function pushNow() { if (!user || !cloudOk || !S) return; pushAt = Date.now(); Cloud.push(user.uid, S).catch(er => console.log('cloud write failed', er)) }
onSaved(() => { if (!user || !cloudOk) return; clearTimeout(pushT); const wait = Math.max(0, 60000 - (Date.now() - pushAt)); pushT = setTimeout(pushNow, wait) }); // ขึ้นคลาวด์อย่างมากนาทีละครั้ง
function reloadGame() { if (!S) return toTitle(); view.sync(); if (S.pos) view.teleport(...S.pos); hud() }
let draft = null;
function openCreate(nm = '') {
  $('cTitle').textContent = '🧑‍🌾 สร้างชาวสวน';   mode = 'create'; show('create'); draft = { name: nm.slice(0, 12), look: { skin: 0, hair: 0, outfit: 0 } }; mini = miniScene(); resize(); drawCreate();
}
function drawCreate() {
  mini.set(draft.look); const l = draft.look;
  const sw = (arr, k) => arr.map((c, i) => `<span class="sw ${l[k] === i ? 'on' : ''}" data-k="${k}" data-v="${i}" style="background:${hex(c)}"></span>`).join('');
  $('cOpt').innerHTML = `<div class="sec"><div class="h">ชื่อชาวสวน</div><input id="nm" maxlength="12" placeholder="ตั้งชื่อ" value="${esc(draft.name)}"></div>
    <div class="sec" style="display:flex;gap:16px"><div><div class="h">สีผิว</div><div class="r">${sw(LOOK.skin, 'skin')}</div></div><div><div class="h">สีผม</div><div class="r">${sw(LOOK.hair, 'hair')}</div></div></div>
    <div class="sec"><div class="h">สีชุด</div><div class="r">${sw(LOOK.outfit, 'outfit')}</div></div>
    <div class="sec" style="margin-top:14px"><div class="btn big" id="goB">เริ่มทำฟาร์ม →</div></div>`;
  $('nm').oninput = e => draft.name = e.target.value;
  $('goB').onclick = () => {
    const n = ($('nm').value || '').trim().slice(0, 12); if (!n) { toast('ตั้งชื่อก่อนนะ'); $('nm').focus(); return }
    S = F.newFarm(n, draft.look); CT.migrate(S); tutNew(); /* 🎓 v0.61 สอนเล่น */ { const h = H.ensure(S); h.store.kitchen = (h.store.kitchen || 0) + 1 } /* v0.60.2 🍳 ชุดครัวฟรี (เควสปลาย่าง · ไม่ต้องซื้อ 450) */ save(S); starterPick();
  };
}
$('cOpt').addEventListener('click', e => { const t = e.target.closest('[data-k]'); if (!t) return; draft.name = $('nm').value; draft.look[t.dataset.k] = +t.dataset.v; drawCreate() });

// ---------- เข้าเกม ----------
function startGame() {
  $('hud').style.display = ''; $('nav').style.display = '';
  mode = 'game'; show('game'); mini = null; cv.onpointerdown = cv.onpointermove = cv.onpointerup = null;
  if (!view) view = createFarmView({ renderer: R, canvas: cv, overlay: ov, getState: () => S, hooks: { onRest, onUse, onObjTap: o => onObjTap(o), onLand, onWalk: () => { wk.pause = 5; wk.want = null; gateHide() }, onBuildTap, onBuildPress, onGhostDrop, onPet: id => petMenu(id), toast, onToolEnd, onExpandTap } });
  resize(); view.sync(); hudInit(); hud(); nav('farm');
  const n = F.readyCount(S); if (n) toast(`✨ ผักพร้อมเก็บ ${n} แปลง`);
  const g = F.regrow(S); if (g) { view.sync(); toast(`🌿 มีหญ้า หิน ต้นไม้งอกใหม่ ${g} ชิ้น`) }
  if (S.fldpMsg) { toast('🌱 แปลงผักต้องมีน้องประจำแล้ว · ได้น้องช่วยปลูก 1 ตัว'); delete S.fldpMsg; save(S) }
  if (S.cardFree === 1) { setTimeout(() => toast('🃏 ใหม่! โต๊ะทำการ์ด · ได้ฟรี 1 ตัว ไปวางจาก 🛒 ร้าน · การ์ดจับน้องย้ายมาทำที่นี่'), 1800); S.cardFree = 2; save(S) }
  if (S.siteMsg) { delete S.siteMsg; toast('🌿 ที่ทำงานมีอย่างละ 1 แล้ว · ที่เกินคืนเหรียญ · ที่ยังไม่มีวางรอให้ถางในฟาร์ม'); save(S) }
  if (S.kitv === 1) { toast('🏚️ โต๊ะครัวกลายเป็นยุ้งแล้ว (ทำอาหารได้) · ได้ 🍳 ชุดครัวไปวางในบ้านฟรี'); S.kitv = 2; save(S) } if (S.jwlMsg) { toast('💍 โต๊ะช่างแยกเป็น 2 แล้ว · ได้ โต๊ะช่างเครื่องประดับ ฟรี (🛒 ร้าน → คลังของ) · โต๊ะเดิมเจียระไนอย่างเดียว'); delete S.jwlMsg; save(S) } if (S.coldMsg) { toast(`❄️ ห้องเย็นเลิกใช้แล้ว · ปลาเก็บที่ 🎣 ท่าน้ำ (ชนิดละ 999) · คืน 🪙${BUILD.cold.cost.coin}`); delete S.coldMsg; save(S) } if (S.penMsg || S.cageMsg) { setTimeout(() => toast(`🐾 น้องเดินเล่นอิสระในฟาร์มแล้ว (เอาคอกออก${S.penMsg ? ' · คืนค่าคอก' : ''}) · ได้ 🃏 การ์ดธรรมดา ${CT.FREE_CARDS} ใบ ไว้จับภูตป่าบนเกาะ → 📖 สมุดการ์ด`), 7500); delete S.penMsg; delete S.cageMsg; save(S) } if (S.jobMsg) { setTimeout(() => toast('🐾 เหมือง/ตกปลา = ส่งน้องไปทำงานแล้ว · เบ็ด → ระดับท่าน้ำ · ชั้นลึก → ระดับเหมือง · เหยื่อ/อีเต้อคืนของ'), 5000); delete S.jobMsg; save(S) } if (S.fldMsg) { setTimeout(() => toast('🌱 แปลงผักแบบใหม่ 3×3: ปลูกทีเดียว 9 ต้น · แปลงเก่าคืนเงินแล้ว + ได้แปลงใหม่ฟรี 1 แปลง · ที่เก็บเป็นแบบช่อง 120 ช่อง'), 2500); delete S.fldMsg; save(S) } if (S.stMsg) { toast('🏭 ที่เก็บของใหม่: ผักเก็บที่ 🏚️ โรงครัว · วัตถุดิบเก็บที่ 🏭 โรงงานและคลัง (แปรรูปแทนโต๊ะช่าง) · มีความจุ'); delete S.stMsg; save(S) } { const n = S.objs.filter(CR.isStation).reduce((a, o) => a + CR.ready(o), 0); if (n) toast(`🔨🍳 ทำเสร็จ ${n} ชิ้น แตะโต๊ะเพื่อเก็บ`) }
  seenInit();   PL.ensure(S); if (!S.pets.length) { save(S); return starterPick() } // เซฟเก่าที่ยังไม่มีสัตว์ → เลือกตัวแรก
  view.setActive(true); migrateAdv();
}
// เซฟเก่าที่มีโหมดสำรวจ (ตัดออก 5 ธ.ค.): ด่านถึงตัวคุมที่เคยผ่าน → ผ่านแล้ว · ของในกระเป๋าเข้าคลัง · เบอร์รี่ → 🪙 5 ต่อลูก
function migrateAdv() {
  SL.ensure(S); if (!S.adv && !S.inv.berry) return; const got = { ...((S.adv && S.adv.bag) || {}) }, br = (got.berry || 0) + (S.inv.berry || 0); delete got.berry; delete S.inv.berry;
  for (const [k, v] of Object.entries(got)) S.inv[k] = (S.inv[k] || 0) + v; if (br) { S.inv.coin += br * 5; got.coin = br * 5 } delete S.adv; save(S);
  if (Object.keys(got).length) toast('🎒 ของจากการผจญภัยเข้าคลังแล้ว ' + cost(got));
}

// ---------- ⭐ ด่านย่อย (ผู้ออกแบบ 5 ธ.ค.): เส้นทางแบบแคนดี้ · อาณาจักรละ 15 ด่าน · ด่านละ ⭐3 · ไม่มีพลังงาน · ตัวคุม ⚔️ = 📜 แบบแปลน + เปิดพื้นที่สำรวจ ----------
let stg = null;
const starRow = (n, max = 3) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
function openStages(kid = 'k1') {
  SL.ensure(S); stg = { kid }; if (build) nav('farm'); view.setActive(false); view.hideTools(); $('hud').style.display = 'none'; $('nav').style.display = 'none'; $('stgUi').classList.add('on'); drawStages(true);
}
function closeStages() { if (!stg) return; stg = null; $('stgUi').className = ''; if (mode === 'game') { $('hud').style.display = ''; $('nav').style.display = ''; view.setActive(true); hud() } }
const STEP = 150, BASE = 110, nodeX = i => 50 + Math.sin(i * .95) * 28; // ด่านที่ i (เริ่ม 0 นับต่อกันทุกอาณาจักร) · % จากซ้าย
const K_BG = { k1: '#8ccc5e', k2: '#78bca0', k3: '#4a8a58', k4: '#8a5a4a' };
/* แผนที่ด่านต่อกันทุกอาณาจักร (ผู้ออกแบบ 6 ธ.ค.): อาณาจักร 1 ล่างสุด ไล่ขึ้นไป · ป้ายชื่ออาณาจักรคั่น · สีพื้นไล่ต่อกัน */
function drawStages(scroll) {
  const G = KINGDOMS.flatMap(K => STAGES[K.id].map((st, i) => ({ kid: K.id, K, n: i + 1, st }))), H = BASE * 2 + (G.length - 1) * STEP, y = i => H - BASE - i * STEP;
  let cur = G.findIndex(g => SL.isOpen(S, g.kid, g.n) && !SL.best(S, g.kid, g.n)); if (cur < 0) cur = G.length - 1; cur++;
  $('stgUi').className = 'on'; const W = $('stgUi').clientWidth || 390, stones = G.slice(1).flatMap((_, i) => { const x0 = nodeX(i) * W / 100, y0 = y(i), x1 = nodeX(i + 1) * W / 100, y1 = y(i + 1), d = Math.hypot(x1 - x0, y1 - y0), g = 40, g1 = 52, u = Math.max(0, d - g - g1), n = 3, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, ang = Math.atan2(x1 - x0, y0 - y1) * 180 / Math.PI;
    return Array.from({ length: n }, (_, j) => { const t = (g + u * (j + .5) / 3) / d, o = (j % 2 ? 7 : -7); return `<i class="sst ${i < cur - 1 ? 'on' : ''}" style="left:${x0 + (x1 - x0) * t + nx * o}px;top:${y0 + (y1 - y0) * t + ny * o}px;transform:translate(-50%,-50%) rotate(${ang + (j % 2 ? 8 : -8)}deg)"></i>` }) }).join('');
  const nodes = G.map(({ kid, n, st }, i) => { const b = SL.best(S, kid, n), open = SL.isOpen(S, kid, n), c = st.boss ? 'boss' : st.g ? 'guard' : '';
    return `<div class="snode ${c} ${b ? 'done' : open ? 'cur' : 'lock'}" data-k="${kid}" data-sn="${n}" style="left:${nodeX(i)}%;top:${y(i)}px"><b>${open ? (st.boss ? '👑' : st.g ? '⚔️' : SL.gNum(kid, n)) : '🔒'}</b>${st.g && open ? `<small>${SL.gNum(kid, n)}</small>` : ''}${st.mat ? `<span class="smat">${ITEMS[st.mat[0]].ic}</span>` : ''}<div class="sstar">${open ? starRow(b) : ''}</div></div>` }).join('');
  let gi = 0; const bands = KINGDOMS.map((K, k) => { const len = STAGES[K.id].length, top = k === KINGDOMS.length - 1 ? 0 : y(gi + len) + STEP / 2, bot = k ? y(gi) + STEP / 2 : H, nxt = KINGDOMS[k + 1], c = K_BG[K.id] || '#8ccc5e', c2 = nxt ? K_BG[nxt.id] : '#bfe8ff', sy = y(gi) + (k ? STEP / 2 : 62), mx = k ? (nodeX(gi - 1) + nodeX(gi)) / 2 : 50, side = !k ? '' : mx > 50 ? 'left:14px;right:auto' : 'right:14px;left:auto';
      gi += len; return `<div class="sband" style="top:${top}px;height:${bot - top}px;background:linear-gradient(to top,${c} 0,${c} 55%,${c2} 100%)"></div><div class="ksign" style="top:${sy}px;${side}"><span class="pill">${K.ic} ${K.name}${SL.kOpen(S, K.id) ? '' : ' 🔒'} · ⭐ ${SL.stars(S, K.id)}/${STAR_MAX(K.id)}</span></div>` }).join('');
  const tot = KINGDOMS.reduce((a, K) => a + SL.stars(S, K.id), 0), totM = KINGDOMS.reduce((a, K) => a + STAR_MAX(K.id), 0);
  $('stgUi').innerHTML = `<div class="smap"><div class="spath" style="height:${H}px">${bands}${stones}${nodes}</div></div><div class="sfoot"></div><div class="stop"><span class="pill">🗺️ ผจญภัย</span><span class="pill">⭐ ${tot}/${totM}</span></div>
    <div class="eback tap" data-sg="back">✕</div>`; /* ปุ่มกลับแถบล่างแบบเดียวกับร้าน (ผู้ออกแบบ 6 ธ.ค.) */
  if (scroll) { const m = $('stgUi').querySelector('.smap'); m.scrollTop = y(cur - 1) - m.clientHeight * .6 }
}
$('stgUi').addEventListener('click', e => {
  const g = e.target.closest('[data-sg]'); if (g) { if (g.dataset.sg === 'back') return closeStages(); return }
  const wx = e.target.closest('[data-wx]'); if (wx) return expePop(wx.dataset.wx); const ws = e.target.closest('[data-wsw]'); if (ws) return sweepPop(ws.dataset.wsw);
  const wk = e.target.closest('[data-wk]'); if (wk) { const kid = wk.dataset.wk, K = KINGDOMS.find(k => k.id === kid);
    if (IL.has(kid)) return IL.islandOpen(S, kid) ? islEnter(kid) : toast(`🔒 เก็บ 🗺️ เศษแผนที่ให้ครบ ${FRAG_NEED} ชิ้นก่อน`);
    if (!SL.kOpen(S, kid)) return toast(`🔒 ชนะบอสด่าน ${SL.gNum(...K.need)} ก่อน`); return openStages(kid) } /* เกาะที่ยังไม่มีแผนที่เกาะ = แผนที่ด่านแบบเดิม */
  const nd = e.target.closest('[data-sn]'); if (!nd) return; const n = +nd.dataset.sn, kid = nd.dataset.k; stg.kid = kid; if (IL.has(kid)) { if (!IL.islandOpen(S, kid)) return toast('🔒 ยังไปเกาะนี้ไม่ได้'); return islEnter(kid) } /* 🏝️ อาณาจักรที่มีแผนที่เกาะ = เข้าเกาะ */ if (!SL.isOpen(S, kid, n)) { const K = KINGDOMS.find(k => k.id === kid); return toast(n === 1 && K.need ? `🔒 ชนะบอสด่าน ${SL.gNum(...K.need)} ก่อน` : '🔒 ผ่านด่านก่อนหน้าก่อน') } stagePop(kid, n);
});
function stagePop(kid, n) {
  const st = STAGES[kid][n - 1], b = SL.best(S, kid, n), team = S.team.map(id => S.pets.find(p => p.id === id)).filter(Boolean), q0 = EL.preview(), M = ITEMS[st.mat[0]];
  const foes = SL.foes(kid, n).map(e => { const sp = e.wild != null ? SPECIES[e.wild] : FOES[e.k]; return `<div class="cell"><span>${sp.ic}</span><b>Lv ${e.lv}</b><small>${e.guardian ? (st.boss ? '👑 บอส' : '⚔️ ตัวคุม') : 'ธาตุ' + ELEM[sp.el]}</small></div>` }).join('');
  const cond = q0.map((q, i) => `<div class="scond ${b > i ? 'on' : ''}"><i>★</i>${EL.qText(q)}${i ? '' : ' <b style="color:#c0503a">(หลัก)</b>'}</div>`).join('');
  pop(`<h2>${st.boss ? '👑 ' : st.g ? '⚔️ ' : ''}ด่าน ${SL.gNum(kid, n)}</h2><div class="sstar big" style="text-align:center">${starRow(b)}</div>
    <div class="s" style="text-align:center;margin:2px 0 6px">🗺️ แผนที่สุ่มใหม่ทุกครั้ง · สำรวจ ${RUN_SEC / 60} นาที · นาทีสุดท้ายมอนสเตอร์วิ่งเข้าหา<br>ชนะหัวหน้า = จบด่านทันที · ทำเควสรองก่อนไปหาหัวหน้า</div>
    <div class="s" style="margin:6px 2px 4px">เควส = ดาว (ต้องทำเควสหลักถึงผ่าน)</div>${cond}
    <div class="s" style="margin:8px 2px 4px">${st.g ? (st.boss ? 'บอส' : 'ตัวคุม') : 'หัวหน้าด่าน'} (ออกมาทีละตัว · ชนะภายใน ${BAT_SEC / 60} นาที)</div><div class="grid">${foes}</div>
    <div class="s" style="margin:8px 2px 4px">รางวัล</div><div class="row" style="background:#fff3c8"><span class="ic">🎒</span><div><b>ของที่เก็บได้ในด่าน</b><div class="s">วัตถุดิบเด่น ${M.ic} ${M.name}${b ? '' : ` · ผ่านครั้งแรก 🪙 +${FIRST_COIN(SL.gNum(kid, n), st)}${FIRST_GEM(st) ? ` · 💎 +${FIRST_GEM(st)}` : ''}`}</div></div></div>${(() => { const sp = SL.shardSp(kid, n), ok = SL.shardReady(S, kid, n); if (sp == null) return ''; return `<div class="row" style="background:#f4ecff"><span class="ic">${pic(sp)}${rtag(sp)}</span><div style="flex:1"><b>🧩 เศษ${SPECIES[sp].name} ×${STAGE_SHARD}</b><div class="s">ชนะหัวหน้าด่าน · ด่านละครั้งต่อสัปดาห์ · ${ok ? 'สัปดาห์นี้ยังไม่ได้รับ' : '✓ รับแล้ว · รีเซ็ตวันจันทร์'}</div></div></div>` })()}
    ${(() => { const tp = teamPow(), rp = recPow(kid, n), ok = tp >= rp, hard = tp < rp * .8;
      return `<div class="spow ${ok ? 'ok' : hard ? 'bad' : 'mid'}"><div><small>ทีมเรา</small><b>⚔️${tp}</b></div><div><small>แนะนำ</small><b>⚡${rp}</b></div><span>${ok ? '✓ พร้อมสู้' : hard ? '⚠️ ยากมาก' : 'สู้ได้ ลุ้นๆ'}</span></div>` })()}
    <div class="s" style="margin:8px 2px 4px">ทีม</div><div style="display:flex;gap:6px">${team.map(p => `<span class="pill">${pic(p.sp, 22)} Lv ${p.lv}</span>`).join('')}</div>
    <div style="display:flex;gap:8px;margin-top:12px"><div class="btn big" data-go style="flex:2">🗺️ ออกสำรวจ</div></div><div class="wfx" data-x>✕</div>`,
    e => { if (e.target.closest('[data-go]')) { close(); startStage(kid, n) } });
}
// ---------- 🗺️ แผนที่ไม่รู้จบ (ผู้ออกแบบ 5 ธ.ค.): สุ่มใหม่ทุกรอบ · 3 เควส = 3 ดาว · 3 นาที (หยุดตอนสู้) · นาทีสุดท้ายมอนสเตอร์ไล่ · ชาวสวนเดินคนเดียว ----------
let ex = null, run = null, exEnding = false;
function startStage(kid, n, seed) {
  if (!S.team.some(id => S.pets.find(p => p.id === id))) return toast('ยังไม่มีสัตว์ในทีม');
  const st = STAGES[kid][n - 1], L = st.foes[0];
  if (!ex) ex = createExploreView({ renderer: R, canvas: cv, overlay: ov, hooks: { onPick: exPick, onMob: exMob, onLead: exLead, target: exTarget } });
  run = EL.newRun(kid, n, seed); exEnding = false; run.auto = localStorage.getItem('kealeefarm_exauto') === '1';
  ex.start({ seed: run.seed, look: advL(), theme: kid, mat: st.mat[0], mobs: mobKinds(st), lead: { k: L[0], wild: L[0] === 'pet' ? L[2] : undefined, big: !!st.g, ic: st.boss ? '👑' : st.g ? '⚔️' : '⭐', label: st.boss ? '👑 บอส' : st.g ? '⚔️ ตัวคุม' : '⭐ หัวหน้าด่าน' } });
  stg = null; $('stgUi').className = ''; if (build) nav('farm'); view.setActive(false); view.hideTools(); $('hud').style.display = 'none'; $('nav').style.display = 'none';
  ex.setAuto(run.auto); exResume(); toast(run.auto ? `🤖 ออโต้ · เก็บของ ${RUN_SEC / 60} นาที แล้ว${st.boss ? 'บอส' : 'หัวหน้า'}จะมาเอง` : `🗺️ ด่าน ${SL.gNum(kid, n)} · สำรวจ ${RUN_SEC / 60} นาที แล้ว${st.boss ? '👑 บอส' : st.g ? '⚔️ ตัวคุม' : '⭐ หัวหน้า'}จะมาเอง`);
}
function exResume(g = 0) { mode = 'explore'; ex.setActive(true); ex.grace(g); resize(); $('exHud').classList.add('on'); exHud() }
const exItems = got => Object.entries(got).map(([k, v]) => `+${v}${ITEMS[k].ic}`).join(' ');
function exPick(it) {
  const before = EL.stars(run), q = run.q.map(EL.done), got = EL.pick(run, it); exHud(); exQuestToast(q);
  if (it.t === 'chest') return '🎁 ' + exItems(got); if (it.t === 'dig') return '✨ ขุดเจอ! ' + exItems(got);
  if (it.t === 'lost') return `🐾 ${SPECIES[it.sp].name} กลับบ้านแล้ว ` + exItems(got); return exItems(got);
}
/* เป้าของเควสสุ่ม ⭐3 → ลูกศรชี้ (ผู้ออกแบบ 5 ธ.ค.) */
function exTarget() { if (!run || run.over) return null; const q = run.q[2]; if (!q || EL.done(q)) return null; const ic = EL.QUEST[q.k].ic;
  if (q.k === 'mat') return { t: 'res', k: EL.stage(run).mat[0], ic }; return ['chest', 'lost', 'dig', 'mob'].includes(q.k) ? { t: q.k, ic } : null }
function exQuestToast(was) { run.q.forEach((q, i) => { if (!was[i] && EL.done(q)) i && toast(`★ เควสสำเร็จ: ${EL.qText(q)}`) }) }
function exMob(it) {
  exToBattle([{ ...mobOf(EL.stage(run), it.k), tier: SL.tierOf(run.kid) }], { kind: 'mob', id: it.id, label: `👾 ${FOES[it.k].name}` }, `👾 เจอ ${FOES[it.k].name}! ชนะภายใน ${BAT_SEC / 60} นาที`);
}
function exLead() { const st = EL.stage(run); exToBattle(SL.foes(run.kid, run.n), { kind: 'lead', guard: !!st.g, label: st.boss ? '👑 บอส' : st.g ? '⚔️ ตัวคุม' : '⭐ หัวหน้าด่าน' }) }
function exToBattle(enc, ctx, msg) { ex.setActive(false); $('exHud').classList.remove('on'); startBattle(enc, { ...ctx, kid: run.kid, n: run.n }, msg) }
// HUD แผนที่: โครงสร้างสร้างครั้งเดียว · อัปเดตเฉพาะส่วนที่เปลี่ยน (ปุ่มไม่หลุดระหว่างแตะ)
const setH = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h } };
function exHud() {
  if (!run) return; const H = $('exHud'), t = Math.ceil(run.left), st = EL.stage(run);
  if (!H.firstChild || H._run !== run) { H._run = run; H.innerHTML = `<div class="atop exTop"><span class="pill exTime"></span><span class="pill exNo"></span></div><div class="exQ"></div><div class="exBag"></div><div class="exE"></div><div class="exNav ${localStorage.getItem('kealeefarm_exmenu') === '0' ? 'hide' : ''}"><div class="exMore"><div class="tap" data-ex="pause"><b>⏸️</b>พัก</div><div class="tap" data-ex="quit"><b>🏳️</b>ออก</div><div class="tap exAuto" data-ex="auto"><b>🤖</b>ออโต้</div></div><div class="tap exTog" data-ex="menu"><b class="o">✕</b><b class="c">☰</b><i></i></div></div>` }
  const q = s2 => H.querySelector(s2); q('.exTime').textContent = `⏱️ ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; q('.exTime').classList.toggle('red', EL.chase(run));
  q('.exAuto').classList.toggle('on', !!run.auto); q('.exTog').classList.toggle('on', !!run.auto);
  setH(q('.exNo'), `${st.boss ? '👑' : st.g ? '⚔️' : '⭐'} ด่าน ${SL.gNum(run.kid, run.n)}`);
  setH(q('.exQ'), run.q.map((x, i) => `<div class="${EL.done(x) ? 'ok' : ''}"><i>★</i><span>${EL.qText(x)}${i ? '' : ' <b>(หลัก)</b>'}</span><span class="n">${x.k === 'safe' ? (x.n ? '✓' : '✗') : `${Math.min(x.n, x.need)}/${x.need}`}</span></div>`).join(''));
  setH(q('.exBag'), ({ k2: ['coin', 'clay', 'reed', 'wood'], k3: ['coin', 'hardwood', 'mushroom', 'wood'], k4: ['coin', 'lavastone', 'ember', 'stone'] }[run.kid] || ['coin', 'wood', 'stone', 'fiber']).map(k => `<span class="pill">${ITEMS[k].ic} ${run.bag[k] || 0}</span>`).join(''));
  setH(q('.exE'), EL.leadDone(run) ? '<div class="btn big exEnd" data-ex="end">🏁 จบด่าน</div>' : '');
}
let exWarned = false;
function exTick(dt) {
  const red0 = EL.chase(run); EL.tick(run, dt); ex.update(dt, EL.chase(run));
  if (!red0 && EL.chase(run) && !EL.leadDone(run)) { const w = document.createElement('div'); w.className = 'exWarn'; w.textContent = '⚠️ มอนสเตอร์ตื่นแล้ว!'; $('exHud').appendChild(w); setTimeout(() => w.remove(), 2200) }
  if (run && EL.bossTime(run) && mode === 'explore') { const st = EL.stage(run); toast(`⏰ ครบ ${RUN_SEC / 60} นาที! ${st.boss ? '👑 บอส' : st.g ? '⚔️ ตัวคุม' : '⭐ หัวหน้าด่าน'}มาแล้ว`); return exLead() }
  if (run && run.over === 'time') exEnd();
}
/* ⏸️ หยุดพัก (ผู้ออกแบบ 6 ธ.ค.): ป๊อปอัปเปิดอยู่ = เวลาด่าน/เวลาสู้หยุด · สลับแอป = หยุดพักให้อัตโนมัติ */
function pausePop() {
  if (modal.classList.contains('on')) return; if (mode === 'battle' && bat) return batPause(); if (!run || run.over) return; const fight = false, t = Math.max(0, Math.ceil(run.left));
  pop(`<h2>⏸️ หยุดพัก</h2><div class="s" style="text-align:center;margin:8px 0">เวลาหยุดอยู่ · ${fight ? 'เวลาสู้' : 'เวลาด่าน'}เหลือ ⏱ ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}</div>
    <div class="btn big" data-x>▶️ เล่นต่อ</div>${fight ? '' : '<div class="btn big sec" data-pq style="margin-top:8px">🏳️ ออกจากด่าน</div>'}`, e => { if (e.target.closest('[data-pq]')) { close(); $('exHud').querySelector('[data-ex="quit"]').click() } });
}
document.addEventListener('visibilitychange', () => { if (document.hidden && (mode === 'battle' && bat || run && !run.over && mode === 'explore')) pausePop() });
$('exHud').addEventListener('click', e => {
  const a = e.target.closest('[data-ex]'); if (!a || !run || mode !== 'explore') return;
  if (a.dataset.ex === 'end') { run.over = 'done'; return exEnd() }
  if (a.dataset.ex === 'menu') { const n = $('exHud').querySelector('.exNav'), h = n.classList.toggle('hide'); localStorage.setItem('kealeefarm_exmenu', h ? '0' : '1'); return }
  if (a.dataset.ex === 'auto') { run.auto = !run.auto; localStorage.setItem('kealeefarm_exauto', run.auto ? '1' : '0'); ex.setAuto(run.auto); toast(run.auto ? '🤖 ออโต้: เก็บของ/ตีมอนสเตอร์เอง · ครบเวลาหัวหน้ามาเอง' : '🕹️ เล่นเอง: แตะพื้นเพื่อเดิน · ครบเวลาหัวหน้ามาเอง'); return exHud() }
  if (a.dataset.ex === 'pause') return pausePop();
  if (a.dataset.ex === 'quit') pop(`<h2>🏳️ ออกจากด่าน?</h2><div class="s" style="text-align:center;margin:8px 0">${EL.leadDone(run) ? 'ผ่านเควสหลักแล้ว · ได้ของที่เก็บมาครบ' : `ยังไม่ชนะหัวหน้าด่าน · ได้ของแค่ ${FAIL_PART * 100}% ของที่เก็บมา`}</div><div style="display:flex;gap:8px"><div class="btn big sec" data-x style="flex:1">สำรวจต่อ</div><div class="btn big" data-q style="flex:1">ออก</div></div>`,
    e2 => { if (e2.target.closest('[data-q]')) { close(); run.over = EL.leadDone(run) ? 'done' : 'quit'; exEnd() } });
});
// จบรอบ: ผ่าน = ของทั้งหมด + ดาว (+ โบนัส/แบบแปลนครั้งแรก) · ไม่ผ่าน = ของ 10%
function exEnd() {
  if (exEnding) return; exEnding = true; ex.setActive(false); ex.freeze(true); $('exHud').classList.remove('on');
  const { kid, n } = run, st = EL.stage(run), res = EL.result(run), rec = SL.record(S, kid, n, res.stars), hasNext = n < STAGES[kid].length, why = { time: '⏰ หมดเวลา', lose: '😵 แพ้', quit: '🏳️ ออกจากด่าน', done: '⚔️ ชนะหัวหน้าด่าน' }[run.over] || '';
  const got = { ...res.got }; let extra = '';
  if (rec.first) { const bonus = FIRST_COIN(SL.gNum(kid, n), st); got.coin = (got.coin || 0) + bonus; extra += `<div class="s" style="text-align:center">🪙 รวมโบนัสผ่านครั้งแรก +${bonus}</div>`;
    const gm = FIRST_GEM(st); if (gm) { got.gem = (got.gem || 0) + gm; extra += `<div class="s" style="text-align:center">💎 ชนะ${st.boss ? 'บอส' : 'ตัวคุม'}ครั้งแรก +${gm}</div>` } }
  if (res.ok && SL.shardSp(kid, n) != null) { const sh = SL.claimShard(S, kid, n), sp = SL.shardSp(kid, n);
    extra += sh ? `<div class="row" style="background:#f4ecff"><span class="ic">${pic(sp)}${rtag(sp)}</span><div style="flex:1"><b>🧩 เศษ${SPECIES[sp].name} +${sh.n}</b><div class="s">มี ${S.shard[sp]} ชิ้น · ${PL.has(S, sp) ? 'ใช้อัปดาวที่ 🐾' : `แลกน้องได้ที่ 🛒 → 🧩 (ต้องใช้ ${PL.tradeCost(sp)})`}</div></div></div>`
      : `<div class="s" style="text-align:center;margin-top:6px">🧩 เศษ${SPECIES[sp].name}ของด่านนี้รับแล้วสัปดาห์นี้ · รีเซ็ตวันจันทร์</div>` }
  const sto = F.stash(S, got); if (sto.sold) extra += `<div class="s" style="text-align:center;color:#c07a10">📦 ที่เก็บเต็ม · ขายของที่เกินให้แล้ว +${sto.sold}🪙</div>`; save(S);
  const cond = run.q.map((q, i) => `<div class="scond ${res.ok && EL.done(q) ? 'on' : ''}"><i>★</i>${EL.qText(q)} <span class="s">${q.k === 'safe' ? (q.n ? '✓' : '✗') : `${Math.min(q.n, q.need)}/${q.need}`}</span></div>`).join(''), cells = itemCells(got);
  let then = null;
  const html = res.ok ? `<h2>🏆 ผ่านด่าน ${SL.gNum(kid, n)}!</h2><div class="s" style="text-align:center">${why}</div><div class="sstar big" style="text-align:center">${starRow(res.stars)}</div>${cond}${rec.gain ? `<div class="s" style="text-align:center;margin:4px 0">⭐ +${rec.gain} ดาวใหม่</div>` : ''}
      <div class="s" style="margin:8px 2px 4px">ของที่ได้</div><div class="grid">${cells || '<div class="s">ไม่มี</div>'}</div>${extra}
      <div style="display:flex;gap:8px;margin-top:10px"><div class="btn big sec" data-rs="retry" style="flex:1">🔁 อีกครั้ง</div>${hasNext ? '<div class="btn big" data-rs="next" style="flex:1">ด่านถัดไป ▶</div>' : '<div class="btn big" data-x style="flex:1">แผนที่</div>'}</div>`
    : `<h2>${why || '😵 ไม่ผ่าน'}</h2><div class="s" style="text-align:center;margin:4px 0 8px">ยังไม่ชนะหัวหน้าด่าน · ได้ของ ${FAIL_PART * 100}% จากที่เก็บมา</div>${cond}
      <div class="s" style="margin:8px 2px 4px">ของที่ได้</div><div class="grid">${cells || '<div class="s" style="grid-column:1/-1;text-align:center">ไม่ได้อะไรเลย</div>'}</div>
      <div class="s" style="text-align:center;margin-top:6px">กลับไปฝึกน้องให้เก่งขึ้น หรือพาตัวที่ชนะทางธาตุมา</div>
      <div style="display:flex;gap:8px;margin-top:10px"><div class="btn big sec" data-x style="flex:1">แผนที่</div><div class="btn big" data-rs="retry" style="flex:1">🔁 ลองอีกครั้ง</div></div>`;
  pop(html, e => { const b = e.target.closest('[data-rs]'); if (b) { then = b.dataset.rs; close() } });
  const m = $('modal'), obs = new MutationObserver(() => { if (m.classList.contains('on')) return; obs.disconnect(); run = null; mode = 'game'; view.setActive(true); resize(); openStages(kid); if (then === 'retry') stagePop(kid, n); if (then === 'next') stagePop(kid, n + 1) });
  obs.observe(m, { attributes: true, attributeFilter: ['class'] });
}
// ---------- 🏝️ เกาะผจญภัย (ผู้ออกแบบ 6 ธ.ค. · docs/PLAN-island.md): แผนที่ทำมือ · หมอก · ผ่านด่านได้ของ → เปิดอุปสรรค · เลือดน้องค้าง · ทีมล้มหมด = กลับฟาร์ม ----------
let iv = null, isl = null;
const islOf = () => KINGDOMS.map(K => K.id).find(k => IL.has(k) && IL.islandOpen(S, k) && IL.ensure(S, k).frag < FRAG_NEED); /* เกาะที่ยังไม่จบ (ปุ่มผจญภัยพาไปเลย) */
const islStars = b => '★'.repeat(b) + '☆'.repeat(3 - b);
const advL = () => S.boat ? advLook(S.look) : S.look; /* 🧭 ชุดนักผจญภัยบนเกาะ/ในด่าน (หลังคัตซีนเรือ) */
/* ⛵ ผจญภัยครั้งแรก (ผู้ออกแบบ 7 ธ.ค.): เจอเรือ → เปลี่ยนชุดในเรือ → ชุดนักผจญภัย → ออกเรือไปเกาะ · ข้ามได้ · ครั้งเดียว (S.boat) */
function boatIntro() {
  if (build) nav('farm'); view.setActive(false); view.hideTools(); $('hud').style.display = 'none'; $('nav').style.display = 'none'; mode = 'boat';
  if (!bs) bs = createBoatScene({ renderer: R, canvas: cv }); resize();
  const el = document.createElement('div'); el.className = 'iCine bCine'; el.innerHTML = '<i></i><i></i><p></p><b class="btn sec">ข้าม ⏭</b>'; app.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
  const p = el.querySelector('p'); el.querySelector('b').onclick = () => bs.skip();
  bs.start(S.look, advLook(S.look), t => { p.textContent = t; p.classList.toggle('on', !!t) }).then(() => {
    el.remove(); S.boat = 1; save(S); mode = 'game'; $('hud').style.display = ''; $('nav').style.display = ''; view.setActive(true); resize(); hud();
    toast('🧭 ได้ชุดนักผจญภัยแล้ว! (ใส่ตอนผจญภัย)'); nav('adv') });
}
function islCfg(kid) {
  const g = IL.grid(kid);
  return { grid: g, look: advL(), pos: IL.entry(S, kid), pet: (teamPets().find(p => IL.hp(S, p.id) > 0) || teamPets()[0] || {}).sp,
    seen: i => IL.seenI(S, kid, i), seenAt: (x, z) => IL.seen(S, kid, x, z), camp: n => { const st = STAGES[kid][n - 1], f = SL.foes(kid, n)[0]; return { boss: !!st.boss, g: !!st.g, lead: () => f.wild != null ? PETS[f.wild][2]() : (MOBS[f.k] || MOBS.shroom)() } }, mobs: isl ? (isl.mobs || IL.mobSpots(kid)).filter(m => !isl.dead.has(m.id)) : [], walkAt: (x, z) => { const i = g.at(x, z); return i >= 0 && !isl.blk[i] }, isOpen: id => IL.isOpen(S, kid, id), chestOpen: id => IL.ensure(S, kid).chest.includes(id), fixed: id => (IL.ensure(S, kid).fix || []).includes(id), finDone: () => IL.finDone(S, kid),
    fixReady: id => IL.canFix(S, kid, id).ok, route: (a, b) => IL.route(S, kid, a, b), near: (p, from) => IL.near(S, kid, p, from), los: (a, b) => IL.los(kid, isl.blk, a, b),
    gather: COZY ? IL.gatherSpots(kid).map(G => ({ ...G, ic: ITEMS[G.mat].ic })) : [], gotGat: id => !!(isl && isl.gat.has(id)),
    nodeState: n => { const gone = IL.campGone(S, kid, n), b = SL.best(S, kid, n), can = IL.reachable(S, kid, ISLANDS[kid].nodes[n], iv ? iv.pos : IL.entry(S, kid)); return { gone, cls: b ? 'done' : can ? 'cur' : 'dim', html: `${n === 10 ? '👑' : n}${b ? `<i>${islStars(b)}</i>` : ''}` } } };
}
// ---------- 🗺️ แผนที่โลก (ผู้ออกแบบ 7 ธ.ค.): 1 จุด = 1 เกาะ · เกาะที่เปิดแล้วเห็นภาพเกาะจริง (หมอกตามที่สำรวจ) · เกาะที่ยังไม่เปิด = เมฆ 🔒 · ทางเรือเชื่อมเกาะ ----------
let snapR = null, snapV = null; const islPics = {};
function islPicture(kid, big) { /* big = ภาพใหญ่ไว้ตรวจงาน (tools/test) */
  if (big) { const W = 420 * big, H = 460 * big, r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H); r.setClearColor(0x2a2236, 1);
    const v = createIslandView({ renderer: r, canvas: r.domElement, overlay: document.createElement('div'), hooks: { onStep: () => false, onArrive() {} } }); setLineRes(W * .7, H * .7); v.start(kid, { ...islCfg(kid), snap: 1, pos: [99, 99] }); v.snapshot(W, H); const u = r.domElement.toDataURL('image/png'); r.dispose(); resize(); return u }
  const k = IL.ensure(S, kid), key = [k.fog, k.used.length, k.chest.length, SL.stars(S, kid)].join('|'); if (islPics[kid] && islPics[kid].key === key) return islPics[kid].url;
  const W = 420, H = 460; if (!snapR) { snapR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); snapR.setPixelRatio(1); snapR.setSize(W, H); snapR.setClearColor(0, 0);
    snapV = createIslandView({ renderer: snapR, canvas: snapR.domElement, overlay: document.createElement('div'), hooks: { onStep: () => false, onArrive() {} } }) }
  setLineRes(W * .7, H * .7); snapV.start(kid, { ...islCfg(kid), snap: 1, pos: [99, 99] }); snapV.snapshot(W, H); const url = snapR.domElement.toDataURL('image/png'); resize();
  islPics[kid] = { key, url }; return url;
}
const W_POS = [[38, 0], [62, 1], [38, 2], [62, 3]]; /* ตำแหน่งเกาะ (% จากซ้าย · ลำดับจากล่างขึ้นบน) */
function openWorld() {
  SL.ensure(S); stg = { kid: 'world' }; if (build) nav('farm'); view.setActive(false); view.hideTools(); $('hud').style.display = 'none'; $('nav').style.display = 'none';
  const U = $('stgUi'), W = U.clientWidth || 390, VH = U.clientHeight || 844, wide = W > VH; /* 📐 v0.72.2 จอแนวนอน: เกาะเรียงซ้าย→ขวา ย่อให้พอดีความสูง เห็นทั้งแผนที่ */
  const cur = Math.max(0, KINGDOMS.findIndex(K => !(IL.has(K.id) ? IL.ensure(S, K.id).frag >= FRAG_NEED : SL.best(S, K.id, 10))));
  const AV = VH - 76, sc = wide ? Math.max(.4, Math.min(1, AV / 400)) : 1, SX = 290 * sc, H = wide ? AV : 230 * 2 + (KINGDOMS.length - 1) * 330, WW = wide ? Math.max(W, SX * (KINGDOMS.length - 1) + 260 * sc) : W;
  const px = i => wide ? (WW - SX * (KINGDOMS.length - 1)) / 2 + i * SX : (W_POS[i] || [50])[0] * W / 100, y = i => wide ? AV / 2 - 14 * sc + (i % 2 ? -1 : 1) * AV * .06 : H - 230 - i * 330;
  const open = K => IL.has(K.id) ? IL.islandOpen(S, K.id) : SL.kOpen(S, K.id);
  const isles = KINGDOMS.map((K, i) => { const o = open(K), has = IL.has(K.id), st = SL.stars(S, K.id), fr = has ? IL.ensure(S, K.id).frag : 0;
    const pic = o && has ? `<img class="wpic" src="${islPicture(K.id)}">` : `<div class="wblob ${o ? K.id : 'lock'}"><span>${o ? K.ic : '☁️'}</span></div>`;
    const sub = !o ? `🔒 ${i && IL.has(KINGDOMS[i - 1].id) ? `🗺️ เศษแผนที่${KINGDOMS[i - 1].name} ${IL.ensure(S, KINGDOMS[i - 1].id).frag}/${FRAG_NEED}` : 'ผ่านเกาะก่อนหน้าก่อน'}` : `⭐ ${st}/${STAR_MAX(K.id)}${has ? ` · 🗺️ ${fr}/${FRAG_NEED}` : ' · แผนที่ด่าน'}`;
    return `<div class="wisl ${o ? '' : 'lock'} ${i === cur ? 'cur' : ''}" data-wk="${K.id}" style="left:${px(i)}px;top:${y(i)}px${sc < 1 ? `;transform:translate(-50%,-50%) scale(${sc.toFixed(3)})` : ''}">${pic}${i === cur && o ? '<i class="wboat">⛵</i>' : ''}<div class="wname"><b>${K.ic} ${K.name}</b><small>${sub}</small></div>${XL.isOpen(S, K.id) ? wActs(K.id) : ''}</div>` }).join('');
  const route = KINGDOMS.slice(1).map((_, i) => { const x0 = px(i), x1 = px(i + 1), y0 = y(i), y1 = y(i + 1);
    return wide ? `<path d="M${x0 + 110 * sc} ${y0} C ${(x0 + x1) / 2} ${y0}, ${(x0 + x1) / 2} ${y1}, ${x1 - 110 * sc} ${y1}" class="${i < cur ? 'on' : ''}"/>` : `<path d="M${x0} ${y0 - 60} C ${x0} ${(y0 + y1) / 2}, ${x1} ${(y0 + y1) / 2}, ${x1} ${y1 + 90}" class="${i < cur ? 'on' : ''}"/>` }).join('');
  const tot = KINGDOMS.reduce((a, K) => a + SL.stars(S, K.id), 0), totM = KINGDOMS.reduce((a, K) => a + STAR_MAX(K.id), 0);
  $('stgUi').className = 'on world' + (wide ? ' wide' : ''); $('stgUi').innerHTML = `<div class="smap"><div class="spath" style="height:${H}px;width:${WW}px"><svg class="wroute" width="${WW}" height="${H}">${route}</svg>${isles}</div></div><div class="sfoot"></div><div class="stop"><span class="pill">🗺️ แผนที่โลก</span><span class="pill">⭐ ${tot}/${totM}</span></div>
    <div class="eback tap" data-sg="back">✕</div>`;
  const m = $('stgUi').querySelector('.smap'); if (wide) m.scrollLeft = px(cur) - m.clientWidth / 2; else m.scrollTop = y(cur) - m.clientHeight * .45;
}
// ---------- 🧭 ส่งน้องสำรวจ + ⚡ กวาดแคมป์ (ผู้ออกแบบ 7 ธ.ค.) · ตรรกะ src/expe/logic.js ----------
const hm = ms => { const m = Math.floor(ms / 60e3); return m >= 60 ? `${Math.floor(m / 60)} ชม. ${m % 60} นาที` : `${m} นาที` };
const sweepN = kid => STAGES[kid].reduce((a, _, i) => a + (SL.canSweep(S, kid, i + 1) ? SL.shardLeft(S, kid, i + 1) : 0), 0);
function wActs(kid) { const e = XL.cur(S, kid), t = e ? (XL.full(e) ? '🎒 เต็มแล้ว!' : hm(XL.elapsed(e))) : 'ว่าง', n = sweepN(kid);
  return `<div class="wact"><span class="tap ${e && XL.full(e) ? 'hot' : ''}" data-wx="${kid}">🧭 สำรวจ · ${t}</span><span class="tap ${n ? '' : 'dim'}" data-wsw="${kid}">⚡ กวาด ${n}</span></div>` }
const itemsTxt = o => Object.entries(o).map(([k, v]) => `${ITEMS[k] ? ITEMS[k].ic : k}${fmt(v)}`).join(' ') || '—';
function expePop(kid, pick = []) {
  const K = KINGDOMS.find(k => k.id === kid), E = EXPE[kid], e = XL.cur(S, kid), back = () => openWorld();
  if (e) { const ms = XL.elapsed(e), pv = XL.preview(S, kid, e.pets, ms), fl = XL.full(e);
    pop(`<h2>🧭 สำรวจ${K.name}</h2><div style="display:flex;gap:8px;justify-content:center;margin:4px 0">${e.pets.map(id => { const p = S.pets.find(q => q.id === id); return p ? `<span class="pill">${pic(p.sp, 26)} Lv ${p.lv}</span>` : '' }).join('')}</div>
      <div class="bar" style="width:100%;margin:6px 0"><i style="width:${ms / EXPE_MAX * 100}%"></i></div><div class="s" style="text-align:center">${fl ? '🎒 เต็มแล้ว (8 ชม.) · รับของได้เลย' : `สำรวจมา ${hm(ms)} / 8 ชม.`}</div>
      <div class="list" style="margin-top:8px">${pv.none ? `<div class="row"><span class="ic">⏳</span><div><b>ยังไม่ได้ของ</b><div class="s">ต้องสำรวจอย่างน้อย 15 นาที (อีก ${hm(EXPE_MIN - ms + 59e3)})</div></div></div>`
        : `<div class="row"><span class="ic">🎒</span><div><b>${itemsTxt(pv.items)}</b><div class="s">✨ +${fmt(pv.exp)}${pv.gemRolls ? ` · 💎 ลุ้น ${pv.gemRolls} ครั้ง` : ''}</div></div></div>`}</div>
      <div style="display:flex;gap:8px;margin-top:12px"><div class="btn big" data-rc style="flex:2">${pv.none ? '↩️ เรียกกลับ' : '🎒 เรียกกลับ + รับของ'}</div></div><div class="wfx" data-x>✕</div>`, ev => {
      if (!ev.target.closest('[data-rc]')) return; if (pv.none && !ev.target.closest('[data-rc]').dataset.ok) { const b = ev.target.closest('[data-rc]'); b.dataset.ok = 1; b.textContent = 'ยังไม่ได้ของ · แตะอีกครั้งเพื่อเรียกกลับ'; return }
      const r = XL.recall(S, kid); after(); view.sync && view.sync(); if (!r || r.none) { toast('↩️ น้องกลับมาแล้ว (ยังไม่ได้ของ)'); close(); return back() }
      pop(`<h2>🎒 น้องกลับจากสำรวจ!</h2><div class="s" style="text-align:center">สำรวจ ${hm(r.h * 3600e3)}</div><div class="list" style="margin-top:8px"><div class="row"><span class="ic">🎒</span><div><b>${itemsTxt(r.items)}</b><div class="s">✨ +${fmt(r.exp)}${r.sold ? ` · คลังเต็ม ขายเป็น 🪙${fmt(r.sold)}` : ''}</div></div></div>
        ${r.gem ? `<div class="row" style="background:#e8f4ff"><span class="ic">💎</span><div><b>เจอเพชร +${r.gem}!</b></div></div>` : ''}${r.ups.map(([id]) => { const p = S.pets.find(q => q.id === id); return `<div class="row"><span class="ic">${pic(p.sp, 28)}</span><div><b>✨ ${petName(p)} พร้อมอัปเลเวล</b></div></div>` }).join('')}</div>
        <div class="btn big" data-x style="margin-top:12px">เยี่ยม!</div>`); hud(); back() });
    return }
  const cand = S.pets.filter(p => !S.team.includes(p.id) && !PL.away(S, p.id)).sort((a, b) => BL.petPower(b) - BL.petPower(a)), per = pick.length ? XL.preview(S, kid, pick, 3600e3) : null, bo = XL.bonus(S, kid, pick);
  pop(`<h2>🧭 ส่งน้องสำรวจ${K.name}</h2><div class="s" style="text-align:center">ได้ของตามเวลาจริง สูงสุด 8 ชม. · ต่ำกว่า 15 นาทีไม่ได้อะไร<br>น้องในทีมสู้ส่งไม่ได้ · เลือก 1–${EXPE_PETS} ตัว (${pick.length}/${EXPE_PETS})</div>
    <div class="xgrid">${cand.map(p => `<div class="xit ${pick.includes(p.id) ? 'on' : ''}" data-xp="${p.id}">${pick.includes(p.id) ? '<i>✓</i>' : ''}${pic(p.sp, 36)}<b>Lv ${p.lv}</b><small>⚔️${BL.petPower(p)}</small></div>`).join('') || '<div class="s" style="grid-column:1/-1;text-align:center;margin:10px">ไม่มีน้องว่าง (น้องนอกทีม) · ได้น้องเพิ่มจาก 🥚 ไข่</div>'}</div>
    <div class="row" style="margin-top:8px"><span class="ic">⏱️</span><div><b>ต่อชั่วโมง: ${per ? itemsTxt(per.items) : itemsTxt({ ...E.mats, coin: E.coin })}</b><div class="s">EXP +${E.exp} ต่อตัว · 💎 ลุ้น ${EXPE_GEM[0] * 100}% ทุกชั่วโมง${per ? ` · ${pick.length}/${EXPE_PETS} ตัว` : ' (3 ตัว)'}${bo > 0 ? ` · 💪 แรงกว่าแนะนำ ของ +${Math.round(bo * 100)}%` : ''}</div></div></div>
    <div style="display:flex;gap:8px;margin-top:12px"><div class="btn big ${pick.length ? '' : 'off'}" data-xgo style="flex:2">🧭 ส่งสำรวจ</div></div><div class="wfx" data-x>✕</div>`, ev => {
    const c = ev.target.closest('[data-xp]'); if (c) { const id = +c.dataset.xp; if (pick.includes(id)) return expePop(kid, pick.filter(q => q !== id)); if (pick.length >= EXPE_PETS) return toast(`เลือกได้ ${EXPE_PETS} ตัว`); return expePop(kid, [...pick, id]) }
    if (!ev.target.closest('[data-xgo]')) return; const why = XL.can(S, kid, pick); if (why) return toast(why); XL.send(S, kid, pick); after(); view.sync && view.sync(); close(); toast(`🧭 ส่งน้อง ${pick.length} ตัวไปสำรวจ${K.name}แล้ว`); back() });
}
// ---------- 🐾 งานน้อง (ผู้ออกแบบ 7 ธ.ค.): 🪵 โรงผลิตไม้ · ⛏️ เหมือง · 🎣 ท่าน้ำ · ตรรกะ src/job/logic.js ----------
const SUIT_TXT = ['ปกติ', 'เหมาะ', 'เหมาะมาก'], SUIT_CL = ['', 'ok', 'best'];
/* 🐾 v0.51 หน้างานน้อง (โรงไม้ · เหมือง · ท่าน้ำ) แบบเดียวกับโรงครัว (ผู้ออกแบบ 8 ธ.ค.): น้อง 1 ตัว · หัว petHead · ความจุ · เก็บ · ⬆ ขั้น = หน้าอัป (jobPop โหมด up) */
function jobMain(site) {
  JB.trim(S, site); const K = JB.kindOf(site), J = JOB[K], again = () => jobMain(site); JB.tick(S, site); const j = JB.job(S, site), c = JB.cap(S, site), p = JB.pets(S, site)[0], sp = JB.speed(S, site), ph = JB.perHour(S, site), nx = JB.nextSec(S, site), gotN = Object.keys(j.got).length;
  const sub = !p ? 'ยังไม่มีน้องทำงาน' : !sp ? '😫 น้องเหนื่อย · ให้อาหาร' : j.n >= c ? 'เต็มแล้ว · เก็บก่อนทำต่อ' : `${fmt(Math.round(ph))} ชิ้น/ชม. · ชิ้นต่อไป ${Math.ceil(nx)} วิ`;
  pop(`<h2>${J.ic} ${J.name}</h2><div class="pbody">${petHead(site)}<div class="pfoot">
    <div class="prun ${j.n >= c ? 'done' : ''}"><b>ความจุ ${fmt(j.n)}/${fmt(c)}</b><small>${sub}</small><i class="tbar"><i style="width:${c ? Math.min(100, j.n / c * 100) : 0}%"></i></i></div>
    ${K === 'fish' ? `<div class="s" style="text-align:center">📖 สมุดปลา ${BEL.bookN(S)} ชนิด · ชนิดใหม่ได้ 💎</div>` : ''}
    <div class="btn big ${gotN ? 'gold' : 'off'}" data-jc>${gotN ? 'เก็บ ' + itemsTxt(j.got) : 'ยังไม่มีของ'}</div></div></div>
    <div class="wfx" data-x>✕</div>`, e => {
    if (e.target.closest('[data-pup]')) return upPop(site, again);
    if (e.target.closest('[data-pswap]')) return jobPop(site, true, again);
    if (e.target.closest('[data-sfeed]')) { if (!p) { toast(`🐾 ส่งน้องมา${J.verb}ก่อน`); return jobPop(site, true, again) } return workFeedPop(site, again) }
    if (e.target.closest('[data-jc]')) { if (!gotN) return toast('ยังไม่มีของ'); const g = JB.collect(S, site); if (g.full && !g.n && !g.got.gem) return toast('คลังเต็ม · ขายของในคลังก่อน'); sfx('harvest'); toast(`${J.ic} เก็บ ${itemsTxt(g.got)}${g.full ? ' · คลังเต็ม ของที่เหลือรออยู่' : ''}`); after(); view.sync && view.sync(); return again() } });
}
/* ⬆ v0.76.9 หน้าอัปที่ผลิต (ผู้ออกแบบ 10 ธ.ค.: หน้าเก่าดูแปลก ไม่เหมือนหน้างาน): ภาพที่ผลิต · ขั้นตอนนี้ → ขั้นถัดไป · เทียบผล · ของที่ใช้ (มี/ต้องใช้) · ปุ่มอัปใหญ่ · กลับ */
function upPop(site, back) {
  const K = JB.kindOf(site), J = JOB[K], j = JB.job(S, site), lv = j.lv || 0, cl = J.lvs[lv] || {}, nl = J.lvs[lv + 1], uc = JB.upCost(S, site), lk = JB.upLock(S, site), ok = JB.canUp(S, site), again = () => upPop(site, back);
  const o = site.includes(':') ? S.objs.find(q => q.id === +site.split(':')[1]) : null, icon = o ? bic(o.k) : `<span style="font-size:50px;line-height:1">${J.ic}</span>`;
  const eff = (L, R) => [L.sp && !(R && R.sp === L.sp) && `⚡ เร็ว ×${L.sp.toFixed(2)}`, L.cap && !(R && R.cap === L.cap) && `📦 ความจุ ${fmt(L.cap)}`, L.crop && `${CROPS[L.crop].ic} ปลด${CROPS[L.crop].name}`].filter(Boolean).join('<br>') || '—'; /* R = ขั้นก่อน → โชว์แค่ที่เปลี่ยน */
  const extra = K === 'mine' ? '⛏️ ขุดได้แร่ลึกขึ้น' : K === 'fish' ? '🎣 ได้ปลาดีขึ้น' : '';
  pop(`<h2>⬆ อัป${J.name}</h2><div class="upv"><div class="upic">${icon}</div>
    <div class="uplv"><span>ขั้น ${lv + 1}</span>${nl ? `<b>➜</b><span class="nx">ขั้น ${lv + 2}</span>` : '<span class="nx">⭐ สูงสุด</span>'}<small>/${J.lvs.length}</small></div></div>
    ${nl ? `<div class="upcmp"><div><small>ตอนนี้</small><b>${eff(cl)}</b></div><i>➜</i><div class="nx"><small>ขั้น ${lv + 2}</small><b>${eff(nl, cl)}</b></div></div>
    ${extra ? `<div class="s" style="text-align:center;margin-top:4px">${extra}</div>` : ''}
    <div class="upcost"><small>ใช้</small>${costH(uc)}</div>
    ${lk ? `<div class="wlock" style="margin-top:6px">🔒 ${lk}</div>` : ''}
    <div class="btn big ${ok ? 'gold' : 'off'}" data-ju style="margin-top:8px">⬆ อัปเป็นขั้น ${lv + 2}</div>` : `<div class="upcmp one"><div><small>ตอนนี้</small><b>${eff(cl)}</b></div></div><div class="s" style="text-align:center;margin-top:8px">⭐ ขั้นสูงสุดแล้ว</div>`}
    <div class="btn big sec" data-jb style="margin-top:8px">กลับ</div>`, e => {
    if (e.target.closest('[data-jb]')) { close(); return back ? back() : null }
    if (e.target.closest('[data-ju]')) { if (lk) return toast('🔒 ' + lk); if (!JB.upgrade(S, site)) return toast(uc ? 'ของไม่พอ: ' + cost(uc) : 'ขั้นสูงสุดแล้ว'); sfx('pop'); toast(`⬆ ${J.name}ขั้น ${JB.job(S, site).lv + 1}!`); after(); view.sync && view.sync(); o && view.clearFx && view.clearFx(o); close(); return back ? back() : again() } }) }
function jobPop(site, pickMode = false, back = null) {
  if (!pickMode && !back && !JB.isSt(site)) return jobMain(site);
  const J = JOB[JB.kindOf(site)], again = (pm = false) => jobPop(site, pm, back); JB.tick(S, site); const j = JB.job(S, site), c = JB.cap(S, site), ps = JB.pets(S, site), sl = JB.slots(S, site), ph = JB.perHour(S, site), nx = JB.nextSec(S, site), uc = JB.upCost(S, site), nl = J.lvs[j.lv + 1];
  if (pickMode) { const cand = JB.cands(S, site), stBack = (JB.isSt(site) || JB.slots(S, site) === 1) && back, cur = JB.pets(S, site)[0];
    return pop(`<h2>${J.ic} ${stBack && cur ? 'เปลี่ยนน้อง' : 'เลือกน้อง'}ไป${J.verb}</h2>${stBack && cur ? `<div class="s" style="text-align:center">ตอนนี้: ${pic(cur.sp, 22)} ${petName(cur)} · เลือกตัวใหม่ = สลับตัว</div>` : ''}<div class="s" style="text-align:center">น้องในทีมสู้/ออกสำรวจส่งไม่ได้ · น้องที่ทำงานสู้/สำรวจไม่ได้<br>ธาตุที่เหมาะ: ${Object.entries(J.suit).map(([e, v]) => `${ELEM[e]} ×${v}`).join(' · ')} · เลเวลน้อง +2%/Lv</div>
      <div class="xgrid">${cand.map(p => { const t = JB.suitTag(site, p); return `<div class="xit jsuit${t}" data-jp="${p.id}">${pic(p.sp, 36)}<b>Lv ${p.lv}</b><small>${SUIT_TXT[t]} ×${JB.mulOf(site, p).toFixed(2)}</small></div>` }).join('') + (S.team.length > 1 ? S.team.map(id => S.pets.find(q => q.id === id)).filter(p => p && !JB.busy(S, p.id)).map(p => `<div class="xit jteam" data-jp="${p.id}" data-jt="1">${pic(p.sp, 36)}<b>Lv ${p.lv}</b><small>⚔️ ในทีม · แตะ = ออกจากทีมมาทำงาน</small></div>`).join('') : '') || '<div class="s" style="grid-column:1/-1;text-align:center;margin:10px">ไม่มีน้องว่าง (น้องนอกทีม) · ได้น้องเพิ่มจาก 🥚 ไข่</div>'}</div>
      ${stBack && cur ? `<div class="btn big sec" data-jrall style="margin-top:10px">${pic(cur.sp, 22)} เรียก${petName(cur)}กลับ (ไม่มีน้องทำงาน)</div>` : ''}<div class="btn big sec" data-jb style="margin-top:10px">กลับ</div>`, e => {
      if (e.target.closest('[data-jb]')) { if (stBack) { close(); return back() } return again() }
      if (e.target.closest('[data-jrall]')) { for (const p of JB.pets(S, site)) JB.unassign(S, site, p.id); after(); view.sync && view.sync(); toast('เรียกน้องกลับแล้ว'); close(); return back() }
      const c2 = e.target.closest('[data-jp]'); if (!c2) return; if (c2.dataset.jt && !PL.setTeam(S, +c2.dataset.jp, false)) return toast('ทีมต้องมีน้องอย่างน้อย 1 ตัว'); /* v0.60.2 น้องในทีม (เช่น ฟักจากไข่) ย้ายมาทำงานได้เลย */ if (stBack) for (const p of JB.pets(S, site)) JB.unassign(S, site, p.id); /* ที่ผลิตน้อง 1 ตัว: เลือกใหม่ = เปลี่ยนตัว */ const why = JB.can(S, site, +c2.dataset.jp); if (why) return toast(why);
      JB.assign(S, site, +c2.dataset.jp); after(); view.sync && view.sync(); if (stBack) { close(); toast('🐾 ส่งน้องแล้ว'); return back() } again() }) }
  const slotsH = Array.from({ length: sl }, (_, i) => { const p = ps[i]; return p ? `<div class="xit on ${JB.fresh(p) ? '' : 'tired'}" data-jr="${p.id}">${pic(p.sp, 36)}${enTag(p)}<b>Lv ${p.lv}</b><small>${SUIT_TXT[JB.suitTag(site, p)]} · แตะเพื่อเรียกกลับ</small></div>` : `<div class="xit" data-jadd><b style="font-size:26px">＋</b><small>ส่งน้อง</small></div>` }).join('');
  const L0 = JB.L(S, site), tiredN = JB.tired(S, site).length, r = c ? j.n / c : 0, gotN = Object.keys(j.got).length, st = JB.isSt(site), spd = JB.speed(S, site);
  pop(`<h2>${J.ic} ${J.name} <span class="s">ขั้น ${j.lv + 1}/${J.lvs.length}</span></h2>
    ${st ? `<div class="gcap ${spd ? '' : 'full'}"><b>${spd ? (L0.cap ? `📦 ความจุต่อรอบ ${L0.cap} · เร็ว ×${spd.toFixed(2)}` : `ความเร็ว ×${spd.toFixed(2)}`) : 'ยังไม่มีน้อง'}</b><small>${spd ? `ของเสร็จเร็วขึ้นตามน้องที่ส่ง · ${J.verb}` : `ส่งน้องก่อนถึงจะ${J.verb}ได้ · เรียกกลับหมด = คิวหยุดรอ`}</small></div>` : `<div class="gcap ${r >= 1 ? 'full' : r >= .9 ? 'warn' : ''}"><b>ความจุ ${fmt(j.n)}/${fmt(c)}</b><small>${r >= 1 ? 'เต็ม! หยุดผลิต · แตะเก็บ' : ph ? `${fmt(Math.round(ph))} ชิ้น/ชม.${nx != null ? ` · ชิ้นต่อไป ${Math.ceil(nx)} วิ` : ''}` : 'ยังไม่มีน้องทำงาน'}</small><i class="tbar"><i style="width:${Math.min(100, r * 100)}%"></i></i></div>
    <div class="row" style="margin-top:6px"><span class="ic">📦</span><div style="flex:1;text-align:left"><b>${gotN ? itemsTxt(j.got) : 'ยังไม่มีของ'}</b>${JB.kindOf(site) === 'fish' ? `<div class="s">📖 สมุดปลา ${BEL.bookN(S)} ชนิด · ชนิดใหม่ได้ 💎</div>` : ''}</div><div class="btn ${gotN ? 'gold' : 'off'}" data-jc>เก็บ</div></div>`}
    <div class="s" style="margin:8px 2px 2px">🐾 น้องทำงาน ${ps.length}/${sl}${tiredN ? ` · <b style="color:#d04a3a">😫 เหนื่อย ${tiredN} ตัว หยุดทำงาน</b>` : ''}</div><div class="xgrid">${slotsH}</div>
    ${ps.length ? `<div class="stbtns"><div class="btn ${tiredN ? 'gold' : 'sec'}" data-jfeed>🍲 ให้อาหาร <small>${tiredN ? 'น้องเหนื่อย' : `ทำต่อได้ ~${hlTxt(JB.hoursLeft(S, site))}`}</small></div></div>` : ''}
    ${nl ? `<div class="row" style="margin-top:6px;background:#fff6d8"><span class="ic">⬆</span><div style="flex:1;text-align:left"><b>ขั้น ${j.lv + 2}: ${nl.crop ? `ปลด ${CROPS[nl.crop].ic} ${CROPS[nl.crop].name}` : st ? (nl.cap ? `ความจุต่อรอบ ${nl.cap}` : `เร็ว ×${nl.sp}`) : `ความจุ ${fmt(nl.cap)}`}${JB.kindOf(site) === 'mine' ? ' · แร่ลึกขึ้น' : JB.kindOf(site) === 'fish' ? ' · ปลาดีขึ้น' : ''}</b><div class="s">${costH(uc)}</div></div><div class="btn ${JB.canUp(S, site) ? 'gold' : 'off'}" data-ju>อัป</div></div>` : '<div class="s" style="text-align:center;margin-top:6px">⭐ ขั้นสูงสุดแล้ว</div>'}
    <div class="btn big sec" data-${back ? 'jb' : 'x'} style="margin-top:8px">${back ? 'กลับ' : 'ปิด'}</div>`, e => {
    if (e.target.closest('[data-jb]')) { close(); return back() }
    if (e.target.closest('[data-jadd]')) return again(true);
    if (e.target.closest('[data-jfeed]')) return workFeedPop(site, () => again());
    const rm = e.target.closest('[data-jr]'); if (rm) { JB.unassign(S, site, +rm.dataset.jr); after(); view.sync && view.sync(); return again() }
    if (e.target.closest('[data-jc]')) { if (!gotN) return toast('ยังไม่มีของ'); const g = JB.collect(S, site); if (g.full && !g.n && !g.got.gem) return toast('คลังเต็ม · ขายของในคลังก่อน'); sfx('harvest'); toast(`${J.ic} เก็บ ${itemsTxt(g.got)}${g.full ? ' · คลังเต็ม ของที่เหลือรออยู่' : ''}`); bagBump(); lvUp(g.up); after(); view.sync && view.sync(); return again() }
    if (e.target.closest('[data-ju]')) { if (!JB.upgrade(S, site)) return toast(uc ? 'ของไม่พอ: ' + cost(uc) : 'ขั้นสูงสุดแล้ว'); toast(`⬆ ${J.name}ขั้น ${j.lv + 1}!`); after(); view.sync && view.sync(); return again() } });
}
// ---------- 📋 ออเดอร์รายวัน (ผู้ออกแบบ 7 ธ.ค.) · ตรรกะ src/order/logic.js ----------
const itInfo = k => FOODS[k] || ITEMS[k] || CROPS[k] || { ic: '❔', name: k };
function orderPop() {
  const O = OR.ensure(S), done = O.list.filter(o => o.done).length, rr = OR.rerollLeft(S);
  const card = (o, i) => { const ok = OR.canDo(S, o), r = OR.reward(o, S.lv);
    const lines = o.lines.map(L => { const it = itInfo(L.k), h = OR.haveN(S, L);
      return `<div class="oln ${o.done || h >= L.n ? 'ok' : ''}"><span class="ic">${it.ic}</span><b>${it.name}${L.q ? ` <span class="qtag q${L.q}">${QUAL[L.q].ic} ${QUAL[L.q].name}ขึ้นไป</span>` : ''}</b><em>${o.done ? '✓' : `${Math.min(h, L.n)}/${L.n}`}</em></div>` }).join('');
    return `<div class="ocard ${o.done ? 'done' : ok ? 'ok' : ''}"><div class="owho">${o.who}${o.done ? '<i>✓ ส่งแล้ว</i>' : ''}</div>${lines}
      <div class="orw"><span>🪙 ${fmt(r.coin)} <small style="font-weight:600;color:#8a7a5a">+${r.xp} EXP</small></span>${o.done ? '' : `${rr > 0 ? `<div class="btn sec" data-orr="${i}">🔄</div>` : ''}<div class="btn ${ok ? '' : 'off'}" data-ogo="${i}">📦 ส่งของ</div>`}</div></div>` };
  pop(`<h2>📋 ออเดอร์วันนี้</h2><div class="s" style="text-align:center">ส่งของได้ 🪙 1.5 เท่าของราคาขาย (ขอเกรดดาว 2 เท่า) · ออเดอร์ใหม่ทุกเที่ยงคืน</div>
    <div class="bar" style="width:100%;margin:8px 0 2px"><i style="width:${done / ORD_N * 100}%"></i></div><div class="s" style="text-align:center">${O.gem ? `🎁 ส่งครบ ${ORD_N} ใบแล้ว · ได้ 💎${ORD_GEM}` : `ส่งแล้ว ${done}/${ORD_N} · ครบ ${ORD_N} ใบได้ 💎${ORD_GEM}`}${rr > 0 ? ' · 🔄 เปลี่ยนออเดอร์ได้อีก ' + rr + ' ครั้ง' : ''}</div>
    <div style="max-height:56vh;overflow:auto;margin-top:6px">${O.list.map(card).join('')}</div><div class="wfx" data-x>✕</div>`, e => {
    const g = e.target.closest('[data-ogo]'); if (g) { const i = +g.dataset.ogo; if (!OR.canDo(S, O.list[i])) return toast('ของยังไม่ครบ'); const r = OR.deliver(S, i); if (!r) return; after(); toast(`📦 ส่งของแล้ว! +${fmt(r.coin)}🪙`); if (r.gem) toast(`🎁 ส่งครบ ${ORD_N} ใบ! +${r.gem}💎`); if (r.up) lvUp(r.up); return orderPop() }
    const rr = e.target.closest('[data-orr]'); if (rr) { if (!OR.reroll(S, +rr.dataset.orr)) return toast('วันนี้เปลี่ยนออเดอร์ครบแล้ว'); after(); toast('🔄 เปลี่ยนออเดอร์แล้ว'); return orderPop() } });
}
function sweepOne(kid, n) {
  const r = XL.sweep(S, kid, n); if (!r) return null; after(); hud();
  toast(`⚡ กวาดด่าน ${SL.gNum(kid, n)} · ${itemsTxt(r.items)}${r.shard ? ` · 🧩${SPECIES[r.shard.sp].name} +${r.shard.n}` : ''}`); if (r.ups.length) toast('✨ พร้อมอัปเลเวล: ' + r.ups.map(([id]) => petName(S.pets.find(q => q.id === id))).join(' · '));
  return r;
}
function sweepPop(kid) {
  const K = KINGDOMS.find(k => k.id === kid);
  const rows = STAGES[kid].map((st, i) => { const n = i + 1, b = SL.best(S, kid, n), left = SL.shardLeft(S, kid, n), ok = SL.canSweep(S, kid, n), sp = SL.shardSp(kid, n);
    return `<div class="row ${ok ? '' : 'dim'}"><span class="ic">${st.boss ? '👑' : st.g ? '⚔️' : '⛺'}</span><div style="flex:1"><b>ด่าน ${SL.gNum(kid, n)} ${'★'.repeat(b)}${'☆'.repeat(3 - b)}</b><div class="s">${b < 3 ? 'ต้องได้ 3 ดาวก่อน' : `เหลือ ${left}/${SHARD_WEEK} ครั้งสัปดาห์นี้`}${sp != null ? ` · 🧩 ${SPECIES[sp].name}` : ''}</div></div><div class="btn ${ok ? '' : 'off'}" data-swn="${n}">⚡ กวาด</div></div>` }).join('');
  pop(`<h2>⚡ กวาดแคมป์${K.name}</h2><div class="s" style="text-align:center">แคมป์ 3 ดาว ได้รางวัลทันที (เหรียญ ของ ✨ ทีม เศษน้อง)<br>แคมป์ละ ${SHARD_WEEK} ครั้ง/สัปดาห์ (รวมกับสู้เอง) · รีเซ็ตทุกวันจันทร์</div><div class="list" style="max-height:52vh;overflow:auto;margin-top:6px">${rows}</div>
    <div class="wfx" data-x>✕</div>`, ev => { const b = ev.target.closest('[data-swn]'); if (!b) return; const n = +b.dataset.swn; if (!SL.canSweep(S, kid, n)) return toast(SL.best(S, kid, n) < 3 ? 'ต้องได้ 3 ดาวก่อน' : 'ครบโควตาสัปดาห์นี้แล้ว'); sweepOne(kid, n); sweepPop(kid); openWorld() });
}
function islEnter(kid) {
  if (!S.team.some(id => S.pets.find(p => p.id === id))) return toast('ยังไม่มีสัตว์ในทีม');
  IL.ensure(S, kid); closeStages(); stg = null; $('stgUi').className = ''; if (build) nav('farm'); view.setActive(false); view.hideTools(); $('hud').style.display = 'none'; $('nav').style.display = 'none';
  if (!iv) iv = createIslandView({ renderer: R, canvas: cv, overlay: ov, hooks: { onStep: islStep, onArrive: islArrive, onMob: islMob, onCamp: n => islFight(n), onCine: on => { const h = $('islHud'); h.style.transition = 'opacity .4s'; h.style.opacity = on ? 0 : ''; h.style.pointerEvents = on ? 'none' : '' }, onFar: () => toast('🌫️ ยังไปทางนั้นไม่ได้') } });
  isl = { kid, blk: IL.blocked(S, kid), saveT: 0, dead: new Set(), gat: new Set(), /* 🧺 จุดเก็บที่เก็บแล้วรอบนี้ */ mobs: S.tut ? tutMobs(kid, IL.entry(S, kid)) : IL.rollMobs(kid, Math.random, CT.first(S)).filter(m => !COZY || m.wild != null) }; /* 🌸 cozy มีแต่ภูตป่า */ const p = IL.entry(S, kid); IL.reveal(S, kid, ...p); iv.start(kid, islCfg(kid)); iv.fogSync();
  mode = 'island'; iv.setActive(true); resize(); $('islHud').classList.add('on'); $('islHud').innerHTML = ''; islHud(); save(S);
  toast(`🏝️ ${ISLANDS[kid].name} · แตะพื้นเพื่อเดิน ${COZY ? 'แวะ ⛺ แคมป์เพื่อช่วยเหลือ · เก็บของตามทาง' : 'แตะ ⭕ จุดด่านเพื่อสู้'}`);
  if (IL.finDue(S, kid)) setTimeout(() => { if (isl && isl.kid === kid && mode === 'island' && !iv.cine) islFinale(kid) }, 900);
  if (egEvDue()) setTimeout(egEvStart, 1400); /* 🥚 v0.76.6 */ /* เซฟเก่าชนะบอสแล้วแต่ยังไม่เห็นฉากจบ */
}
/* 🥚 v0.76.6 อีเวนต์แจกไข่ (ผู้ออกแบบ 10 ธ.ค.): Lv 3 เข้าเกาะ → ราชาตอไม้โผล่ (เกินกำลัง แพ้แน่) → ผู้ใหญ่บ้าน "ต้องมีเพื่อนมากกว่านี้" → ไข่ 3 แบบอย่างละใบ → ร้านแท็บไข่ · S.egEv = ทำแล้ว */
const EGEV_LV = 3, egEvDue = () => !S.egEv && !S.tut && (S.lv || 1) >= EGEV_LV && !window.__kfNoEgEv;
function egEvStart() { if (!isl || !egEvDue() || bat || iv.cine) return; const f = SL.foes('k1', 10)[0]; Object.assign(f, { lv: 30, guardian: true, gm: { hp: 6, pow: 4 } });
  iv.setActive(false); $('islHud').classList.remove('on'); if (COZY) return peaceWin([f], { egEv: 1, island: 1, kid: isl.kid }); startBattle([f], { kind: 'egEv', egEv: 1, island: 1, kid: isl.kid, label: '👑 ราชาตอไม้' }, '👑 ราชาตอไม้ตื่นแล้ว! ตัวใหญ่มาก…') }
function egEvEnd(r) { S.egEv = 1; S.eggs = S.eggs || {}; for (const k of ['egg0', 'egg', 'egg2']) S.eggs[k] = (S.eggs[k] || 0) + 1; save(S); bv.setActive(false); $('batHud').classList.remove('on'); bat = null;
  mode = 'island'; iv.setActive(true); iv.grace(3); $('islHud').classList.add('on'); resize(); islSync(); const V = ISLANDS.k1.village;
  pop(`<h2>${r === 'peace' ? '👑 ราชาตอไม้มาทักทาย!' : r === 'win' ? '😮 ชนะได้ด้วย!' : '😵 ราชาตอไม้แข็งแกร่งเกินไป'}</h2><div style="display:flex;gap:8px;align-items:flex-start;margin:6px 0 10px"><b style="font-size:30px">${V.chief.split(' ')[0]}</b><div class="s" style="background:#fff7e0;border-radius:12px;padding:8px 10px;text-align:left"><small>${V.chief.split(' ').slice(1).join(' ')}</small><br>เป็นอะไรไหม! ${r === 'win' ? 'เก่งมาก แต่' : 'ราชาตอไม้ยังเกินกำลังเรา · '}ทีมเดียวลุยต่อไม่ไหวหรอก ต้องมีเพื่อนมากกว่านี้<br>เอาไข่พวกนี้ไปนะ ฟักออกมาช่วยทั้งสู้ทั้งทำงานในฟาร์ม</div></div>
    <div class="grid">${Object.entries(EGGS).map(([k, e]) => `<div class="cell"><span>${e.ic}</span><b>${e.name}</b><small>ฟรี 1 ใบ</small></div>`).join('')}</div>
    <div class="btn big" data-eg style="margin-top:12px">🥚 ไปเปิดไข่</div>`, e => { if (!e.target.closest('[data-eg]')) return; close(); islLeave(); bcat = 'egg'; nav('build') }) }
function islLeave(msg) { if (!isl) return; IL.savePos(S, isl.kid, iv.pos); iv.setActive(false); $('islHud').classList.remove('on'); isl = null; mode = 'game'; $('hud').style.display = ''; $('nav').style.display = ''; view.setActive(true); resize(); view.sync(); save(S); hud(); if (msg) toast(msg) }
function islStep(x, z) { const n = IL.reveal(S, isl.kid, x, z); if ((isl.saveT -= 1) <= 0) { isl.saveT = 20; IL.savePos(S, isl.kid, [x, z]); save(S) } islHint(x, z); return n > 0 }
/* 👉 เดินเข้าใกล้จุดซ่อม (ซ่อมได้แล้ว) / อุปสรรค ครั้งแรก → คัตซีนชี้จุด (จำไว้ใน s.isl[kid].hint · ครั้งเดียวต่อจุด) */
function islHint(x, z) { if (window.__kfNoHint || S.tut || !iv || iv.cine || iv.animating || bat || $('modal').classList.contains('on')) return; const kid = isl.kid, I = ISLANDS[kid], k = IL.ensure(S, kid), h = k.hint || (k.hint = []);
  const g = iv.goal, toward = id => g && (g.t === 'fix' ? 'f' : 'o') + g.id === id; const near = (p, r) => Math.hypot(p[0] - x, p[1] - z) < r, mark = (id, p) => { h.push(id); IL.reveal(S, kid, p[0], p[1], 2.5); iv.fogSync(); save(S) }; /* เปิดหมอกรอบจุดให้เห็นชัด */
  for (const q of (I.village || {}).spots || []) if (!h.includes('f' + q.id) && !toward('f' + q.id) && IL.canFix(S, kid, q.id).ok && near(q.at, 6.5)) { mark('f' + q.id, q.at); return iv.hint(q.at[0], q.at[1], `${q.ic} ${q.t} พังอยู่ · แตะป้ายเพื่อซ่อม`) }
  for (const o of I.obs) if (!o.open && !h.includes('o' + o.id) && !toward('o' + o.id) && !IL.isOpen(S, kid, o.id) && near(o.at, 5)) { mark('o' + o.id, o.at); const use = (o.need || []).map(q => `${IITEMS[q].ic} ${IITEMS[q].t}`).join(' + ') || `น้องธาตุ${ELEM[o.el]}`; return iv.hint(o.at[0], o.at[1], `${o.ic} ${o.t} · ต้องใช้ ${use}`) } }
function islSync() { isl.blk = IL.blocked(S, isl.kid); iv.refresh(); islHud(); save(S) }
// 🏘️ ซ่อมหมู่บ้าน: ผู้ใหญ่บ้านเล่า → ค่าซ่อม → ซ่อม = ภาพเปลี่ยน + ปลดล็อกของแต่งฟาร์ม · ครบทุกจุด = รางวัล
function islFixPop(id) {
  const kid = isl.kid, V = ISLANDS[kid].village, q = IL.spot(kid, id), c = IL.canFix(S, kid, id); if (c.done) return; const B = BUILD[q.deco], [n, N] = IL.fixCount(S, kid);
  const say = `<div style="display:flex;gap:8px;align-items:flex-start;margin:6px 0 10px"><b style="font-size:30px">${V.chief.split(' ')[0]}</b><div class="s" style="background:#fff7e0;border-radius:12px;padding:8px 10px;text-align:left"><small>${V.chief.split(' ').slice(1).join(' ')}</small><br>${q.say}</div></div>`;
  const gift = B ? `<div class="s" style="text-align:center;margin-bottom:8px">${COZY ? 'ซ่อมเสร็จ ได้รับ' : 'ซ่อมเสร็จ ปลดล็อก'} <b>${bic(q.deco)} ${B.name}</b> ไว้แต่งฟาร์ม${COZY ? ' (มีชิ้นเดียว ✨)' : ''}</div>` : '';
  if (!c.ok) return pop(`<h2>${q.ic} ${q.t}</h2>${say}<div class="s" style="text-align:center;margin-bottom:12px">🔒 ผ่านด่าน ${c.need} ก่อนนะ แล้วค่อยกลับมาช่วย</div>${gift}<div class="btn big sec" data-x>ตกลง</div>`);
  const fc = IL.costOf(kid, id), ok = F.canPay(S, fc);
  pop(`<h2>${q.ic} ${q.t}</h2>${say}<div class="s" style="text-align:center;margin-bottom:6px">${COZY ? 'ของที่ต้องใช้ (หาได้บนเกาะนี้)' : 'ค่าซ่อม'} ${COZY ? costH(fc) : cost(q.cost)}</div>${gift}<div class="s" style="text-align:center;margin-bottom:10px"><small>ซ่อมแล้ว ${n}/${N} จุด · ครบได้ ${cost(V.done)}</small></div>
    <div style="display:flex;gap:8px"><div class="btn big sec" data-x style="flex:1">ไว้ก่อน</div><div class="btn big ${ok ? '' : 'sec'}" data-fix style="flex:2">🔨 ซ่อมเลย</div></div>`,
    e => { if (!e.target.closest('[data-fix]')) return; if (!F.pay(S, fc)) return toast((COZY ? '🧺 ของไม่พอ · เก็บเพิ่มบนเกาะ: ' : 'ของไม่พอ: ') + cost(fc)); close(); const r = IL.repair(S, kid, id); if (COZY && r && B) { S.store = S.store || {}; S.store[q.deco] = (S.store[q.deco] || 0) + 1 } /* 🎁 cozy ได้ของแต่งเข้าคลังเลย */
      if (r && r.all) for (const [k, v] of Object.entries(V.done)) S.inv[k] = (S.inv[k] || 0) + v;
      save(S); hud(); iv.fixAnim(id).then(() => { if (!isl) return; islSync();
      pop(`<h2>✨ ${q.t} กลับมาแล้ว!</h2>${B ? `<div style="text-align:center;font-size:46px;margin:6px 0">${bic(q.deco)}</div><div class="s" style="text-align:center;margin-bottom:10px">${COZY ? `ได้รับ <b>${B.name}</b> ✨ ชิ้นเดียวในโลก · อยู่ในคลังแล้ว วางได้ที่ ✏️ จัดฟาร์ม` : `ปลดล็อก <b>${B.name}</b> · สร้างได้ที่ 🛒 ร้าน → ตกแต่ง → 🔨 สร้างด้วยวัตถุดิบ`}</div>` : ''}${r && r.all ? `<div class="s" style="text-align:center;background:#fff7e0;border-radius:12px;padding:8px;margin-bottom:10px">🎉 ${V.thanks}<br>${cost(V.done)}</div>` : ''}<div class="btn big" data-x>เยี่ยม!</div>`) }) });
}
/* ของจากเกาะเข้า 🎒 เป้ (v0.45) · เต็ม = เข้าคลัง */
function islLoot(g) { const r = BG.loot(S, g); if (Object.keys(r.over).length) toast(r.sold ? `🎒 เป้เต็ม · เข้าคลัง/ขาย +${r.sold}🪙` : '🎒 เป้เต็ม · ส่งเข้าคลังแทน'); bagBump(); return r }
function islArrive(q) {
  const kid = isl.kid, I = ISLANDS[kid];
  if (q.t === 'node') return islNodePop(q.n);
  if (q.t === 'fix') return islFixPop(q.id);
  if (q.t === 'gat') { const G = IL.gatherSpots(kid).find(g => g.id === q.id); if (!G || isl.gat.has(G.id)) return; isl.gat.add(G.id); const n = IL.gatherGive(); islLoot({ [G.mat]: n }); sfx('coin'); iv.gatherFx(G.id); iv.pop(G.x, G.z, `+${n}${ITEMS[G.mat].ic}`); return islSync() } /* 🧺 เก็บของบนเกาะ */
  if (q.t === 'chest') { const g = IL.openChest(S, kid, q.id); if (!g) return; if (COZY) for (const [k] of IMATS[kid] || []) g[k] = CHEST_MAT; islLoot(g); iv.pop(...I.chests.find(c => c.id === q.id).at, '🎁 ' + Object.entries(g).map(([k, v]) => `+${v}${ITEMS[k].ic}`).join(' ')); return islSync() }
  const o = IL.obs(kid, q.id), c = IL.check(S, kid, q.id, IL.teamEls(S));
  if (c.done) return; if (c.shortcut) return toast(`${o.ic} ${o.t} · เปิดจากอีกฝั่ง (ผ่านด่าน ${c.shortcut} แล้วจะเปิดเอง)`);
  if (!c.ok) { const it = c.miss.map(k => `${IITEMS[k].ic} ${IITEMS[k].t}${IL.whereItem(kid, k) ? ` (ได้จากด่าน ${IL.whereItem(kid, k)})` : ''}`).join(' + ');
    return pop(`<h2>${o.ic} ${o.t}</h2><div class="s" style="text-align:center;margin:8px 0 12px">${c.el ? `ต้องมีน้องธาตุ${ELEM[c.el]}ในทีม (ที่ยังไม่หมดแรง)` : `ต้องใช้ ${it}`}</div><div class="btn big sec" data-x>ตกลง</div>`) }
  const use = (o.need || []).map(k => `${IITEMS[k].ic} ${IITEMS[k].t}`).join(' + ') || `น้องธาตุ${ELEM[o.el]}`;
  pop(`<h2>${o.ic} ${o.t}</h2><div class="s" style="text-align:center;margin:8px 0 12px">ใช้ ${use} เปิดทาง?${(o.need || []).some(k => !IITEMS[k].tool) ? '<br><small>ของที่ใช้แล้วหมด</small>' : ''}</div>
    <div style="display:flex;gap:8px"><div class="btn big sec" data-x style="flex:1">ไว้ก่อน</div><div class="btn big" data-use style="flex:2">✨ ใช้เลย</div></div>`,
    e => { if (!e.target.closest('[data-use]')) return; close(); IL.use(S, kid, q.id, IL.teamEls(S)); save(S); const ic = (o.need || []).map(k => IITEMS[k].ic).join('') || '✨'; iv.useAnim(q.id, ic).then(() => { islSync(); return iv.openCine(q.id) }).then(() => { if (isl) iv.pop(...o.at, `${o.ic} เปิดทางแล้ว!`) }) });
}
// 🍲 ป้อนอาหารฟื้นเลือด (ผู้ออกแบบ 6 ธ.ค.): แตะน้องในแถบทีม · เลือกน้อง → แตะอาหาร · ใช้อาหารจากครัว (S.food) · ฟื้นน้องที่หมดแรงได้ · go = อาณาจักรที่จะเข้าต่อเมื่อทีมฟื้น (เปิดจากปุ่มผจญภัย)
const hpCol = h => h > .5 ? '#5aa83a' : h > .2 ? '#e8b030' : '#e8503a';
const islFeedPop = () => islBagPop('item'); /* v0.60 ไม่มีป้อนฟื้นเลือดแล้ว */
// 🎒 กระเป๋า (ผู้ออกแบบ 6 ธ.ค.): แท็บ 🐾 น้อง = ทีม 3 ตัว + ป้อนอาหารฟื้นเลือด · แท็บ 🎒 ของ = ของผจญภัย + อาหาร
function islBagPop(tab = 'item', sel, go) {
  const team = teamPets(), kid = isl && isl.kid, onIsl = !!kid, fN = k => onIsl ? BG.count(S, k) : (S.food || {})[k] || 0, foods = Object.keys(HEAL_FOOD).filter(k => fN(k) > 0); /* v0.46 บนเกาะ = อาหารจากเป้เท่านั้น */
  const seg = kid ? `<div class="seg" style="justify-content:center">${[['item', '🎒 ของ']].map(([id, t]) => `<div class="tap ${tab === id ? 'on' : ''}" data-bt="${id}">${t}</div>`).join('')}</div>` : '';
  const tabs = e => { const t = e.target.closest('[data-bt]'); if (t) { islBagPop(t.dataset.bt, sel, go); return 1 } };
  if (tab === 'item' && kid) {
    const items = IL.items(S), I = ISLANDS[kid], have = Object.entries(IITEMS).filter(([id]) => items[id] > 0);
    const use = id => I.obs.filter(o => (o.need || []).includes(id)).map(o => `${o.ic} ${o.t}${IL.isOpen(S, kid, o.id) ? ' ✓' : ''}`).join(' · ');
    return pop(`<h2>🎒 กระเป๋า</h2>${seg}<div class="s" style="margin:4px 2px">🧰 ของผจญภัย</div>${have.length ? `<div class="list">${have.map(([id, it]) => `<div class="row"><span class="ic">${it.ic}</span><div style="flex:1"><b>${it.t}${items[id] > 1 ? ` ×${items[id]}` : ''}</b><div class="s">${it.tool ? '🔧 เครื่องมือ ใช้ได้ไม่หมด' : 'ใช้แล้วหมด'}${use(id) ? ` · ใช้เปิด ${use(id)}` : ''}</div></div></div>`).join('')}</div>` : '<div class="s" style="text-align:center;margin:8px 0">ยังไม่มีของ · ชนะหัวหน้าแคมป์ ⛺ เพื่อรับของ</div>'}
      <div class="s" style="margin:10px 2px 4px">🍲 อาหาร (ป้อนได้ที่แท็บ 🐾 น้อง)</div>${foods.length ? `<div class="grid">${foods.map(k => `<div class="cell"><span>${FOODS[k].ic}</span><b>×${fN(k)}</b><small>+${Math.round(HEAL_FOOD[k] * 100)}% ❤️</small></div>`).join('')}</div>` : '<div class="s" style="text-align:center;margin:6px 0">' + (onIsl ? 'ไม่มีอาหารในเป้ · ใส่อาหารลงเป้ก่อนออกจากฟาร์ม (🗄️ คลัง → 🍲)' : 'ไม่มีอาหาร · ทำได้ที่ 🏚️ โรงครัว / 🍳 ครัว หรือซื้อในร้าน') + '</div>'}
      <div class="s" style="text-align:center;margin-top:8px">🗺️ เศษแผนที่ ${IL.ensure(S, kid).frag}/${FRAG_NEED} · ครบ = เปิดเกาะถัดไป</div><div class="wfx" data-x>✕</div>`, tabs);
  }
  if (!team.length) return; if (!team.some(p => p.id === sel)) sel = team.slice().sort((a, b) => IL.hp(S, a.id) - IL.hp(S, b.id))[0].id;
  const p0 = team.find(p => p.id === sel), full = IL.hp(S, sel) >= 1, down = IL.teamDown(S, S.team);
  pop(`<h2>${kid ? '🎒 กระเป๋า' : '🍲 ป้อนอาหาร ฟื้นเลือด'}</h2>${seg}${down ? `<div class="s" style="text-align:center;margin-bottom:6px">😴 น้องในทีมหมดแรงทั้งทีม · ป้อนอาหาร หรือพักในฟาร์ม (เต็มใน ${HEAL_SEC / 60} นาที)</div>` : ''}
    <div class="list">${team.map(p => { const h = IL.hp(S, p.id); return `<div class="row tap ${p.id === sel ? 'on' : ''}" data-fp="${p.id}" style="${p.id === sel ? 'outline:2px solid #e8a030' : ''}"><span class="ic">${pic(p.sp, 30)}</span><div style="flex:1"><b>${SPECIES[p.sp].name} Lv ${p.lv}</b>
      <div class="bbar"><span>HP</span><i class="hp"><i style="width:${h * 100}%;background:${hpCol(h)}"></i></i><span>${Math.round(h * 100)}%</span></div></div>${h <= 0 ? '<span class="s">หมดแรง</span>' : ''}</div>` }).join('')}</div>
    <div class="s" style="margin:8px 2px 4px">🍲 ป้อน ${SPECIES[p0.sp].name} ${full ? '· เลือดเต็มแล้ว' : ''}</div>
    ${foods.length ? `<div class="grid">${foods.map(k => `<div class="cell tap ${full ? 'off' : ''}" data-ff="${k}"><span>${FOODS[k].ic}</span><b>×${fN(k)}</b><small>+${Math.round(HEAL_FOOD[k] * 100)}% ❤️</small></div>`).join('')}</div>` : '<div class="s" style="text-align:center;margin:6px 0">' + (onIsl ? 'ไม่มีอาหารในเป้ · ใส่อาหารลงเป้ก่อนออกจากฟาร์ม (🗄️ คลัง → 🍲)' : 'ไม่มีอาหาร · ทำได้ที่ 🏚️ โรงครัว / 🍳 ครัว หรือซื้อในร้าน') + '</div>'}
    <div style="display:flex;gap:8px;margin-top:10px">${go && !down ? '<div class="btn big" data-fgo style="flex:2">🏝️ ไปผจญภัย</div>' : ''}</div><div class="wfx" data-x>✕</div>`,
    e => { if (tabs(e)) return; const a = e.target.closest('[data-fp],[data-ff],[data-fgo]'); if (!a) return;
      if (a.hasAttribute('data-fgo')) { close(); return islEnter(go) }
      if (a.dataset.fp) return islBagPop('pet', +a.dataset.fp || a.dataset.fp, go);
      const r = onIsl ? (() => { const i = BG.ensure(S).sl.findIndex(x => x && x.k === a.dataset.ff); const h = i >= 0 && IL.hp(S, sel) < 1 ? IL.healBag(S, [sel], i) : null; return h && !h.why ? h : null })() : IL.eat(S, sel, a.dataset.ff); if (!r) return toast(full ? 'เลือดเต็มแล้ว' : 'ไม่มีอาหารนี้'); toast(`${FOODS[a.dataset.ff].ic} ${SPECIES[p0.sp].name} ❤️ ${Math.round(r.hp * 100)}%`); save(S); if (isl) islHud(); islBagPop('pet', sel, go) });
}
// 👾 ชนมอนสเตอร์เดินในทาง → สู้ 1 ตัว (ลูกกระจ๊อก) · ได้ EXP เหรียญ วัตถุดิบ · เลือดค้างเหมือนจุดด่าน
function islMob(m) {
  if (COZY) { iv.setActive(false); iv.freeze(false); return peaceWin([{ k: m.k, lv: m.lv, tier: m.tier, wild: m.wild }], { kind: 'mob', island: 1, kid: isl.kid, n: m.n, mob: m.id, mk: m.k }) } /* 🌸 ภูตป่า → จับเลย */
  iv.setActive(false); $('islHud').classList.remove('on'); iv.freeze(false);
  const nm = m.wild != null ? 'ภูตป่า ' + SPECIES[m.wild].name : FOES[m.k].name; startBattle([{ k: m.k, lv: m.lv, tier: m.tier, wild: m.wild }], { kind: 'mob', island: 1, kid: isl.kid, n: m.n, mob: m.id, mk: m.k, label: `👾 ${nm}` }, `👾 เจอ${nm}! ` + (m.wild != null ? 'ชนะแล้วจับได้ 🃏' : `ชนะภายใน ${BAT_SEC / 60} นาที`));
}
function islNodePop(n) {
  if (COZY) return campPop(n);
  const kid = isl.kid, st = STAGES[kid][n - 1], b = SL.best(S, kid, n), I = ISLANDS[kid], it = I.rew[n] && IITEMS[I.rew[n]];
  const foes = SL.foes(kid, n).map(e => { const sp = e.wild != null ? SPECIES[e.wild] : FOES[e.k]; return `<div class="cell"><span>${sp.ic}</span><b>Lv ${e.lv}</b><small>${e.guardian ? (st.boss ? '👑 บอส' : '⚔️ ตัวคุม') : 'ธาตุ' + ELEM[sp.el]}</small></div>` }).join('');
  const cond = [['⚔️ ชนะ (หลัก)'], ['🛡️ น้องในทีมรอดทุกตัว'], [`⏱️ ชนะภายใน ${STAR_SEC(st)} วิ`]].map(([t], i) => `<div class="scond ${b > i ? 'on' : ''}"><i>★</i>${t}</div>`).join('');
  const team = teamPets().map(p => `<span class="pill">${pic(p.sp, 22)} Lv ${p.lv}</span>`).join('');
  const tp = teamPow(), rp = recPow(kid, n);
  pop(`<h2>${st.boss ? '👑 ' : st.g ? '⚔️ ' : ''}ด่าน ${SL.gNum(kid, n)}</h2><div class="sstar big" style="text-align:center">${starRow(b)}</div>
    <div class="s" style="margin:6px 2px 4px">ดาว</div>${cond}
    <div class="s" style="margin:8px 2px 4px">${st.g ? (st.boss ? 'บอส' : 'ตัวคุม') : 'หัวหน้าด่าน'} (ออกมาทีละตัว)</div><div class="grid">${foes}</div>
    ${!b && (it || FRAG_AT.includes(n)) ? `<div class="row" style="background:#fff3c8;margin-top:8px"><span class="ic">${it ? it.ic : '🗺️'}</span><div><b>ผ่านครั้งแรกได้ ${[it && `${it.ic} ${it.t}`, FRAG_AT.includes(n) && '🗺️ เศษแผนที่'].filter(Boolean).join(' + ')}</b><div class="s">${it ? 'ใช้เปิดทางไปด่านถัดไป' : ''}</div></div></div>` : ''}
    <div class="spow ${tp >= rp ? 'ok' : tp < rp * .8 ? 'bad' : 'mid'}"><div><small>ทีมเรา</small><b>⚔️${tp}</b></div><div><small>แนะนำ</small><b>⚡${rp}</b></div><span>${tp >= rp ? '✓ พร้อมสู้' : tp < rp * .8 ? '⚠️ ยากมาก' : 'สู้ได้ ลุ้นๆ'}</span></div>
    <div class="s" style="margin:8px 2px 4px">ทีม · ❤️ เลือดเต็มทุกครั้งที่เริ่มสู้</div><div style="display:flex;gap:6px;flex-wrap:wrap">${team}</div>
    ${b >= 3 ? `<div class="btn big ${SL.canSweep(S, kid, n) ? '' : 'off'}" data-sw style="margin-top:10px">⚡ กวาด (ไม่ต้องสู้) · เหลือ ${SL.shardLeft(S, kid, n)}/${SHARD_WEEK} สัปดาห์นี้</div>` : ''}
    <div style="display:flex;gap:8px;margin-top:12px"><div class="btn big" data-go style="flex:2">⚔️ สู้</div></div><div class="wfx" data-x>✕</div>`,
    e => { if (e.target.closest('[data-sw]')) { if (!SL.canSweep(S, kid, n)) return toast('ครบโควตาสัปดาห์นี้แล้ว'); sweepOne(kid, n); close(); islSync(); return }
      if (!e.target.closest('[data-go]')) return; close(); islFight(n) });
}
// 🌸 cozy: แคมป์ = แวะช่วยหัวหน้าแคมป์ (ไม่มีต่อสู้) · ครั้งแรกได้ของ/เศษแผนที่เหมือนเดิม
const CAMP_ASK = ['หิวมาก ไม่ได้กินอะไรมาหลายวัน', 'ทำของหาย หาไม่เจอ', 'เหงา อยากมีเพื่อนเล่น', 'เต็นท์พัง นอนไม่หลับ', 'หลงทาง กลับบ้านไม่ถูก'];
function campPop(n) { const kid = isl.kid, st = STAGES[kid][n - 1], b = SL.best(S, kid, n), f = SL.foes(kid, n)[0], Q = f.wild != null ? SPECIES[f.wild] : FOES[f.k], it = ISLANDS[kid].rew[n] && IITEMS[ISLANDS[kid].rew[n]];
  const who = st.boss ? '👑 ' + Q.name : Q.name, ask = CAMP_ASK[(n + kid.charCodeAt(1)) % CAMP_ASK.length], icon = f.wild != null ? pic(f.wild, 72) : `<b style="font-size:56px">${Q.ic}</b>`;
  pop(`<h2>⛺ แคมป์ ${SL.gNum(kid, n)}</h2><div style="text-align:center;margin:4px 0">${icon}</div><div class="s" style="text-align:center;background:#fff7e0;border-radius:12px;padding:8px 10px;margin-bottom:8px">${b ? `${who} ดีใจที่เจอเพื่อนอีกครั้ง 💕` : `${who} ${ask}…<br>ช่วยหน่อยได้ไหม?`}</div>
    ${!b && (it || FRAG_AT.includes(n)) ? `<div class="row" style="background:#fff3c8"><span class="ic">${it ? it.ic : '🗺️'}</span><div><b>ช่วยแล้วได้ ${[it && `${it.ic} ${it.t}`, FRAG_AT.includes(n) && '🗺️ เศษแผนที่'].filter(Boolean).join(' + ')}</b></div></div>` : ''}
    <div style="display:flex;gap:8px;margin-top:10px"><div class="btn big sec" data-x style="flex:1">ไว้ก่อน</div><div class="btn big" data-help style="flex:2">${b ? '👋 แวะทักทาย' : '💕 ช่วยเลย'}</div></div>`,
    e => { if (e.target.closest('[data-x]')) return iv.backOff(); if (!e.target.closest('[data-help]')) return; close(); iv.setActive(false); sfx('levelup'); iv.pop(...ISLANDS[kid].nodes[n], '💕');
      setTimeout(() => peaceWin(SL.foes(kid, n), { kind: 'lead', island: 1, kid, n, guard: !!st.g }), 700) }) }
// ⛺ สู้หัวหน้าแคมป์ (เดินเข้ารัศมี หรือกด ⚔️ สู้ซ้ำในป๊อปอัป)
function islFight(n) {
  if (S.tut) { iv.backOff(); return toast('⛺ แคมป์หัวหน้า · เล่นตามสอนก่อนนะ') }
  const kid = isl.kid, st = STAGES[kid][n - 1];
  if (COZY) return campPop(n);
  iv.setActive(false); $('islHud').classList.remove('on');
  startBattle(SL.foes(kid, n), { kind: 'lead', island: 1, kid, n, guard: !!st.g, label: st.boss ? '👑 บอส' : st.g ? '⚔️ ตัวคุม' : `⭐ ด่าน ${SL.gNum(kid, n)}` }, `⛺ ${st.boss ? '👑 บอส' : st.g ? '⚔️ ตัวคุม' : 'หัวหน้าแคมป์'}ด่าน ${SL.gNum(kid, n)} ออกมาแล้ว! ชนะภายใน ${batSec(!!st.g) / 60} นาที`);
}
// จบการต่อสู้บนเกาะ: เลือดค้าง · ชนะ = ดาว (ชนะ · รอดทุกตัว · ภายใน N เทิร์น) + ของ/เศษแผนที่ครั้งแรก · ทีมล้มหมด = กลับฟาร์ม
function islBattleEnd(r, c, cg = []) {
  const { kid, n } = c, st = STAGES[kid][n - 1], bat0capped = bat.capped, allies = bat.units.filter(u => u.side === 'a'), secs = Math.ceil(bat.t), fast = secs <= STAR_SEC(st);
  let html = '';
  const wm = c.kind === 'mob' && (isl.mobs || []).find(m => m.id === c.mob && m.wild != null);
  if (wm && !S.tut && !COZY && !(r === 'win' && cg.some(([sp, g]) => sp === wm.wild && g))) { if (r !== 'win') { isl.dead.add(c.mob); iv.removeMob(c.mob) } setTimeout(() => toast(`💨 ${SPECIES[wm.wild].name}หนีไปแล้ว · อาจโผล่อีกตอนมาเกาะครั้งหน้า`), r === 'win' ? 1600 : 400) } /* 💨 v0.60.3 ภูตป่าหนี */
  const ki = Math.max(0, KINGDOMS.findIndex(k => k.id === kid)); /* 🏜️ v0.71 ดินจากผจญภัย */
  if (r === 'win' && c.kind === 'mob') { const sp = spoils(), got = { coin: sp.coin, soil: SOIL.mob(ki) }; for (const [k, v] of Object.entries((FOES[c.mk] || {}).drop || {})) got[k] = (got[k] || 0) + v;
    islLoot(got); isl.dead.add(c.mob); iv.removeMob(c.mob); toast(`${COZY ? '💕 เป็นเพื่อนกันแล้ว!' : '🏆 ชนะ!'} ✨+${sp.exp} · ` + Object.entries(got).map(([k, v]) => `+${v}${ITEMS[k].ic}`).join(' ')); if (sp.ups.length) toast('✨ พร้อมอัปเลเวล: ' + sp.ups.join(' · ')) }
  else if (r === 'win') { const sp = spoils(), stars = 1 + (allies.every(u => u.hp > 0) ? 1 : 0) + (fast ? 1 : 0), rec = SL.record(S, kid, n, stars), got = { coin: sp.coin, soil: SOIL.stage(ki) }; let extra = '';
    if (rec.first) { const bonus = FIRST_COIN(SL.gNum(kid, n), st); got.coin += bonus; const gm = FIRST_GEM(st); if (gm) got.gem = gm;
      const g = IL.grant(S, kid, n); if (g && g.item) extra += `<div class="row" style="background:#fff3c8"><span class="ic">${IITEMS[g.item].ic}</span><div><b>ได้ ${IITEMS[g.item].t}!</b><div class="s">ใช้เปิดทางบนเกาะ · ดูใน 🎒 ของผจญภัย</div></div></div>`;
      if (g && g.frag) extra += `<div class="row" style="background:#e8f4ff"><span class="ic">🗺️</span><div><b>เศษแผนที่ ${IL.ensure(S, kid).frag}/${FRAG_NEED}</b><div class="s">${IL.ensure(S, kid).frag >= FRAG_NEED ? 'ครบแล้ว! เปิดเกาะถัดไปได้' : 'ครบ 4 ชิ้น = เปิดเกาะถัดไป'}</div></div></div>` }
    if (SL.shardSp(kid, n) != null) { const sh = SL.claimShard(S, kid, n), q = SL.shardSp(kid, n); if (sh) extra += `<div class="row" style="background:#f4ecff"><span class="ic">${pic(q)}${rtag(q)}</span><div><b>🧩 เศษ${SPECIES[q].name} +${sh.n}</b><div class="s">ได้สัปดาห์ละครั้งต่อด่าน</div></div></div>` }
    islLoot(got); if (sp.ups.length) toast('✨ พร้อมอัปเลเวล: ' + sp.ups.join(' · '));
    html = `<h2>${COZY ? '💕 ช่วยแคมป์' : '🏆 ผ่านด่าน'} ${SL.gNum(kid, n)}!</h2><div class="sstar big" style="text-align:center">${starRow(stars)}</div>
      ${COZY ? '' : ['⚔️ ชนะ', `🛡️ รอดทุกตัว ${allies.every(u => u.hp > 0) ? '✓' : '✗'}`, `⏱️ ภายใน ${STAR_SEC(st)} วิ (${secs} วิ)`].map((t, i) => `<div class="scond ${(i === 0 || (i === 1 ? allies.every(u => u.hp > 0) : fast)) ? 'on' : ''}"><i>★</i>${t}</div>`).join('')}
      <div class="s" style="margin:8px 2px 4px">ของที่ได้ · ✨ +${sp.exp}</div><div class="grid">${itemCells(got)}</div>${extra}<div class="btn big" data-x style="margin-top:10px">กลับเกาะ</div>` }
  save(S); bv.setActive(false); $('batHud').classList.remove('on'); bat = null;
  /* v0.60 ไม่มีเลือดค้าง: แพ้ = กลับเกาะ ถอยออกจากแคมป์ */
  mode = 'island'; iv.setActive(true); iv.grace(2.5); iv.campLock(1.2); if (r !== 'win' && c.kind === 'lead') iv.backOff(); /* หนี/แพ้แคมป์ = ถอยออกนอกรัศมี */ $('islHud').classList.add('on'); resize(); islSync(); if (r === 'flee') toast('🏃 หนีกลับมาแล้ว'); else if (r !== 'win') toast(bat0capped ? '⌛ หมดเวลา · เลือดเต็มเมื่อสู้ใหม่' : '😵 แพ้ · เลือดเต็มเมื่อสู้ใหม่');
  if (IL.finDue(S, kid) && r === 'win') return islFinale(kid, () => html && pop(html)); /* ⛩️ ชนะบอส 10 ครั้งแรก → คัตซีนจบเกาะก่อนสรุป */
  if (html) pop(html);
}
// ⛩️ คัตซีนจบเกาะ (เกาะที่มี finale): ลูกแก้วกลับศาล ทั้งเกาะสว่าง · เซฟเก่าที่ชนะบอสแล้ว = เล่นตอนเข้าเกาะ
function islFinale(kid, then) { const F = ISLANDS[kid].finale; IL.reveal(S, kid, F.at[0], F.at[1], F.rev || 4); iv.fogSync(); iv.finaleCine(() => { IL.finish(S, kid); save(S) }).then(() => { islSync(); then && then() }) }
// HUD เกาะ (ผู้ออกแบบ 7 ธ.ค.: แถบล่างบังการแตะเดิน → ปุ่มกลมเล็กมุมขวาล่าง · 🎒 กระเป๋า = ป๊อปอัป · เลือดทีมใต้แผนที่เล็ก)
function islHud() {
  if (!isl) return; const H = $('islHud'), kid = isl.kid, k = IL.ensure(S, kid), I = ISLANDS[kid], items = IL.items(S);
  if (!H.firstChild) H.innerHTML = `<div class="atop"><span class="pill iName"></span><span class="pill iFrag"></span></div><canvas class="iMini tap" width="180" height="220" data-ih="map"></canvas>
    <div class="iBtns"><div class="tap iRb" data-ih="bag"><b>🎒</b><small>เป้</small><i class="iCnt"></i></div><div class="tap iRb" data-ih="world"><b>🗺️</b><small>โลก</small></div><div class="tap iRb home" data-ih="home"><b>🏡</b><small>ฟาร์ม</small></div><div class="tap iRb iTog" data-ih="tog"><b class="o">✕</b><b class="c">☰</b><i class="iCnt"></i></div></div>`;
  { const B = H.querySelector('.iBtns'); if (!B._mn) { B._mn = 1; B.classList.toggle('hide', localStorage.getItem('kealeefarm_islmenu') === '0') } }
  const q = s2 => H.querySelector(s2), done = Object.keys(I.nodes).filter(n => SL.best(S, kid, +n)).length, nIt = Object.keys(IITEMS).filter(id => items[id] > 0).length;
  setH(q('.iName'), `🏝️ ${I.name} · ${done}/10 · ⭐ ${SL.stars(S, kid)}`); setH(q('.iFrag'), `🗺️ ${k.frag}/${FRAG_NEED}`); for (const c of H.querySelectorAll('.iCnt')) setH(c, nIt ? String(nIt) : '');
  /* v0.60 ไม่มีเลือดค้าง */ /* น้องเลือดน้อย = จุดแดงที่กระเป๋า (แถบทีมใต้แผนที่เอาออก · ผู้ออกแบบ 6 ธ.ค.) */
  iv.drawMap(q('.iMini'), false);
}
$('islHud').addEventListener('click', e => {
  const a = e.target.closest('[data-ih]'), q2 = c => $('islHud').querySelector(c); if (!a || !isl || mode !== 'island') return;
  if (a.dataset.ih === 'tog') { const sh = !q2('.iBtns').classList.contains('hide'); q2('.iBtns').classList.toggle('hide', sh); localStorage.setItem('kealeefarm_islmenu', sh ? '0' : '1'); return } /* 🗄️ ลิ้นชักเมนู (ผู้ออกแบบ 6 ธ.ค.) */
  if (a.dataset.ih === 'bag') return bagFull(-1); /* v0.46 เป้อันเดียว */
  if (a.dataset.ih === 'feed') return islFeedPop(a.dataset.pid && (+a.dataset.pid || a.dataset.pid));
  if (a.dataset.ih === 'home') return islLeave('🏡 กลับฟาร์มแล้ว · กลับไปเกาะได้ที่ปุ่ม ⚔️ ผจญภัย (เดินต่อจากที่ค้างไว้)');
  if (a.dataset.ih === 'world') { islLeave(); return openWorld() }
  if (a.dataset.ih === 'map') { pop(`<h2>🗺️ ${ISLANDS[isl.kid].name}</h2><canvas class="iBig" width="560" height="680"></canvas><div class="s" style="text-align:center">สำรวจแล้ว ${Math.round(IL.explored(S, isl.kid) * 100)}% · 🔴 ตัวเรา · 🟡 ผ่านแล้ว</div><div class="wfx" data-x>✕</div>`); iv.drawMap(modal.querySelector('.iBig'), true) }
});
// ---------- ⚔️ v0.60 ต่อสู้เรียลไทม์ (ผู้ออกแบบ 8 ธ.ค.): สองฝั่งตีเอง · แถบ 10 ช่องนับการตี · ครบ = ปุ่มสกิลสว่าง กดใช้ · 🛡️ โล่ตีครบ 4 กันสกิลศัตรู · แตะการ์ดน้องสำรอง = เปลี่ยนตัว (3 วิ) · หมดเวลา = แพ้ ----------
let bv = null, bat = null, bctx = null, bend = false, bauto = localStorage.getItem('kealeefarm_auto') === '1', bsig = ''; /* ออโต้จำค่าไว้ข้ามการสู้ */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const batLeft = () => bat ? (bat.lim ? Math.max(0, bat.lim - bat.t) : bat.t) : 0; /* 🌸 ไม่จำกัดเวลา = นับขึ้น */
// เริ่มต่อสู้ · enc = [{k, lv, wild?, guardian?, gm?}] · ctx = { kind:'mob'|'lead', guard, label, kid, n } · เลือดเต็มทุกครั้ง
// ⚔️ v0.75.1 เลือกตัวลงสนาม (ผู้ออกแบบ 9 ธ.ค.): สู้บนเกาะ = ฉากหยุดรอ · การ์ดทีม 3 ตัว + ป้ายชนะทาง/แพ้ทางเทียบศัตรูตัวแรก · แตะ 1 ตัว = ลงสนามแล้วเริ่มสู้ (เทสต์อื่นปิดด้วย window.__kfNoPick)
const elFit = (el, fe) => { const w = fe.filter(f => BEATS[el] === f).length, l = fe.filter(f => BEATS[f] === el).length; return w > l ? 1 : l > w ? -1 : 0 };
/* 🌸 cozy ไม่มีต่อสู้: จบแบบชนะทันที (ทีมรอดทุกตัว · เร็ว = 3 ดาว) → ใช้ทางเดิม (ของ · เศษแผนที่ · จับภูต · สรุป) */
async function peaceWin(enc, ctx) { const team = teamPets(); if (!team.length) return toast('ยังไม่มีสัตว์ในทีม'); if (bat) return;
  if (!bv) bv = createBattleView({ renderer: R, canvas: cv, overlay: ov, hooks: {} });
  bat = BL.create(team.map((p, i) => BL.petUnit(p, i)), enc.map((e, i) => BL.foeUnit(e.k, e.lv, i, { guardian: e.guardian, wild: e.wild, gm: e.gm, tier: e.tier || 0 })), { lim: 0 });
  for (const u of bat.units) if (u.side === 'f') u.hp = 0; bat.t = 1; bat.over = 'win'; bctx = ctx; bend = true;
  if (ctx.egEv) return egEvEnd('peace'); const cg = await catchFlow(); return islBattleEnd('win', ctx, cg) }
function startBattle(enc, ctx, msg) {
  const team = teamPets(); if (!team.length) return toast('ยังไม่มีสัตว์ในทีม'); if (bat) return;
  if (!bv) bv = createBattleView({ renderer: R, canvas: cv, overlay: ov, hooks: { onHit: sk => sfx(sk ? 'win' : 'hit'), onBlock: () => sfx('levelup') } });
  if (run && run.auto && !ctx.island) bauto = true; /* ออโต้ทั้งด่าน = สู้ออโต้ด้วย */
  const lim = COZY ? 0 : batSec(!!ctx.guard); /* 🌸 cozy ไม่จับเวลา */ bat = BL.create(team.map((p, i) => BL.petUnit(p, i)), enc.map((e, i) => BL.foeUnit(e.k, e.lv, i, { guardian: e.guardian, wild: e.wild, gm: e.gm, tier: e.tier || 0 })), { lim, auto: bauto });
  bctx = ctx; bend = false; bsig = ''; bat.t = -1; if (S.tut && ctx.island) tutBat(); /* 1 วินาทีก่อนเริ่มตี */
  bat.pick = !!ctx.island && !S.tut && !window.__kfNoPick && BL.side(bat, 'a').length > 1; mode = 'battle'; bv.start(bat, (run && run.kid) || ctx.kid); bv.setActive(true); if (bat.pick) bv.play([{ t: 'leave', side: 'a', id: BL.active(bat, 'a').id }]); resize(); $('batHud').classList.add('on'); batHud(true);
  toast(msg || (ctx.guard ? (FOES[enc[0].k] && FOES[enc[0].k].boss ? `👑 บอส! ชนะภายใน ${lim / 60} นาที` : `⚔️ ตัวคุม! ชนะภายใน ${lim / 60} นาที`) : `⭐ หัวหน้าด่าน ${enc.length} ตัว · ชนะภายใน ${lim / 60} นาที`));
}
// วนทุกเฟรม (หยุดเมื่อมีป๊อปอัป) · เวลาเดิน → เหตุการณ์ → ภาพ → HUD · จบ = endBattle ครั้งเดียว
function batTick(dt) {
  if (!bat || bend || modal.classList.contains('on')) return;
  if (bat.pick && !bat.over) return batHud();
  if (bat.pick) { bat.pick = false; bend = true; setTimeout(endBattle, 300); return }
  if (bat.t < 0) { bat.t = Math.min(0, bat.t + dt); return batHud() }
  if (tutHold()) return batHud(); /* 🎓 รอแตะสกิล/โล่ */
  if (bcut > performance.now()) return batHud(); /* 🎬 ภาพตัดฉากสกิล = หยุดเวลา */
  bat.auto = bauto && !S.tut; const ev = BL.tick(bat, Math.min(dt, .1)); const w = ev.length ? batPlay(ev) : 0; batHud();
  if (bat.over) { bend = true; setTimeout(endBattle, 700 + w) }
}
function batDo(ev) { if (!ev.length) return; const w = batPlay(ev); batHud(true); if (bat.over && !bend) { bend = true; setTimeout(endBattle, 700 + w) } }
/* 🎬 v0.76 ภาพตัดฉากสกิล (ผู้ออกแบบ 9 ธ.ค.): แถบเฉียงสีธาตุพาดจอ + น้องตัวใหญ่ + ชื่อสกิล · น้อง ~1 วิ · ศัตรูแถบแดงสั้น ~0.6 วิ (เตือนกดโล่) · เวลาหยุดระหว่างนั้น แล้วค่อยเล่นท่า · เทสต์ปิดด้วย window.__kfNoCut */
let bcut = 0; const EL_COL = { fire: '#ff7a3a', water: '#3a96e0', leaf: '#4ab04a', earth: '#b8864a', wind: '#5ab8c8', bolt: '#f0b820', light: '#f0c040', dark: '#8a60c0' };
function batPlay(ev) { const e = ev.find(x => (x.t === 'hit' || x.t === 'block') && x.sk), u = e && BL.unit(bat, e.a);
  if (!u || window.__kfNoCut) { bv.play(ev); return 0 }
  const foe = u.side === 'f', ms = foe ? 650 : 1000, el = document.createElement('div');
  el.className = 'bcut ' + (foe ? 'f' : 'a'); el.style.setProperty('--c', foe ? '#d8402a' : EL_COL[u.el] || '#f2a92a'); el.style.setProperty('--ms', ms + 'ms');
  el.innerHTML = `<div class="bcb"><div class="bcp">${uPic(u, foe ? 96 : 140)}</div><div class="bct"><small>${foe ? `⚠️ ${u.name}` : `${u.name} Lv ${u.lv}`}</small><b>${e.sk.ic} ${e.sk.n}</b>${foe && BL.shieldReady(bat) ? '<i>🛡️ กดโล่!</i>' : ''}</div></div>`;
  document.body.appendChild(el); sfx(foe ? 'hit' : 'levelup'); bcut = performance.now() + ms; setTimeout(() => { el.remove(); if (bv) bv.play(ev) }, ms); return ms }
const mulTxt = m => m > 1 ? '<b style="color:#3a9a2a">ชนะทาง</b>' : m < 1 ? '<b style="color:#c0503a">แพ้ทาง</b>' : '';
// 📊 ค่าพลัง (ผู้ออกแบบ 5 ธ.ค.): แถบเทียบกับตัวที่เก่งสุดในเลเวลเดียวกัน · nx = ค่าเมื่อขึ้นเลเวลถัดไป (โชว์ +)
const ST_ROWS = [['hp', '❤️', 'พลังชีวิต'], ['atk', '⚔️', 'โจมตี'], ['def', '🛡️', 'ป้องกัน'], ['spd', '💨', 'ความเร็ว']];
const stRef = lv => ST_ROWS.reduce((o, [k]) => (o[k] = Math.max(...PET_STATS.map(b => statAt(b, lv, 1.5)[k])), o), {});
function statRows(u, nx) {
  const ref = stRef(u.lv), v = (q, k) => Math.round(k === 'hp' ? q.max / HP_MUL : q[k]);
  return `<div class="pst">${ST_ROWS.map(([k, ic, n]) => { const a = v(u, k), r = nx ? (k === 'hp' ? (nx.max - u.max) / HP_MUL : nx[k] - u[k]) : 0, d = r >= .95 ? Math.round(r) : +r.toFixed(1);
    return `<div class="sr"><span>${ic} ${n}</span><i class="sb ${k}"><i style="width:${Math.min(100, a / ref[k] * 100)}%"></i></i><b>${a}</b><em>${d > 0 ? '+' + d : ''}</em></div>` }).join('')}</div>`;
}
/* v0.71.3 ผู้ออกแบบ 10 ธ.ค.: สกิลไม่รู้ว่าคืออะไร → หัวข้อ + บอกแรงกี่เท่าตีปกติ/ชาร์จกี่ครั้ง · แตะการ์ด = skillPop วิธีใช้ */
const SK_TAG = { s: 'ท่าเบา', m: 'ท่ากลาง', h: 'ท่าแรง' };
const skillRows = u => `<div class="psh">💥 สกิลในการต่อสู้ <small>แตะดูวิธีใช้</small></div><div class="psk">${u.skills.map((k, i) => `<div data-skl="${i}"><span>${k.ic}</span><b>${k.n} <em class="sktag ${k.t}">${SK_TAG[k.t] || ''}</em></b><small>แรง ×${+(k.pow / HIT_POW).toFixed(1)} · ตีโดน ${k.need} ครั้ง</small></div>`).join('')}<div data-skl="sh"><span>🛡️</span><b>โล่</b><small>กันสกิลศัตรู · ตีโดน ${SHIELD_NEED} ครั้ง</small></div></div>`;
function skillPop(u, i, back) { const k = i === 'sh' ? null : u.skills[+i], el = u.el || (SPECIES[u.sp] || {}).el, win = BEATS[el], lose = Object.keys(BEATS).find(e => BEATS[e] === el);
  const row = (ic, t, d) => `<div class="row" style="margin-top:6px"><span class="ic">${ic}</span><div style="flex:1;text-align:left"><b>${t}</b><div class="s">${d}</div></div></div>`;
  pop(`<h2>${k ? `${k.ic} ${k.n} <em class="sktag ${k.t}">${SK_TAG[k.t] || ''}</em>` : '🛡️ โล่'}</h2>
    ${k ? row('⚡', `แรง ×${+(k.pow / HIT_POW).toFixed(1)} ของการตีปกติ`, `ท่าเบา ×${+(SK_TIER.s.pow / HIT_POW).toFixed(1)} · ท่ากลาง ×${+(SK_TIER.m.pow / HIT_POW).toFixed(1)} · ท่าแรง ×${+(SK_TIER.h.pow / HIT_POW).toFixed(1)} · ยิ่งแรงยิ่งชาร์จนาน`)
      + row('🔋', `ชาร์จ: น้องตีโดนศัตรูครบ ${k.need} ครั้ง`, 'น้องตีเองอัตโนมัติ · ตีโดน 1 ครั้ง = เกจขึ้น 1 ช่อง')
      + row('👆', 'ใช้: เกจเต็ม → แตะปุ่มสกิลตอนต่อสู้', 'ปุ่มสว่างเมื่อพร้อม · ใช้แล้วเกจเริ่มนับใหม่ · เปิด ⏩ ออโต้ = น้องใช้เอง')
      + (el && win ? row(EL_INFO[el] ? EL_INFO[el][0] : '✨', `ธาตุ${ELEM[el]}: แรง ×1.5 ใส่ธาตุ${ELEM[win]}`, `ตีธาตุ${ELEM[lose]}เบาลง (×0.67) · ธาตุอื่นแรงปกติ`) : '')
    : row('🔋', `ชาร์จ: ตีโดนศัตรูครบ ${SHIELD_NEED} ครั้ง`, 'ทุกตัวมีโล่ · ชาร์จพร้อมกับสกิล') + row('👆', 'ใช้: แตะปุ่มโล่ตอนต่อสู้', 'กันสกิลศัตรูครั้งถัดไปได้ 100% · ใช้ตอนศัตรูเกจใกล้เต็ม')}
    <div class="btn big sec" data-jb style="margin-top:10px">กลับ</div>`, e => { if (e.target.closest('[data-jb]')) return back() }) }
const teamPets = () => S.team.map(id => S.pets.find(p => p.id === id)).filter(Boolean), teamPow = () => teamPets().reduce((a, p) => a + BL.petPower(p), 0);
const recPow = (kid, n) => [0, 1, 2].slice(0, Math.min(3, SL.foes(kid, n).length)).reduce((a, sp) => a + BL.petPower({ sp, rar: 'B', lv: REC_LV[kid][n - 1] }), 0); /* v0.61.2: น้องระดับ B ที่เลเวลแนะนำ · จำนวนตัว = จำนวนศัตรู (สูงสุด 3) */
const powTag = v => `<span class="pow">⚔️${v}</span>`; /* v0.72.5 ค่าพลัง = ⚔️ (⚡ = ธาตุสายฟ้า/พลังงาน) */
function statPop(q) {
  const fo = bat && BL.active(bat, q.side === 'a' ? 'f' : 'a');
  pop(`<div class="pinfo" style="border-color:${q.side === 'a' ? '#6ac04a' : '#e05a4a'}"><div style="font-size:40px;line-height:1.1">${q.ic}</div><h2 style="margin:2px 0">${q.name} <span class="s">Lv ${q.lv}</span> ${powTag(BL.power(q))}</h2>
    <div class="s">${q.side === 'a' ? 'ทีมเรา' : q.boss ? '👑 บอส' : q.big ? '⭐ ตัวคุม' : 'ศัตรู'} · ธาตุ${ELEM[q.el]} ${fo && q.hp > 0 ? mulTxt(elemMul(q.el, fo.el)) : ''}</div>${statRows(q)}</div>
    <div class="s" style="margin:8px 2px 0">สกิล</div>${skillRows(q)}<div class="s" style="text-align:center;margin-top:6px">⏸️ เกมหยุดระหว่างดู</div><div class="btn big sec" data-x style="margin-top:8px">กลับไปสู้</div>`);
}
/* ภาพหน้าน้อง/ศัตรูบนการ์ด: น้อง = รูปจริง · ศัตรู = ไอคอน */
const uPic = (u, n) => u.side === 'a' ? pic(u.sp, n) : u.wild != null ? pic(u.wild, n) : `<span style="font-size:${n * .7}px;line-height:${n}px">${u.ic}</span>`;
const segs = (n, on, marks = []) => Array.from({ length: GAUGE }, (_, i) => `<i class="${i < on ? 'on' : ''}${marks.includes(i + 1) ? ' mk' : ''}"></i>`).join('');
// HUD ต่อสู้ตามภาพร่าง: บน = ⏸ เวลา ออโต้ · ขวาบน = แถบศัตรู 💥 + การ์ดศัตรู · ขวา = ปุ่มสกิล · ล่าง = การ์ดสำรอง · แถบเรา 💥 · 🛡️
function batHud(force) {
  if (!bat) return; const u = BL.active(bat, 'a'), fo = BL.active(bat, 'f'), team = BL.side(bat, 'a'), foes = BL.side(bat, 'f'), cd = Math.ceil(bat.swapCd), t = Math.ceil(batLeft());
  const sig = [bat.ai, bat.fi, u.g, fo.g, bat.sh, bat.shOn, cd, t, bauto, ...team.map(q => Math.ceil(q.hp / q.max * 50)), Math.ceil(fo.hp / fo.max * 50), bat.over].join(); if (!force && sig === bsig) return; bsig = sig;
  if (bat.pick) return batPickHud(sig);
  const H = $('batHud'), clock = `⏱ ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, est = k => BL.damage(u, fo, k.pow, () => .5).dmg;
  H.innerHTML = `<div class="btop"><span class="pill tap" data-bt="pause">⏸️</span><span class="pill btm ${t <= 20 ? 'full' : ''}" id="batTime">${clock}</span><span class="pill tap ${bauto ? 'on' : ''}" data-bt="auto">⏩ ออโต้${bauto ? ' ✓' : ''}</span></div>
    <div class="bgauge f"><div class="bsegs">${segs(GAUGE, fo.g, [fo.skills[0].need])}</div><b class="boom">💥</b></div>
    <div class="bfc" data-bi="${fo.id}">${foes.length > 1 ? `<span class="bn">${bat.fi + 1}/${foes.length}</span>` : ''}<div class="bim">${uPic(fo, 56)}</div><i class="bhp"><i style="width:${fo.hp / fo.max * 100}%"></i></i><small>${fo.name} Lv ${fo.lv}</small></div>
    <div class="bsks">${u.skills.map((k, i) => `<div class="bsk2 tap ${BL.ready(u, i) ? '' : 'off'}" data-sk="${i}"><div class="bim">${pic(u.sp, 64)}</div><span class="cnt">${k.need}</span><span class="dmg">${est(k)}</span><span class="nm">${k.ic} ${k.n}</span></div>`).join('')}</div>
    <div class="bbench">${team.map((q, i) => i === bat.ai ? '' : `<div class="bcard tap ${q.hp <= 0 || cd ? 'off' : ''}" data-sw="${i}"><div class="bim">${pic(q.sp, 52)}</div><i class="bhp a"><i style="width:${q.hp / q.max * 100}%"></i></i><small>${q.hp <= 0 ? '😵 หมดแรง' : cd ? `⏳ ${cd}` : q.name}</small></div>`).join('')}</div>
    <div class="bgauge a"><b class="boom">💥</b><div class="bsegs">${segs(GAUGE, u.g, u.skills.map(k => k.need))}</div></div>
    <div class="bshw tap ${BL.shieldReady(bat) ? '' : 'off'} ${bat.shOn ? 'act' : ''}" data-bt="shield"><div class="sb">🛡️</div><span class="cnt">${bat.shOn ? '✓' : `${bat.sh}/${SHIELD_NEED}`}</span></div>`;
}
/* pointerdown = ตอบทันที (HUD วาดใหม่บ่อย) · click สำรอง (คีย์บอร์ด/สคริปต์) ไม่ซ้ำกัน */
let bpd = 0; $('batHud').addEventListener('pointerdown', e => { bpd = Date.now(); batTap(e) }); $('batHud').addEventListener('click', e => { if (Date.now() - bpd > 600) batTap(e) });
function batPickHud() { const fo = BL.active(bat, 'f'), fe = [fo.el], team = BL.side(bat, 'a'), w = Object.keys(BEATS).find(x => BEATS[x] === fo.el), l = BEATS[fo.el];
  $('batHud').innerHTML = `<div class="btop"><span class="pill tap" data-bt="pause">⏸️</span><span class="pill btm">⚔️ เลือกตัวลงสนาม</span><span class="pill tap ${bauto ? 'on' : ''}" data-bt="auto">⏩ ออโต้${bauto ? ' ✓' : ''}</span></div>
    <div class="bfc" data-bi="${fo.id}"><div class="bim">${uPic(fo, 56)}</div><small>${fo.name} Lv ${fo.lv}</small></div>
    <div class="bpick"><div class="bph">ศัตรู ${EL_INFO[fo.el][0]}${ELEM[fo.el]} · <b class="w">${EL_INFO[w][0]}${ELEM[w]} ชนะทาง</b> · <b class="l">${EL_INFO[l][0]}${ELEM[l]} แพ้ทาง</b></div>
    <div class="bpcs">${team.map((q, i) => { const f = elFit(q.el, fe); return `<div class="bpc tap ${f > 0 ? 'w' : f < 0 ? 'l' : ''}" data-lead="${i}">${f ? `<em>${f > 0 ? '✅ ชนะทาง' : '⚠️ แพ้ทาง'}</em>` : ''}<div class="bim">${pic(q.sp, 64)}</div><b>${q.name}</b><small>${EL_INFO[q.el][0]} Lv ${q.lv} · ⚔️${BL.power(q)}</small></div>` }).join('')}</div>
    <div class="bpt">แตะ 1 ตัว ลงสนาม · เปลี่ยนตัวระหว่างสู้ได้</div></div>` }
function batLead(i) { const q = BL.side(bat, 'a')[i]; if (!q) return; bat.ai = i; bat.pick = false; bat.t = -1; bv.play([{ t: 'enter', side: 'a', id: q.id }]); sfx('tap'); batHud(true) }
function batTap(e) {
  const t = e.target.closest('[data-sk],[data-bt],[data-sw],[data-bi],[data-lead]'); if (!t || !bat || bend) return; e.preventDefault();
  if (t.dataset.lead) return batLead(+t.dataset.lead);
  if (t.dataset.bi) return statPop(BL.unit(bat, t.dataset.bi)); /* ดูค่าพลัง · ป๊อปอัปเปิดอยู่ = เกมหยุด */
  if (t.dataset.bt === 'pause') return batPause();
  if (t.dataset.bt === 'auto') { bauto = !bauto; localStorage.setItem('kealeefarm_auto', bauto ? '1' : '0'); bat.auto = bauto; return batHud(true) }
  if (bat.t < 0) return;
  if (t.dataset.bt === 'shield') { if (bat.shOn) return toast('🛡️ โล่กำลังทำงาน'); if (!BL.shieldReady(bat)) return toast(`🛡️ ตีอีก ${SHIELD_NEED - bat.sh} ครั้ง`); if (S.tut) { S.tut.f.sh = 1; const fo = BL.active(bat, 'f'); fo.g = Math.max(fo.g, fo.skills[0].need) } return batDo(BL.useShield(bat)) }
  if (t.dataset.sw) { const q = BL.side(bat, 'a')[+t.dataset.sw]; if (q.hp <= 0) return toast('😵 หมดแรงแล้ว'); if (bat.swapCd > 0) return toast(`⏳ เปลี่ยนตัวได้อีก ${Math.ceil(bat.swapCd)} วิ`); return batDo(BL.swap(bat, +t.dataset.sw)) }
  if (t.dataset.sk) { const u = BL.active(bat, 'a'), i = +t.dataset.sk, k = u.skills[i]; if (!BL.ready(u, i)) return toast(`${k.ic} ตีอีก ${k.need - u.g} ครั้ง`); if (S.tut && tId() === 'shield' && !S.tut.f.sh) return toast('🛡️ ลองกด โล่ ก่อนนะ'); if (S.tut) S.tut.f.sk = 1; return batDo(BL.useSkill(bat, i)) }
}
/* ⏸ หยุดพัก: เล่นต่อ / หนี (หนีได้เสมอ) */
function batPause() { const t = Math.ceil(batLeft());
  pop(`<h2>⏸️ หยุดพัก</h2><div class="s" style="text-align:center;margin:8px 0">เวลาหยุดอยู่ · ${bat && !bat.lim ? 'สู้มาแล้ว' : 'เวลาสู้เหลือ'} ⏱ ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}</div><div class="btn big" data-x>▶️ เล่นต่อ</div><div class="btn big sec" data-fl style="margin-top:8px">🏃 หนี</div>`,
    e => { if (!e.target.closest('[data-fl]')) return; close(); if (bat && !bend) batDo(BL.flee(bat)) }) }
// รางวัลจากศัตรูที่ชนะ: EXP ทุกตัวในทีม (ได้ทันที) · เหรียญ (เข้ากระเป๋าของรอบ) · คืน { ups, exp, coin }
function spoils() {
  const foes = bat.units.filter(u => u.side === 'f'), exp = foes.reduce((a, u) => a + expFor(u.lv), 0), coin = foes.reduce((a, u) => a + ((u.wild != null ? 5 : FOES[u.k].coin) + u.lv * 2) * (u.big ? 3 : 1), 0);
  const g = PL.giveSpirit(S, exp), ups = []; /* ✨ v0.73.6 กองกลาง */ /* ✨ v0.73 หารให้น้องที่ไปสู้ */
  S.stat.win = (S.stat.win || 0) + 1; return { ups, exp: g.per, coin };
}
const itemCells = got => Object.entries(got).map(([k, v]) => `<div class="cell"><span>${ITEMS[k].ic}</span><b>+${v}</b><small>${ITEMS[k].name}</small></div>`).join('');
// จบการต่อสู้บนแผนที่: ชนะ → กลับแผนที่ (มีเวลาหลบ GRACE วิ) · หนี → กลับแผนที่ · แพ้/หมดเทิร์น → จบรอบ (ได้ของ 10% ถ้ายังไม่ชนะหัวหน้า)
// 💎 เล่นต่อ (ผู้ออกแบบ 4 ธ.ค.): แพ้แล้วจ่าย 💎 ฟื้นทีมเต็ม สู้ต่อจากเดิม (ศัตรูเลือดเท่าเดิม · นาฬิกาเริ่มใหม่) · ด่านละ 1 ครั้งต่อรอบ
function reviveAsk(capped) {
  return new Promise(res => { pop(`<h2>${capped ? '⌛ หมดเวลา' : '😵 ทีมหมดแรง'}</h2><div class="s" style="text-align:center;margin:6px 0 10px">ใช้ 💎 ${REVIVE_GEM} ฟื้นทีมเลือดเต็ม แล้วสู้ต่อจากเดิม<br>ศัตรูเลือดเท่าเดิม · ใช้ได้ 1 ครั้งต่อรอบ · มี 💎 ${S.inv.gem}</div>
    <div style="display:flex;gap:8px"><div class="btn big sec" data-x style="flex:1">ยอมแพ้</div><div class="btn big" data-rv style="flex:2">💎 ${REVIVE_GEM} สู้ต่อ</div></div>`);
    modal.onclick = e => { const go = !!e.target.closest('[data-rv]'); if (go || e.target.closest('[data-x]')) { close(); res(go) } } });
}
// ---------- 🃏 จับภูตป่าด้วยการ์ด (ผู้ออกแบบ 7 ธ.ค. · NEXT ข้อ 9 · เปลี่ยนจากกรง): ชนะแล้วเด้งถาม · เลือกการ์ด · ลุ้น · ได้น้อง + การ์ดเข้าสมุด (ไม่เข้าทีมเอง) / ซ้ำ = เศษ ----------
const RAR_TH = { B: 'ทั่วไป', R: 'หายาก', E: 'มหากาพย์', L: 'ตำนาน' };
/* การ์ดน้อง (สมุดการ์ด · ผลจับ): ขอบสีตามระดับ · พื้นตามธาตุ · มี = รูปจริง · ยังไม่มี = เงาดำ */
const EL_BG = { fire: '#ffd8c0', water: '#cfe6ff', leaf: '#d6f2c0', earth: '#ecdcc0', wind: '#e4ecf6', bolt: '#fff3b8', light: '#fff4c0', dark: '#e0d4f0' };
function petCard(sp, { own = true, big = false, p = null } = {}) { const Q = SPECIES[sp], R = RAR[Q.rar], E = EL_INFO[Q.el] || ['', ''];
  return `<div class="pcard${big ? ' big' : ''}${own ? '' : ' off'}" data-ac2="${sp}" style="--rc:${R.col};--eb:${EL_BG[Q.el] || '#f4eee0'}"><i class="pcn">#${String(sp + 1).padStart(2, '0')}</i>${own ? rtag(sp) : ''}
    <b class="pcp">${pic(sp, big ? 96 : 52)}</b><div class="pcm">${own ? Q.name : '???'}</div><small>${own ? `${E[0]} ${ELEM[Q.el] || ''}${p ? ' ' + starTxt(p) : ''}` : '&nbsp;'}</small></div>` }
/* ป๊อปที่ต้องแจ้งตอนปิด (กดพื้นหลัง/ปิด = ไปต่อ · ไม่ค้าง) */
const popR = (html, onClick, res) => { pop(html, onClick); modal.onclick = e => { if (e.target === modal || e.target.closest('[data-x]')) { close(); res() } else onClick(e) } };
function catchFlow() { const list = bat ? CT.targets(bat.units) : []; return list.reduce((p, sp) => p.then(a => catchAsk(sp).then(g => (a.push([sp, g]), a))), Promise.resolve([])) } /* → [[sp, จับได้?]] */
function catchAsk(sp) { return new Promise(res0 => { let got = false; const res = () => res0(got), Q = SPECIES[sp], own = PL.has(S, sp);
  /* 🃏 v0.60 (ผู้ออกแบบ 8 ธ.ค.): การ์ดเป็นช่องเรียงแถวแบบเลือกวัตถุดิบ · แตะเลือก (ขอบทอง) → ปุ่ม 🃏 จับ ล่างสุด · ไม่มีการ์ด = ช่องจาง */
  let sel = Object.keys(CT.CARDS).find(k => S.inv[k] > 0), aff = 0, lm = '';
  /* 🎯 v0.60 แถบจังหวะ (ผู้ออกแบบ 8 ธ.ค.): แตะ 🃏 จับ → เข็มวิ่งไปมา · แตะตรงไหนก็ได้ = หยุด · ทอง +20% เขียว +10% · การ์ดดีโซนกว้าง · ไม่แตะ = หยุดเอง (CATCH_BAR.auto) */
  let bar = null, pend = null; const B = CT.CATCH_BAR;
  const barX = () => { const ph = ((performance.now() - bar.t0) / 1000 / B.sec) % 2; return ph < 1 ? ph : 2 - ph };
  const barRun = k => { const z = CT.zone(k, .3 + Math.random() * .4), C = CT.CARDS[k], pc = v => (v * 100).toFixed(1) + '%';
    bar = { k, z, t0: performance.now(), done: false };
    popR(`<h2>${C.ic} จับ${Q.name}!</h2><div style="text-align:center;margin:4px 0">${pic(sp, 72)}</div>
      <div class="s" style="text-align:center">แตะให้เข็มหยุดใน <b style="color:#c88a10">ทอง +${Math.round(B.gold * 100)}%</b> · <b style="color:#3a9a40">เขียว +${Math.round(B.green * 100)}%</b></div>
      <div class="cbar" data-stop><i class="g2" style="left:${pc(z.c - z.w / 2)};width:${pc(z.w)}"></i><i class="g1" style="left:${pc(z.c - z.g / 2)};width:${pc(z.g)}"></i><i class="nd" id="cNd"></i></div>
      <div class="cbres" id="cbRes">${CT.first(S) || S.tut ? 'ครั้งแรกจับได้แน่!' : `โอกาส ${Math.round(CT.oddsB(S, sp, k, aff) * 100)}%`}</div>
      <div class="btn big" data-stop style="margin-top:8px">✋ หยุด!</div>`, hnd, res); modal.classList.add('csheet');
    const loop = () => { if (!bar || bar.done) return; const nd = document.getElementById('cNd'); if (!nd) { bar = null; return } nd.style.left = (barX() * 100) + '%';
      if (performance.now() - bar.t0 > B.auto * 1000) return barStop(); requestAnimationFrame(loop) }; requestAnimationFrame(loop) };
  const barStop = () => { const x = barX(), b = CT.barBonus(bar.z, x), k = bar.k; bar.done = true; const nd = document.getElementById('cNd'); if (nd) nd.style.left = (x * 100) + '%';
    const r = document.getElementById('cbRes'); if (r) { r.className = 'cbres ' + (b >= B.gold ? 'au' : b ? 'ok' : ''); r.textContent = b >= B.gold ? `✨ ทอง! +${Math.round(b * 100)}% → ${Math.round(CT.oddsB(S, sp, k, b + aff) * 100)}%` : b ? `👍 เขียว +${Math.round(b * 100)}% → ${Math.round(CT.oddsB(S, sp, k, b + aff) * 100)}%` : `พลาดโซน · โอกาส ${Math.round(CT.oddsB(S, sp, k, 0) * 100)}%` }
    sfx(b ? 'coin' : 'tap'); setTimeout(() => { bar = null; pend = { b }; hnd({ target: { closest: q => q === '[data-cg]' ? { dataset: { cg: k } } : null } }) }, 700) };
  const draw = msg => { const cs = Object.keys(CT.CARDS); if (!(S.inv[sel] > 0)) sel = cs.find(k => S.inv[k] > 0) || sel;
    lm = msg || ''; const fok = !S.tut && !CT.first(S);
    popR(`<div class="chd"><h2>🃏 จับ${Q.name}?</h2>${fok ? `<span class="cfeed ${aff >= CT.FEED_MAX - 1e-9 || !fdKeys().length ? 'off' : ''}" data-cfd>🍲 ป้อน</span>` : ''}</div><div class="s" style="text-align:left">${rtag(sp)} ${own ? 'มีแล้ว (จับได้ = 🧩 เศษ)' : '📖 การ์ดใหม่!'}${aff ? ` · <span class="caff">❤️ ชอบ +${Math.round(aff * 100)}%</span>` : fok ? ' · ป้อนอาหาร = โอกาสจับเพิ่ม' : ''}</div>
      ${msg || ''}<div class="ctiles">${cs.map(k => { const C = CT.CARDS[k], n = S.inv[k] || 0; return `<div class="ctile tap ${k === sel ? 'on' : ''} ${n ? '' : 'off'}" data-cs="${k}"><b>${C.ic}</b><span>${C.name}</span><small>มี ${n} · ${Math.round(CT.oddsB(S, sp, k, aff) * 100)}%</small></div>` }).join('')}</div>
      <div class="s" style="text-align:center;margin-top:6px">${CT.first(S) || S.tut ? 'จับได้แน่! · ' : ''}พลาด = การ์ด${COZY ? "ไม่หาย" : "หาย"} · ทำการ์ดเพิ่มที่ 🃏 โต๊ะทำการ์ด</div>
      <div style="display:flex;gap:8px;margin-top:10px">${S.tut ? '' : '<div class="btn big sec" data-cx style="flex:1">ปล่อยไป</div>'}<div class="btn big ${S.inv[sel] > 0 ? '' : 'off'}" data-cg="${sel}" style="flex:2">🃏 จับ ${Math.round(CT.oddsB(S, sp, sel, aff) * 100)}%</div></div>`, hnd, res); modal.classList.add('csheet') };
  const feedDraw = () => { const ks = fdKeys().slice().reverse(), nm = k => (FOODS[k] || ITEMS[k] || {}).name || k;
    popR(`<div class="chd"><h2>🍲 ป้อน${Q.name}</h2><span class="cfeed" data-fback>↩ กลับ</span></div><div class="s" style="text-align:left">อาหารดี = ชอบมาก · <span class="caff">❤️ +${Math.round(aff * 100)}/${Math.round(CT.FEED_MAX * 100)}%</span></div>
      <div class="fdg">${ks.map(k => `<div class="ctile tap" data-fdc="${k}"><b>${itIc(k)}</b><span>${nm(k)}</span><small>มี ${fdHave(k)} · +${Math.round(CT.feedAff(fdEn(k)) * 100)}%</small></div>`).join('') || '<div class="s" style="grid-column:1/-1;text-align:center">ไม่มีอาหาร · ปลูกผัก/ทำอาหารในฟาร์ม</div>'}</div>`, e => {
      if (e.target.closest('[data-fback]')) return draw(lm); const t = e.target.closest('[data-fdc]'); if (!t) return; const k = t.dataset.fdc; if (!(fdHave(k) > 0)) return;
      if (aff >= CT.FEED_MAX - 1e-9) { toast(`❤️ ${Q.name}อิ่มแล้ว`); return draw(lm) } fdTake(k, 1); const g = Math.min(CT.FEED_MAX - aff, CT.feedAff(fdEn(k))); aff += g; save(S); sfx('coin'); toast(`😋 ${Q.name}ชอบ! ❤️ +${Math.round(g * 100)}%`); draw(lm) }, res); modal.classList.add('csheet') };
  const hnd = e => { if (bar) { if (!bar.done) barStop(); return } if (e.target.closest('[data-cfd]')) { if (aff >= CT.FEED_MAX - 1e-9) return toast(`❤️ ${Q.name}อิ่มแล้ว · จับได้เลย`); if (!fdKeys().length) return toast('ไม่มีอาหาร · ปลูกผัก/ทำอาหารในฟาร์ม'); return feedDraw() } const t = e.target.closest('[data-cs]'); if (t) { if (!(S.inv[t.dataset.cs] > 0)) return toast(`ไม่มี${CT.CARDS[t.dataset.cs].name} · ทำที่ 🃏 โต๊ะทำการ์ด`); sel = t.dataset.cs; return draw(msg) }
      if (e.target.closest('[data-cx]')) { close(); return res() } const c = e.target.closest('[data-cg]'); if (!c) return; const k = c.dataset.cg; if (!(S.inv[k] > 0)) return toast(`ไม่มี${CT.CARDS[k].name} · ทำที่ 🏭`);
      if (!pend) return barRun(k); const bonus = pend.b; pend = null; const od = CT.first(S) || S.tut ? 1 : CT.oddsB(S, sp, k, bonus + aff), r = CT.tryCatch(S, sp, k, S.tut ? () => 0 : Math.random, bonus + aff); if (!r) return; if (COZY && !r.ok) S.inv[k] = (S.inv[k] || 0) + 1; /* 🌸 cozy จับพลาด การ์ดไม่หาย */ save(S); hud();
      return catchAnim(sp, k, od, r.ok, () => { /* 🎬 v0.61.1 ลุ้นการ์ดสั่นก่อนออกผล */
      if (!r.ok) { sfx('lose'); return (S.inv[k] || Object.keys(CT.CARDS).some(q => S.inv[q] > 0)) ? draw(`<div class="row" style="background:#ffe8e8"><span class="ic">💨</span><b>หลุดจากการ์ด! ลองอีกครั้ง?${COZY ? ' <small>(การ์ดไม่เสีย)</small>' : ''}</b></div>`) : (close(), toast(`💨 ${Q.name}หนีไปแล้ว · การ์ดหมด`), res()) }
      got = true; sfx('win'); after(); if (!r.pet) { close(); toast(`🧩 มี${Q.name}แล้ว → เศษ +${r.shard}`); return res() }
      popR(`<h2>🎉 จับ${Q.name}ได้!</h2><div class="cflip">${petCard(sp, { big: 1, p: r.pet })}</div><div class="s" style="text-align:center;margin:8px 0">📖 การ์ดเข้าสมุดแล้ว (${CT.count(S)}/${SPECIES.length}) · ส่งไปทำงานได้ที่ 🐾 สัตว์</div>
        <div style="display:flex;gap:8px"><div class="btn big sec" data-alb style="flex:1">📖 สมุดการ์ด</div><div class="btn big" data-x style="flex:1">ตกลง</div></div>`, e2 => { if (e2.target.closest('[data-alb]')) { close(); res(); albumPop() } }, res) }) };
  if (!Object.keys(CT.CARDS).some(k => S.inv[k] > 0)) { toast(`🃏 เจอ${Q.name}! แต่ไม่มีการ์ด · ทำที่ 🃏 โต๊ะทำการ์ด`); return res() }
  draw() }) }
/* 🎬 v0.61.1 ลุ้นจับ (ภาพร่างผู้ออกแบบ 8 ธ.ค.): อัตราจับบนสุด · การ์ดเงาน้องสั่น 3 ครั้ง → สำเร็จ = น้องโผล่เป็นสี + แสงหมุน · ล้มเหลว = การ์ดแตกร้าว · แตะ = ข้ามไปผล */
const CRACK = 'M64 0 L58 30 L70 52 L50 84 L62 112 L44 150 L52 176 M58 30 L30 40 L18 26 M70 52 L104 60 L122 44 M50 84 L22 100 L8 96 M62 112 L96 122 L112 150 M44 150 L18 160 M96 122 L102 176';
function catchAnim(sp, k, od, ok, then) { const C = CT.CARDS[k], Q = SPECIES[sp]; let st = 0, tm = [];
  pop(`<h2>${C.ic} จับ${Q.name}</h2><div class="canim"><div class="crt">อัตราจับ<b>${Math.round(od * 100)}%</b></div>
    <div class="cstage" id="cStg"><i class="crays"></i><div class="ccard" id="cCd"><span class="cic">${C.ic}</span><span class="csil">${pic(sp, 96)}</span><svg class="ccrk" viewBox="0 0 130 176" preserveAspectRatio="none"><path d="${CRACK}"/></svg></div></div>
    <div class="cres2" id="cRs">กำลังจับ</div><div class="s" style="text-align:center">แตะเพื่อข้าม</div></div>`); modal.onclick = () => skip();
  const cd = () => document.getElementById('cCd');
  const wob = i => { const c = cd(); if (!c || st > 1) return; c.classList.remove('wob'); void c.offsetWidth; c.classList.add('wob'); sfx('tap'); const r = document.getElementById('cRs'); if (r) r.textContent = 'กำลังจับ' + ' .'.repeat(i + 1) };
  const show = () => { if (st > 1) return; st = 2; tm.forEach(clearTimeout); const c = cd(), g = document.getElementById('cStg'), r = document.getElementById('cRs'); if (!c) return fin();
    c.classList.remove('wob'); c.classList.add(ok ? 'ok' : 'bad'); g.classList.add(ok ? 'ok' : 'bad'); r.className = 'cres2 ' + (ok ? 'ok' : 'bad'); r.textContent = ok ? '✨ จับสำเร็จ!' : '💥 หลุดแล้ว!'; sfx(ok ? 'win' : 'lose'); tm = [setTimeout(fin, 1500)] };
  const fin = () => { if (st > 2) return; st = 3; tm.forEach(clearTimeout); then() };
  const skip = () => st < 2 ? show() : fin();
  tm = [0, 750, 1500].map((t, i) => setTimeout(() => wob(i), t + 250)); tm.push(setTimeout(show, 2350)) }
/* 📖 สมุดการ์ด 60 ช่อง: 12 ใบต่อหน้า · มี = การ์ดจริง (แตะ = ดูน้อง) · ยังไม่มี = เงาดำ + ที่พบ · ครบตามขั้น = รับ 💎 */
let albPage = 0;
const wildAt = sp => { const k = KINGDOMS.find(K => IL.wildPool(K.id).includes(sp)); return k ? `${k.ic} ภูตป่า${k.name}` : '🥚 ไข่' };
function albumPop(pg = albPage) { const n = CT.count(S), PG = 12, pages = Math.ceil(SPECIES.length / PG); albPage = Math.max(0, Math.min(pages - 1, pg)); const g = CT.nextGoal(S);
  const cards = SPECIES.slice(albPage * PG, albPage * PG + PG).map((Q, i) => { const sp = albPage * PG + i, own = CT.has(S, sp), p = S.pets.filter(q => q.sp === sp).sort((a, b) => b.lv - a.lv)[0];
    return own ? petCard(sp, { p }) : `<div class="pcard off" style="--rc:#b8ae9c;--eb:#ece4d4"><i class="pcn">#${String(sp + 1).padStart(2, '0')}</i><b class="pcp">${pic(sp, 52)}</b><div class="pcm">???</div><small>${wildAt(sp)}</small></div>` }).join('');
  pop(`<h2>📖 สมุดการ์ด <span class="s">${n}/${SPECIES.length}</span></h2>
    <div class="albg">${g ? `<div style="flex:1"><div class="s">สะสมครบ ${g[0]} ใบ → 💎${g[1]}</div><i class="tbar"><i style="width:${Math.min(100, n / g[0] * 100)}%"></i></i></div><div class="btn ${CT.canClaim(S) ? '' : 'off'}" data-acl>รับ 💎${g[1]}</div>` : '<b>🏆 สะสมครบทุกใบแล้ว!</b>'}</div>
    <div class="agrid">${cards}</div><div class="pnav"><div class="btn ${albPage ? '' : 'off'}" data-apg="${albPage - 1}">◀</div><b>${albPage + 1} / ${pages}</b><div class="btn ${albPage < pages - 1 ? '' : 'off'}" data-apg="${albPage + 1}">▶</div></div>
    <div style="display:flex;gap:8px;margin-top:8px"><div class="btn big sec" data-apet style="flex:1">◀ 🐾 สัตว์</div></div><div class="wfx" data-x>✕</div>`, e => {
    const pgb = e.target.closest('[data-apg]'); if (pgb && !pgb.classList.contains('off')) return albumPop(+pgb.dataset.apg);
    if (e.target.closest('[data-acl]')) { const gem = CT.claim(S); if (!gem) return toast(`ยังสะสมไม่ครบ ${g[0]} ใบ`); sfx('win'); toast(`📖 ได้ 💎${gem}!`); after(); return albumPop() }
    if (e.target.closest('[data-apet]')) return petsPop();
    const c = e.target.closest('.pcard:not(.off)[data-ac2]'); if (c) { const p = S.pets.filter(q => q.sp === +c.dataset.ac2).sort((a, b) => b.lv - a.lv)[0]; if (p) petInfo(p.id) } }) }
async function endBattle() {
  const r = bat.over, c = bctx, capped = bat.capped; sfx(r === 'win' ? 'win' : 'lose');
  if (c.egEv) return egEvEnd(r); /* 🥚 v0.76.6 อีเวนต์แพ้แล้วได้ไข่ */
  if (c.island) { const cg = r === 'win' ? await catchFlow() : []; return islBattleEnd(r, c, cg) }
  if (run && bat.units.some(u => u.side === 'a' && u.hp <= 0) && EL.ko(run)) toast('💔 มีน้องล้ม · ดาว 🛡️ รอดทุกตัว หลุดแล้ว');
  if (r === 'win') { const lv0 = Object.fromEntries(S.pets.map(p => [p.id, p.lv])), sp = spoils(), was = run.q.map(EL.done); EL.win(run, c.kind === 'lead', sp.coin); if (c.kind === 'lead') ex.leadDown(); else ex.remove(c.id); exQuestToast(was);
    toast(`🏆 ชนะ! ✨+${sp.exp} · +${sp.coin}🪙`); if (sp.ups.length) toast('✨ พร้อมอัปเลเวล: ' + sp.ups.join(' · ')); save(S); await catchFlow();
    const lvU = bat.units.filter(u => u.side === 'a' && u.hp > 0 && u.pet != null && S.pets.some(p => p.id === u.pet && p.lv > lv0[u.pet])), onF = lvU.filter(u => bv.shown().includes(u.id)); /* เอฟเฟกต์เลเวลอัปน้องบนสนาม */
    if (lvU.length) { for (const u of lvU) u.lv = S.pets.find(p => p.id === u.pet).lv; bv.refresh(); await bv.levelUp((onF[0] || lvU[0]).id) } }
  else if (r === 'flee') toast('🏃 หนีกลับมาแล้ว');
  else { toast(capped ? `⌛ หมดเวลา ${bat.lim / 60} นาทีแล้วยังไม่ชนะ` : '😵 ทีมหมดแรง'); await sleep(900);
    if (run && !run.rev && (S.inv.gem || 0) >= REVIVE_GEM && await reviveAsk(capped)) { run.rev = 1; S.inv.gem -= REVIVE_GEM; BL.revive(bat); bend = false; bv.start(bat, run.kid); save(S); hud(); batHud(true); toast(`💎 ฟื้นทีมแล้ว! สู้ต่อ ${bat.lim / 60} นาที`); return } }
  bv.setActive(false); $('batHud').classList.remove('on'); bat = null;
  if (r === 'lose') { if (!EL.leadDone(run)) run.over = 'lose'; else run.over = 'done'; mode = 'explore'; ex.update(0, false); return exEnd() }
  if (r === 'win' && c.kind === 'lead') { run.over = 'done'; mode = 'explore'; ex.update(0, false); return exEnd() } /* ผู้ออกแบบ 6 ธ.ค.: ชนะหัวหน้า = จบด่านอัตโนมัติ */
  exResume(GRACE);
}
// เลเวลอัป → ป๊อปอัปบอกของที่ปลดล็อกให้ซื้อในร้าน (ไม่ได้แจก · ผู้ออกแบบ 4 ธ.ค.)
/* 🐾 v0.77.0 น้องผู้ช่วย (ผู้ออกแบบ 10 ธ.ค.): ได้ตอน Lv 4/5/6 (PL.giveHelpers) → ป๊อปแนะนำเมื่อว่าง (ไม่ทับป๊อปอื่น) · ปุ่มไปดูน้อง */
function helpTick() { if (window.__kfNoHelp || !S || !helpQ.length || mode !== 'game' || S.tut || $('modal').classList.contains('on') || (view && view.clearing)) return; const p = helpQ.shift(), q = SPECIES[p.sp];
  const fit = Object.values(JOB).filter(J => J.suit && J.suit[q.el] >= 1.5).map(J => J.ic + ' ' + J.name).slice(0, 3).join(' · ');
  sfx('levelup'); pop(`<h2>🐾 น้องผู้ช่วยมาแล้ว!</h2><div style="text-align:center"><div style="display:inline-block;padding:8px;border-radius:50%;background:#fff6d8;border:3px solid #f0c050">${pic(p.sp, 84)}</div>
    <div style="font-weight:800;font-size:18px;margin-top:6px">${q.name}</div><div class="s">${ELEM[q.el]} · มาช่วยงานในฟาร์มฟรี</div>
    ${fit ? `<div class="s" style="margin-top:6px;background:#f4ecd9;border-radius:10px;padding:6px">เหมาะกับ: <b>${fit}</b></div>` : ''}
    <div class="s" style="margin-top:6px">ส่งไปทำงานได้เลย (น้องในทีมสู้ทำงานไม่ได้)</div></div>
    <div class="btn big" data-x style="margin-top:12px">👍 ตกลง</div>`, () => {}) }
setInterval(helpTick, 700);
function lvUp(n) {
  if (!n) return; if (F.ensureSites(S)) view.sync && view.sync(); { const hp = PL.giveHelpers(S); if (hp.length) { helpQ.push(...hp); save(S) } } /* 🐾 v0.77.0 น้องผู้ช่วย Lv 4/5/6 */ if (S.lv >= MINE.lv && S.lv - n < MINE.lv) { view.sync && view.sync(); setTimeout(() => toast('⛏️ หินที่ปากถ้ำเหมืองถูกเคลียร์แล้ว · ส่งน้องขุด ได้ 🪙 + แร่'), 2600) } /* v0.76.4 เหมืองเปิด */ { const rd = S.objs.filter(o => o.wild && !F.wildNeed(S, o)); if (rd.length) setTimeout(() => toast(`🌿 ถางได้แล้ว: ${[...new Set(rd.map(o => BUILD[o.k].name))].join(' · ')}`), 1200) } sfx('levelup'); hud(); if (mode === 'game' && view.lvFx) view.lvFx(); /* เอฟเฟกต์เลเวลอัปชาวสวน */ const crossed = lv => lv > S.lv - n && lv <= S.lv, room = ROOM_COST.some(r => crossed(r.lv)), exp = !!F.expandCost(S) && crossed(F.expandLv(S)); /* ขยายฟาร์ม/ต่อห้องตามเลเวล (ผู้ออกแบบ 4 ธ.ค.) */
  const got = newList(), furn = Object.entries(FURN).filter(([, f]) => crossed(f.lv) && !F.lockOf(S, f)); navBadge();
  if (!got.length && !furn.length && !room && !exp || modal.classList.contains('on')) { toast(`⭐ ชาวสวน Lv ${S.lv}!`); if (got.length) toast(`🛒 ของใหม่ในร้าน ${got.length} ชิ้น`); if (exp) toast('🌾 ขยายฟาร์มได้แล้ว'); if (room) toast('🏠 ต่อเติมบ้านห้องใหม่ได้แล้ว'); return }
  const cell = (ic, nm, sub) => `<div class="cell"><span>${ic}</span><small>${nm}</small><small class="s">${sub}</small></div>`;
  pop(`<h2>⭐ ชาวสวน Lv ${S.lv}!</h2><div class="s" style="text-align:center;margin-bottom:8px">ปลดล็อกให้ซื้อในร้านแล้ว</div>
    <div class="grid">${exp ? cell('🌾', 'ขยายฟาร์ม', `แปลงที่ ${S.chunks.length + 1} · ร้าน`) : ''}${room ? cell('🏠', 'ต่อเติมบ้าน', 'ห้องใหม่ · ในบ้าน') : ''}${got.map(q => cell(q.ic, q.nm, q.it.cost ? cost(q.it.cost) : q.it.seed ? '🪙' + q.it.seed : q.it.gem ? '💎' + q.it.gem : q.it.coin ? '🪙' + q.it.coin : '')).join('')}${furn.map(([k, f]) => cell(fic(k), f.name, '🪙' + f.coin + ' · ร้านในบ้าน')).join('')}</div>
    ${got.length || exp ? '<div class="btn big" data-go style="margin-top:12px">🛒 ไปดูที่ร้าน</div>' : ''}<div class="btn big sec" data-x style="margin-top:8px">${got.length || exp ? 'ไว้ทีหลัง' : 'ตกลง'}</div>`, e => {
    if (!e.target.closest('[data-go]')) return; close(); if (!got.length) return openExpand(); bcat = got[0].cat; nav('build');
  });
}
function onUse(o) {
  if (o.wild) { gateHide(); return wildPop(o) } /* v0.71 แปลงรกแตะตรงๆ (view เรียก onUse) = หน้าถาง */
  if (o.deb) { const D = DEBRIS[o.k], fb = F.fullFor(S, D.give); if (fb) return fullToast(fb); view.work(o, D.sec, () => { const r = wkRun(o, () => F.clearDebris(S, o.id)); if (r && r.full) return fullToast(r.full); if (r) { view.pop(o, lootTxt(r)); luckFx(r); bagBump(); view.sync(); lvUp(r.up); after() } }); return }
  if (o.k === 'field') return fieldPop(o.id); /* 🌱 v0.50 แปลง = หน้าที่ผลิต */
  if (F.isField(o)) {
    if (!o.crop) return seedTools(o);
    if (F.stage(o) >= 1) return sickleTool(o);
    const sLeft = Math.ceil(F.left(o)); toast(`${CROPS[o.crop].ic} อีก ${sLeft >= 60 ? Math.ceil(sLeft / 60) + ' นาที' : sLeft + ' วิ'}`); return;
  }
  if (BUILD[o.k].grow) { // ต้นไม้ตัดได้
    if (F.treeStage(o) < 1) { const l = Math.ceil(F.treeLeft(o)); return toast(`🌱 อีก ${l >= 60 ? Math.ceil(l / 60) + ' นาที' : l + ' วิ'} ถึงจะตัดได้`) }
    { const fb = F.fullFor(S, BUILD[o.k].give); if (fb) return fullToast(fb) } view.work(o, BUILD[o.k].chop, () => { const r = wkRun(o, () => F.chop(S, o.id)); if (r && r.full) return fullToast(r.full); if (r) { view.pop(o, lootTxt(r)); luckFx(r); bagBump(); view.sync(); lvUp(r.up); after() } }); return;
  }
  if (o.k === 'sellbox') return sellPop();
  if (o.k === 'house') return enterHome();
  if (o.k === 'shed' || o.k === 'furnace' || o.k === 'mill' || o.k === 'cardbench' || o.k === 'soilworks') return wbPop(o.id);
  if (o.k === 'gembench' || o.k === 'jewelbench') return gemPop(o.id);
  if (o.k === 'granary') return potPop();
  if (o.k === 'cold') return coldPop(o.id);
  if (BUILD[o.k].soon) return toast(`${BUILD[o.k].ic} ${BUILD[o.k].soon}`);
}
function after() { MS.mark(S); save(S); hud(); qbar() }
// เคียว: แตะแปลงที่พร้อมเก็บ → ลากเคียวผ่านแปลงอื่นๆ ได้ในครั้งเดียว
const SICKLE = '<svg viewBox="0 0 40 40" width="34" height="34"><path d="M8 33 L21 20" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/><path d="M19 22 C13 10 22 3 34 6 C26 7 21 12 23 20 Z" fill="#cfd6de" stroke="#7a8290" stroke-width="1.5"/></svg>';
let toolUp = 0, tipShown = {};
function sickleTool(o) {
  if (!tipShown.s) { tipShown.s = 1; toast('🌾 ลากเคียวผ่านแปลงที่พร้อมเก็บได้หลายแปลง') }
  view.showTools(o, [{ id: 'sickle', html: SICKLE }], (id, x, z) => {
    const p = F.at(S, x, z); if (!F.isField(p) || !p.crop || F.stage(p) < 1) return;
    const r = F.harvest(S, p.id); if (!r.n) return fullToast('granary'); if (r.full) fullToast('granary'); sfx('harvest'); view.pop(p, `+${r.n} ${CROPS[r.crop].ic}${QUAL[r.q].ic}`); qToast(r); bagBump(); toolUp += r.up; view.sync();
  });
}
// เมล็ด: แตะแปลงว่าง → เลือกเมล็ด แตะ = ปลูกแปลงนี้ · ลาก = ปลูกหลายแปลง
function seedTools(o) {
  const list = Object.entries(CROPS).filter(([, c]) => !F.lockOf(S, c));
  if (!tipShown.p) { tipShown.p = 1; toast('🌱 แตะเมล็ดเพื่อปลูก · ลากผ่านแปลงว่างเพื่อปลูกหลายแปลง') }
  let warned = false;
  view.showTools(o, list.map(([k, c]) => ({ id: k, html: `<b>${c.ic}</b><small>🪙${F.seedCost(o, k)}</small>` })), (k, x, z) => {
    const p = F.at(S, x, z); if (!F.isField(p) || p.crop) return;
    if (!F.plant(S, p.id, k)) { if (!warned) { warned = true; toast('🪙 เหรียญไม่พอ') } return }
    view.pop(p, CROPS[k].ic); view.sync();
  });
}
function onToolEnd() { lvUp(toolUp); toolUp = 0; after() }
const lockTxt = l => l.fix ? '🔨 ซ่อม' : 'Lv ' + l.lv; // ข้อความบนปุ่ม/การ์ด
const lockMsg = l => { if (!l.fix) return `ปลดล็อกที่ชาวสวน Lv ${l.lv}`; const [k, id] = l.fix.split(':'); if (k === 'beach') return `ปลดล็อกเมื่อซ่อม${BFIX[id].name}ริมหาด`; const V = ISLANDS[k] && ISLANDS[k].village, q = V && V.spots.find(x => x.id === id); return q ? `ปลดล็อกเมื่อซ่อม ${q.ic} ${q.t} ที่${V.name}` : 'ปลดล็อกจากการซ่อมหมู่บ้าน' };
function bagBump() { const b = document.querySelector('#nav [data-tab="bag"]'); if (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump') } }

// ---------- HUD ----------
function hudInit() {
  $('hud').innerHTML = `<div class="top"><div class="pill tap" data-a="me"><span id="hLv" class="lv"></span><div><div id="hNm" class="nm"></div><div class="bar"><i id="hXp"></i></div></div></div>
    <div class="res"><span class="pill">🪙 <b id="r_coin"></b></span><span class="pill">💎 <b id="r_gem"></b></span><span class="mat" id="mats"><span class="pill">🪵 <b id="r_wood"></b></span><span class="pill">🪨 <b id="r_stone"></b></span><span class="pill">🌿 <b id="r_fiber"></b></span></span></div></div>
    <div id="qCard" class="pill tap quest" data-a="quest"></div>
`; /* ⚙️ ✏️ 🏆 ย้ายไปอยู่ในเมนูล่างขวา (ผู้ออกแบบ 5 ธ.ค.) */
}
function hud() {
  if (!S) return; $('hLv').textContent = S.lv; $('hNm').textContent = S.name; $('hXp').style.width = S.xp / xpNeed(S.lv) * 100 + '%';
  for (const k of ['coin', 'gem', 'wood', 'stone', 'fiber']) $('r_' + k).textContent = fmt(S.inv[k] || 0);
  $('mats').style.display = build ? 'contents' : 'none'; /* 🪙💎 โชว์หน้าหลักเสมอ · วัสดุโชว์เฉพาะในร้าน (ผู้ออกแบบ 6 ธ.ค.) · ปกติดูใน 🎒 คลัง */
  navBadge();
  const q = F.quest(S), done = q && q.ok(S); $('qCard').style.display = q && !build && !S.tut ? '' : 'none';
  if (q) { $('qCard').innerHTML = `📜 ${q.t}${done ? ' · <b>รับรางวัล 🎁</b>' : q.tip ? `<small>👉 ${q.tip}</small>` : ''}`; $('qCard').classList.toggle('done', !!done) }
}
document.addEventListener('click', e => {
  const t = e.target.closest('#hud [data-a]'); if (!t || mode !== 'game') return;
  if (t.dataset.a === 'quest') { const q = F.claimQuest(S); if (q) { sfx('quest'); toast(`🎁 เควสสำเร็จ! ${cost(q.give)}`); after(); if (q.wk) wkIntro() } else { const c = F.quest(S); toast('📜 ' + c.t + (c.tip ? ' · ' + c.tip : '')) } }
  if (t.dataset.a === 'set') settingsPop();
  if (t.dataset.a === 'lay') openLayout();
  if (t.dataset.a === 'me') housePop();
  if (t.dataset.a === 'ach') achPop();
});
// ---------- เมนูล่าง ----------
const NAV = [['farm', '🏡', 'ฟาร์ม'], ['adv', '🗺️', 'ผจญภัย'], ['pets', '🐾', 'สัตว์'], ['build', '🛒', 'ร้าน'], ['bag', '🎒', 'ของ'], ['ord', '📋', 'ออเดอร์'], ['lay', '✏️', 'จัดฟาร์ม'], ['ach', '🏆', 'รางวัล'], ['set', '⚙️', 'ตั้งค่า']];
let tab = 'farm', build = false;
function nav(t) {
  const n = NAV.find(x => x[0] === t); if (n[3]) { toast(t === 'adv' ? '🗺️ ผจญภัยเปิดในขั้นถัดไป' : '🐾 สัตว์เลี้ยงมาในขั้นถัดไป'); return }
  if (t === 'bag') { bagPop(); return }
  if (t === 'ord') { orderPop(); return }
  if (t === 'lay') { if (build) nav('farm'); openLayout(); return }
  if (t === 'ach') { achPop(); return }
  if (t === 'set') { settingsPop(); return }
  if (t === 'adv') { if (!S.boat) return boatIntro(); const k = islOf(); if (k) return islEnter(k); openWorld(); return }
  if (t === 'pets') { petsPop(); return }
  tab = t; build = t === 'build'; view.setBuild(build); $('nav').innerHTML = NAV.map(([id, ic, nm, lk]) => { return `<div class="${tab === id ? 'on' : ''} ${lk ? 'lk' : ''}" data-tab="${id}"><b>${lk ? '🔒' : ic}</b>${nm}</div>` }).join('') + '<div class="navBack" data-back>✕</div><div class="navTog" data-tog><b class="o">✕</b><b class="c">☰</b><i class="nd"></i></div>'; $('nav').classList.toggle('hide', localStorage.getItem('kealeefarm_navmenu') === '0'); navBadge(); document.body.classList.toggle('navBar', build); /* เปิดร้าน = เต็มจอ + ปุ่ม ◀ กลับ ด้านล่าง · กลับฟาร์ม = ปุ่มกลมเล็ก (ผู้ออกแบบ 5 ธ.ค.) */
  $('buildBar').classList.toggle('on', build); if (!build) document.body.classList.remove('shopFull'); if (build) catalog(); else $('ghostBar').classList.remove('on'); hud();
}
/* เมนูปุ่มกลมเล็กล่างขวา กดซ่อนได้ (ผู้ออกแบบ 5 ธ.ค. · แบบเดียวกับแผนที่ผจญภัย) */
$('nav').addEventListener('click', e => { if (e.target.closest('[data-back]')) return nav('farm'); if (e.target.closest('[data-tog]')) { localStorage.setItem('kealeefarm_navmenu', $('nav').classList.toggle('hide') ? '0' : '1'); return } const t = e.target.closest('[data-tab]'); if (t) nav(t.dataset.tab === tab && tab === 'build' ? 'farm' : t.dataset.tab) });

// ---------- โหมดสร้าง ----------
let bcat = 'deco'; /* v0.72.2 ไม่มีแท็บ 🌱 ฟาร์มแล้ว (ที่ผลิตถางในฟาร์ม · เมล็ดอยู่ที่แปลง) */
const BCATS = ['egg', 'trade', 'shard', 'food', 'mat', 'farm', 'deco']; /* v0.76.2 🟫 ฟาร์ม = แปลงผักแปลงถัดไป */
// ---------- ของใหม่ในร้าน (ผู้ออกแบบ 4 ธ.ค.): ปลดล็อกแล้วแต่ยังไม่เคยเห็น = "ใหม่!" · S.seen = รายการที่เปิดดูแล้ว ----------
function shopItems() {
  return [...Object.entries(BUILD).filter(([k, b]) => !b.fixed && !b.hide && F.buyable(k) && !(F.maxOf(S, k) === 1 && F.atMax(S, k))).map(([k, b]) => ({ key: 'b:' + k, cat: b.cat, it: b, ic: bic(k), nm: b.name })),
    ...Object.entries(EGGS).map(([k, e]) => ({ key: 'e:' + k, cat: 'egg', it: e, ic: e.ic, nm: e.name })),
    ...Object.entries(FOODS).filter(([, f]) => !f.noBuy).map(([k, f]) => ({ key: 'f:' + k, cat: 'food', it: f, ic: f.ic, nm: f.name }))];
}
const unlocked = () => shopItems().filter(q => !F.lockOf(S, q.it));
function seenInit() { if (!S.seen) S.seen = unlocked().map(q => q.key) } // ครั้งแรก: ของที่มีอยู่แล้วไม่นับเป็นของใหม่
const isNew = key => !(S.seen || []).includes(key);
const newList = cat => { seenInit(); return unlocked().filter(q => isNew(q.key) && (!cat || q.cat === cat)) };
function markSeen(cat) { const n = newList(cat); if (n.length) { S.seen.push(...n.map(q => q.key)); save(S) } }
function navBadge() { if (!S) return; const n = newList().length, na = AC.readyCount(S), no = OR.readyN(S), tg = document.querySelector('#nav .navTog'); if (tg) tg.classList.toggle('dot', n + na + no + upN() > 0);
  for (const [id, c] of [['build', n], ['ach', na], ['ord', no], ['pets', upN()]]) { const el = document.querySelector(`#nav [data-tab="${id}"]`); if (!el) continue; let b = el.querySelector('.nb'); if (!c) { b && b.remove(); continue } if (!b) { b = document.createElement('i'); b.className = 'nb'; el.appendChild(b) } b.textContent = c } }
function catalog() { catalog0(); const g = document.querySelector('#buildBar .seg'), o = g && g.querySelector('.on'); if (o && g.scrollWidth > g.clientWidth) g.scrollLeft = o.offsetLeft - (g.clientWidth - o.offsetWidth) / 2 /* แท็บที่เลือกอยู่กลางแถบเสมอ */ }
function catalog0() {
  // ร้าน (ผู้ออกแบบ 3 ธ.ค.): ฟาร์ม · ไข่ · อาหาร · ตกแต่ง · ขยาย · ไข่/อาหารซื้อเก็บไว้ · ของฟาร์ม/ตกแต่งซื้อแล้ววางทันที
  if (!BCATS.includes(bcat)) bcat = 'deco';
  view.setBuild(bcat === 'deco' || bcat === 'farm');
  /* ของที่ไม่ต้องวางในฟาร์ม (ไข่ · อาหาร · แลกน้อง) = หน้าร้านเต็มจอ ไม่ต้องเห็นฟาร์ม (ผู้ออกแบบ 4 ธ.ค.) */
  /* ทุกหมวดเต็มจอแบบแลกน้อง ไม่เด้งขึ้นลง (ผู้ออกแบบ 4 ธ.ค.) · เลือกของฟาร์ม/ตกแต่ง → ร้านหลบ เห็นฟาร์มเพื่อวาง (ghostBar) */
  $('buildBar').classList.add('full'); document.body.classList.toggle('shopFull', build && !view.ghost)
  const seg = `<div class="seg">${[['egg', '🥚 ไข่'], ['trade', '🧩 แลกน้อง'], ['shard', '💎 ซื้อเศษ'], ['food', '🍪 อาหาร'], ['mat', '🪵 วัตถุดิบ'], ['farm', '🟫 แปลงผัก'], ['deco', '🌸 ตกแต่ง']].map(([c, n]) => `<div class="${bcat === c ? 'on' : ''}" data-cat="${c}">${n}${c !== bcat && newList(c).length ? '<i class="dot"></i>' : ''}</div>`).join('')}<div data-cat="exp">↔️ ขยาย</div></div>`;
  const NEW = '<em class="new">ใหม่!</em>', fresh = new Set(newList(bcat).map(q => q.key)); setTimeout(() => { markSeen(bcat); navBadge() }, 0); // เห็นแล้วรอบนี้ → รอบหน้าไม่ขึ้น
  if (bcat === 'shard') { /* 💎 ซื้อเศษ แยกจากแลกน้อง (ผู้ออกแบบ 6 ธ.ค.): น้องที่มีแล้ว (อัปดาว/ขอบ) ก่อน · ตามด้วยที่ยังไม่มี (สะสมไว้แลก) */
    $('buildBar').innerHTML = seg + `<div class="cat">${shardCards()}</div><div class="s" style="text-align:center;margin-top:4px">ราคาต่อเศษ 1 ชิ้น: B 1💎 · R 5💎 · E 10💎 · L 15💎 · มี 💎 ${fmt(S.inv.gem || 0)}</div>`; return }
  if (bcat === 'trade') { const cards = tradeCards();
    $('buildBar').innerHTML = seg + `<div class="cat">${cards || '<div class="s" style="padding:14px 6px">มีน้องครบทุกชนิดแล้ว 🎉</div>'}</div><div class="s" style="text-align:center;margin-top:4px">ได้น้องซ้ำจากไข่ = 🧩 เศษชนิดนั้น 40 · เศษครบแลกน้อง (B 40 · R 80 · E 120 · L 160) · เศษไม่พอ ซื้อได้ที่ 💎 ซื้อเศษ · เศษของน้องที่มีแล้วใช้อัปดาวที่ 🐾</div>`; return }
  if (bcat === 'egg') {
    const rows = Object.entries(EGGS).filter(([, e]) => !F.lockOf(S, e)).map(([k, e]) => { const have = (S.eggs || {})[k] || 0, pl = PL.pityLeft(S, k), g = S.inv.gem || 0;
      if (e.coin) return `<div class="egrow">${fresh.has('e:' + k) ? NEW : ''}<b class="eic">${e.ic}</b><div class="ebody"><div><b>${e.name}</b> <small>${oddsTxt(e)}</small></div><small>ไข่ระดับเริ่มต้น · ซื้อด้วย 🪙 เหรียญ</small>
        <div class="ebtn"><div class="btn ${have || S.inv.coin >= e.coin ? '' : 'off'}" data-e1="${k}">${have ? `🥚 เปิดฟรี (มี ${have})` : `1 ครั้ง 🪙${fmt(e.coin)}`}</div></div></div></div>`;
      return `<div class="egrow">${fresh.has('e:' + k) ? NEW : ''}<b class="eic">${e.ic}</b><div class="ebody"><div><b>${e.name}</b> <small>${oddsTxt(e)}</small></div><small>ไข่ระดับหายาก · 10 ครั้ง การันตี ${RAR[e.min10].tag} ขึ้นไป${pl ? ` · อีก ${pl} ครั้งได้ ${RAR.L.tag} แน่นอน` : ''}</small>
        <div class="ebtn"><div class="btn ${have || g >= e.gem ? '' : 'off'}" data-e1="${k}">${have ? `🥚 เปิดฟรี (มี ${have})` : `1 ครั้ง 💎${e.gem}`}</div><div class="btn ${g >= e.ten ? 'gold' : 'off'}" data-e10="${k}">10 ครั้ง 💎${e.ten}</div></div></div></div>` }).join('');
    $('buildBar').innerHTML = seg + `<div class="eggs">${rows}</div><div class="s" style="text-align:center;margin-top:4px">🪙 ไข่เริ่มต้น · 💎 ไข่หายาก (เพชรได้จาก 🏆 ความสำเร็จ) · ได้ตัวที่มีแล้ว = 🧩 เศษ 40</div>`; return;
  }
  if (bcat === 'mat') { /* 🪵 ร้านวัตถุดิบ (ผู้ออกแบบ 7 ธ.ค.): ราคา = ราคาขาย × 3 · ของที่เคยได้แล้ว · เข้า 🏭 คลัง */ MS.mark(S); const sp = F.space(S, 'shed');
    $('buildBar').innerHTML = seg + `<div class="cat">${MS.list(S).map(k => { const pr = MS.price(k); return `<div class="it ${S.inv.coin >= pr && sp ? '' : 'poor'}" data-mb="${k}"><b>${ITEMS[k].ic}</b><div>${ITEMS[k].name}</div><small>🪙${pr} / ชิ้น</small><small>มี ${fmt(S.inv[k] || 0)}</small></div>` }).join('')}</div>
      <div class="s" style="text-align:center;margin-top:4px">วัตถุดิบขาด ซื้อได้ที่นี่ (แพงกว่าราคาขาย 3 เท่า) · ของเข้า 🏭 คลัง · แตะเพื่อเลือกจำนวน · ที่ว่าง ${fmt(sp)} · ได้วัตถุดิบใหม่ครั้งแรก = ขายในร้านด้วย</div>`; return }
  if (bcat === 'food') {
    const items = (bcat === 'egg' ? Object.entries(EGGS).map(([k, e]) => ({ k, e, ic: e.ic, nm: e.name, sub: oddsTxt(e), have: (S.eggs || {})[k] || 0 }))
      : Object.entries(FOODS).map(([k, e]) => ({ k, e, ic: e.ic, nm: e.name, sub: `🍲 +${e.en || 1} พลังงาน`, have: (S.food || {})[k] || 0 }))).filter(q => !F.lockOf(S, q.e)); // แสดงเฉพาะของที่ปลดล็อกแล้ว (ผู้ออกแบบ 4 ธ.ค.)
    $('buildBar').innerHTML = seg + `<div class="cat">${items.map(({ k, e, ic, nm, sub, have, col }) => { const lock = F.lockOf(S, e), ok = S.inv.coin >= e.coin;
      return `<div class="it ${lock ? 'lock' : ok ? '' : 'poor'}" data-buy="${bcat}:${k}" style="${col ? 'border-color:' + col : ''}">${fresh.has((bcat === 'egg' ? 'e:' : 'f:') + k) ? NEW : ''}<b>${lock ? '🔒' : ic}</b><div>${nm}</div><small>${lock ? lockTxt(lock) : sub}</small><small>${lock ? '' : bcat === 'egg' && have ? `🥚 มี ${have} · เปิดฟรี` : '🪙' + e.coin}${bcat !== 'egg' && have ? ' · มี ' + have : ''}</small></div>` }).join('')}</div>
      <div class="s" style="text-align:center;margin-top:4px">${bcat === 'egg' ? 'แตะไข่ = ซื้อแล้วเปิดเลย · B R E L = ระดับ · ได้ตัวที่มีแล้ว = 🧩 เศษ 40 → แลกน้องที่ 🧩' : 'ซื้ออาหาร → ให้อาหารที่ 🐾 สัตว์'}</div>`;
    return;
  }
  const list = Object.entries(BUILD).filter(([k, b]) => !b.fixed && !b.hide && !(COZY && b.fix) && F.buyable(k) && b.cat === bcat && !F.lockOf(S, b)); // แสดงเฉพาะของที่ปลดล็อกแล้ว
  $('buildBar').innerHTML = seg + `
   <div class="cat">${list.map(([k, b]) => { const lock = F.lockOf(S, b), c = F.costOf(k, 'coin'), ok = F.canPay(S, c); const mx = F.maxOf(S, k), full = F.atMax(S, k); return `<div class="it ${lock ? 'lock' : full ? 'poor' : ok ? '' : 'poor'}" data-b="${k}">${fresh.has('b:' + k) ? NEW : ''}<b>${lock ? '🔒' : bic(k)}</b><div>${b.name}</div><small>${lock ? lockTxt(lock) : full ? (b.fix ? '✨ มีแล้ว' : F.nextMax(S, k) ? `Lv ${F.nextMax(S, k)[0]} ซื้อเพิ่ม` : 'สร้างครบแล้ว') : cost(c)}</small><small>${b.fix ? '✨ ชิ้นเดียว' : mx < Infinity ? `${F.builtN(S, k)}/${mx} หลัง` : `${b.w}×${b.d}`}</small></div>` }).join('')}</div>
   <div class="s" style="text-align:center;margin-top:4px">${bcat === 'deco' ? 'ร้านขายเป็นเหรียญ · มีวัตถุดิบครบ สร้างเองฟรี 👇' : 'เลือกของ → ร้านหลบให้เห็นฟาร์ม → เลื่อนไปจุดที่จะวาง → ✔ วาง'}</div>${bcat === 'deco' ? '<div class="btn sec" data-mkp style="margin:6px auto 0;max-width:280px">🔨 สร้างด้วยวัตถุดิบ</div>' : ''}`;
}
$('buildBar').addEventListener('click', e => {
  const c = e.target.closest('[data-cat]'); if (c) { if (c.dataset.cat === 'exp') return openExpand(); $('toast').innerHTML = ''; /* เปลี่ยนแท็บ = ล้างข้อความเด้งของแท็บเดิม (ผู้ออกแบบ 6 ธ.ค.) */ bcat = c.dataset.cat; view.setGhost(null); catalog(); return }
  if (e.target.closest('[data-mkp]')) return makePop();
  const mb = e.target.closest('[data-mb]'); if (mb) return matBuyPop(mb.dataset.mb);
  const bs = e.target.closest('[data-bs]'); if (bs) return shardPop(+bs.dataset.bs, () => { close(); catalog() });
  const tr = e.target.closest('[data-tr]'); if (tr) { const sp = +tr.dataset.tr; if ((S.shard[sp] || 0) < PL.tradeCost(sp)) return toast(`🧩 เศษ${SPECIES[sp].name}ไม่พอ (${S.shard[sp] || 0}/${PL.tradeCost(sp)}) · ซื้อเศษได้ที่แท็บ 💎 ซื้อเศษ`); const p = PL.trade(S, sp); if (!p) return toast('🐾 คอกเต็ม · ขยายคอกหรือสร้างคอกเพิ่มก่อน'); after(); view.sync(); return hatchShow({ pet: p }, () => { mode = 'game'; show('game'); view.setActive(true); view.sync(); resize(); catalog() }) }
  const e1 = e.target.closest('[data-e1]'); if (e1) return eggOpen(e1.dataset.e1);
  const e10 = e.target.closest('[data-e10]'); if (e10) return eggOpen10(e10.dataset.e10);
  const by = e.target.closest('[data-buy]'); if (by) { const [cat, k] = by.dataset.buy.split(':'), it = cat === 'egg' ? EGGS[k] : FOODS[k]; const l = F.lockOf(S, it); if (l) return toast(lockMsg(l));
    if (cat === 'egg') return eggOpen(k);
    if (!PL.buyFood(S, k)) return toast('🪙 เหรียญไม่พอ'); toast(`🛒 ซื้อ${cat === 'egg' ? eggName(k) : it.name}แล้ว`); after(); catalog(); return }
  const sd = e.target.closest('[data-seed]'); if (sd) { const c = CROPS[sd.dataset.seed], l = F.lockOf(S, c); return toast(l ? lockMsg(l) : `${c.ic} เมล็ด${c.name} · แตะแปลงผักว่างแล้วเลือกเมล็ดเพื่อปลูก`) }
  const b = e.target.closest('[data-b]'); if (!b) return; const k = b.dataset.b, B = BUILD[k];
  { const l = F.lockOf(S, B); if (l) return toast(lockMsg(l)) } if (F.atMax(S, k)) return toast(maxMsg(k)); gHow = 'coin'; if (!F.canPay(S, F.costOf(k, gHow))) return toast('ของไม่พอ: ' + cost(F.costOf(k, gHow)));
  let [x, z] = view.screenCenterTile(); { const [ox, oz] = gOff(k, 0), ta = S.tut && TUT_AT[k]; if (ta) { [x, z] = [ta[0] + ox, ta[1] + oz]; view.lookAt(ta[0] + 1, ta[1] + 1) } /* 🎓 สอนเล่น: วางห่างกัน แตะง่าย */ if (!F.canPlace(S, k, x - ox, z - oz, 0)) { const p = F.nearFree(S, k, x - ox, z - oz, 0); if (p) [x, z] = [p[0] + ox, p[1] + oz] } } /* v0.61 เริ่มที่ช่องว่างใกล้สุด */ view.setGhost({ k, x, z, r: 0 }); view.ghostTo(x, z); ghostBar();
});
const maxMsg = k => { if (BUILD[k].fix) return `✨ ${BUILD[k].name} เป็นของพิเศษจากเกาะ มีได้ชิ้นเดียว`; const nx = F.nextMax(S, k); return `${BUILD[k].ic} สร้าง${BUILD[k].name}ครบ ${F.maxOf(S, k)} หลังแล้ว${nx ? ` · Lv ${nx[0]} สร้างได้ ${nx[1]}` : ''}` };
const gOff = (k, r) => { const [w, d] = F.dims(k, r); return [Math.floor((w - 1) / 2), Math.floor((d - 1) / 2)] }; /* ghostTo = จุดกลาง */
let gHow = 'coin'; /* ของตกแต่ง: 'coin' = ซื้อจากร้าน · 'mat' = สร้างจาก 🎒 คลัง */
function ghostBar() {
  const g = view.ghost; $('ghostBar').classList.toggle('on', !!g); $('buildBar').classList.toggle('on', build && !g); document.body.classList.toggle('shopFull', build && !g); if (!g) return;
  $('ghostBar').innerHTML = `<div class="btn sec" data-g="x">✕</div><div class="btn sec" data-g="r">⟳ หมุน</div>${g.moving ? '' : `<span class="s">${BUILD[g.k].name} · ${cost(F.costOf(g.k, gHow))}</span>`}<div class="btn" data-g="ok">✔ ${g.moving ? 'ย้าย' : 'วาง'}</div>`;
}
$('ghostBar').addEventListener('click', e => {
  const t = e.target.closest('[data-g]'); if (!t) return; const g = view.ghost; if (!g) return;
  if (t.dataset.g === 'x') { view.setGhost(null); view.sync(); ghostBar(); if (gHow === 'mat') { gHow = 'coin'; nav('farm'); makePop() } return }
  if (t.dataset.g === 'r') { view.ghostRotate(); return }
  if (!g.ok) { const p = S.tut && !g.moving && F.nearFree(S, g.k, g.x, g.z, g.r); if (p) { const [ox, oz] = gOff(g.k, g.r); view.ghostTo(p[0] + ox, p[1] + oz); return toast('🎓 ย้ายไปที่ว่างใกล้ๆ ให้แล้ว · แตะ ✔ วาง อีกครั้ง') } return toast('วางตรงนี้ไม่ได้ 🚫') }
  if (g.moving) { F.move(S, g.moving.id, g.x, g.z, g.r); view.setGhost(null); view.sync(); after(); ghostBar(); return }
  const r = F.place(S, g.k, g.x, g.z, g.r, gHow); if (!r) return toast('ของไม่พอ');
  view.sync(); lvUp(r.up); after(); catalog(); toast(`${BUILD[g.k].ic} สร้าง${BUILD[g.k].name}แล้ว`);
  if (!F.canPay(S, F.costOf(g.k, gHow))) { view.setGhost(null); ghostBar(); if (gHow === 'mat') { gHow = 'coin'; nav('farm') } } else view.ghostTo(g.x + F.dims(g.k, g.r)[0], g.z);
});
// ---------- ✏️ จัดฟาร์ม (ผู้ออกแบบ 4 ธ.ค. · แนวโหมดแก้ไขหมู่บ้าน) ----------
// แก้เป็นร่าง: กดค้างลากของย้ายได้เลย · แถบล่าง = ของที่ยกออก + ของในคลัง (แตะ/ลากขึ้นมาวาง) · 🧺 ยกออกหมด · 🧽 โหมดเก็บ (แตะ = ยกลงแถบ)
// ✔ บันทึก = ใช้แบบนี้ (ของที่ยังอยู่ในแถบเข้าคลัง · บ้าน/กล่องขาย/แปลงที่ปลูก/รังที่มีไข่ ต้องวางให้ครบ) · ✕ ยกเลิก = กลับเหมือนก่อนเข้า
let lay = false, ed = null;
const mustPlace = o => BUILD[o.k].fixed || BUILD[o.k].site || o.crop || o.egg; /* v0.70 ที่ทำงานย้ายได้ แต่ต้องวางกลับ */
function openLayout() {
  if (build) nav('farm'); lay = true; view.hideTools(); view.setBuild(true); $('hud').style.display = 'none'; $('nav').style.display = 'none'; $('layUi').classList.add('on');
  F.lays(S); ed = { bak: JSON.stringify({ objs: S.objs, store: S.store || {}, lay: S.lay, debris: S.debris }), held: [], erase: false }; drawLay();
}
function endLayout() { if (view.ghost) view.setGhost(null); ed = null; lay = false; view.setBuild(false); view.sync(); $('layUi').classList.remove('on'); $('hud').style.display = ''; $('nav').style.display = ''; after() }
function saveLayout() {
  if (view.ghost) dropGhost(true);
  const need = ed.held.filter(mustPlace); if (need.length) return toast('ต้องวางให้ครบก่อน: ' + [...new Set(need.map(o => BUILD[o.k].ic + ' ' + BUILD[o.k].name + (o.crop ? '(มีผัก)' : o.egg ? '(มีไข่)' : '')))].join(' · '));
  for (const b of ['granary', 'shed']) if (!S.objs.some(o => o.k === b) && (ed.held.some(o => o.k === b) || (S.store || {})[b])) return toast(`${BUILD[b].ic} ต้องวาง${BUILD[b].name}อย่างน้อย 1 หลัง`); /* ยุ้ง = ที่เก็บของ (ผู้ออกแบบ 6 ธ.ค.) */
  S.store = S.store || {}; for (const o of ed.held) S.store[o.k] = (S.store[o.k] || 0) + 1; ed.held = [];
  F.saveLay(S); endLayout(); toast(`✔ บันทึกแบบ ${S.lay.cur + 1} แล้ว`);
}
function cancelLayout() { const b = JSON.parse(ed.bak); Object.assign(S, b); endLayout(); toast('ยกเลิกการจัด · กลับเหมือนเดิม') }
const lift = o => { S.objs.splice(S.objs.indexOf(o), 1); ed.held.push(o) };
function invList() { // [k, จำนวน]
  const m = {}; for (const o of ed.held) m[o.k] = (m[o.k] || 0) + 1; for (const [k, n] of Object.entries(S.store || {})) if (n > 0) m[k] = (m[k] || 0) + n;
  return Object.entries(m).sort((a, b) => Object.keys(BUILD).indexOf(a[0]) - Object.keys(BUILD).indexOf(b[0]));
}
function pickInv(k, x, z) { // หยิบจากแถบล่าง → ของลอย
  const o = ed.held.find(q => q.k === k && mustPlace(q)) || ed.held.find(q => q.k === k);
  view.setGhost({ k, x, z, r: o ? o.r || 0 : 0, held: o || null, fromStore: !o }); view.ghostTo(x, z); drawLay();
}
function dropGhost(back) { // วางของลอย · back = วางไม่ได้ให้กลับที่เดิม/ลงแถบ
  const g = view.ghost; if (!g) return false;
  if (!g.ok) { if (!back) { toast('วางตรงนี้ไม่ได้ 🚫'); return false } if (g.moving) lift(g.moving); view.setGhost(null); view.sync(); drawLay(); return false }
  if (g.moving) F.move(S, g.moving.id, g.x, g.z, g.r);
  else if (g.held) { Object.assign(g.held, { x: g.x, z: g.z, r: g.r }); ed.held.splice(ed.held.indexOf(g.held), 1); S.objs.push(g.held) }
  else F.unstore(S, g.k, g.x, g.z, g.r);
  view.setGhost(null); view.sync(); drawLay(); return true;
}
function onBuildPress(x, z, o) { // กดลงบนของ (ยังไม่มีของลอย) = หยิบขึ้นมาลากได้เลย
  if (!lay || view.ghost || ed.erase || !o || o.deb) return false;
  view.setGhost({ k: o.k, x: o.x, z: o.z, r: o.r || 0, moving: o }); drawLay(); return true;
}
function onGhostDrop() { if (lay && view.ghost && view.ghost.ok) dropGhost() }
function layTap(x, z, o) {
  if (view.ghost) { view.ghostTo(x, z); return drawLay() }
  if (!o) return; if (o.deb) return toast('สิ่งกีดขวางย้ายไม่ได้ · เคลียร์ในโหมดปกติ');
  if (ed.erase) { lift(o); view.sync(); return drawLay() }
  view.setGhost({ k: o.k, x: o.x, z: o.z, r: o.r || 0, moving: o }); drawLay();
}
function drawLay() {
  const g = view.ghost, inv = invList(), L = F.lays(S);
  $('layUi').innerHTML = `<div class="etop"><span class="pill">✏️ จัดฟาร์ม</span><span style="display:flex;gap:6px"><span class="btn sec" data-ly="cancel" style="padding:6px 12px">✕ ยกเลิก</span><span class="btn" data-ly="save" style="padding:6px 12px">✔ บันทึก</span></span></div>
    <div class="lslot">${L.list.map((_, i) => `<span class="ls${i === L.cur ? ' on' : ''}" data-ls="${i}">แบบ ${i + 1}</span>`).join('')}${F.layCost(S) ? `<span class="ls add" data-ly="buy">＋ ช่อง 🪙${fmt(F.layCost(S).coin)}</span>` : ''}</div>
    <div class="ltools"><span class="ls" data-ly="all">🧺 ยกออกหมด</span><span class="ls${ed.erase ? ' on' : ''}" data-ly="erase">🧽 โหมดเก็บ: ${ed.erase ? 'เปิด' : 'ปิด'}</span></div>
    <div class="lbar">${g ? `<div class="lgh"><b>${bic(g.k)} ${BUILD[g.k].name}</b><span class="s"> · ลากหรือแตะพื้นเพื่อย้าย</span>
        <div style="display:flex;gap:6px;margin-top:6px"><div class="btn sec" data-ly="x" style="flex:1">✕</div><div class="btn sec" data-ly="r" style="flex:1">⟳ หมุน</div><div class="btn sec" data-ly="st" style="flex:1.3">⬇️ ลงแถบ</div><div class="btn" data-ly="ok" style="flex:1.3">✔ วาง</div></div></div>`
      : `<div class="s" style="text-align:center;margin-bottom:5px">${ed.erase ? 'แตะของในฟาร์ม = ยกลงแถบ' : 'กดค้างที่ของแล้วลากเพื่อย้าย · แตะ/ลากของในแถบขึ้นไปวาง'}</div>
      <div class="linv">${inv.length ? inv.map(([k, n]) => `<div class="it" data-un="${k}"><b>${bic(k)}</b><div>${BUILD[k].name}</div><small>×${n}</small></div>`).join('') : '<div class="s" style="padding:14px;width:100%;text-align:center">วางครบทุกชิ้นแล้ว ✨</div>'}</div>`}</div>`;
}
// ลากของจากแถบขึ้นไปบนฉาก
$('layUi').addEventListener('pointerdown', e => {
  const t = e.target.closest('[data-un]'); if (!t || !lay) return; const k = t.dataset.un, y0 = e.clientY; let started = false;
  const mv = ev => { if (!started && y0 - ev.clientY > 25) { started = true; const g = view.tileAt(ev.clientX, ev.clientY); if (g) pickInv(k, g[0], g[1]) }
    if (started && view.ghost) { const g = view.tileAt(ev.clientX, ev.clientY); if (g) view.ghostTo(g[0], g[1]) } };
  const end = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); if (started) { ed.dragged = Date.now(); if (view.ghost && view.ghost.ok) dropGhost() } };
  addEventListener('pointermove', mv); addEventListener('pointerup', end); addEventListener('pointercancel', end);
});
$('layUi').addEventListener('click', e => {
  const t = e.target.closest('[data-ly],[data-un],[data-ls]'); if (!t || !ed) return; const g = view.ghost;
  if (t.dataset.ls) { const n = +t.dataset.ls; if (n === S.lay.cur) return; if (g) view.setGhost(null); const ex = ed.held; ed.held = []; F.useLay(S, n, ex); view.sync(); toast(`🗂️ แบบ ${n + 1}`); return drawLay() }
  if (t.dataset.un) { if (Date.now() - (ed.dragged || 0) < 400) return; const [x, z] = view.screenCenterTile(); return pickInv(t.dataset.un, x, z) }
  const a = t.dataset.ly;
  if (a === 'buy') { const c = F.layCost(S); if (!F.buyLay(S)) return toast(`เหรียญไม่พอ (ต้องใช้ 🪙${fmt(c.coin)})`); save(S); toast(`🗂️ ได้ช่องแบบ ${S.lay.list.length} · เริ่มจากแบบปัจจุบัน`); return drawLay() }
  if (a === 'save') return saveLayout();
  if (a === 'cancel') return cancelLayout();
  if (a === 'all') { if (g) view.setGhost(null); for (const o of S.objs.filter(o => !o.deb)) lift(o); view.sync(); toast('🧺 ยกของทั้งหมดลงแถบแล้ว'); return drawLay() }
  if (a === 'erase') { ed.erase = !ed.erase; if (g) view.setGhost(null); return drawLay() }
  if (a === 'x') { view.setGhost(null); view.sync(); return drawLay() }
  if (a === 'r') { view.ghostRotate(); return }
  if (a === 'st' && g) { if (g.moving) lift(g.moving); view.setGhost(null); view.sync(); return drawLay() }
  if (a === 'ok' && g) dropGhost();
});
function onBuildTap(x, z, o) {
  if (lay) return layTap(x, z, o);
  if (view.ghost) { view.ghostTo(x, z); return }
  if (!o || o.deb) return;
  const B = BUILD[o.k]; pop(`<h2>${bic(o.k)} ${B.name}</h2><div style="display:flex;gap:8px;margin-top:12px"><div class="btn big" data-p="mv" style="flex:1">↔️ ย้าย</div>${B.fixed ? '' : `<div class="btn big sec" data-p="rm" style="flex:1">📦 เก็บคืน</div>`}</div>
    <div class="s" style="text-align:center;margin-top:8px">${B.fixed ? 'ของนี้ย้ายได้แต่เก็บไม่ได้' : 'เก็บคืนได้ของกลับครบ' + (o.crop ? ' · ต้องเก็บผักก่อน' : '')}</div>`, e => {
    const p = e.target.closest('[data-p]'); if (!p) return; close();
    if (p.dataset.p === 'mv') { view.setGhost({ k: o.k, x: o.x, z: o.z, r: o.r, moving: o }); ghostBar() }
    if (p.dataset.p === 'rm') { if (F.remove(S, o.id)) { view.sync(); after(); catalog(); toast('📦 เก็บคืนแล้ว') } else toast(o.crop ? 'เก็บผักก่อน' : F.lastGran(S, o) ? `${BUILD[o.k].ic} ต้องมี${BUILD[o.k].name}อย่างน้อย 1 หลัง` : 'เก็บไม่ได้') }
  });
}

// ---------- สัตว์เลี้ยง ----------
const petName = p => SPECIES[p.sp].name;
// แลกน้องด้วยเศษ (ผู้ออกแบบ 4 ธ.ค.: อยู่ที่กาชา = ร้าน → 🥚 ไข่) · ชนิดที่ยังไม่มี (เปิดแล้ว หรือมีเศษอยู่)
const RORD = { B: 0, R: 1, E: 2, L: 3 };
// น้องไม่ต้องใช้แบบแปลนแล้ว (ผู้ออกแบบ 4 ธ.ค.) · ยังไม่มีเศษ = เงาลางๆ · มีเศษแล้ว = เห็นตัวชัด · เรียง: แลกได้ → ใกล้ครบ → ระดับ
const tradeCards = () => SPECIES.map((q, sp) => sp).filter(sp => !PL.has(S, sp)).map(sp => ({ sp, n: (S.shard || {})[sp] || 0, c: PL.tradeCost(sp) }))
  .sort((x, y) => (y.n >= y.c) - (x.n >= x.c) || y.n / y.c - x.n / x.c || RORD[SPECIES[x.sp].rar] - RORD[SPECIES[y.sp].rar] || x.sp - y.sp).map(({ sp, n, c }) => { const ok = n >= c;
  return `<div class="it trd ${ok ? '' : 'poor'}" data-tr="${sp}"><b>${pic(sp, 40).replace('class="pic"', `class="pic${n ? '' : ' sil'}"`)}${rtag(sp)}</b><div>${SPECIES[sp].name}</div><small>🧩 ${n}/${c}</small><i class="tbar"><i style="width:${Math.min(100, n / c * 100)}%"></i></i></div>` }).join('');
const shardCards = () => SPECIES.map((q, sp) => { const p = S.pets.find(x => x.sp === sp); return { sp, p, n: (S.shard || {})[sp] || 0 } }).filter(c => !(c.p && isMaxUp(c.p)))
  .sort((x, y) => !!y.p - !!x.p || RORD[SPECIES[x.sp].rar] - RORD[SPECIES[y.sp].rar] || x.sp - y.sp).map(({ sp, p, n }) => { /* ผู้ออกแบบ 6 ธ.ค.: หน้าซื้อเศษแสดงราคาเพชร · ไม่มี 0/40 (อยู่หน้าแลกอย่างเดียว) */
  return `<div class="it trd" data-bs="${sp}"><b>${pic(sp, 40).replace('class="pic"', `class="pic${p || n ? '' : ' sil'}"`)}${rtag(sp)}</b><div>${SPECIES[sp].name}</div><small class="gprice">💎 ${PL.shardGem(sp)} <span>/ ชิ้น</span></small></div>` }).join('');
const oddsTxt = e => Object.entries(e.odds).filter(([, w]) => w > 0).map(([r, w]) => `${RAR[r].tag}${w}%`).join(' ');
// รูปน้องบนการ์ด: วาดจากโมเดลจริงครั้งเดียวแล้วเก็บไว้ (renderer เล็กแยก · ปิดเส้นขอบเพราะภาพเล็ก)
const PIC = {}; let picR = null, picSc = null, picCam = null;
function picUrl(sp) {
  if (PIC[sp]) return PIC[sp];
  try {
    if (!picR) { picR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); picR.setPixelRatio(1); picR.setSize(128, 128); picR.setClearColor(0, 0);
      picSc = new THREE.Scene(); picSc.add(new THREE.HemisphereLight(0xfaf6ff, 0x8a9a70, 1.9)); const d = new THREE.DirectionalLight(0xfff0d8, 1.7); d.position.set(2, 4, 3); picSc.add(d);
      picCam = new THREE.OrthographicCamera(-.6, .6, .6, -.6, .1, 20); picCam.position.set(1.2, 1.5, 3.2); picCam.lookAt(0, .5, 0) }
    const g = new THREE.Group(), box = new THREE.Box3(), v = new THREE.Vector3(); g.add(model(THREE, PETS[sp][2](), { shadow: 0, line: false })); g.rotation.y = -.25; g.updateMatrixWorld(true);
    box.setFromObject(g); box.getSize(v); g.scale.setScalar(1 / Math.max(v.x, v.y, v.z)); g.updateMatrixWorld(true); box.setFromObject(g); box.getCenter(v); g.position.sub(v).add(new THREE.Vector3(0, .5, 0));
    picSc.add(g); picR.render(picSc, picCam); PIC[sp] = picR.domElement.toDataURL(); picSc.remove(g); g.traverse(o => o.geometry && o.geometry.dispose());
  } catch (e) { return '' }
  return PIC[sp];
}
// ไอคอนชุด 1 แบบ ข. (ผู้ออกแบบ 4 ธ.ค.): วาดจากโมเดลครั้งเดียวตอนเปิดเกม → แทนอีโมจิ 🪙🪵🪨🌿💎 ในหน้าจอทุกที่ (ตัวเฝ้า DOM) · วาดไม่ได้ = ใช้อีโมจิเดิม
const ICO = {};
function makeIcons() {
  try {
    const SZ = 96, r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(SZ, SZ); r.setClearColor(0, 0); setLineRes(SZ * .55, SZ * .55);
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xfaf6ff, 0x8a9a70, 1.9)); const d = new THREE.DirectionalLight(0xfff0d8, 1.7); d.position.set(2, 4, 3); sc.add(d);
    const cam = new THREE.OrthographicCamera(-.62, .62, .62, -.62, .1, 20); cam.position.set(1.6, 1.9, 3); cam.lookAt(0, .32, 0); const box = new THREE.Box3(), v = new THREE.Vector3();
    /* ชุด 1 เงิน/วัตถุดิบ · ชุด 2 ผัก · ชุด 4 เมนู/ปุ่ม = แทนอีโมจิ · ชุด 3 สิ่งก่อสร้าง/ของแต่งบ้าน = โมเดลจริง ใช้บนการ์ด (bic/fic) */
    const set3 = [...Object.keys(BUILD).filter(k => k !== 'house' && BUILD_PARTS[k] || k === 'woodtree').map(k => ['b:' + k, 'b:' + k, '', k === 'woodtree' ? WOODTREE_PARTS[2] : BUILD_PARTS[k], 0, {}, .86]),
      ...Object.keys(FURN).filter(k => FURN_PARTS[k]).map(k => ['f:' + k, 'f:' + k, '', FURN_PARTS[k], 0, {}, .86])];
    for (const [k, e0, , fn, flat, opt, fit] of [...ICONS, ...ICONS1B, ...ICONS_K2, ...ICONS_LATE, ...ICONS_K3, ...ICONS_K4, ...ICONS_ORE, ...ICONS_SMELT, ...ICONS_SOIL, ...ICONS_ISLE, ...ICONS_CARD, ...ICONS_GEM, ...ICONS2, ...ICONS4, ...ICONS5, ...set3]) { const e = e0.replace(/\uFE0F/g, '');
      const m = new THREE.Group(); m.add(model(THREE, fn(), { shadow: 0, ...opt })); if (flat) { m.quaternion.copy(cam.quaternion); m.rotateY(.3) }
      m.updateMatrixWorld(true); box.setFromObject(m); box.getSize(v); m.scale.setScalar((fit || (flat ? 1.18 : 1)) / Math.max(v.x, v.y, v.z)); m.updateMatrixWorld(true); box.setFromObject(m); box.getCenter(v); m.position.sub(v).add(new THREE.Vector3(0, .32, 0));
      sc.add(m); r.render(sc, cam); ICO[e] = r.domElement.toDataURL(); sc.remove(m) }
    r.dispose(); r.forceContextLoss();
  } catch (e) { }
  resize(); /* คืนความหนาเส้นขอบของฉากหลัก */
}
const ICO_EM = [...[...ICONS, ...ICONS1B, ...ICONS_K2, ...ICONS_LATE, ...ICONS_K3, ...ICONS_K4, ...ICONS_ORE, ...ICONS_SMELT.filter(i => !i[1].startsWith('p:')), ...ICONS_SOIL, ...ICONS_ISLE, ...ICONS_CARD, ...ICONS_GEM.filter(i => !/^[jc]:/.test(i[1])), ...ICONS2, ...ICONS4, ...ICONS5].map(i => i[1]), ...Object.keys(ICON_ALIAS)].map(e => e.replace(/\uFE0F/g, '')), ICO_SRC = ICO_EM.join('|');
const ICO_RE = new RegExp(`(?:${ICO_SRC})\uFE0F?`, 'u'), ICO_RE_G = new RegExp(`((?:${ICO_SRC})\uFE0F?)`, 'u');
const bic = k => ICO['b:' + k] ? `<img class="ico icb" src="${ICO['b:' + k]}" alt="">` : BUILD[k].ic, fic = k => ICO['f:' + k] ? `<img class="ico icb" src="${ICO['f:' + k]}" alt="">` : FURN[k].ic;
function icoText(n) {
  if (!ICO_RE.test(n.data) || !n.parentNode || /^(SCRIPT|STYLE|TEXTAREA|INPUT|TITLE)$/.test(n.parentNode.nodeName)) return;
  const f = document.createDocumentFragment(); for (const part of n.data.split(ICO_RE_G)) { if (!part) continue; const pk = part.replace(/\uFE0F/g, ''), src = ICO[pk] || ICO[ICON_ALIAS[pk]]; if (src) { const i = document.createElement('img'); i.className = 'ico'; i.src = src; i.alt = ''; f.appendChild(i) } else f.appendChild(document.createTextNode(part)) }
  n.parentNode.replaceChild(f, n);
}
function icoIn(el) { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), list = []; while (w.nextNode()) if (ICO_RE.test(w.currentNode.data)) list.push(w.currentNode); list.forEach(icoText) }
function icoWatch() {
  makeIcons(); if (!Object.keys(ICO).length) return; icoIn(document.body);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') icoText(m.target); else m.addedNodes.forEach(n => n.nodeType === 3 ? icoText(n) : n.nodeType === 1 && icoIn(n)) } }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
const pic = (sp, px = 34) => { const u = picUrl(sp); return u ? `<img class="pic" src="${u}" style="width:${px}px;height:${px}px">` : SPECIES[sp].ic };
const rtag0 = r => `<span class="rtag" style="background:${RAR[r].col}">${RAR[r].tag}</span>`;
const rtag = sp => { const r = RAR[SPECIES[sp].rar]; return `<span class="rtag" style="background:${r.col}">${r.tag}</span>` };
const starTxt = p => `<span class="pstar" style="color:${BORDER[p.b || 0].col}">${'★'.repeat(p.st || 0)}${'☆'.repeat(STARS - (p.st || 0))}</span>`;
// เลือกสัตว์ตัวแรก (หลังสร้างชาวสวน) → ฉากฟักไข่ → เข้าเกม
function starterPick() {
  mode = 'starter'; show('create'); $('cOpt').innerHTML = `<div class="sec"><div style="text-align:center;font-weight:900;font-size:17px;margin:6px 0">🥚 เลือกไข่ใบแรกของคุณ</div>
    <div class="r" style="justify-content:center;gap:10px">${STARTERS.map(sp => `<div class="o egg" data-st="${sp}"><b style="font-size:38px;display:block">🥚</b>${SPECIES[sp].ic} ${SPECIES[sp].name}<small style="display:block;font-weight:400">ธาตุ${ELEM[SPECIES[sp].el]}</small></div>`).join('')}</div>
    <div class="s" style="text-align:center;margin-top:10px">แตะไข่เพื่อดูตัวในไข่ · ไข่ธาตุอื่นซื้อได้ที่ 🛒 ร้าน เมื่อผ่านด่าน</div><div class="btn big off" id="stGo" style="margin-top:12px">เลือกไข่ก่อน</div></div>`;
  $('cTitle').textContent = '🥚 สัตว์ตัวแรก';   if (view) view.setActive(false); if (!mini) mini = miniScene(); resize(); let pick = null; mini.setParts(PETS[STARTERS[0]][2]());
  $('cOpt').onclick = e => {
    const t = e.target.closest('[data-st]'); if (t) { pick = +t.dataset.st; $('cOpt').querySelectorAll('.egg').forEach(x => x.classList.toggle('on', x === t)); mini.setParts(PETS[pick][2]()); $('stGo').className = 'btn big'; $('stGo').textContent = `ฟัก ${SPECIES[pick].name}!`; return }
    if (e.target.closest('#stGo') && pick != null) { $('cOpt').onclick = null; const p = PL.starter(S, pick); fieldMig(S); save(S); hatchShow({ pet: p }, startGame) }
  };
}
// ฉากฟักไข่: ไข่สั่น → แตก → สัตว์หมุนโชว์
// res = { pet } (ได้น้องใหม่) | { sp, shard } (ได้ชนิดที่มีแล้ว → เศษ)
function hatchShow(res, then) {
  sfx('egg');
  const sp = res.pet ? res.pet.sp : res.sp, prev = mode; mode = 'hatch'; show(''); if (view) view.setActive(false); mini = miniScene(); mini.setParts(PETS[sp][2](), .001); resize();
  const el = $('hatch'); el.innerHTML = `<div class="hegg">🥚</div><div class="htxt"></div>`; el.classList.add('on');
  setTimeout(() => { el.querySelector('.hegg').classList.add('pop'); mini.setParts(PETS[sp][2](), 1.6) }, 1600);
  const S2 = SPECIES[sp], r = RAR[S2.rar], have = (S.shard || {})[sp] || 0;
  const body = res.pet ? `<div style="font-size:26px;font-weight:900">ได้ ${S2.name}!</div><div style="margin:4px 0 12px">${rtag(sp)} <b style="color:${r.col}">${r.name}</b> · ธาตุ${ELEM[S2.el]}</div>`
    : `<div style="font-size:24px;font-weight:900">${S2.name} ${res.full ? '🐾 คอกเต็ม' : 'มีแล้ว'} → เศษ +${res.shard}</div><div style="margin:4px 0 12px">${rtag(sp)} เศษ${S2.name} มี ${have} ชิ้น · ใช้อัปดาวที่ 🐾 สัตว์</div>`;
  setTimeout(() => { el.querySelector('.htxt').innerHTML = body + `<div class="btn big" id="hOk" style="width:220px;margin:0 auto">เยี่ยม!</div>`;
    $('hOk').onclick = () => { el.classList.remove('on'); el.innerHTML = ''; mini = null; cv.onpointerdown = cv.onpointermove = cv.onpointerup = null; if (then) then(); else { mode = prev; show('game'); view.setActive(true); view.sync(); resize() } } }, 2100);
}
// ไข่ = กาชา (ผู้ออกแบบ 4 ธ.ค.): แตะไข่ในร้าน → จ่าย (หรือใช้ไข่ที่มี) → เปิดลุ้นทันที → กลับร้าน
// สุ่ม 10 ครั้ง → ไข่ 10 ใบแตกทีละใบ (ตัวใหม่เด่น · ซ้ำ = 🧩)
function eggOpen10(k, ok) {
  if (!ok && PL.room(S) < 10) return fullAsk(() => eggOpen10(k, 1), PL.room(S));
  const rs = PL.openEgg10(S, k); if (!rs) return toast('💎 เพชรไม่พอ · ได้จาก 🏆 ความสำเร็จ'); after(); view.sync(); const e = EGGS[k], pl = PL.pityLeft(S, k);
  pop(`<h2>${e.ic} ${e.name} ×10</h2><div class="grid g10">${rs.map((r, i) => { const sp = r.pet ? r.pet.sp : r.sp, R = RAR[SPECIES[sp].rar];
    return `<div class="cell ${r.pet ? 'nw' : ''}" style="animation-delay:${.25 + i * .18}s;border-color:${R.col}">${pic(sp, 44)}<small>${rtag(sp)} ${SPECIES[sp].name}</small><small>${r.pet ? '<b class="newb">✨ ใหม่!</b>' : '🧩 +' + r.shard + (r.full ? ' คอกเต็ม' : '')}</small></div>` }).join('')}</div>
    ${pl ? `<div class="s" style="text-align:center;margin-top:6px">อีก ${pl} ครั้งได้ ${RAR.L.tag} แน่นอน</div>` : ''}<div class="btn big ${(S.inv.gem || 0) >= e.ten ? 'gold' : 'off'}" data-again style="margin-top:10px">เปิดอีก 10 ครั้ง 💎${e.ten}</div><div class="btn big sec" data-x style="margin-top:8px">ตกลง</div>`, ev => {
    if (ev.target.closest('[data-again]')) { close(); eggOpen10(k) } });
  catalog();
}
// 🏆 ความสำเร็จ: ทำครบ → กดรับ 💎
let achTab = '';
function achPop() {
  const L = AC.sorted(S), row = a => { const p = AC.prog(S, a), ok = AC.ready(S, a), dn = AC.got(S, a);
    return `<div class="row ach ${dn ? 'dn' : ''}"><span class="ic">${a.ic}</span><div style="flex:1"><b>${a.t}</b><div class="bar"><i style="width:${p / a.need * 100}%"></i></div><small class="s">${fmt(p)} / ${fmt(a.need)}</small></div>${dn ? '<span class="s">✓ รับแล้ว</span>' : `<div class="btn ${ok ? 'gold' : 'off'}" data-ac="${a.id}">💎${a.gem}</div>`}</div>` };
  /* 🗂️ แท็บด้านข้าง: ✨ พร้อมรับ · เกาะ 1–4 (ดาวด่าน · ครบดาว · บอส) · 🧑‍🌾 ฟาร์ม · 🐾 น้อง/ต่อสู้ · จุดแดง = มีให้รับ */
  const grp = a => { const m = a.id.match(/^(?:s3|stars|boss)-(\w+?)(?:-\d+)?$/); return m ? m[1] : /^(lv|harv|exp)/.test(a.id) ? 'farm' : 'pet' };
  const TB = [['rdy', '✨', 'พร้อมรับ'], ...KINGDOMS.map((K, i) => [K.id, '🏝️', 'เกาะ ' + (i + 1)]), ['farm', '🥕', 'ฟาร์ม'], ['pet', '🐾', 'น้อง ต่อสู้']];
  const inT = (a, c) => c === 'rdy' ? AC.ready(S, a) : grp(a) === c; if (!achTab || !TB.some(q => q[0] === achTab)) achTab = L.some(a => AC.ready(S, a)) ? 'rdy' : KINGDOMS[0].id;
  const side = `<div class="seg">${TB.map(([c, i, n]) => { const r = L.filter(a => inT(a, c)), dn = r.filter(a => AC.got(S, a)).length, rd = r.some(a => AC.ready(S, a));
    return `<div class="${achTab === c ? 'on' : ''}" data-at="${c}"><span class="si">${i}</span>${n}<small>${c === 'rdy' ? r.length : dn + '/' + r.length}</small>${rd ? '<i class="dot"></i>' : ''}</div>` }).join('')}</div>`;
  const list = L.filter(a => inT(a, achTab));
  pop(`<h2>🏆 ความสำเร็จ</h2><div class="s" style="text-align:center;margin-bottom:6px">ทำครบแล้วกดรับ 💎 · 💎 ใช้เปิดไข่ที่ 🛒 ร้าน</div><div class="sbox">${side}<div class="sbody achl">${list.map(row).join('') || '<div class="s" style="padding:14px 6px;text-align:center">ยังไม่มีที่พร้อมรับ</div>'}</div></div><div class="wfx" data-x>✕</div>`, ev => {
    const t = ev.target.closest('[data-at]'); if (t) { achTab = t.dataset.at; return achPop() }
    const b = ev.target.closest('[data-ac]'); if (!b) return; const g = AC.claim(S, b.dataset.ac); if (!g) return toast('ยังทำไม่ครบ'); toast(`🏆 ได้ 💎${g}!`); after(); const sc = document.querySelector('.achl').scrollTop; achPop(); document.querySelector('.achl').scrollTop = sc });
}
// คอกเต็ม (ผู้ออกแบบ 6 ธ.ค.): เตือนก่อนเปิดไข่ · น้องตัวใหม่จะกลายเป็นเศษ
function fullAsk(go, left) { if (left == null && PL.room(S) > 0) return go();
  pop(`<h2>🐾 ${left > 0 ? `คอกเหลือที่ว่าง ${left} ตัว` : 'คอกเต็มแล้ว'}</h2><div class="s" style="text-align:center;margin:6px 0 12px">น้องตัวใหม่ที่${left > 0 ? 'เกินที่ว่าง' : 'ได้'}จะกลายเป็น 🧩 เศษ (40 ชิ้น)<br>ขยายคอกหรือสร้างคอกเพิ่มก่อน ถึงจะเก็บน้องตัวใหม่ได้</div>
    <div style="display:flex;gap:8px"><div class="btn big sec" data-x style="flex:1">ยกเลิก</div><div class="btn big" data-ok style="flex:1">เปิดต่อ</div></div>`, e => { if (e.target.closest('[data-ok]')) { close(); go() } }) }
/* 🎓 สอนเล่น: ไข่ใบแรกได้น้องชนิดใหม่แน่ (ลองสุ่มในสำเนาก่อน) */
const rngOf = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
function tutEgg(k) { for (let sd = 1; sd < 80; sd++) { const c = JSON.parse(JSON.stringify(S)), x = PL.openEgg(c, k, rngOf(sd)); if (!x) return null; if (x.pet) { const r = PL.openEgg(S, k, rngOf(sd)); if (r && r.pet) { S.tut.ep = r.pet.id; if (S.team.length > 1) S.team = S.team.filter(id => id !== r.pet.id) } /* สอนเล่น: น้องจากไข่ไม่เข้าทีมเอง (ขั้น team ให้จัดเอง) */ return r } } return PL.openEgg(S, k) }
function eggOpen(k, ok) {
  if (!ok) return fullAsk(() => eggOpen(k, 1));
  const r = S.tut ? tutEgg(k) : PL.openEgg(S, k); if (!r) return toast(EGGS[k].coin ? '🪙 เหรียญไม่พอ' : '💎 เพชรไม่พอ · ได้จาก 🏆 ความสำเร็จ'); after(); view.sync();
  hatchShow(r, () => { mode = 'game'; show('game'); view.setActive(true); view.sync(); resize(); catalog() });
}
// สัตว์เลี้ยง (ผู้ออกแบบ 4 ธ.ค.): กรอบสี = ขอบ (ขั้นพลัง · ไม่จำกัดเลเวลแล้ว) · ป้าย B/R/E/L = ระดับ · ดาว 3 ดวงต่อขอบ · อัปด้วยเศษชนิดเดียวกัน 40 ชิ้น · แลกน้องที่ยังไม่มี
let petSort = 'lv', petPage = 0, petOrder = [], petDD = '', petF = { el: '', rar: '', up: 0, pw: 0 }; const PET_PG = 25; /* ตัวกรอง (ผู้ออกแบบ 4 ธ.ค.): ธาตุ · ระดับ · อัปได้ */ /* ผู้ออกแบบ 4 ธ.ค.: 5×5 ต่อหน้า */
const upN = () => S ? S.pets.filter(p => !isMaxUp(p) && (S.shard[p.sp] || 0) >= UP_SHARD).length : 0; /* ✨ กองกลาง: ไม่นับอัปเลเวล (ไม่งั้นขึ้นทุกตัว) */ /* 🔴 จุดแดงปุ่ม 🐾 */
const suitJobs = el => { const L = Object.entries(JOB).filter(([, J]) => J.suit && J.suit[el]), m = Math.max(0, ...L.map(([, J]) => J.suit[el])); return L.filter(([, J]) => J.suit[el] === m).map(([k]) => k).slice(0, 2) }; /* 🐾 งานที่ถนัด (ตัวคูณสูงสุดของธาตุ) */
const jobIc = k => { const u = ICO['b:' + k] || ICO['b:' + (k === 'fish' ? 'pier' : k)]; return u ? `<img src="${u}" alt="" title="${JOB[k].name}">` : `<i title="${JOB[k].name}">${JOB[k].ic}</i>` };
/* 🃏 การ์ดน้อง (v0.72.8–9): ซ้ายบน ⚔️ ธาตุ · ขวาบน งานถนัด · ซ้ายล่าง ระดับ · ขวาล่าง Lv · ดาวเฉพาะที่อัป · big = หน้าน้อง (มีชื่อบนสุดกลาง) */
function petCd(p, pw, wk, big, ex = '') { const on = S.team.includes(p.id), B = BORDER[p.b || 0], canUp = !isMaxUp(p) && (S.shard[p.sp] || 0) >= UP_SHARD, el = SPECIES[p.sp].el, aw = !on && !wk && PL.away(S, p.id);
  const tag = on ? '<em class="tm">✓ ทีม</em>' : wk ? '<em class="tm wk">🐾 ทำงาน</em>' : aw ? '<em class="tm aw">🧭 สำรวจ</em>' : '';
  return `<div class="it pit pc3${big ? ' pbg' : ''}${on ? ' on' : ''}" ${big ? '' : `data-pi="${p.id}"`} style="border-color:${B.col};background:${EL_BG[el] || '#fff'}">${tag}${canUp && !big ? '<em class="new">อัปได้</em>' : ''}${big ? `<div class="pbn">${petName(p)}</div>` : ''}<div class="pcl"><span class="ppw">⚔️${pw}</span><span class="pel">${EL_INFO[el][0]}</span>${ex}</div><div class="pjb">${suitJobs(el).map(jobIc).join('')}</div><b>${pic(p.sp, big ? 150 : 64)}</b>${p.st ? `<small class="pst" style="color:${B.col}">${'★'.repeat(p.st)}</small>` : ''}<span class="prr">${rtag(p.sp)}</span><span class="plv">Lv ${p.lv}</span></div>` }
function petsPop() { /* v0.72.4 ผู้ออกแบบ 9 ธ.ค.: การ์ดใหญ่แถวละ 3 เลื่อนยาว · มุมซ้าย ⚔️พลัง ธาตุ ระดับ · มุมขวา ✓ ทีม / 🐾 ทำงาน / 🧭 สำรวจ · อัปได้ ขอบล่าง · เรียง ทีมก่อน → พลังมาก · v0.72.5 📖 สมุด (ซ้าย) + 🔍 กรอง (ขวา) เป็นปุ่มกลม */
  PL.ensure(S); const pw = new Map(S.pets.map(p => [p.id, BL.petPower(p)])), sh = sp => S.shard[sp] || 0, work = new Map(Object.entries(S.jobs || {}).flatMap(([k, j]) => (j.pets || []).map(id => [id, k])));
  const okF = p => (!petF.el || SPECIES[p.sp].el === petF.el) && (!petF.rar || SPECIES[p.sp].rar === petF.rar) && (!petF.up || (!isMaxUp(p) && sh(p.sp) >= UP_SHARD)), nF = (petF.el ? 1 : 0) + (petF.rar ? 1 : 0) + (petF.up ? 1 : 0);
  const EO = Object.keys(ELEM), byEl = petSort === 'el', list = S.pets.filter(okF).sort((a, b) => (byEl ? EO.indexOf(SPECIES[a.sp].el) - EO.indexOf(SPECIES[b.sp].el) : b.lv - a.lv) || (S.team.includes(b.id) ? 1 : 0) - (S.team.includes(a.id) ? 1 : 0) || pw.get(b.id) - pw.get(a.id) || a.sp - b.sp); /* ↕️ v0.72.7 เรียง: Lv (มากไปน้อย) / ธาตุ · เท่ากัน = ทีมก่อน → พลัง */ petOrder = list.map(p => p.id);
  const cards = list.map(p => petCd(p, pw.get(p.id), work.get(p.id))).join('');
  pop(`<div class="phead pph"><div class="btn sec pup" data-alb>📖<small>สมุด ${CT.count(S)}/${SPECIES.length}</small>${CT.canClaim(S) ? '<i class="rdot"></i>' : ''}</div><h2>🐾 สัตว์เลี้ยง</h2><div class="s">${powTag(teamPow())} <span class="pow sol">✨${fmt(PL.solOf(S))}</span></div><div class="btn sec psrt" data-psrt>${byEl ? EL_INFO[EO[0]][0] : '⭐'}<small>${byEl ? 'ธาตุ' : 'เลเวล'}</small></div><div class="btn ${nF ? 'gold' : 'sec'} pfeed" data-pflt>🔍<small>${nF ? 'กรอง ' + nF : 'กรอง'}</small></div></div>
    ${nF ? `<div class="s pfln">แสดง ${list.length}/${S.pets.length} ตัว · <u data-pclr>ล้างตัวกรอง</u></div>` : ''}${list.length ? `<div class="pgrid3">${cards}</div>` : `<div class="s pempty">${S.pets.length ? 'ไม่มีน้องที่ตรงตัวกรอง' : 'ยังไม่มีน้อง · ได้น้องจาก 🥚 ไข่ หรือ 🃏 จับภูตป่า'}</div>`}
    <div class="btn big ptbtn" data-pteam>⚔️ จัดทีม <small>${S.team.length}/${TEAM}</small></div><div class="wfx" data-x>✕</div>`, e => {
    if (e.target.closest('[data-alb]')) return albumPop();
    if (e.target.closest('[data-pteam]')) return teamPop();
    if (e.target.closest('[data-pflt]')) return petFiltPop();
    if (e.target.closest('[data-psrt]')) { petSort = byEl ? 'lv' : 'el'; toast(petSort === 'el' ? '↕️ เรียงตามธาตุ' : '↕️ เรียงตามเลเวล'); return petsPop() }
    if (e.target.closest('[data-pclr]')) { petF = { el: '', rar: '', up: 0, pw: 0 }; return petsPop() }
    const c = e.target.closest('[data-pi]'); if (c) return petInfo(+c.dataset.pi) });
}
function teamPop() { /* ⚔️ v0.72.7 จัดทีม: ช่องทีม 3 ช่องด้านบน (แตะ = เอาออก) · น้องว่างด้านล่าง (แตะ = เข้าทีม) · ทำงาน/สำรวจ = เข้าไม่ได้ */
  PL.ensure(S); const pw = p => BL.petPower(p), tm = S.team.map(id => S.pets.find(p => p.id === id)).filter(Boolean);
  const slot = i => { const p = tm[i]; return p ? `<div class="tslot on" data-tout="${p.id}" style="background:${EL_BG[SPECIES[p.sp].el]}">${pic(p.sp, 52)}<b>${petName(p)}</b><small>Lv ${p.lv} · ⚔️${pw(p)}</small><i>−</i></div>` : '<div class="tslot"><span>＋</span><small>ว่าง</small></div>' };
  const rest = S.pets.filter(p => !S.team.includes(p.id)).sort((a, b) => pw(b) - pw(a)).map(p => { const busy = PL.away(S, p.id);
    return `<div class="tpk${busy ? ' off' : ''}" data-tin="${p.id}" style="background:${EL_BG[SPECIES[p.sp].el]}">${pic(p.sp, 40)}<small>Lv ${p.lv}</small><small>⚔️${pw(p)}</small>${busy ? '<em>ไม่ว่าง</em>' : ''}</div>` }).join('');
  pop(`<h2>⚔️ จัดทีม <span class="s">${powTag(teamPow())}</span></h2><div class="s" style="text-align:center">ทีมสู้ได้ ${TEAM} ตัว · แตะน้องในทีม = เอาออก · แตะน้องด้านล่าง = เข้าทีม</div>
    <div class="tslots">${[0, 1, 2].map(slot).join('')}</div><div class="tpgrid">${rest || '<div class="s" style="grid-column:1/-1;text-align:center;padding:10px">ไม่มีน้องนอกทีม</div>'}</div><div class="wfx" data-back>✕</div>`, e => {
    if (e.target.closest('[data-back]')) return petsPop();
    const o = e.target.closest('[data-tout]'); if (o) { if (!PL.setTeam(S, +o.dataset.tout, false)) toast('ทีมต้องมีอย่างน้อย 1 ตัว'); after(); view.sync && view.sync(); return teamPop() }
    const n = e.target.closest('[data-tin]'); if (n) { const id = +n.dataset.tin; if (!PL.setTeam(S, id, true)) toast(PL.away(S, id) ? '🐾 น้องทำงาน/สำรวจอยู่' : `ทีมเต็มแล้ว (${TEAM} ตัว) · แตะน้องในทีมเพื่อเอาออกก่อน`); after(); view.sync && view.sync(); return teamPop() } });
}
function petFiltPop() { /* 🔍 v0.72.5 กรองน้อง: ธาตุ · ระดับ · อัปได้ */
  const sh = sp => S.shard[sp] || 0, n = f => S.pets.filter(p => (!f.el || SPECIES[p.sp].el === f.el) && (!f.rar || SPECIES[p.sp].rar === f.rar) && (!f.up || (!isMaxUp(p) && sh(p.sp) >= UP_SHARD))).length;
  const ch = (k, v, t) => `<span class="fch${petF[k] === v ? ' on' : ''}" data-pf="${k}:${v}">${t}</span>`;
  pop(`<h2>🔍 กรองน้อง</h2><div class="pfg"><b>ธาตุ</b><div>${ch('el', '', 'ทั้งหมด')}${Object.keys(ELEM).map(k => ch('el', k, `${EL_INFO[k][0]} ${ELEM[k]}`)).join('')}</div>
    <b>ระดับ</b><div>${ch('rar', '', 'ทั้งหมด')}${['B', 'R', 'E', 'L'].map(r => ch('rar', r, `${rtag0(r)} ${RAR[r].name || r}`)).join('')}</div>
    <b>อื่นๆ</b><div>${ch('up', 0, 'ทุกตัว')}${ch('up', 1, '★ อัปได้')}</div></div>
    <div class="btn big" data-pfok style="margin-top:12px">ดู ${n(petF)} ตัว</div><div class="btn big sec" data-pclr style="margin-top:8px">ล้างตัวกรอง</div>`, e => {
    const f = e.target.closest('[data-pf]'); if (f) { const [k, v] = f.dataset.pf.split(':'); petF[k] = k === 'up' ? +v : v; return petFiltPop() }
    if (e.target.closest('[data-pclr]')) { petF = { el: '', rar: '', up: 0, pw: 0 }; return petsPop() }
    if (e.target.closest('[data-pfok]')) return petsPop() });
}
let petTab = 'd'; /* 📊 d รายละเอียด · 💥 s สกิล · 📖 p โปรไฟล์ */
function petInfo(id, dir) { /* v0.72.9 ผู้ออกแบบ 9 ธ.ค.: การ์ดใหญ่กลางจอ (ชื่อบนสุด) · ⭐ อัป ซ้าย · 🍪 ป้อน ขวา · แท็บ รายละเอียด/สกิล/โปรไฟล์ */
  petDD = '';
  PL.ensure(S); const p = S.pets.find(q => q.id === id); if (!p) return petsPop(); const sh = sp => S.shard[sp] || 0;
  const on = S.team.includes(p.id), cap = capOf(p), u = BL.petUnit(p, 0), full = PL.isFull(p), top = isMaxUp(p), canUp = !top && sh(p.sp) >= UP_SHARD, away = PL.away(S, p.id), wsite = (Object.entries(S.jobs || {}).find(([, j]) => j.pets.includes(p.id)) || [])[0];
  const L = petOrder.includes(id) ? petOrder : S.pets.map(q => q.id), canL = PL.canLv(S, p), need = petExpNeed(p.lv);
  const tabs = `<div class="ptabs">${[['d', '📊 รายละเอียด'], ['s', '💥 สกิล']].map(([k, t]) => `<div class="${petTab === k ? 'on' : ''}" data-ptab="${k}">${t}${k === 'd' && (canL || canUp) && petTab !== k ? '<i class="rdot"></i>' : ''}</div>`).join('')}</div>`;
  const body = petTab === 's' ? skillRows(u)
    : `<div class="pinfo2">${statRows(u, p.lv < cap ? BL.petUnit({ ...p, lv: p.lv + 1 }, 0) : null)}${jewelRow(p)}</div>`;
  pop(`<h2 class="pinh">${L.indexOf(id) + 1} / ${L.length}</h2>
    <div class="pilay"><div class="pibig">${petCd(p, BL.power(u), wsite, true)}</div>
    <div class="pirt">${tabs}<div class="ptbody${petTab === 's' ? ' tall' : ''}">${body}</div>
    ${petTab !== 's' ? `<div class="pbtm"><div class="btn ${canL ? 'gold' : 'sec'} plvb2" data-plv style="--pf:${p.lv >= cap ? 100 : Math.min(100, PL.solOf(S) / need * 100)}%">${p.lv >= cap ? `👑 Lv ${cap} สูงสุด` : `<span>⬆ อัปเลเวล</span><small>✨ ${fmt(PL.solOf(S))}/${fmt(need)}</small>`}${canL ? '<i class="rdot"></i>' : ''}</div><div class="btn ${canUp ? 'gold' : 'sec'} pupb" data-pupg>${top ? '👑 อัปสูงสุด' : `<span>⭐ อัปดาว/ขอบ</span><small>🧩 ${sh(p.sp)}/${UP_SHARD}</small>`}${canUp ? '<i class="rdot"></i>' : ''}</div></div>` : ''}
    </div></div>
    <div class="wfx" data-back>✕</div>`, e => {
    if (e.target.closest('[data-back]')) return petsPop();
    { const t = e.target.closest('[data-ptab]'); if (t) { petTab = t.dataset.ptab; return petInfo(id) } }
    if (e.target.closest('[data-pupg]')) return petUpPop(id);
    if (e.target.closest('[data-plv]')) { if (!PL.canLv(S, p)) return toast(p.lv >= cap ? `Lv ${cap} สูงสุดแล้ว · อัปดาว/ขอบเพื่อปลดเลเวล` : `✨ Spirit ไม่พอ (${fmt(PL.solOf(S))}/${fmt(need)}) · ชนะการต่อสู้/ผจญภัยเพื่อรับ`); const lv = PL.lvUp(S, id); sfx && sfx('tap'); toast(`⭐ ${petName(p)} Lv ${lv}!`); after(); save(S); return petInfo(id) }
    { const sk = e.target.closest('[data-skl]'); if (sk) return skillPop(u, sk.dataset.skl, () => petInfo(id)) }
    { const ws = e.target.closest('[data-wsite]'); if (ws) return openSite(ws.dataset.wsite) }
    const js = e.target.closest('[data-js]'); if (js) return jewelPick(id, js.dataset.js);
    const tm = e.target.closest('[data-tm]'); if (tm) { const id = +tm.dataset.tm, on = S.team.includes(id); if (!PL.setTeam(S, id, !on)) toast(on ? 'ทีมต้องมีอย่างน้อย 1 ตัว' : PL.away(S, id) ? '🧭 น้องออกสำรวจอยู่ · เรียกกลับที่ 🗺️ แผนที่โลก' : `ทีมเต็มแล้ว (${TEAM} ตัว)`); after(); view.sync(); return petInfo(id) }
    const fd = e.target.closest('[data-fd]'); if (fd) { const p = S.pets.find(q => q.id === +fd.dataset.fd); if (PL.away(S, p.id)) return toast('🧭 น้องออกสำรวจอยู่'); if (PL.isFull(p)) return toast('Lv 30 สูงสุดแล้ว · อัปดาว/ขอบเพื่อเพิ่มพลัง'); return feedPop(p.id) }
  });
  petNav(id);
}
/* ⇦ ⇨ น้องตัวอื่น (ลำดับเดียวกับหน้าสัตว์ · ปัดซ้าย/ขวาได้) */
function petNav(id) { const L = petOrder.includes(id) ? petOrder : S.pets.map(q => q.id), i = L.indexOf(id), h = modal.querySelector('.card > h2'); if (i < 0 || L.length < 2 || !h) return;
  const go = d => { sfx && sfx('tap'); petInfo(L[(i + d + L.length) % L.length], d) };
  const w = document.createElement('div'); w.className = 'snav'; h.replaceWith(w);
  w.innerHTML = `<div class="snr"><div class="sarw" data-snav="-1">${ARW(-1)}</div><div class="snt">${h.outerHTML}</div><div class="sarw" data-snav="1">${ARW(1)}</div></div>`;
  w.onclick = e => { e.stopPropagation(); const a = e.target.closest('[data-snav]'); if (a) return go(+a.dataset.snav) };
  const c = modal.querySelector('.card'); let x0 = null, y0 = 0;
  c.onpointerdown = e => { x0 = e.clientX; y0 = e.clientY };
  c.onpointerup = e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dy) < 50) go(dx < 0 ? 1 : -1) } }
/* ⭐ หน้าอัปน้อง (แบบหน้าอัปที่ผลิต): เศษ · ดาว/ขอบ · ซื้อเศษ */
function petUpPop(id) { const p = S.pets.find(q => q.id === id); if (!p) return petsPop(); const n = S.shard[p.sp] || 0, B = BORDER[p.b || 0], top = isMaxUp(p), nextB = (p.st || 0) >= STARS, again = () => petUpPop(id);
  pop(`<h2>⭐ อัป${petName(p)}</h2>
    <div class="phead"><div class="pcirc pbig" style="border-color:${B.col}">${pic(p.sp, 64)}</div><div class="pen">${starTxt(p)} · ขอบ${B.name}</div></div>
    <div class="gcap ${top ? '' : n >= UP_SHARD ? '' : 'warn'}"><b>🧩 เศษ ${n}/${UP_SHARD}</b><small>ได้เศษจากน้องซ้ำ (ไข่/จับ) · หรือซื้อด้วย 💎</small></div>
    ${top ? '<div class="s" style="text-align:center;margin-top:8px">👑 อัปสูงสุดแล้ว</div>' : `<div class="row" style="margin-top:6px;background:#fff6d8"><span class="ic">${nextB ? '⬆' : '★'}</span><div style="flex:1;text-align:left"><b>${nextB ? `เลื่อนเป็นขอบ${(BORDER[(p.b || 0) + 1] || B).name}` : `ดาว ${(p.st || 0) + 1}/${STARS}`} · พลัง +${nextB ? 20 : 10}%</b><div class="s">ใช้ 🧩 ${UP_SHARD}</div></div><div class="btn ${n >= UP_SHARD ? 'gold' : 'off'}" data-up="${p.id}">อัป</div></div>
    <div class="btn sec" data-bsh style="margin-top:8px">💎 ซื้อเศษ (ชิ้นละ ${PL.shardGem(p.sp)}💎)</div>`}
    <div class="s" style="text-align:center;margin-top:6px">ดาว +10% · ครบ ${STARS} ดาวเลื่อนขอบ +20%</div>
    <div class="btn big sec" data-jb style="margin-top:8px">กลับ</div>`, e => {
    if (e.target.closest('[data-jb]')) return petInfo(id);
    if (e.target.closest('[data-bsh]')) return shardPop(p.sp, again);
    const up = e.target.closest('[data-up]'); if (up) { if (isMaxUp(p)) return toast('อัปสูงสุดแล้ว');
      const r = PL.upgrade(S, p.id); if (!r) return toast(`🧩 เศษ${petName(p)}ไม่พอ (ต้องใช้ ${UP_SHARD})`); sfx('pop'); after(); toast(r === 'border' ? `🎉 ${petName(p)} เลื่อนเป็นขอบ${BORDER[p.b].name}! พลัง +20%` : `★ ${petName(p)} ได้ดาว ${p.st}/${STARS} · พลัง +10%`); return again() } }) }
// ---------- 🐾 คอกสัตว์ = ที่พักน้อง (ผู้ออกแบบ 6 ธ.ค.): ขยาย 10/15/20 ตัว · ประตูเปิดให้เดินเล่น · ป้อนอาหารโดยแตะน้อง (src/pen/logic.js) ----------
const mmss = t => t >= 3600 ? `${Math.floor(t / 3600)}:${String(Math.floor(t % 3600 / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}` : `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
/* ⏱ เวลารวม: 90 วิ → 1.5 นาที · 2 ชม. 30 นาที */
const durTxt = sec => sec < 60 ? `${Math.round(sec)} วิ` : sec < 3600 ? `${+(sec / 60).toFixed(1)} นาที` : `${Math.floor(sec / 3600)} ชม.${Math.round(sec % 3600 / 60) ? ` ${Math.round(sec % 3600 / 60)} นาที` : ''}`;
/* 🔢 เลือกจำนวน − [n] ＋ (ผู้ออกแบบ 8 ธ.ค.: ทุกที่ผลิต/แปรรูป · ต่อคิวทีเดียวหลายชิ้น · สูงสุด 20 (CR.MAX_N) หรือเท่าที่ของพอ · กดค้าง = นับเร็ว · พิมพ์เลขได้) */
const qN = {}; let qHold = 0;
const qtyH = (r, mx) => { const c = qN[r] = Math.max(0, Math.min(mx, qN[r] || 0)); /* เริ่ม 0 = ไม่เลือก */ return `<div class="qty" data-qr="${r}"><div class="btn sec cm" data-cm="-1">−</div><input type="number" inputmode="numeric" min="0" max="${mx}" value="${c}" data-qn ${mx ? '' : 'disabled'}><div class="btn sec cm" data-cm="1">＋</div><div class="btn sec qmax ${mx > 1 ? '' : 'off'}" data-cm="max">สูงสุด<small>${mx}</small></div></div>` };
const qBusy = () => qHold || (document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-qn]'));
/* ผูกปุ่ม: mxOf(r) = จำนวนสูงสุด · upd(r, n) = อัปเดตปุ่ม ทำ/เวลา ในแถว */
/* ▶️ ปุ่ม ทำ ปุ่มเดียวเหนือ ปิด (ผู้ออกแบบ 8 ธ.ค.): เลือกจำนวนได้หลายเมนู → กดทำทีเดียว (แต่ละเมนู = 1 ช่องคิว) */
const goBtn = (t = 'ทำ') => `<div class="btn big off" data-go data-glab="${t}" style="margin-top:8px">${t}</div>`;
const picked = () => [...modal.querySelectorAll('.qty')].map(el => [el.dataset.qr, qN[el.dataset.qr] || 0]).filter(([, n]) => n > 0);
function goSync() { const b = modal.querySelector('[data-go]'); if (!b) return; const n = picked().length; b.classList.toggle('off', !n); b.classList.toggle('gold', !!n); const t = b.dataset.glab || 'ทำ'; b.innerHTML = n ? `${t} <small>(${n} ${t === 'ทำ' ? 'อย่าง' : 'ตัว'})</small>` : t }
/* ต่อคิวทุกเมนูที่เลือก · o = ที่ผลิต · คืน true ถ้าต่อได้อย่างน้อย 1 */
function goQueue(o, back) { const list = picked(); if (!list.length) return toast('เลือกจำนวนก่อน');
  if (!JB.speed(S, JB.siteOfObj(o))) { noPetToast(o); stOpen(o, back); return false }
  const free = CR.WB_Q - o.q.length; if (free <= 0) return toast(`คิวเต็ม (${CR.WB_Q} ช่อง)`); if (list.length > free) return toast(`คิวว่าง ${free} ช่อง · เลือกได้ไม่เกิน ${free} อย่าง`);
  let ok = 0; const bad = []; for (const [r, n] of list) { if (CR.enqueue(S, o.id, r, Date.now(), n)) { ok++; qN[r] = 0 } else bad.push(nmOf(Object.keys(CR.RECIPES[r].out)[0])) }
  if (ok) { after(); hud() } toast(bad.length ? `ของไม่พอ: ${bad.join(' ')}${ok ? ` · เข้าคิว ${ok} อย่าง` : ''}` : `✅ เข้าคิว ${ok} อย่าง`); return ok > 0 }
function bindQty(mxOf, upd) { goSync(); modal.querySelectorAll('.qty').forEach(el => el.closest('.crow') && el.closest('.crow').classList.toggle('sel', (qN[el.dataset.qr] || 0) > 0)); modal.querySelectorAll('.qty').forEach(el => { const r = el.dataset.qr, inp = el.querySelector('[data-qn]');
  const set = v => { const mx = mxOf(r); qN[r] = Math.max(0, Math.min(mx, Math.floor(v) || 0)); inp.value = qN[r]; const row = el.closest('.crow'); if (row) row.classList.toggle('sel', qN[r] > 0); upd && upd(r, qN[r]); goSync() };
  inp.oninput = () => { if (inp.value !== '') set(+inp.value) }; inp.onblur = () => set(+inp.value || 0); inp.onfocus = () => inp.select(); inp.onclick = e => e.stopPropagation();
  el.querySelectorAll('[data-cm]').forEach(b => { let t = 0, held = 0; const m = b.dataset.cm, step = k => set(m === 'max' ? mxOf(r) : qN[r] + +m * k);
    const stop = () => { clearTimeout(t); t = 0; setTimeout(() => { qHold = 0 }, 50) };
    b.onpointerdown = () => { if (m === 'max') return; held = 0; qHold = 1; let k = 0; const rep = () => { held = 1; k++; step(k > 30 ? 10 : 1); t = setTimeout(rep, k > 8 ? 50 : 120) }; t = setTimeout(rep, 400) };
    b.onpointerup = b.onpointerleave = b.onpointercancel = stop;
    b.onclick = e => { e.stopPropagation(); if (held) { held = 0; return } if (!mxOf(r)) return toast('วัตถุดิบไม่พอ'); step(1) } }) }) }
// ---------- 🏭 โรงงานและคลัง (ผู้ออกแบบ 6 ธ.ค. · เดิมโต๊ะช่าง): แปรรูปต่อคิว 5 ชิ้น + วัตถุดิบในคลัง (src/craft/logic.js) ----------
let wbTab = 'mat', fuTab = 'mat'; /* 🏭 mat = แปรรูป · bag = วัตถุดิบในคลัง · 🔥 เตาหลอม: mat = หลอมแร่ · pick = ⛏️ อีเต้อ */
const icOf = k => (ITEMS[k] || FOODS[k] || {}).ic || '', nmOf = k => (ITEMS[k] || FOODS[k] || {}).name || k;
/* 🐾 v0.50 ที่ผลิตต้องใช้น้อง: แถวน้องประจำ (แตะ = หน้าส่งน้อง) + ช่องคิว (หยุดรอ/×ชุด) */
/* 🍲 ป้ายพลังงานน้อง: 🍲85 · 😫 เหนื่อย */
const hlTxt = h => h < 1 ? Math.max(1, Math.round(h * 60)) + ' นาที' : Math.floor(h) + ' ชม.';
const enTag = p => { const e = JB.enOf(p); return e > 0 ? `<i class="entag ${e < 20 ? 'low' : ''}">🍲${Math.ceil(e)}</i>` : '<i class="entag out">😫</i>' };
function staffRow(o, back) { const site = JB.siteOfObj(o), ps = JB.pets(S, site), sp = JB.speed(S, site), J = JOB[o.k], tired = JB.tired(S, site).length, hl = JB.hoursLeft(S, site);
  return `<div class="row stf ${sp ? '' : 'need'}" style="margin:2px 0 6px;flex-wrap:wrap"><span class="ic">🐾</span><div style="flex:1;text-align:left;min-width:0"><b>${ps.length ? `น้อง${J.verb} ${ps.length}/${JB.slots(S, site)} ตัว · เร็ว ×${sp.toFixed(2)}` : `ต้องส่งน้องมา${J.verb}ก่อน`}</b>
    <div class="s">${ps.length ? ps.map(p => `<span class="stp">${pic(p.sp, 22)}${enTag(p)}</span>`).join('') : `ธาตุที่เหมาะ: ${Object.entries(J.suit).map(([e, v]) => `${ELEM[e]} ×${v}`).join(' · ')}`}${tired ? ` · <b style="color:#d04a3a">😫 เหนื่อย ${tired} ตัว ให้อาหารก่อน</b>` : ps.length ? ` · ทำต่อได้ ~${hlTxt(hl)}` : ''}${CR.paused(o) ? ' · ⏸ คิวหยุดรอ' : ''}</div></div>
    <div class="stbtns"><div class="btn ${ps.length ? 'sec' : 'gold'}" data-stp>🐾 ${ps.length ? 'จัดน้อง' : 'ส่งน้อง'}</div><div class="btn ${tired ? 'gold' : ps.length ? 'sec' : 'off'}" data-sfeed>🍲 ให้อาหาร</div></div></div>` }
/* 🍲 ให้อาหารน้องทำงาน (ผู้ออกแบบ 8 ธ.ค.): เลือกอาหาร · ตั้งจำนวนต่อตัว − n ＋ · ปุ่ม ให้อาหาร ปุ่มเดียว · 1 ชิ้น = 1 · ถังละ 100 */
let wfK = null;
/* 🍲 ผู้ออกแบบ 8 ธ.ค.: ผัก (ทุกเกรด) + อาหารปรุง = อาหารน้อง · พลังงาน CROPS.en / FOODS.en */
const fdBase = k => CROPS[k] ? k : (ITEMS[k] || {}).base;
const fdKeys = () => [...Object.keys(FOODS).filter(k => S.food[k] > 0), ...Object.keys(S.inv).filter(k => S.inv[k] > 0 && CROPS[fdBase(k)])].sort((a, b) => fdEn(a) - fdEn(b));
const fdHave = k => (FOODS[k] ? S.food[k] : S.inv[k]) || 0, fdEn = k => FOODS[k] ? FOODS[k].en || 1 : CROPS[fdBase(k)].en || 1;
function fdTake(k, n) { const b = FOODS[k] ? S.food : S.inv; b[k] = (b[k] || 0) - n; if (b[k] <= 0) delete b[k] }
/* 🍲 ให้อาหารน้อง (ผู้ออกแบบ 8 ธ.ค.: ภาพร่าง): วงน้อง ⟳ + พลังงาน · แถบ − ━ ＋ Max · การ์ดอาหาร (จำนวน) · ให้อาหาร · ✕ */
let wfN = null;
function workFeedPop(site, back) { JB.tick(S, site); const p = JB.pets(S, site)[0], J = JOB[JB.kindOf(site)], again = () => workFeedPop(site, back);
  S.food = S.food || {}; const ks = fdKeys(); if (!ks.includes(wfK)) { wfK = ks[0] || null; wfN = null }
  const have = () => wfK ? fdHave(wfK) : 0, en = () => wfK ? fdEn(wfK) : 1, mx = () => p ? Math.min(Math.ceil(JB.room(p) / en()), have()) : 0;
  const m = mx(); wfN = Math.max(m ? 1 : 0, Math.min(m, wfN == null ? m : wfN)); const E = p ? JB.enOf(p) : 0;
  const gainTxt = n => p && wfK ? `${itIc(wfK)} ×${n} · ⚡+${Math.min(JB.room(p), n * en())} → ${Math.min(JB.PET_EN.max, Math.ceil(E + n * en()))}/${JB.PET_EN.max}` : '';
  const head = `<div class="phead wfh"><div class="pcirc ${p ? JB.fresh(p) ? '' : 'tired' : 'empty'}" data-pswap>${p ? pic(p.sp, 64) : '<b>＋</b>'}<i class="pswap">⟳</i></div>
    <div class="pen ${!p ? '' : E <= 0 ? 'out' : E < 20 ? 'low' : ''}">${p ? (E > 0 ? '' : '😫 ') + `${Math.ceil(E)}/${JB.PET_EN.max}` : `ส่งน้องมา${J.verb}`}</div>
    <div class="s">${p ? `${petName(p)} Lv ${p.lv} · ${E > 0 ? `ทำต่อได้ ~${hlTxt(JB.hoursLeft(S, site))}` : 'เหนื่อย หยุดทำงาน'}` : 'แตะวงเพื่อส่งน้อง'}</div></div>`;
  const slide = `<div class="pslide wfs ${m ? '' : 'off'}"><div class="btn sec cm" data-wm="-1">−</div><input type="range" min="${m ? 1 : 0}" max="${Math.max(1, m)}" value="${wfN}" data-wn ${m > 1 ? '' : 'disabled'}><div class="btn sec cm" data-wm="1">＋</div><div class="btn sec wfmax ${m > 1 ? '' : 'off'}" data-cm="max">Max</div></div><div class="s wfg" data-wg>${m ? gainTxt(wfN) : p && !JB.room(p) ? 'พลังงานเต็มแล้ว' : ''}</div>`;
  const cards = ks.length ? `<div class="pcards">${ks.map(k => `<div class="pcd ${k === wfK ? 'on' : ''}" data-fk="${k}"><b>${itIc(k)}</b><span>${fmt(fdHave(k))}</span><small>⚡${fdEn(k)}</small></div>`).join('')}</div>` : '<div class="s" style="padding:16px;text-align:center">ไม่มีผัก/อาหาร · ปลูกที่ 🌱 แปลงผัก · ทำอาหารที่ 🏚️ โรงครัว</div>';
  pop(`<h2>🍲 ให้อาหารน้อง${J.verb}</h2><div class="pbody">${head}${slide}${cards}</div><div class="btn big ${p && m ? 'gold' : 'off'}" data-go style="margin-top:8px">ให้อาหาร</div><div class="wfx" data-wfb>✕</div>`, e => {
    if (e.target.closest('[data-wfb]')) { close(); return back && back() }
    if (e.target.closest('[data-pswap]')) return jobPop(site, true, again);
    const fk = e.target.closest('[data-fk]'); if (fk) { wfK = fk.dataset.fk; wfN = null; return again() }
    const wm = e.target.closest('[data-wm]'); if (wm) { if (!m) return; wfN = Math.max(1, Math.min(m, wfN + +wm.dataset.wm)); return again() }
    if (e.target.closest('[data-cm="max"]')) { wfN = m; return again() }
    if (e.target.closest('[data-go]')) { if (!p) { toast(`🐾 ส่งน้องมา${J.verb}ก่อน`); return jobPop(site, true, again) } if (!wfK) return toast('ไม่มีผัก/อาหาร'); if (!m) return toast(JB.room(p) ? 'อาหารไม่พอ' : 'พลังงานเต็มแล้ว');
      const g = JB.feed(S, p.id, wfN * en()), used = Math.min(wfN, Math.ceil(g / en())); if (!used) return toast('พลังงานเต็มแล้ว'); fdTake(wfK, used); sfx('harvest'); toast(`🍲 ให้${itNm(wfK)} ${used} ชิ้น · ⚡+${g}`); wfN = null; after(); return again() } });
  curPop = 'wf'; const sl = modal.querySelector('[data-wn]'); if (sl) { sl.onclick = e => e.stopPropagation(); sl.oninput = () => { wfN = +sl.value; const g = modal.querySelector('[data-wg]'); if (g) g.textContent = gainTxt(wfN) } } }
const stOpen = (o, back) => jobPop(JB.siteOfObj(o), false, back);
function wqH(j, now, ic) { if (!j) return `<div class="wq empty">ว่าง</div>`; const R = CR.RECIPES[j.r], k = Object.keys(R.out)[0], n = j.n || 1;
  if (!j.end) return `<div class="wq"><b>${ic(k)}</b><small>⏸ หยุดรอ</small></div>`;
  const left = (j.end - now) / 1000, st = j.st != null ? j.st : j.end - R.sec * n * 1000, run = st <= now, tot = Math.max(1, (j.end - st) / 1000);
  return `<div class="wq ${left <= 0 ? 'done' : run ? 'run' : ''}"><b>${ic(k)}${n > 1 ? `<i class="wqn">×${n * Object.values(R.out)[0]}</i>` : ''}</b><small>${left <= 0 ? '✓ เสร็จ' : run ? mmss(left) : 'รอคิว'}</small>${run && left > 0 ? `<i class="tbar"><i style="width:${Math.min(100, (1 - left / tot) * 100)}%"></i></i>` : ''}</div>` }
const noPetToast = o => { toast(`🐾 ส่งน้องมา${JOB[o.k].verb}ก่อน`) };
/* 🏭 หน้าที่ผลิตแบบร่าง (ผู้ออกแบบ 8 ธ.ค.): น้อง 1 ตัว (วงกลม ⟳ เปลี่ยน · 🍲 x/100 · ปุ่มให้อาหาร) · การ์ดของที่ทำได้ (มี n) แตะเลือกทีละใบ · − 1 [แถบเลื่อน] 20 ＋ · ⏱ เวลา · ทำ (ทีละงาน ไม่มีคิว) · เสร็จ = เก็บ */
const pSel = {}, pNum = {}; let pDrag = 0;
const hms = sec => { sec = Math.max(0, Math.ceil(sec)); return [Math.floor(sec / 3600), Math.floor(sec % 3600 / 60), sec % 60].map(v => String(v).padStart(2, '0')).join(':') };
/* P = { mx(r), ic(r), nm(r), own(r), have(k), inIc(k) } · o = ที่ผลิต (null = ครัวในบ้าน ทำทันที) */
const prodP = (extra = {}) => ({ mx: (r, o) => CR.maxN(S, r, o), ic: r => icOf(Object.keys(CR.RECIPES[r].out)[0]), nm: r => nmOf(Object.keys(CR.RECIPES[r].out)[0]), own: r => { const k = Object.keys(CR.RECIPES[r].out)[0]; return (FOODS[k] ? S.food[k] : S.inv[k]) || 0 }, have: k => CR.have(S, k), inIc: k => icOf(k), ...extra });
const itIc = k => { const b = k.replace(/_q\d$/, ''); return CROPS[b] ? CROPS[b].ic + (k !== b ? QUAL[+k.slice(-1)].ic : '') : icOf(k) }, itNm = k => { const b = k.replace(/_q\d$/, ''); return CROPS[b] ? CROPS[b].name : nmOf(k) };
const outN = r => Object.values(CR.RECIPES[r].out)[0] || 1;
const fieldTxt = (o, now) => { const j = o.q[0], d = CR.doneN(o, now), FC = CR.FIELD_CAP; if (d >= FC) return '🈵 เต็มแล้ว · เก็บเพื่อผลิตต่อ'; if (!j.end) return '⏸ หยุดรอ · ' + (JB.pets(S, JB.siteOfObj(o)).length ? 'น้องเหนื่อย ให้อาหาร' : 'ส่งน้องก่อน'); const per = CR.RECIPES[j.r].sec * 1000 / (j.sp || 1), nx = (j.end - now) % per || per; return `⏱ ${o.k === 'field' ? 'ต้น' : 'ชิ้น'}ต่อไป ${hms(nx / 1000)} · เต็มใน ${hms((j.end - now) / 1000)}` };
/* 🐾 หัวหน้าที่ผลิต/งานน้อง (แบบเดียวกันทุกที่ · ผู้ออกแบบ 8 ธ.ค.): ⬆ ขั้น ซ้าย · วงน้อง ⟳ กลาง · 🍲 ให้อาหาร ขวา */
function petHead(site) { const J = JOB[JB.kindOf(site)], p = JB.pets(S, site)[0], sp = JB.speed(S, site), E = p ? JB.enOf(p) : 0;
  return `<div class="phead"><div class="pcirc ${p ? JB.fresh(p) ? '' : 'tired' : 'empty'}" data-pswap>${p ? pic(p.sp, 64) : '<b>＋</b>'}<i class="pswap">⟳</i></div>
    <div class="pen ${!p ? '' : E <= 0 ? 'out' : E < 20 ? 'low' : ''}">${p ? E > 0 ? `${Math.ceil(E)}/${JB.PET_EN.max}` : '😫 0/' + JB.PET_EN.max : `ส่งน้องมา${J.verb}`}</div>
    <div class="s">${p ? `${petName(p)} Lv ${p.lv} · เร็ว ×${sp.toFixed(2)}${E > 0 ? ` · อีก ~${hlTxt(JB.hoursLeft(S, site))}` : ' · เหนื่อย'}` : `ธาตุที่เหมาะ: ${Object.entries(J.suit).map(([e, v]) => `${ELEM[e]} ×${v}`).join(' · ')}`}</div>
    <div class="btn pfeed ${p && E <= 0 ? 'gold' : p ? 'sec' : 'off'}" data-sfeed>🍲<small>ให้อาหาร</small></div><div class="btn sec pup" data-pup>⬆<small>ขั้น ${JB.lvOf(S, site) + 1}/${J.lvs.length}</small></div></div>` }
/* ปุ่มฟ้า = หยุด · แตะครั้งแรก = ปุ่มแดง data-stop 3 วิ (ใส่ data-pcancel) · แตะซ้ำ = หยุดจริง */
function armStop(bz) { const t0 = bz.innerHTML; bz.setAttribute('data-pcancel', ''); bz.classList.replace('blue', 'red'); bz.textContent = bz.dataset.stop; clearTimeout(bz._t);
  bz._t = setTimeout(() => { if (!bz.isConnected) return; bz.removeAttribute('data-pcancel'); bz.classList.replace('red', 'blue'); bz.innerHTML = t0 }, 3000) }
/* v0.69.1 ผู้ออกแบบ 9 ธ.ค.: ปุ่มเริ่ม = เขียว · กำลังทำ = ฟ้า (แตะ = ปุ่มแดง "แตะอีกครั้ง เพื่อหยุด" 3 วิ → แตะซ้ำ = หยุด/ยกเลิก) · เก็บ = ทอง · ทำไม่ได้ = เทา */
function prodH(o, list, P) {
  const key = o ? o.id : 'home', site = o && JB.siteOfObj(o), now = Date.now(); if (o) o.q = o.q || [];
  list = list.map((r, i) => [r, i, P.mx(r) > 0]).sort((a, b) => b[2] - a[2] || a[1] - b[1]).map(x => x[0]); /* ผู้ออกแบบ 8 ธ.ค.: ทำได้ตอนนี้ก่อน · ของไม่พอไว้ท้าย */
  if (!list.includes(pSel[key])) pSel[key] = list.find(r => P.mx(r) > 0) || list[0];
  const capC = o && !P.field ? CR.capOf(S, o) : 0, pmx = q => o && !P.field ? Math.min(P.mx(q, o), CR.capN(S, o, q)) : P.mx(q); /* 📦 ความจุต่อรอบ */
  const r = pSel[key], R = r && CR.RECIPES[r], mx = r ? pmx(r) : 0, n = pNum[key] = Math.max(mx ? 1 : 0, Math.min(mx, pNum[key] || 1));
  const p = o && JB.pets(S, site)[0], sp = o ? JB.speed(S, site) : 0, J = o && JOB[o.k], E = p ? JB.enOf(p) : 0;
  const head = o ? petHead(site) : '';
  const dup = q => list.some(x => x !== q && P.nm(x) === P.nm(q)) /* สูตรอื่นที่ได้ของเดียวกัน (เช่น ไม้แผ่นจากไม้เนื้อแข็ง) → บอกวัตถุดิบ */;
  const lkc = (P.locked || []).map(q => `<div class="pcd lock" data-plock="${q}"><b>${P.ic(q)}</b><span>${P.nm(q)}</span><small>🔒 Lv ${CR.recipeLock(S, q).lv}</small></div>`).join(''); /* v0.68.2 การ์ด 🔒 ของที่ยังไม่ปลด ต่อท้าย */
  const cards = list.map(q => `<div class="pcd ${q === r ? 'on' : ''} ${P.mx(q) ? '' : 'dim'}" data-pr="${q}"><b>${P.ic(q)}</b><span>${P.nm(q)}</span><small>${P.sub ? P.sub(q) : 'มี ' + fmt(P.own(q))}</small>${dup(q) ? `<i class="pfrom">${Object.keys(CR.RECIPES[q].in).map(P.inIc).join('')}</i>` : ''}</div>`).join('') + lkc;
  const ins = R ? Object.entries(R.in).map(([k, v]) => `<span class="chv ${P.have(k) >= v * Math.max(1, n) ? '' : 'bad'}" data-phv="${P.have(k)}">${P.inIc(k)}<i data-pin="${v}">${v * Math.max(1, n)}</i><small>/${fmt(P.have(k))}</small></span>`).join(' ') : '';
  const det = R ? `<div class="pdet"><b>${P.ic(r)} ${P.nm(r)} ${P.field ? '' : `<em data-pnv>×${outN(r) * Math.max(1, n)}</em>`}</b><div class="s">${ins ? `ใช้ ${ins}` : '🆓 ไม่ใช้วัตถุดิบ'}${mx ? '' : ' · <b class="bad">ของไม่พอ</b>'}${capC ? ` · 📦 ความจุต่อรอบ ${capC}` : ''}</div>${P.note ? `<div class="s">${P.note(r)}</div>` : ''}</div>
    ${P.noN ? '' : `<div class="pslide ${mx ? '' : 'off'}"><div class="btn sec cm" data-pm="-1">−</div><small>1</small><input type="range" min="1" max="${Math.max(1, mx)}" value="${Math.max(1, n)}" data-pn ${mx > 1 ? '' : 'disabled'}><small>${mx}</small><div class="btn sec cm" data-pm="1">＋</div></div>`}` : '';
  const j = o && o.q[0]; let st = '', btn;
  if (P.field) { const FC = CR.FIELD_CAP; /* 🌱 ผลิตต่อเนื่อง ทีละต้น · ค้างในแปลงสูงสุด 100 */
    if (j) { const d = CR.doneN(o, now); st = `<div class="prun ${d >= FC ? 'done' : ''}"><b>ความจุ <span data-fmade>${d}</span>/${FC}</b><small data-ptm>${fieldTxt(o, now)}</small><i class="tbar"><i data-pbar style="width:${d / FC * 100}%"></i></i>${d ? `<span class="plink" data-pcancel>${o.k === 'field' ? 'หยุดปลูก / เปลี่ยนผัก' : 'หยุด' + JOB[o.k].verb}</span>` : ''}</div>`;
      btn = d ? `<div class="btn big gold" data-pget>เก็บ ${P.ic(j.r)} ×${d}</div>` : `<div class="btn big blue" data-pbusy data-stop="${o.k === 'field' ? 'แตะอีกครั้ง เพื่อหยุดปลูก' : 'แตะอีกครั้ง เพื่อหยุด' + JOB[o.k].verb}">${P.busy || 'กำลังโต…'}<small>แตะเพื่อหยุด</small></div>` }
    else if (R) { st = `${o.k === 'field' ? '' : det}<div class="ptm">⏱ ${o.k === 'field' ? 'ต้น' : 'ชิ้น'}ละ ${hms(R.sec / (sp || 1))} · เต็ม ${FC} ใน ${hms(R.sec * FC / (sp || 1))}</div>`; btn = `<div class="btn big ${mx && sp ? 'green' : 'off'}" data-pgo>${P.go || 'ทำ'}</div>` }
    const fdet = ''; /* ผู้ออกแบบ 8 ธ.ค.: แปลงผักไม่ต้องขึ้นรายละเอียด */
    return `${head}<div class="pcards">${cards || '<div class="s" style="padding:16px;text-align:center">ยังไม่มีผักที่ปลูกได้</div>'}</div><div class="pfoot">${j ? '' : fdet}${st}${btn}</div>` }
  if (j) { const done = j.end && j.end <= now, tot = j.end && j.st != null ? (j.end - j.st) / 1000 : 1, left = j.end ? (j.end - now) / 1000 : 0;
    const mdN = madeN(CR.madeOf(o, now)); st = `<div class="prun ${done ? 'done' : ''}"><b>${capC ? `ความจุ <span data-cmade>${mdN}</span>/${capC}` : `${P.ic(j.r)} ${P.nm(j.r)} ×${outN(j.r) * (j.n || 1)}`}</b><small data-ptm>${done ? '✓ เสร็จแล้ว' : j.end ? '⏱ ' + hms(left) : '⏸ หยุดรอ · ' + (p ? 'น้องเหนื่อย ให้อาหาร' : 'ส่งน้องก่อน')}</small><i class="tbar"><i data-pbar style="width:${done ? 100 : j.end ? Math.min(100, (1 - left / tot) * 100) : 0}%"></i></i></div>`;
    btn = done ? `<div class="btn big gold" data-pget>เก็บ ${P.ic(j.r)} ×${outN(j.r) * (j.n || 1)}</div>` : `<div class="btn big blue" data-pbusy data-stop="แตะอีกครั้ง เพื่อยกเลิก คืนของ">${P.busy || 'กำลังทำ…'}<small>แตะเพื่อยกเลิก</small></div>` }
  else { if (R && o) st = `<div class="ptm">⏱ <span data-ptm>${hms(R.sec * Math.max(1, n) / (sp || 1))}</span></div>`; btn = `<div class="btn big ${mx && (!o || sp) ? 'green' : 'off'}" data-pgo>${P.go || 'ทำ'}</div>` }
  return `${head}<div class="pcards">${cards || '<div class="s" style="grid-column:1/-1;padding:16px;text-align:center">ยังไม่มีของที่ทำได้</div>'}</div><div class="pfoot">${j ? '' : det}${st}${btn}</div>` /* กำลังทำ = ซ่อนแถบเลือกจำนวน (ทำทีละงาน) */;
}
/* คลิกในหน้าที่ผลิต · คืน true ถ้าจัดการแล้ว */
function prodClick(e, o, P, again) {
  const key = o ? o.id : 'home', site = o && JB.siteOfObj(o);
  const lk = e.target.closest('[data-plock]'); if (lk) { const q = lk.dataset.plock; toast(`🔒 ${P.nm(q)} ปลดที่ Lv ${CR.recipeLock(S, q).lv}`); return true }
  const c = e.target.closest('[data-pr]'); if (c) { pSel[key] = c.dataset.pr; again(); return true }
  const m = e.target.closest('[data-pm]'); if (m) { const mx = o && !P.field ? Math.min(P.mx(pSel[key], o), CR.capN(S, o, pSel[key])) : P.mx(pSel[key]); if (!mx) { toast('ของไม่พอ'); return true } pNum[key] = Math.max(1, Math.min(mx, (pNum[key] || 1) + +m.dataset.pm)); again(); return true }
  if (o && e.target.closest('[data-pup]')) { upPop(JB.siteOfObj(o), again); return true }
  if (o && e.target.closest('[data-pswap]')) { jobPop(site, true, again); return true }
  if (o && e.target.closest('[data-sfeed]')) { if (!JB.pets(S, site).length) { toast(`🐾 ส่งน้องมา${JOB[o.k].verb}ก่อน`); jobPop(site, true, again); return true } workFeedPop(site, again); return true }
  { const bz = e.target.closest('[data-pbusy]'); if (bz && !bz.hasAttribute('data-pcancel')) { armStop(bz); return true } }
  if (o && e.target.closest('[data-pcancel]')) { const r = CR.cancelRun(S, o.id); if (r) { if (CR.isLoop(o)) { const t = Object.entries(r).filter(([k, v]) => typeof v === 'number' && k !== 'up'); toast((o.k === 'field' ? '🌱 หยุดปลูกแล้ว' : JOB[o.k].ic + ' หยุด' + JOB[o.k].verb + 'แล้ว') + (t.length ? ' · เก็บ ' + t.map(([k, v]) => `${itIc(k)}×${v}`).join(' ') : '')); if (r.up) lvUp(r.up); view.sync && view.sync() } else toast('ยกเลิกแล้ว คืนของ'); after() } else if (CR.isLoop(o)) toast('📦 คลังเต็ม · ทำที่ว่างก่อนหยุด'); again(); return true }
  if (o && e.target.closest('[data-pget]')) { const g = CR.collect(S, o.id); if (g && g.full) { delete g.full; fullToast(o.k === 'granary' || o.k === 'field' ? 'granary' : 'shed') } const up = g && g.up; if (g) delete g.up; if (g && Object.keys(g).length) { sfx('harvest'); toast('ได้ ' + Object.entries(g).map(([k, v]) => `${itIc(k)} ${itNm(k)} ×${v}`).join(' ')); after(); hud() } if (up) lvUp(up); again(); return true }
  if (e.target.closest('[data-pgo]')) { const r = pSel[key], n = pNum[key] || 1; if (!r) return true; if (!P.mx(r)) { toast('ของไม่พอ'); return true }
    if (!o) { const got = CR.cook(S, r, n); if (!got) { toast('วัตถุดิบไม่พอ'); return true } sfx('harvest'); after(); toast('🍳 ได้ ' + Object.entries(got).map(([k, v]) => `${FOODS[k].name} ×${v}`).join(' ')); again(); return true }
    if (!JB.speed(S, site)) { if (!JB.pets(S, site).length) { noPetToast(o); jobPop(site, true, again) } else { toast('😫 น้องเหนื่อย · ให้อาหารก่อน'); workFeedPop(site, again) } return true }
    if (!CR.enqueue(S, o.id, r, Date.now(), n)) { toast('ของไม่พอ'); return true } sfx('pop'); toast(CR.isLoop(o) ? `${JOB[o.k].ic} เริ่ม${JOB[o.k].verb} · ทำไปเรื่อยๆ ค้างได้ ${CR.FIELD_CAP}` : `${JOB[o.k].ic} เริ่ม${JOB[o.k].verb} ${P.nm(r)} ×${outN(r) * n}`); after(); hud(); again(); return true }
  return false;
}
/* แถบเลื่อน + นับเวลาถอยหลัง */
/* ⇦ ⇨ v0.69 ผู้ออกแบบ 9 ธ.ค.: ที่ทำงานของน้องทุกที่ต่อกัน · ลูกศร/ปัด = ที่ถัดไป (ผู้ออกแบบ: ไม่เอาแถวไอคอนสถานะ ดูรก) */
const SNAV = ['field', 'mill', 'mine', 'fish', 'shed', 'soilworks', 'furnace', 'gembench', 'jewelbench', 'cardbench', 'granary']; /* granary = 🍲 หม้อยักษ์ (v0.69.2) */
const navSites = () => SNAV.flatMap(k => k === 'mine' || k === 'fish' ? lsObjs().filter(o => o.k === k) : S.objs.filter(o => o.k === k && !o.wild));
const ARW = d => `<svg viewBox="0 0 40 30" width="40" height="30"><path d="${d < 0 ? 'M3 15 L17 3 L17 10 L37 10 L37 20 L17 20 L17 27 Z' : 'M37 15 L23 3 L23 10 L3 10 L3 20 L23 20 L23 27 Z'}" fill="#fff4d6" stroke="#3a2a18" stroke-width="3.2" stroke-linejoin="round"/></svg>`;
function openObj(o, dir) { const id = o.land ? o.k : o.id; o.k === 'granary' ? potPop() : o.land ? wbPop(o.k) : o.k === 'gembench' || o.k === 'jewelbench' ? gemPop(id) : o.k === 'field' ? fieldPop(id) : wbPop(id);
  const c = modal.querySelector('.card'); if (c && dir) { c.classList.remove('snl', 'snr'); void c.offsetWidth; c.classList.add(dir < 0 ? 'snl' : 'snr') } }
function siteNav(o) { const L = navSites(), i = L.indexOf(o), h = modal.querySelector('.card > h2'); if (i < 0 || L.length < 2 || !h || modal.querySelector('.snav')) return;
  const go = d => { sfx && sfx('tap'); openObj(L[(i + d + L.length) % L.length], d) };
  const w = document.createElement('div'); w.className = 'snav'; h.replaceWith(w);
  w.innerHTML = `<div class="snr"><div class="sarw" data-snav="-1">${ARW(-1)}</div><div class="snt">${h.outerHTML}</div><div class="sarw" data-snav="1">${ARW(1)}</div></div>`;
  w.onclick = e => { e.stopPropagation(); const a = e.target.closest('[data-snav]'); if (a) return go(+a.dataset.snav); };
  const c = modal.querySelector('.card'); let x0 = null, y0 = 0;
  c.onpointerdown = e => { x0 = e.target.closest('.pcards,input,.pslide') ? null : e.clientX; y0 = e.clientY };
  c.onpointerup = e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dy) < 50) go(dx < 0 ? 1 : -1) } }
function prodBind(o, P, again) {
  const key = o ? o.id : 'home', sl = modal.querySelector('[data-pn]');
  if (o) siteNav(o);
  { const c = modal.querySelector('.pcards'), on = c && c.querySelector('.pcd.on'); if (c && prodBind.x != null && prodBind.k === key) c.scrollLeft = prodBind.x; else if (on) c.scrollLeft = Math.max(0, on.offsetLeft - c.offsetLeft - 8); if (c) c.onscroll = () => { prodBind.x = c.scrollLeft; prodBind.k = key } } /* แถวเดียวเลื่อนข้าง · จำตำแหน่งตอนวาดใหม่ */
  if (sl) { const upd = () => { const n = pNum[key] = +sl.value, r = pSel[key], R = CR.RECIPES[r]; const v = modal.querySelector('[data-pnv]'); if (v) v.textContent = '×' + outN(r) * n;
      modal.querySelectorAll('[data-pin]').forEach(i => { const need = +i.dataset.pin * n; i.textContent = need; const sp = i.parentNode; if (sp.dataset.phv != null) sp.classList.toggle('bad', +sp.dataset.phv < need) }); const t = modal.querySelector('.ptm [data-ptm]'); if (t && o) t.textContent = hms(R.sec * n / (JB.speed(S, JB.siteOfObj(o)) || 1)) };
    sl.oninput = upd; sl.onpointerdown = () => { pDrag = 1 }; sl.onpointerup = sl.onpointercancel = sl.onchange = () => { pDrag = 0 }; sl.onclick = e => e.stopPropagation() }
  clearTimeout(prodBind.t); if (!o || !o.q || !o.q.length) return; const tok = curPop;
  if (P.field) { let d0 = CR.doneN(o); prodBind.t = setTimeout(function ft() { if (!modal.classList.contains('on') || curPop !== tok || !o.q[0]) return; const now = Date.now(), d = CR.doneN(o, now); if (d !== d0 && (d0 === 0 || d >= CR.FIELD_CAP)) return again(); d0 = d;
      const m = modal.querySelector('[data-fmade]'), t = modal.querySelector('.prun [data-ptm]'), b = modal.querySelector('[data-pbar]'), g = modal.querySelector('[data-pget]'); if (m) m.textContent = d; if (t) t.textContent = fieldTxt(o, now); if (b) b.style.width = d / CR.FIELD_CAP * 100 + '%'; if (g) g.innerHTML = `เก็บ ${P.ic(o.q[0].r)} ×${d}`; prodBind.t = setTimeout(ft, 500) }, 500); return }
  prodBind.t = setTimeout(function tk() { if (!modal.classList.contains('on') || curPop !== tok) return; const j = o.q[0], now = Date.now(); if (!j) return; if (pDrag) { prodBind.t = setTimeout(tk, 500); return }
    if (j.end && j.end <= now) return again(); const t = modal.querySelector('.prun [data-ptm]'), b = modal.querySelector('[data-pbar]');
    { const cm = modal.querySelector('[data-cmade]'); if (cm) cm.textContent = madeN(CR.madeOf(o, now)) }
    if (j.end) { if (t) t.textContent = '⏱ ' + hms((j.end - now) / 1000); if (b && j.st != null) b.style.width = Math.min(100, (now - j.st) / (j.end - j.st) * 100) + '%' } prodBind.t = setTimeout(tk, 1000) }, 1000);
}
function wbPop(id) {
  const o = typeof id === 'string' ? JB.landObj(S, id) : S.objs.find(q => q.id === id); if (!o) return close(); JB.tick(S, JB.siteOfObj(o)); o.q = o.q || [];
  const fur = o.k === 'furnace', gen = o.k === 'mill' || o.k === 'cardbench' || o.k === 'soilworks' || o.land, again = () => wbPop(id);
  const lp = CR.isLoop(o) ? { field: 1, noN: 1, go: '▶ เริ่ม' + JOB[o.k].verb, busy: 'กำลัง' + JOB[o.k].verb + '…' } : {}; /* ♾️ v0.55 ผลิตต่อเนื่องแบบแปลงผัก */
  const P = o.land ? prodP({ ic: r => CR.RECIPES[r].ic, nm: r => CR.RECIPES[r].nm, sub: () => o.k === 'mine' ? 'แร่ · 🪙 · ลุ้น 💎' : 'ของสุ่ม', note: r => CR.RECIPES[r].note + (o.k === 'fish' ? ` · 📖 สมุดปลา ${BEL.bookN(S)} ชนิด` : ''), ...lp }) : prodP(lp); /* v0.53 ⛏️ เหมือง · 🎣 ท่าน้ำ */
  const list = CR.recipesOf(o.k).filter(r => !CR.recipeLock(S, r) && !CR.stLock(S, o, r)) /* ผู้ออกแบบ 6 ธ.ค.: เมนูที่ยังไม่ปลดล็อกไม่ต้องแสดง */;
  const seg = '' /* ผู้ออกแบบ 8 ธ.ค.: ไม่มีแท็บวัตถุดิบในคลัง (การ์ดบอกจำนวนแล้ว · ดูทั้งหมดที่ 📦 คลัง) */, lockMat = !gen && S.lv < (fur ? SM.SMELT.lv : CR.MAT_LV); /* v0.52 🪵 โรงไม้ · 🃏 โต๊ะทำการ์ด ใช้หน้านี้ด้วย */
  const body = lockMat ? `<div class="s" style="padding:30px 10px;text-align:center">🔒 ${fur ? 'หลอมแร่' : 'แปรรูป'}ปลดล็อกที่ Lv ${fur ? SM.SMELT.lv : CR.MAT_LV}<br>${fur ? 'แร่จากเหมือง → แท่งแร่ ใช้อัปเหมือง/ทำเครื่องประดับ' : 'ไม้แผ่น อิฐ เชือก ใช้สร้างของใหม่ในร้าน'}</div>` : prodH(o, list, P);
  pop(`<h2>${gen ? JOB[o.k].ic + ' ' + JOB[o.k].name : fur ? '🔥 เตาหลอม' : '🏭 โรงงานและคลัง'}</h2>${seg}<div class="gbody ${body.includes('pcards') ? 'pbody' : ''}">${body}${o.k === 'fish' ? bagBody('cold') : '' /* v0.67 🐟 ปลาเก็บที่ท่าน้ำ · แตะเพื่อขาย */}</div><div class="wfx" data-x>✕</div>`, e => {
    if (prodClick(e, o, P, again)) return;
    const sc = e.target.closest('[data-sell]'); if (sc) return sellItemPop(sc.dataset.sell, again);
    const t = e.target.closest('[data-wt]'); if (t) { if (fur) fuTab = t.dataset.wt; else wbTab = t.dataset.wt; return again() }
  });
  curPop = 'wb:' + id; if (body.includes('pcards')) prodBind(o, P, again);
}
// ---------- 💎 โต๊ะช่างอัญมณี (เหมืองขั้น 4 · ผู้ออกแบบ 7 ธ.ค.): เจียระไน (พลอยดิบ 2 → 1) · เครื่องประดับ (เจียระไน 1 + แท่ง 2) · เลือกเกรด = ใช้ของเกรดนั้นตรงๆ ----------
let gmTab = 'cut', gmQ = 0, gmSl = 'ring';
const gradeTag = q => q ? `<span style="color:${QUAL[q].col}">${QUAL[q].ic}${QUAL[q].name}</span>` : 'ปกติ';
const jIc = (k, sz = 40) => { const it = ITEMS[k] || {}, u = ICO[(it.jewel ? 'j:' + it.slot + '_' : 'c:') + it.gem]; return u ? `<img src="${u}" alt="" style="width:${sz}px;height:${sz}px;vertical-align:middle">` : it.ic || '' };
function gemPop(id) {
  const o = S.objs.find(q => q.id === id); if (!o) return close(); JB.tick(S, JB.siteOfObj(o)); o.q = o.q || []; const again = () => gemPop(id);
  const gmTab = o.k === 'jewelbench' ? 'jewel' : 'cut', seg = ''; /* v0.68 แยกโต๊ะ: 💎 โต๊ะเจียระไน · 💍 โต๊ะช่างเครื่องประดับ */
  const grades = QUAL.length < 2 ? '' : `<div class="gqs">${QUAL.map((Q, q) => `<div class="btn ${q === gmQ ? 'gold' : 'sec'}" data-gq="${q}">${q ? Q.ic : '⚪'}<small>${q ? Q.name.replace('ดาว', '') : 'ปกติ'}</small></div>`).join('')}</div>`;
  const slots = ''; /* v0.68.1 ไม่มีแท็บช่องแล้ว: เครื่องประดับทั้งหมดในรายการเดียว · ปลดทีละชิ้นตามเลเวลผู้เล่น (GM.JEWEL_LV) */
  const P = prodP({ ic: r => jIc(r, 40), nm: r => nmOf(r), own: r => S.inv[r] || 0, have: k => S.inv[k] || 0, inIc: k => ITEMS[k] && (ITEMS[k].cut || ITEMS[k].ore) ? jIcR(k) : icOf(k) });
  const all = gmTab === 'cut' ? GM.GEMS.map(g => GM.cutKey(g, gmQ)) : Object.keys(GM.SLOTS).flatMap(sl => GM.GEMS.map(g => GM.jKey(sl, g, gmQ))), list = all.filter(r => !CR.recipeLock(S, r)); P.locked = all.filter(r => CR.recipeLock(S, r));
  const lock = !GM.isOpen(S), body = lock ? `<div class="s" style="padding:30px 10px;text-align:center">🔒 ปลดล็อกที่ Lv ${GM.GEM.lv}</div>` : `${slots}${grades}${prodH(o, list, P)}${gmTab === 'jewel' && list.includes(pSel[o.id]) ? `<div class="s" style="color:#3a8a3a;text-align:center;margin-top:4px">${GM.bonusTxt(GM.jewelBonus(pSel[o.id]))}</div>` : ''}<div class="s" style="margin-top:6px;text-align:center">${gmTab === 'cut' ? 'พลอยดิบจากเหมือง ⛏️ · เกรดของพลอยติดไปถึงเครื่องประดับ' : 'ใส่ให้น้องที่ 🐾 สัตว์เลี้ยง → แตะช่องเครื่องประดับ · เกรดสูง = โบนัสมากขึ้น'}</div>`;
  pop(`<h2>${BUILD[o.k].ic} ${BUILD[o.k].name}</h2>${seg}<div class="gbody pbody">${body}</div><div class="wfx" data-x>✕</div>`, e => {
    if (prodClick(e, o, P, again)) return;
    const gq = e.target.closest('[data-gq]'); if (gq) { gmQ = +gq.dataset.gq; return again() }
    const gs = e.target.closest('[data-gs]'); if (gs) { gmSl = gs.dataset.gs; return again() }
  });
  curPop = 'gem:' + id; if (!lock) prodBind(o, P, again);
}
const jIcR = k => { const it = ITEMS[k] || {}; return it.cut ? jIc(k, 18) : icOf(k) };
// 💍 ช่องเครื่องประดับของน้อง (หน้าข้อมูลน้อง)
function jewelRow(p) {
  if (!GM.isOpen(S) && !Object.values(p.eq || {}).some(Boolean)) return '';
  return `<div class="jrow">${Object.entries(GM.SLOTS).map(([sl, L]) => { const k = (p.eq || {})[sl], open = GM.slotOpen(p, sl);
    return `<div class="jslot ${open ? '' : 'lock'}" data-js="${sl}">${k ? jIc(k, 40) : `<b>${open ? L.ic : '🔒'}</b>`}<small>${k ? (ITEMS[k].q ? QUAL[ITEMS[k].q].ic : '') + GM.bonusTxt(GM.jewelBonus(k)) : open ? L.name : 'Lv ' + L.lv}</small></div>` }).join('')}</div>`;
}
function jewelPick(id, sl) {
  const p = S.pets.find(q => q.id === id); if (!p) return petsPop(); const L = GM.SLOTS[sl]; if (!GM.slotOpen(p, sl)) return toast(`🔒 ${L.name}เปิดเมื่อน้อง Lv ${L.lv}`);
  const cur = (p.eq || {})[sl], list = GM.jewelsFor(S, sl);
  pop(`<h2>${L.ic} ${L.name} · ${petName(p)}</h2>${cur ? `<div class="wrow"><b class="wic">${jIc(cur, 40)}</b><div style="flex:1;text-align:left"><b>${nmOf(cur)}</b> <small>${gradeTag(ITEMS[cur].q)}</small><div class="s" style="color:#3a8a3a">${GM.bonusTxt(GM.jewelBonus(cur))}</div></div><div class="btn sec" data-jun>ถอด</div></div>` : ''}
    <div class="wrows">${list.map(k => `<div class="wrow"><b class="wic">${jIc(k, 40)}</b><div style="flex:1;text-align:left"><b>${nmOf(k)}</b> <small>${gradeTag(ITEMS[k].q)}</small> ×${S.inv[k]}<div class="s" style="color:#3a8a3a">${GM.bonusTxt(GM.jewelBonus(k))}</div></div><div class="btn" data-jeq="${k}">ใส่</div></div>`).join('') || `<div class="s" style="padding:20px;text-align:center">ยังไม่มี${L.name}ในคลัง · ทำที่ 💎 โต๊ะช่างอัญมณี</div>`}</div>
    <div class="btn big sec" data-back style="margin-top:10px">กลับ</div>`, e => {
    if (e.target.closest('[data-back]')) return petInfo(id);
    if (e.target.closest('[data-jun]')) { GM.unequip(S, id, sl); after(); toast(`ถอด${L.name}แล้ว · คืนคลัง`); return petInfo(id) }
    const q = e.target.closest('[data-jeq]'); if (q && GM.equip(S, id, sl, q.dataset.jeq)) { after(); toast(`${L.ic} ใส่${nmOf(q.dataset.jeq)}แล้ว`); return petInfo(id) }
  });
}
// 🍽️ แตะน้องในฟาร์ม (ผู้ออกแบบ 6 ธ.ค.): ไอคอนอาหารกลมๆ 4 อย่างเหนือหัว (อาหารปรุงแล้วก่อน · EXP มากก่อน) · แตะ = ป้อน 1 ชิ้น · แตะที่อื่น = ปิด
let pmEl = null, pmId = null, pmRaf = 0;
// 👆 แตะของในฟาร์ม = ไอคอนกลมเด้งเหนือของ · แตะไอคอน = เปิด (ผู้ออกแบบ 6 ธ.ค.: ไม่ต้องเดินไป · ชาวสวนเป็นคนงาน)
// หญ้า/หิน/ตอ/ต้นไม้ที่โตแล้ว = สั่งชาวสวนไปทำทันที
let gateEl = null, gateId = null, gateT = 0;
const OBJ_BTN = {
  house: () => [{ ic: '🏡', t: 'เข้าบ้าน', go: () => enterHome() }],
  sellbox: () => [{ ic: '📦', t: 'ขายของ', go: () => sellPop() }],
  granary: () => [{ ic: '🍲', t: 'หม้อยักษ์', go: () => potPop() }],
  shed: o => [{ ic: '🏭', t: 'โรงงาน', go: () => wbPop(o.id) }],
  cold: o => [{ ic: '❄️', t: 'ห้องเย็น', go: () => coldPop(o.id) }],
  furnace: o => [{ ic: '🔥', t: 'เตาหลอม', go: () => wbPop(o.id) }],
  gembench: o => [{ ic: '💎', t: 'เจียระไน', go: () => gemPop(o.id) }],
  jewelbench: o => [{ ic: '💍', t: 'เครื่องประดับ', go: () => gemPop(o.id) }],
  bench: o => [{ ic: '🪑', t: 'นั่งเล่น', go: () => restAt(o) }], logBench: o => [{ ic: '🪑', t: 'นั่งเล่น', go: () => restAt(o) }],
};
/* 🪑 นั่ง/นอนเล่น (v0.49 ไม่มีพลังงานแล้ว · ผู้ออกแบบ 7 ธ.ค.: ม้านั่ง/โซฟา/เตียง = ของแต่ง นั่งเล่นได้) */
let restO = null;
function restAt(o) { view.walkTo(o, () => { if (view.sit(o)) restHint(o) }) }
function restHint() { toast('🪑 นั่งเล่น · แตะพื้นเพื่อลุก') }
function onRest(o) { restO = o }
const gateHide = () => { if (gateEl) { gateEl.remove(); gateEl = null; gateId = null } };
// 🍀 ของที่ได้จากเคลียร์/ตัด + โชค (🪙/💎 เพิ่ม · ผู้ออกแบบ 6 ธ.ค.)
const lootTxt = r => (r.sold ? `🏭เต็ม +${r.sold}🪙` : Object.entries(r.give).map(([k, v]) => `+${v}${ITEMS[k].ic}`).join(' ')) + (r.luck ? ' ✨' + Object.entries(r.luck).map(([k, v]) => `+${v}${ITEMS[k].ic}`).join(' ') : '');
const luckFx = r => { if (r.luck && r.luck.gem) toast(`💎 โชคดี! เจอเพชร +${r.luck.gem}`); if (r.luck) hud && hud() };
function onObjTap(o) { wk.by = null;
  if (o.wild) { gateHide(); return wildPop(o) } /* 🌿 v0.70 ที่ทำงานรก */
  if (o.deb || (BUILD[o.k] && BUILD[o.k].grow)) { gateHide(); if (!o.deb && F.treeStage(o) < 1) return onUse(o); return wkOrder(o) }
  const f = OBJ_BTN[o.k]; if (!f) { gateHide(); return onUse(o) }
  if (gateId === o.id) return gateHide(); gateHide(); gateId = o.id; gateT = 6;
  omenu(f(o));
}
/* 🌿 v0.70 ที่ทำงานรก (ผู้ออกแบบ 10 ธ.ค.): แตะ = ดูว่าปลดที่เลเวลไหน · ถึงแล้ว = จ่ายค่าถาง (= ราคาสร้างเดิม) → ใช้ได้ทันที */
const WILD_TXT = { field: 'ปลูกผักให้น้องกิน', mill: 'ส่งน้องตัดไม้', cardbench: 'ทำการ์ดจับภูต', soilworks: 'อัดดินถมไว้ขยายเกาะ', granary: 'ต้มอาหารให้น้องที่ทำงาน', shed: 'เก็บ/แปรรูปวัตถุดิบ', furnace: 'หลอมแร่เป็นแท่ง', gembench: 'เจียระไนพลอย', jewelbench: 'ทำเครื่องประดับให้น้อง' };
function wildPop(o) { const b = BUILD[o.k], lv = F.wildNeed(S, o);
  pop(`<h2>${b.name}</h2><div style="text-align:center"><div class="wicon">${bic(o.k)}</div>
    <div class="s" style="margin:6px 0">${WILD_TXT[o.k] || ''}</div>
    ${lv ? `<div class="wlock">🔒 ปลดที่ชาวสวน Lv ${lv} <small>(ตอนนี้ Lv ${S.lv})</small></div>` : `<div class="s">เถาวัลย์ปกคลุมอยู่ · ถางแล้วใช้งานได้ทันที</div><div class="s" style="margin-top:4px;color:#3a8a2e;font-weight:700">✨ ถางฟรี</div>`}
    ${lv ? '' : `<div class="btn big" data-wclear style="margin-top:10px">🪓 ถางเถาวัลย์</div>`}</div><div class="wfx" data-x>✕</div>`, e => {
    if (!e.target.closest('[data-wclear]')) return; close(); wildClear(o) }) }
/* 🌿 v0.77 ถางฟรี + อนิเมชัน (ผู้ออกแบบ 10 ธ.ค.): กล้องไปหา → เถาวัลย์สั่น ใบไม้ปลิว → อาคารเด้งขึ้น · แตะข้าม · เทสต์ __kfNoCut = ทันที */
let clearing = false;
async function wildClear(o) { const b = BUILD[o.k]; if (clearing) return; if (F.wildNeed(S, o)) return toast(`🔒 ปลดที่ชาวสวน Lv ${F.wildNeed(S, o)}`); let r = null;
  const go = () => { r = F.clearWild(S, o.id); view.sync && view.sync() };
  if (window.__kfNoCut || !view.clearAnim) { go(); if (!r || !r.o) return toast(r ? r.why : ''); sfx('pop'); view.clearFx && view.clearFx(o) }
  else { clearing = true; document.body.classList.add('clrOn'); const cv = document.createElement('div'); cv.id = 'clrCv'; cv.innerHTML = `<div class="clrCap"></div><div class="clrSkip">แตะเพื่อข้าม ⏩</div>`; $('ov').appendChild(cv);
    cv.onpointerdown = e => { e.stopPropagation(); view.clearSkip() }; const cap = i => { cv.firstChild.textContent = i ? `✨ ${b.name} ถางแล้ว · ใช้งานได้!` : `🪓 กำลังถาง${b.name}…`; if (i) sfx('pop') };
    try { await view.clearAnim(o, go, cap) } finally { cv.remove(); document.body.classList.remove('clrOn'); clearing = false } if (!r || !r.o) return toast(r ? r.why : '') }
  toast(`🌿 ถาง${b.name}แล้ว · ใช้งานได้!`); after(); hud(); if (r.up) lvUp(r.up) }
function omenu(btns) { gateEl = document.createElement('div'); gateEl.className = 'omenu';
  gateEl.innerHTML = btns.map((b, i) => `<div class="gatebtn" data-ob="${i}" data-open="${b.on ? 'true' : ''}"><b>${b.ic}</b><span>${b.t}</span></div>`).join(''); $('ov').appendChild(gateEl);
  gateEl.onpointerdown = e => e.stopPropagation();
  gateEl.onclick = e => { e.stopPropagation(); const el = e.target.closest('[data-ob]'); if (!el) return; const b = btns[+el.dataset.ob]; gateHide(); b.go() };
  gateTick(0);
}
function gateTick(dt) {
  if (!gateEl) return; if (typeof gateId === 'string' && gateId.startsWith('L:')) { const p = view.landPos(gateId.slice(2)); if (!p || build || lay || modal.classList.contains('on') || (gateT -= dt) <= 0) return gateHide(); const [x, y] = view.toScreen(...p); gateEl.style.left = x + 'px'; gateEl.style.top = y + 'px'; return }
  const o = S && S.objs.find(q => q.id === gateId);
  if (!o || build || lay || modal.classList.contains('on') || (gateT -= dt) <= 0) return gateHide();
  const [cx, cz] = view.nodePos(o), [x, y] = view.toScreen(cx, o.k === 'house' ? 2.6 : o.k === 'sellbox' ? 1.2 : 2.1, cz); gateEl.style.left = x + 'px'; gateEl.style.top = y + 'px';
}
// 🧑‍🌾 ชาวสวนเป็นคนงาน (ผู้ออกแบบ 6 ธ.ค.): ว่างแล้วหางานเอง = เก็บผักที่สุก → เคลียร์หญ้า/หิน/ตอ → ตัดต้นไม้ที่โตแล้ว · ไม่มีงาน = เดินเล่น
// แตะพื้น = เดินไปเอง (คนงานพักสักครู่) · แตะหญ้า/ต้นไม้ = สั่งไปทำก่อน · ปิดได้ที่ ⚙️ ตั้งค่า
const wk = { want: null, pause: 0, wander: 2, fullT: 0, skip: {} };
const wkOn = () => S && S.wk && !S.noAuto; /* ปลดล็อกด้วยเควส 🧑‍🌾 (ผู้ออกแบบ 7 ธ.ค.) */
function wkOrder(o) { wk.want = o.id; wk.pause = 0; if (view.idle()) wkTick(0) }
/* คนงานทำ = ไม่ล้นเข้าเป้ (คลังเต็ม → ขายแบบเดิม · ผักค้าง) */
const wkRun = (o, f) => wk.by === o.id ? (wk.by = null, F.noBag(f)) : f();
function wkDo(o) {
  view.faceTo(o); wk.by = o.id;
  if (F.isField(o)) return view.work(o, 1.2, () => { if (!o.crop || F.stage(o) < 1) return; const r = F.harvest(S, o.id); wk.by = null; if (!r) return; if (r.full) { wk.fullT = Date.now() + 30e3; fullToast('granary'); if (!r.n) return } view.pop(o, `+${r.n} ${CROPS[r.crop].ic}${QUAL[r.q].ic}`); qToast(r); bagBump(); view.sync(); lvUp(r.up); after() });
  onUse(o);
}
function wkJobs() {
  const now = Date.now(), all = [];
  /* 🌱 v0.50 ผู้ออกแบบ 8 ธ.ค.: เก็บผักเองในหน้าแปลงเท่านั้น (ชาวสวนไม่เก็บให้) */
  if (F.space(S, 'shed', 'wood') > 0) { for (const d of S.debris) all.push(d); for (const o of S.objs) if (BUILD[o.k] && BUILD[o.k].grow && F.treeStage(o) >= 1) all.push(o) } /* 🏭 เต็ม = คนงานหยุดเก็บ */
  return all.filter(o => !(wk.skip[o.id] > now));
}
function wkIntro() { pop(`<h2>🧑‍🌾 ชาวสวนทำงานเองแล้ว!</h2><div class="s" style="text-align:left;line-height:1.6">ต่อไปนี้ถ้าไม่ได้สั่ง ชาวสวนจะ<br>• เก็บผักที่สุก<br>• เคลียร์หญ้า หิน ตอไม้<br>• ตัดต้นไม้<br>แตะของเองได้ตลอด (ชาวสวนจะพักงานแป๊บหนึ่ง)<br>ปิด/เปิดได้ที่ ⚙️ ตั้งค่า</div><div class="btn big" data-x style="margin-top:12px">เยี่ยม!</div>`) }
function wkTick(dt) {
  if (mode !== 'game' || !S || build || lay || !view.idle()) return;
  if (wk.want) { const o = S.debris.find(q => q.id === wk.want) || S.objs.find(q => q.id === wk.want); wk.want = null; if (o && view.walkTo(o, () => wkDo(o))) { view.freeCam(); return } }
  if (!wkOn()) return; if ((wk.pause -= dt) > 0) return;
  const [fx, fz] = view.farmerPos(), js = wkJobs().map(o => { const [x, z] = view.nodePos(o); return { o, d: Math.hypot(x - fx, z - fz) } }).sort((a, b) => a.d - b.d);
  for (const { o } of js.slice(0, 6)) { if (view.walkTo(o, () => wkDo(o), true)) { view.freeCam(); return } wk.skip[o.id] = Date.now() + 30e3 }
  if ((wk.wander -= dt) > 0) return; wk.wander = 3 + Math.random() * 4;
  for (let i = 0; i < 8; i++) { const x = Math.floor(fx + (Math.random() - .5) * 10), z = Math.floor(fz + (Math.random() - .5) * 10); if (F.inside(S, x, z) && F.walkable(S, x, z)) { view.walkTile(x, z); view.freeCam(); return } }
}
// ⏱ นับถอยหลังเหนือโรงงาน (ผู้ออกแบบ 6 ธ.ค.): กำลังทำ = ไอคอนของ + เวลาที่เหลือ (+ คิวที่รอ) · เสร็จ = ✅ ×จำนวน · แตะ = เปิดโรงงาน
const tmrEl = {};
/* 👉 ลูกศรเควส (ผู้ออกแบบ 7 ธ.ค.): ชี้ของในฟาร์ม/ปุ่มเมนู/ของในร้าน ตามเควสตอนนี้ · เควสเสร็จ = ชี้ป้ายเควส · เป้าอยู่นอกจอ = ลูกศรติดขอบชี้ไปทางนั้น */
let qArw = null;
function qTarget() {
  if (mode !== 'game' || !S || !view || stg || lay || $('modal').classList.contains('on') || $('hatch').classList.contains('on') || view.ghost) return null;
  if (S.tut) return null; const q = F.quest(S); if (!q) return null; const el = sel => { const e = document.querySelector(sel); if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return r.width ? { r } : null };
  if (q.ok(S)) { const e = build ? null : el('#qCard'); if (e) e.up = 1; return e }
  const g = q.go; if (!g) return null;
  if (g.land) { if (build) return el('[data-back]'); const p = view.landPos(g.land); if (!p) return null; const [x, y, on] = view.toScreen(...p), o = $('ov').getBoundingClientRect(); return { x: x + o.left, y: y + o.top } }
  if (g.nav) { if (g.nav === 'build' && build && g.cat) return bcat !== g.cat ? el(`[data-cat="${g.cat}"]`) : el(g.sel); /* v0.60.2 ชี้แท็บในร้าน (เช่น ไข่) */
    if (g.nav === 'build' && build) return g.card && bcat !== (BUILD[g.card] || {}).cat ? el(`[data-cat="${(BUILD[g.card] || {}).cat}"]`) : g.card ? el(`[data-b="${g.card}"]`) : el('[data-cat="exp"]');
    const b = build ? el('[data-back]') : $('nav').classList.contains('hide') ? el('#nav [data-tog]') : el(`#nav [data-tab="${g.nav}"]`); return b }
  if (build) return null;
  const list = g.deb ? S.debris.filter(d => g.deb.includes(d.k)) : S.objs.filter(o => o.k === g.obj && (!g.empty || !o.crop) && (!g.crop || o.crop) && (g.wild == null || !g.wild === !o.wild)); if (g.wild == null && list.some(o => !o.wild)) list.splice(0, list.length, ...list.filter(o => !o.wild)); /* v0.70 ชี้ที่ใช้ได้ก่อน · ยังรก = ชี้ให้ถาง */
  if (!list.length) return null; const [fx, fz] = view.farmerPos(); let best = null, bd = 1e9;
  for (const o of list) { const [x, z] = view.nodePos(o), d = Math.hypot(x - fx, z - fz) - (g.crop && F.stage(o) >= 1 ? 50 : 0); if (d < bd) { bd = d; best = [x, z] } }
  const [x, y] = view.toScreen(best[0], g.obj === 'pen' || g.obj === 'granary' || g.obj === 'shed' ? 2.2 : 1.1, best[1]), o = $('ov').getBoundingClientRect(); return { x: x + o.left, y: y + o.top };
}
function qArrowTick() {
  const t = qTarget(); if (!qArw) { qArw = document.createElement('div'); qArw.className = 'qArrow'; qArw.innerHTML = '<i></i>'; document.body.appendChild(qArw) }
  if (!t) { qArw.style.display = 'none'; return } qArw.style.display = '';
  let x, y, up = false; if (t.r) { x = t.r.left + t.r.width / 2; up = t.up || t.r.top < 70; y = up ? t.r.bottom + 2 : t.r.top - 2 } else { x = t.x; y = t.y }
  const B = document.body.getBoundingClientRect(); x -= B.left; y -= B.top; const W = B.width, H = B.height, m = 30, /* v0.71 จอกว้าง = กรอบ 1:1.41 */ cx = Math.max(m, Math.min(W - m, x)), cy = Math.max(m + 40, Math.min(H - m - 60, y));
  let a = up ? 180 : 0; if (!t.r && (cx !== x || cy !== y)) a = Math.atan2(y - cy, x - cx) * 180 / Math.PI - 90;
  qArw.style.left = (t.r ? x : cx) + 'px'; qArw.style.top = (t.r ? y : cy) + 'px'; qArw.style.transform = `rotate(${a}deg)`;
}
/* 📦 ผู้ออกแบบ 8 ธ.ค.: ทุกที่ผลิต (แปลง โรงงาน โรงครัว เตาหลอม โต๊ะอัญมณี โรงผลิตไม้) มีไอคอนกลมเหนือหัว · ตัวเลขห้อย = ผลิตได้แล้ว · แตะ = เก็บทั้งฟาร์ม */
const madeIc = m => { const k = Object.keys(m).sort((a, b) => m[b] - m[a])[0]; return k ? itIc(k) : '' }, madeN = m => Object.values(m).reduce((a, b) => a + b, 0);
/* 🏝️ v0.51 ไอคอนกลมเหนือเหมือง/ท่าน้ำบนหาด (งานน้อง site 'mine' · 'fish') · วง = ความจุ */
const LSITES = [['mine', 'mine'], ['fish', 'pier']], lsOn = site => (site !== 'mine' || MN.isOpen(S)) && (site !== 'fish' || BEL.canFish(S));
/* v0.53 เหมือง/ท่าน้ำ = ที่ผลิต (ของเสมือน S.land) · ใช้ไอคอนกลม/เก็บทั้งฟาร์มแบบเดียวกับที่ผลิตอื่น */
const lsObjs = () => LSITES.filter(([site]) => lsOn(site)).map(([site]) => JB.landObj(S, site)), LAND_OF = Object.fromEntries(LSITES), stObjs = () => [...S.objs, ...lsObjs()];
function collectAll() { const now = Date.now(), got = {}; let full = 0, up = null;
  for (const o of stObjs()) { if (CR.isStation(o) && o.q && o.q.length && madeN(CR.madeOf(o, now))) { const g = CR.collectDone(S, o.id, now) || {}; if (g.full) full = 1; if (g.up) up = g.up; for (const [k, v] of Object.entries(g)) if (typeof v === 'number' && k !== 'full') got[k] = (got[k] || 0) + v }
  }
  const t = Object.entries(got).filter(([, v]) => v > 0); if (!t.length) return toast(full ? '📦 คลังเต็ม · ขายของหรือใช้ก่อน' : 'ยังไม่มีของให้เก็บ');
  sfx('harvest'); toast('📦 เก็บทั้งฟาร์ม ' + t.map(([k, v]) => `+${v}${itIc(k)}`).join(' ') + (full ? ' · คลังเต็มบางส่วน' : '')); if (up) lvUp(up); after(); view.sync && view.sync() }
function tmrTick() {
  const now = Date.now(), seen = new Set(), off = build || lay || !S;
  /* ⏱ ผู้ออกแบบ 8 ธ.ค.: ไม่ขึ้นเวลา · วงหมุนรอบไอคอนแบบนาฬิกาจับเวลา (--p = ชุดที่กำลังทำ · แปลง = ทั้งแปลง) · ⏸ = หยุด (ไม่มีน้อง/เหนื่อย) */
  if (!off) for (const o of stObjs()) { const st = CR.isStation(o) && o.q && o.q.length; if (!st) continue; seen.add(o.id);
    const m = CR.madeOf(o, now), mn = madeN(m), j = st ? o.q[0] : null, R = j && CR.RECIPES[j.r];
    const ps = !j || j.end ? '' : JB.pets(S, JB.siteOfObj(o)).length ? '😫' : '🐾', ic = mn ? madeIc(Object.fromEntries(Object.entries(m).filter(([k]) => k !== 'gem'))) || madeIc(m) : R ? (R.crop ? itIc(R.crop) : R.ic || icOf(Object.keys(R.out)[0])) : '';
    let pc = 1; if (j && j.end && j.end > now) { if (o.k === 'field') { const d = CR.doneN(o, now); pc = d ? d / CR.FIELD_CAP : F.stage(o, now) } else { const per = R.sec * 1000 / (j.sp || 1), rem = (j.end - now) % per; pc = rem ? 1 - rem / per : 1 } } else if (j && !j.end) pc = o.k === 'field' ? CR.doneN(o, now) / CR.FIELD_CAP : 0; else if (o.k === 'field' && j) pc = 1; /* 🌱 แปลง: วง = ค้างในแปลง x/100 */
    const html = `<div class="pbub ${mn ? 'has' : ''} ${ps ? 'stop' : ''}" ${mn ? 'data-call' : ''}><i><span>${ic}</span></i>${mn ? `<em>${fmt(mn)}</em>` : ''}${ps ? `<b class="pst">${ps}</b>` : ''}</div>`;
    let el = tmrEl[o.id]; if (!el) { el = tmrEl[o.id] = document.createElement('div'); el.className = 'tmrw'; el.onpointerdown = e => e.stopPropagation(); el.onclick = e => { e.stopPropagation(); if (e.target.closest('[data-call]')) return collectAll(); o.k === 'granary' ? granaryPop('cook', false, o.id) : o.k === 'gembench' || o.k === 'jewelbench' ? gemPop(o.id) : o.k === 'field' ? fieldPop(o.id) : wbPop(o.id) }; $('ov').appendChild(el) }
    if (o.land) { const p = view.landPos(LAND_OF[o.k]); if (!p) continue; const [x, y] = view.toScreen(p[0], p[1] + .6, p[2]); if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html } el.firstChild && el.firstChild.style.setProperty('--p', Math.round(pc * 1000) / 10 + '%'); el.style.left = x + 'px'; el.style.top = y + 'px'; continue }
    if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html } { const pb = el.firstChild, v = Math.round(pc * 1000) / 10 + '%'; if (pb && pb.style.getPropertyValue('--p') !== v) pb.style.setProperty('--p', v) }
    const [cx, cz] = view.nodePos(o), [x, y] = view.toScreen(cx, 2.3, cz); el.style.left = x + 'px'; el.style.top = y + 'px' }
  if (!off && now - potT > 1000) { potT = now; potRun(now) }
  /* 🍲 หม้อยักษ์กำลังต้ม: ไอคอนกลมเหนือหม้อ (วง = เวลาที่ผ่านไป) */
  if (!off && S.pot) { const o = S.objs.find(q => q.k === 'granary'); if (o) { const id = 'pot'; seen.add(id); const pc = Math.min(100, (1 - POT.left(S, now) / (S.pot.end - S.pot.st)) * 100), html = `<div class="pbub"><i><span>${itIc(S.pot.k)}</span></i></div>`;
    let el = tmrEl[id]; if (!el) { el = tmrEl[id] = document.createElement('div'); el.className = 'tmrw'; el.onpointerdown = e => e.stopPropagation(); el.onclick = e => { e.stopPropagation(); potPop() }; $('ov').appendChild(el) }
    if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html } el.firstChild && el.firstChild.style.setProperty('--p', Math.round(pc * 10) / 10 + '%'); const [cx, cz] = view.nodePos(o), [x, y] = view.toScreen(cx, 2.6, cz); el.style.left = x + 'px'; el.style.top = y + 'px' } }
  /* 🐾 v0.59 ผู้ออกแบบ 8 ธ.ค.: น้องที่ว่างงาน (เดินเล่น) มีไอคอนเหนือหัวบอกเหตุ · 📦 ของเต็ม/เสร็จรอเก็บ · 😫 หมดแรง · 💤 ยังไม่สั่งงาน · แตะ = เปิดหน้างาน */
  if (!off) for (const [site, j] of Object.entries(S.jobs || {})) { const pid = (j.pets || [])[0], why = pid != null && petWhy(site, now); if (!why) continue; const xy = view.petScreen && view.petScreen(pid); if (!xy) continue;
    const id = 'pet:' + pid; seen.add(id); const html = `<div class="pwhy ${why[0]}"><span>${why[1]}</span></div>`;
    let el = tmrEl[id]; if (!el) { el = tmrEl[id] = document.createElement('div'); el.className = 'tmrw'; el.onpointerdown = e => e.stopPropagation(); el.onclick = e => { e.stopPropagation(); openSite(el.dataset.site) }; $('ov').appendChild(el) }
    el.dataset.site = site; if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html } el.style.left = xy[0] + 'px'; el.style.top = (xy[1] - 30) + 'px' }
  for (const id in tmrEl) if (!seen.has(id) && !seen.has(+id)) { tmrEl[id].remove(); delete tmrEl[id] }
}
const siteObj = site => site.includes(':') ? S.objs.find(q => q.id === +site.split(':')[1]) : JB.landObj(S, site);
/* น้องว่างงานเพราะอะไร · null = กำลังทำงาน */
function petWhy(site, now = Date.now()) { const o = siteObj(site); if (!o) return null; const j = (o.q || [])[0]; if (j && j.end && j.end > now) return null;
  if (!j) return ['idle', '💤']; if (j.end) return ['full', '📦']; return ['tired', '😫'] }
function openSite(site) { const o = siteObj(site); if (!o) return; openObj(o) }
function closePetMenu() { if (!pmEl) return; pmEl.remove(); pmEl = null; cancelAnimationFrame(pmRaf); view.holdPet(pmId, false); pmId = null }
const cropOf = k => CROPS[k] || CROPS[(ITEMS[k] || {}).base];
/* ⭐ ผู้ออกแบบ 8 ธ.ค.: EXP น้องได้ 2 ทาง = ต่อสู้/ผจญภัย + อาหารปรุงแล้ว · ผักดิบไม่ให้ EXP (ผัก = พลังงานทำงาน) */
const QMAX = 4, qOf = k => FOODS[k] ? { k, f: FOODS[k], n: S.food[k] || 0 } : null;
const qPins = () => (S.qfeed || []).filter(k => FOODS[k]);
function quickFoods() { const pins = qPins(); if (pins.length) return pins.map(qOf);
  return [...Object.keys(FOODS).map(qOf).filter(q => q.n > 0).sort((a, b) => b.f.exp - a.f.exp)].slice(0, QMAX) }
function petMenu(id) {
  closePetMenu(); const p = S.pets.find(q => q.id === id); if (!p) return;
  const items = quickFoods(); /* ผู้ออกแบบ 6 ธ.ค.: ผู้เล่นเลือกปุ่มลัด 4 อย่างเอง (★ ในหน้าป้อน) · ยังไม่เลือก = 4 อย่างที่ EXP มากสุด */
  pmId = id; view.holdPet(id, true); pmEl = document.createElement('div'); pmEl.className = 'pmenu'; $('ov').appendChild(pmEl);
  const draw = () => { const q = S.pets.find(r => r.id === id), full = PL.isFull(q), sp = [0, 0, 35, 50, 60][items.length] || 60, ang = items.length === 1 ? [0] : items.map((_, i) => -sp + i * 2 * sp / (items.length - 1));
    /* ผู้ออกแบบ 6 ธ.ค.: ไอคอนชิดเหนือหัวน้อง · โค้งรอบหัว รัศมี 54 · ชื่อ + ⋯ อยู่บนสุด */
    pmEl.innerHTML = `<div class="pmb"><b>${petName(q)} Lv ${q.lv}</b>${items.length ? '<span class="pmi more" data-pmall><span>⋯</span></span>' : ''}<i class="tbar"><i style="width:${Math.min(100, q.exp / petExpNeed(q.lv) * 100)}%"></i></i></div>` + (items.length ? items.map((it, i) => { const a = ang[i] * Math.PI / 180;
      return `<div class="pmi ${it.raw ? 'raw' : ''} ${full || !it.n ? 'off' : ''}" data-pmk="${it.k}" style="left:${Math.sin(a) * 54}px;top:${-Math.cos(a) * 54 - 22}px"><span>${it.f.ic}</span>${it.q ? `<b class="pq">${QUAL[it.q].ic}</b>` : ''}<em>${it.n}</em></div>` }).join('')
      : `<div class="pmi none" data-pmall style="left:0;top:-70px"><span>🛒</span></div><div class="pmno">ไม่มีอาหารในคลัง</div>`) };
  draw();
  const place = () => { const xy = view.petScreen(id); if (!xy || mode !== 'game') return closePetMenu(); const W = $('ov').clientWidth; pmEl.style.left = Math.max(80, Math.min(W - 80, xy[0])) + 'px'; pmEl.style.top = Math.max(150, xy[1]) + 'px'; /* ชิดขอบจอ = เลื่อนเข้ามานิดหน่อย */ pmRaf = requestAnimationFrame(place) }; place();
  pmEl.onpointerdown = e => e.stopPropagation();
  pmEl.onclick = e => { e.stopPropagation();
    if (e.target.closest('[data-pmall]')) { closePetMenu(); return items.length ? feedPop(id, null) : (nav('build'), 0) }
    const b = e.target.closest('[data-pmk]'); if (!b) return; const k = b.dataset.pmk, it = items.find(q => q.k === k), q = S.pets.find(r => r.id === id);
    if (PL.isFull(q)) return toast('Lv 30 สูงสุดแล้ว · อัปดาว/ขอบเพื่อเพิ่มพลัง'); if (!it.n) return toast(`ไม่มี${it.f.name}ในคลัง`);
    const r = PL.feed(S, id, k); if (!r) return; it.n--; after(); view.heart(id); bagBump && bagBump(); const [x, y] = view.petScreen(id); const d = document.createElement('div'); d.className = 'pop'; d.textContent = `+${it.f.exp} EXP`; d.style.left = x + 'px'; d.style.top = (y - 40) + 'px'; $('ov').appendChild(d); setTimeout(() => d.remove(), 1100);
    if (r.up) toast(`⭐ ${petName(q)} Lv ${r.lv}!`); if (r.pup) lvUp(r.pup); draw() };
}
addEventListener('pointerdown', e => { if (pmEl && !pmEl.contains(e.target)) closePetMenu() }, true);
function feedPop(id, back) { /* ป้อนจากคลัง: อาหารปรุงแล้วเท่านั้น (ผักดิบไม่ให้ EXP · ผู้ออกแบบ 8 ธ.ค.) · back = กลับไปหน้าไหน (ไม่ระบุ = ข้อมูลน้อง · null = ปิด) */
  const p = S.pets.find(q => q.id === id); if (!p) return close(); const goBack = back === undefined ? () => petInfo(id) : back;
  const pins = qPins(), food = Object.entries(FOODS).filter(([k]) => (S.food[k] || 0) > 0 || pins.includes(k)), raw = [], full = PL.isFull(p);
  const row = ([k, f], n) => `<div class="row ${n ? '' : 'dim'} ${(ITEMS[k] || {}).q ? 'q' + ITEMS[k].q : ''}" data-food="${k}"><span class="qpin ${pins.includes(k) ? 'on' : ''}" data-qpin="${k}">${pins.includes(k) ? '★' : '☆'}</span><span class="ic">${f.ic}</span><div style="flex:1"><b>${f.name}${qTag(k)} ×${n}</b><div class="s">+${f.exp} EXP</div></div><div class="btn ${full || !n ? 'off' : ''}">ป้อน</div></div>`;
  pop(`<h2>🍽️ ป้อน${petName(p)} · Lv ${p.lv}</h2><div class="bar" style="width:100%;margin:4px 0 8px"><i style="width:${Math.min(100, p.exp / petExpNeed(p.lv) * 100)}%"></i></div><div class="s qhint">★ = ปุ่มลัดเหนือหัวน้อง เลือกได้ ${QMAX} อย่าง (${pins.length}/${QMAX})${pins.length ? '' : ' · ยังไม่เลือก = ขึ้นอาหาร EXP มากสุดเอง'}</div>${full ? `<div class="s" style="text-align:center;color:#d0702a">เลเวลLv 30 สูงสุดแล้ว · อัปดาว/ขอบเพื่อเพิ่มพลัง</div>` : ''}
    <div style="max-height:52vh;overflow:auto">${food.length ? `<div class="s" style="margin:2px">🍳 อาหาร (EXP มาก)</div><div class="list">${food.map(f => row(f, S.food[f[0]])).join('')}</div>` : ''}
    ${raw.length ? `<div class="s" style="margin:8px 2px 2px">🥕 ผักดิบ (EXP น้อย · ทำอาหารที่ 🏚️ โรงครัว ได้ EXP มากกว่า)</div><div class="list">${raw.map(c => row(c, S.inv[c[0]])).join('')}</div>` : ''}
    ${food.length || raw.length ? '' : '<div class="s" style="text-align:center;margin:12px 0">ไม่มีอาหารปรุงแล้ว · ทำที่ 🏚️ โรงครัว หรือซื้อที่ 🛒 ร้าน<br>(ผักดิบไม่ให้ EXP · ใช้ป้อนเป็นพลังงานทำงาน)</div>'}</div>
    ${back === null ? '<div class="wfx" data-back>✕</div>' : '<div class="btn big sec" data-back style="margin-top:10px">กลับ</div>'}`, e => {
    if (e.target.closest('[data-back]')) return back === null ? close() : goBack();
    const qp = e.target.closest('[data-qpin]'); if (qp) { const k = qp.dataset.qpin, l = qPins(); if (l.includes(k)) S.qfeed = l.filter(q => q !== k); else { if (l.length >= QMAX) return toast(`ปุ่มลัดเลือกได้ ${QMAX} อย่าง · แตะ ★ เพื่อเอาออกก่อน`); S.qfeed = [...l, k] } after(); return feedPop(id, back) }
    const r = e.target.closest('[data-food]'); if (!r) return; if (!((FOODS[r.dataset.food] ? S.food : S.inv)[r.dataset.food] > 0)) return toast('ไม่มีในคลัง'); if (full) return toast(`Lv 30 สูงสุดแล้ว`); const res = PL.feed(S, id, r.dataset.food); if (!res) return; after(); view.heart && view.heart(id); if (res.up) toast(`⭐ ${petName(p)} Lv ${res.lv}!`); if (res.pup) lvUp(res.pup); feedPop(id, back);
  });
}
// ---------- ป๊อปอัป ----------
const modal = $('modal');
let curPop = ''; /* ป๊อปที่เปิดอยู่ (ตัวจับเวลารีเฟรชเช็กก่อน · กันวาดทับป๊อปอื่น) */
function pop(html, onClick) { curPop = ''; modal.classList.remove('csheet'); modal.innerHTML = `<div class="card">${html}</div>`; modal.classList.add('on'); modal.onclick = e => { if (e.target === modal || e.target.closest('[data-x]')) close(); else onClick && onClick(e) } }
function close() { modal.classList.remove('on', 'csheet'); modal.innerHTML = ''; if (mode === 'island' && iv) iv.grace(1.5) /* ปิดป๊อปอัปบนเกาะ = มอนสเตอร์รอแป๊บ ไม่ชนทันที */ }
function toast(t) { const d = document.createElement('div'); d.textContent = t; $('toast').appendChild(d); setTimeout(() => d.remove(), 2200); while ($('toast').children.length > 3) $('toast').firstChild.remove() }
function sellPop() { /* 📦 ผู้ออกแบบ 8 ธ.ค.: ผักขายไม่ได้แล้ว · กล่องขายของ = ขายของอื่นในคลัง (ปลา วัตถุดิบ แร่ ฯลฯ) ทีละอย่าง */
  const have = Object.keys(S.inv).filter(k => S.inv[k] > 0 && F.canSell(k)).sort((a, b) => (!!ITEMS[a].card - !!ITEMS[b].card) || S.inv[b] * F.valOf(b) - S.inv[a] * F.valOf(a)).map(k => [k, ITEMS[k]]); /* v0.60.2 การ์ดจับภูตไว้ท้าย (ผู้เล่นใหม่เผลอขายการ์ดฟรี) */
  pop(`<h2>📦 กล่องขายของ</h2>${have.length ? `<div class="list" style="max-height:56vh;overflow:auto">${have.map(([k, c]) => `<div class="row tap${c.q ? ' q' + c.q : ''}" data-sell="${k}"><span class="ic">${c.ic}</span><div style="flex:1"><b>${c.name}${qTag(k)} ×${fmt(S.inv[k])}</b><div class="s">ชิ้นละ 🪙${F.valOf(k)}</div></div><b>›</b></div>`).join('')}</div>
    <div class="s" style="text-align:center;margin-top:6px">แตะของเพื่อเลือกจำนวนที่จะขาย · 🥕 ผักขายไม่ได้ (ใช้ป้อนน้อง/ทำอาหาร)</div>` : '<div class="s" style="text-align:center;margin:14px 0">ยังไม่มีของให้ขาย · 🥕 ผักขายไม่ได้ (ใช้ป้อนน้อง/ทำอาหาร)</div>'}<div class="wfx" data-x>✕</div>`, e => {
    const sl = e.target.closest('[data-sell]'); if (sl) return sellItemPop(sl.dataset.sell, sellPop) });
}
function housePop() {
  const n = F.expandCost(S);
  pop(`<h2>🏡 บ้านของ ${esc(S.name)}</h2>
    <div class="row"><span class="ic">⭐</span><div style="flex:1"><b>ชาวสวน Lv ${S.lv}</b><div class="bar" style="margin-top:4px"><i style="width:${S.xp / xpNeed(S.lv) * 100}%"></i></div><div class="s">XP ${S.xp} / ${xpNeed(S.lv)} · ได้จากเก็บผัก เลี้ยงน้อง เคลียร์พื้นที่ สร้างของ</div></div></div>
    <div class="row"><span class="ic">🌾</span><div style="flex:1"><b>ขยายเกาะแล้ว ${F.expandN(S)} / ${F.EXPAND_MAX} ครั้ง</b><div class="s">${n ? (F.expandLock(S) ? `🔒 แปลงถัดไปขยายได้ที่ชาวสวน Lv ${F.expandLv(S)}` : `แปลงถัดไป: ${cost(n)} (🟩 ดินถม จาก 🏜️ โรงถมดิน) · เลือกทิศเองได้`) : 'ขยายครบแล้ว'}</div></div>${n && !F.expandLock(S) ? `<div class="btn" data-e>ขยาย</div>` : ''}</div>
    <div class="wfx" data-x>✕</div>`, e => { if (e.target.closest('[data-e]')) { close(); openExpand() } });
}
// ---------- ขยายฟาร์ม: เลือกแปลงจาก 8 ช่องรอบฟาร์ม (แปลงละ 12×12) ----------
let expSel = null;
function openExpand() {
  const c = F.expandCost(S); if (!c) return toast('ขยายเกาะครบแล้ว'); if (F.expandLock(S)) return toast(`🔒 ขยายฟาร์มครั้งถัดไปที่ชาวสวน Lv ${F.expandLv(S)}`);
  if (build) nav('farm'); expSel = null; $('expUi').classList.add('on'); $('nav').style.display = 'none'; $('hud').style.display = 'none'; view.hideTools(); drawExpand();
}
function closeExpand() { expSel = null; view.setExpand(null); $('expUi').classList.remove('on'); $('nav').style.display = ''; $('hud').style.display = ''; hud() }
function drawExpand() {
  const c = F.expandCost(S), slots = F.expandSlots(S); view.setExpand(slots, expSel, cost(c));
  const ok = expSel && F.canPay(S, c), dir = expSel ? DIRS[(Math.sign(expSel[1]) + 1) * 3 + Math.sign(expSel[0] + .5) + 1] : ''; /* v0.71 ทิศเทียบกลางเกาะ */
  $('expUi').innerHTML = `<div class="etop"><div class="res"><span class="pill">🪙 <b>${fmt(S.inv.coin)}</b></span><span class="pill">💎 <b>${fmt(S.inv.gem || 0)}</b></span><span class="pill">🟩 <b>${fmt(S.inv.sod || 0)}</b></span></div></div>
    <div class="esub"><span class="pill">↔️ เลือกพื้นที่ขยาย</span><br><span class="pill" style="font-size:12px;margin-top:6px">ขยายครั้งที่ ${F.expandN(S) + 1} / ${F.EXPAND_MAX} · แปลงละ 12×12 · ต้องติดกับฟาร์มที่มีอยู่</span></div>
    <div class="ecard">${expSel ? `<div style="display:flex;gap:10px;align-items:center"><span style="font-size:30px">🌳</span><div style="flex:1"><b style="font-size:16px">แปลงใหม่ · ทิศ${dir}</b><div class="s">มีหิน ต้นไม้ หญ้า ให้เคลียร์ · ก้อนใหญ่/ต้นใหญ่ใช้เวลานานแต่ได้ของเยอะ</div></div></div>
      <div style="display:flex;gap:8px;margin-top:10px"><div class="btn sec" data-ex="back" style="flex:1">ยกเลิก</div><div class="btn ${ok ? '' : 'off'}" data-ex="go" style="flex:2">ขยาย ${cost(c)}</div></div>${ok ? '' : `<div class="s" style="text-align:center;margin-top:6px;color:#c0503a">ดินถมไม่พอ · มี 🟩${S.inv.sod || 0} · ทำที่ 🏜️ โรงถมดิน (ดิน 🏜️ ได้จากการผจญภัย)</div>`}`
      : `<div style="text-align:center"><b>แตะแปลงที่มีกรอบ ＋ เพื่อเลือก</b><div class="s" style="margin-top:4px">แปลงนี้ใช้ ${cost(c)} · แปลงต่อไปใช้มากขึ้น</div></div>`}</div>
    <div class="eback tap" data-ex="back">✕</div>`; /* ปุ่มกลับแถบล่างแบบเดียวกับร้าน (ผู้ออกแบบ 5 ธ.ค.) */
}
const DIRS = ['ตะวันตกเฉียงเหนือ', 'เหนือ', 'ตะวันออกเฉียงเหนือ', 'ตะวันตก', '', 'ตะวันออก', 'ตะวันตกเฉียงใต้', 'ใต้', 'ตะวันออกเฉียงใต้'];
function onExpandTap(c) {
  const q = F.expandSlots(S).find(o => o.c[0] === c[0] && o.c[1] === c[1]); if (!q) return;
  if (!q.ok) return toast('🔒 ต้องซื้อแปลงที่อยู่ติดกันก่อน');
  expSel = c; drawExpand();
}
$('expUi').addEventListener('click', e => {
  const t = e.target.closest('[data-ex]'); if (!t) return;
  if (t.dataset.ex === 'back') return closeExpand();
  if (t.dataset.ex === 'go') { if (!expSel) return; if (!F.expandAt(S, ...expSel)) return toast('ของไม่พอ'); closeExpand(); view.sync(); after(); toast(`🌾 ขยายฟาร์มแล้ว! (${S.chunks.length} / 9 แปลง)`) }
});
// ---------- 🏚️ โรงครัว / 🍳 ครัวในบ้าน (ผู้ออกแบบ 6 ธ.ค.): ทำอาหารทันที เลือกจำนวนด้วยแถบเลื่อน 0 ➡️ สูงสุด · − + ----------
let gTab = 'cook'; const cookN = {};
const STN = { granary: ['🌱', 'แปลงผัก', 'ผัก'], field: ['🌱', 'แปลงผัก', 'ผัก'], shed: ['🏭', 'โรงงานและคลัง', 'วัตถุดิบ'], cold: ['❄️', 'ห้องเย็น', 'ปลา/เนื้อสัตว์'] };
function fullToast(b) { if (b === 'pier') return toast(`🐟 ปลาชนิดนี้เต็มแล้ว (ชนิดละ ${fmt(999)}) · ขาย หรือส่งออเดอร์ก่อน`); if (b === 'granary' || b === 'field') return toast(`🌱 ผักชนิดนี้เต็มแล้ว (ชนิดละ ${fmt(999)}) · ขาย ส่งออเดอร์ หรือใส่ 🍲 หม้อยักษ์ก่อน`); toast(`${STN[b][0]} ${STN[b][1]}เต็ม (${F.storedIn(S, b)}/${F.capacity(S, b)} ช่อง) · แตะของในคลังเพื่อขาย${b === 'granary' ? ' หรือทำอาหาร' : b === 'cold' ? '' : ' หรือแปรรูป'}`) }
const gBar = b => { if (!STN[b] || b === 'field') return ''; const u = F.storedIn(S, b), c = F.capacity(S, b), r = c ? u / c : 1; return `<div class="gcap ${r >= 1 ? 'full' : r >= .9 ? 'warn' : ''}"><b>${STN[b][0]} ${STN[b][1]} ${fmt(u)}/${fmt(c)} ช่อง</b><small>ช่องละ 999 · ${STN[b][2]}${r >= 1 ? ' · เต็ม!' : r >= .9 ? ' · ใกล้เต็ม' : ''}</small><i class="tbar"><i style="width:${Math.min(100, r * 100)}%"></i></i></div>` };
const upRowOf = () => ''; /* v0.49 ไม่มีขยายที่เก็บ */
let gId = null;
/* ❄️ ห้องเย็น (ผู้ออกแบบ 7 ธ.ค.): เก็บปลา/เนื้อสัตว์ · แตะเพื่อขาย/หยิบใส่เป้ · ขยายหลังนี้ */
/* 🍲 หม้อยักษ์ (v0.54 · ผู้ออกแบบ 8 ธ.ค.): ไม่ใช้น้อง · ＋ เลือกผัก/อาหาร 1 อย่าง → ทำอาหาร → 1 ชม. น้องที่ทำงานแล้วหิว (< 20) เดินมากินเองจนอิ่ม · หมดเวลา/ของหมด = หยุด */
let potSel = null, potPick = false;
function potPop() { const now = Date.now(); potRun(now); const P = S.pot, ks = POT.keys(S), again = () => potPop(); if (potSel && !ks.includes(potSel)) potSel = null;
  const hung = POT.hungry(S).length, wk = POT.workers(S).length, ic = k => itIc(k);
  const upB = `<div class="btn sec pup" data-pup>⬆<small>ขั้น ${POT.lvOf(S) + 1}/${POT.POT_LVS.length}</small></div>`; /* v0.71.1 ⬆ ซ้ายบนแบบที่ผลิตอื่น → หน้าอัป potUpPop */
  let body;
  if (P) { const lt = POT.left(S, now), pc = Math.min(100, (1 - lt / (S.pot.end - S.pot.st)) * 100);
    body = `<div class="phead wfh"><div class="pcirc potc on">${ic(P.k)}</div><div class="pen">${itNm(P.k)} · เหลือ ${fmt(POT.have(S, P.k))}</div>${upB}</div>
      <div class="prun"><b>🔥 กำลังต้ม</b><small data-potl>⏱ ${hms(lt / 1000)}</small><i class="tbar"><i data-potb style="width:${pc}%"></i></i></div>
      <div class="s" style="text-align:center;margin-top:6px">น้องที่ทำงานอยู่และหิว (พลังงานต่ำกว่า ${POT.POT.hungry}) จะเดินมากินเองจนอิ่ม · มาแล้ว ${P.n} ครั้ง (${fmt(P.ate)} ชิ้น)<br>น้องทำงาน ${wk} ตัว${hung ? ` · หิวตอนนี้ ${hung} ตัว` : ''}</div>
      <div class="btn big blue" data-pbusy data-stop="แตะอีกครั้ง เพื่อหยุดต้ม" style="margin-top:10px">กำลังต้ม…<small>แตะเพื่อหยุด</small></div>` }
  else { const L = S.potLast;
    body = `<div class="phead wfh"><div class="pcirc potc ${potSel ? '' : 'empty'}" data-padd>${potSel ? ic(potSel) : '<b>＋</b>'}${potSel ? '<i class="pswap">⟳</i>' : ''}</div><div class="pen">${potSel ? `${itNm(potSel)} · มี ${fmt(POT.have(S, potSel))} · ⚡${POT.en(potSel)}/ชิ้น` : 'แตะ ＋ เลือกวัตถุดิบ 1 อย่าง'}</div>${upB}</div>
      ${potPick || !potSel ? (ks.length ? `<div class="pcards">${ks.map(k => `<div class="pcd ${k === potSel ? 'on' : ''}" data-pk="${k}"><b>${ic(k)}</b><span>${fmt(POT.have(S, k))}</span><small>⚡${POT.en(k)}</small></div>`).join('')}</div>` : '<div class="s" style="padding:14px;text-align:center">ไม่มีผัก/อาหาร · ปลูกที่ 🌱 แปลงผัก</div>') : ''}
      <div class="s" style="text-align:center;margin-top:6px">ต้ม ${POT.hOf(S)} ชม. · น้องที่ทำงานอยู่และหิว (พลังงานต่ำกว่า ${POT.POT.hungry}) จะเดินมากินเองจนอิ่ม · หม้อหยิบของจากคลังเท่าที่น้องกิน<br>หมดเวลาแล้วต้องป้อนเองที่หน้างาน 🍲${hung ? `<br><b style="color:#d04a3a">น้องหิวตอนนี้ ${hung} ตัว</b>` : ''}${L ? `<br>รอบที่แล้ว: น้องมากิน ${L.n} ครั้ง (${itIc(L.k)}×${fmt(L.ate)})` : ''}</div>
      <div class="btn big ${potSel ? 'green' : 'off'}" data-pgo style="margin-top:10px">🍲 ทำอาหาร (${POT.hOf(S)} ชม.)</div>` }
  const lv = POT.lvOf(S);
  pop(`<h2>🍲 หม้อยักษ์ <span class="s">ขั้น ${lv + 1}</span></h2><div class="pbody">${body}</div><div class="wfx" data-x>✕</div>`, e => {
    if (e.target.closest('[data-pup]')) return potUpPop(again);
    if (e.target.closest('[data-padd]')) { potPick = !potPick || !potSel; return again() }
    const k = e.target.closest('[data-pk]'); if (k) { potSel = k.dataset.pk; potPick = false; return again() }
    if (e.target.closest('[data-pgo]')) { if (!potSel) { potPick = true; return toast('แตะ ＋ เลือกวัตถุดิบก่อน') } if (!POT.start(S, potSel)) return toast('เริ่มไม่ได้ · ตรวจของในคลัง'); sfx('pop'); toast(`🍲 เริ่มต้ม${itNm(potSel)} · ${POT.hOf(S)} ชม.`); potRun(Date.now()); after(); view.sync && view.sync(); return again() }
    { const bz = e.target.closest('[data-pbusy]'); if (bz && !bz.hasAttribute('data-pcancel')) return armStop(bz) }
    if (e.target.closest('[data-pcancel]')) { POT.stop(S); after(); view.sync && view.sync(); toast('หยุดต้มแล้ว'); return again() } });
  { const po = S.objs.find(q => q.k === 'granary'); if (po) siteNav(po) } /* v0.69.2 หม้อเข้ารอบ ⇦ ⇨ */
  curPop = 'pot'; clearTimeout(potPop.t); if (P) { const tok = curPop; potPop.t = setTimeout(function tk() { if (!modal.classList.contains('on') || curPop !== tok) return; const n2 = Date.now(); if (!S.pot) return again(); const lt = POT.left(S, n2), l = modal.querySelector('[data-potl]'), b = modal.querySelector('[data-potb]'); if (l) l.textContent = '⏱ ' + hms(lt / 1000); if (b) b.style.width = Math.min(100, (1 - lt / (S.pot.end - S.pot.st)) * 100) + '%'; potPop.t = setTimeout(tk, 1000) }, 1000) } }
/* ⬆ หน้าอัปหม้อ (แบบเดียวกับหน้าอัปที่ผลิตอื่น jobPop back) */
function potUpPop(back) { const lv = POT.lvOf(S), uc = POT.upCost(S), nx = POT.POT_LVS[lv + 1], again = () => potUpPop(back);
  pop(`<h2>🍲 หม้อยักษ์ <span class="s">ขั้น ${lv + 1}/${POT.POT_LVS.length}</span></h2>
    <div class="gcap"><b>⏱ ต้มได้รอบละ ${POT.hOf(S)} ชม.</b><small>ขั้นสูงขึ้น = ต้มได้นานขึ้น · น้องทำงานได้นานโดยไม่ต้องป้อนเอง</small></div>
    ${nx ? `<div class="row" style="margin-top:6px;background:#fff6d8"><span class="ic">⬆</span><div style="flex:1;text-align:left"><b>ขั้น ${lv + 2}: ต้มได้ ${nx.h} ชม.</b><div class="s">${costH(uc)}</div></div><div class="btn ${POT.canUp(S) ? 'gold' : 'off'}" data-potup>อัป</div></div>` : '<div class="s" style="text-align:center;margin-top:8px">⭐ ขั้นสูงสุดแล้ว</div>'}
    <div class="btn big sec" data-jb style="margin-top:8px">กลับ</div>`, e => {
    if (e.target.closest('[data-jb]')) { close(); return back() }
    if (e.target.closest('[data-potup]')) { if (!POT.upgrade(S)) return toast(uc ? 'ของไม่พอ: ' + cost(uc) : 'ขั้นสูงสุดแล้ว'); sfx('pop'); toast(`⬆ หม้อยักษ์ขั้น ${POT.lvOf(S) + 1}! ต้มได้ ${POT.hOf(S)} ชม.${S.pot ? ' (รอบหน้า)' : ''}`); after(); return again() } }) }
/* ทุกวินาที: ป้อนน้องหิว → น้องเดินมากิน · ต้มเสร็จ = ภาพหม้อเปลี่ยน */
let potT = 0;
function potRun(now = Date.now()) { if (!S || !S.pot) return; const was = !!S.pot, fed = POT.tick(S, now); for (const f of fed) view && view.potEat && view.potEat(f.id); if (fed.length) after();
  if (was && !S.pot) { view && view.sync && view.sync(); const L = S.potLast; if (mode === 'game') toast(`🍲 หม้อยักษ์ต้มเสร็จแล้ว${L && L.n ? ` · น้องมากิน ${L.n} ครั้ง` : ''}`) } }
function coldPop() { return bagPop('cold') } /* v0.67 ไม่มีห้องเย็นแล้ว → แท็บปลาในคลัง */
function granaryPop(tab = gTab, inHome = false, id = gId) {
  if (!inHome) return potPop(); /* v0.54 โรงครัวในฟาร์ม = 🍲 หม้อยักษ์ · ทำอาหารปรุงที่ 🍳 ครัวในบ้าน */
  if (!inHome) { gTab = tab; gId = id; if (!F.granaries(S).some(q => q.id === gId)) gId = (F.granaries(S)[0] || {}).id } const cookT = true; /* ผู้ออกแบบ 8 ธ.ค.: โรงครัว = ทำอาหารอย่างเดียว (ไม่มีแท็บผัก · ดูทั้งหมดที่ 📦 คลัง) */ /* ไม่ระบุยุ้ง = ยุ้งแรก (ไม่หลุดไปทำทันทีแบบครัว) */
  const gq = !inHome && F.granaries(S).find(q => q.id === gId) || null; if (gq) JB.tick(S, JB.siteOfObj(gq)); const again = () => granaryPop(gTab, inHome);
  const P = prodP(gq ? {} : { mx: r => CR.maxCook(S, r) }), list = CR.recipesOf('granary').filter(r => !CR.recipeLock(S, r));
  const body = cookT ? (list.length ? prodH(gq, list, P) : '<div class="s" style="padding:20px;text-align:center">ยังไม่มีเมนูที่ทำได้ · ปลูกผักให้ปลดล็อกก่อน</div>') : gBar('granary') + upRowOf(gq) + bagBody('granary');
  pop(`<h2>${inHome ? '🍳 ครัว' : '🏚️ โรงครัว'}</h2><div class="gbody ${body.includes('pcards') ? 'pbody' : ''}">${body}</div><div class="wfx" data-x>✕</div>`, e => {
    const t = e.target.closest('[data-gt]'); if (t) return granaryPop(t.dataset.gt);
    if (cookT && prodClick(e, gq, P, again)) return;
    const sc = e.target.closest('[data-sell]'); if (sc) return sellItemPop(sc.dataset.sell, () => granaryPop('bag'));
  });
  curPop = 'gr'; if (cookT) prodBind(gq, P, again);
}
/* 🌱 แปลงผัก (ผู้ออกแบบ 8 ธ.ค.): หน้าเดียวกับโรงครัว · การ์ดผัก · ไม่มีแถบจำนวน (ปลูกเต็มแปลง 9 ต้น) · เก็บในหน้านี้เท่านั้น */
const cropOwn = k => Object.keys(S.inv).filter(q => q === k || q.startsWith(k + '_q')).reduce((a, q) => a + (S.inv[q] || 0), 0);
function fieldPop(id) {
  const o = S.objs.find(q => q.id === id); if (!o) return close(); JB.tick(S, JB.siteOfObj(o)); o.q = o.q || []; const again = () => fieldPop(id);
  const P = prodP({ mx: r => CR.maxN(S, r) > 0 ? 1 : 0, ic: r => CROPS[CR.RECIPES[r].crop].ic, nm: r => CROPS[CR.RECIPES[r].crop].name, own: r => cropOwn(CR.RECIPES[r].crop), noN: 1, field: 1, go: 'ปลูก', busy: 'กำลังโต…' });
  const list = CR.recipesOf('field').filter(r => !CR.recipeLock(S, r) && CR.cropOk(S, o, CR.RECIPES[r].crop)); /* 🌱 ผักปลดตามขั้นแปลง */
  pop(`<h2>🌱 แปลงผัก</h2><div class="gbody pbody">${prodH(o, list, P)}</div><div class="wfx" data-x>✕</div>`, e => { if (prodClick(e, o, P, again)) { view.sync && view.sync(); return } });
  curPop = 'fd:' + id; prodBind(o, P, again);
}
function bagBody(b) { /* b = 'granary' (อาหาร + ผัก) · 'cold' (ปลา) · 'shed' (วัตถุดิบ) · ไม่ระบุ = ทั้งหมด */
  /* ช่องคลังแบบเดียวกับ 🎒 เป้ (ผู้ออกแบบ 7 ธ.ค.): ช่องสี่เหลี่ยม 5 คอลัมน์ · ไอคอน + เกรด + จำนวนมุมขวาล่าง · แตะ = ขาย/ใส่เป้ */
  const emp = '<div class="s" style="grid-column:1/-1;text-align:left">ว่างเปล่า</div>', sq = (k, n, at) => `<div class="qs" ${at}="${k}">${slotH({ k, n })}${n === 1 ? '<small>1</small>' : ''}</div>`;
  const cells = keys => keys.filter(k => S.inv[k] > 0).map(k => sq(k, S.inv[k], 'data-sell')).join('') || emp;
  const crops = cropKeys(), mats = Object.keys(ITEMS).filter(k => F.counted(k) && F.binOf(k) === 'shed');
  const foods = Object.entries(FOODS).filter(([k]) => (S.food || {})[k] > 0).map(([k]) => sq(k, S.food[k], 'data-fbag')).join('');
  const fk = Object.keys(ITEMS).filter(k => F.counted(k) && F.binOf(k) === 'pier');
  return (!b || b === 'granary' ? `<div class="s bagh">🍳 อาหารน้อง <small>(แตะเพื่อใส่ 🎒 เป้ · ป้อนน้องแตะน้องในฟาร์ม)</small></div><div class="bgrid st">${foods || '<div class="s" style="grid-column:1/-1;text-align:left">ยังไม่มี · ทำที่ 🍳 ครัวในบ้าน หรือซื้อที่ 🛒 ร้าน</div>'}</div>
    <div class="s bagh">🌱 ผัก <small>(เก็บที่แปลง ชนิดละ 999 · แตะเพื่อขาย)</small></div><div class="bgrid st">${cells(crops)}</div>` : '') + (!b || b === 'cold' ? `<div class="s bagh">🐟 ปลา <small>(เก็บที่ 🎣 ท่าน้ำ ชนิดละ 999 · แตะเพื่อขาย)</small></div><div class="bgrid st">${cells(fk)}</div>` : '') + (!b || b === 'shed' ? `<div class="s bagh">🏭 วัตถุดิบ <small>(แตะเพื่อขาย)</small></div><div class="bgrid st">${cells(mats)}</div>` : '');
}
/* 🎒 คลัง 2 แท็บ (ผู้ออกแบบ 6 ธ.ค.): 🗄️ ของ · 🔨 สร้าง = ของตกแต่งจากวัตถุดิบล้วน ไม่ใช้เหรียญ → วางในฟาร์ม */
/* 🎒 เป้คู่กับคลัง (ผู้ออกแบบ 8 ธ.ค.): แถวเป้ย่อบนหน้าคลัง · เท 2 ทาง: หน้าคลัง ⇧ = คลัง → เป้ (เติมกองที่มีในเป้) · หน้าเป้ ⇩ = เป้ → คลัง (ของที่คลังมีอยู่แล้ว) · แตะช่อง = เปิดเป้ */
function bagMini() { const b = BG.ensure(S), m = b.sl.some(q => q && q.n < BG.BAG.max && BG.inStore(S, q.k));
  return `<div class="bmini"><div class="bh"><span>🎒 เป้ ${BG.used(S)}/${b.n}</span><span style="flex:1"></span><div class="btn ${m ? 'gold' : 'off'}" data-bfill>⇧ เติมเป้จากคลัง</div></div><div class="bgrid mini">${b.sl.map((x, i) => x ? `<div class="qs" data-bm="${i}">${slotH(x)}</div>` : '').join('') || '<div class="s" style="grid-column:1/-1">เป้ว่าง · แตะของในแท็บ 📦 ของทั้งหมด เพื่อใส่เป้</div>'}</div></div>` }
function stackToast(r) { if (!r.moved) return toast('ไม่มีของในเป้ที่คลังมีอยู่แล้ว · แตะช่องเพื่อใส่ของใหม่ทีละชนิด'); toast(`⇩ เข้าคลัง ${fmt(r.moved)} ชิ้น${r.left ? ` · เหลือในเป้ ${fmt(r.left)}` : ''}`) }
function bagMiniTap(e, back) {
  if (e.target.closest('[data-bfill]')) { const r = BG.fill(S); toast(r.moved ? `⇧ เติมเป้ ${fmt(r.moved)} ชิ้น (${r.kinds} ชนิด)` : 'ไม่มีของในคลังที่ตรงกับกองในเป้ · ใส่ของใหม่ทีละชนิดจากรายการด้านล่าง'); after(); back(); return 1 }
  const c = e.target.closest('[data-bm]'); if (c) { bagFull(BG.ensure(S).sl[+c.dataset.bm] ? +c.dataset.bm : -1); return 1 } }
let bagTab = 'bag', bagF = 'all'; /* จำแท็บ/หมวดล่าสุด */
/* 🎒 v0.72 ผู้ออกแบบ 10 ธ.ค.: คลังเหลือ 2 แท็บ "ของของฉัน" (🎒 เป้ · 📦 ของทั้งหมด + ปุ่มกรองหมวด) · ของแต่ละโรงงานดู ใช้/มี ที่หน้าที่ผลิตแล้ว · 🔨 สร้าง ย้ายไปร้าน → ตกแต่ง (makePop) */
const OLD_TAB = { granary: 'all', cold: 'fish', shed: 'mat' };
function allBody() { const sq = (k, n, at) => `<div class="qs" ${at}="${k}">${slotH({ k, n })}${n === 1 ? '<small>1</small>' : ''}</div>`;
  const inv = Object.keys(ITEMS).filter(k => S.inv[k] > 0 && F.counted(k) && ['shed', 'pier'].includes(F.binOf(k))).concat(cropKeys().filter(k => S.inv[k] > 0));
  const items = [...new Set(inv)].map(k => [k, S.inv[k], 'data-sell']).concat(Object.keys(FOODS).filter(k => (S.food || {})[k] > 0).map(k => [k, S.food[k], 'data-fbag']));
  const cnt = c => items.filter(([k]) => BG.catOf(k) === c).length;
  const cats = `<div class="bcats">${BG.CATS.map(([c, ic, t]) => { const n = c === 'all' ? items.length : cnt(c); return c !== 'all' && !n && bagF !== c ? '' : `<div class="${bagF === c ? 'on' : ''}" data-bf="${c}">${ic} ${t} <small>${n}</small></div>` }).join('')}</div>`;
  const list = items.filter(([k]) => bagF === 'all' || BG.catOf(k) === bagF);
  return `${gBar('shed')}${cats}<div class="s" style="text-align:left;margin:4px 2px">แตะของ = ขาย / ใส่ 🎒 เป้</div><div class="bgrid st">${list.map(([k, n, at]) => sq(k, n, at)).join('') || '<div class="s" style="grid-column:1/-1;text-align:left">ว่างเปล่า</div>'}</div>` }
function bagPop(t = bagTab) {
  if (t === 'pack') return bagFull(-1); if (t === 'have') t = 'bag'; if (t === 'make') return makePop(); if (OLD_TAB[t]) { bagF = OLD_TAB[t]; t = 'all' } bagTab = t;
  if (bagF !== 'all' && !BG.CATS.some(([c]) => c === bagF)) bagF = 'all';
  const TB = [['bag', '🎒', 'เป้'], ['all', '📦', 'ของทั้งหมด']];
  const side = `<div class="seg">${TB.map(([c, i, n]) => `<div class="${t === c ? 'on' : ''}" data-bt="${c}"><span class="si">${i}</span>${n}</div>`).join('')}</div>`;
  const body = t === 'bag' ? bagMini() : allBody();
  pop(`<h2>🎒 ของของฉัน</h2><div class="sbox">${side}<div class="sbody">${body}</div></div><div class="wfx" data-x>✕</div>`, e => {
    const b = e.target.closest('[data-bt]'); if (b) return bagPop(b.dataset.bt);
    const f = e.target.closest('[data-bf]'); if (f) { bagF = f.dataset.bf; return bagPop('all') }
    if (bagMiniTap(e, () => bagPop(t))) return;
    const c = e.target.closest('[data-sell]'); if (c) sellItemPop(c.dataset.sell, () => bagPop(t)) }) }
/* 🔨 สร้างของแต่งด้วยวัตถุดิบ (เดิมแท็บในคลัง · v0.72 อยู่ที่ร้าน → ตกแต่ง) */
function makePop() { const l = Object.entries(BUILD).filter(([k, b]) => !b.fixed && !(COZY && b.fix) && F.canCraft(k) && !F.lockOf(S, b) && !F.atMax(S, k)).sort(([a], [b]) => F.canPay(S, F.matCost(b)) - F.canPay(S, F.matCost(a)));
  pop(`<h2>🔨 สร้างด้วยวัตถุดิบ</h2><div class="cat" style="flex-wrap:wrap;justify-content:center;overflow-x:hidden;overflow-y:auto;max-height:58vh">${l.map(([k, b]) => { const c = F.matCost(k); return `<div class="it ${F.canPay(S, c) ? '' : 'poor'}" data-mk="${k}"><b>${bic(k)}</b><div>${b.name}</div><small>${cost(c)}</small><small>${b.w}×${b.d}</small></div>` }).join('') || '<div class="s" style="padding:14px 6px">ยังไม่มีของที่สร้างได้</div>'}</div><div class="s" style="text-align:center;margin-top:4px">ใช้วัตถุดิบล้วน ไม่ใช้เหรียญ · ปลดล็อกของใหม่ตามเลเวล/ซ่อมหมู่บ้าน</div><div class="wfx" data-x>✕</div>`, e => {
    const m = e.target.closest('[data-mk]'); if (m) { const k = m.dataset.mk, c = F.matCost(k); if (!F.canPay(S, c)) return toast('วัตถุดิบไม่พอ: ' + cost(c)); close(); bcat = 'deco'; nav('build'); gHow = 'mat'; const [x, z] = view.screenCenterTile(); view.setGhost({ k, x, z, r: 0 }); view.ghostTo(x, z); ghostBar(); return } }) }
// ขายของในยุ้ง (ผู้ออกแบบ 6 ธ.ค.): เลื่อนเลือกจำนวน 0 ➡️ ที่มี · ผัก = ราคาขาย · วัตถุดิบ = MAT_VAL
// 💎 ซื้อเศษด้วยเพชร (ผู้ออกแบบ 6 ธ.ค.): B 1 · R 5 · E 10 · L 15 ต่อชิ้น · น้องที่ยังไม่มี = เศษครบแลกได้ · มีแล้ว = ใช้อัปดาว
/* 💠 ผลึกวิญญาณจากเหมือง → เศษน้องที่มีแล้ว (ผู้ออกแบบ 8 ธ.ค. · B 1→5 · R 1→2 · E 1→1 · L 2→1) · โชว์เมื่อมี 💠 หรือเคยได้ */
const spRow = sp => { const r = SM.spiritOf(sp), have = S.inv.spirit || 0; if (!r || !(have || (S.mine && S.mine.best))) return ''; const own = PL.has(S, sp), ok = SM.canSpirit(S, sp);
  return `<div class="wrow" style="margin-top:8px"><b class="wic">💠</b><div style="flex:1;text-align:left"><b>แลกผลึกวิญญาณ</b> <small class="s">มี 💠${have}</small><div class="s">${own ? `💠${r.cost} → เศษ ×${r.n}` : 'แลกได้เฉพาะน้องที่มีแล้ว'}</div></div><div class="btn ${ok ? 'gold' : 'off'}" data-spx>แลก</div></div>` };
// 🪵 ซื้อวัตถุดิบ: − จำนวน ＋ (พิมพ์ได้ · สูงสุด 999 · ไม่เกินเหรียญ/ที่ว่าง) → ซื้อ
function matBuyPop(k) {
  const it = ITEMS[k], pr = MS.price(k), max = MS.maxBuy(S, k); let n = Math.min(1, max);
  pop(`<h2>${it.ic} ซื้อ${it.name}</h2><div class="s" style="text-align:center">ชิ้นละ 🪙${pr} · มี ${fmt(S.inv[k] || 0)} · 🪙 ${fmt(S.inv.coin || 0)} · ที่ว่างในคลัง ${fmt(F.space(S, 'shed'))}</div>
    <div class="qstep"><div class="btn sec" data-qm="-1">−</div><input type="number" inputmode="numeric" min="0" max="${max}" value="${n}" data-qn><div class="btn sec" data-qm="1">＋</div></div>
    <div class="qchips">${[['−10', -10], ['+10', 10], ['+100', 100], ['สูงสุด ' + max, 'max']].map(([t, v]) => `<div class="btn sec" data-qa="${v}">${t}</div>`).join('')}</div>
    ${max ? '' : `<div class="s" style="text-align:center;margin-top:6px">${F.space(S, 'shed', k) ? '🪙 ไม่พอ' : '🏭 คลังเต็ม'}</div>`}
    <div class="btn big gold" data-qgo style="margin-top:10px">ซื้อ <b data-qt></b></div><div class="btn big sec" data-back style="margin-top:6px">กลับ</div>`, e => {
    if (e.target.closest('[data-back]')) { close(); return catalog() }
    const m = e.target.closest('[data-qm]'); if (m) return set(n + +m.dataset.qm);
    const a = e.target.closest('[data-qa]'); if (a) return set(a.dataset.qa === 'max' ? max : n + +a.dataset.qa);
    if (e.target.closest('[data-qgo]')) { if (!n) return toast(max ? 'เลือกจำนวนก่อน' : F.space(S, 'shed', k) ? '🪙 ไม่พอ' : '🏭 คลังเต็ม'); const r = MS.buy(S, k, n); if (!r.ok) return r.why === 'full' ? fullToast('shed') : toast('🪙 ไม่พอ'); sfx('buy'); after(); toast(`+${n}${it.ic} ${it.name} (−🪙${fmt(pr * n)})`); close(); return catalog() }
  });
  const inp = modal.querySelector('[data-qn]'), set = v => { n = Math.max(0, Math.min(max, v | 0)); if (+inp.value !== n) inp.value = n; modal.querySelector('[data-qt]').textContent = '🪙' + fmt(pr * n); modal.querySelector('[data-qgo]').className = 'btn big ' + (n ? 'gold' : 'off') };
  inp.oninput = () => set(+inp.value); inp.onfocus = () => inp.select(); set(n);
}
/* 🪙 ขายจากเป้ (ผู้ออกแบบ 7 ธ.ค.): ทุกที่ · − จำนวน ＋ · ราคาเท่าขายจากคลัง */
function bagSellPop(i) {
  const q = BG.ensure(S).sl[i]; if (!q) return bagFull(-1); const k = q.k, it = itOf(k), pr = F.valOf(k), max = q.n; let n = max;
  pop(`<h2>🪙 ขาย${it.name}${qTag(k)}</h2><div class="s" style="text-align:center">${it.ic} ชิ้นละ 🪙${pr} · ในช่องนี้ ${fmt(max)}</div>
    <div class="qstep"><div class="btn sec" data-qm="-1">−</div><input type="number" inputmode="numeric" min="0" max="${max}" value="${n}" data-qn><div class="btn sec" data-qm="1">＋</div></div>
    <div class="qchips">${[['−10', -10], ['+10', 10], ['ครึ่ง', 'half'], ['ทั้งหมด ' + max, 'max']].map(([t, v]) => `<div class="btn sec" data-qa="${v}">${t}</div>`).join('')}</div>
    <div class="btn big gold" data-qgo style="margin-top:10px">ขาย <b data-qt></b></div><div class="btn big sec" data-back style="margin-top:6px">กลับ</div>`, e => {
    if (e.target.closest('[data-back]')) return bagFull(i);
    const m = e.target.closest('[data-qm]'); if (m) return set(n + +m.dataset.qm);
    const a = e.target.closest('[data-qa]'); if (a) return set(a.dataset.qa === 'max' ? max : a.dataset.qa === 'half' ? Math.ceil(max / 2) : n + +a.dataset.qa);
    if (e.target.closest('[data-qgo]')) { if (!n) return toast('เลือกจำนวนก่อน'); const r = BG.sell(S, i, n); if (!r) return; sfx('coin'); after(); toast(`💰 ขาย${it.name} ${fmt(r.n)} ชิ้น +${fmt(r.coin)}🪙`); return bagFull(BG.ensure(S).sl[i] ? i : -1) }
  });
  const inp = modal.querySelector('[data-qn]'), set = v => { n = Math.max(0, Math.min(max, v | 0)); if (+inp.value !== n) inp.value = n; modal.querySelector('[data-qt]').textContent = '+🪙' + fmt(pr * n); modal.querySelector('[data-qgo]').className = 'btn big ' + (n ? 'gold' : 'off') };
  inp.oninput = () => set(+inp.value); inp.onfocus = () => inp.select(); set(n);
}
function shardPop(sp, back) {
  PL.ensure(S); const q = SPECIES[sp], own = PL.has(S, sp), need = own ? UP_SHARD : PL.tradeCost(sp), per = PL.shardGem(sp), have = S.shard[sp] || 0, max = PL.maxShardBuy(S, sp);
  let n = Math.min(max, Math.max(0, need - have));
  pop(`<h2>🧩 เศษ${q.name}</h2><div style="text-align:center">${pic(sp, 64)}${rtag(sp)}</div>
    <div class="s" style="text-align:center">${own ? 'ใช้อัปดาว/ขอบ' : 'สะสมไว้แลกที่ 🧩 แลกน้อง'} · มี 💎 ${fmt(S.inv.gem || 0)}</div>
    <div class="crow" style="margin-top:10px"><div class="ctop"><b class="wic">💎</b><div style="flex:1;text-align:left"><b>ซื้อเศษ</b> <small class="s">ชิ้นละ ${per}💎 · ระดับ ${RAR[q.rar].tag}</small></div><div class="btn off" data-bgo>ซื้อ <b data-bout>0💎</b></div></div>
    <div class="cbar"><div class="btn sec cm" data-cm="-1">−</div><small>0</small><input type="range" min="0" max="${max}" value="0" step="1" data-cs ${max ? '' : 'disabled'}><small>${fmt(max)}</small><div class="btn sec cm" data-cm="1">＋</div><b class="cn" data-cn>0</b></div></div>
    ${max ? '' : '<div class="s" style="text-align:center;margin-top:4px">💎 ไม่พอ · ได้จาก 🏆 ความสำเร็จ</div>'}
    ${spRow(sp)}
    <div class="btn big sec" data-back style="margin-top:10px">กลับ</div>`, e => {
    if (e.target.closest('[data-back]')) return back();
    const m = e.target.closest('[data-cm]'); if (m) return set(n + +m.dataset.cm);
    if (e.target.closest('[data-spx]')) { const got = SM.spiritTrade(S, sp); if (!got) return toast(own ? '💠 ไม่พอ' : 'แลกได้เฉพาะน้องที่มีแล้ว'); after(); toast(`🧩 ได้เศษ${q.name} +${got} (−${SM.spiritOf(sp).cost}💠)`); return shardPop(sp, back) }
    if (e.target.closest('[data-bgo]')) { if (!n) return toast('เลื่อนเลือกจำนวนก่อน'); const got = PL.buyShard(S, sp, n); if (!got) return toast('💎 ไม่พอ'); after(); toast(`🧩 ได้เศษ${q.name} +${got} (−${fmt(got * per)}💎)`); return shardPop(sp, back) }
  });
  const set = v => { n = Math.max(0, Math.min(max, v | 0)); modal.querySelector('[data-cs]').value = n; modal.querySelector('[data-cn]').textContent = n; modal.querySelector('[data-bout]').textContent = fmt(n * per) + '💎'; modal.querySelector('[data-bgo]').className = 'btn ' + (n ? 'gold' : 'off') };
  modal.querySelector('[data-cs]').oninput = e => set(+e.target.value); set(n);
}
/* ⭐ คุณภาพผัก (ผู้ออกแบบ 6 ธ.ค.): ผักในคลังเรียงตามชนิด → ปกติ → 🥉 → 🥈 → 🥇 → 💜 · ป้ายสีชัดเจน */
const cropKeys = () => Object.keys(CROPS).flatMap(k => QUAL.map((_, q) => q ? `${k}_q${q}` : k)).filter(k => S.inv[k] > 0);
const qTag = k => { const q = (ITEMS[k] || {}).q; return q ? ` <span class="qtag q${q}">${QUAL[q].ic} ${QUAL[q].name}</span>` : '' };
const qToast = r => { if (r && r.q >= 2) toast(`${QUAL[r.q].ic} ได้${CROPS[r.crop].name}${QUAL[r.q].name}! ขายได้ ${F.valOf(r.key)}🪙`) };
function sellItemPop(k, back) {
  const it = ITEMS[k], have = S.inv[k] || 0, val = F.valOf(k); if (!have) return back(); let n = 0;
  if (!F.canSell(k)) return pop(`<h2>${it.ic} ${it.name}${qTag(k)}</h2><div class="s" style="text-align:center;margin:10px 0">มี ${fmt(have)} · 🥕 ผักขายไม่ได้แล้ว<br>ใช้ป้อนน้องเป็นพลังงาน (⚡${(cropOf(k) || {}).en || 1}) หรือทำอาหารที่ 🏚️ โรงครัว</div><div class="btn sec" data-tobag>🎒 หยิบใส่เป้ (ทั้งหมด)</div><div class="btn big sec" data-back style="margin-top:10px">กลับ</div>`, e => { if (e.target.closest('[data-back]')) return back(); if (e.target.closest('[data-tobag]')) { const g = BG.fromStore(S, k, have); if (!g) return toast('🎒 เป้เต็ม'); after(); toast(`🎒 ใส่เป้ ${fmt(g)}${it.ic}`); return back() } });
  pop(`<h2>💰 ขาย${it.name}${qTag(k)}</h2><div class="crow${it.q ? ' q' + it.q : ''}" style="margin-top:10px"><div class="ctop"><b class="wic">${it.ic}</b><div style="flex:1;text-align:left"><b>${it.name}${qTag(k)}</b> <small class="s">มี ${fmt(have)} · ชิ้นละ ${val}🪙</small></div><div class="btn off" data-sgo>ขาย <b data-sout>+0🪙</b></div></div>
    <div class="cbar"><div class="btn sec cm" data-cm="-1">−</div><small>0</small><input type="range" min="0" max="${have}" value="0" step="1" data-cs><small>${fmt(have)}</small><div class="btn sec cm" data-cm="1">＋</div><b class="cn" data-cn>0</b></div></div>
    <div class="btn sec" data-tobag style="margin-top:8px">🎒 หยิบใส่เป้ <b data-bout>(ทั้งหมด)</b></div>
    <div class="s" style="text-align:center;margin-top:6px">${gBar(F.binOf(k))}</div><div class="btn big sec" data-back style="margin-top:10px">กลับ</div>`, e => {
    if (e.target.closest('[data-back]')) return back();
    if (e.target.closest('[data-tobag]')) { const g = BG.fromStore(S, k, n || have); if (!g) return toast('🎒 เป้เต็ม'); after(); toast(`🎒 ใส่เป้ ${fmt(g)}${it.ic}`); return back() }
    const m = e.target.closest('[data-cm]'); if (m) return set(n + +m.dataset.cm);
    if (e.target.closest('[data-sgo]')) { if (!n) return toast('เลื่อนเลือกจำนวนก่อน'); S.inv[k] -= n; S.inv.coin += n * val; S.stat = S.stat || {}; S.stat.sold = (S.stat.sold || 0) + n; sfx('coin'); after(); toast(`💰 ขาย${it.name} ${n} ชิ้น +${fmt(n * val)}🪙`); return back() }
  });
  const set = v => { n = Math.max(0, Math.min(have, v | 0)); modal.querySelector('[data-cs]').value = n; modal.querySelector('[data-cn]').textContent = n; modal.querySelector('[data-sout]').textContent = '+' + fmt(n * val) + '🪙'; modal.querySelector('[data-bout]').textContent = n ? `(${fmt(n)})` : '(ทั้งหมด)'; modal.querySelector('[data-sgo]').className = 'btn ' + (n ? 'gold' : 'off') };
  modal.querySelector('[data-cs]').oninput = e => set(+e.target.value);
}
function settingsPop() {
  pop(`<h2>⚙️ ตั้งค่า</h2>
    ${[['mus', '🎵', 'เพลง'], ['sfx', '🔊', 'เสียงเอฟเฟกต์']].map(([k, ic, t]) => `<div class="row"><span class="ic">${ic}</span><div style="flex:1;text-align:left"><b>${t}</b><input type="range" min="0" max="100" step="5" value="${Math.round(AU.vol[k] * 100)}" data-vol="${k}" style="width:100%"></div><b data-vn="${k}" style="min-width:42px;text-align:right">${AU.vol[k] ? Math.round(AU.vol[k] * 100) : 'ปิด'}</b></div>`).join('')}
    <div class="row tap" data-s="low"><span class="ic">🔋</span><div style="flex:1"><b>โหมดประหยัด</b><div class="s">ลดความละเอียดภาพ</div></div><b>${low ? 'เปิด' : 'ปิด'}</b></div>
    ${S && S.wk ? '' : '<!--'}<div class="row tap" data-s="auto"><span class="ic">🧑‍🌾</span><div style="flex:1"><b>ชาวสวนทำงานเอง</b><div class="s">เก็บผักที่สุก · เคลียร์หญ้า/หิน/ตอ · ตัดต้นไม้ · เดินเล่น</div></div><b>${S && S.noAuto ? 'ปิด' : 'เปิด'}</b></div>${S && S.wk ? '' : '-->'}
    <div class="row tap" data-s="acc"><span class="ic">${user ? '☁️' : '👤'}</span><div style="flex:1"><b>${user ? esc(user.name || 'บัญชี Google') : 'Guest'}</b><div class="s">${user ? 'เซฟบนคลาวด์ · แตะเพื่อออกจากระบบ' : 'เซฟอยู่บนเครื่องนี้ · แตะเพื่อไปหน้าเข้าสู่ระบบ'}</div></div><b>›</b></div>
    <div class="row tap" data-s="reset"><span class="ic">🗑️</span><div style="flex:1"><b style="color:#b0442e">ลบเซฟแล้วเริ่มใหม่</b></div><b>›</b></div>
    <div class="s" style="text-align:center;margin-top:10px">KEALEE FARM v${VER} · เซฟอยู่บนเครื่องนี้เท่านั้น</div><div class="wfx" data-x>✕</div>`, e => {
    const r = e.target.closest('[data-s]'); if (!r) return;
    if (r.dataset.s === 'auto') { S.noAuto = !S.noAuto ? 1 : 0; after(); toast(S.noAuto ? '🧑‍🌾 ชาวสวนพักงาน · แตะของเพื่อสั่งทีละอย่าง' : '🧑‍🌾 ชาวสวนทำงานเองแล้ว'); return settingsPop() }
    if (r.dataset.s === 'low') { low = !low; localStorage.setItem('kealeefarm_low', low ? '1' : '0'); location.reload() }
    if (r.dataset.s === 'reset' && confirm('ลบเซฟทั้งหมด? ย้อนกลับไม่ได้')) { wipe(); if (user) Cloud.wipe(user.uid).finally(() => location.reload()); else location.reload() }
    if (r.dataset.s === 'acc') { close(); if (user) Cloud.signOut(); else { save(S); toTitle() } }
  });  modal.querySelectorAll('[data-vol]').forEach(el => { el.oninput = () => { const k = el.dataset.vol, v = +el.value / 100; AU.setVol({ [k]: v }); modal.querySelector(`[data-vn="${k}"]`).textContent = v ? el.value : 'ปิด'; localStorage.setItem('kealeefarm_vol', JSON.stringify(AU.vol)) }; el.onchange = () => el.dataset.vol === 'sfx' && sfx('coin') });
}

// ---------- 🏠 ในบ้าน (ผู้ออกแบบ 3–4 ธ.ค.): ห้อง 6×6 · ต่อเติมทีละห้อง (📜 + เหรียญ/ไม้/หิน) · ของแต่งอย่างเดียว ----------
let home = null, hmode = '';
function enterHome() {
  gateHide();
  if (!home) home = createHomeView({ renderer: R, canvas: cv, overlay: ov, getState: () => S, hooks: { onRest, toast, onExit: leaveHome, onEditTap: homeEditTap, onEditPress: homeEditPress, onGhostDrop: () => { if (home.ghost && home.ghost.ok) homeDrop() }, onRoomTap, onFurn: o => { if (restMul(o.k) && home.sit(o)) return restHint(o); if (FURN[o.k].cook) granaryPop('cook', true) } } });
  H.ensure(S); if (build) nav('farm'); view.setActive(false); view.hideTools(); mode = 'home'; hmode = ''; home.setActive(true); home.enter(); resize();
  $('hud').style.display = 'none'; $('nav').style.display = 'none'; $('homeHud').classList.add('on'); homeHud();
}
function leaveHome() {
  if (hmode === 'edit') home.setEdit(false); if (hmode === 'room') home.setRooms(false); hmode = '';
  home.setActive(false); $('homeHud').classList.remove('on'); mode = 'game'; $('hud').style.display = ''; $('nav').style.display = ''; view.setActive(true); resize(); view.sync();
  const h = S.objs.find(o => o.k === 'house'); if (h) { const [w, d] = F.dims('house', h.r || 0), t = [[h.x + 1, h.z + d], [h.x + w, h.z + 1], [h.x + 1, h.z - 1], [h.x - 1, h.z + 1]].find(([x, z]) => F.walkable(S, x, z)); if (t) view.teleport(t[0] + .5, t[1] + .5) }
  after();
}
function homeHud() {
  if (mode !== 'home') return; const g = home.ghost, st = Object.entries(H.ensure(S).store).filter(([, n]) => n > 0);
  let top = `<div class="atop"><span class="pill tap" data-hv="exit">🚪 ออกจากบ้าน</span><span class="pill">🪙 ${fmt(S.inv.coin)}</span></div>`, bot;
  if (hmode === 'edit') {
    top = `<div class="atop"><span class="pill">✏️ จัดบ้าน</span><span class="btn" data-hv="done" style="padding:6px 14px">✔ เสร็จ</span></div>`;
    bot = `<div class="lbar">${g ? `<div><b>${fic(g.k)} ${FURN[g.k].name}</b><span class="s"> · ลากหรือแตะพื้นเพื่อย้าย</span><div style="display:flex;gap:6px;margin-top:6px"><div class="btn sec" data-hv="x" style="flex:1">✕</div><div class="btn sec" data-hv="r" style="flex:1">⟳ หมุน</div><div class="btn sec" data-hv="st" style="flex:1.3">⬇️ เก็บ</div><div class="btn" data-hv="ok" style="flex:1.3">✔ วาง</div></div></div>`
      : `<div class="s" style="text-align:center;margin-bottom:5px">กดค้างที่ของแล้วลากเพื่อย้าย · แตะของในแถบเพื่อวาง · ช่องประตูวางของไม่ได้</div><div class="linv">${st.length ? st.map(([k, n]) => `<div class="it" data-hun="${k}"><b>${fic(k)}</b><div>${FURN[k].name}</div><small>×${n}</small></div>`).join('') : '<div class="s" style="padding:14px;width:100%;text-align:center">ไม่มีของในคลังบ้าน · ซื้อได้ที่ 🛋️ ร้าน</div>'}</div>`}</div>`;
  } else if (hmode === 'room') {
    const n = H.nextRoom(S), l = H.roomLock(S);
    top = `<div class="atop"><span class="pill">➕ ต่อเติมห้อง (${H.ensure(S).rooms.length} ห้อง)</span><span class="btn sec" data-hv="rdone" style="padding:6px 14px">✕ ปิด</span></div>`;
    bot = `<div class="lbar" style="text-align:center">${!n ? '<b>ต่อเติมครบทุกห้องที่มีตอนนี้แล้ว ✨</b><div class="s">ห้องเพิ่มเติมจะมาในอัปเดตถัดไป</div>' : l && l.lv ? `<b>🔒 ห้องถัดไปปลดล็อกที่ชาวสวน Lv ${l.lv}</b><div class="s">ได้เลเวลจากปลูกผัก · เลี้ยงน้อง</div>` : `<b>ห้องถัดไป: ${cost(n.cost)}</b><div class="s">แตะช่องสีเขียวที่ติดกับห้องเดิมเพื่อต่อเติม</div>`}</div>`;
  } else bot = `<div class="abot"><div class="btn big" data-hv="shop" style="flex:1">🛋️ ร้าน</div><div class="btn big" data-hv="edit" style="flex:1">✏️ จัดบ้าน</div><div class="btn big" data-hv="room" style="flex:1">➕ ต่อห้อง</div></div>`;
  $('homeHud').innerHTML = top + bot;
}
function homeShop() {
  const list = Object.entries(FURN).filter(([, f]) => !F.lockOf(S, f)), h = H.ensure(S);
  pop(`<h2>🛋️ ของแต่งบ้าน</h2><div class="s" style="text-align:center;margin-bottom:6px">ซื้อแล้วเข้าคลังบ้าน → ✏️ จัดบ้าน เพื่อวาง · ตกแต่งอย่างเดียว</div><div class="list">${list.map(([k, f]) => `<div class="row" data-hb="${k}"><span class="ic">${fic(k)}</span><div style="flex:1"><b>${f.name}</b><div class="s">${f.w}×${f.d} ช่อง${f.walk ? ' · เดินทับได้' : ''}${h.store[k] ? ' · ในคลัง ' + h.store[k] : ''}</div></div><div class="btn ${S.inv.coin >= f.coin ? '' : 'off'}">🪙${f.coin}</div></div>`).join('')}</div><div class="wfx" data-x>✕</div>`,
    e => { const r = e.target.closest('[data-hb]'); if (!r) return; const k = r.dataset.hb; if (!H.buy(S, k)) return toast('🪙 เหรียญไม่พอ'); toast(`🛋️ ซื้อ${FURN[k].name}แล้ว · ไปที่ ✏️ จัดบ้าน เพื่อวาง`); after(); homeShop(); homeHud() });
}
function homeEditPress(o) { if (!o) return false; home.setGhost({ k: o.k, x: o.x, z: o.z, r: o.r || 0, moving: o }); homeHud(); return true }
function homeEditTap(x, z, o) { if (home.ghost) { home.ghostTo(x, z); return homeHud() } if (o) { home.setGhost({ k: o.k, x: o.x, z: o.z, r: o.r || 0, moving: o }); homeHud() } }
function homeDrop() { const g = home.ghost; if (!g) return; if (!g.ok) return toast('วางตรงนี้ไม่ได้ 🚫'); if (g.moving) H.move(S, g.moving.id, g.x, g.z, g.r); else H.place(S, g.k, g.x, g.z, g.r); home.setGhost(null); home.sync(); after(); homeHud() }
function onRoomTap(rx, rz) {
  const n = H.nextRoom(S), l = H.roomLock(S); if (!n) return toast('ต่อเติมครบแล้ว'); if (l && l.lv) return toast(`🔒 ต่อเติมห้องถัดไปที่ชาวสวน Lv ${l.lv}`);
  pop(`<h2>➕ ต่อเติมห้องใหม่</h2><div class="s" style="text-align:center">ห้องว่าง 6×6 · ประตูเชื่อมให้เอง</div><div style="text-align:center;font-weight:900;margin:10px 0">${cost(n.cost)}</div><div style="display:flex;gap:8px"><div class="btn big sec" data-x style="flex:1">ยกเลิก</div><div class="btn big" data-r="1" style="flex:1">ต่อเติม</div></div>`,
    e => { if (!e.target.closest('[data-r]')) return; close(); const r = H.addRoom(S, rx, rz); if (!r) return toast('ของไม่พอ: ' + cost(n.cost)); toast('🏠 ต่อเติมห้องใหม่แล้ว!' + (r.moved ? ` · ของที่ขวางประตู ${r.moved} ชิ้นเข้าคลังบ้าน` : '')); after(); home.sync(); homeHud() });
}
$('homeHud').addEventListener('click', e => {
  const t = e.target.closest('[data-hv],[data-hun]'); if (!t || !home) return; const a = t.dataset.hv, g = home.ghost;
  if (t.dataset.hun) { const [x, z] = home.centerTile(), k = t.dataset.hun; home.setGhost({ k, x, z, r: 0 }); home.ghostTo(x, z); return homeHud() }
  if (a === 'exit') return leaveHome();
  if (a === 'shop') return homeShop();
  if (a === 'edit') { hmode = 'edit'; home.setEdit(true); return homeHud() }
  if (a === 'done') { hmode = ''; home.setEdit(false); after(); return homeHud() }
  if (a === 'room') { hmode = 'room'; home.setRooms(true); return homeHud() }
  if (a === 'rdone') { hmode = ''; home.setRooms(false); return homeHud() }
  if (a === 'x') { home.setGhost(null); home.sync(); return homeHud() }
  if (a === 'r') return home.ghostRotate();
  if (a === 'st' && g) { if (g.moving) H.store(S, g.moving.id); home.setGhost(null); home.sync(); after(); return homeHud() }
  if (a === 'ok' && g) homeDrop();
});

// ---------- 🏖️ ชายหาด (ผู้ออกแบบ 7 ธ.ค.): เดินบนหาด · แตะเรือ = ไอคอนผจญภัย · 🔨 ซ่อมท่าน้ำ → ได้เบ็ด · ซ่อมกระท่อม → 🪱 ร้านเหยื่อ + 🎣 อัปเบ็ด · ยืนริมน้ำ = 🎣 ตกปลา (รอ → ได้ปลา) ----------
/* 🏝️ v0.51 ท่าน้ำ เรือ กระท่อม เหมือง อยู่บนหาดรอบเกาะฟาร์ม (ผู้ออกแบบ 8 ธ.ค. · เลิกใช้ฉากหาดแยก + ปุ่มเมนูล่าง) · แตะ = ไอคอนกลมเหนือของ (gate menu เดียวกับของในฟาร์ม · gateId 'L:<id>') */
const LAND_BTN = {
  boat: () => [{ ic: '🗺️', t: 'ผจญภัย', go: () => nav('adv') }, { ic: '🌍', t: 'แผนที่โลก', go: () => S.boat ? openWorld() : boatIntro() }],
  pier: () => BEL.isFixed(S, 'pier') ? [{ ic: '🎣', t: 'ส่งน้อง', go: () => wbPop('fish') }, { ic: '📖', t: 'สมุดปลา', go: bookPop }] : [{ ic: '🔨', t: 'ซ่อม', go: () => bfixPop('pier') }],
  hut: () => !BEL.isFixed(S, 'pier') ? (toast('🔨 ซ่อมท่าน้ำก่อน'), []) : BEL.isFixed(S, 'hut') ? [{ ic: '🎣', t: 'ท่าน้ำ', go: () => wbPop('fish') }, { ic: '📖', t: 'สมุดปลา', go: bookPop }] : [{ ic: '🔨', t: 'ซ่อม', go: () => bfixPop('hut') }],
  mine: () => MN.isOpen(S) ? [{ ic: '⛏️', t: 'เหมือง', go: () => wbPop('mine') }] : (toast(`⛏️ หินถล่มปิดทาง · เหมืองเปิดที่ชาวสวน Lv ${MINE.lv}`), []),
};
function onLand(id) { wk.by = null; const k = 'L:' + id; if (gateId === k) return gateHide(); gateHide();
  if (id !== 'mine') { S.stat.beach = (S.stat.beach || 0) + 1; BEL.ensure(S).seen = 1 } /* เควส 'beach' = แตะของริมหาด */
  const btns = LAND_BTN[id] ? LAND_BTN[id]() : []; if (!btns.length) return; gateId = k; gateT = 6; omenu(btns) }
/* 🔨 ซ่อม */
function bfixPop(id) {
  const f = BFIX[id], c = BEL.canFix(S, id), have = Object.entries(f.cost).map(([k, v]) => { const n = S.inv[k] || 0; return `<span class="${n >= v ? '' : 'bad'}">${ITEMS[k].ic} ${fmt(n)}/${fmt(v)}</span>` }).join(' · ');
  pop(`<h2>🔨 ซ่อม${f.name}</h2><div style="font-size:44px;text-align:center">${f.ic}</div><div class="s" style="text-align:center">${f.gives}</div><div class="s bcost" style="text-align:center;margin-top:8px;font-weight:800">${have}</div>
    <div class="btn big ${c.ok ? '' : 'off'}" data-bfix style="margin-top:10px">🔨 ซ่อมเลย</div><div class="wfx" data-x>✕</div>`, e => {
    if (!e.target.closest('[data-bfix]')) return; if (!BEL.repair(S, id)) return toast(c.why || 'ของไม่พอ'); close(); after(); view.sync(); toast(`✨ ซ่อม${f.name}แล้ว! ${f.gives}`); if (id === 'pier') setTimeout(() => wbPop('fish'), 600) });
}
/* 📖 สมุดปลา: จับได้ = เห็นชื่อ จำนวน เกรดดีสุด · ยังไม่เคย = ❔ · จับครั้งแรก = 💎 */
function bookPop() {
  const b = BEL.ensure(S), bk = b.book || {}, best = b.best || {}, all = Object.entries(FISH);
  const cells = all.map(([k, f]) => { const n = bk[k] || 0, rc = f.junk ? '#8a7a6a' : rarCol(f.rar), q = best[k] || 0;
    return `<div class="cell" style="border:3px solid ${n ? rc : '#d8ccb4'};${n ? '' : 'opacity:.55'}">${q ? `<i class="qb">${QUAL[q].ic}</i>` : ''}<span>${n ? f.ic : '❔'}</span><b>${n ? '×' + fmt(n) : ''}</b><small>${n ? f.name : '???'}<br><em style="font-style:normal;color:${rc};font-weight:800">${f.junk ? 'ของแปลก' : f.rar + (n ? '' : ` · 💎${BOOK_GEM[f.rar]}`)}</em></small></div>` }).join('');
  pop(`<h2>📖 สมุดปลา</h2><div class="s" style="text-align:center">จับได้ ${BEL.bookN(S)}/${all.filter(([, f]) => !f.junk).length} ชนิด · ปลาชนิดใหม่ = 💎</div><div class="grid" style="margin-top:6px">${cells}</div><div class="wfx" data-x>✕</div>`);
}
// ---------- วนลูป ----------
let last = performance.now(), saveT = 3, hudT = 0;
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (mode !== 'game') { if (gateEl) gateHide(); for (const id in tmrEl) { tmrEl[id].remove(); delete tmrEl[id] } }
  qArrowTick(); tutTick(); if ((qbar.t = (qbar.t || 0) + dt) > .25) { qbar.t = 0; qbar() } /* 🎒 แถบด่วนตามหน้าจอ */
  if (mode === 'battle' && bv) { bv.update(dt); bv.render(); batTick(dt) }
  else if (mode === 'island' && iv) { if (!modal.classList.contains('on')) iv.update(dt); iv.render(); if ((hudT -= dt) <= 0) { hudT = .5; islHud() } }
  else if (mode === 'explore' && ex) { if (run && !run.over && !modal.classList.contains('on')) { exTick(dt); if ((hudT -= dt) <= 0) { hudT = .25; exHud() } } ex.render() }
  else if (mode === 'home' && home) { home.update(dt); home.render(); if ((saveT -= dt) <= 0) { saveT = 5; save(S) } }
  else if (mode === 'boat' && bs) { bs.update(dt); bs.render() }
  else if (mode === 'game' && view) { view.update(dt); view.render(); gateTick(dt); tmrTick(); wkTick(dt); if ((hudT -= dt) <= 0) { hudT = .5; hud() } if ((saveT -= dt) <= 0) { saveT = 5; if (F.regrow(S)) view.sync(); save(S) } }
  else if (mini) mini.render(dt);
}
/* หมุนจอ (ผู้ออกแบบ 6 ธ.ค.): iOS ปรับขนาดช้ากว่า event + หน้าเลื่อนค้าง → ตำแหน่งแตะเพี้ยน · ดึงหน้ากลับ 0,0 แล้วคำนวณขนาดซ้ำหลายจังหวะ */
let rzT = [];
function relayout() { rzT.forEach(clearTimeout); rzT = [0, 120, 350, 800].map(t => setTimeout(() => { if (scrollX || scrollY) scrollTo(0, 0); document.documentElement.scrollTop = document.body.scrollTop = 0; resize() }, t)) }
addEventListener('resize', relayout); addEventListener('orientationchange', relayout); window.visualViewport && visualViewport.addEventListener('resize', relayout);
addEventListener('scroll', () => { if (scrollX || scrollY) scrollTo(0, 0) });
document.addEventListener('visibilitychange', () => { if (document.hidden && S && (mode === 'game' || mode === 'home' || mode === 'explore' || mode === 'island' || mode === 'beach' || mode === 'mine')) { if (isl) IL.savePos(S, isl.kid, iv.pos); save(S); pushNow() } });
addEventListener('pagehide', () => { if (S && mode === 'game') save(S) });
/* ---------- 🎒 เป้ + แถบด่วน (ผู้ออกแบบ 8 ธ.ค.) ----------
   แถบด่วน = 10 ช่องแรกล่างจอ (v0.46: เหมือง · หาด · เกาะ · ในฟาร์มซ่อน → 🗄️ คลัง แท็บ 🎒 เป้) · ⤢ = เป้เต็ม (แตะ 2 ช่อง = สลับ/รวมกอง) · ในฟาร์มย้ายเข้าคลังได้ */
const itOf = k => ITEMS[k] || FOODS[k] || null;
const slotH = q => { if (!q) return ''; const it = itOf(q.k) || { ic: '❔' }; return `<b>${it.ic}</b>${it.q ? `<i class="qd q${it.q}">${QUAL[it.q].ic}</i>` : ''}<small>${q.n > 1 ? fmt(q.n) : ''}</small>` };
/* ✋ แตะช่องแถบด่วน = บนเกาะ อาหาร → ป้อนน้อง · อื่นๆ = เปิดเป้ที่ช่องนั้น */
function qbUse(i) { const q = BG.ensure(S).sl[i]; if (!q) return bagFull(-1);
  return bagFull(i) } /* v0.49 ไม่มีพลังงาน: อาหาร = ป้อนน้องบนเกาะ */
/* 🍲 แถบด่วนบนเกาะ: แตะอาหาร → เลือกน้องที่จะป้อน (เลือดเต็ม = แตะไม่ได้) · ป้อนแล้วอยู่หน้าเดิม ป้อนต่อได้ */
function healPick(i) { const q = BG.ensure(S).sl[i], team = teamPets(); if (!q || !HEAL_FOOD[q.k] || !team.length) return close(); const f = FOODS[q.k];
  pop(`<h2>${f.ic} ป้อน${f.name}ให้ใคร?</h2><div class="s" style="text-align:center;margin-bottom:6px">ฟื้นเลือด +${Math.round(HEAL_FOOD[q.k] * 100)}% ❤️ · ในเป้ ×${q.n}</div>
    <div class="list">${team.map(p => { const h = IL.hp(S, p.id); return `<div class="row tap ${h >= 1 ? 'off' : ''}" data-hp="${p.id}"><span class="ic">${pic(p.sp, 30)}</span><div style="flex:1"><b>${SPECIES[p.sp].name} Lv ${p.lv}</b>
      <div class="bbar"><span>HP</span><i class="hp"><i style="width:${h * 100}%;background:${hpCol(h)}"></i></i><span>${Math.round(h * 100)}%</span></div></div>${h >= 1 ? '<span class="s">เต็ม</span>' : h <= 0 ? '<span class="s">หมดแรง</span>' : ''}</div>` }).join('')}</div>
    <div class="wfx" data-x>✕</div>`, e => { const a = e.target.closest('[data-hp]'); if (!a) return; const id = +a.dataset.hp || a.dataset.hp;
      if (IL.hp(S, id) >= 1) return toast('❤️ เลือดเต็มแล้ว'); const r = IL.healBag(S, [id], i); if (!r || r.why) return;
      const p = team.find(x => x.id === id); toast(`${f.ic} ${SPECIES[p.sp].name} ❤️ ${Math.round(r.hp * 100)}%`); save(S); after(); if (isl) islHud(); BG.ensure(S).sl[i] && BG.ensure(S).sl[i].k === r.k ? healPick(i) : close() }) }
/* 🍲 อาหารในยุ้ง → ใส่เป้ (ไว้กินในเหมือง/นอกฟาร์ม) */
function foodBagPop(k) { const f = FOODS[k], have = (S.food || {})[k] || 0; if (!have) return;
  pop(`<h2>🎒 ใส่${f.name}ลงเป้</h2><div style="text-align:center;font-size:40px">${f.ic}</div><div class="s" style="text-align:center">มีในคลัง ${fmt(have)} · ในเป้ ${fmt(BG.count(S, k))}<br>แตะอาหารบนแถบด่วน = กินทันที</div>
    <div style="display:flex;gap:6px;margin-top:10px">${[1, 5, 10].filter(n => n < have).map(n => `<div class="btn sec" data-fb="${n}" style="flex:1">+${n}</div>`).join('')}</div><div class="btn gold" data-fb="${have}" style="margin-top:6px">ใส่ทั้งหมด (${fmt(have)})</div>
    <div class="wfx" data-x>✕</div>`, e => { const b = e.target.closest('[data-fb]'); if (!b) return; const g = BG.fromStore(S, k, +b.dataset.fb); if (!g) return toast('🎒 เป้เต็ม'); toast(`🎒 ใส่เป้ ${g}${f.ic}`); after(); foodBagPop(k) }) }
const QB_MODES = ['island']; /* v0.46: เป้ = แถบด่วน ใช้นอกฟาร์มเท่านั้น */
modal.addEventListener('click', e => { const f = e.target.closest('[data-fbag]'); if (f) foodBagPop(f.dataset.fbag) });
function qbar() {
  if (S && mode === 'game' && QB_MODES.includes(qbar.pm) && BG.used(S)) toast('🎒 กลับถึงฟาร์ม · มีของในเป้ · เปิดเป้แล้วกด ⇩ เทเข้าคลัง'); qbar.pm = mode; /* v0.46 */
  let el = $('qbar'); if (!el) { el = document.createElement('div'); el.id = 'qbar'; document.body.appendChild(el); el.addEventListener('pointerdown', e => e.stopPropagation());
    el.addEventListener('click', e => { const t = e.target.closest('[data-qb]'); if (!t) return; const a = t.dataset.qb; if (a === 'hide') { BG.ensure(S).hide = 1; save(S); return qbar() } if (a === 'show') { BG.ensure(S).hide = 0; save(S); return qbar() } a === 'all' ? bagFull(-1) : qbUse(+a) }) }
  const on = S && QB_MODES.includes(mode) && !build && !lay && !(mode === 'game' && $('nav').style.display === 'none'); el.className = on ? 'on m-' + mode : ''; document.body.classList.toggle('qbOn', !!on && !(mode === 'game' && BG.ensure(S).hide));
  if (!on) return; const b = BG.ensure(S);
  if (mode === 'game' && b.hide) { const h = `<div class="qTab" data-qb="show">🎒${BG.used(S) ? `<i>${BG.used(S)}</i>` : ''}</div>`; if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h } return }
  const h = `<div class="qTop"><div class="qBt" data-qb="all"><small>เป้ ${BG.used(S)}/${b.n} ▴</small></div>${mode === 'game' ? '<div class="qBt sm" data-qb="hide">▾</div>' : ''}</div><div class="qSl">${b.sl.slice(0, BG.BAG.quick).map((q, i) => `<div class="qs${q ? '' : ' e'}" data-qb="${i}">${slotH(q)}</div>`).join('')}</div>`;
  if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h }
}
let bagSel = -1, bagDrop = -1, bagCat = 'all'; /* 🗑️ แตะ 2 ครั้ง = ทิ้งทั้งกอง (ผู้ออกแบบ 8 ธ.ค.) */
function bagFull(sel = -1) {
  const b = BG.ensure(S), farm = mode === 'game', nx = BG.nextUp(S); if (sel !== bagSel) bagDrop = -1; bagSel = sel;
  const q = b.sl[bagSel], it = q && itOf(q.k);
  if (bagCat !== 'all' && !BG.catN(S, bagCat)) bagCat = 'all'; const showI = x => bagCat === 'all' || (x && BG.catOf(x.k) === bagCat);
  const cats = `<div class="bcats">${BG.CATS.map(([c, ic, t]) => { const n = BG.catN(S, c); return c !== 'all' && !n ? '' : `<div class="${bagCat === c ? 'on' : ''}" data-bc="${c}">${ic} ${t}${c === 'all' ? '' : ` <small>${n}</small>`}</div>` }).join('')}</div>`;
  const grid = `<div class="bgrid">${b.sl.map((x, i) => showI(x) ? `<div class="qs${x ? '' : ' e'}${i === bagSel ? ' sel' : ''}${i < BG.BAG.quick ? ' qk' : ''}" data-bs="${i}">${slotH(x)}</div>` : '').join('')}</div>`;
  const info = q ? `<div class="wrow" style="margin-top:8px"><b class="wic">${it ? it.ic : '❔'}</b><div style="flex:1;text-align:left"><b>${it ? it.name : q.k}${qTag(q.k)}</b><div class="s">${fmt(q.n)} ชิ้น · แตะช่องอื่นเพื่อสลับ/รวมกอง</div></div>${mode === 'island' && HEAL_FOOD[q.k] ? '<div class="btn" data-buse style="flex:none">ป้อน</div>' : ''}${BG.sellable(q.k) ? '<div class="btn gold" data-bsell style="flex:none">🪙 ขาย</div>' : ''}<div class="btn ${bagDrop === bagSel ? 'red' : 'sec'}" data-bdrop style="flex:none">${bagDrop === bagSel ? 'ทิ้งเลย?' : '🗑️'}</div>${farm ? `<div class="btn gold" data-bin style="flex:none">เข้าคลัง</div>` : ''}</div>` : `<div class="s" style="text-align:center;margin-top:8px">แตะช่องเพื่อเลือก · 10 ช่องแรก (ขอบเขียว) = แถบด่วน</div>`;
  const acts = farm ? `<div style="display:flex;gap:6px;margin-top:8px"><div class="btn ${b.sl.some(x => x && BG.inStore(S, x.k)) ? 'gold' : 'off'}" data-bstack style="flex:3">⇩ เทเข้าคลัง</div><div class="btn ${BG.used(S) ? 'sec' : 'off'}" data-bdump style="flex:2">เททั้งหมด</div></div>` : `<div class="s" style="text-align:center;margin-top:8px">กลับฟาร์มเพื่อย้ายของเข้า 🏚️ โรงครัว / 🏭 คลัง</div>`;
  const adv = Object.entries(IITEMS).filter(([id]) => (IL.items(S)[id] || 0) > 0), advH = adv.length ? `<div class="s" style="margin:8px 2px 4px;text-align:left">🧰 ของผจญภัย (ไม่กินช่อง · ใช้เปิดทางบนเกาะ)</div><div class="grid">${adv.map(([id, x]) => `<div class="cell"><span>${x.ic}</span><b>${x.t}</b><small>${IL.items(S)[id] > 1 ? '×' + IL.items(S)[id] : x.tool ? '🔧 ใช้ซ้ำได้' : ''}</small></div>`).join('')}</div>` : '';
  const up = nx ? `<div class="wrow" style="margin-top:8px"><b class="wic">🎒</b><div style="flex:1;text-align:left"><b>ขยายเป้เป็น ${nx.n} ช่อง</b><div class="s">🪙${fmt(nx.coin)}</div></div><div class="btn ${(S.inv.coin || 0) >= nx.coin ? 'gold' : 'off'}" data-bup>ขยาย</div></div>` : '';
  pop(`<h2>🎒 เป้ <small class="s">${BG.used(S)}/${b.n} ช่อง</small></h2>${cats}${grid}${info}${acts}${advH}${up}${farm ? '<div class="btn big sec" data-bback style="margin-top:8px">↩ กลับ 🗄️ คลัง</div>' : ''}<div class="wfx" data-x>✕</div>`, e => {
    const bc = e.target.closest('[data-bc]'); if (bc) { bagCat = bc.dataset.bc; return bagFull(-1) }
    const c = e.target.closest('[data-bs]'); if (c) { const i = +c.dataset.bs; if (bagSel >= 0 && bagSel !== i && b.sl[bagSel]) { BG.swap(S, bagSel, i); after(); return bagFull(-1) } return bagFull(b.sl[i] && bagSel !== i ? i : -1) }
    if (e.target.closest('[data-bback]')) return bagPop();
    if (e.target.closest('[data-bstack]')) { stackToast(BG.stack(S)); after(); return bagFull(-1) }
    if (e.target.closest('[data-buse]')) { qbUse(bagSel); return modal.classList.contains('on') && bagFull(b.sl[bagSel] ? bagSel : -1) }
    if (e.target.closest('[data-bdrop]')) { if (bagDrop !== bagSel) { bagDrop = bagSel; return bagFull(bagSel) } const d = BG.drop(S, bagSel); bagDrop = -1; if (d) toast(`🗑️ ทิ้ง${it ? it.name : ''} ${fmt(d.n)} ชิ้น`); after(); return bagFull(-1) }
    if (e.target.closest('[data-bsell]')) return bagSellPop(bagSel);
    if (e.target.closest('[data-bin]')) { const n = BG.toStore(S, bagSel); if (!n) { fullToast(F.binOf(q.k)); return } toast(`🗄️ เข้าคลัง +${fmt(n)}${it ? it.ic : ''}`); after(); return bagFull(b.sl[bagSel] ? bagSel : -1) }
    if (e.target.closest('[data-bdump]')) { const r = BG.dump(S); if (!r.moved) return toast('คลังเต็ม · ขยายหรือขายของในคลังก่อน'); toast(`🗄️ เข้าคลัง ${fmt(r.moved)} ชิ้น${r.left ? ` · เหลือในเป้ ${fmt(r.left)} (คลังเต็ม)` : ''}`); after(); return bagFull(-1) }
    if (e.target.closest('[data-bup]')) { if (!BG.upgrade(S)) return toast(`🪙 ไม่พอ (ใช้ ${fmt(nx.coin)})`); toast(`🎒 เป้ ${BG.ensure(S).n} ช่องแล้ว!`); after(); return bagFull(-1) }
  });
}
window.__kfGo = (r, n = 1) => { modal.querySelector(`[data-pr="${r}"]`).click(); for (let i = 1; i < n; i++) { const pm = modal.querySelector('[data-pm="1"]'); if (pm) pm.click() } { const g = modal.querySelector('[data-pgo]'); if (g) g.click(); else toast('ทำทีละงาน · รอให้เสร็จแล้วเก็บก่อน') } }; /* เทสต์: เลือก n แล้วกด ทำ */
// ---------- 🎓 v0.61 สอนเล่น (ผู้ออกแบบ 8 ธ.ค.): หลังเลือกน้องตัวแรก → ผจญภัย จับภูต สู้ (สกิล · โล่) → ฟาร์ม สร้าง ส่งน้องทำงาน → ไข่ → โรงไม้ → หม้อยักษ์ → เล่นเอง ----------
/* S.tut = { s: ขั้น, f: {sk, sh}, ep: id น้องจากไข่ } · ไม่มี S.tut = ไม่สอน (เซฟเก่า) · ข้ามได้ (ได้ของครบ) · ขั้นที่ต้องรอเวลา = เร่งให้เสร็จทันที · ภูตในสอนเล่นจับได้แน่ */
const TUT_W = [7, 34]; /* 🥕 แครอทจิ๊บ · 🪨 ดินปั้นป๊อก (ภูตป่าเกาะ 1 ระดับ B) */
const tEl = sel => { const e = document.querySelector(sel); if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return r.width ? { r } : null };
const mOn = () => modal.classList.contains('on'), hOn = () => $('hatch').classList.contains('on');
const tObj = (k, w) => S.objs.find(o => o.k === k && !o.wild === !w), tSite = k => { const o = tObj(k); return o && JB.siteOfObj(o) }, tPet = k => { const s2 = tSite(k); return s2 && JB.pets(S, s2)[0] };
const tNav = t => { if (mode !== 'game' || hOn()) return null; if (mOn()) return tEl('#modal [data-x]') || tEl('#modal [data-jb]'); if (build) return t === 'build' ? null : tEl('[data-back]'); return $('nav').classList.contains('hide') ? tEl('#nav [data-tog]') : tEl(`#nav [data-tab="${t}"]`) };
const tShop = (cat, sel) => () => { if (mode !== 'game' || hOn()) return null; if (view.ghost) return tEl('#ghostBar [data-g="ok"]'); if (!build) return tNav('build'); return bcat !== cat ? tEl(`#buildBar [data-cat="${cat}"]`) : tEl('#buildBar ' + sel) };
const tWorld = k => { if (mode !== 'game' || build || mOn() || hOn() || view.ghost) return null; const o = tObj(k) || tObj(k, 1); if (!o) return null; const [x, z] = view.nodePos(o), [sx, sy] = view.toScreen(x, k === 'field' ? .1 : 1.3, z), r = $('ov').getBoundingClientRect(); if (sx < 40 || sx > r.width - 40 || sy < 150 || sy > r.height - 220) view.lookAt(x, z); /* นอกจอ = เลื่อนกล้องไปหา */ return { x: sx + r.left, y: sy + r.top } };
const tMob = id => { if (mOn()) return tEl('#modal [data-x]'); if (mode !== 'island' || !iv) return null; const m = iv.mobs().find(q => q.id === id); if (!m) return null; const [x, y] = iv.scr(m.x, 1.3, m.z); return { x, y } };
const tHome = () => mode === 'island' && !mOn() ? (tEl('#islHud [data-ih="home"]') || tEl('#islHud [data-ih="tog"]')) : null;
const tPick = (k, pid) => () => tEl(`#modal [data-jp="${pid}"]`) || tEl('#modal [data-pswap]') || tEl('#modal [data-jadd]') || tNavBack() || tWorld(k);
const tNavBack = () => mode === 'game' && build && !mOn() ? tEl('[data-back]') : null;
const tCatch = () => tEl('#modal .btn[data-stop]') || tEl('#modal [data-cg]:not(.off)') || tEl('#modal [data-cg]');
const tId = () => S && S.tut && TUT[S.tut.s] ? TUT[S.tut.s].id : null;
function tGive(c) { const add = {}; for (const [k, v] of Object.entries(c || {})) { const d = v - (S.inv[k] || 0); if (d > 0) { S.inv[k] = (S.inv[k] || 0) + d; add[k] = d } } if (Object.keys(add).length) { toast('🎁 ได้ของ ' + cost(add)); after() } }
function tFast(k, u) { const o = tObj(k), j = o && o.q && o.q[0]; if (!j) return; const per = CR.RECIPES[j.r].sec * 1000 / (j.sp || 1), T = per * u + 500; if (j.st != null) j.st -= T; if (j.end) j.end -= T; after() }
const TUT = [
  { id: 'adv', t: '🗺️ ไปผจญภัยหาน้องภูตกัน! แตะ 🗺️ ผจญภัย', tg: () => tNav('adv'), ok: () => mode === 'island' },
  { id: 'w1', t: '🥕 เจอภูตป่าแล้ว! แตะพื้นเดินเข้าไปหามัน', tg: () => tMob('t1'), ok: () => !!bat && bctx.mob === 't1' },
  { id: 'skill', t: () => bat && BL.ready(BL.active(bat, 'a'), 0) ? '💥 เกจเต็มแล้ว! แตะ สกิล ปล่อยท่าไม้ตาย' : '⚔️ น้องตีเองอัตโนมัติ · ตีครบแล้วเกจ 💥 จะเต็ม', tg: () => bat && BL.ready(BL.active(bat, 'a'), 0) ? tEl('#batHud [data-sk="0"]') : null, ok: () => S.tut.f.sk },
  { id: 'catch', t: () => mode === 'battle' ? '⚔️ เยี่ยม! สู้ต่อให้ชนะ' : tEl('#modal .btn[data-stop]') ? '🎯 แตะ หยุด! ให้เข็มอยู่ในแถบทอง/เขียว' : '🃏 ชนะแล้ว! แตะ จับ ด้วยการ์ด', tg: tCatch, ok: () => PL.has(S, TUT_W[0]) },
  { id: 'm1', t: '👾 ได้น้องใหม่! ผจญภัยต่อ มีมอนสเตอร์ข้างหน้า', go: () => { if (isl && iv && isl.kid === 'k1') { isl.mobs = tutMobs('k1', iv.pos).filter(m => !isl.dead.has(m.id)); iv.setMobs(isl.mobs); iv.fogSync() } }, tg: () => tEl('#modal [data-x]') || tMob('t2'), ok: () => !!bat && bctx.mob === 't2' },
  { id: 'shield', t: () => bat && BL.shieldReady(bat) ? '🛡️ ศัตรูจะใช้สกิล! แตะ โล่ กันไว้' : '🛡️ น้องตีครบ 4 ครั้ง = โล่พร้อมใช้', tg: () => bat && BL.shieldReady(bat) ? tEl('#batHud [data-bt="shield"]') : null, ok: () => S.tut.f.sh },
  { id: 'home', t: () => mode === 'battle' ? '🏆 สู้ต่อให้ชนะ!' : '🏆 ชนะได้เหรียญ! กลับฟาร์มไปใช้เงินกัน · แตะ 🏡 ฟาร์ม', tg: () => tEl('#modal [data-x]') || tHome(), ok: () => mode === 'game' },
  { id: 'field', t: () => mOn() ? '🪓 แตะ ถางเถาวัลย์' : '🌿 แปลงผักถูกเถาวัลย์คลุมอยู่ · แตะแปลงผัก แล้วถาง', go: () => tGive(F.costOf('field', 'coin')), tg: () => tEl('#modal [data-wclear]') || (mOn() ? tEl('#modal [data-x]') : null) || tNavBack() || tWorld('field'), ok: () => !!tObj('field') },
  { id: 'fpet', t: () => `🐾 ส่ง${SPECIES[TUT_W[0]].name}ไปช่วยปลูก · แตะแปลงผัก → แตะวง ＋ → เลือกน้อง`, tg: () => tPick('field', (S.pets.find(p => p.sp === TUT_W[0]) || {}).id)(), ok: () => (tPet('field') || {}).sp === TUT_W[0] },
  { id: 'plant', t: '🥕 เลือกผัก แล้วแตะ ปลูก', tg: () => tEl('#modal [data-pgo]') || tNavBack() || tWorld('field'), ok: () => !!(tObj('field').q || [])[0] },
  { id: 'harv', t: '✨ สอนเล่นเร่งเวลาให้ ผักโตแล้ว! แตะ เก็บ', go: () => tFast('field', 9), tg: () => tEl('#modal [data-pget]') || tWorld('field'), ok: () => Object.keys(CROPS).some(k => S.inv[k] > 0) },
  { id: 'adv2', t: '🗺️ ผจญภัยอีกรอบ! ไปหาภูตตัวที่ 2', tg: () => tNav('adv'), ok: () => mode === 'island' },
  { id: 'w2', t: () => tCatch() ? '🃏 จับเลย!' : `🪨 ${SPECIES[TUT_W[1]].name}โผล่มา! เดินไปสู้แล้วจับ`, tg: () => tCatch() || tMob('t3'), ok: () => PL.has(S, TUT_W[1]) },
  { id: 'home2', t: '🏡 จับได้แล้ว! กลับฟาร์ม', tg: () => tEl('#modal [data-x]') || tHome(), ok: () => mode === 'game' },
  { id: 'cb', t: () => mOn() ? '🪓 แตะ ถางเถาวัลย์' : '🃏 โต๊ะทำการ์ด (ทำการ์ดไว้จับภูต) ยังรกอยู่ · แตะแล้วถาง', go: () => tGive(F.costOf('cardbench', 'coin')), tg: () => tEl('#modal [data-wclear]') || (mOn() ? tEl('#modal [data-x]') : null) || tNavBack() || tWorld('cardbench'), ok: () => !!tObj('cardbench') },
  { id: 'cbpet', t: () => `🐾 ส่ง${SPECIES[TUT_W[1]].name}ไปทำการ์ด · แตะโต๊ะทำการ์ด → วง ＋`, tg: () => tPick('cardbench', (S.pets.find(p => p.sp === TUT_W[1]) || {}).id)(), ok: () => (tPet('cardbench') || {}).sp === TUT_W[1] },
  { id: 'egg', t: '🥚 สุ่มน้องจากไข่ · 🛒 ร้าน → 🥚 ไข่ → เปิด', go: () => tGive(EGGS.egg.gem ? { gem: EGGS.egg.gem } : {}), tg: tShop('egg', '[data-e1="egg"]'), ok: () => (S.stat.egg || 0) >= 1 },
  { id: 'back', t: () => hOn() ? '🎉 ได้น้องใหม่! แตะ เยี่ยม!' : '🏡 กลับฟาร์ม · แตะ ◀ กลับ', tg: () => hOn() ? tEl('#hOk') : tNavBack(), ok: () => mode === 'game' && !build && !hOn() },
  { id: 'mill', t: () => mOn() ? '🪓 แตะ ถางเถาวัลย์' : '🪵 โรงผลิตไม้ยังรกอยู่ · แตะแล้วถาง', go: () => tGive(F.costOf('mill', 'coin')), tg: () => tEl('#modal [data-wclear]') || (mOn() ? tEl('#modal [data-x]') : null) || tNavBack() || tWorld('mill'), ok: () => !!tObj('mill') },
  { id: 'mpet', t: () => `🐾 ส่ง${(S.pets.find(p => p.id === tEp()) || {}).sp != null ? SPECIES[S.pets.find(p => p.id === tEp()).sp].name : 'น้องตัวใหม่'}ไปตัดไม้ · แตะโรงไม้ → วง ＋`, tg: () => tPick('mill', tEp())(), ok: () => (tPet('mill') || {}).id === tEp() },
  { id: 'mgo', t: '▶ แตะ เริ่มตัดไม้', tg: () => tEl('#modal [data-pgo]') || tWorld('mill'), ok: () => !!(tObj('mill').q || [])[0] },
  { id: 'mget', t: '🪵 เร่งเวลาให้แล้ว ได้ไม้! แตะ เก็บ', go: () => { S.tut.w0 = S.inv.wood || 0; tFast('mill', 5) }, tg: () => tEl('#modal [data-pget]') || tWorld('mill'), ok: () => (S.inv.wood || 0) > S.tut.w0 },
  { id: 'pot', t: () => mOn() ? '🪓 แตะ ถางเถาวัลย์' : '🍲 หม้อยักษ์ (ต้มอาหารให้น้องที่ทำงาน) ยังรกอยู่ · แตะแล้วถาง', go: () => tGive(F.costOf('granary', 'coin')), tg: () => tEl('#modal [data-wclear]') || (mOn() ? tEl('#modal [data-x]') : null) || tNavBack() || tWorld('granary'), ok: () => !!tObj('granary') },
  { id: 'cook', t: () => mOn() ? '🍲 แตะ ＋ เลือกผัก → ทำอาหาร' : '🍲 แตะหม้อยักษ์', tg: () => tEl('#modal [data-pgo]:not(.off)') || tEl('#modal [data-pk]') || tEl('#modal [data-padd]') || (mOn() ? tEl('#modal [data-x]') : null) || tEl('.omenu [data-ob="0"]') || tNavBack() || tWorld('granary'), ok: () => !!S.pot },
  { id: 'egg2', t: '🎁 แถมไข่ฟรีอีกใบ! ได้น้องไว้เข้าทีมสู้ · 🛒 ร้าน → 🥚 ไข่ → เปิด', go: () => tGive(EGGS.egg.gem ? { gem: EGGS.egg.gem } : {}), tg: tShop('egg', '[data-e1="egg"]'), ok: () => (S.stat.egg || 0) >= 2 },
  { id: 'back2', t: () => hOn() ? '🎉 ได้น้องใหม่! แตะ เยี่ยม!' : '🏡 กลับฟาร์ม · แตะ ◀ กลับ', tg: () => hOn() ? tEl('#hOk') : tNavBack(), ok: () => mode === 'game' && !build && !hOn() },
  { id: 'team', t: () => tEl(`#modal [data-tin="${tEp()}"]`) ? '＋ แตะน้องตัวใหม่ เข้าทีม · ทีมสู้ได้ 3 ตัว (น้องในทีมไม่ไปทำงานในฟาร์ม)' : tEl('#modal [data-pteam]') ? '⚔️ แตะ จัดทีม' : '⚔️ จัดทีมสู้ · แตะ 🐾 สัตว์', tg: () => tEl(`#modal [data-tin="${tEp()}"]`) || tEl('#modal [data-pteam]') || tNav('pets'), ok: () => S.team.includes(tEp()) },
];
const tEp = () => S.tut.ep || Math.max(...S.pets.map(p => p.id));
const TUT_AT = { field: [-5, 0], granary: [0, 1], cardbench: [4, 1], mill: [-4, 5] }; /* ที่วางเริ่มต้นในสอนเล่น */
const TUT_OPENS = () => [BUILD.field, BUILD.cardbench, BUILD.mill, BUILD.granary];
const TUT_Q = ['boat', 'catch', 'plot', 'mill', 'staff', 'cardbench', 'egg', 'cook']; /* เควสที่สอนแล้ว → ทำเครื่องหมายเสร็จ (ไม่ซ้ำ) */
/* ฟาร์มใหม่: ยังไม่มีแปลง/หม้อ (สอนสร้างเอง) */
function tutNew() { if (window.__kfNoTut) return; if (COZY) { S.tut = { s: 0, f: {} }; for (const o of S.objs) if (o.k === 'field') o.wild = 1; return setTimeout(() => S.tut && tutSkip(), 300) } /* 🌸 cozy ยังไม่มีสอนเล่น (สอนเดิมมีต่อสู้) → ข้ามให้ */ /* เทสต์ระบบอื่น */ S.tut = { s: 0, f: {} }; for (const o of S.objs) if (o.k === 'field') o.wild = 1 } /* v0.70 ที่ทำงานวางรอแบบรกอยู่แล้ว · สอนถาง (แปลงแรกด้วย) */
/* ภูตในสอนเล่น: รอบแรก = ภูต 1 + มอนสเตอร์ · รอบสอง = ภูต 2 ใกล้ตัว */
function tutMobs(kid, pos) { const i = S.tut.s, at = id => TUT.findIndex(q => q.id === id), sk = IL.mobSpots(kid)[0];
  const mk = (id, x, z, wild) => { IL.reveal(S, kid, x, z, 2.5); return wild != null ? { id, x, z, n: 1, k: 'pet', lv: 1, tier: 0, wild } : { id, x, z, n: 1, k: sk.k, lv: 1, tier: 0 } };
  if (kid === 'k1' && i <= at('shield')) return [...PL.has(S, TUT_W[0]) ? [] : [mk('t1', -9.5, 10.2, TUT_W[0])], ...i >= at('m1') ? [mk('t2', -9, 7.2)] : []]; /* มอนสเตอร์โผล่หลังจับภูตแล้ว */
  if (i >= at('adv2') && i <= at('w2') && !PL.has(S, TUT_W[1])) { /* จุดบนทางเดินโล่ง (เกาะ 1) ที่ห่างตัว 3.6–8 · ไม่มี = ไกลสุด */
    const C = kid === 'k1' ? [[-9.5, 10.2], [-9, 7.5], [-8.5, 6.3], [-10.5, 6]] : [[sk.x, sk.z]], dd = c => Math.hypot(c[0] - pos[0], c[1] - pos[1]);
    const best = C.filter(c => dd(c) >= 3.6 && dd(c) <= 8).sort((a, b) => Math.abs(dd(a) - 5) - Math.abs(dd(b) - 5))[0] || C.sort((a, b) => dd(b) - dd(a))[0];
    return [mk('t3', best[0], best[1], TUT_W[1])] }
  return IL.rollMobs(kid, Math.random, CT.first(S));
}
/* ศัตรูในสอนเล่นอ่อน · ภูตแรกเลือดพอให้ได้ลองสกิล · มอนสเตอร์แรกพอให้ได้ลองโล่ */
function tutBat() { const u = BL.active(bat, 'a'), fo = BL.active(bat, 'f'), d = BL.damage(u, fo, HIT_POW, () => .5).dmg; bat.auto = false;
  for (const f of BL.side(bat, 'f')) f.atk = Math.max(1, f.atk * .25);
  const m = bctx.mob === 't1' ? u.skills[0].need + 1.6 : bctx.mob === 't2' ? SHIELD_NEED + 2.6 : 0; if (m) fo.max = fo.hp = Math.max(fo.hp, Math.round(d * m)) }
const tutHold = () => !!(S.tut && bat && ((tId() === 'skill' && BL.ready(BL.active(bat, 'a'), 0)) || (tId() === 'shield' && BL.shieldReady(bat)))); /* รอผู้เล่นแตะ */
let tutB = null, tutA = null;
function tutTick() {
  if (!S || !S.tut) { if (tutB) { tutB.remove(); tutA.remove(); tutB = tutA = null } F.TUT_OPEN.clear(); return }
  for (const b of TUT_OPENS()) F.TUT_OPEN.add(b);
  if (!S.pets || !S.pets.length || !S.team) return; /* ยังเลือกน้องตัวแรกไม่เสร็จ */
  if (!tutB) { tutB = document.createElement('div'); tutB.id = 'tutB'; tutB.innerHTML = `<b class="tutI">${pic((teamPets()[0] || S.pets[0] || { sp: 0 }).sp, 40)}</b><p></p>`+'<span class="tap tutS">ข้าม ⏭</span>'; tutB.querySelector('.tutS').onclick = tutSkipAsk; document.body.appendChild(tutB);
    tutA = document.createElement('div'); tutA.className = 'qArrow tutA'; tutA.innerHTML = '<i></i>'; document.body.appendChild(tutA) }
  const st = TUT[S.tut.s]; if (!st) return tutEnd();
  if (!S.tut.in) { S.tut.in = 1; st.go && st.go(); save(S) }
  if (st.ok()) { S.tut.s++; S.tut.in = 0; save(S); sfx('quest'); return }
  const show = (['game', 'island', 'battle'].includes(mode) || hOn()) && !(mode === 'island' && iv && iv.cine); tutB.style.display = show ? '' : 'none';
  const txt = typeof st.t === 'function' ? st.t() : st.t, p = tutB.querySelector('p'); if (p._t !== txt) { p._t = txt; p.textContent = txt }
  tutB.classList.toggle('bat', mode === 'battle'); tutB.classList.toggle('mod', mOn());
  const t = show ? st.tg() : null; if (!t) { tutA.style.display = 'none'; return } tutA.style.display = '';
  let x, y, up = false; if (t.r) { x = t.r.left + t.r.width / 2; up = t.r.top < 140; y = up ? t.r.bottom + 2 : t.r.top - 2 } else { x = t.x; y = t.y }
  const B = document.body.getBoundingClientRect(); x -= B.left; y -= B.top; const W = B.width, H = B.height, cx = Math.max(30, Math.min(W - 30, x)), cy = Math.max(70, Math.min(H - 60, y)); let a = up ? 180 : 0; if (!t.r && (cx !== x || cy !== y)) a = Math.atan2(y - cy, x - cx) * 180 / Math.PI - 90;
  tutA.style.left = (t.r ? x : cx) + 'px'; tutA.style.top = (t.r ? y : cy) + 'px'; tutA.style.transform = `rotate(${a}deg)`;
}
function tutEnd(skip) {
  S.qd = S.qd || []; for (const q of TUT_Q) if (!S.qd.includes(q)) S.qd.push(q); delete S.tut; S.tutDone = 1; tutTick(); save(S); after();
  if (!skip) { S.inv.gem = (S.inv.gem || 0) + 20; after(); setTimeout(() => pop(`<h2>🎓 จบสอนเล่นแล้ว!</h2><div style="text-align:center;font-size:40px;margin:6px 0">🎉</div>
    <div class="s" style="text-align:center;line-height:1.6">ทีนี้ผจญภัยเองได้เลย · จับภูตเพิ่มด้วย 🃏 การ์ด · ส่งน้องทำงานที่ฟาร์ม · ทำตาม 📜 เควสด้านบนได้รางวัลเพิ่ม</div>
    <div class="row" style="background:#fff3c8;margin-top:8px"><span class="ic">💎</span><b>รางวัลจบสอนเล่น 💎20</b></div><div class="btn big" data-x style="margin-top:10px">ไปผจญภัย!</div>`), 600) }
}
function tutSkipAsk() { pop(`<h2>⏭ ข้ามสอนเล่น?</h2><div class="s" style="text-align:center;margin:6px 0 12px">ได้ของครบเหมือนเล่นจบ: ภูต 2 ตัว · ไข่ฟรี 2 ใบ · แปลงผัก โต๊ะทำการ์ด โรงไม้ หม้อยักษ์</div>
  <div style="display:flex;gap:8px"><div class="btn big sec" data-x style="flex:1">เล่นต่อ</div><div class="btn big" data-tsk style="flex:1">ข้ามเลย</div></div>`, e => { if (e.target.closest('[data-tsk]')) { close(); tutSkip() } }) }
function tutSkip() {
  for (const sp of TUT_W) if (!PL.has(S, sp)) PL.gain(S, sp, false); const ne = 2 - (S.stat.egg || 0); if (ne > 0) { S.eggs = S.eggs || {}; S.eggs.egg = (S.eggs.egg || 0) + ne }
  for (const k of ['field', 'cardbench', 'mill', 'granary']) if (!tObj(k)) { const o = tObj(k, 1); if (o) delete o.wild; else F.addFree(S, k, k === 'field' ? -5 : 4, k === 'field' ? 0 : 2) }
  tutEnd(true); view.sync(); toast('⏭ ข้ามสอนเล่น · ได้ภูต 2 ตัว 🥚 ไข่ฟรี 2 ใบ และสิ่งก่อสร้างครบ');
}
window.__kf = { wildClear, egEvStart, egEvDue, TUT, tutTick, tutSkip, tutNew, tutId: () => tId(),  petWhy, openSite, v56Mig, potPop, potLogic: POT, potRun, collectAll, fieldPop, fieldMig, AU, coldPop, bagSellPop, gemLogic: GM, gemPop, jewelPick, petInfo, bagLogic: BG, bagFull, qbar, smeltLogic: SM, mineLogic: MN, jobPop, jobLogic: JB, staffAll: () => { const sp = SPECIES.findIndex(q => q.el === 'wind'); S.objs.filter(o => JB.isSt(o.k + ':' + o.id)).forEach(o => { const k = o.k + ':' + o.id; if ((S.jobs || {})[k] && S.jobs[k].pets.length) return; const id = Math.max(0, ...S.pets.map(p => p.id)) + 1; S.pets.push({ id, sp, lv: 1, exp: 0, b: 0, st: 0 }); JB.assign(S, k, id) }) }, catchAsk, albumPop, catchLogic: CT, bookPop, onLand, bfixPop, beachLogic: BEL, boatIntro, get bs() { return bs }, islPicture, islFinale, islHint, feedPop, orderPop, orderLogic: OR, openWorld, expePop, sweepPop, get iv() { return iv }, get isl() { return isl }, islEnter, islLeave, islLogic: IL, islNodePop, islArrive, islFeedPop, islFight, islBagPop, openWorld, wk, wkJobs: () => wkJobs(), onObjTap: o => onObjTap(o), petsPop, petInfo, shardPop, bagPop, sellPop, granaryPop, cookN, wbPop, craftLogic: CR, eggOpen, eggOpen10, achPop, ach: AC, lvUp, ico: ICO, petLogic: PL, get ex() { return ex }, get run() { return run }, exploreLogic: EL, openStages, closeStages, startStage, stageLogic: SL, get bctx() { return bctx }, openLayout, get bat() { return bat }, get bv() { return bv }, battleLogic: BL, get bauto() { return bauto }, enterHome, leaveHome, get home() { return home }, homeLogic: H, openExpand, get user() { return user }, who: getWho, get S() { return S }, get view() { return view }, startGame, nav, logic: F, save: () => save(S), sync: () => view && view.sync() };
icoWatch(); toTitle(); requestAnimationFrame(loop); window.__kfReady = true; $('boot') && $('boot').remove(); /* เอาหน้าโหลดออก */
Cloud.init(onUser).then(ok => { fbReady = ok; drawTitle() });
// 🔄 มีเวอร์ชันใหม่: เช็กตอนกลับเข้าเกม + ทุก 5 นาที · เด้งป๊อปอัปให้กดรีเฟรช (เซฟก่อนโหลดใหม่)
let updShown = false;
async function checkUpdate() {
  if (updShown || location.protocol === 'file:') return;
  try { const t = await (await fetch('src/data/farm.js?u=' + Date.now(), { cache: 'no-store' })).text(), v = (t.match(/VER = '([^']+)'/) || [])[1];
    if (v && v !== VER) showUpdate(v) } catch (e) {}
}
function showUpdate(v) {
  updShown = true; const d = document.createElement('div'); d.id = 'upd';
  d.innerHTML = `<div class="card"><div style="font-size:34px">✨</div><b>มีเวอร์ชันใหม่ v${v}</b><div class="s" style="margin:4px 0 12px">เซฟให้แล้ว · กดเพื่อโหลดเกมใหม่</div><div class="btn" id="updGo">🔄 รีเฟรช</div><div class="s" id="updLater" style="margin-top:10px;text-decoration:underline">ไว้ทีหลัง</div></div>`;
  document.body.appendChild(d);
  d.querySelector('#updGo').onclick = () => { try { if (S && mode === 'game') save(S) } catch (e) {} location.reload() };
  d.querySelector('#updLater').onclick = () => { d.remove(); setTimeout(() => { updShown = false }, 10 * 60e3) };
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate() });
setInterval(() => { if (S && S.jobs && JB.tickAll(S) && mode === 'game' && view.sync) view.sync() }, 5000); /* 🐾 งานน้องผลิตต่อ (กองไม้ในฉาก) */
setInterval(checkUpdate, 5 * 60e3); setTimeout(checkUpdate, 8000);
window.__kf.checkUpdate = checkUpdate; window.__kf.showUpdate = showUpdate;
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});
