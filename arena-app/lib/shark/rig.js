// HCF COMBAT CLASS 3D — 示意骨架運算
// 純數學、不依賴 three.js 與 DOM：同一份骨架同時驅動 WebGL 場景、2D 備援畫面與單元測試。
// 座標為「站架空間」：原點在選手腳下，+Y 向上，+Z 朝向對手，+X 是選手的左側（公尺）。
// 四肢一律用兩段式 IK 由目標點解出，肘與膝只會沿單一方向彎曲並夾在人體活動範圍內。

// BODY＝畫面上角色的身材比例。2026-11-16 起是 HCF 鯊魚泰拳角色（public/models/hcf-shark-muaythai.glb）
// 量出來的數字（整體縮回 1:1 之後；檔案裡大腿骨有另外拉長、頭有縮小，這裡量的是實際顯示的樣子）：
// 腿比人形短一些、髖與肩都寬、頭大而低、拳套很大。3D 模型的骨頭就是對著這組關節擺的。
export const BODY = {
  hipW: 0.158, hipDrop: 0.071, spineLow: 0.196, spineUp: 0.216, shW: 0.357, neck: 0.013, headUp: 0.22, headR: 0.26,
  upperArm: 0.245, foreArm: 0.25, fist: 0.11, thigh: 0.355, shin: 0.347, ankle: 0.149, footF: 0.142, footB: 0.06, toeH: 0.042,
  // 頭的概略外形（以頭部關節為原點的橢球：中心偏移與三軸半徑，已含拳套厚度）。護頭的手不能擺進頭裡面。
  headBox: { c: [0, 0, 0.05], r: [0.37, 0.34, 0.48] },
  // 軀幹的概略外形（以骨盆到肩線的中點為原點，跟著胸口轉）。身體很厚：手收在胸前或擺到腰側時不能埋進身體裡。
  torsoBox: { c: [0, 0, -0.06], r: [0.45, 0.42, 0.34] },
};
// REF＝動作關鍵影格當初編排時用的人形比例。姿勢資料（骨盆高度、腳的落點、手的目標）都是照這組比例寫的，
// solve() 會把它們換算到 BODY：下半身依腿長等比例縮放（膝蓋彎曲角度不變、腳仍踩在地上），
// 手的目標跟著胸口一起移動（手臂相對身體的形狀不變）。
export const REF = { hipW: 0.10, hipDrop: 0.02, spineLow: 0.26, spineUp: 0.24, thigh: 0.43, shin: 0.42, ankle: 0.08 };
export const LEG_SCALE = (BODY.thigh + BODY.shin) / (REF.thigh + REF.shin);
const FOOT_OUT = BODY.hipW - REF.hipW * LEG_SCALE; // 髖比較寬：兩腳各自往外挪，站姿才不會內八
function fit(p) {
  const k = LEG_SCALE, foot = (f, s) => ({ ...f, p: [f.p[0] * k + s * FOOT_OUT, f.p[1] * k, f.p[2] * k] });
  return { ...p, hip: [p.hip[0] * k, BODY.ankle + BODY.hipDrop + (p.hip[1] - REF.ankle - REF.hipDrop) * k, p.hip[2] * k], lf: foot(p.lf, 1), rf: foot(p.rf, -1) };
}
// 肘、膝的內角範圍（度）。上限小於 180：示意模型不做關節鎖死或過伸。
const ARM_TUCK = (() => { const t = [0.6, -0.7, -0.3], n = Math.hypot(...t); return t.map((x) => x / n); })(); // 胸口座標：外側、下、略後
const ARM_MIN = 0.32; // 拳套中心離肩關節至少這麼遠（公尺）；對應手肘約 60°
export const LIMITS = { elbowMin: 32, elbowMax: 172, kneeMin: 32, kneeMax: 174 };

const RAD = Math.PI / 180;
export const v = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
};
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

// 3x3 旋轉矩陣（列優先）。
const rotY = (d) => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rotX = (d) => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const rotZ = (d) => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const mm = (a, b) => {
  const o = new Array(9);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
  return o;
};
const mv = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
const chain = (...ms) => ms.reduce(mm);

const FOOT = { p: [0, 0, 0], yaw: 0, lift: 0, air: 0, toe: [0, 0, 1] };
export const NEUTRAL = {
  hip: [0, 0.925, 0], yaw: 0, tilt: 0, roll: 0, lean: 0, side: 0, twist: 0,
  head: { look: false, yaw: 0, pitch: 0 },
  lh: [0.25, 0.88, 0.05], rh: [-0.25, 0.88, 0.05], le: [0.3, -0.2, -1], re: [-0.3, -0.2, -1],
  lf: { ...FOOT, p: [0.14, 0, 0], yaw: 8 }, rf: { ...FOOT, p: [-0.14, 0, 0], yaw: -8 },
  lk: null, rk: null,
};

// 補齊缺省欄位，讓兩個姿勢可以逐欄內插。
export function canon(raw, base = NEUTRAL) {
  const p = { ...base, ...raw };
  p.head = { look: true, yaw: 0, pitch: 6, ...(base.head || {}), ...(raw.head || {}) };
  p.lf = { ...FOOT, ...(base.lf || {}), ...(raw.lf || {}) };
  p.rf = { ...FOOT, ...(base.rf || {}), ...(raw.rf || {}) };
  if (p.head.look) p.head = { ...p.head, look: false, yaw: clamp(-(p.yaw + p.twist), -72, 72) + (p.head.dyaw || 0) };
  const chest = chain(rotY(p.yaw), rotX(p.tilt), rotZ(-p.roll), rotY(p.twist), rotX(p.lean), rotZ(-p.side));
  if (!p.le) p.le = mv(chest, [0.5, -1, -0.15]);
  if (!p.re) p.re = mv(chest, [-0.5, -1, -0.15]);
  for (const [k, f] of [['lk', p.lf], ['rk', p.rf]]) {
    if (!p[k]) p[k] = v.norm([Math.sin(f.yaw * RAD) + Math.sin(p.yaw * RAD) * 0.5, 0.12, Math.cos(f.yaw * RAD) + Math.cos(p.yaw * RAD) * 0.5]);
  }
  return p;
}

const lerpFoot = (a, b, t) => ({ p: v.lerp(a.p, b.p, t), yaw: lerp(a.yaw, b.yaw, t), lift: lerp(a.lift, b.lift, t), air: lerp(a.air, b.air, t), toe: v.lerp(a.toe, b.toe, t) });
export function lerpPose(a, b, t) {
  const o = {};
  for (const k of ['yaw', 'tilt', 'roll', 'lean', 'side', 'twist']) o[k] = lerp(a[k], b[k], t);
  for (const k of ['hip', 'lh', 'rh', 'le', 're', 'lk', 'rk']) o[k] = v.lerp(a[k], b[k], t);
  o.head = { look: false, yaw: lerp(a.head.yaw, b.head.yaw, t), pitch: lerp(a.head.pitch, b.head.pitch, t) };
  o.lf = lerpFoot(a.lf, b.lf, t); o.rf = lerpFoot(a.rf, b.rf, t);
  return o;
}

// 換架：左右鏡射（正架 ↔ 反架）。
export function mirrorPose(p) {
  const fx = (a) => [-a[0], a[1], a[2]];
  const foot = (f) => ({ ...f, p: fx(f.p), yaw: -f.yaw, toe: fx(f.toe) });
  const swap = { lh: 'rh', rh: 'lh' };
  return {
    ...p, exact: p.exact ? p.exact.map((k) => swap[k] || k) : undefined, hip: fx(p.hip), yaw: -p.yaw, roll: -p.roll, side: -p.side, twist: -p.twist,
    head: { ...p.head, yaw: -p.head.yaw },
    lh: fx(p.rh), rh: fx(p.lh), le: fx(p.re), re: fx(p.le), lk: fx(p.rk), rk: fx(p.lk), lf: foot(p.rf), rf: foot(p.lf),
  };
}

const EASE = {
  l: (t) => t,
  io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  o: (t) => 1 - Math.pow(1 - t, 3),
  i: (t) => t * t * t,
};

// ── 關鍵姿勢之間的「連貫通過」（e: 'flow'，預設） ──
// 原本每一段都是慢入慢出，等於每到一個關鍵姿勢就完全停一下再走，動作看起來一格一格。
// flow 逐欄位用保形的三次曲線（PCHIP）：同一個方向繼續走的欄位帶著速度通過關鍵姿勢，
// 要折返或停留的欄位才停下來；不會衝過頭（腳不會滑出關鍵位置、抬腳高度不會變負的）。
// 指定了 'o'／'i'／'l'／'io' 的段落（擊中前的加速、擊中瞬間的急停）維持原樣，flow 會接上它們在交界的速度。
const NUM = ['yaw', 'tilt', 'roll', 'lean', 'side', 'twist'], VEC = ['hip', 'lh', 'rh', 'le', 're', 'lk', 'rk'];
function flat(p) {
  const a = [];
  for (const k of NUM) a.push(p[k]);
  for (const k of VEC) a.push(p[k][0], p[k][1], p[k][2]);
  a.push(p.head.yaw, p.head.pitch);
  for (const f of [p.lf, p.rf]) a.push(f.p[0], f.p[1], f.p[2], f.yaw, f.lift, f.air, f.toe[0], f.toe[1], f.toe[2]);
  return a;
}
function unflat(a) {
  const o = {}; let i = 0;
  for (const k of NUM) o[k] = a[i++];
  for (const k of VEC) { o[k] = [a[i], a[i + 1], a[i + 2]]; i += 3; }
  o.head = { look: false, yaw: a[i++], pitch: a[i++] };
  for (const k of ['lf', 'rf']) { o[k] = { p: [a[i], a[i + 1], a[i + 2]], yaw: a[i + 3], lift: a[i + 4], air: a[i + 5], toe: [a[i + 6], a[i + 7], a[i + 8]] }; i += 9; }
  return o;
}
const END_RATE = { o: 0, io: 0, i: 3, l: 1 }, START_RATE = { o: 3, io: 0, i: 0, l: 1 }; // 指定緩動的段落在結尾／開頭的速度（平均速度的倍數）
const flowCache = new WeakMap();
function flowData(keys) {
  let data = flowCache.get(keys);
  if (data) return data;
  const n = keys.length, vals = keys.map((k) => flat(k.pose)), width = vals[0].length;
  const slope = keys.map(() => new Float64Array(width));
  for (let k = 1; k < n - 1; k++) {
    const h1 = keys[k].t - keys[k - 1].t, h2 = keys[k + 1].t - keys[k].t, e1 = keys[k].e, e2 = keys[k + 1].e;
    if (h1 <= 0 || h2 <= 0 || (e1 !== 'flow' && e2 !== 'flow')) continue;
    for (let c = 0; c < width; c++) {
      const d1 = (vals[k][c] - vals[k - 1][c]) / h1, d2 = (vals[k + 1][c] - vals[k][c]) / h2;
      if (d1 * d2 <= 0) continue;                                   // 折返或停留：在這個關鍵姿勢停下來
      let m;
      if (e1 === 'flow' && e2 === 'flow') { const w1 = 2 * h2 + h1, w2 = h2 + 2 * h1; m = (w1 + w2) / (w1 / d1 + w2 / d2); }
      else if (e1 === 'flow') m = d2 * START_RATE[e2];              // 接上下一段（指定緩動）開頭的速度
      else m = d1 * END_RATE[e1];                                   // 接上前一段（指定緩動）結尾的速度
      const cap = 3 * Math.abs(e1 === 'flow' ? d1 : d2);            // 不超過保形的上限，才不會衝過頭
      slope[k][c] = Math.sign(d1) * Math.min(Math.abs(m), cap);
    }
  }
  data = { vals, slope };
  flowCache.set(keys, data);
  return data;
}

// clip.keys: [{t:0..1, pose(canonical), e}]；u 為 0..1 的循環進度。
export function sampleClip(clip, u) {
  const keys = clip.keys, x = clamp(u, 0, 1);
  let i = 0;
  while (i < keys.length - 2 && x > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1], span = b.t - a.t;
  const t = span <= 0 ? 1 : clamp((x - a.t) / span, 0, 1);
  if (b.e !== 'flow') return lerpPose(a.pose, b.pose, (EASE[b.e] || EASE.io)(t));
  const { vals, slope } = flowData(keys), pa = vals[i], pb = vals[i + 1], ma = slope[i], mb = slope[i + 1];
  const t2 = t * t, t3 = t2 * t, h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
  const out = new Array(pa.length);
  for (let c = 0; c < pa.length; c++) out[c] = h00 * pa[c] + h10 * span * ma[c] + h01 * pb[c] + h11 * span * mb[c];
  return unflat(out);
}

function interior(a, b, d) { return Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1)) / RAD; }
function reach(a, b, deg) { return Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(deg * RAD)); }

// 兩段式 IK：回傳中間關節與實際末端（目標超出活動範圍時夾回可達位置）。
export function ik2(root, target, a, b, pole, minDeg, maxDeg) {
  let dir = v.sub(target, root), d = v.len(dir);
  dir = d > 1e-6 ? v.mul(dir, 1 / d) : [0, -1, 0];
  d = clamp(d, reach(a, b, minDeg), reach(a, b, maxDeg));
  const cosA = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  let perp = v.sub(pole, v.mul(dir, v.dot(pole, dir)));
  if (v.len(perp) < 1e-4) perp = v.cross(dir, [1, 0, 0]);
  perp = v.norm(perp);
  return { mid: v.add(root, v.add(v.mul(dir, a * cosA), v.mul(perp, a * sinA))), end: v.add(root, v.mul(dir, d)), angle: interior(a, b, d) };
}

function footPoints(f) {
  const fwd = [Math.sin(f.yaw * RAD), 0, Math.cos(f.yaw * RAD)], base = f.p[1];
  const ankle = [f.p[0] + fwd[0] * f.lift * 0.03, base + BODY.ankle + f.lift * 0.07, f.p[2] + fwd[2] * f.lift * 0.03];
  return { ankle, fwd, base };
}
function footTips(f, ankle, fwd, base) {
  const gToe = [ankle[0] + fwd[0] * BODY.footF, base + BODY.toeH, ankle[2] + fwd[2] * BODY.footF];
  const gHeel = [ankle[0] - fwd[0] * BODY.footB, base + BODY.toeH + f.lift * 0.1, ankle[2] - fwd[2] * BODY.footB];
  if (f.air <= 0.001) return { toe: gToe, heel: gHeel };
  const dir = v.norm(f.toe);
  const aToe = v.add(ankle, v.add(v.mul(dir, BODY.footF), [0, -0.03, 0])), aHeel = v.add(ankle, v.add(v.mul(dir, -BODY.footB), [0, -0.05, 0]));
  return { toe: v.lerp(gToe, aToe, f.air), heel: v.lerp(gHeel, aHeel, f.air) };
}

// pose（canonical）→ 所有關節的站架空間座標。
// pose.exact（例如 ['lh']）：這隻手的目標已經是算好的實際位置（持靶者把靶放在攻擊者的擊中點），不再換算。
export function solve(pose, { mirror = false } = {}) {
  const src = mirror ? mirrorPose(pose) : pose, p = fit(src);
  const Bp = chain(rotY(p.yaw), rotX(p.tilt), rotZ(-p.roll));
  const feet = { l: footPoints(p.lf), r: footPoints(p.rf) };
  const legMax = reach(BODY.thigh, BODY.shin, LIMITS.kneeMax);
  let hip = [...p.hip], drop = 0;
  // 著地腳搆不到時把骨盆往下帶，腳掌永遠留在地面上，不會懸空或被拉長。
  for (let n = 0; n < 4; n++) {
    let need = 0;
    for (const [s, f, key] of [[1, p.lf, 'l'], [-1, p.rf, 'r']]) {
      if (f.air > 0.5) continue;
      const hj = v.add(hip, mv(Bp, [s * BODY.hipW, -BODY.hipDrop, 0])), an = feet[key].ankle;
      const horiz = Math.hypot(hj[0] - an[0], hj[2] - an[2]);
      if (horiz >= legMax) { need = Math.max(need, 0.02); continue; }
      const maxY = an[1] + Math.sqrt(legMax * legMax - horiz * horiz);
      if (hj[1] > maxY) need = Math.max(need, hj[1] - maxY);
    }
    if (need <= 1e-5) break;
    hip[1] -= need; drop += need;
  }
  const half = chain(Bp, rotY(p.twist / 2), rotX(p.lean / 2), rotZ(-p.side / 2));
  const Bc = chain(Bp, rotY(p.twist), rotX(p.lean), rotZ(-p.side));
  const Bh = chain(Bc, rotY(p.head.yaw), rotX(p.head.pitch));
  const chest = v.add(hip, mv(half, [0, BODY.spineLow, 0]));
  const shC = v.add(chest, mv(Bc, [0, BODY.spineUp, 0]));
  const neck = v.add(shC, mv(Bc, [0, BODY.neck, 0]));
  const head = v.add(neck, mv(Bh, [0, BODY.headUp, 0.012]));
  // 手的目標跟著胸口走：用原本人形比例算出胸口會在哪，差多少就把手的目標挪多少。
  const refShC = v.add(v.add(src.hip, mv(half, [0, REF.spineLow, 0])), mv(Bc, [0, REF.spineUp, 0])), carry = v.sub(shC, refShC);
  // 頭很大、身體很厚：手的目標若落在頭或軀幹裡面（例如護在下巴的後手、踢擊時收在胸前的手），
  // 沿著外形往外推到表面，拳套才看得見、前臂也不會穿過身體。
  const tm = (m, a) => [m[0] * a[0] + m[3] * a[1] + m[6] * a[2], m[1] * a[0] + m[4] * a[1] + m[7] * a[2], m[2] * a[0] + m[5] * a[1] + m[8] * a[2]];
  const pushOut = (t, origin, basis, box) => {
    const c = v.add(origin, mv(basis, box.c)), d = tm(basis, v.sub(t, c));
    const n = Math.hypot(d[0] / box.r[0], d[1] / box.r[1], d[2] / box.r[2]);
    if (n >= 1) return t;
    const out = n < 1e-3 ? [0, 0, box.r[2]] : v.mul(d, 1 / n);
    return v.add(c, mv(basis, out));
  };
  const mid = v.lerp(hip, shC, 0.5);
  const clear = (t) => pushOut(pushOut(pushOut(t, mid, Bc, BODY.torsoBox), head, Bh, BODY.headBox), mid, Bc, BODY.torsoBox);
  // 手不能貼在自己的肩關節上：太近時手肘只能折到底，目標稍微一動，手肘就會繞著肩膀甩半圈
  // （踢擊時收在胸前的手、手搭肩的繞環都發生過）。太近就往「身體外側、往下、略往後」把手帶開——
  // 也就是手臂自然垂在身側的位置。這個方向是把 25 個動作全部掃過後，手與手肘瞬間速度最低的一個。
  const away = (t, sh, s) => {
    const dl = v.sub(t, sh), d = v.len(dl);
    if (d >= ARM_MIN) return t;
    const q = v.add(dl, v.mul(mv(Bc, [ARM_TUCK[0] * s, ARM_TUCK[1], ARM_TUCK[2]]), ARM_MIN - d)), n = v.len(q);
    return n < 1e-6 ? t : v.add(sh, v.mul(q, ARM_MIN / n));
  };
  const handAt = (key, sh, s) => (src.exact?.includes(key) ? src[key] : away(clear(away(clear(v.add(src[key], carry)), sh, s)), sh, s));
  const j = { pelvis: hip, chest, shC, neck, head, Bp, Bc, Bh, drop };
  const angles = {};
  for (const [s, side, key, pole] of [[1, 'l', 'lh', p.le], [-1, 'r', 'rh', p.re]]) {
    const sh = v.add(shC, mv(Bc, [s * BODY.shW, -0.01, 0])), hand = handAt(key, sh, s);
    const arm = ik2(sh, hand, BODY.upperArm, BODY.foreArm + BODY.fist, pole, LIMITS.elbowMin, LIMITS.elbowMax);
    j[side + 'Sh'] = sh; j[side + 'El'] = arm.mid; j[side + 'Fist'] = arm.end;
    j[side + 'Wr'] = v.lerp(arm.mid, arm.end, BODY.foreArm / (BODY.foreArm + BODY.fist));
    angles[side + 'Elbow'] = arm.angle;
  }
  for (const [s, side, f, pole] of [[1, 'l', p.lf, p.lk], [-1, 'r', p.rf, p.rk]]) {
    const hj = v.add(hip, mv(Bp, [s * BODY.hipW, -BODY.hipDrop, 0])), fp = feet[side];
    const leg = ik2(hj, fp.ankle, BODY.thigh, BODY.shin, pole, LIMITS.kneeMin, LIMITS.kneeMax);
    const tips = footTips(f, leg.end, fp.fwd, fp.base);
    j[side + 'Hip'] = hj; j[side + 'Kn'] = leg.mid; j[side + 'An'] = leg.end; j[side + 'Toe'] = tips.toe; j[side + 'Heel'] = tips.heel;
    j[side + 'Shin'] = v.lerp(leg.mid, leg.end, 0.6);
    angles[side + 'Knee'] = leg.angle;
    j[side + 'Air'] = f.air; j[side + 'Lift'] = f.lift; j[side + 'Yaw'] = f.yaw;
  }
  j.angles = angles;
  j.com = centerOfMass(j);
  j.support = supportShare(j);
  return j;
}

// 身體各段的概略質量比例，只用來畫「重心投影」示意，不是量測值。
function centerOfMass(j) {
  const mid = (a, b) => v.lerp(a, b, 0.5);
  const parts = [
    [j.pelvis, 0.28], [j.chest, 0.27], [j.head, 0.08],
    [mid(j.lSh, j.lEl), 0.03], [mid(j.rSh, j.rEl), 0.03], [mid(j.lEl, j.lFist), 0.025], [mid(j.rEl, j.rFist), 0.025],
    [mid(j.lHip, j.lKn), 0.10], [mid(j.rHip, j.rKn), 0.10], [mid(j.lKn, j.lAn), 0.06], [mid(j.rKn, j.rAn), 0.06],
  ];
  let sum = 0, c = [0, 0, 0];
  for (const [pt, w] of parts) { c = v.add(c, v.mul(pt, w)); sum += w; }
  return v.mul(c, 1 / sum);
}
function supportShare(j) {
  const l = j.lAir > 0.5 ? 0 : 1, r = j.rAir > 0.5 ? 0 : 1;
  if (!l || !r) return { l, r };
  const dl = Math.hypot(j.com[0] - j.lAn[0], j.com[2] - j.lAn[2]), dr = Math.hypot(j.com[0] - j.rAn[0], j.com[2] - j.rAn[2]);
  const share = dl + dr < 1e-6 ? 0.5 : dr / (dl + dr);
  return { l: share, r: 1 - share };
}

// 把站架空間的關節搬到場地座標：facing=1 面向 +Z，facing=-1 轉身面向 -Z（持靶者）。
export function place(j, { x = 0, z = 0, facing = 1 } = {}) {
  const tp = (a) => [x + a[0] * facing, a[1], z + a[2] * facing];
  const out = {};
  for (const [k, val] of Object.entries(j)) out[k] = Array.isArray(val) && val.length === 3 ? tp(val) : val;
  out.facing = facing; out.root = [x, 0, z];
  return out;
}
