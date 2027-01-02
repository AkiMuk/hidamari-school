import * as THREE from "three";

function mat(color, roughness = 0.82, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.0,
    ...extra
  });
}

// 温かみのある木目フローリングテクスチャ
function createNurseFloorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#dfb37e";
  ctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const plankH = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * plankH;
    const shade = ((i % 3) - 1) * 6;
    ctx.fillStyle = `rgb(${223 + shade}, ${179 + shade}, ${126 + shade})`;
    ctx.fillRect(0, y, 512, plankH - 2);

    ctx.strokeStyle = "rgba(155, 105, 55, 0.14)";
    ctx.lineWidth = 1.4;
    for (let g = 0; g < 4; g++) {
      const gy = y + 10 + g * (plankH / 4.5);
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + 2, 340, gy - 2, 512, gy);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(130, 88, 46, 0.24)";
    ctx.fillRect(0, y + plankH - 2, 512, 2);
    const jx = ((i * 173 + 90) % 410) + 45;
    ctx.fillRect(jx, y, 2, plankH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.4, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 縦板の腰壁テクスチャ
function createWainscotTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#c99661";
  ctx.fillRect(0, 0, 256, 256);

  const strips = 8;
  const w = 256 / strips;
  for (let i = 0; i < strips; i++) {
    const shade = i % 2 === 0 ? 5 : -5;
    ctx.fillStyle = `rgb(${201 + shade}, ${150 + shade}, ${97 + shade})`;
    ctx.fillRect(i * w, 0, w - 2, 256);
    ctx.fillStyle = "rgba(110, 70, 35, 0.25)";
    ctx.fillRect(i * w + w - 2, 0, 2, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// ランドルト環の視力検査表テクスチャ（イメージ図そのまま！）
function createVisionChartTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 340;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#fbfaf6";
  ctx.fillRect(0, 0, 256, 340);
  ctx.strokeStyle = "#dfd8cc";
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 334);

  const rows = [
    { y: 58, r: 24, lw: 9, dirs: [0, Math.PI, Math.PI * 0.5] },
    { y: 120, r: 18, lw: 7, dirs: [Math.PI, 0, -Math.PI * 0.5] },
    { y: 172, r: 14, lw: 5.5, dirs: [Math.PI * 0.5, -Math.PI * 0.5, 0, Math.PI] },
    { y: 218, r: 11, lw: 4.5, dirs: [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5] },
    { y: 260, r: 8.5, lw: 3.5, dirs: [Math.PI, 0, Math.PI * 0.5, -Math.PI * 0.5, 0] },
    { y: 296, r: 6.5, lw: 2.8, dirs: [-Math.PI * 0.5, Math.PI, 0, Math.PI * 0.5, Math.PI] }
  ];

  ctx.strokeStyle = "#3a312b";
  rows.forEach((row) => {
    const count = row.dirs.length;
    const span = 180;
    const startX = 128 - span / 2 + span / (count * 2);
    row.dirs.forEach((dir, i) => {
      const cx = startX + (span / count) * i;
      ctx.lineWidth = row.lw;
      ctx.beginPath();
      ctx.arc(cx, row.y, row.r, dir + 0.38, dir + Math.PI * 2 - 0.38);
      ctx.stroke();
    });
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 壁掛け時計テクスチャ
function createClockTexture(hour = 8, minute = 45) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#fffcf5";
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7a7068";
  ctx.lineWidth = 12;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((i / 12) * Math.PI * 2);
    ctx.fillStyle = "#5c4d42";
    ctx.fillRect(-3, -100, 6, i % 3 === 0 ? 18 : 10);
    ctx.restore();
  }

  const hAngle = ((hour % 12) + minute / 60) * (Math.PI / 6);
  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(hAngle);
  ctx.strokeStyle = "#4a3728";
  ctx.lineWidth = 8;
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
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(0, -82);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 救急箱の赤い十字テクスチャ
function createFirstAidTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fbfaf6";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "#d95c4e";
  ctx.fillRect(52, 26, 24, 76);
  ctx.fillRect(26, 52, 76, 24);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 保健室のベッド（白パイプフレーム＋白シーツ＆枕＋ミントグリーンの掛け布団）
function createNurseBed(isFront = false) {
  const group = new THREE.Group();
  const pipeMat = mat(0xeceae4, 0.55);
  const sheetMat = mat(0xfbfaf6, 0.88);
  const blanketMat = mat(0xbfdfd1, 0.86); // イメージ図のやさしいミント色

  const bedW = 2.05; // X方向（頭が右 +X）
  const bedD = 1.05;

  // マットレス
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.24, bedD), sheetMat);
  mattress.position.set(0, 0.44, 0);
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  group.add(mattress);

  // ミントグリーンの掛け布団（足元〜胴体をふんわり覆う）
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.27, bedD + 0.06), blanketMat);
  blanket.position.set(-0.28, 0.46, 0);
  blanket.castShadow = true;
  blanket.receiveShadow = true;
  group.add(blanket);

  // 布団の折り返し白い襟部分
  const fold = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, bedD + 0.07), sheetMat);
  fold.position.set(0.46, 0.46, 0);
  group.add(fold);

  // ふっくら白い枕（右側）
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.62), sheetMat);
  pillow.position.set(0.76, 0.62, 0);
  pillow.rotation.z = 0.08;
  pillow.castShadow = true;
  group.add(pillow);

  // 白いパイプフレーム（ヘッドボード＆フットボード＆4本脚）
  const makeBoard = (bx, bh) => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0, 0);
    [-bedD / 2, bedD / 2].forEach((bz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, bh, 10), pipeMat);
      post.position.set(0, bh / 2, bz);
      post.castShadow = true;
      bg.add(post);
    });
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, bedD + 0.04, 10), pipeMat);
    topBar.rotation.x = Math.PI / 2;
    topBar.position.set(0, bh, 0);
    bg.add(topBar);
    for (let s = -0.32; s <= 0.33; s += 0.16) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, bh - 0.35, 8), pipeMat);
      rung.position.set(0, 0.35 + (bh - 0.35) / 2, s);
      bg.add(rung);
    }
    return bg;
  };
  group.add(makeBoard(bedW / 2 + 0.03, 1.05));
  group.add(makeBoard(-bedW / 2 - 0.03, 0.85));

  if (isFront) {
    const bedHit = new THREE.Mesh(
      new THREE.BoxGeometry(bedW + 0.25, 1.0, bedD + 0.25),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    bedHit.position.set(0, 0.5, 0);
    bedHit.userData = { interactType: "nurseBed" };
    group.add(bedHit);
    return { group, hitMesh: bedHit };
  }
  return { group, hitMesh: null };
}

// コルク掲示板（健康だより）
function createHealthBoard() {
  const group = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.94, 0.06), mat(0xc28f58, 0.8));
  frame.castShadow = true;
  group.add(frame);
  const cork = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.82, 0.07), mat(0xd2a471, 0.92));
  cork.position.z = 0.006;
  group.add(cork);

  const notes = [
    [-0.42, 0.08, 0.32, 0.42, 0xfff8e2],
    [0.02, 0.15, 0.28, 0.34, 0xffe8e8],
    [0.42, 0.14, 0.24, 0.3, 0xe2f3ff],
    [-0.08, -0.2, 0.24, 0.28, 0xe8f6ec],
    [0.34, -0.18, 0.28, 0.32, 0xfff3de]
  ];
  notes.forEach(([nx, ny, nw, nh, col], i) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(nw, nh, 0.012), mat(col, 0.9));
    p.position.set(nx, ny, 0.044);
    p.rotation.z = ((i % 3) - 1) * 0.04;
    group.add(p);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), mat(0xe36c5b, 0.5));
    pin.position.set(nx, ny + nh * 0.4, 0.055);
    group.add(pin);
  });
  return group;
}

export function buildNurseDiorama() {
  const root = new THREE.Group();
  const staticColliders = [];
  const clickableObjects = [];
  const interactiveProps = [];

  const roomW = 10.4; // X: -5.2 ~ +5.2
  const roomD = 6.8;  // Z: -3.4 ~ +3.4
  const wallH = 3.45;

  // ---- 1. 木製台座（床 y=0.04 より確実に下へ配置してチラつきゼロ）----
  const baseOuter = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 1.0, 0.36, roomD + 1.0),
    mat(0xb88450, 0.78)
  );
  baseOuter.position.set(0, -0.26, 0);
  baseOuter.receiveShadow = true;
  baseOuter.castShadow = true;
  root.add(baseOuter);

  const baseRim = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 0.72, 0.1, roomD + 0.72),
    mat(0xd7a872, 0.78)
  );
  baseRim.position.set(0, -0.035, 0);
  baseRim.receiveShadow = true;
  root.add(baseRim);

  // ---- 2. 歩けるフローリング床 ----
  const floorTex = createNurseFloorTexture();
  const floorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(roomW, 0.08, roomD),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, metalness: 0.0 })
  );
  floorMesh.position.set(0, 0, 0);
  floorMesh.receiveShadow = true;
  floorMesh.name = "walkable_floor";
  root.add(floorMesh);
  clickableObjects.push(floorMesh);

  // ---- 3. 壁（クリーム漆喰＋木目腰板＋笠木）----
  const plasterMat = mat(0xf6ecd8, 0.9);
  const wainscotMat = new THREE.MeshStandardMaterial({
    map: createWainscotTexture(),
    roughness: 0.82,
    metalness: 0.0
  });
  const trimMat = mat(0xc49059, 0.78);

  // 左壁（大きな窓＋白いカーテン！）
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, roomD + 0.3), plasterMat);
  leftWall.position.set(-roomW / 2 - 0.1, wallH / 2, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  root.add(leftWall);
  const leftWain = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, roomD), wainscotMat);
  leftWain.position.set(-roomW / 2 + 0.02, 0.525, 0);
  root.add(leftWain);
  const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, roomD + 0.4), trimMat);
  leftCap.position.set(-roomW / 2 - 0.1, wallH + 0.06, 0);
  root.add(leftCap);

  // 左壁の大きな窓＋白いカーテン（イメージ図の象徴！）
  const winGlassMat = new THREE.MeshStandardMaterial({
    color: 0xf8fbf0,
    emissive: 0xfff3d4,
    emissiveIntensity: 0.75,
    roughness: 0.2
  });
  const leftWinFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.68, 2.85), trimMat);
  leftWinFrame.position.set(-roomW / 2 + 0.03, 1.92, 0.0);
  root.add(leftWinFrame);
  const leftWinGlass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.52, 2.68), winGlassMat);
  leftWinGlass.position.set(-roomW / 2 + 0.04, 1.92, 0.0);
  root.add(leftWinGlass);
  // 窓格子
  [-0.88, 0, 0.88].forEach((mz) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.56, 0.06), trimMat);
    bar.position.set(-roomW / 2 + 0.05, 1.92, mz);
    root.add(bar);
  });
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 2.72), trimMat);
  hBar.position.set(-roomW / 2 + 0.05, 1.92, 0);
  root.add(hBar);

  // 白いカーテンレール＆左右に束ねたカーテン
  const railLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 3.25, 10), mat(0xe8e2d8, 0.7));
  railLeft.rotation.x = Math.PI / 2;
  railLeft.position.set(-roomW / 2 + 0.16, 2.85, 0);
  root.add(railLeft);
  const whiteCurtainMat = mat(0xfbf8f0, 0.9);
  [-1.35, 1.35].forEach((cz) => {
    const cTop = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 1.05, 12), whiteCurtainMat);
    cTop.position.set(-roomW / 2 + 0.17, 2.3, cz);
    cTop.castShadow = true;
    root.add(cTop);
    const cBot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 0.92, 12), whiteCurtainMat);
    cBot.position.set(-roomW / 2 + 0.17, 1.35, cz);
    cBot.castShadow = true;
    root.add(cBot);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 8, 14), mat(0xe2d4bc, 0.85));
    tie.rotation.x = Math.PI / 2;
    tie.position.set(-roomW / 2 + 0.17, 1.78, cz);
    root.add(tie);
  });

  // 奥壁
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.3, wallH, 0.22), plasterMat);
  backWall.position.set(0, wallH / 2, -roomD / 2 - 0.1);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  root.add(backWall);
  const backWain = new THREE.Mesh(new THREE.BoxGeometry(roomW, 1.05, 0.06), wainscotMat);
  backWain.position.set(0, 0.525, -roomD / 2 + 0.02);
  root.add(backWain);
  const backCap = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.4, 0.12, 0.32), trimMat);
  backCap.position.set(0, wallH + 0.06, -roomD / 2 - 0.1);
  root.add(backCap);

  // 右壁
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, roomD + 0.3), plasterMat);
  rightWall.position.set(roomW / 2 + 0.1, wallH / 2, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  root.add(rightWall);
  const rightWain = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, roomD), wainscotMat);
  rightWain.position.set(roomW / 2 - 0.02, 0.525, 0);
  root.add(rightWain);
  const rightCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, roomD + 0.4), trimMat);
  rightCap.position.set(roomW / 2 + 0.1, wallH + 0.06, 0);
  root.add(rightCap);

  // ---- 4. 左手前：保健の先生のデスク・ミニキャビネット・丸スツール ----
  const deskGroup = new THREE.Group();
  deskGroup.position.set(-3.75, 0.04, 0.65);
  const woodTop = mat(0xe3bc88, 0.76);
  const woodMid = mat(0xcf9b64, 0.8);

  const dTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 1.85), woodTop);
  dTop.position.set(0, 0.74, 0);
  dTop.castShadow = true;
  dTop.receiveShadow = true;
  deskGroup.add(dTop);

  // 引き出し3段（手前側）
  const drawerUnit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 0.55), woodMid);
  drawerUnit.position.set(0.04, 0.36, 0.56);
  drawerUnit.castShadow = true;
  deskGroup.add(drawerUnit);
  // 反対側の脚板
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 0.08), woodMid);
  leftLeg.position.set(0.04, 0.36, -0.82);
  leftLeg.castShadow = true;
  deskGroup.add(leftLeg);

  // デスク上の小物（卓上ランプ・クリップボード・目覚まし時計・本立て・多肉鉢植え2つ）
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.42), mat(0x9a6f47, 0.8));
  clip.position.set(0.05, 0.79, 0.05);
  deskGroup.add(clip);
  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.34), mat(0xffffff, 0.9));
  paper.position.set(0.05, 0.795, 0.05);
  deskGroup.add(paper);

  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.14, 12), mat(0xf5f0e6, 0.6));
  lampShade.position.set(-0.35, 1.05, -0.52);
  lampShade.rotation.z = -0.35;
  deskGroup.add(lampShade);
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.32, 8), mat(0xc4b9a8, 0.6));
  lampPost.position.set(-0.42, 0.92, -0.55);
  deskGroup.add(lampPost);

  // 小さな多肉鉢植え2つ
  [[0.32, 0.45], [0.35, 0.72]].forEach(([px, pz], idx) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.1, 10), mat(0xeadac4, 0.85));
    pot.position.set(px, 0.83, pz);
    deskGroup.add(pot);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mat(idx === 0 ? 0x7cb072 : 0x6ca164, 0.82));
    leaf.scale.set(1.1, 0.7, 1.1);
    leaf.position.set(px, 0.9, pz);
    deskGroup.add(leaf);
  });

  // 先生の椅子
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), mat(0xf2e7d2, 0.86));
  chairSeat.position.set(-0.55, 0.44, 0.05);
  chairSeat.castShadow = true;
  deskGroup.add(chairSeat);
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 0.4), woodMid);
  chairBack.position.set(-0.76, 0.72, 0.05);
  chairBack.castShadow = true;
  deskGroup.add(chairBack);

  root.add(deskGroup);

  // 左手前のミニキャビネット＋ティッシュ箱
  const miniCab = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.76), woodMid);
  miniCab.position.set(-4.65, 0.43, 2.25);
  miniCab.castShadow = true;
  root.add(miniCab);
  const tissue1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.16), mat(0xe3c398, 0.85));
  tissue1.position.set(-4.65, 0.88, 2.25);
  root.add(tissue1);

  staticColliders.push({ minX: -5.1, maxX: -2.9, minZ: -0.45, maxZ: 2.75 });

  // デスク横のクリーム色丸スツール（座れる！）
  const stoolGroup = new THREE.Group();
  stoolGroup.position.set(-2.35, 0.04, 1.55);
  const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 18), mat(0xf3ead6, 0.88));
  cushion.position.y = 0.44;
  cushion.castShadow = true;
  stoolGroup.add(cushion);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.38, 8), woodMid);
    leg.position.set(Math.cos(a) * 0.18, 0.19, Math.sin(a) * 0.18);
    stoolGroup.add(leg);
  }
  const stoolHit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.65, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  stoolHit.position.y = 0.32;
  stoolHit.userData = { interactType: "nurseStool" };
  stoolGroup.add(stoolHit);
  root.add(stoolGroup);
  clickableObjects.push(stoolHit);
  staticColliders.push({ minX: -2.7, maxX: -2.0, minZ: 1.2, maxZ: 1.9 });

  const stoolSeat = {
    seatPos: new THREE.Vector3(-2.35, 0.14, 1.55),
    seatRotY: -Math.PI * 0.35,
    approachPos: new THREE.Vector3(-1.75, 0.04, 1.65),
    labelPos: new THREE.Vector3(-2.35, 1.05, 1.55)
  };
  interactiveProps.push({
    type: "nurseStool",
    id: "nurse_stool",
    label: "丸スツールにすわる",
    position: new THREE.Vector3(-2.1, 0, 1.55)
  });

  // ---- 5. 奥壁：薬品棚・両開き引き戸・時計・手洗い台・身長計・掲示板・視力検査表 ----
  // 白いガラス扉の薬品棚（左奥：赤十字救急箱＆薬ビンがクッキリ見える！）
  const medCab = new THREE.Group();
  medCab.position.set(-4.35, 0.04, -2.92);
  const mcLower = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.56), mat(0xf6f3ec, 0.78));
  mcLower.position.y = 0.31;
  mcLower.castShadow = true;
  medCab.add(mcLower);
  const mcBack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.12, 0.24), mat(0xf6f3ec, 0.8));
  mcBack.position.set(0, 1.18, -0.16);
  mcBack.castShadow = true;
  medCab.add(mcBack);
  // 左右枠・天板・棚板
  [-0.44, 0.44].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.12, 0.56), mat(0xf6f3ec, 0.78));
    side.position.set(sx, 1.18, 0);
    medCab.add(side);
  });
  [0.64, 1.14, 1.72].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.56), mat(0xf2ede4, 0.78));
    shelf.position.set(0, sy, 0);
    medCab.add(shelf);
  });
  // 棚の中の赤い十字の救急箱＆薬ビン（ガラス越しにハッキリ見える位置！）
  const aidBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.26, 0.24),
    new THREE.MeshStandardMaterial({ map: createFirstAidTexture(), roughness: 0.72 })
  );
  aidBox.position.set(-0.2, 0.82, 0.08);
  medCab.add(aidBox);
  [0x8ccab7, 0xe8b57c, 0x91b8d8, 0xf09ca8].forEach((c, i) => {
    const btl = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.19, 10), mat(c, 0.55));
    btl.position.set(-0.26 + i * 0.17, 1.28, 0.08);
    medCab.add(btl);
  });
  const mcGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 1.04, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xeaf6f8, transparent: true, opacity: 0.26, roughness: 0.15 })
  );
  mcGlass.position.set(0, 1.18, 0.27);
  medCab.add(mcGlass);
  root.add(medCab);
  staticColliders.push({ minX: -4.95, maxX: -3.75, minZ: -3.35, maxZ: -2.45 });

  // 木製両開き引き戸（廊下へもどる出口！）
  const exitDoor = new THREE.Group();
  exitDoor.position.set(-2.2, 1.25, -roomD / 2 + 0.06);
  const dFrame = new THREE.Mesh(new THREE.BoxGeometry(1.96, 2.55, 0.14), trimMat);
  exitDoor.add(dFrame);
  const dPanels = new THREE.Mesh(new THREE.BoxGeometry(1.78, 2.02, 0.16), mat(0xd29c64, 0.78));
  dPanels.position.y = -0.22;
  exitDoor.add(dPanels);
  // 左右のドアガラス＆上部の欄間ガラス
  [-0.44, 0.44].forEach((gx) => {
    const g = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.18), winGlassMat);
    g.position.set(gx, 0.22, 0);
    exitDoor.add(g);
  });
  const transom = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.36, 0.16), winGlassMat);
  transom.position.set(0, 1.02, 0);
  exitDoor.add(transom);

  const exitHit = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 2.6, 0.45),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  exitHit.userData = { interactType: "goClassroomFromNurse" };
  exitDoor.add(exitHit);
  root.add(exitDoor);
  clickableObjects.push(exitHit);

  const exitMat = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.022, 0.85), mat(0xdff2ec, 0.88));
  exitMat.position.set(-2.2, 0.052, -roomD / 2 + 0.56);
  exitMat.userData = { interactType: "goClassroomFromNurse" };
  root.add(exitMat);
  clickableObjects.push(exitMat);

  interactiveProps.push({
    type: "goClassroomFromNurse",
    id: "nurse_exit",
    label: "1くみの廊下へもどる",
    position: new THREE.Vector3(-2.2, 0, -roomD / 2 + 0.85)
  });

  // 壁掛け時計（洗面台の上）
  const clockFaceMat = new THREE.MeshStandardMaterial({
    map: createClockTexture(8, 45),
    roughness: 0.7
  });
  const clockMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 24), [
    mat(0x88817a, 0.65),
    clockFaceMat,
    mat(0x88817a, 0.65)
  ]);
  clockMesh.rotation.x = Math.PI / 2;
  clockMesh.position.set(-0.25, 2.55, -roomD / 2 + 0.08);
  root.add(clockMesh);

  // 白い手洗い洗面台＋ハンドソープ＋タオル
  const sinkGroup = new THREE.Group();
  sinkGroup.position.set(-0.35, 0.04, -roomD / 2 + 0.34);
  const basin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.48), mat(0xfbfaf7, 0.45));
  basin.position.y = 0.82;
  basin.castShadow = true;
  sinkGroup.add(basin);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.36, 10), mat(0xb8bec4, 0.4));
  pipe.position.set(0, 0.58, -0.05);
  sinkGroup.add(pipe);
  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.18, 8), mat(0xcfd4d9, 0.35));
  faucet.position.set(0, 0.98, -0.15);
  sinkGroup.add(faucet);
  const soap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.14, 10), mat(0x9bd3e6, 0.5));
  soap.position.set(-0.24, 0.99, -0.12);
  sinkGroup.add(soap);
  // タオル
  const towel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.04), mat(0xf4e8d2, 0.92));
  towel.position.set(0.56, 0.85, -0.24);
  sinkGroup.add(towel);

  const sinkHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 1.0, 0.7),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  sinkHit.position.y = 0.85;
  sinkHit.userData = { interactType: "nurseSink" };
  sinkGroup.add(sinkHit);
  root.add(sinkGroup);
  clickableObjects.push(sinkHit);

  interactiveProps.push({
    type: "nurseSink",
    id: "nurse_sink",
    label: "手をあらう",
    position: new THREE.Vector3(-0.35, 0, -roomD / 2 + 0.9)
  });

  // 身長・体重計（クリックで測定バーが動く！）
  const scaleGroup = new THREE.Group();
  scaleGroup.position.set(0.75, 0.04, -roomD / 2 + 0.42);
  const scaleBase = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.58), mat(0xf4f1eb, 0.65));
  scaleBase.position.y = 0.06;
  scaleBase.castShadow = true;
  scaleGroup.add(scaleBase);
  const scalePad = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.44), mat(0xc7c3bc, 0.85));
  scalePad.position.y = 0.13;
  scaleGroup.add(scalePad);
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.98, 0.08), mat(0xebe6dd, 0.6));
  pole.position.set(0, 1.04, -0.2);
  pole.castShadow = true;
  scaleGroup.add(pole);

  // 動く身長測定バー
  const measureBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.34), mat(0xd8a670, 0.75));
  measureBar.position.set(0, 1.68, -0.05);
  measureBar.castShadow = true;
  scaleGroup.add(measureBar);

  const scaleHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 2.1, 0.75),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  scaleHit.position.y = 1.05;
  scaleHit.userData = { interactType: "heightScale" };
  scaleGroup.add(scaleHit);
  root.add(scaleGroup);
  clickableObjects.push(scaleHit);

  staticColliders.push({ minX: -0.9, maxX: 1.15, minZ: -3.4, maxZ: -2.6 });

  interactiveProps.push({
    type: "heightScale",
    id: "height_scale",
    label: "身長・体重をはかる",
    position: new THREE.Vector3(0.75, 0, -roomD / 2 + 1.05)
  });

  // 健康だよりコルク掲示板
  const healthBoard = createHealthBoard();
  healthBoard.position.set(2.35, 1.95, -roomD / 2 + 0.08);
  root.add(healthBoard);

  // ランドルト環の視力検査表（クリックで視力検査ミニゲーム！）
  const chartMat = new THREE.MeshStandardMaterial({
    map: createVisionChartTexture(),
    roughness: 0.85
  });
  const visionChart = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.05, 0.04), [
    mat(0xe6dfd3), mat(0xe6dfd3), mat(0xe6dfd3), mat(0xe6dfd3), chartMat, mat(0xe6dfd3)
  ]);
  visionChart.position.set(3.65, 1.95, -roomD / 2 + 0.08);
  visionChart.castShadow = true;
  root.add(visionChart);

  const visionHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 1.3, 0.4),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  visionHit.position.set(3.65, 1.95, -roomD / 2 + 0.16);
  visionHit.userData = { interactType: "visionTest" };
  root.add(visionHit);
  clickableObjects.push(visionHit);

  interactiveProps.push({
    type: "visionTest",
    id: "vision_chart",
    label: "視力検査をやってみる",
    position: new THREE.Vector3(2.8, 0, -roomD / 2 + 1.45)
  });

  // ---- 6. 右側：2台の保健室ベッド＆開閉できるミント×クリームの仕切りカーテン ----
  const backBed = createNurseBed(false);
  backBed.group.position.set(3.35, 0.04, -1.65);
  root.add(backBed.group);

  const frontBed = createNurseBed(true);
  frontBed.group.position.set(3.35, 0.04, 1.25);
  root.add(frontBed.group);
  clickableObjects.push(frontBed.hitMesh);

  // 枕元サイドテーブル（奥＆手前）＋ティッシュ箱
  [[-1.65, false], [0.2, true], [2.25, false]].forEach(([sz, hasTissue], idx) => {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.48), woodMid);
    st.position.set(idx === 0 ? 4.65 : 4.55, 0.32, sz);
    st.castShadow = true;
    root.add(st);
    if (hasTissue) {
      const tb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.14), mat(0xe3c398, 0.85));
      tb.position.set(4.55, 0.65, sz);
      root.add(tb);
    }
  });

  // 手前ベッド足元の木製丸スツール
  const smallStool = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.42, 14), woodMid);
  smallStool.position.set(1.55, 0.25, 1.55);
  smallStool.castShadow = true;
  root.add(smallStool);

  staticColliders.push({ minX: 2.15, maxX: 5.1, minZ: -2.35, maxZ: 2.55 });
  staticColliders.push({ minX: 1.25, maxX: 1.85, minZ: 1.25, maxZ: 1.85 });

  const bedSeat = {
    seatPos: new THREE.Vector3(2.95, 0.19, 1.72),
    seatRotY: 0,
    approachPos: new THREE.Vector3(2.95, 0.04, 2.75),
    labelPos: new THREE.Vector3(3.35, 1.25, 1.25)
  };
  interactiveProps.push({
    type: "nurseBed",
    id: "nurse_bed",
    label: "ベッドに腰かけて休む",
    position: new THREE.Vector3(2.95, 0, 2.55)
  });

  // 天井吊りの白いU字カーテンレール＋開閉できるミント＆クリームカーテン！
  const railMat = mat(0xf0ece4, 0.55);
  const railY = 2.65;
  // 横バー＆奥バー＆吊り支柱
  const railFront = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.4, 10), railMat);
  railFront.rotation.z = Math.PI / 2;
  railFront.position.set(3.45, railY, -0.2);
  root.add(railFront);
  const railSide = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.9, 10), railMat);
  railSide.rotation.x = Math.PI / 2;
  railSide.position.set(1.75, railY, -1.65);
  root.add(railSide);
  [[1.75, -0.2], [3.6, -0.2]].forEach(([rx, rz]) => {
    const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.78, 8), railMat);
    hanger.position.set(rx, railY + 0.39, rz);
    root.add(hanger);
  });

  // 開閉できる2トーン仕切りカーテン（上がミント、下がクリーム！）
  const curtainGroup = new THREE.Group();
  curtainGroup.position.set(4.65, 1.48, -0.2);
  const curtainTop = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.72, 0.08), mat(0xcce2d6, 0.9));
  curtainTop.position.set(-0.5, 0.76, 0);
  curtainTop.castShadow = true;
  curtainGroup.add(curtainTop);
  const curtainBot = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.52, 0.08), mat(0xf4ead2, 0.9));
  curtainBot.position.set(-0.5, -0.36, 0);
  curtainBot.castShadow = true;
  curtainGroup.add(curtainBot);

  const curtainHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.3, 0.35),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  curtainHit.position.set(-0.5, 0, 0);
  curtainHit.userData = { interactType: "nurseCurtain" };
  curtainGroup.add(curtainHit);
  root.add(curtainGroup);
  clickableObjects.push(curtainHit);

  // カーテン伸縮アニメーション＆身長計アニメーション
  let curtainClosed = false;
  let measureAnim = 0;

  function toggleCurtain() {
    curtainClosed = !curtainClosed;
    return curtainClosed;
  }

  function triggerHeightMeasure() {
    measureAnim = 1.0;
  }

  // ---- 7. ひだまりの光の粒子 ----
  const pCount = 34;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * (roomW - 1.2);
    pPos[i * 3 + 1] = 0.6 + Math.random() * 2.3;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * (roomD - 1.2);
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const dustParticles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0xfff3c4, size: 0.075, transparent: true, opacity: 0.6 })
  );
  root.add(dustParticles);

  function update(dt, elapsed) {
    // カーテンの滑らかな開閉（scale.x を 0.85 〜 2.75 で伸縮！）
    const targetScaleX = curtainClosed ? 2.75 : 0.85;
    curtainGroup.scale.x = THREE.MathUtils.lerp(curtainGroup.scale.x, targetScaleX, Math.min(1, dt * 7));

    // 身長計の測定バーアニメーション
    if (measureAnim > 0) {
      measureAnim = Math.max(0, measureAnim - dt * 0.9);
      measureBar.position.y = 1.48 + Math.sin(measureAnim * Math.PI) * 0.34;
    } else {
      measureBar.position.y = THREE.MathUtils.lerp(measureBar.position.y, 1.68, dt * 5);
    }

    const posAttr = dustParticles.geometry.attributes.position;
    for (let i = 0; i < pCount; i++) {
      let y = posAttr.getY(i) + Math.sin(elapsed * 0.7 + i) * 0.0011;
      if (y > 3.0) y = 0.6;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;
  }

  function updateClockForTime(timeKey) {
    const map = { morning: [8, 45], noon: [12, 30], sunset: [16, 15] };
    const [h, m] = map[timeKey] || [9, 0];
    const newTex = createClockTexture(h, m);
    clockFaceMat.map.dispose();
    clockFaceMat.map = newTex;
    clockFaceMat.needsUpdate = true;
  }

  return {
    root,
    clickableObjects,
    interactiveProps,
    stoolSeat,
    bedSeat,
    bounds: { minX: -4.65, maxX: 4.5, minZ: -2.95, maxZ: 2.95 },
    getActiveColliders: () => staticColliders,
    toggleCurtain,
    triggerHeightMeasure,
    update,
    updateClockForTime
  };
}
