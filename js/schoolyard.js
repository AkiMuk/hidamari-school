import * as THREE from "three";

function mat(color, roughness = 0.84, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.0,
    ...extra
  });
}

// 校庭全体の地面テクスチャ（砂グラウンド＋白線トラック＋芝生＋レンガ歩道）
function createGroundTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 700;
  const ctx = canvas.getContext("2d");

  // 1. ベースのやわらかい砂地
  ctx.fillStyle = "#e6cfa8";
  ctx.fillRect(0, 0, 1024, 700);

  // やさしい砂のムラ
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,250,235,0.16)" : "rgba(185,148,98,0.08)";
    ctx.beginPath();
    ctx.arc((i * 173) % 1024, (i * 97) % 700, 36 + (i % 5) * 14, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. 右側・花壇まわりのやわらかい芝生エリア
  ctx.fillStyle = "#a9c67f";
  ctx.beginPath();
  ctx.roundRect(540, 290, 445, 365, 32);
  ctx.fill();

  // 校舎後ろ〜左右の植え込み芝生
  ctx.fillStyle = "#9ebb74";
  ctx.fillRect(0, 0, 1024, 240);

  // 3. 昇降口から校門へのレンガタイル歩道
  const drawTilePath = (x, y, w, h) => {
    ctx.fillStyle = "#d9c6ab";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(130, 104, 76, 0.28)";
    ctx.lineWidth = 2;
    for (let ty = y; ty < y + h; ty += 22) {
      ctx.beginPath();
      ctx.moveTo(x, ty);
      ctx.lineTo(x + w, ty);
      ctx.stroke();
      const offset = ((ty / 22) % 2) * 16;
      for (let tx = x + offset; tx < x + w; tx += 32) {
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx, Math.min(ty + 22, y + h));
        ctx.stroke();
      }
    }
  };
  // 昇降口前から斜めに校門へ（縦＋横でL字っぽく）
  drawTilePath(462, 265, 94, 245);
  drawTilePath(462, 465, 225, 86);
  drawTilePath(595, 465, 92, 235);

  // 4. 左側グラウンドの白線トラック＆サッカーコート
  const gx = 265;
  const gy = 485;
  ctx.strokeStyle = "rgba(255, 253, 247, 0.85)";
  ctx.lineWidth = 4;

  // 外側・内側の陸上トラック（2重の角丸トラック）
  const drawTrack = (w, h, r) => {
    ctx.beginPath();
    ctx.roundRect(gx - w / 2, gy - h / 2, w, h, r);
    ctx.stroke();
  };
  drawTrack(390, 220, 110);
  drawTrack(366, 196, 98);
  drawTrack(342, 172, 86);

  // 中央線＆センターサークル
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(gx, gy - 86);
  ctx.lineTo(gx, gy + 86);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(gx, gy, 34, 0, Math.PI * 2);
  ctx.stroke();

  // ペナルティエリア風ボックス
  ctx.strokeRect(gx - 171, gy - 44, 46, 88);
  ctx.strokeRect(gx + 125, gy - 44, 46, 88);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 校舎正面の丸時計テクスチャ
function createSchoolClockTexture(hour = 9, minute = 0) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#fffcf5";
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8a6a4d";
  ctx.lineWidth = 12;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((i / 12) * Math.PI * 2);
    ctx.fillStyle = "#5c4534";
    ctx.fillRect(-3, -100, 6, i % 3 === 0 ? 18 : 10);
    ctx.restore();
  }

  const hAngle = ((hour % 12) + minute / 60) * (Math.PI / 6);
  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(hAngle);
  ctx.strokeStyle = "#4a3728";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(0, -56);
  ctx.stroke();
  ctx.restore();

  const mAngle = minute * (Math.PI / 30);
  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(mAngle);
  ctx.strokeStyle = "#4a3728";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(0, -82);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// サッカーボールテクスチャ
function createSoccerBallTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fcfbf7";
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = "#3c434f";
  for (let y = 16; y < 128; y += 36) {
    for (let x = 16; x < 256; x += 48) {
      ctx.beginPath();
      ctx.arc(x + ((y / 36) % 2) * 24, y, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 桜の木・緑の木（1枚目の画像のようなふわっと丸いクレイ調）
function createTree(isSakura = true, scale = 1.0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.22, 1.5, 10),
    mat(0x885f41, 0.88)
  );
  trunk.position.y = 0.75;
  trunk.castShadow = true;
  g.add(trunk);

  const palette = isSakura
    ? [0xf8b9ca, 0xfcccd9, 0xf3a4bb]
    : [0x82b366, 0x93c476, 0x73a158];

  const puffs = [
    [0, 1.85, 0, 0.78],
    [-0.5, 1.6, 0.2, 0.58],
    [0.52, 1.62, -0.15, 0.62],
    [0.05, 2.25, 0.15, 0.56],
    [-0.28, 1.95, -0.4, 0.54],
    [0.32, 1.95, 0.35, 0.52]
  ];
  puffs.forEach(([x, y, z, r], idx) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat(palette[idx % palette.length], 0.86));
    p.position.set(x, y, z);
    p.castShadow = true;
    p.receiveShadow = true;
    g.add(p);
  });

  g.scale.setScalar(scale);
  return g;
}

// 木製ベンチ
function createParkBench() {
  const g = new THREE.Group();
  const wood = mat(0xc78f58, 0.8);
  const legMat = mat(0x7c5737, 0.82);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, 0.42), wood);
  seat.position.set(0, 0.36, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  g.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 0.06), wood);
  back.position.set(0, 0.62, -0.18);
  back.rotation.x = -0.15;
  back.castShadow = true;
  g.add(back);

  [-0.42, 0.42].forEach((lx) => {
    const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.36, 0.36), legMat);
    l1.position.set(lx, 0.18, 0);
    l1.castShadow = true;
    g.add(l1);
  });

  return g;
}

// 白いサッカーゴール
function createSoccerGoal() {
  const g = new THREE.Group();
  const postMat = mat(0xf7f5ef, 0.65);
  const netMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.35,
    wireframe: true
  });

  // 左右ポスト＋クロスバー（開口は +X 向き）
  [-0.78, 0.78].forEach((z) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), postMat);
    post.position.set(0, 0.525, z);
    post.castShadow = true;
    g.add(post);

    const backBase = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 8), postMat);
    backBase.rotation.z = Math.PI / 2;
    backBase.position.set(-0.31, 0.03, z);
    g.add(backBase);

    const slant = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.18, 8), postMat);
    slant.position.set(-0.31, 0.53, z);
    slant.rotation.z = -0.52;
    g.add(slant);
  });

  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.62, 8), postMat);
  crossbar.rotation.x = Math.PI / 2;
  crossbar.position.set(0, 1.04, 0);
  crossbar.castShadow = true;
  g.add(crossbar);

  // 簡易ネット
  const netBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.98, 1.52, 3, 5, 8), netMat);
  netBack.position.set(-0.31, 0.51, 0);
  g.add(netBack);

  return g;
}

// 3階建て校舎の窓ユニット
function addSchoolWindow(parent, x, y, z, w = 1.05, h = 0.62) {
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.09), mat(0x9b6b43, 0.78));
  frame.position.set(x, y, z);
  parent.add(frame);

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.12, h - 0.12, 0.1),
    new THREE.MeshStandardMaterial({
      color: 0xdcebf4,
      roughness: 0.2,
      metalness: 0.15,
      emissive: 0xfff0cc,
      emissiveIntensity: 0.18
    })
  );
  glass.position.set(x, y, z + 0.005);
  parent.add(glass);

  // 窓の桟
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, h - 0.08, 0.11), mat(0x9b6b43, 0.78));
  bar.position.set(x, y, z + 0.01);
  parent.add(bar);
}

export function buildSchoolyardDiorama() {
  const root = new THREE.Group();
  const staticColliders = [];
  const clickableObjects = [];
  const interactiveProps = [];

  const yardW = 18.0; // X: -9 ~ +9
  const yardD = 12.2; // Z: -6.1 ~ +6.1

  // ---- 1. 丸みのある木製ジオラマ台座（地面 y=0.04 より確実に下へ配置してチラつき防止）----
  const baseOuter = new THREE.Mesh(
    new THREE.BoxGeometry(yardW + 1.0, 0.44, yardD + 1.0),
    mat(0xb88450, 0.8)
  );
  baseOuter.position.set(0, -0.3, 0);
  baseOuter.receiveShadow = true;
  baseOuter.castShadow = true;
  root.add(baseOuter);

  const baseRim = new THREE.Mesh(
    new THREE.BoxGeometry(yardW + 0.74, 0.1, yardD + 0.74),
    mat(0xd7a872, 0.8)
  );
  // 上面 y = 0.015（地面の上面 y = 0.04 との重なりを完全解消）
  baseRim.position.set(0, -0.035, 0);
  baseRim.receiveShadow = true;
  root.add(baseRim);

  // ---- 2. 歩ける地面（グラウンド・芝生・歩道）----
  const groundTex = createGroundTexture();
  const groundMesh = new THREE.Mesh(
    new THREE.BoxGeometry(yardW, 0.08, yardD),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.88, metalness: 0.0 })
  );
  groundMesh.position.set(0, 0, 0);
  groundMesh.receiveShadow = true;
  groundMesh.name = "walkable_floor";
  root.add(groundMesh);
  clickableObjects.push(groundMesh);

  // ---- 3. 3階建てクリーム色校舎（1枚目の画像風）----
  const building = new THREE.Group();
  building.position.set(-0.3, 0, -3.45);
  const wallCream = mat(0xf2e3c6, 0.86);
  const wallTrim = mat(0xd8c3a0, 0.84);
  const woodDark = mat(0xb67e49, 0.78);

  // メイン3階建て本体
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(8.2, 4.7, 3.0), wallCream);
  mainBody.position.set(0, 2.35, 0);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  building.add(mainBody);

  // 基礎（木目の腰壁）
  const baseStrip = new THREE.Mesh(new THREE.BoxGeometry(8.28, 0.45, 3.06), woodDark);
  baseStrip.position.set(0, 0.225, 0);
  building.add(baseStrip);

  // 階ごとの水平モール
  [1.55, 3.1, 4.72].forEach((hy) => {
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(8.36, 0.12, 3.16), wallTrim);
    ledge.position.set(0, hy, 0);
    building.add(ledge);
  });

  // 中央の突き出し（時計＆昇降口タワー）
  const centerTower = new THREE.Mesh(new THREE.BoxGeometry(2.1, 4.9, 0.45), wallCream);
  centerTower.position.set(0, 2.45, 1.52);
  centerTower.castShadow = true;
  building.add(centerTower);

  // 校舎の丸時計
  const clockFaceMat = new THREE.MeshStandardMaterial({
    map: createSchoolClockTexture(8, 45),
    roughness: 0.65
  });
  const schoolClock = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 24), [
    woodDark,
    clockFaceMat,
    woodDark
  ]);
  schoolClock.rotation.x = Math.PI / 2;
  schoolClock.position.set(0, 4.18, 1.77);
  building.add(schoolClock);

  // 昇降口（木製切妻屋根の玄関ポーチ：クリックで1くみ教室へ戻る！）
  const porchRoofL = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 1.05), woodDark);
  porchRoofL.position.set(-0.5, 1.62, 1.98);
  porchRoofL.rotation.z = 0.34;
  porchRoofL.castShadow = true;
  building.add(porchRoofL);

  const porchRoofR = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 1.05), woodDark);
  porchRoofR.position.set(0.5, 1.62, 1.98);
  porchRoofR.rotation.z = -0.34;
  porchRoofR.castShadow = true;
  building.add(porchRoofR);

  [-0.86, 0.86].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.45, 0.12), woodDark);
    col.position.set(px, 0.725, 2.38);
    col.castShadow = true;
    building.add(col);
  });

  // 昇降口のドア
  const entranceDoor = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.32, 0.12), mat(0xa87444, 0.8));
  entranceDoor.position.set(0, 0.68, 1.74);
  building.add(entranceDoor);

  const entranceGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.75, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xe9f3f8, roughness: 0.2 })
  );
  entranceGlass.position.set(0, 0.88, 1.76);
  building.add(entranceGlass);

  // 昇降口クリックヒットボックス（教室へ戻る）
  const entranceHit = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 2.2, 1.2),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  entranceHit.position.set(0, 1.1, 1.95);
  entranceHit.userData = { interactType: "goClassroom" };
  building.add(entranceHit);
  clickableObjects.push(entranceHit);

  // 3階分の窓
  const winXs = [-3.15, -1.85, 1.85, 3.15];
  const winYs = [0.95, 2.35, 3.85];
  winYs.forEach((wy) => {
    winXs.forEach((wx) => addSchoolWindow(building, wx, wy, 1.51));
  });
  addSchoolWindow(building, 0, 2.35, 1.75, 1.25, 0.6);
  addSchoolWindow(building, 0, 3.35, 1.75, 1.25, 0.55);

  // 屋上（緑のフェンス＋階段室＋ベンチ＋プランター）
  const roofFloor = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.08, 2.75), mat(0xdcd4c6, 0.9));
  roofFloor.position.set(0, 4.78, 0);
  building.add(roofFloor);

  const roofFenceMat = mat(0x7aa686, 0.75);
  // 前後フェンス
  [-1.38, 1.38].forEach((fz) => {
    const fBar = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.06, 0.06), roofFenceMat);
    fBar.position.set(0, 5.45, fz);
    building.add(fBar);
    const fMid = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.04, 0.04), roofFenceMat);
    fMid.position.set(0, 5.12, fz);
    building.add(fMid);
  });
  // 左右フェンス
  [-4.0, 4.0].forEach((fx) => {
    const fBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.8), roofFenceMat);
    fBar.position.set(fx, 5.45, 0);
    building.add(fBar);
  });
  // 屋上階段室
  const penthouse = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 1.1), wallCream);
  penthouse.position.set(1.25, 5.3, -0.55);
  penthouse.castShadow = true;
  building.add(penthouse);
  const phCap = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.1, 1.22), wallTrim);
  phCap.position.set(1.25, 5.88, -0.55);
  building.add(phCap);

  // 屋上ベンチ＆プランター
  [-2.5, -0.5].forEach((bx) => {
    const rb = createParkBench();
    rb.scale.setScalar(0.65);
    rb.position.set(bx, 4.82, -0.75);
    building.add(rb);
  });
  [-2.8, -1.6, 2.6].forEach((px) => {
    const planter = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.25, 0.35), mat(0xc28a56, 0.85));
    planter.position.set(px, 4.95, 0.92);
    building.add(planter);
    const bush = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.18, 0.28), mat(0x7fb069, 0.85));
    bush.position.set(px, 5.12, 0.92);
    building.add(bush);
  });

  root.add(building);
  staticColliders.push({ minX: -4.65, maxX: 4.05, minZ: -5.2, maxZ: -1.15 });

  interactiveProps.push({
    type: "goClassroom",
    id: "entrance_classroom",
    label: "1くみの教室にもどる",
    position: new THREE.Vector3(-0.3, 0, -0.95)
  });

  // ---- 4. 渡り廊下 & カマボコ屋根の体育館（右側）----
  // 渡り廊下
  const walkwayRoof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 1.1), woodDark);
  walkwayRoof.position.set(4.5, 1.75, -1.9);
  walkwayRoof.castShadow = true;
  root.add(walkwayRoof);
  [3.95, 5.05].forEach((wx) => {
    [-2.35, -1.45].forEach((wz) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.75, 0.1), woodDark);
      p.position.set(wx, 0.875, wz);
      p.castShadow = true;
      root.add(p);
    });
  });

  // 体育館
  const gym = new THREE.Group();
  gym.position.set(6.65, 0, -2.05);

  const gymBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.3, 3.8), wallCream);
  gymBody.position.set(0, 1.15, 0);
  gymBody.castShadow = true;
  gymBody.receiveShadow = true;
  gym.add(gymBody);

  // カマボコ屋根（半円柱）＋前後の半円壁でピタッと閉じる
  const archRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(1.72, 1.72, 3.96, 24, 1, false, 0, Math.PI),
    mat(0xbc8652, 0.8)
  );
  archRoof.rotation.z = Math.PI / 2;
  archRoof.rotation.y = Math.PI / 2;
  archRoof.scale.set(1.0, 1.0, 0.56);
  archRoof.position.set(0, 2.28, 0);
  archRoof.castShadow = true;
  archRoof.receiveShadow = true;
  gym.add(archRoof);

  [-1.92, 1.92].forEach((gz) => {
    const gable = new THREE.Mesh(
      new THREE.CircleGeometry(1.62, 20, 0, Math.PI),
      wallCream
    );
    gable.scale.set(1.0, 0.56, 1.0);
    gable.position.set(0, 2.28, gz);
    if (gz < 0) gable.rotation.y = Math.PI;
    gym.add(gable);
  });

  // 体育館の窓＆正面入口
  addSchoolWindow(gym, 0, 1.55, 1.91, 1.8, 0.6);
  const gymDoor = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 0.1), mat(0xa67444, 0.8));
  gymDoor.position.set(0, 0.525, 1.91);
  gym.add(gymDoor);

  const gymHit = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 3.0, 4.0),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  gymHit.position.set(0, 1.5, 0);
  gymHit.userData = { interactType: "gym" };
  gym.add(gymHit);
  clickableObjects.push(gymHit);

  root.add(gym);
  staticColliders.push({ minX: 4.85, maxX: 8.45, minZ: -4.15, maxZ: 0.05 });

  interactiveProps.push({
    type: "gym",
    id: "gym_entrance",
    label: "体育館でフリースロー練習する",
    position: new THREE.Vector3(6.65, 0, 0.35)
  });

  // ---- 5. 左側グラウンド：サッカーゴール×2・蹴れるボール・鉄棒・体育倉庫 ----
  const goalLeft = createSoccerGoal();
  goalLeft.position.set(-7.15, 0.04, 2.35);
  root.add(goalLeft);
  staticColliders.push({ minX: -7.8, maxX: -7.05, minZ: 1.52, maxZ: 3.18 });

  const goalRight = createSoccerGoal();
  goalRight.rotation.y = Math.PI;
  goalRight.position.set(-1.95, 0.04, 2.35);
  root.add(goalRight);
  staticColliders.push({ minX: -2.05, maxX: -1.3, minZ: 1.52, maxZ: 3.18 });

  // 蹴れるサッカーボール！
  const ballHome = new THREE.Vector3(-4.55, 0.22, 2.35);
  const ballMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 14),
    new THREE.MeshStandardMaterial({ map: createSoccerBallTexture(), roughness: 0.65 })
  );
  ballMesh.position.copy(ballHome);
  ballMesh.castShadow = true;
  ballMesh.userData = { interactType: "soccerBall" };
  root.add(ballMesh);
  clickableObjects.push(ballMesh);

  const ballState = {
    mesh: ballMesh,
    vel: new THREE.Vector3(),
    goalCooldown: 0
  };

  // 鉄棒（青と赤の2連）
  const barGroup = new THREE.Group();
  barGroup.position.set(-7.2, 0, -1.55);
  [[-0.75, 0.95, 0x5c8ab8], [0, 1.15, 0x5c8ab8], [0.75, 0.85, 0xd46a5e]].forEach(([bx, bh, col]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, bh, 8), mat(col, 0.6));
    post.position.set(bx, bh / 2, 0);
    post.castShadow = true;
    barGroup.add(post);
  });
  const bar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.78, 8), mat(0xcfd4d9, 0.4));
  bar1.rotation.z = Math.PI / 2;
  bar1.position.set(-0.375, 0.92, 0);
  barGroup.add(bar1);
  const bar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.78, 8), mat(0xcfd4d9, 0.4));
  bar2.rotation.z = Math.PI / 2;
  bar2.position.set(0.375, 0.82, 0);
  barGroup.add(bar2);
  root.add(barGroup);
  staticColliders.push({ minX: -8.1, maxX: -6.3, minZ: -1.8, maxZ: -1.3 });

  // 体育倉庫
  const shed = new THREE.Group();
  shed.position.set(-5.65, 0, -1.85);
  const shedBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 0.85), mat(0xdcd3c4, 0.85));
  shedBody.position.y = 0.525;
  shedBody.castShadow = true;
  shed.add(shedBody);
  const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.12, 0.98), mat(0x9a8f82, 0.8));
  shedRoof.position.y = 1.1;
  shedRoof.rotation.x = 0.08;
  shed.add(shedRoof);
  const shedDoor = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.82, 0.06), mat(0x7c634d, 0.85));
  shedDoor.position.set(0, 0.42, 0.42);
  shed.add(shedDoor);
  root.add(shed);
  staticColliders.push({ minX: -6.3, maxX: -5.0, minZ: -2.35, maxZ: -1.35 });

  // ---- 6. 丸い花壇（水やりできる！）＋ベンチ＋水飲み場＋駐輪場 ----
  const flowerBed = new THREE.Group();
  flowerBed.position.set(2.8, 0, 0.65);

  const bedRim = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.92, 0.24, 20), mat(0xd9cab6, 0.88));
  bedRim.position.y = 0.12;
  bedRim.castShadow = true;
  bedRim.receiveShadow = true;
  flowerBed.add(bedRim);

  const bedSoil = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.26, 20), mat(0x7d5d43, 0.95));
  bedSoil.position.y = 0.13;
  flowerBed.add(bedSoil);

  const flowerMeshes = [];
  const flowerColors = [0xf48ba0, 0xf8d16a, 0x87b7e6, 0xfff7e6, 0xd496e6];
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2 + (i % 2) * 0.2;
    const rad = i < 5 ? 0.25 : 0.56;
    const stem = new THREE.Group();
    stem.position.set(Math.cos(ang) * rad, 0.26, Math.sin(ang) * rad);

    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), mat(0x6ea662, 0.82));
    leaf.scale.set(1.2, 0.6, 1.2);
    stem.add(leaf);

    const blossom = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 8, 8),
      mat(flowerColors[i % flowerColors.length], 0.76)
    );
    blossom.position.y = 0.08;
    stem.add(blossom);

    flowerBed.add(stem);
    flowerMeshes.push(stem);
  }

  const flowerHit = new THREE.Mesh(
    new THREE.CylinderGeometry(1.0, 1.0, 0.8, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  flowerHit.position.y = 0.4;
  flowerHit.userData = { interactType: "flowerBed" };
  flowerBed.add(flowerHit);
  clickableObjects.push(flowerHit);

  // 水やり水滴パーティクル
  const dropCount = 24;
  const dropGeo = new THREE.BufferGeometry();
  const dropPos = new Float32Array(dropCount * 3);
  dropGeo.setAttribute("position", new THREE.BufferAttribute(dropPos, 3));
  const dropMat = new THREE.PointsMaterial({ color: 0x7fd2f5, size: 0.12, transparent: true, opacity: 0 });
  const waterDrops = new THREE.Points(dropGeo, dropMat);
  flowerBed.add(waterDrops);

  root.add(flowerBed);
  staticColliders.push({ minX: 1.85, maxX: 3.75, minZ: -0.3, maxZ: 1.6 });

  interactiveProps.push({
    type: "flowerBed",
    id: "round_flower_bed",
    label: "花だんに水をあげる",
    position: new THREE.Vector3(2.8, 0, 1.75)
  });

  // 桜の見えるベンチ（座れる！）
  const yardBench = createParkBench();
  yardBench.position.set(1.1, 0.04, 2.25);
  yardBench.rotation.y = Math.PI * 0.15;
  const benchHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.9, 0.75),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  benchHit.position.y = 0.45;
  benchHit.userData = { interactType: "yardBench" };
  yardBench.add(benchHit);
  clickableObjects.push(benchHit);
  root.add(yardBench);
  staticColliders.push({ minX: 0.45, maxX: 1.75, minZ: 1.9, maxZ: 2.6 });

  const yardSeat = {
    seatPos: new THREE.Vector3(1.1, 0.12, 2.3),
    seatRotY: Math.PI * 0.15,
    approachPos: new THREE.Vector3(1.25, 0.04, 2.95),
    labelPos: new THREE.Vector3(1.1, 1.15, 2.25)
  };
  interactiveProps.push({
    type: "yardBench",
    id: "yard_bench",
    label: "桜のベンチにすわる",
    position: new THREE.Vector3(1.1, 0, 2.55)
  });

  // 駐輪場（屋根付き＋ミニ自転車2台）
  const bikeShed = new THREE.Group();
  bikeShed.position.set(6.15, 0, 3.25);
  const bsRoof = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.15), mat(0x7c8691, 0.7));
  bsRoof.position.y = 1.15;
  bsRoof.rotation.x = 0.14;
  bsRoof.castShadow = true;
  bikeShed.add(bsRoof);
  [-0.9, 0.9].forEach((bx) => {
    [-0.42, 0.42].forEach((bz) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 8), mat(0x6c727a, 0.6));
      p.position.set(bx, 0.575, bz);
      bikeShed.add(p);
    });
  });
  [-0.45, 0.35].forEach((bx, i) => {
    const wheel1 = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 16), mat(0x44484f, 0.8));
    wheel1.rotation.y = Math.PI / 2;
    wheel1.position.set(bx, 0.22, -0.22);
    const wheel2 = wheel1.clone();
    wheel2.position.z = 0.22;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.46), mat(i === 0 ? 0xd96b59 : 0x5c8ab8, 0.7));
    frame.position.set(bx, 0.36, 0);
    bikeShed.add(wheel1, wheel2, frame);
  });
  root.add(bikeShed);
  staticColliders.push({ minX: 4.95, maxX: 7.35, minZ: 2.55, maxZ: 3.95 });

  // ---- 7. レンガの校門と囲い塀・フェンス ----
  const lowWallMat = mat(0xeee2cc, 0.88);
  const brickMat = mat(0xb86d4b, 0.85);
  const fenceMat = mat(0x7c858c, 0.65);

  const addFenceSegment = (x, z, len, vertical = false) => {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(vertical ? 0.18 : len, 0.42, vertical ? len : 0.18),
      lowWallMat
    );
    wall.position.set(x, 0.21, z);
    wall.castShadow = true;
    root.add(wall);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(vertical ? 0.06 : len, 0.05, vertical ? len : 0.06),
      fenceMat
    );
    rail.position.set(x, 0.78, z);
    root.add(rail);

    const posts = Math.max(2, Math.floor(len / 0.55));
    for (let i = 0; i <= posts; i++) {
      const offset = -len / 2 + (i / posts) * len;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.38, 0.04), fenceMat);
      post.position.set(vertical ? x : x + offset, 0.6, vertical ? z + offset : z);
      root.add(post);
    }
  };

  // 手前フェンス（校門 X: 1.55 ~ 3.45 の左右）
  addFenceSegment(-3.65, 5.75, 10.2, false);
  addFenceSegment(6.15, 5.75, 5.2, false);
  // 左右フェンス
  addFenceSegment(-8.75, 0.0, 11.5, true);
  addFenceSegment(8.75, 0.0, 11.5, true);

  // 校門のレンガ柱（2本）＋開いた門扉
  [1.55, 3.45].forEach((gx, idx) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.25, 0.52), brickMat);
    pillar.position.set(gx, 0.625, 5.75);
    pillar.castShadow = true;
    root.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.6), lowWallMat);
    cap.position.set(gx, 1.3, 5.75);
    root.add(cap);

    // 開いた鉄門扉
    const gate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.06), fenceMat);
    gate.position.set(gx + (idx === 0 ? 0.35 : -0.35), 0.48, 5.45);
    gate.rotation.y = idx === 0 ? 1.15 : -1.15;
    root.add(gate);
  });

  // ---- 8. 満開の桜の木（7本）＋緑の木（2本）----
  const treeSpecs = [
    [-7.8, -4.1, true, 1.25],
    [-6.2, -4.6, false, 1.15],
    [-5.2, -3.5, true, 1.1],
    [-7.7, -2.5, true, 1.05],
    [-7.3, 4.65, true, 1.05],
    [4.4, -4.3, true, 1.2],
    [7.8, 1.5, true, 1.08],
    [7.9, 4.2, true, 1.15],
    [-0.1, 4.65, false, 1.05]
  ];
  treeSpecs.forEach(([tx, tz, isSakura, sc]) => {
    const t = createTree(isSakura, sc);
    t.position.set(tx, 0.04, tz);
    root.add(t);
    staticColliders.push({ minX: tx - 0.55, maxX: tx + 0.55, minZ: tz - 0.55, maxZ: tz + 0.55 });
  });

  // ---- 9. ひらひら舞い散る桜の花びらパーティクル ----
  const petalCount = 85;
  const petalGeo = new THREE.BufferGeometry();
  const petalPos = new Float32Array(petalCount * 3);
  for (let i = 0; i < petalCount; i++) {
    petalPos[i * 3] = (Math.random() - 0.5) * yardW;
    petalPos[i * 3 + 1] = 0.5 + Math.random() * 6.0;
    petalPos[i * 3 + 2] = (Math.random() - 0.5) * yardD;
  }
  petalGeo.setAttribute("position", new THREE.BufferAttribute(petalPos, 3));
  const petalMat = new THREE.PointsMaterial({
    color: 0xffc6d6,
    size: 0.14,
    transparent: true,
    opacity: 0.85
  });
  const sakuraPetals = new THREE.Points(petalGeo, petalMat);
  root.add(sakuraPetals);

  // 水やりアニメーション状態
  let waterTimer = 0;
  function triggerWaterFlowers() {
    waterTimer = 1.6;
  }

  // サッカーボールを蹴る
  function kickBall(fromX, fromZ, power = 5.4) {
    let dx = ballMesh.position.x - fromX;
    let dz = ballMesh.position.z - fromZ;
    let len = Math.hypot(dx, dz);
    if (len < 0.01) {
      dx = -1;
      dz = 0;
      len = 1;
    }
    ballState.vel.set((dx / len) * power, 0, (dz / len) * power);
  }

  function resetBall() {
    ballMesh.position.copy(ballHome);
    ballState.vel.set(0, 0, 0);
  }

  // 毎フレーム更新（桜の花びら・サッカーボール物理＆ゴール判定・花壇水やり）
  function update(dt, elapsed, playerPos, onGoalScored) {
    // 桜の花びらが風でひらひら舞う
    const pAttr = sakuraPetals.geometry.attributes.position;
    for (let i = 0; i < petalCount; i++) {
      let x = pAttr.getX(i) + Math.sin(elapsed * 0.9 + i) * 0.008 + 0.006;
      let y = pAttr.getY(i) - 0.012 - (i % 3) * 0.003;
      let z = pAttr.getZ(i) + Math.cos(elapsed * 0.7 + i) * 0.006;
      if (y < 0.08) {
        y = 5.2 + Math.random() * 1.5;
        x = (Math.random() - 0.5) * yardW;
        z = (Math.random() - 0.5) * yardD;
      }
      if (x > yardW / 2) x = -yardW / 2;
      pAttr.setXYZ(i, x, y, z);
    }
    pAttr.needsUpdate = true;

    // 水やりアニメーション
    if (waterTimer > 0) {
      waterTimer = Math.max(0, waterTimer - dt);
      dropMat.opacity = Math.min(1, waterTimer) * 0.85;
      const dAttr = waterDrops.geometry.attributes.position;
      for (let i = 0; i < dropCount; i++) {
        const ang = (i / dropCount) * Math.PI * 2 + elapsed * 3;
        const rad = 0.2 + ((i * 19) % 10) * 0.06;
        const py = 0.35 + ((elapsed * 2.5 + i * 0.17) % 0.85);
        dAttr.setXYZ(i, Math.cos(ang) * rad, py, Math.sin(ang) * rad);
      }
      dAttr.needsUpdate = true;

      flowerMeshes.forEach((f, idx) => {
        f.scale.setScalar(1 + Math.sin(elapsed * 12 + idx) * 0.12);
      });
    } else {
      dropMat.opacity = 0;
      flowerMeshes.forEach((f) => f.scale.setScalar(1));
    }

    // サッカーボール物理（プレイヤーが触れたらドリブルもできる！）
    if (ballState.goalCooldown > 0) {
      ballState.goalCooldown -= dt;
    }

    if (playerPos) {
      const distP = Math.hypot(
        ballMesh.position.x - playerPos.x,
        ballMesh.position.z - playerPos.z
      );
      if (distP < 0.44 && ballState.vel.length() < 2.2) {
        kickBall(playerPos.x, playerPos.z, 3.6);
      }
    }

    if (ballState.vel.lengthSq() > 0.001) {
      ballMesh.position.x += ballState.vel.x * dt;
      ballMesh.position.z += ballState.vel.z * dt;
      // 転がる回転
      ballMesh.rotation.z -= ballState.vel.x * dt * 3.5;
      ballMesh.rotation.x += ballState.vel.z * dt * 3.5;

      // 摩擦で減速
      const damping = Math.pow(0.24, dt);
      ballState.vel.multiplyScalar(damping);

      // グラウンド外周でやさしくバウンド
      if (ballMesh.position.x < -8.0) {
        ballMesh.position.x = -8.0;
        ballState.vel.x *= -0.7;
      } else if (ballMesh.position.x > 8.0) {
        ballMesh.position.x = 8.0;
        ballState.vel.x *= -0.7;
      }
      if (ballMesh.position.z < -0.7) {
        ballMesh.position.z = -0.7;
        ballState.vel.z *= -0.7;
      } else if (ballMesh.position.z > 5.2) {
        ballMesh.position.z = 5.2;
        ballState.vel.z *= -0.7;
      }

      // ゴール判定（左ゴール: x < -7.05, 右ゴール: x > -2.05, かつ z が 1.65〜3.05）
      if (
        ballState.goalCooldown <= 0 &&
        ballMesh.position.z > 1.65 &&
        ballMesh.position.z < 3.05 &&
        (ballMesh.position.x < -7.05 || ballMesh.position.x > -2.05) &&
        ballMesh.position.x > -7.9 &&
        ballMesh.position.x < -1.2
      ) {
        ballState.goalCooldown = 2.5;
        if (onGoalScored) onGoalScored();
        setTimeout(resetBall, 1400);
      }
    }
  }

  function updateClockForTime(timeKey) {
    const map = { morning: [8, 45], noon: [12, 30], sunset: [16, 15] };
    const [h, m] = map[timeKey] || [9, 0];
    const newTex = createSchoolClockTexture(h, m);
    clockFaceMat.map.dispose();
    clockFaceMat.map = newTex;
    clockFaceMat.needsUpdate = true;
  }

  return {
    root,
    clickableObjects,
    interactiveProps,
    yardSeat,
    ballMesh,
    bounds: { minX: -8.35, maxX: 8.35, minZ: -1.1, maxZ: 5.25 },
    getActiveColliders: () => staticColliders,
    kickBall,
    triggerWaterFlowers,
    update,
    updateClockForTime
  };
}
