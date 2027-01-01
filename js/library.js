import * as THREE from "three";

function mat(color, roughness = 0.82, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.0,
    ...extra
  });
}

// 図書室用の温かみのあるヘリンボーン風木目床テクスチャ
function createLibraryFloorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#d8a872";
  ctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const plankH = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * plankH;
    const shade = ((i % 3) - 1) * 6;
    ctx.fillStyle = `rgb(${216 + shade}, ${168 + shade}, ${114 + shade})`;
    ctx.fillRect(0, y, 512, plankH - 2);

    ctx.strokeStyle = "rgba(138, 92, 48, 0.14)";
    ctx.lineWidth = 1.4;
    for (let g = 0; g < 4; g++) {
      const gy = y + 10 + g * (plankH / 4.5);
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + 2, 340, gy - 2, 512, gy);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(115, 75, 38, 0.24)";
    ctx.fillRect(0, y + plankH - 2, 512, 2);
    const jx = ((i * 151 + 110) % 400) + 50;
    ctx.fillRect(jx, y, 2, plankH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.4, 2.4);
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

  ctx.fillStyle = "#bc8854";
  ctx.fillRect(0, 0, 256, 256);

  const strips = 8;
  const w = 256 / strips;
  for (let i = 0; i < strips; i++) {
    const shade = i % 2 === 0 ? 5 : -5;
    ctx.fillStyle = `rgb(${188 + shade}, ${136 + shade}, ${84 + shade})`;
    ctx.fillRect(i * w, 0, w - 2, 256);
    ctx.fillStyle = "rgba(95, 58, 28, 0.25)";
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

// 本棚のジャンルプレート・案内用テクスチャ
function createPlateTexture(text, bgColor = "#fff6e5", borderColor = "#b88450") {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 84;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 320, 84);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 312, 76);

  ctx.fillStyle = "#4a3728";
  ctx.font = "bold 28px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 160, 44);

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

  ctx.fillStyle = "#6fb293";
  ctx.beginPath();
  ctx.arc(128, 128, 7, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.center.set(0.5, 0.5);
  tex.rotation = Math.PI / 2;
  tex.anisotropy = 4;
  return tex;
}

// カラフルな本がぎっしり並ぶ木製本棚ユニット
function createBookshelf(shelfId, plateText, accentColor) {
  const group = new THREE.Group();
  const woodMat = mat(0xc7925b, 0.8);
  const backMat = mat(0xa87646, 0.86);

  const w = 2.2;
  const h = 2.18;
  const d = 0.52;

  // 側板・背板・天板
  const back = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, h, 0.05), backMat);
  back.position.set(0, h / 2, -d / 2 + 0.03);
  back.castShadow = true;
  back.receiveShadow = true;
  group.add(back);

  [-w / 2 + 0.05, w / 2 - 0.05].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, d), woodMat);
    side.position.set(sx, h / 2, 0);
    side.castShadow = true;
    side.receiveShadow = true;
    group.add(side);
  });

  // 5枚の棚板（底＋3段＋天板）
  const shelfYs = [0.08, 0.58, 1.08, 1.58, 2.13];
  shelfYs.forEach((sy) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), woodMat);
    board.position.set(0, sy, 0);
    board.castShadow = true;
    board.receiveShadow = true;
    group.add(board);
  });

  // 4段にパステル＆レトロ調の本をぎっしり並べる
  const bookPalette = [
    0xe48a7c, 0x7cb39b, 0x7da4cc, 0xebc46e, 0xd89eb8,
    0x90a978, 0xc8895c, 0x998cc2, 0xf2e3c6, 0x6c8ead
  ];
  let seed = shelfId.charCodeAt(0) * 17;
  for (let row = 0; row < 4; row++) {
    const baseY = shelfYs[row] + 0.035;
    let cursorX = -w / 2 + 0.16;
    while (cursorX < w / 2 - 0.2) {
      seed = (seed * 31 + 17) % 997;
      const bw = 0.075 + (seed % 4) * 0.018;
      const bh = 0.3 + ((seed >> 2) % 5) * 0.034;
      const bd = 0.3 + ((seed >> 3) % 3) * 0.03;
      const col = bookPalette[seed % bookPalette.length];

      const book = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat(col, 0.8));
      const tilt = seed % 13 === 0 ? 0.14 : 0;
      book.position.set(cursorX + bw / 2, baseY + bh / 2, 0.03);
      book.rotation.z = tilt;
      book.castShadow = true;
      group.add(book);

      cursorX += bw + (seed % 11 === 0 ? 0.07 : 0.014);
    }
  }

  // 天板のジャンル看板プレート
  const plateMat = new THREE.MeshStandardMaterial({
    map: createPlateTexture(plateText, "#fffaf0", accentColor),
    roughness: 0.78
  });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.34, 0.06), [
    woodMat, woodMat, woodMat, woodMat, plateMat, woodMat
  ]);
  plate.position.set(0, h + 0.18, 0.1);
  plate.castShadow = true;
  group.add(plate);

  // クリック判定用の大きめヒットボックス
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.15, h + 0.45, d + 0.35),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0, (h + 0.3) / 2, 0.08);
  hitMesh.userData = { interactType: "bookshelf", shelfId };
  group.add(hitMesh);

  return { group, hitMesh };
}

// 大きな木製閲覧テーブル＋椅子4脚＋デスクランプ＆開いた本
function createReadingTable() {
  const group = new THREE.Group();
  const woodTop = mat(0xe1b782, 0.76);
  const woodLeg = mat(0xbe8952, 0.8);

  const top = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 1.12), woodTop);
  top.position.set(0, 0.74, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  [[-0.86, -0.44], [0.86, -0.44], [-0.86, 0.44], [0.86, 0.44]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.72, 10), woodLeg);
    leg.position.set(lx, 0.36, lz);
    leg.castShadow = true;
    group.add(leg);
  });

  // 緑シェードの図書室デスクランプ（あたたかく光る！）
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 12), mat(0x9a7b4f, 0.5));
  lampBase.position.set(0, 0.8, 0);
  group.add(lampBase);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 8), mat(0x9a7b4f, 0.5));
  lampStem.position.set(0, 0.96, 0);
  group.add(lampStem);
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.13, 14),
    new THREE.MeshStandardMaterial({
      color: 0x4b8768,
      emissive: 0x3b6e52,
      emissiveIntensity: 0.35,
      roughness: 0.5
    })
  );
  lampShade.position.set(0, 1.12, 0);
  lampShade.castShadow = true;
  group.add(lampShade);

  // 机の上の開いた本（2冊）
  [[-0.52, 0.24, 0.1], [0.52, -0.2, -0.15]].forEach(([bx, bz, rot]) => {
    const openBook = new THREE.Group();
    openBook.position.set(bx, 0.79, bz);
    openBook.rotation.y = rot;
    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.26), mat(0xfffcf4, 0.88));
    pL.position.x = -0.1;
    pL.rotation.z = 0.08;
    const pR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.26), mat(0xfffcf4, 0.88));
    pR.position.x = 0.1;
    pR.rotation.z = -0.08;
    openBook.add(pL, pR);
    group.add(openBook);
  });

  // 椅子4脚（手前左・手前右・奥左・奥右）
  const makeChair = (cx, cz, rotY) => {
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);
    cg.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), woodTop);
    seat.position.y = 0.43;
    seat.castShadow = true;
    cg.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.05), woodTop);
    back.position.set(0, 0.72, -0.19);
    back.castShadow = true;
    cg.add(back);
    [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([lx, lz]) => {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.43, 8), woodLeg);
      l.position.set(lx, 0.215, lz);
      cg.add(l);
    });
    return cg;
  };

  group.add(makeChair(-0.48, 0.66, Math.PI));
  group.add(makeChair(0.48, 0.66, Math.PI));
  group.add(makeChair(-0.48, -0.66, 0));
  group.add(makeChair(0.48, -0.66, 0));

  return group;
}

// くつろぎ読書ソファ＋クッション＋丸いローテーブル
function createCozySofaCorner() {
  const group = new THREE.Group();
  const sofaMat = mat(0x7fb096, 0.88);
  const cushionMat1 = mat(0xf6d48a, 0.88);
  const cushionMat2 = mat(0xf2a7b3, 0.88);
  const woodMat = mat(0xb88450, 0.8);

  // ソファ本体
  const sofa = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.28, 0.68), sofaMat);
  seat.position.set(0, 0.28, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  sofa.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.52, 0.18), sofaMat);
  back.position.set(0, 0.58, 0.26);
  back.castShadow = true;
  sofa.add(back);

  [-0.72, 0.72].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.68), sofaMat);
    arm.position.set(ax, 0.38, 0);
    arm.castShadow = true;
    sofa.add(arm);
  });

  // 4本の木製脚
  [[-0.64, -0.24], [0.64, -0.24], [-0.64, 0.24], [0.64, 0.24]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.14, 8), woodMat);
    leg.position.set(lx, 0.07, lz);
    sofa.add(leg);
  });

  // ふかふかクッション2つ
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.12), cushionMat1);
  c1.position.set(-0.46, 0.52, 0.1);
  c1.rotation.set(-0.18, 0.22, 0.08);
  c1.castShadow = true;
  sofa.add(c1);

  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.12), cushionMat2);
  c2.position.set(0.46, 0.5, 0.1);
  c2.rotation.set(-0.15, -0.2, -0.1);
  c2.castShadow = true;
  sofa.add(c2);

  // クリック判定用ヒットボックス
  const sofaHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.95, 0.95),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  sofaHit.position.set(0, 0.48, 0);
  sofaHit.userData = { interactType: "librarySofa" };
  sofa.add(sofaHit);

  group.add(sofa);
  return { group, sofaHit };
}

// 地球儀
function createGlobe() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.06, 14), mat(0x9a6d40, 0.78));
  base.position.y = 0.03;
  g.add(base);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8), mat(0xd1ab62, 0.5));
  stand.position.y = 0.14;
  g.add(stand);

  // 簡易地球テクスチャ
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#7ab6d9";
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = "#8bc078";
  [[50, 48, 28, 20], [135, 52, 42, 26], [205, 72, 22, 16], [85, 86, 18, 22]].forEach(([x, y, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 18, 14),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 })
  );
  sphere.position.y = 0.42;
  sphere.rotation.z = 0.35;
  sphere.castShadow = true;
  g.add(sphere);
  return g;
}

export function buildLibraryDiorama() {
  const root = new THREE.Group();
  const staticColliders = [];
  const clickableObjects = [];
  const interactiveProps = [];

  const roomW = 10.0; // X: -5.0 ~ +5.0
  const roomD = 7.0;  // Z: -3.5 ~ +3.5
  const wallH = 3.5;

  // ---- 1. ジオラマ木製台座（床上面 y=0.04 より確実に下へ配置してチラつきゼロ！）----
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
  const floorTex = createLibraryFloorTexture();
  const floorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(roomW, 0.08, roomD),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.8, metalness: 0.0 })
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
  const trimMat = mat(0xbe8852, 0.78);

  // 左壁（x = -5.0）
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, roomD + 0.3), plasterMat);
  leftWall.position.set(-roomW / 2 - 0.1, wallH / 2, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  root.add(leftWall);

  const leftWain = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.12, roomD), wainscotMat);
  leftWain.position.set(-roomW / 2 + 0.02, 0.56, 0);
  root.add(leftWain);

  const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, roomD + 0.4), trimMat);
  leftCap.position.set(-roomW / 2 - 0.1, wallH + 0.06, 0);
  root.add(leftCap);

  // 奥壁（z = -3.5）
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.3, wallH, 0.22), plasterMat);
  backWall.position.set(0, wallH / 2, -roomD / 2 - 0.1);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  root.add(backWall);

  const backWain = new THREE.Mesh(new THREE.BoxGeometry(roomW, 1.12, 0.06), wainscotMat);
  backWain.position.set(0, 0.56, -roomD / 2 + 0.02);
  root.add(backWain);

  const backCap = new THREE.Mesh(new THREE.BoxGeometry(roomW + 0.4, 0.12, 0.32), trimMat);
  backCap.position.set(0, wallH + 0.06, -roomD / 2 - 0.1);
  root.add(backCap);

  // 奥壁上部の明るい高窓×2（柔らかい日差しが入る）
  const winGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfff9ea,
    emissive: 0xfff0cc,
    emissiveIntensity: 0.72,
    roughness: 0.2
  });
  [-2.2, 2.2].forEach((wx) => {
    const wf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.68, 0.1), trimMat);
    wf.position.set(wx, 2.95, -roomD / 2 + 0.02);
    root.add(wf);
    const wg = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.52, 0.12), winGlassMat);
    wg.position.set(wx, 2.95, -roomD / 2 + 0.03);
    root.add(wg);
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.54, 0.14), trimMat);
    mullion.position.set(wx, 2.95, -roomD / 2 + 0.04);
    root.add(mullion);
  });

  // 右壁（x = +5.0）
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, roomD + 0.3), plasterMat);
  rightWall.position.set(roomW / 2 + 0.1, wallH / 2, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  root.add(rightWall);

  const rightWain = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.12, roomD), wainscotMat);
  rightWain.position.set(roomW / 2 - 0.02, 0.56, 0);
  root.add(rightWain);

  const rightCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, roomD + 0.4), trimMat);
  rightCap.position.set(roomW / 2 + 0.1, wallH + 0.06, 0);
  root.add(rightCap);

  // ---- 4. 左壁：廊下へ戻る木製引き戸＆図書カウンター ----
  // 出入口ドア（z = +1.75）
  const exitDoor = new THREE.Group();
  exitDoor.position.set(-roomW / 2 + 0.06, 1.18, 1.75);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.36, 1.48), trimMat);
  exitDoor.add(doorFrame);
  const doorBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.22, 1.32), mat(0xd29c64, 0.78));
  exitDoor.add(doorBody);
  const doorWindow = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.85, 0.9),
    new THREE.MeshStandardMaterial({ color: 0xf7fbff, emissive: 0xfff3d8, emissiveIntensity: 0.35, roughness: 0.2 })
  );
  doorWindow.position.y = 0.5;
  exitDoor.add(doorWindow);

  const doorPlateMat = new THREE.MeshStandardMaterial({
    map: createPlateTexture("← ろうかへもどる", "#eef8f2", "#6fb293"),
    roughness: 0.78
  });
  const doorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 1.05), [
    doorPlateMat, trimMat, trimMat, trimMat, trimMat, trimMat
  ]);
  doorPlate.position.set(0.06, 1.48, 0);
  exitDoor.add(doorPlate);

  const exitHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 2.5, 1.6),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  exitHit.userData = { interactType: "goClassroomFromLibrary" };
  exitDoor.add(exitHit);
  root.add(exitDoor);
  clickableObjects.push(exitHit);

  // 出入口マット
  const exitRug = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.02, 1.25), mat(0xaad9be, 0.88));
  exitRug.position.set(-roomW / 2 + 0.5, 0.052, 1.75);
  exitRug.userData = { interactType: "goClassroomFromLibrary" };
  root.add(exitRug);
  clickableObjects.push(exitRug);

  interactiveProps.push({
    type: "goClassroomFromLibrary",
    id: "lib_exit",
    label: "1くみの廊下へもどる",
    position: new THREE.Vector3(-roomW / 2 + 0.65, 0, 1.75)
  });

  // 図書カウンター（左壁奥寄り：クリックで図書カードが見られる！）
  const counter = new THREE.Group();
  counter.position.set(-4.15, 0, -1.25);

  const cBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.9, 2.05), mat(0xc7925b, 0.8));
  cBody.position.y = 0.45;
  cBody.castShadow = true;
  cBody.receiveShadow = true;
  counter.add(cBody);

  const cTop = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.07, 2.18), mat(0xe3bc88, 0.76));
  cTop.position.y = 0.935;
  cTop.castShadow = true;
  counter.add(cTop);

  // カウンター上の小さなPC・本立て・スタンプ台
  const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.44), mat(0x525a64, 0.6));
  monitor.position.set(-0.08, 1.18, -0.35);
  monitor.rotation.y = 0.2;
  counter.add(monitor);
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.25, 0.36),
    new THREE.MeshStandardMaterial({ color: 0xdff2ec, emissive: 0xbce6d8, emissiveIntensity: 0.35 })
  );
  screen.position.set(-0.075, 1.18, -0.35);
  screen.rotation.y = 0.2;
  counter.add(screen);

  // 返却本スタック
  [0xe48a7c, 0x7da4cc, 0xebc46e].forEach((col, i) => {
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.32), mat(col, 0.82));
    bk.position.set(0.18, 0.99 + i * 0.048, 0.48);
    bk.rotation.y = (i - 1) * 0.14;
    counter.add(bk);
  });

  const counterHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1.35, 2.25),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  counterHit.position.y = 0.68;
  counterHit.userData = { interactType: "libraryCounter" };
  counter.add(counterHit);
  root.add(counter);
  clickableObjects.push(counterHit);
  staticColliders.push({ minX: -4.9, maxX: -3.45, minZ: -2.42, maxZ: -0.1 });

  interactiveProps.push({
    type: "libraryCounter",
    id: "lib_counter",
    label: "図書カードを見る",
    position: new THREE.Vector3(-3.15, 0, -1.25)
  });

  // ---- 5. 奥壁の3つの大きな本棚（実際に本が読める！）----
  const shelfSpecs = [
    { id: "story", x: -2.15, label: "📖 ものがたり", color: "#e48a7c" },
    { id: "science", x: 0.5, label: "🔭 ずかん・かがく", color: "#6fb293" },
    { id: "world", x: 3.15, label: "🌍 せかい・れきし", color: "#7da4cc" }
  ];

  shelfSpecs.forEach((sp) => {
    const shelf = createBookshelf(sp.id, sp.label, sp.color);
    shelf.group.position.set(sp.x, 0.04, -roomD / 2 + 0.34);
    root.add(shelf.group);
    clickableObjects.push(shelf.hitMesh);

    interactiveProps.push({
      type: "bookshelf",
      id: sp.id,
      label: `${sp.label}の本棚を見る`,
      position: new THREE.Vector3(sp.x, 0, -roomD / 2 + 0.95)
    });
  });
  staticColliders.push({ minX: -3.35, maxX: 4.35, minZ: -3.5, maxZ: -2.75 });

  // ---- 6. 右壁：おすすめ本ディスプレイ・地球儀・時計・観葉植物 ----
  const displayCab = new THREE.Group();
  displayCab.position.set(roomW / 2 - 0.38, 0, -0.95);
  const dcBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.92, 2.25), mat(0xd5a26a, 0.8));
  dcBody.position.y = 0.46;
  dcBody.castShadow = true;
  dcBody.receiveShadow = true;
  displayCab.add(dcBody);

  // 表紙を見せて飾るおすすめ本3冊
  [0xf29ca8, 0x8ccab7, 0x8db6de].forEach((c, i) => {
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.26), mat(c, 0.78));
    cover.position.set(-0.08, 1.09, -0.68 + i * 0.46);
    cover.rotation.z = -0.22;
    cover.castShadow = true;
    displayCab.add(cover);
  });

  // 地球儀
  const globe = createGlobe();
  globe.position.set(0, 0.92, 0.74);
  displayCab.add(globe);

  const displayHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 1.45, 2.35),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  displayHit.position.y = 0.72;
  displayHit.userData = { interactType: "libraryCounter" };
  displayCab.add(displayHit);
  root.add(displayCab);
  clickableObjects.push(displayHit);

  // 右壁の時計
  const clockFaceMat = new THREE.MeshStandardMaterial({
    map: createClockTexture(8, 45),
    roughness: 0.7
  });
  const clockMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 24), [
    trimMat,
    clockFaceMat,
    trimMat
  ]);
  clockMesh.rotation.z = Math.PI / 2;
  clockMesh.position.set(roomW / 2 - 0.06, 2.55, -0.95);
  root.add(clockMesh);

  // 右手前の背の高い観葉植物
  const plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 14), mat(0xd8c3a5, 0.85));
  plantPot.position.set(roomW / 2 - 0.48, 0.25, 1.05);
  plantPot.castShadow = true;
  root.add(plantPot);
  const plantStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.85, 8), mat(0x886144, 0.88));
  plantStem.position.set(roomW / 2 - 0.48, 0.85, 1.05);
  root.add(plantStem);
  [
    [0, 1.38, 0, 0.34],
    [-0.22, 1.24, 0.15, 0.26],
    [0.2, 1.28, -0.14, 0.25],
    [0.05, 1.56, 0.08, 0.24]
  ].forEach(([px, py, pz, r], idx) => {
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(r, 12, 10),
      mat(idx % 2 === 0 ? 0x6ea66c : 0x82b87c, 0.82)
    );
    leaf.position.set(roomW / 2 - 0.48 + px, py, 1.05 + pz);
    leaf.castShadow = true;
    root.add(leaf);
  });

  staticColliders.push({ minX: roomW / 2 - 0.82, maxX: roomW / 2, minZ: -2.2, maxZ: 1.5 });

  // ---- 7. 中央左：大きな木製閲覧テーブル（座れる読書席つき！）----
  const readingTable = createReadingTable();
  readingTable.position.set(-0.75, 0.04, 0.45);
  root.add(readingTable);

  const tableSeatHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.9, 0.75),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  tableSeatHit.position.set(-0.75 - 0.48, 0.48, 0.45 + 0.66);
  tableSeatHit.userData = { interactType: "libraryDeskSeat" };
  root.add(tableSeatHit);
  clickableObjects.push(tableSeatHit);

  staticColliders.push({ minX: -1.85, maxX: 0.35, minZ: -0.45, maxZ: 1.38 });

  const deskSeat = {
    seatPos: new THREE.Vector3(-1.23, 0.14, 1.11),
    seatRotY: Math.PI,
    approachPos: new THREE.Vector3(-1.23, 0.04, 1.78),
    labelPos: new THREE.Vector3(-1.23, 1.25, 1.11)
  };
  interactiveProps.push({
    type: "libraryDeskSeat",
    id: "lib_desk_seat",
    label: "読書テーブルにすわる",
    position: new THREE.Vector3(-1.23, 0, 1.65)
  });

  // ---- 8. 右手前：丸ラグ＆ふかふか読書ソファコーナー（座れる！）----
  const rugOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.014, 32), mat(0xf4ead4, 0.92));
  rugOuter.position.set(2.45, 0.05, 1.65);
  rugOuter.receiveShadow = true;
  root.add(rugOuter);

  const rugInner = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.016, 32), mat(0xdcece1, 0.92));
  rugInner.position.set(2.45, 0.053, 1.65);
  rugInner.receiveShadow = true;
  root.add(rugInner);

  const cozySofa = createCozySofaCorner();
  cozySofa.group.position.set(2.55, 0.055, 1.85);
  // クッションと座面が手前・少し左向きに見えるように配置
  cozySofa.group.rotation.y = Math.PI - 0.35;
  root.add(cozySofa.group);
  clickableObjects.push(cozySofa.sofaHit);
  staticColliders.push({ minX: 1.65, maxX: 3.45, minZ: 1.3, maxZ: 2.45 });

  const sofaSeat = {
    seatPos: new THREE.Vector3(2.52, 0.14, 1.92),
    seatRotY: -0.35,
    approachPos: new THREE.Vector3(2.3, 0.04, 2.72),
    labelPos: new THREE.Vector3(2.55, 1.2, 1.85)
  };
  interactiveProps.push({
    type: "librarySofa",
    id: "lib_sofa",
    label: "読書ソファにすわる",
    position: new THREE.Vector3(2.35, 0, 2.45)
  });

  // ---- 9. 図書室の静かなひだまり粒子 ----
  const pCount = 36;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * (roomW - 1.2);
    pPos[i * 3 + 1] = 0.6 + Math.random() * 2.4;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * (roomD - 1.2);
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const dustParticles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0xfff3c4, size: 0.075, transparent: true, opacity: 0.6 })
  );
  root.add(dustParticles);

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
    deskSeat,
    sofaSeat,
    dustParticles,
    bounds: { minX: -4.45, maxX: 4.3, minZ: -2.55, maxZ: 2.95 },
    getActiveColliders: () => staticColliders,
    updateClockForTime
  };
}
