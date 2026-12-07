// KEALEE FARM · 🎵 เสียง (ผู้ออกแบบ 7 ธ.ค.): ดนตรี + เสียงเอฟเฟกต์ สังเคราะห์ด้วย Web Audio ทั้งหมด (ไม่มีไฟล์เพลง)
// แนว: อบอุ่น ฟาร์มชิลๆ (มาริมบา · พิณ · ฟลุต · เบส · แพด) · เพลงประจำที่: farm island battle mine beach · ฟังตัวอย่าง tools/art/music.html
// ใช้: AU.music('farm') · AU.sfx('coin') · AU.setVol({ mus, sfx }) · เริ่มเสียงได้หลังผู้เล่นแตะจอครั้งแรก (AU.unlock)

const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/* 'C5' 'F#4' 'Bb3' → ความถี่ */
export const hz = n => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(n); if (!m) return 0; const k = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; return 440 * Math.pow(2, (k - 69) / 12) };
const seq = s => s.trim().split(/\s+/).map(x => x === '-' ? null : x);

/* ---------- เครื่องดนตรี (ctx, out, เวลาเริ่ม, ความถี่, ยาว, ดัง) ---------- */
function env(ctx, t, a, d, v) { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g }
function osc(ctx, type, f, t, end) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(end + .05); return o }
export const INST = {
  /* มาริมบา: ไซน์ + โอเวอร์โทน ×4 สั้นๆ */
  marimba(ctx, out, t, f, d, v = .3) { const g = env(ctx, t, .005, .7, v), g2 = env(ctx, t, .002, .12, v * .35); osc(ctx, 'sine', f, t, t + .8).connect(g); osc(ctx, 'sine', f * 4, t, t + .2).connect(g2); g.connect(out); g2.connect(out) },
  /* พิณ/อูคูเลเล่: สามเหลี่ยม + กรองเสียงแหลมไล่ลง */
  pluck(ctx, out, t, f, d, v = .18) { const g = env(ctx, t, .004, .45, v), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 8, t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + .35); osc(ctx, 'triangle', f, t, t + .5).connect(lp); osc(ctx, 'sawtooth', f, t, t + .5).connect(env(ctx, t, .003, .08, v * .25)).connect(lp); lp.connect(g); g.connect(out) },
  /* ฟลุต: ไซน์ + สั่นนิดๆ · เข้า/ออกนุ่ม */
  flute(ctx, out, t, f, d, v = .16) { const g = ctx.createGain(), e = t + Math.max(.15, d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.setValueAtTime(v * .85, e - .05); g.gain.linearRampToValueAtTime(0, e + .12);
    const o = osc(ctx, 'sine', f, t, e + .15), lfo = osc(ctx, 'sine', 5.2, t, e + .15), lg = ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .006, t + .25); lfo.connect(lg); lg.connect(o.frequency);
    const o2 = osc(ctx, 'triangle', f * 2, t, e + .15), g2 = ctx.createGain(); g2.gain.value = .12; o2.connect(g2); g2.connect(g); o.connect(g); g.connect(out) },
  /* เบสนุ่ม */
  bass(ctx, out, t, f, d, v = .32) { const g = env(ctx, t, .01, Math.max(.25, d * .9), v), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; osc(ctx, 'triangle', f, t, t + d + .3).connect(lp); osc(ctx, 'sine', f / 2, t, t + d + .3).connect(lp); lp.connect(g); g.connect(out) },
  /* แพดอุ่นๆ (คอร์ดค้าง) */
  pad(ctx, out, t, f, d, v = .05) { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .4); g.gain.setValueAtTime(v, t + d - .2); g.gain.linearRampToValueAtTime(0, t + d + .4); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    for (const dt of [-6, 6]) { const o = osc(ctx, 'sawtooth', f, t, t + d + .5); o.detune.value = dt; o.connect(lp) } lp.connect(g); g.connect(out) },
  /* ระฆังแก้ว (เหมือง · เอฟเฟกต์) */
  bell(ctx, out, t, f, d, v = .15) { for (const [m, a, dd] of [[1, 1, 1.6], [2.76, .4, .7], [5.4, .2, .35]]) { const g = env(ctx, t, .003, dd, v * a); osc(ctx, 'sine', f * m, t, t + dd + .1).connect(g); g.connect(out) } },
  /* แตรนุ่ม (ต่อสู้): ซอว์ + สแควร์ ผ่านกรองที่เปิดตอนเริ่มโน้ต */
  brass(ctx, out, t, f, d, v = .13) { const e = t + Math.max(.12, d * .9), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(f * 1.5, t); lp.frequency.linearRampToValueAtTime(f * 6, t + .05); lp.frequency.exponentialRampToValueAtTime(f * 2.5, e);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.setValueAtTime(v * .8, e); g.gain.linearRampToValueAtTime(0, e + .08); osc(ctx, 'sawtooth', f, t, e + .1).connect(lp); const q = osc(ctx, 'square', f * 1.003, t, e + .1), qg = ctx.createGain(); qg.gain.value = .5; q.connect(qg); qg.connect(lp); lp.connect(g); g.connect(out) },
  /* เบสรัว (ต่อสู้): สั้น หนัก */
  bass16(ctx, out, t, f, d, v = .26) { const g = env(ctx, t, .004, .16, v), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(250, t + .15); osc(ctx, 'sawtooth', f, t, t + .2).connect(lp); osc(ctx, 'sine', f, t, t + .2).connect(lp); lp.connect(g); g.connect(out) },
  /* ไม้เคาะ (เหมือง: เสียงอีเต้อ) */
  block(ctx, out, t, f, d, v = .16) { for (const [m, a] of [[1, 1], [1.48, .5]]) { const g = env(ctx, t, .001, .05, v * a); osc(ctx, 'sine', (f || 820) * m, t, t + .08).connect(g); g.connect(out) } },
  /* น้ำหยด (เหมือง) */
  drip(ctx, out, t, f, d, v = .1) { const o = ctx.createOscillator(), g = env(ctx, t, .002, .18, v); o.type = 'sine'; o.frequency.setValueAtTime(f || 1400, t); o.frequency.exponentialRampToValueAtTime((f || 1400) * 2.2, t + .08); o.start(t); o.stop(t + .25); o.connect(g); g.connect(out) },
  /* กลองเบาๆ */
  kick(ctx, out, t, f, d, v = .35) { const o = ctx.createOscillator(), g = env(ctx, t, .002, .22, v); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + .18); o.start(t); o.stop(t + .3); o.connect(g); g.connect(out) },
  shaker(ctx, out, t, f, d, v = .05) { const n = ctx.createBufferSource(); n.buffer = noiseBuf(ctx); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000; const g = env(ctx, t, .003, .06, v); n.connect(hp); hp.connect(g); g.connect(out); n.start(t); n.stop(t + .12) },
  snare(ctx, out, t, f, d, v = .12) { const n = ctx.createBufferSource(); n.buffer = noiseBuf(ctx); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; const g = env(ctx, t, .002, .14, v); n.connect(bp); bp.connect(g); g.connect(out); n.start(t); n.stop(t + .2) },
};
const NB = new WeakMap();
function noiseBuf(ctx) { if (NB.has(ctx)) return NB.get(ctx); const b = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; NB.set(ctx, b); return b }
/* ห้องก้อง (reverb) สร้างจากเสียงซ่าที่ค่อยๆ เบา */
export function reverb(ctx, sec = 2.2) { const c = ctx.createConvolver(), L = ctx.sampleRate * sec, b = ctx.createBuffer(2, L, ctx.sampleRate); for (let ch = 0; ch < 2; ch++) { const a = b.getChannelData(ch); for (let i = 0; i < L; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 2.6) } c.buffer = b; return c }

/* ---------- เพลง: 8 โน้ตเขบ็ต 1 ชั้นต่อห้อง · steps = จังหวะย่อยต่อห้อง (8/16) · chords = รากคอร์ด/โน้ตในคอร์ด · mel = ทำนอง · bass · arp · drum ---------- */
const C = s => s.split(' '); /* คอร์ด */
export const TRACKS = {
  /* 🌱 ฟาร์ม: C major 88 bpm · มาริมบา (รอบคู่ = ฟลุต) · พิณไล่คอร์ด · เบส · แพด · ลูกแซ็กเบาๆ */
  farm: { bpm: 88, rev: .25, chords: [C('C4 E4 G4'), C('A3 C4 E4'), C('F3 A3 C4'), C('G3 B3 D4'), C('C4 E4 G4'), C('A3 C4 E4'), C('D4 F4 A4'), C('G3 B3 D4')],
    mel: seq(`E5 - G5 - A5 G5 E5 -   C5 - E5 - D5 C5 A4 -   A4 - C5 - F5 E5 C5 -   D5 - - - G4 - - -
              E5 - G5 - C6 B5 A5 G5   A5 - G5 E5 - C5 D5 -   F5 E5 D5 - A4 - D5 -   G5 - F5 - D5 - B4 -`), lead: ['marimba', 'flute'], arp: 'pluck', arpPat: [0, 1, 2, 1, 0, 1, 2, 1], bassPat: [0, null, null, null, 2, null, null, null], drum: { shaker: [0, 1, 0, 1, 0, 1, 0, 1] }, pad: 1 },
  /* 🏝️ เกาะ: D major 104 bpm · ผจญภัยสดใส · ฟลุตนำ · พิณจังหวะ · กลองเบา */
  island: { bpm: 104, rev: .22, chords: [C('D4 F#4 A4'), C('C4 E4 G4'), C('G3 B3 D4'), C('D4 F#4 A4'), C('B3 D4 F#4'), C('G3 B3 D4'), C('E4 G4 B4'), C('A3 C#4 E4')],
    mel: seq(`A5 - F#5 - D5 - E5 F#5   G5 - E5 - C5 - - -   B4 - D5 - G5 - F#5 E5   F#5 - - - - - A4 -
              B4 - D5 F#5 B5 - A5 -   G5 - B4 - D5 - G5 -   E5 - G5 - B5 A5 G5 E5   C#5 - E5 - A5 - - -`), lead: ['flute', 'marimba'], arp: 'pluck', arpPat: [0, 2, 1, 2, 0, 2, 1, 2], bassPat: [0, null, 0, null, 2, null, 0, null], drum: { kick: [1, 0, 0, 0, 1, 0, 0, 0], shaker: [0, 1, 0, 1, 0, 1, 0, 1] }, pad: 1 },
  /* ⚔️ ต่อสู้ (แก้ 7 ธ.ค.: เร้าใจขึ้น): D minor 150 bpm · 16 จังหวะย่อย · แตรนำ · เบสรัว · กลองหนัก · พิณไล่คอร์ด */
  battle: { bpm: 150, steps: 16, rev: .1, chords: [C('D4 F4 A4'), C('Bb3 D4 F4'), C('C4 E4 G4'), C('A3 C#4 E4'), C('D4 F4 A4'), C('Bb3 D4 F4'), C('G3 Bb3 D4'), C('A3 C#4 E4')],
    mel: seq(`D5 - - A4 D5 - F5 - E5 - D5 - C5 - A4 -   Bb4 - - F4 Bb4 - D5 - C5 - Bb4 - A4 - F4 -   G4 - C5 - E5 - G5 - F5 - E5 - D5 - C5 -   E5 - - - A4 - C#5 - E5 - A5 - G5 - E5 -
              D6 - - A5 F5 - D5 - A5 - F5 - D5 - A4 -   F5 - - D5 Bb4 - D5 - F5 - Bb5 - A5 - F5 -   G5 - - D5 Bb4 - G4 - D5 - G5 - Bb5 - A5 G5   A5 - - - E5 - - - C#5 - E5 - A5 - - -`), lead: ['brass', 'brass'], leadV: .12,
    arp: 'pluck', arpPat: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1], arpV: .06, bass: 'bass16', bassPat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], bassOct: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1],
    drum: { kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0], snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], shaker: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1] }, stab: [0, 6] },
  /* ⛏️ เหมือง (แก้ 7 ธ.ค.: ขุดๆ สนุกลึกลับ): A dorian 96 bpm · ไม้เคาะ = เสียงอีเต้อ · มาริมบาไล่วน · น้ำหยด · รอบคู่ระฆังแก้วนำ */
  /* ⛏️ เหมือง (แก้ 7 ธ.ค.: ลึกลับ): A minor + Bb (ฟรีเจียน) 64 bpm · ระฆังแก้วห่างๆ ก้องถ้ำ · เสียงหึ่งต่ำค้าง · มาริมบาต่ำเบาๆ สะท้อน · น้ำหยด · ไม่มีกลอง */
  mine: { bpm: 64, rev: .6, chords: [C('A3 C4 E4'), C('Bb3 D4 F4'), C('A3 C4 E4'), C('E3 G#3 B3'), C('D3 F3 A3'), C('Bb3 D4 F4'), C('A3 C4 E4'), C('E3 G#3 B3')],
    mel: seq(`E5 - - - - - C5 -   D5 - - - Bb4 - - -   A4 - C5 - B4 - - -   G#4 - - - - - - -
              F5 - - - E5 - D5 -   D5 - - - - - F5 -   E5 - - - C5 - - B4   G#4 - - - - - - -`), lead: ['bell', 'bell', 'flute'], leadV: .12,
    arp: 'marimba', arpPat: [null, null, null, 2, null, null, 1, null], arpV: .045, bassPat: [0, null, null, null, null, null, null, null],
    drip: { 3: 'E7', 13: 'B6', 22: 'A6', 35: 'E7', 46: 'C7', 57: 'G#6' }, pad: 1, padV: .04, drone: 'A1', droneV: .05 },
  /* 🏖️ ชายหาด: F major 96 bpm · บอสซ่าสบายๆ · อูคูเลเล่ (พิณ) จังหวะขัด · ฟลุต */
  beach: { bpm: 96, rev: .2, chords: [C('F4 A4 C5'), C('D4 F4 A4'), C('G3 Bb3 D4'), C('C4 E4 G4'), C('F4 A4 C5'), C('A3 C4 E4'), C('Bb3 D4 F4'), C('C4 E4 G4')],
    mel: seq(`C6 - A5 - - F5 G5 A5   A5 - F5 - D5 - - -   D5 - G5 - Bb5 - A5 G5   E5 - - - C5 - - -
              C6 - A5 - F5 - A5 C6   C6 - B5 - A5 - E5 -   D5 - F5 - Bb5 A5 G5 F5   G5 - - - E5 - - -`), lead: ['flute', 'marimba'], arp: 'pluck', arpPat: ['c', null, null, 'c', null, 'c', null, null], bassPat: [0, null, null, 2, 0, null, null, 2], drum: { shaker: [1, 0, 1, 1, 0, 1, 1, 0] } },
};

/* วางเพลง 1 ห้อง (bar) ลงเวลา t · loop = รอบที่เท่าไร (เปลี่ยนเครื่องนำ) */
export function playBar(ctx, out, tr, bar, loop, t) {
  const N = tr.steps || 8, st = 60 / tr.bpm * 4 / N, nb = tr.chords.length, ch = tr.chords[bar % nb], I = INST, b0 = (bar % nb) * N;
  if (tr.pad) for (const n of ch) I.pad(ctx, out, t, hz(n), st * N, tr.padV);
  if (tr.drone) I.pad(ctx, out, t, hz(tr.drone), st * N, tr.droneV); /* เสียงหึ่งต่ำค้าง (เหมือง) */
  for (const s0 of tr.stab || []) ch.forEach(n => I.brass(ctx, out, t + s0 * st, hz(n) / 2, st * 1.5, .05));
  for (let i = 0; i < N; i++) {
    const at = t + i * st, m = tr.mel[b0 + i], lead = tr.lead[loop % tr.lead.length];
    if (m) { let len = 1; while (len < 4 && i + len < N && tr.mel[b0 + i + len] === null) len++; I[lead](ctx, out, at, hz(m), st * len, tr.leadV) }
    const a = tr.arpPat[i]; if (a === 'c') { ch.forEach((n, j) => I[tr.arp](ctx, out, at + j * .012, hz(n), st, (tr.arpV || .12) * .8)) } else if (a !== null && a !== undefined) I[tr.arp](ctx, out, at, hz(ch[a]), st, tr.arpV || .1);
    const b = tr.bassPat[i]; if (b !== null && b !== undefined) I[tr.bass || 'bass'](ctx, out, at, hz(ch[b]) / 2 * ((tr.bassOct || [])[i] ? 2 : 1), st * 2);
    for (const [k, p] of Object.entries(tr.drum || {})) if (p[i]) I[k](ctx, out, at, 0, st);
    const dr = (tr.drip || {})[b0 + i]; if (dr && loop % 2 === 0) I.drip(ctx, out, at, hz(dr) / 2.5);
  }
  return st * N;
}

/* ---------- เสียงเอฟเฟกต์ ---------- */
export const SFX = {
  tap: (c, o, t) => INST.pluck(c, o, t, hz('G5'), .1, .12),
  coin: (c, o, t) => { INST.bell(c, o, t, hz('B5'), .1, .12); INST.bell(c, o, t + .07, hz('E6'), .2, .14) },
  harvest: (c, o, t) => ['C5', 'E5', 'G5'].forEach((n, i) => INST.marimba(c, o, t + i * .06, hz(n), .2, .25)),
  pop: (c, o, t) => { const g = env(c, t, .002, .09, .25), x = c.createOscillator(); x.frequency.setValueAtTime(300, t); x.frequency.exponentialRampToValueAtTime(900, t + .08); x.start(t); x.stop(t + .12); x.connect(g); g.connect(o) },
  open: (c, o, t) => ['E5', 'A5'].forEach((n, i) => INST.marimba(c, o, t + i * .05, hz(n), .2, .2)),
  close: (c, o, t) => ['A5', 'E5'].forEach((n, i) => INST.marimba(c, o, t + i * .05, hz(n), .2, .16)),
  buy: (c, o, t) => { SFX.coin(c, o, t); INST.pluck(c, o, t + .12, hz('C6'), .2, .12) },
  levelup: (c, o, t) => { ['C5', 'E5', 'G5', 'C6', 'E6'].forEach((n, i) => INST.marimba(c, o, t + i * .08, hz(n), .3, .28)); INST.bell(c, o, t + .4, hz('G6'), .6, .12) },
  quest: (c, o, t) => ['G5', 'C6', 'E6'].forEach((n, i) => INST.bell(c, o, t + i * .1, hz(n), .4, .12)),
  hit: (c, o, t) => { INST.snare(c, o, t, 0, 0, .25); INST.kick(c, o, t, 0, 0, .4) },
  crit: (c, o, t) => { SFX.hit(c, o, t); INST.bell(c, o, t + .02, hz('A6'), .3, .1) },
  win: (c, o, t) => { [['C5', 0], ['E5', .12], ['G5', .24], ['C6', .36]].forEach(([n, d]) => INST.flute(c, o, t + d, hz(n), .2, .18)); ['C4', 'E4', 'G4', 'C5'].forEach(n => INST.pad(c, o, t + .36, hz(n), .8, .06)); INST.bell(c, o, t + .36, hz('C7'), .8, .1) },
  lose: (c, o, t) => [['E5', 0], ['D5', .2], ['C5', .4], ['A4', .6]].forEach(([n, d]) => INST.flute(c, o, t + d, hz(n), .25, .14)),
  dig: (c, o, t) => { INST.snare(c, o, t, 0, 0, .1); INST.bell(c, o, t, hz('C5') * 1.03, .1, .05) },
  ore: (c, o, t) => ['E6', 'B6'].forEach((n, i) => INST.bell(c, o, t + i * .06, hz(n), .3, .1)),
  splash: (c, o, t) => { const n = c.createBufferSource(); n.buffer = noiseBuf(c); const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(800, t); bp.frequency.exponentialRampToValueAtTime(300, t + .3); const g = env(c, t, .01, .3, .2); n.connect(bp); bp.connect(g); g.connect(o); n.start(t); n.stop(t + .4) },
  fish: (c, o, t) => { SFX.splash(c, o, t); ['G5', 'B5', 'D6'].forEach((n, i) => INST.marimba(c, o, t + .15 + i * .07, hz(n), .2, .22)) },
  egg: (c, o, t) => { ['C5', 'G5', 'E6'].forEach((n, i) => INST.bell(c, o, t + i * .12, hz(n), .5, .12)); SFX.pop(c, o, t + .45) },
  error: (c, o, t) => [0, .09].forEach(d => INST.pluck(c, o, t + d, hz('E4'), .1, .12)),
  eat: (c, o, t) => [0, .1, .2].forEach(d => SFX.pop(c, o, t + d)),
};

/* ---------- ตัวเล่นจริงในเกม ---------- */
let ctx = null, musG, sfxG, dry, wet, cur = null, bar = 0, loop = 0, nextT = 0, iv = 0, fadeT = 0;
const vol = { mus: .6, sfx: .8 };
function init() {
  if (ctx) return ctx; const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext); if (!AC) return null;
  ctx = new AC(); const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
  musG = ctx.createGain(); musG.gain.value = vol.mus * .7; sfxG = ctx.createGain(); sfxG.gain.value = vol.sfx; musG.connect(comp); sfxG.connect(comp);
  dry = ctx.createGain(); wet = ctx.createGain(); const rv = reverb(ctx); dry.connect(musG); wet.connect(rv); rv.connect(musG); return ctx;
}
function tick() {
  if (!ctx || !cur) return; const tr = TRACKS[cur];
  while (nextT < ctx.currentTime + .25) { nextT += playBar(ctx, out(), tr, bar, loop, nextT); bar++; if (bar % tr.chords.length === 0) loop++ }
}
let busG = null; const out = () => busG;
export const AU = {
  /* แตะจอครั้งแรก = เปิดเสียง (นโยบายเบราว์เซอร์) */
  unlock() { const c = init(); if (!c) return; const go = () => { if (cur && !iv && !document.hidden) AU.music(cur, 1) }; if (c.state === 'suspended' && !document.hidden) c.resume().then(go, () => {}); else go() },
  /* ซ่อนแท็บ/สลับแอป = หยุดเสียง */
  pause(h) { if (!ctx) return; if (h) ctx.suspend(); else ctx.resume().then(() => { if (cur && !iv) AU.music(cur, 1) }, () => {}) },
  setVol(v = {}) { Object.assign(vol, v); if (!ctx) return; musG.gain.setTargetAtTime(vol.mus * .7, ctx.currentTime, .05); sfxG.gain.setTargetAtTime(vol.sfx, ctx.currentTime, .05) },
  get vol() { return { ...vol } },
  get track() { return cur },
  /* เปลี่ยนเพลง (ค่อยๆ เบาเพลงเดิมลง) · null = หยุด */
  music(name, force) {
    if (name === cur && !force) return; cur = name; if (!ctx || ctx.state !== 'running') return; /* ยังไม่แตะจอ = จำไว้ก่อน */
    const t = ctx.currentTime; if (busG) { const old = busG; old.gain.setTargetAtTime(0, t, .25); setTimeout(() => old.disconnect(), 1500) }
    clearInterval(iv); iv = 0; if (!name || !TRACKS[name]) return;
    busG = ctx.createGain(); busG.gain.setValueAtTime(0, t); busG.gain.linearRampToValueAtTime(1, t + 1.2); const tr = TRACKS[name], w = ctx.createGain(); w.gain.value = tr.rev; busG.connect(dry); busG.connect(w); w.connect(wet);
    bar = 0; loop = 0; nextT = t + .1; tick(); iv = setInterval(tick, 60);
  },
  sfx(name) { if (!vol.sfx || !SFX[name] || !ctx || ctx.state !== 'running') return; SFX[name](ctx, sfxG, ctx.currentTime + .01) },
};
