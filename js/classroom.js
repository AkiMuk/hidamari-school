import * as THREE from "three";

// 温かみのある木目フローリングのテクスチャ生成
function createWoodFloorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#dfb37d";
  ctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const plankH = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * plankH;
    const shade = (i % 3 - 1) * 7;
    ctx.fillStyle = `rgb(${223 + shade}, ${178 + shade}, ${124 + shade})`;
    ctx.fillRect(0, y, 512, plankH - 2);

    ctx.strokeStyle = "rgba(155, 105, 55, 0.14)";
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 5; g++) {
      ctx.beginPath();
      const gy = y + 8 + g * (plankH / 5.5);
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + Math.sin(i + g) * 3, 340, gy - Math.cos(i + g) * 3, 512, gy);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(130, 88, 46, 0.25)";
    ctx.fillRect(0, y + plankH - 2, 512, 2);
    const jointX = ((i * 173 + 90) % 420) + 40;
    ctx.fillRect(jointX, y, 2, plankH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 廊下用の明るいタイル・板目テクスチャ
function createHallwayFloorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ece0cc";
  ctx.fillRect(0, 0, 256, 256);

  const size = 64;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#eee3d1" : "#e6d7be";
      ctx.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 1.4);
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
    ctx.fillStyle = "rgba(110, 70, 35, 0.26)";
    ctx.fillRect(i * w + w - 2, 0, 2, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 黒板テクスチャ（授業の星＆黒板消し＆プレイヤー名連動！）
// cleanLevel: 0 = 板書いっぱい, 1 = 左半分消去, 2 = 中央も消去, 3 = ピカピカ
function createBlackboardTexture(starCount = 2, cleanLevel = 0, playerName = "ハル") {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 420;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1024, 420);
  grad.addColorStop(0, "#345c46");
  grad.addColorStop(0.5, "#3f6a52");
  grad.addColorStop(1, "#2f533f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 420);

  // チョークの粉っぽさ（ピカピカになるほど薄くなる）
  const dustCount = cleanLevel >= 3 ? 2 : 18 - cleanLevel * 5;
  for (let i = 0; i < dustCount; i++) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
    ctx.beginPath();
    ctx.arc(140 + ((i * 53) % 760), 80 + ((i * 71) % 260), 38 + (i % 4) * 14, 0, Math.PI * 2);
    ctx.fill();
  }

  // 左側：図形の板書（cleanLevel === 0 のとき表示）
  if (cleanLevel === 0) {
    ctx.strokeStyle = "rgba(248, 250, 245, 0.82)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(150, 175);
    ctx.lineTo(245, 110);
    ctx.lineTo(265, 200);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(115, 310);
    ctx.lineTo(185, 250);
    ctx.lineTo(225, 330);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = "rgba(248, 250, 245, 0.85)";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("さんかく", 130, 82);
    ctx.fillText("a + b = ?", 335, 160);
  }

  // 中央：学校名・日直・星（cleanLevel <= 1 のとき表示）
  if (cleanLevel <= 1) {
    ctx.fillStyle = "rgba(255, 245, 200, 0.92)";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("せいほう高校 ひだまり校舎", 318, 85);
    ctx.fillStyle = "rgba(245, 250, 246, 0.84)";
    ctx.font = "24px sans-serif";
    ctx.fillText(`きょうの日直：${playerName} ＆ あかり`, 340, 232);

    ctx.fillStyle = "#ffe382";
    ctx.font = "34px sans-serif";
    const count = Math.min(starCount, 8);
    for (let s = 0; s < count; s++) {
      const sx = 350 + (s % 4) * 56;
      const sy = 310 + Math.floor(s / 4) * 44;
      ctx.fillText("★", sx, sy);
    }
  }

  // 右側：時間割の枠（cleanLevel <= 2 のとき表示）
  if (cleanLevel <= 2) {
    ctx.strokeStyle = "rgba(245, 250, 246, 0.72)";
    ctx.lineWidth = 3;
    ctx.strokeRect(790, 65, 175, 260);
    for (let r = 1; r <= 5; r++) {
      ctx.beginPath();
      ctx.moveTo(790, 65 + r * 43);
      ctx.lineTo(965, 65 + r * 43);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(845, 65);
    ctx.lineTo(845, 325);
    ctx.stroke();

    ctx.font = "bold 20px sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.fillText("じかんわり", 825, 52);
    const subjects = ["さんすう", "こくご", "えいご", "りか", "ぶかつ"];
    subjects.forEach((s, idx) => {
      ctx.fillText(String(idx + 1), 812, 98 + idx * 43);
      ctx.fillText(s, 860, 98 + idx * 43);
    });
  }

  // 消したあとのふんわりした拭き跡
  if (cleanLevel > 0 && cleanLevel < 3) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
    for (let i = 0; i < cleanLevel * 4; i++) {
      ctx.fillRect(90 + i * 75, 70 + (i % 2) * 120, 62, 170);
    }
  }

  // ピカピカになったときのさりげないキラキラマーク
  if (cleanLevel >= 3) {
    ctx.fillStyle = "rgba(255, 252, 220, 0.45)";
    ctx.font = "26px sans-serif";
    ctx.fillText("✦", 240, 140);
    ctx.fillText("✧", 520, 220);
    ctx.fillText("✦", 760, 130);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 壁掛け時計テクスチャ
function createClockTexture(hour = 9, minute = 15) {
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
    const angle = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(angle);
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

  ctx.fillStyle = "#c96d54";
  ctx.beginPath();
  ctx.arc(128, 128, 7, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.center.set(0.5, 0.5);
  tex.rotation = -Math.PI / 2;
  return tex;
}

// 廊下の案内プレート用テクスチャ
function createSignTexture(line1, line2, bgColor = "#fff6e5") {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 140;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 320, 140);
  ctx.strokeStyle = "#b88450";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 310, 130);

  ctx.fillStyle = "#4a3728";
  ctx.font = "bold 28px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(line1, 160, 64);

  ctx.fillStyle = "#7b6656";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText(line2, 160, 106);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function mat(color, roughness = 0.82, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.0,
    ...extra
  });
}

// 生徒用の机＋椅子セット（机の間を歩きやすいすっきり比率）
function createStudentDeskSet(options = {}) {
  const group = new THREE.Group();
  const woodTopMat = mat(0xe3bc88, 0.76);
  const woodDarkMat = mat(0xc6965d, 0.8);
  const metalMat = mat(0xa8a7a3, 0.55);

  const deskGroup = new THREE.Group();

  // 天板（0.60 × 0.86）
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.055, 0.86), woodTopMat);
  top.position.set(0, 0.72, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  deskGroup.add(top);

  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.11, 0.74), woodDarkMat);
  shelf.position.set(0, 0.62, 0);
  shelf.castShadow = true;
  deskGroup.add(shelf);

  const legGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.7, 10);
  [[-0.24, -0.35], [-0.24, 0.35], [0.24, -0.35], [0.24, 0.35]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, metalMat);
    leg.position.set(lx, 0.35, lz);
    leg.castShadow = true;
    deskGroup.add(leg);
  });

  const barGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.48, 8);
  barGeo.rotateZ(Math.PI / 2);
  [-0.35, 0.35].forEach((lz) => {
    const bar = new THREE.Mesh(barGeo, metalMat);
    bar.position.set(0, 0.14, lz);
    deskGroup.add(bar);
  });

  group.add(deskGroup);

  // 椅子（机にすっきり収めて通路を確保）
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0.45, 0, 0);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.4), woodTopMat);
  seat.position.set(0, 0.42, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  chairGroup.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.27, 0.38), woodTopMat);
  back.position.set(0.17, 0.71, 0);
  back.castShadow = true;
  chairGroup.add(back);

  const cLegGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.42, 8);
  [[-0.15, -0.16], [-0.15, 0.16], [0.15, -0.16], [0.15, 0.16]].forEach(([lx, lz]) => {
    const cLeg = new THREE.Mesh(cLegGeo, metalMat);
    cLeg.position.set(lx, 0.21, lz);
    cLeg.castShadow = true;
    chairGroup.add(cLeg);
  });

  const postGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8);
  [-0.15, 0.15].forEach((lz) => {
    const post = new THREE.Mesh(postGeo, metalMat);
    post.position.set(0.16, 0.57, lz);
    chairGroup.add(post);
  });

  group.add(chairGroup);

  if (options.plant) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.13, 12), mat(0xd8c3a5, 0.85));
    pot.position.set(0, 0.81, 0);
    pot.castShadow = true;
    deskGroup.add(pot);

    const leafMat = mat(0x6fa66c, 0.78);
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), leafMat);
      const ang = (i / 6) * Math.PI * 2;
      leaf.scale.set(1.3, 0.55, 0.8);
      leaf.position.set(Math.cos(ang) * 0.06, 0.9, Math.sin(ang) * 0.06);
      leaf.rotation.y = -ang;
      leaf.castShadow = true;
      deskGroup.add(leaf);
    }
  }

  if (options.notebook) {
    const nb = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.025, 0.3),
      mat(options.notebookColor || 0xfaf7ef, 0.85)
    );
    nb.position.set(0.03, 0.76, -0.05);
    nb.rotation.y = 0.08;
    nb.castShadow = true;
    deskGroup.add(nb);
  }

  if (options.pencilCase) {
    const pc = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, 0.05, 0.2),
      mat(options.pencilCaseColor || 0xef9da8, 0.78)
    );
    pc.position.set(-0.14, 0.775, 0.22);
    pc.rotation.y = -0.15;
    pc.castShadow = true;
    deskGroup.add(pc);
  }

  if (options.bookStack) {
    const colors = [0x82b39c, 0xd88c79, 0x8ea9c9];
    colors.forEach((col, i) => {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.034, 0.26), mat(col, 0.82));
      bk.position.set(-0.04, 0.765 + i * 0.036, 0.14);
      bk.rotation.y = (i - 1) * 0.09;
      bk.castShadow = true;
      deskGroup.add(bk);
    });
  }

  if (options.schoolBag) {
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.11), mat(0x3a527a, 0.8));
    bag.position.set(0.02, 0.42, 0.47);
    bag.castShadow = true;
    deskGroup.add(bag);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.06, 0.12), mat(0x2d4163, 0.8));
    flap.position.set(0.02, 0.53, 0.47);
    deskGroup.add(flap);
  }

  return group;
}

// コルク掲示板（クリックできる掲示板パーツ）
function createBulletinBoard(width, height, boardId) {
  const group = new THREE.Group();
  const frameMat = mat(0xc28f58, 0.8);
  const corkMat = mat(0xd2a471, 0.92);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, height + 0.14, 0.06), frameMat);
  frame.castShadow = true;
  group.add(frame);

  const cork = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.07), corkMat);
  cork.position.z = 0.006;
  group.add(cork);

  const paperColors = [0xfff9e6, 0xffe4e4, 0xe4f5ea, 0xe6f0ff, 0xfff0d4];
  const cols = Math.max(2, Math.floor(width / 0.48));
  for (let i = 0; i < cols; i++) {
    const pw = 0.3 + (i % 2) * 0.07;
    const ph = 0.38 + ((i + 1) % 2) * 0.08;
    const paper = new THREE.Mesh(
      new THREE.BoxGeometry(pw, ph, 0.012),
      mat(paperColors[i % paperColors.length], 0.9)
    );
    const px = -width * 0.4 + (i + 0.5) * ((width * 0.8) / cols);
    const py = ((i % 3) - 1) * 0.12;
    paper.position.set(px, py, 0.044);
    paper.rotation.z = ((i % 3) - 1) * 0.04;
    group.add(paper);

    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), mat(0xe36c5b, 0.5));
    pin.position.set(px, py + ph * 0.4, 0.055);
    group.add(pin);
  }

  // クリック判定用の透明ヒットボックス
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.25, height + 0.25, 0.26),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.z = 0.06;
  hitMesh.userData = { interactType: "board", boardId };
  group.add(hitMesh);

  return { group, hitMesh };
}

// 廊下の窓の外に見える満開の桜の木（1枚目の画像風）
function createSakuraTree() {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.2, 10), mat(0x8c6244, 0.88));
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  tree.add(trunk);

  const blossomColors = [0xf7b9ca, 0xfacbd8, 0xf3a6bd];
  const puffs = [
    [0, 2.5, 0, 0.95],
    [-0.65, 2.25, 0.2, 0.72],
    [0.65, 2.3, -0.15, 0.76],
    [0.1, 2.95, 0.25, 0.65],
    [-0.35, 2.7, -0.45, 0.68]
  ];
  puffs.forEach(([px, py, pz, r], idx) => {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(r, 14, 12),
      mat(blossomColors[idx % blossomColors.length], 0.86)
    );
    puff.position.set(px, py, pz);
    puff.castShadow = true;
    tree.add(puff);
  });

  return tree;
}

export function buildClassroomDiorama() {
  const root = new THREE.Group();
  const staticColliders = [];
  const clickableObjects = [];
  const doors = [];
  const interactiveProps = [];

  const roomW = 9.6; // X: -4.8 ~ 4.8
  const roomD = 6.6; // Z: -3.3 ~ 3.3
  const hallwayD = 2.3; // 廊下 Z: -3.3 ~ -5.6
  const wallH = 3.5;

  // ---- 1. ジオラマ木製台座（床の上面 y=0.04 より確実に下に配置してZ-fightingを防止）----
  const totalZ = roomD + hallwayD;
  const centerZ = (3.3 + (-3.3 - hallwayD)) / 2;

  const baseOuter = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 1.0, 0.36, totalZ + 1.1),
    mat(0xb88450, 0.78)
  );
  baseOuter.position.set(0, -0.26, centerZ);
  baseOuter.receiveShadow = true;
  baseOuter.castShadow = true;
  root.add(baseOuter);

  const baseRim = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 0.72, 0.1, totalZ + 0.82),
    mat(0xd7a872, 0.78)
  );
  // 上面を y = 0.015 にして、床（上面 y = 0.04）との重なりを完全解消
  baseRim.position.set(0, -0.035, centerZ);
  baseRim.receiveShadow = true;
  root.add(baseRim);

  // ---- 2. 歩ける床（教室フローリング + 廊下床）----
  const floorTex = createWoodFloorTexture();
  const floorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(roomW, 0.08, roomD),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.8, metalness: 0.0 })
  );
  floorMesh.position.set(0, 0, 0);
  floorMesh.receiveShadow = true;
  floorMesh.name = "walkable_floor";
  root.add(floorMesh);
  clickableObjects.push(floorMesh);

  const hallwayTex = createHallwayFloorTexture();
  const hallwayFloor = new THREE.Mesh(
    new THREE.BoxGeometry(roomW, 0.08, hallwayD),
    new THREE.MeshStandardMaterial({ map: hallwayTex, roughness: 0.82, metalness: 0.0 })
  );
  hallwayFloor.position.set(0, 0, -roomD / 2 - hallwayD / 2);
  hallwayFloor.receiveShadow = true;
  hallwayFloor.name = "walkable_floor";
  root.add(hallwayFloor);
  clickableObjects.push(hallwayFloor);

  // ---- 3. 壁（クリーム漆喰 + 木製腰板 + 笠木）----
  const plasterMat = mat(0xf6ecd8, 0.9);
  const wainscotMat = new THREE.MeshStandardMaterial({
    map: createWainscotTexture(),
    roughness: 0.82,
    metalness: 0.0
  });
  const trimMat = mat(0xc49059, 0.78);

  // 左壁（教室＋廊下の左端）
  const leftWallGroup = new THREE.Group();
  leftWallGroup.position.set(-roomW / 2 - 0.1, 0, centerZ);
  const leftUpper = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, totalZ + 0.3), plasterMat);
  leftUpper.position.set(0, wallH / 2, 0);
  leftUpper.castShadow = true;
  leftUpper.receiveShadow = true;
  leftWallGroup.add(leftUpper);

  const leftWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.12, totalZ), wainscotMat);
  leftWainscot.position.set(0.12, 0.56, 0);
  leftWainscot.receiveShadow = true;
  leftWallGroup.add(leftWainscot);

  const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, totalZ + 0.4), trimMat);
  leftCap.position.set(0, wallH + 0.06, 0);
  leftWallGroup.add(leftCap);
  root.add(leftWallGroup);

  // 右壁（教室＋廊下の右端）
  const rightWallGroup = new THREE.Group();
  rightWallGroup.position.set(roomW / 2 + 0.1, 0, centerZ);
  const rightUpper = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, totalZ + 0.3), plasterMat);
  rightUpper.position.set(0, wallH / 2, 0);
  rightUpper.castShadow = true;
  rightUpper.receiveShadow = true;
  rightWallGroup.add(rightUpper);

  const rightWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.12, totalZ), wainscotMat);
  rightWainscot.position.set(-0.12, 0.56, 0);
  rightWainscot.receiveShadow = true;
  rightWallGroup.add(rightWainscot);

  const rightCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, totalZ + 0.4), trimMat);
  rightCap.position.set(0, wallH + 0.06, 0);
  rightWallGroup.add(rightCap);
  root.add(rightWallGroup);

  // ---- 4. 教室と廊下の仕切り壁＋開閉できる木製引き戸2枚 ----
  const backZ = -roomD / 2 - 0.1; // z = -3.4

  // 中央セクション（X: -1.9 ~ +1.9）
  const backCenter = new THREE.Mesh(new THREE.BoxGeometry(3.8, wallH, 0.22), plasterMat);
  backCenter.position.set(0, wallH / 2, backZ);
  backCenter.castShadow = true;
  backCenter.receiveShadow = true;
  root.add(backCenter);

  const backCenterWain = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.12, 0.06), wainscotMat);
  backCenterWain.position.set(0, 0.56, backZ + 0.12);
  backCenterWain.receiveShadow = true;
  root.add(backCenterWain);

  const backCenterWainHall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.12, 0.06), wainscotMat);
  backCenterWainHall.position.set(0, 0.56, backZ - 0.12);
  root.add(backCenterWainHall);

  // 中央壁コライダー
  staticColliders.push({ minX: -1.96, maxX: 1.96, minZ: backZ - 0.18, maxZ: backZ + 0.18 });

  // 左右端の柱（X: -4.9 ~ -3.8 と +3.8 ~ +4.9）
  [-4.35, 4.35].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, wallH, 0.22), plasterMat);
    pillar.position.set(px, wallH / 2, backZ);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    root.add(pillar);

    const pWain = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.12, 0.06), wainscotMat);
    pWain.position.set(px, 0.56, backZ + 0.12);
    root.add(pWain);
  });
  staticColliders.push({ minX: -4.9, maxX: -3.76, minZ: backZ - 0.18, maxZ: backZ + 0.18 });
  staticColliders.push({ minX: 3.76, maxX: 4.9, minZ: backZ - 0.18, maxZ: backZ + 0.18 });

  // 上部の鴨居＆笠木
  const backTopBeam = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.4, 0.52, 0.24), plasterMat);
  backTopBeam.position.set(0, wallH - 0.26, backZ);
  backTopBeam.castShadow = true;
  root.add(backTopBeam);

  const backCap = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.52, 0.12, 0.34), trimMat);
  backCap.position.set(0, wallH + 0.06, backZ);
  root.add(backCap);

  // 木製引き戸2枚（開閉アニメーション＆動的当たり判定つき！）
  const doorWoodMat = mat(0xd29c64, 0.78);
  const handleMat = mat(0x7a5230, 0.65);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf0,
    roughness: 0.2,
    transparent: true,
    opacity: 0.42,
    emissive: 0xfff2d6,
    emissiveIntensity: 0.25
  });

  const doorConfigs = [
    {
      id: "front_door",
      label: "まえのとびら",
      centerX: -2.85,
      closedX: -2.85,
      openX: -1.42,
      initialOpen: true
    },
    {
      id: "back_door",
      label: "うしろのとびら",
      centerX: 2.85,
      closedX: 2.85,
      openX: 1.42,
      initialOpen: false
    }
  ];

  doorConfigs.forEach((cfg) => {
    // 枠＆敷居レール
    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.1, 0.28), trimMat);
    topFrame.position.set(cfg.centerX, 2.38, backZ);
    root.add(topFrame);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.025, 0.18), trimMat);
    rail.position.set(cfg.centerX, 0.045, backZ);
    root.add(rail);

    // 欄間ガラス
    const transom = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.48, 0.04), glassMat);
    transom.position.set(cfg.centerX, 2.68, backZ);
    root.add(transom);

    // 引き戸本体（少し廊下側のレールをスライドして中央壁の後ろに収まる）
    const doorGroup = new THREE.Group();
    const startX = cfg.initialOpen ? cfg.openX : cfg.closedX;
    doorGroup.position.set(startX, 1.18, backZ - 0.13);

    const doorW = 1.88;
    const doorLower = new THREE.Mesh(new THREE.BoxGeometry(doorW, 1.16, 0.075), doorWoodMat);
    doorLower.position.y = -0.56;
    doorLower.castShadow = true;
    doorGroup.add(doorLower);

    const doorUpperL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.12, 0.075), doorWoodMat);
    doorUpperL.position.set(-doorW / 2 + 0.09, 0.58, 0);
    doorGroup.add(doorUpperL);

    const doorUpperR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.12, 0.075), doorWoodMat);
    doorUpperR.position.set(doorW / 2 - 0.09, 0.58, 0);
    doorGroup.add(doorUpperR);

    const doorTopBar = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.16, 0.075), doorWoodMat);
    doorTopBar.position.set(0, 1.08, 0);
    doorGroup.add(doorTopBar);

    const doorMidBar = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.09, 0.075), doorWoodMat);
    doorMidBar.position.set(0, 0.04, 0);
    doorGroup.add(doorMidBar);

    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.34, 0.96, 0.025), glassMat);
    doorGlass.position.set(0, 0.56, 0);
    doorGroup.add(doorGlass);

    // 両面から見える木製取っ手
    const handleSide = cfg.centerX < 0 ? -doorW / 2 + 0.18 : doorW / 2 - 0.18;
    [-0.055, 0.055].forEach((hz) => {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.24, 0.04), handleMat);
      handle.position.set(handleSide, -0.05, hz);
      doorGroup.add(handle);
    });

    // クリック用ヒットボックス（引き戸本体）
    const doorHit = new THREE.Mesh(
      new THREE.BoxGeometry(doorW + 0.1, 2.35, 0.35),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    doorHit.userData = { interactType: "door", doorId: cfg.id };
    doorGroup.add(doorHit);
    clickableObjects.push(doorHit);

    root.add(doorGroup);

    const doorState = {
      id: cfg.id,
      label: cfg.label,
      group: doorGroup,
      centerX: cfg.centerX,
      z: backZ,
      closedX: cfg.closedX,
      openX: cfg.openX,
      isOpen: cfg.initialOpen,
      collider: {
        minX: cfg.centerX - 0.95,
        maxX: cfg.centerX + 0.95,
        minZ: backZ - 0.2,
        maxZ: backZ + 0.2
      }
    };
    doors.push(doorState);
    interactiveProps.push({
      type: "door",
      id: cfg.id,
      door: doorState,
      position: new THREE.Vector3(cfg.centerX, 0, backZ)
    });
  });

  // ---- 5. 廊下の奥壁・明るい窓・外の桜・案内プレート ----
  const hallBackZ = -roomD / 2 - hallwayD; // z = -5.6
  const hallwayWindowBack = new THREE.Mesh(
    new THREE.BoxGeometry(roomW + 0.3, 1.15, 0.16),
    plasterMat
  );
  hallwayWindowBack.position.set(0, 0.575, hallBackZ - 0.06);
  hallwayWindowBack.receiveShadow = true;
  root.add(hallwayWindowBack);

  const hallWain = new THREE.Mesh(new THREE.BoxGeometry(roomW, 1.05, 0.06), wainscotMat);
  hallWain.position.set(0, 0.525, hallBackZ + 0.04);
  root.add(hallWain);

  const hallTopWall = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.3, 0.45, 0.18), plasterMat);
  hallTopWall.position.set(0, wallH - 0.225, hallBackZ - 0.06);
  root.add(hallTopWall);

  const hallCap = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.44, 0.12, 0.28), trimMat);
  hallCap.position.set(0, wallH + 0.06, hallBackZ - 0.06);
  root.add(hallCap);

  // 窓の間の柱
  [-4.75, -1.65, 1.65, 4.75].forEach((px) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.28, wallH, 0.18), plasterMat);
    p.position.set(px, wallH / 2, hallBackZ - 0.06);
    root.add(p);
  });

  // 窓の桟と透明ガラス（外の桜が見える！）
  const hallGlassMat = new THREE.MeshStandardMaterial({
    color: 0xf7fbff,
    transparent: true,
    opacity: 0.28,
    roughness: 0.15,
    emissive: 0xfff3d8,
    emissiveIntensity: 0.25
  });
  [-3.2, 0, 3.2].forEach((wx) => {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.95, 0.04), hallGlassMat);
    pane.position.set(wx, 2.1, hallBackZ - 0.05);
    root.add(pane);

    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.98, 0.12), trimMat);
    vBar.position.set(wx, 2.1, hallBackZ - 0.05);
    root.add(vBar);

    const hBar = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.08, 0.12), trimMat);
    hBar.position.set(wx, 2.1, hallBackZ - 0.05);
    root.add(hBar);
  });

  // 窓の外の満開の桜（2本）
  const sakuraLeft = createSakuraTree();
  sakuraLeft.position.set(-2.5, -0.3, hallBackZ - 1.55);
  sakuraLeft.scale.setScalar(1.1);
  root.add(sakuraLeft);

  const sakuraRight = createSakuraTree();
  sakuraRight.position.set(2.3, -0.3, hallBackZ - 1.65);
  sakuraRight.scale.setScalar(1.0);
  root.add(sakuraRight);

  // 廊下左端：桜の校庭・体育館への移動ポータル！
  const leftSignMat = new THREE.MeshStandardMaterial({
    map: createSignTexture("← 桜の校庭・体育館へ", "クリック / Space で外へ出る！", "#fff0f4"),
    roughness: 0.78
  });
  const leftSign = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 1.38), [
    leftSignMat, trimMat, trimMat, trimMat, trimMat, trimMat
  ]);
  leftSign.position.set(-roomW / 2 + 0.05, 1.85, -4.45);
  leftSign.userData = {
    interactType: "goSchoolyard"
  };
  root.add(leftSign);
  clickableObjects.push(leftSign);

  // 廊下左端の床に「校庭へ」の桜ピンクマット＋大きめクリック判定
  const exitMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.024, 1.55),
    mat(0xf5c4d1, 0.85)
  );
  exitMat.position.set(-roomW / 2 + 0.65, 0.054, -4.45);
  exitMat.userData = { interactType: "goSchoolyard" };
  root.add(exitMat);
  clickableObjects.push(exitMat);

  const yardPortalHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 2.3, 1.7),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  yardPortalHit.position.set(-roomW / 2 + 0.6, 1.15, -4.45);
  yardPortalHit.userData = { interactType: "goSchoolyard" };
  root.add(yardPortalHit);
  clickableObjects.push(yardPortalHit);

  interactiveProps.push({
    type: "goSchoolyard",
    id: "portal_yard",
    label: "桜の校庭・体育館へ出る",
    position: new THREE.Vector3(-roomW / 2 + 0.75, 0, -4.45)
  });

  // 廊下右端：図書室への移動ポータル！
  const rightSignMat = new THREE.MeshStandardMaterial({
    map: createSignTexture("としょしつへ →", "歩いて入る / クリック！", "#eef8f2"),
    roughness: 0.78
  });
  const rightSign = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 1.38), [
    trimMat, rightSignMat, trimMat, trimMat, trimMat, trimMat
  ]);
  rightSign.position.set(roomW / 2 - 0.05, 1.85, -4.45);
  rightSign.userData = { interactType: "goLibrary" };
  root.add(rightSign);
  clickableObjects.push(rightSign);

  const libMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.024, 1.55),
    mat(0xaad9be, 0.85)
  );
  libMat.position.set(roomW / 2 - 0.65, 0.054, -4.45);
  libMat.userData = { interactType: "goLibrary" };
  root.add(libMat);
  clickableObjects.push(libMat);

  const libPortalHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 2.3, 1.7),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  libPortalHit.position.set(roomW / 2 - 0.6, 1.15, -4.45);
  libPortalHit.userData = { interactType: "goLibrary" };
  root.add(libPortalHit);
  clickableObjects.push(libPortalHit);

  interactiveProps.push({
    type: "goLibrary",
    id: "portal_library",
    label: "としょしつに入る",
    position: new THREE.Vector3(roomW / 2 - 0.75, 0, -4.45)
  });

  // ---- 6. 奥壁中央のコルク掲示板（クリック＆近接で閲覧可能）----
  const mainBoard = createBulletinBoard(2.7, 1.05, "main");
  mainBoard.group.position.set(0, 1.82, backZ + 0.15);
  root.add(mainBoard.group);
  clickableObjects.push(mainBoard.hitMesh);
  interactiveProps.push({
    type: "board",
    id: "main",
    label: "1くみ けいじばんを見る",
    position: new THREE.Vector3(0, 0, backZ + 0.45)
  });

  // ---- 7. 黒板・黒板消しギミック・時計・教卓（左壁）----
  let starCount = 2;
  let cleanLevel = 0;
  let currentPlayerName = "ハル";
  const bbTex = createBlackboardTexture(starCount, cleanLevel, currentPlayerName);
  const bbMat = new THREE.MeshStandardMaterial({ map: bbTex, roughness: 0.88, metalness: 0.0 });
  const blackboard = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.48, 3.65), bbMat);
  blackboard.position.set(-roomW / 2 + 0.08, 1.82, -0.15);
  blackboard.receiveShadow = true;
  blackboard.name = "blackboard_interactive";
  root.add(blackboard);
  clickableObjects.push(blackboard);

  const bbFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.6, 3.78), trimMat);
  bbFrame.position.set(-roomW / 2 + 0.05, 1.82, -0.15);
  root.add(bbFrame);

  const chalkTray = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 3.78), trimMat);
  chalkTray.position.set(-roomW / 2 + 0.14, 1.04, -0.15);
  chalkTray.castShadow = true;
  root.add(chalkTray);

  // 黒板消し（アニメーションして実際に黒板を拭ける！）
  const eraserRestPos = new THREE.Vector3(-roomW / 2 + 0.16, 1.095, -1.05);
  const eraserGroup = new THREE.Group();
  eraserGroup.position.copy(eraserRestPos);

  const eraserTop = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.045, 0.22), mat(0x4b6b94, 0.8));
  eraserTop.position.y = 0.015;
  eraserTop.castShadow = true;
  eraserGroup.add(eraserTop);

  const eraserFelt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.22), mat(0xe8dfd1, 0.92));
  eraserFelt.position.y = -0.02;
  eraserGroup.add(eraserFelt);

  const eraserHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.32, 0.55),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  eraserHit.userData = { interactType: "eraser" };
  eraserGroup.add(eraserHit);
  root.add(eraserGroup);
  clickableObjects.push(eraserHit);

  // チョークの粉パーティクル（黒板消し中にふわっと舞う）
  const chalkDustCount = 24;
  const cdGeo = new THREE.BufferGeometry();
  const cdPos = new Float32Array(chalkDustCount * 3);
  cdGeo.setAttribute("position", new THREE.BufferAttribute(cdPos, 3));
  const cdMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.09,
    transparent: true,
    opacity: 0
  });
  const chalkDust = new THREE.Points(cdGeo, cdMat);
  root.add(chalkDust);

  let eraserAnim = { active: false, t: 0, startZ: -1.1, endZ: 0.9 };

  interactiveProps.push({
    type: "eraser",
    id: "blackboard_eraser",
    label: "黒板消しで黒板をけす",
    position: new THREE.Vector3(-roomW / 2 + 0.7, 0, -1.15)
  });

  [0xffffff, 0xffe48f, 0xf7b2bd].forEach((c, i) => {
    const chalk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8), mat(c, 0.9));
    chalk.rotation.x = Math.PI / 2;
    chalk.position.set(-roomW / 2 + 0.15, 1.08, -0.35 + i * 0.22);
    root.add(chalk);
  });

  const clockFaceMat = new THREE.MeshStandardMaterial({
    map: createClockTexture(9, 15),
    roughness: 0.7
  });
  const clockMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.07, 24), [
    trimMat,
    clockFaceMat,
    trimMat
  ]);
  clockMesh.rotation.z = -Math.PI / 2;
  clockMesh.position.set(-roomW / 2 + 0.07, 2.95, -0.2);
  clockMesh.castShadow = true;
  root.add(clockMesh);

  const goalFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.52), trimMat);
  goalFrame.position.set(-roomW / 2 + 0.06, 2.95, -0.95);
  root.add(goalFrame);
  const goalPaper = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.44), mat(0xfff9ea, 0.9));
  goalPaper.position.set(-roomW / 2 + 0.065, 2.95, -0.95);
  root.add(goalPaper);

  // 教卓
  const teacherDesk = new THREE.Group();
  teacherDesk.position.set(-3.35, 0, 0.32);

  const tdBody = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.86, 1.2), mat(0xd29c64, 0.78));
  tdBody.position.set(0, 0.43, 0);
  tdBody.castShadow = true;
  tdBody.receiveShadow = true;
  teacherDesk.add(tdBody);

  const tdTop = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.06, 1.32), mat(0xe3bc88, 0.76));
  tdTop.position.set(0, 0.88, 0);
  tdTop.castShadow = true;
  tdTop.receiveShadow = true;
  teacherDesk.add(tdTop);

  const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.05, 12), mat(0xe4bf62, 0.45));
  bellBase.position.set(0.18, 0.935, -0.4);
  teacherDesk.add(bellBase);

  const penBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.22), mat(0x8899a6, 0.75));
  penBox.position.set(-0.1, 0.97, 0.15);
  teacherDesk.add(penBox);

  root.add(teacherDesk);
  staticColliders.push({ minX: -3.82, maxX: -2.88, minZ: -0.38, maxZ: 1.02 });

  // ---- 8. 生徒の机・椅子（3列 × 3行＝9席：手前中央が「じぶんの席」！）----
  const colXs = [-1.45, 0.55, 2.55];
  const rowZs = [-1.8, 0.0, 1.8];

  const deskProps = [
    { notebook: true, notebookColor: 0xf9e5c9 },
    { pencilCase: true, pencilCaseColor: 0xf0a8b8, notebook: true },
    { bookStack: true },
    { notebook: true, notebookColor: 0xf4c2d0 },
    { plant: true },
    { pencilCase: true, pencilCaseColor: 0x8dbce0, notebook: true },
    {},
    // idx 7 (col 1, row 2): 手前中央を「じぶんの席」に！（紺色スクールバッグ＋ノート＋筆箱）
    { notebook: true, pencilCase: true, pencilCaseColor: 0x7eb6d9, schoolBag: true, isMyDesk: true },
    { bookStack: true }
  ];

  let mySeat = null;
  let idx = 0;
  for (let r = 0; r < rowZs.length; r++) {
    for (let c = 0; c < colXs.length; c++) {
      const dx = colXs[c];
      const dz = rowZs[r];
      const prop = deskProps[idx];
      const desk = createStudentDeskSet(prop);
      desk.position.set(dx, 0, dz);
      root.add(desk);

      // 自分の席にはクリック判定＆座る位置情報を追加
      if (prop.isMyDesk) {
        const seatHit = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 1.0, 1.05),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        seatHit.position.set(0.22, 0.5, 0);
        seatHit.userData = { interactType: "myDesk" };
        desk.add(seatHit);
        clickableObjects.push(seatHit);

        mySeat = {
          seatPos: new THREE.Vector3(dx + 0.44, 0.14, dz),
          seatRotY: -Math.PI / 2,
          approachPos: new THREE.Vector3(dx + 0.45, 0.04, dz + 0.72),
          labelPos: new THREE.Vector3(dx + 0.15, 1.25, dz)
        };

        interactiveProps.push({
          type: "myDesk",
          id: "my_desk",
          label: "じぶんの席にすわる",
          position: new THREE.Vector3(dx + 0.35, 0, dz + 0.35)
        });
      }

      // 実寸に合わせたスッキリ当たり判定（列間0.98m・行間0.90mの通路を確保）
      staticColliders.push({
        minX: dx - 0.34,
        maxX: dx + 0.68,
        minZ: dz - 0.45,
        maxZ: dz + 0.45
      });
      idx++;
    }
  }

  // ---- 9. 右壁の家具（ロッカー・掃除道具入れ・傘立て・背面掲示板・鏡・ゴミ箱）----
  const locker = new THREE.Group();
  locker.position.set(roomW / 2 - 0.34, 0, 0.25);

  const lockerBody = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.05, 2.5), mat(0xd8a66e, 0.8));
  lockerBody.position.y = 0.525;
  lockerBody.castShadow = true;
  lockerBody.receiveShadow = true;
  locker.add(lockerBody);

  for (let i = 0; i < 4; i++) {
    const lz = -0.9 + i * 0.6;
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.88, 0.54), mat(0xe3b884, 0.8));
    doorPanel.position.set(-0.295, 0.52, lz);
    locker.add(doorPanel);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), mat(0x9a6d3f, 0.7));
    knob.position.set(-0.32, 0.56, lz + 0.16);
    locker.add(knob);
  }
  [0x8db2c9, 0xe8b57c, 0x99ba8d].forEach((c, i) => {
    const folder = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.08), mat(c, 0.82));
    folder.position.set(0, 1.21, -0.7 + i * 0.1);
    folder.castShadow = true;
    locker.add(folder);
  });
  root.add(locker);

  const broomCab = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.9, 0.82), mat(0xce9860, 0.8));
  broomCab.position.set(roomW / 2 - 0.34, 0.95, -1.65);
  broomCab.castShadow = true;
  broomCab.receiveShadow = true;
  root.add(broomCab);

  const umbrellaStand = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.55, 0.42), mat(0x9fa3a8, 0.65));
  umbrellaStand.position.set(roomW / 2 - 0.32, 0.275, -2.42);
  umbrellaStand.castShadow = true;
  root.add(umbrellaStand);

  [0x567aa6, 0xe6b65c].forEach((c, i) => {
    const umb = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.02, 0.85, 8), mat(c, 0.75));
    umb.position.set(roomW / 2 - 0.32, 0.52, -2.5 + i * 0.15);
    umb.rotation.z = i === 0 ? 0.12 : -0.1;
    root.add(umb);
  });

  // 背面掲示板（クリック＆近接で閲覧可能）
  const backBoard = createBulletinBoard(1.5, 0.85, "back");
  backBoard.group.rotation.y = -Math.PI / 2;
  backBoard.group.position.set(roomW / 2 - 0.04, 1.95, 0.15);
  root.add(backBoard.group);
  clickableObjects.push(backBoard.hitMesh);
  interactiveProps.push({
    type: "board",
    id: "back",
    label: "うしろのお知らせを見る",
    position: new THREE.Vector3(roomW / 2 - 0.9, 0, 0.15)
  });

  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.88, 0.58), trimMat);
  mirrorFrame.position.set(roomW / 2 - 0.04, 1.95, 1.48);
  root.add(mirrorFrame);
  const mirrorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.76, 0.46),
    new THREE.MeshStandardMaterial({ color: 0xeaf4f8, roughness: 0.12, metalness: 0.25 })
  );
  mirrorGlass.position.set(roomW / 2 - 0.045, 1.95, 1.48);
  root.add(mirrorGlass);

  // 鏡クリックできせかえモーダルを開ける！
  const mirrorHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 1.2, 0.95),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  mirrorHit.position.set(roomW / 2 - 0.22, 1.95, 1.52);
  mirrorHit.userData = { interactType: "mirrorCustomize" };
  root.add(mirrorHit);
  clickableObjects.push(mirrorHit);
  interactiveProps.push({
    type: "mirrorCustomize",
    id: "classroom_mirror",
    label: "鏡を見てきせかえる",
    position: new THREE.Vector3(roomW / 2 - 0.85, 0, 1.52)
  });

  const binWhite = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.34), mat(0xf3f0e8, 0.75));
  binWhite.position.set(roomW / 2 - 0.34, 0.28, 2.05);
  binWhite.castShadow = true;
  root.add(binWhite);
  const binWhiteLid = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.36), mat(0xd8d5cd, 0.75));
  binWhiteLid.position.set(roomW / 2 - 0.34, 0.59, 2.05);
  root.add(binWhiteLid);

  const binGray = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.32), mat(0x9a9ea3, 0.78));
  binGray.position.set(roomW / 2 - 0.34, 0.23, 2.52);
  binGray.castShadow = true;
  root.add(binGray);

  staticColliders.push({ minX: roomW / 2 - 0.72, maxX: roomW / 2, minZ: -2.75, maxZ: 2.85 });

  // ---- 10. ひだまりの光の粒子 ----
  const particleCount = 52;
  const pGeo = new THREE.BufferGeometry();
  const pPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * (roomW - 0.8);
    pPositions[i * 3 + 1] = 0.6 + Math.random() * 2.5;
    pPositions[i * 3 + 2] = -5.1 + Math.random() * 8.0;
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xfff3c4,
    size: 0.08,
    transparent: true,
    opacity: 0.65
  });
  const dustParticles = new THREE.Points(pGeo, pMat);
  root.add(dustParticles);

  // ---- 11. クリック移動の目標リング ----
  const markerGeo = new THREE.RingGeometry(0.15, 0.24, 24);
  markerGeo.rotateX(-Math.PI / 2);
  const markerMat = new THREE.MeshBasicMaterial({
    color: 0x6fb293,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide
  });
  const walkMarker = new THREE.Mesh(markerGeo, markerMat);
  walkMarker.position.y = 0.055;
  root.add(walkMarker);

  // 動的コライダー（閉まっているドアだけ通行不可にする）
  function getActiveColliders() {
    const active = [...staticColliders];
    for (const d of doors) {
      if (!d.isOpen) {
        active.push(d.collider);
      }
    }
    return active;
  }

  function toggleDoor(doorId) {
    const door = doors.find((d) => d.id === doorId);
    if (!door) return null;
    door.isOpen = !door.isOpen;
    return door;
  }

  function updateDoors(dt) {
    for (const d of doors) {
      const targetX = d.isOpen ? d.openX : d.closedX;
      d.group.position.x = THREE.MathUtils.lerp(d.group.position.x, targetX, Math.min(1, dt * 8.5));
    }
  }

  function refreshBlackboard() {
    const newTex = createBlackboardTexture(starCount, cleanLevel, currentPlayerName);
    bbMat.map.dispose();
    bbMat.map = newTex;
    bbMat.needsUpdate = true;
  }

  function setPlayerName(name) {
    currentPlayerName = (name && name.trim()) || "ハル";
    refreshBlackboard();
  }

  function addBlackboardStar() {
    starCount += 1;
    if (cleanLevel >= 2) cleanLevel = 1; // 授業をしたら板書が復活
    refreshBlackboard();
  }

  // 黒板消しアクション：3回拭くとピカピカ、4回目でまたチョークを書ける
  function triggerBlackboardErase() {
    if (cleanLevel >= 3) {
      cleanLevel = 0;
      refreshBlackboard();
      return { state: "rewritten", cleanLevel };
    }
    const zones = [
      [-1.5, -0.3],
      [-0.5, 0.7],
      [0.4, 1.45]
    ];
    const [sz, ez] = zones[cleanLevel] || [-1.2, 1.2];
    cleanLevel += 1;
    eraserAnim = { active: true, t: 0, startZ: sz, endZ: ez };
    refreshBlackboard();
    return { state: cleanLevel >= 3 ? "sparkling" : "erased", cleanLevel };
  }

  function updateEraser(dt) {
    if (!eraserAnim.active) {
      eraserGroup.position.lerp(eraserRestPos, Math.min(1, dt * 8));
      eraserGroup.rotation.z *= 0.85;
      if (cdMat.opacity > 0) {
        cdMat.opacity = Math.max(0, cdMat.opacity - dt * 1.8);
      }
      return;
    }

    eraserAnim.t += dt * 1.5;
    const p = Math.min(1, eraserAnim.t);
    const z = THREE.MathUtils.lerp(eraserAnim.startZ, eraserAnim.endZ, p);
    const y = 1.78 + Math.sin(p * Math.PI * 5) * 0.34;
    eraserGroup.position.set(-roomW / 2 + 0.145, y, z);
    eraserGroup.rotation.z = Math.PI / 2;

    // チョークの粉がふわっと舞う
    cdMat.opacity = Math.sin(p * Math.PI) * 0.75;
    const attr = chalkDust.geometry.attributes.position;
    for (let i = 0; i < chalkDustCount; i++) {
      attr.setXYZ(
        i,
        -roomW / 2 + 0.18 + Math.random() * 0.25,
        y - 0.18 + Math.random() * 0.36,
        z - 0.25 + Math.random() * 0.5
      );
    }
    attr.needsUpdate = true;

    if (eraserAnim.t >= 1) {
      eraserAnim.active = false;
    }
  }

  function getBlackboardCleanLevel() {
    return cleanLevel;
  }

  function updateClockForTime(timeKey) {
    const map = {
      morning: [8, 45],
      noon: [12, 30],
      sunset: [16, 15]
    };
    const [h, m] = map[timeKey] || [9, 15];
    const newTex = createClockTexture(h, m);
    clockFaceMat.map.dispose();
    clockFaceMat.map = newTex;
    clockFaceMat.needsUpdate = true;
  }

  return {
    root,
    clickableObjects,
    doors,
    interactiveProps,
    mySeat,
    dustParticles,
    walkMarker,
    // 教室（Z: +2.95）〜 廊下（Z: -5.25）まで自由に歩ける境界！
    bounds: { minX: -4.45, maxX: 4.45, minZ: -5.25, maxZ: 2.95 },
    hallwayThresholdZ: backZ,
    getActiveColliders,
    toggleDoor,
    updateDoors,
    addBlackboardStar,
    setPlayerName,
    triggerBlackboardErase,
    updateEraser,
    getBlackboardCleanLevel,
    updateClockForTime
  };
}
