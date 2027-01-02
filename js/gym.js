import * as THREE from "three";

function mat(color, roughness = 0.82, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.0,
    ...extra
  });
}

// 体育館のメープル木目バスケットコート床テクスチャ
function createGymFloorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");

  // 明るいメープル木目ベース
  ctx.fillStyle = "#e6be86";
  ctx.fillRect(0, 0, 1024, 680);

  const strips = 24;
  const sh = 680 / strips;
  for (let i = 0; i < strips; i++) {
    const shade = ((i % 3) - 1) * 5;
    ctx.fillStyle = `rgb(${230 + shade}, ${190 + shade}, ${134 + shade})`;
    ctx.fillRect(0, i * sh, 1024, sh - 1.5);
    ctx.fillStyle = "rgba(155, 110, 60, 0.14)";
    ctx.fillRect(0, i * sh + sh - 1.5, 1024, 1.5);
  }

  // 右側のペイントエリア（やわらかいコーラルオレンジ）
  ctx.fillStyle = "rgba(230, 134, 96, 0.34)";
  ctx.fillRect(675, 225, 275, 230);

  // コートの白線
  ctx.strokeStyle = "rgba(255, 253, 248, 0.88)";
  ctx.lineWidth = 6;
  // 外枠
  ctx.strokeRect(185, 65, 765, 550);

  // センターライン＆センターサークル
  ctx.beginPath();
  ctx.moveTo(430, 65);
  ctx.lineTo(430, 615);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(430, 340, 82, 0, Math.PI * 2);
  ctx.stroke();

  // ペイントエリア枠
  ctx.strokeRect(675, 225, 275, 230);

  // フリースローサークル
  ctx.beginPath();
  ctx.arc(675, 340, 74, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.save();
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.arc(675, 340, 74, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();
  ctx.restore();

  // 3ポイントアーク
  ctx.beginPath();
  ctx.arc(900, 340, 265, Math.PI * 0.56, Math.PI * 1.44);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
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
  tex.repeat.set(5, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// バスケットボールのテクスチャ（オレンジ＋黒シーム）
function createBasketballTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#df7838";
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = "#3a271c";
  ctx.lineWidth = 4;
  // 赤道ライン
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(256, 64);
  ctx.stroke();

  // 縦シーム
  [64, 192].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  });

  // カーブシーム
  ctx.beginPath();
  ctx.ellipse(64, 64, 42, 62, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(192, 64, 42, 62, 0, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// バックボードのテクスチャ（白ボード＋赤い四角枠）
function createBackboardTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#fffdf7";
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = "#d95b4c";
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 172);
  ctx.lineWidth = 8;
  ctx.strokeRect(86, 86, 84, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 壁掛けデジタル風スコアボードのテクスチャ
function createScoreboardTexture(score = 0, best = 0) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#2b3833";
  ctx.fillRect(0, 0, 384, 160);
  ctx.strokeStyle = "#b88450";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 374, 150);

  ctx.fillStyle = "#f7eedc";
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("🏀 FREE THROW SCORE", 192, 38);

  ctx.fillStyle = "#9fd9b8";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("SCORE", 110, 72);
  ctx.fillStyle = "#ffe082";
  ctx.fillText("BEST", 274, 72);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 52px monospace";
  ctx.fillText(String(score).padStart(2, "0"), 110, 130);
  ctx.fillStyle = "#ffe082";
  ctx.fillText(String(best).padStart(2, "0"), 274, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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
  ctx.strokeStyle = "#8a6a4d";
  ctx.lineWidth = 10;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((i / 12) * Math.PI * 2);
    ctx.fillStyle = "#5c4534";
    ctx.fillRect(-3, -102, 6, i % 3 === 0 ? 18 : 10);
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

// 5段の跳び箱
function createVaultingBox() {
  const g = new THREE.Group();
  const colors = [0xdba76e, 0xd19a60, 0xc78e54, 0xdba76e, 0xd19a60];
  for (let i = 0; i < 5; i++) {
    const w = 0.86 - i * 0.08;
    const d = 1.08 - i * 0.05;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), mat(colors[i], 0.82));
    seg.position.y = 0.08 + i * 0.165;
    seg.castShadow = true;
    seg.receiveShadow = true;
    g.add(seg);
  }
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.9), mat(0xf6f0e4, 0.88));
  pad.position.y = 0.94;
  pad.castShadow = true;
  g.add(pad);
  return g;
}

export function buildGymDiorama() {
  const root = new THREE.Group();
  const staticColliders = [];
  const clickableObjects = [];
  const interactiveProps = [];

  const roomW = 11.6; // X: -5.8 ~ +5.8
  const roomD = 7.8;  // Z: -3.9 ~ +3.9
  const wallH = 4.2;

  // ---- 1. ジオラマ木製台座（床 y=0.04 より確実に下げてチラつきゼロ）----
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

  // ---- 2. 歩けるバスケットコート床 ----
  const floorTex = createGymFloorTexture();
  const floorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(roomW, 0.08, roomD),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.74, metalness: 0.0 })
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
  const trimMat = mat(0xc28e58, 0.78);

  // 左壁
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, roomD + 0.3), plasterMat);
  leftWall.position.set(-roomW / 2 - 0.1, wallH / 2, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  root.add(leftWall);
  const leftWain = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.25, roomD), wainscotMat);
  leftWain.position.set(-roomW / 2 + 0.02, 0.625, 0);
  root.add(leftWain);
  const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, roomD + 0.4), trimMat);
  leftCap.position.set(-roomW / 2 - 0.1, wallH + 0.06, 0);
  root.add(leftCap);

  // 奥壁
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.3, wallH, 0.22), plasterMat);
  backWall.position.set(0, wallH / 2, -roomD / 2 - 0.1);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  root.add(backWall);
  const backWain = new THREE.Mesh(new THREE.BoxGeometry(roomW, 1.25, 0.06), wainscotMat);
  backWain.position.set(0, 0.625, -roomD / 2 + 0.02);
  root.add(backWain);
  const backCap = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.4, 0.12, 0.32), trimMat);
  backCap.position.set(0, wallH + 0.06, -roomD / 2 - 0.1);
  root.add(backCap);

  // 右壁（バスケットゴール側）
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, roomD + 0.3), plasterMat);
  rightWall.position.set(roomW / 2 + 0.1, wallH / 2, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  root.add(rightWall);
  const rightWain = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.25, roomD), wainscotMat);
  rightWain.position.set(roomW / 2 - 0.02, 0.625, 0);
  root.add(rightWain);
  const rightCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, roomD + 0.4), trimMat);
  rightCap.position.set(roomW / 2 + 0.1, wallH + 0.06, 0);
  root.add(rightCap);

  // 奥壁の高窓×4（体育館らしい採光）
  const winGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf0,
    emissive: 0xfff0cc,
    emissiveIntensity: 0.72,
    roughness: 0.2
  });
  [-3.8, -1.3, 1.3, 3.8].forEach((wx) => {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.72, 0.1), trimMat);
    wf.position.set(wx, 3.55, -roomD / 2 + 0.02);
    root.add(wf);
    const wg = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.56, 0.12), winGlassMat);
    wg.position.set(wx, 3.55, -roomD / 2 + 0.03);
    root.add(wg);
  });

  // ---- 4. 左壁：体育館ステージ＆えんじ色の幕＆ピアノ＆校庭出口 ----
  const stage = new THREE.Group();
  stage.position.set(-5.05, 0.04, -1.3);
  const stageBase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.56, 4.4), mat(0xc7915a, 0.8));
  stageBase.position.y = 0.28;
  stageBase.castShadow = true;
  stageBase.receiveShadow = true;
  stage.add(stageBase);

  const stageStep = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 1.3), mat(0xd8a670, 0.8));
  stageStep.position.set(0.84, 0.14, 0);
  stageStep.castShadow = true;
  stage.add(stageStep);

  // えんじ色の緞帳カーテン（左右＋上部）
  const curtainMat = mat(0x8c3c47, 0.88);
  const curtainTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.45, 4.4), curtainMat);
  curtainTop.position.set(0.58, 3.4, 0);
  stage.add(curtainTop);
  [-2.0, 2.0].forEach((cz) => {
    const sideC = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.75, 0.45), curtainMat);
    sideC.position.set(0.52, 1.95, cz);
    sideC.castShadow = true;
    stage.add(sideC);
  });

  // ステージ上の演台
  const podium = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, 0.62), mat(0x9e6c3f, 0.78));
  podium.position.set(0.2, 0.92, 0);
  podium.castShadow = true;
  stage.add(podium);

  root.add(stage);
  staticColliders.push({ minX: -5.8, maxX: -4.05, minZ: -3.6, maxZ: 0.95 });

  // アップライトピアノ（ステージの横）
  const piano = new THREE.Group();
  piano.position.set(-3.35, 0.04, -3.35);
  const pBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.05, 0.56), mat(0x3a3738, 0.55));
  pBody.position.y = 0.525;
  pBody.castShadow = true;
  piano.add(pBody);
  const pKeys = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.22), mat(0xfcfaf4, 0.65));
  pKeys.position.set(0, 0.68, 0.34);
  piano.add(pKeys);
  const pBench = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.28), mat(0x4a4344, 0.7));
  pBench.position.set(0, 0.21, 0.64);
  piano.add(pBench);
  root.add(piano);
  staticColliders.push({ minX: -4.0, maxX: -2.7, minZ: -3.85, maxZ: -2.55 });

  // 校庭へ戻る両開き出入口（左手前）
  const exitDoor = new THREE.Group();
  exitDoor.position.set(-roomW / 2 + 0.06, 1.25, 2.35);
  const dFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.45, 1.75), trimMat);
  exitDoor.add(dFrame);
  const dPanel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 1.56), mat(0xd29c64, 0.78));
  exitDoor.add(dPanel);
  const dGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.85, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xfff5f8, emissive: 0xffe4ec, emissiveIntensity: 0.3 })
  );
  dGlass.position.y = 0.5;
  exitDoor.add(dGlass);
  const exitHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 2.5, 1.85),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  exitHit.userData = { interactType: "goSchoolyardFromGym" };
  exitDoor.add(exitHit);
  root.add(exitDoor);
  clickableObjects.push(exitHit);

  const exitMat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.024, 1.6), mat(0xf5c4d1, 0.85));
  exitMat.position.set(-roomW / 2 + 0.62, 0.054, 2.35);
  exitMat.userData = { interactType: "goSchoolyardFromGym" };
  root.add(exitMat);
  clickableObjects.push(exitMat);

  interactiveProps.push({
    type: "goSchoolyardFromGym",
    id: "gym_exit",
    label: "桜の校庭へもどる",
    position: new THREE.Vector3(-roomW / 2 + 0.8, 0, 2.35)
  });

  // ---- 5. 奥壁：スコアボード・時計・跳び箱・体操マット・ボールかご ----
  let boardScore = 0;
  let boardBest = 0;
  const scoreboardMat = new THREE.MeshStandardMaterial({
    map: createScoreboardTexture(boardScore, boardBest),
    roughness: 0.6
  });
  const scoreboard = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.88, 0.1), [
    trimMat, trimMat, trimMat, trimMat, scoreboardMat, trimMat
  ]);
  scoreboard.position.set(-1.35, 2.35, -roomD / 2 + 0.08);
  scoreboard.castShadow = true;
  root.add(scoreboard);

  const clockFaceMat = new THREE.MeshStandardMaterial({
    map: createClockTexture(8, 45),
    roughness: 0.7
  });
  const clockMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 24), [
    trimMat,
    clockFaceMat,
    trimMat
  ]);
  clockMesh.rotation.x = Math.PI / 2;
  clockMesh.position.set(1.25, 2.45, -roomD / 2 + 0.08);
  root.add(clockMesh);

  // 跳び箱＆青い体操マット
  const vault = createVaultingBox();
  vault.position.set(0.3, 0.04, -3.22);
  root.add(vault);
  const gymMat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 1.0), mat(0x6e9cc4, 0.88));
  gymMat.position.set(1.65, 0.09, -3.25);
  gymMat.receiveShadow = true;
  root.add(gymMat);
  staticColliders.push({ minX: -0.25, maxX: 2.45, minZ: -3.85, maxZ: -2.65 });

  // バスケットボールかご
  const ballTex = createBasketballTexture();
  const ballMat = new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.65 });
  const basketCart = new THREE.Group();
  basketCart.position.set(3.55, 0.04, -3.25);
  const cartFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.72), mat(0x6a8dad, 0.72));
  cartFrame.position.y = 0.42;
  cartFrame.castShadow = true;
  basketCart.add(cartFrame);
  [[-0.24, -0.14], [0.22, -0.14], [0, 0.14], [-0.22, 0.16], [0.24, 0.14]].forEach(([bx, bz], i) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), ballMat);
    b.position.set(bx, 0.82 + (i % 2) * 0.06, bz);
    b.castShadow = true;
    basketCart.add(b);
  });
  root.add(basketCart);
  staticColliders.push({ minX: 2.95, maxX: 4.15, minZ: -3.85, maxZ: -2.75 });

  // ---- 6. 手前の観戦ベンチ（座れる！）----
  const benchGroup = new THREE.Group();
  benchGroup.position.set(-0.85, 0.04, 3.25);
  const bTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.48), mat(0xd8a670, 0.78));
  bTop.position.y = 0.42;
  bTop.castShadow = true;
  benchGroup.add(bTop);
  [-0.82, 0.82].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.4), mat(0x9e7144, 0.8));
    leg.position.set(lx, 0.21, 0);
    benchGroup.add(leg);
  });
  const benchHit = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.85, 0.75),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  benchHit.position.y = 0.42;
  benchHit.userData = { interactType: "gymBench" };
  benchGroup.add(benchHit);
  root.add(benchGroup);
  clickableObjects.push(benchHit);
  staticColliders.push({ minX: -1.95, maxX: 0.25, minZ: 2.95, maxZ: 3.6 });

  const gymSeat = {
    seatPos: new THREE.Vector3(-0.85, 0.14, 3.25),
    seatRotY: Math.PI,
    approachPos: new THREE.Vector3(-0.85, 0.04, 2.55),
    labelPos: new THREE.Vector3(-0.85, 1.15, 3.25)
  };
  interactiveProps.push({
    type: "gymBench",
    id: "gym_bench",
    label: "観戦ベンチにすわる",
    position: new THREE.Vector3(-0.85, 0, 2.8)
  });

  // ---- 7. 右壁：本格バスケットゴール（揺れるネット＆3Dフリースローボール！）----
  const hoopCenter = new THREE.Vector3(4.78, 2.62, 0);
  const hoopGroup = new THREE.Group();

  // 壁から伸びる支柱
  const armBar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 0.2), mat(0x7c858e, 0.55));
  armBar.position.set(5.48, 2.95, 0);
  hoopGroup.add(armBar);
  const armDiag = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.12), mat(0x7c858e, 0.55));
  armDiag.position.set(5.45, 2.55, 0);
  armDiag.rotation.z = 0.65;
  hoopGroup.add(armDiag);

  // バックボード（左向き -X）
  const bbFaceMat = new THREE.MeshStandardMaterial({ map: createBackboardTexture(), roughness: 0.45 });
  const bbSideMat = mat(0xe6dfd3, 0.7);
  const backboard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.18, 1.62), [
    bbSideMat, bbFaceMat, bbSideMat, bbSideMat, bbSideMat, bbSideMat
  ]);
  backboard.position.set(5.16, 3.0, 0);
  backboard.castShadow = true;
  hoopGroup.add(backboard);

  // オレンジ色のリム（リング）
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.028, 10, 24),
    mat(0xe06434, 0.45)
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.copy(hoopCenter);
  rim.castShadow = true;
  hoopGroup.add(rim);

  // リムとボードの接続金具
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.14), mat(0xe06434, 0.5));
  bracket.position.set(5.08, 2.62, 0);
  hoopGroup.add(bracket);

  // 揺れる白いネット（シュートが決まるとふわっと広がる！）
  const netMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.16, 0.44, 14, 4, true),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.85
    })
  );
  netMesh.position.set(hoopCenter.x, hoopCenter.y - 0.22, hoopCenter.z);
  hoopGroup.add(netMesh);

  // ゴールクリックでフリースロー開始！
  const hoopHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.2, 2.0),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hoopHit.position.set(5.0, 2.6, 0);
  hoopHit.userData = { interactType: "startFreeThrow" };
  hoopGroup.add(hoopHit);
  clickableObjects.push(hoopHit);
  root.add(hoopGroup);

  // フリースローラインの立ち位置マーク＋3Dバスケットボール
  const ftSpotPos = new THREE.Vector3(1.85, 0.04, 0);
  const ftRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.44, 28),
    new THREE.MeshBasicMaterial({
      color: 0xe7826b,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  ftRing.rotation.x = -Math.PI / 2;
  ftRing.position.set(ftSpotPos.x, 0.056, ftSpotPos.z);
  ftRing.userData = { interactType: "startFreeThrow" };
  root.add(ftRing);
  clickableObjects.push(ftRing);

  // 実際に飛ぶ3Dバスケットボール
  const shootBall = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 16), ballMat);
  const restBallPos = new THREE.Vector3(2.3, 0.21, 0.35);
  shootBall.position.copy(restBallPos);
  shootBall.castShadow = true;
  shootBall.userData = { interactType: "startFreeThrow" };
  root.add(shootBall);
  clickableObjects.push(shootBall);

  // スウィッシュ時のキラキラ粒子
  const sparkCount = 28;
  const sparkGeo = new THREE.BufferGeometry();
  const sparkPos = new Float32Array(sparkCount * 3);
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: 0xffe066,
    size: 0.16,
    transparent: true,
    opacity: 0
  });
  const hoopSparks = new THREE.Points(sparkGeo, sparkMat);
  root.add(hoopSparks);

  interactiveProps.push({
    type: "startFreeThrow",
    id: "freethrow_spot",
    label: "フリースローに挑戦する！",
    position: new THREE.Vector3(ftSpotPos.x, 0, ftSpotPos.z)
  });

  // ---- 8. 3Dシュート放物線＆ネット揺れアニメーション制御 ----
  let shotAnim = null;
  let netSwishTimer = 0;
  let sparkTimer = 0;

  function setBallReadyForShot() {
    shotAnim = null;
    shootBall.position.set(ftSpotPos.x + 0.36, 1.08, 0);
  }

  function resetBallToFloor() {
    shotAnim = null;
    shootBall.position.copy(restBallPos);
  }

  function launchShot(quality, onResultSound, onDone) {
    const start = new THREE.Vector3(ftSpotPos.x + 0.36, 1.12, 0);
    // ターゲット地点（リング中心またはわずかに手前/奥）
    const target = hoopCenter.clone();
    if (quality === "short") {
      target.x -= 0.26;
      target.y -= 0.04;
    } else if (quality === "long") {
      target.x += 0.26;
      target.y += 0.08;
    } else if (quality === "good") {
      target.x += 0.08;
      target.y += 0.03;
    }

    shotAnim = {
      quality,
      start,
      target,
      t: 0,
      phase: "arc", // "arc" -> "drop"
      vel: new THREE.Vector3(),
      impacted: false,
      onResultSound,
      onDone
    };
  }

  function update(dt, elapsed) {
    // ネットの揺れ
    if (netSwishTimer > 0) {
      netSwishTimer = Math.max(0, netSwishTimer - dt * 1.8);
      const s = 1 + Math.sin(netSwishTimer * Math.PI * 3) * 0.22 * netSwishTimer;
      netMesh.scale.set(s, 1 - (s - 1) * 0.4, s);
    } else {
      netMesh.scale.set(1, 1, 1);
    }

    // キラキラ粒子
    if (sparkTimer > 0) {
      sparkTimer = Math.max(0, sparkTimer - dt * 1.3);
      sparkMat.opacity = sparkTimer;
      const attr = hoopSparks.geometry.attributes.position;
      const spread = (1 - sparkTimer) * 1.1;
      for (let i = 0; i < sparkCount; i++) {
        const a = (i / sparkCount) * Math.PI * 2;
        const elev = ((i % 5) - 2) * 0.25;
        attr.setXYZ(
          i,
          hoopCenter.x + Math.cos(a) * spread,
          hoopCenter.y + elev * spread + (1 - sparkTimer) * 0.2,
          hoopCenter.z + Math.sin(a) * spread
        );
      }
      attr.needsUpdate = true;
    } else {
      sparkMat.opacity = 0;
    }

    // 3Dシュートボールのアニメーション
    if (!shotAnim) {
      // 待機中はわずかにゆっくり呼吸
      if (shootBall.position.y > 0.5) {
        shootBall.position.y = 1.08 + Math.sin(elapsed * 4) * 0.03;
      }
      return;
    }

    if (shotAnim.phase === "arc") {
      shotAnim.t += dt * 1.32;
      const p = Math.min(1, shotAnim.t);
      const x = THREE.MathUtils.lerp(shotAnim.start.x, shotAnim.target.x, p);
      const z = THREE.MathUtils.lerp(shotAnim.start.z, shotAnim.target.z, p);
      // 美しい高い放物線（頂点は y ≈ 4.1）
      const baseY = THREE.MathUtils.lerp(shotAnim.start.y, shotAnim.target.y, p);
      const arcHeight = shotAnim.quality === "short" ? 1.55 : shotAnim.quality === "long" ? 2.2 : 1.95;
      const y = baseY + Math.sin(p * Math.PI) * arcHeight;

      shootBall.position.set(x, y, z);
      shootBall.rotation.z -= dt * 9;

      if (p >= 1) {
        shotAnim.phase = "drop";
        shotAnim.t = 0;
        if (shotAnim.onResultSound) shotAnim.onResultSound(shotAnim.quality);

        if (shotAnim.quality === "perfect" || shotAnim.quality === "good") {
          netSwishTimer = 1.0;
          if (shotAnim.quality === "perfect") sparkTimer = 1.0;
          shotAnim.vel.set(shotAnim.quality === "perfect" ? -0.15 : -0.45, -1.6, 0.15);
        } else if (shotAnim.quality === "short") {
          shotAnim.vel.set(-1.9, 1.3, 0.45);
        } else {
          shotAnim.vel.set(-2.3, 1.5, -0.55);
        }
      }
    } else if (shotAnim.phase === "drop") {
      shotAnim.t += dt;
      shotAnim.vel.y -= 9.5 * dt;
      shootBall.position.addScaledVector(shotAnim.vel, dt);
      shootBall.rotation.z -= shotAnim.vel.x * dt * 2.5;

      // 床でポンポンとバウンド
      if (shootBall.position.y < 0.21) {
        shootBall.position.y = 0.21;
        shotAnim.vel.y = Math.abs(shotAnim.vel.y) * 0.55;
        shotAnim.vel.x *= 0.82;
        shotAnim.vel.z *= 0.82;
      }

      if (shotAnim.t >= 0.95) {
        const doneCb = shotAnim.onDone;
        shotAnim = null;
        if (doneCb) doneCb();
      }
    }
  }

  function updateScoreboard(score, best) {
    boardScore = score;
    boardBest = best;
    const newTex = createScoreboardTexture(boardScore, boardBest);
    scoreboardMat.map.dispose();
    scoreboardMat.map = newTex;
    scoreboardMat.needsUpdate = true;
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
    gymSeat,
    ftSpotPos,
    hoopCenter,
    bounds: { minX: -5.3, maxX: 5.2, minZ: -3.35, maxZ: 3.35 },
    getActiveColliders: () => staticColliders,
    setBallReadyForShot,
    resetBallToFloor,
    launchShot,
    update,
    updateScoreboard,
    updateClockForTime
  };
}
