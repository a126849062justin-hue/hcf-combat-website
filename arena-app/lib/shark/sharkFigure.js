// HCF 鯊魚泰拳角色（assets/arena/hcf-shark-muaythai.glb）
// 模型有骨架但沒有內建動畫：這裡把 rig.js 每一格算出的關節位置，換成模型每根骨頭的旋轉。
// 動作仍然是手排關鍵影格的「示意」，不是動作捕捉；rig.js 的 BODY 就是照這個模型量的。
//
// 這個檔案的兩個特性（2026-11-16 量測）：
// 1. 檔案存的是「擺好站架的姿勢」而且整體放大 1.27 倍（大腿骨另外 1.14 倍、頭 0.9 倍）。
//    載入後會把整體縮回 1:1（頭頂約 1.69 m），骨頭之間的比例照檔案原樣保留。
// 2. 所以參考姿勢有兩種：軀幹、頭、腳掌用「綁定姿勢」（inverse bind matrix：直立、面向 +Z、腳底貼地）；
//    手臂與腿用檔案裡的站架姿勢（肘膝彎得夠明顯，彎曲平面才量得準）。
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { BODY, LIMITS, ik2 } from './rig.js';

export const SHARK_URL = '/assets/arena/hcf-shark-muaythai.glb';
export const SHARK_VERSION = 'hcf-shark-figure-20261116-v1';

// 四肢：上段骨、下段骨、末端骨，以及對應的 rig 關節（起點、中間、末端）。
const LIMBS = [
  { up: 'LeftArm', low: 'LeftForeArm', end: 'LeftHand', a: 'lSh', b: 'lEl', c: 'lFist' },
  { up: 'RightArm', low: 'RightForeArm', end: 'RightHand', a: 'rSh', b: 'rEl', c: 'rFist' },
  { up: 'LeftUpLeg', low: 'LeftLeg', end: 'LeftFoot', a: 'lHip', b: 'lKn', c: 'lAn', toe: 'LeftToeBase', t: 'lToe' },
  { up: 'RightUpLeg', low: 'RightLeg', end: 'RightFoot', a: 'rHip', b: 'rKn', c: 'rAn', toe: 'RightToeBase', t: 'rToe' },
];
const TORSO = ['Hips', 'Spine02', 'Spine01', 'Spine', 'neck', 'Head'];
const DRIVEN = [...TORSO, 'LeftShoulder', 'RightShoulder', ...LIMBS.flatMap((l) => [l.up, l.low, l.end, ...(l.toe ? [l.toe] : [])])];
const PARENT = { LeftShoulder: 'Spine', RightShoulder: 'Spine', LeftToeBase: 'LeftFoot', RightToeBase: 'RightFoot' };
// 模型附的輔助骨頭（SB_＊）：頭帶尾巴、手臂流蘇、短褲褲管。位置與方向是綁定姿勢下、模型空間的公尺。
// pivot＝繫著的地方（輔助骨頭本身的位置離布料很遠，所以改繞這一點擺動）；dir＝靜止時垂（飄）的方向；
// gravity 0–1＝有多聽重力的話（流蘇幾乎垂直往下、頭帶尾巴大致維持造型）；max＝最多擺多少度。
const SPRINGS = [
  { bone: 'SB_Rib1', parent: 'Head', pivot: [0.12, 1.46, -0.31], dir: [0.25, 0.1, -0.9], len: 0.2, rate: 9, damp: 0.3, gravity: 0.22, max: 38 },
  { bone: 'SB_Rib2', parent: 'SB_Rib1', pivot: [0.2, 1.52, -0.5], dir: [0.3, 0.1, -0.9], len: 0.18, rate: 7, damp: 0.26, gravity: 0.3, max: 45 },
  { bone: 'SB_TasDL', parent: 'LeftArm', pivot: [0.365, 0.97, -0.015], dir: [0, -1, 0], len: 0.16, rate: 8, damp: 0.24, gravity: 0.8, max: 75 },
  { bone: 'SB_TasDR', parent: 'RightArm', pivot: [-0.335, 0.97, -0.13], dir: [0, -1, 0], len: 0.16, rate: 8, damp: 0.24, gravity: 0.8, max: 75 },
];
const SHORTS = [['SB_ShL', 'LeftUpLeg'], ['SB_ShR', 'RightUpLeg']]; // 褲管：跟著大腿，但留一部分跟骨盆，高踢時不會整片被扯走
const EXTRA = [...SPRINGS.map((sp) => sp.bone), ...SHORTS.map(([name]) => name)];
const CLAVICLE = { forward: 0.38, up: 0.42 }; // 手臂往前伸、往上舉時，肩膀跟著送出去多少
const SHORTS_FOLLOW = 0.7;

const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
// 以「主軸方向 d＋第二方向 n」定出一組座標軸。四肢用（骨頭方向、彎曲平面法線）同時決定方向與扭轉，
// 肘膝才會朝正確的方向彎；腳掌用（腳尖方向、腳底朝上）把腳底擺平。
function frameQ(d, n, out) {
  X.copy(d).normalize();
  Y.copy(n).addScaledVector(X, -n.dot(X));
  if (Y.lengthSq() < 1e-8) Y.set(0, 0, 1).addScaledVector(X, -X.z);
  if (Y.lengthSq() < 1e-8) Y.set(0, 1, 0).addScaledVector(X, -X.y);
  Y.normalize(); Z.crossVectors(X, Y);
  return out.setFromRotationMatrix(M.makeBasis(X, Y, Z));
}
// rig 的 3x3 旋轉（列優先、站架空間）→ 世界空間的四元數；facing=-1 是轉身面向攻擊者。
function basisQ(m, f, out) {
  X.set(m[0] * f, m[3], m[6] * f); Y.set(m[1] * f, m[4], m[7] * f); Z.set(m[2] * f, m[5], m[8] * f);
  return out.setFromRotationMatrix(M.makeBasis(X, Y, Z));
}

// 讀一次模型：縮回 1:1、取出綁定姿勢與檔案站架姿勢的參考資料。
export function prepare(scene) {
  let skinned = null;
  scene.traverse((o) => { if (o.isSkinnedMesh && !skinned) skinned = o; });
  if (!skinned) throw new Error('鯊魚模型沒有骨架');
  const sk = skinned.skeleton, index = Object.fromEntries(sk.bones.map((b, i) => [b.name, i]));
  const missing = [...DRIVEN, ...EXTRA].filter((name) => index[name] == null);
  if (missing.length) throw new Error('鯊魚模型缺少骨頭：' + missing.join('、'));
  // 綁定姿勢：每根骨頭在模型空間（公尺、直立、面向 +Z）的位置與旋轉。
  const bind = {}, p = new THREE.Vector3(), s = new THREE.Vector3(), inv = new THREE.Matrix4();
  let bindScale = 1;
  for (const name of [...DRIVEN, ...EXTRA]) {
    const q = new THREE.Quaternion(), pos = new THREE.Vector3();
    inv.copy(sk.boneInverses[index[name]]).invert().decompose(pos, q, s);
    bind[name] = { q, p: pos, inv: sk.boneInverses[index[name]].clone() }; if (name === 'Hips') bindScale = s.x;
  }
  // 檔案把整個角色放大了：縮回去，讓骨架的 1 公尺就是場地的 1 公尺。
  scene.updateMatrixWorld(true);
  const hips = sk.bones[index.Hips];
  scene.scale.multiplyScalar(bindScale / hips.getWorldScale(p).x);
  scene.updateMatrixWorld(true);
  const rest = {};
  for (const name of DRIVEN) {
    const bone = sk.bones[index[name]];
    rest[name] = { w: bone.getWorldQuaternion(new THREE.Quaternion()), p: bone.getWorldPosition(new THREE.Vector3()), l: bone.quaternion.clone() };
  }
  // 鎖骨與腳趾不另外驅動：固定在綁定姿勢相對於上一層骨頭的角度。
  const hold = Object.fromEntries(Object.entries(PARENT).map(([name, parent]) => [name, bind[parent].q.clone().invert().multiply(bind[name].q)]));
  const limbs = LIMBS.map((l) => {
    const u0 = rest[l.low].p.clone().sub(rest[l.up].p).normalize(), l0 = rest[l.end].p.clone().sub(rest[l.low].p).normalize();
    const n0 = new THREE.Vector3().crossVectors(u0, l0).normalize();
    return {
      ...l,
      // 這隻手（腳）自己的骨長。模型左右手臂不一樣長，所以每一肢都用自己的長度重新解一次，末端才到得了目標。
      lenU: rest[l.low].p.distanceTo(rest[l.up].p), lenL: rest[l.end].p.distanceTo(rest[l.low].p), u0, l0,
      upInv: frameQ(u0, n0, new THREE.Quaternion()).invert(),
      footInv: l.toe ? frameQ(bind[l.toe].p.clone().sub(bind[l.end].p), UP, new THREE.Quaternion()).invert() : null,
      toeYaw0: l.toe ? Math.atan2(bind[l.toe].p.x - bind[l.end].p.x, bind[l.toe].p.z - bind[l.end].p.z) : 0, // 綁定姿勢下腳尖本來就朝外的角度
    };
  });
  // 貼圖斜看時（拳套上的字、短褲的字）保持清楚。
  scene.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.map) { m.map.anisotropy = 8; m.map.needsUpdate = true; } });
  const clav = { LeftShoulder: bind.LeftArm.p.clone().sub(bind.LeftShoulder.p).normalize(), RightShoulder: bind.RightArm.p.clone().sub(bind.RightShoulder.p).normalize() };
  const springs = SPRINGS.map((sp) => ({ ...sp, pivot: new THREE.Vector3(...sp.pivot), dir: new THREE.Vector3(...sp.dir).normalize(), max: (sp.max * Math.PI) / 180 }));
  const root = hips.parent;
  return { scene, rest, bind, hold, limbs, springs, clav, rootInv: root.matrixWorld.clone().invert(), rootQ: root.getWorldQuaternion(new THREE.Quaternion()) };
}

let pending = null;
export function loadShark() {
  if (!pending) pending = new GLTFLoader().loadAsync(SHARK_URL).then((gltf) => prepare(gltf.scene)).catch((error) => { pending = null; throw error; });
  return pending;
}

const TINT = { A: new THREE.Color('#ffffff'), B: new THREE.Color('#8d97a6'), ghost: new THREE.Color('#ff6b6f') };
const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), qC = new THREE.Quaternion(), qD = new THREE.Quaternion();
const qE = new THREE.Quaternion(), qF = new THREE.Quaternion(), qG = new THREE.Quaternion(), qH = new THREE.Quaternion();
// 上臂、大腿繞自己軸線的扭轉上限（弧度）。rig 的肘膝方向是給假人用的，照單全收會把手臂擰成麻花。
const TWIST = { arm: (75 * Math.PI) / 180, leg: (60 * Math.PI) / 180 };
const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3(), vN = new THREE.Vector3(), vT = new THREE.Vector3();
const vP = new THREE.Vector3(), vQ = new THREE.Vector3(), vR = new THREE.Vector3(), mA = new THREE.Matrix4(), mB = new THREE.Matrix4(), DOWN = new THREE.Vector3(0, -1, 0);
// 腳下的柔和陰影：沒有即時陰影的畫質也看得出腳踩在地上。
let blobTexture = null;
function shadowTexture() {
  if (blobTexture) return blobTexture;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,0.62)'); grad.addColorStop(0.55, 'rgba(0,0,0,0.26)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  blobTexture = new THREE.CanvasTexture(c);
  return blobTexture;
}

// kind：'A' 示範者、'B' 夥伴（冷色調以便分辨）、'ghost' 常見錯誤對照（半透明紅）。
export function makeSharkFigure(kind, model, gearFor = null) {
  const ghost = kind === 'ghost', group = new THREE.Group(), body = cloneSkinned(model.scene);
  group.add(body);
  const bones = Object.fromEntries(DRIVEN.map((name) => [name, body.getObjectByName(name)]));
  const mats = [];
  body.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false; // 骨架會把模型帶離原點，不能用靜止姿勢的包圍球剔除
    o.castShadow = !ghost; o.receiveShadow = false;
    // 身體：帶一點水亮的皮膚質感（清漆層），讓肌肉線條在燈光下有高光；拳套的皮革比原檔再亮一點。
    const one = (m) => {
      const c = o.isSkinnedMesh
        ? new THREE.MeshPhysicalMaterial({ map: m.map, color: m.color, vertexColors: m.vertexColors, side: m.side, roughness: 0.6, metalness: 0, clearcoat: ghost ? 0 : 0.3, clearcoatRoughness: 0.4, envMapIntensity: 1.25 })
        : m.clone();
      if (!o.isSkinnedMesh && !m.map) c.roughness = Math.min(c.roughness, 0.34);
      c.userData.base = m.color.clone(); c.userData.blend = m.transparent; mats.push(c); return c;
    };
    o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
  });
  const extra = Object.fromEntries(EXTRA.map((name) => [name, body.getObjectByName(name)]));
  const blob = ghost ? null : new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.8 }));
  if (blob) { blob.rotation.x = -Math.PI / 2; blob.position.y = 0.006; blob.renderOrder = 1; group.add(blob); }
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const breathBase = bones.Spine01.scale.x, phase = kind === 'B' ? 1.9 : 0, sway = {};
  let lastAt = 0;
  const world = {}; // 這一格每根骨頭的世界旋轉
  const setWorld = (name, q, parent) => { const w = (world[name] ||= new THREE.Quaternion()).copy(q); bones[name].quaternion.copy(parent).invert().multiply(w); return w; };
  const keep = (name, local, parent) => { bones[name].quaternion.copy(local); return (world[name] ||= new THREE.Quaternion()).copy(parent).multiply(local); };
  const gear = gearFor ? gearFor(group) : null;
  const lastN = {}; // 四肢幾乎打直時沿用上一格的彎曲平面，避免扭轉亂跳
  const lastTwist = {}; // 上一格用的扭轉量：需要的扭轉接近 ±180° 時留在同一側，不會左右跳
  let look = null, solidNow = null;
  const paint = () => {
    const tint = TINT[look] || TINT.A;
    for (const m of mats) {
      m.color.copy(m.userData.base).multiply(tint);
      const faded = ghost || solidNow === false;
      m.transparent = faded || m.userData.blend; m.opacity = ghost ? 0.42 : solidNow === false ? 0.16 : 1; m.depthWrite = !faded;
      m.needsUpdate = true;
    }
  };
  const setLook = (key) => { const next = ghost ? 'ghost' : key; if (next !== look) { look = next; paint(); } };
  const setBody = (solid) => { if (!ghost && solid !== solidNow) { solidNow = solid; paint(); } };
  setLook(kind); if (!ghost) setBody(true);

  function update(j, gearKind = 'none') {
    const f = j.facing || 1, { rest, bind, hold } = model;
    const now = performance.now(), dt = lastAt ? (now - lastAt) / 1000 : 1; lastAt = now;
    // 呼吸：胸口很小幅度地起伏（減少動態效果時不動）。
    bones.Spine01.scale.setScalar(breathBase * (still ? 1 : 1 + 0.011 * Math.sin(now * 0.0019 + phase)));
    // 骨盆位置＝rig 的骨盆；之後每根骨頭只給「世界旋轉」，骨頭長度維持模型原樣。
    bones.Hips.position.set(j.pelvis[0], j.pelvis[1], j.pelvis[2]).applyMatrix4(model.rootInv);
    const qp = basisQ(j.Bp, f, qA), qc = basisQ(j.Bc, f, qB), qh = basisQ(j.Bh, f, qC);
    const hips = setWorld('Hips', qD.copy(qp).multiply(bind.Hips.q), model.rootQ);
    const s2 = setWorld('Spine02', qD.copy(qp).slerp(qc, 0.5).multiply(bind.Spine02.q), hips);
    const s1 = setWorld('Spine01', qD.copy(qp).slerp(qc, 0.8).multiply(bind.Spine01.q), s2);
    const chest = setWorld('Spine', qD.copy(qc).multiply(bind.Spine.q), s1);
    const neck = setWorld('neck', qD.copy(qc).slerp(qh, 0.5).multiply(bind.neck.q), chest);
    setWorld('Head', qD.copy(qh).multiply(bind.Head.q), neck);
    // 鎖骨：手臂往前伸、往上舉時，肩膀跟著送出去（出拳時肩膀前頂、舉手時聳起），不會只有手臂在動。
    const shoulder = (name, side) => {
      vA.fromArray(j[side + 'El']).sub(vT.fromArray(j[side + 'Sh'])).normalize();
      vB.set(0, 0, 1).applyQuaternion(qc); vC.set(0, 1, 0).applyQuaternion(qc);
      const fwd = Math.max(0, vA.dot(vB)), up = Math.max(0, vA.dot(vC));
      vN.copy(model.clav[name]).applyQuaternion(qc);
      vP.copy(vN).addScaledVector(vB, CLAVICLE.forward * fwd).addScaledVector(vC, CLAVICLE.up * up).normalize();
      return setWorld(name, qF.setFromUnitVectors(vN, vP).multiply(qE.copy(chest).multiply(hold[name])), chest);
    };
    const parents = { LeftArm: shoulder('LeftShoulder', 'l'), RightArm: shoulder('RightShoulder', 'r'), LeftUpLeg: hips, RightUpLeg: hips };
    for (const limb of model.limbs) {
      // 從模型自己的肩（髖）關節位置出發，用這一肢自己的骨長解到 rig 的末端目標（拳套中心／腳踝），
      // 肘（膝）的方向沿用 rig 的。這樣左右骨長不同、肩關節位置有出入時，拳套與腳仍然落在該在的位置。
      const leg = !!limb.toe, top = bones[limb.up];
      top.updateWorldMatrix(true, false);
      const e = top.matrixWorld.elements, root = [e[12], e[13], e[14]], rm = j[limb.b];
      const sol = ik2(root, j[limb.c], limb.lenU, limb.lenL + (leg ? 0 : BODY.fist), [rm[0] - root[0], rm[1] - root[1], rm[2] - root[2]], leg ? LIMITS.kneeMin : LIMITS.elbowMin, leg ? LIMITS.kneeMax : LIMITS.elbowMax);
      vA.fromArray(sol.mid).sub(vT.fromArray(root)).normalize();           // 上段方向
      vB.fromArray(sol.end).sub(vT.fromArray(sol.mid)).normalize();        // 下段方向
      vN.crossVectors(vA, vB);                                            // 彎曲平面（肘、膝的轉軸）
      if (vN.lengthSq() < 1e-6) vN.copy(lastN[limb.up] || vC.set(1, 0, 0)); else vN.normalize();
      (lastN[limb.up] ||= new THREE.Vector3()).copy(vN);
      // 上段骨：先算「只擺動、不扭轉」的基準（跟著上一層骨頭帶過來，再用最短的轉法對準方向），
      // 再算要讓肘（膝）轉軸完全對準 rig 需要多扭多少，把這個扭轉量夾在人體做得到的範圍內。
      qD.copy(frameQ(vA, vN, qH).multiply(limb.upInv).multiply(rest[limb.up].w));              // 完全對準轉軸的方位
      qE.copy(parents[limb.up]).multiply(rest[limb.up].l);                                       // 跟著上一層帶過來的靜止方位
      vC.copy(limb.u0).applyQuaternion(qF.copy(qE).multiply(qG.copy(rest[limb.up].w).invert()));
      qF.setFromUnitVectors(vC, vA).multiply(qE);                                               // 只擺動的基準
      qG.copy(qD).multiply(qH.copy(qF).invert());
      let twist = 2 * Math.atan2(qG.x * vA.x + qG.y * vA.y + qG.z * vA.z, qG.w);
      const prev = lastTwist[limb.up] ?? 0;
      twist += Math.round((prev - twist) / (2 * Math.PI)) * 2 * Math.PI;                        // 取離上一格（夾過的值）最近的等價角度
      const cap = leg ? TWIST.leg : TWIST.arm, angle = Math.max(-cap, Math.min(cap, twist));
      lastTwist[limb.up] = angle;
      const up = setWorld(limb.up, qG.setFromAxisAngle(vA, angle).multiply(qF), parents[limb.up]);
      // 下段骨：跟著上段骨，再用最短的轉法對準方向（單純的彎曲，不另外扭轉）。
      qE.copy(up).multiply(qH.copy(rest[limb.up].w).invert());
      vC.copy(limb.l0).applyQuaternion(qE);
      const low = setWorld(limb.low, qF.setFromUnitVectors(vC, vB).multiply(qE).multiply(rest[limb.low].w), up);
      if (!limb.toe) { keep(limb.end, rest[limb.end].l, low); continue; }
      // 腳掌：方向對準 rig 的腳尖；腳底朝上的方向在著地時是正上方（腳底貼平地面），
      // 離地時（踢擊、提膝）改跟著小腿轉，兩者依離地程度平順混合。
      const air = Math.max(0, Math.min(1, j[limb.a[0] + 'Air'] || 0));
      vC.copy(UP).applyQuaternion(qD.copy(low).multiply(qC.copy(rest[limb.low].w).invert())).lerp(UP, 1 - air).normalize();
      vT.fromArray(j[limb.t]).sub(vA.fromArray(j[limb.c])).normalize();
      const foot = setWorld(limb.end, frameQ(vT, vC, qD).multiply(limb.footInv).multiply(bind[limb.end].q), low);
      // 腳趾：著地時留在地面上（踮腳、轉腳時腳掌抬起，腳趾仍然貼地）；離地時跟著腳掌。
      qE.setFromAxisAngle(UP, Math.atan2(vT.x, vT.z) - limb.toeYaw0).multiply(bind[limb.toe].q);
      setWorld(limb.toe, qF.copy(foot).multiply(hold[limb.toe]).slerp(qE, 1 - air), foot);
    }
    // 褲管：大部分跟著大腿、一部分留給骨盆，高踢時短褲不會整片被扯走。
    for (const [name, leg] of SHORTS) {
      qE.copy(world.Hips).multiply(qG.copy(bind.Hips.q).invert()).multiply(bind[name].q);
      qF.copy(world[leg]).multiply(qG.copy(bind[leg].q).invert()).multiply(bind[name].q);
      extra[name].quaternion.copy(world[leg]).invert().multiply(qE.slerp(qF, SHORTS_FOLLOW));
    }
    // 頭帶尾巴與手臂流蘇：繞著繫住的地方擺動，帶一點慣性與重力（示意用的簡單彈簧，不是布料模擬）。
    for (const sp of model.springs) {
      const bone = extra[sp.bone], parent = bone.parent, st = (sway[sp.bone] ||= { p: new THREE.Vector3(), v: new THREE.Vector3(), on: false });
      parent.updateWorldMatrix(true, false);
      mA.multiplyMatrices(parent.matrixWorld, bind[sp.parent].inv).decompose(vP, qE, vQ);   // 上一層骨頭從綁定姿勢到現在的位移與旋轉
      vR.copy(sp.pivot).applyMatrix4(mA);                                                       // 繫住的地方（世界座標）
      vA.copy(sp.dir).applyQuaternion(qE);                                                      // 靜止時的方向
      vB.copy(vA).lerp(DOWN, sp.gravity).normalize();                                           // 加上重力後想去的方向
      vC.copy(vR).addScaledVector(vB, sp.len);
      if (!st.on || dt > 0.25 || dt <= 0) { st.p.copy(vC); st.v.set(0, 0, 0); st.on = true; }
      else {
        const h = Math.min(dt, 1 / 30), w = sp.rate;
        st.v.addScaledVector(vN.copy(vC).sub(st.p), w * w * h).multiplyScalar(Math.max(0, 1 - 2 * sp.damp * w * h));
        st.p.addScaledVector(st.v, h);
      }
      vN.copy(st.p).sub(vR); if (vN.lengthSq() < 1e-8) vN.copy(vB); vN.normalize();
      const off = vN.angleTo(vB);
      if (off > sp.max) { vN.copy(vB).applyQuaternion(qG.identity().slerp(qF.setFromUnitVectors(vB, vN), sp.max / off)); st.v.multiplyScalar(0.5); }
      st.p.copy(vR).addScaledVector(vN, sp.len);
      qF.setFromUnitVectors(vA, vN);                                                            // 這一格相對靜止方向擺了多少
      parent.matrixWorld.decompose(vP, qG, vQ);
      bone.quaternion.copy(qG).invert().multiply(qH.copy(qF).multiply(qE).multiply(bind[sp.bone].q));
      bone.position.copy(bind[sp.bone].p).applyMatrix4(mA).sub(vR).applyQuaternion(qF).add(vR).applyMatrix4(mB.copy(parent.matrixWorld).invert());
    }
    if (blob) { // 腳下陰影跟著兩腳中間，站得越開越大
      const la = j.lAn, ra = j.rAn, spread = Math.hypot(la[0] - ra[0], la[2] - ra[2]);
      blob.position.x = (la[0] + ra[0]) / 2 * 0.6 + j.pelvis[0] * 0.4; blob.position.z = (la[2] + ra[2]) / 2 * 0.6 + j.pelvis[2] * 0.4;
      blob.scale.setScalar(0.85 + spread * 0.7);
    }
    gear?.update(j, gearKind);
  }
  return {
    group, update, setBody, setLook, shark: true,
    mats: { pad: gear?.pad || { emissiveIntensity: 0 } },
    dispose: () => { for (const m of mats) m.dispose(); gear?.dispose(); if (blob) { blob.geometry.dispose(); blob.material.dispose(); } },
  };
}
