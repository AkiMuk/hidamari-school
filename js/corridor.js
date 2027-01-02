import * as THREE from "three";

function mat(color, roughness = 0.82, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.0,
    ...extra
  });
}

// 明るい学校廊下の木目＆タイル床テクスチャ
function createCorridorFloorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#eadcc4";
  ctx.fillRect(0, 0, 512, 256);

  const cell = 64;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#eee2cc" : "#e5d5ba";
      ctx.fillRect(x * cell + 1.5, y * cell + 1.5, cell - 3, cell - 3);
    }
  }

  // 廊下の中央を走るやさしいガイドライン
  ctx.fillStyle = "rgba(196, 144, 89, 0.22)";
  ctx.fillRect(0, 124, 512, 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1.5);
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
  tex.repeat.set(6, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 部屋プレート・案内看板テクスチャ
function createRoomPlateTexture(title, sub, bgColor = "#fff8ec", borderColor = "#b88450") {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 120;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 320, 120);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 310, 110);

  ctx.fillStyle = "#4a3728";
  ctx.font = "bold 28px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, 160, 56);

  ctx.fillStyle = "#7b6656";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText(sub, 160, 92);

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
  tex.center.set(0.5, 0.5);
  tex.rotation = Math.PI / 2;
  return tex;
}

// 窓の外の満開の桜
function createSakuraTree() {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.2, 10), mat(0x8c6244, 0.88));
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  tree.add(trunk);

  const colors = [0xf7b9ca, 0xfacbd8, 0xf3a6bd];
  [
    [0, 2.5, 0, 0.92],
    [-0.6, 2.25, 0.2, 0.7],
    [0.6, 2.3, -0.15, 0.74],
    [0.1, 2.9, 0.2, 0.62]
  ].forEach(([px, py, pz, r], i) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat(colors[i % colors.length], 0.86));
    puff.position.set(px, py, pz);
    puff.castShadow = true;
    tree.add(puff);
  });
  return tree;
}

export function buildCorridorDiorama() {
  const root = new THREE.Group();
  const staticColliders = [];
  const clickableObjects = [];
  const interactiveProps = [];

  const corrW = 16.4; // X: -8.2 ~ +8.2
  const corrD = 4.6;  // Z: -2.3 ~ +2.3
  const wallH = 3.5;

  // ---- 1. 木製台座（床 y=0.04 より確実に下げてチラつきゼロ）----
  const baseOuter = new THREE.Mesh(
    new THREE.BoxGeometry(corrW + 1.0, 0.36, corrD + 1.0),
    mat(0xb88450, 0.78)
  );
  baseOuter.position.set(0, -0.26, 0);
  baseOuter.receiveShadow = true;
  baseOuter.castShadow = true;
  root.add(baseOuter);

  const baseRim = new THREE.Mesh(
    new THREE.BoxGeometry(corrW + 0.72, 0.1, corrD + 0.72),
    mat(0xd7a872, 0.78)
  );
  baseRim.position.set(0, -0.035, 0);
  baseRim.receiveShadow = true;
  root.add(baseRim);

  // ---- 2. 歩ける廊下床 ----
  const floorTex = createCorridorFloorTexture();
  const floorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(corrW, 0.08, corrD),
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
  const trimMat = mat(0xc49059, 0.78);
  const doorWoodMat = mat(0xd29c64, 0.78);
  const handleMat = mat(0x7a5230, 0.65);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf0,
    roughness: 0.2,
    transparent: true,
    opacity: 0.45,
    emissive: 0xfff2d6,
    emissiveIntensity: 0.28
  });

  // 左壁（1くみ側への連絡口）
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, wallH, corrD + 0.3), plasterMat);
  leftWall.position.set(-corrW / 2 - 0.1, wallH / 2, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  root.add(leftWall);
  const leftWain = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.12, corrD), wainscotMat);
  leftWain.position.set(-corrW / 2 + 0.02, 0.56, 0);
  root.add(leftWain);
  const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, corrD + 0.4), trimMat);
  leftCap.position.set(-corrW / 2 - 0.1, wallH + 0.06, 0);
  root.add(leftCap);

  // 奥壁（7部屋の入口が並ぶ！）
  const backZ = -corrD / 2; // z = -2.3
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(corrW + 0.3, wallH, 0.22), plasterMat);
  backWall.position.set(0, wallH / 2, backZ - 0.1);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  root.add(backWall);
  const backWain = new THREE.Mesh(new THREE.BoxGeometry(corrW, 1.12, 0.06), wainscotMat);
  backWain.position.set(0, 0.56, backZ + 0.02);
  root.add(backWain);
  const backCap = new THREE.Mesh(new THREE.BoxGeometry(corrW + 0.4, 0.12, 0.32), trimMat);
  backCap.position.set(0, wallH + 0.06, backZ - 0.1);
  root.add(backCap);

  // 右壁（大きな突き当たり窓＆外の桜！）
  const rightLow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.15, corrD + 0.3), plasterMat);
  rightLow.position.set(corrW / 2 + 0.1, 0.575, 0);
  root.add(rightLow);
  const rightWain = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, corrD), wainscotMat);
  rightWain.position.set(corrW / 2 - 0.02, 0.55, 0);
  root.add(rightWain);
  const rightTop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.55, corrD + 0.3), plasterMat);
  rightTop.position.set(corrW / 2 + 0.1, wallH - 0.275, 0);
  root.add(rightTop);
  const rightCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, corrD + 0.4), trimMat);
  rightCap.position.set(corrW / 2 + 0.1, wallH + 0.06, 0);
  root.add(rightCap);

  // 右壁の大きな窓ガラス＋格子
  const rightWinGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.82, corrD - 0.6),
    new THREE.MeshStandardMaterial({
      color: 0xf8fbff,
      transparent: true,
      opacity: 0.32,
      emissive: 0xfff3d8,
      emissiveIntensity: 0.35
    })
  );
  rightWinGlass.position.set(corrW / 2 + 0.06, 2.04, 0);
  root.add(rightWinGlass);
  [-1.0, 0, 1.0].forEach((mz) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.86, 0.07), trimMat);
    b.position.set(corrW / 2 + 0.06, 2.04, mz);
    root.add(b);
  });
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, corrD - 0.5), trimMat);
  hBar.position.set(corrW / 2 + 0.06, 2.04, 0);
  root.add(hBar);

  // 右窓の外の桜の木
  const rightSakura = createSakuraTree();
  rightSakura.position.set(corrW / 2 + 1.55, -0.35, -0.2);
  root.add(rightSakura);

  // ---- 4. 左端：1くみ教室の廊下へ戻る連絡口 ----
  const backDoorSignMat = new THREE.MeshStandardMaterial({
    map: createRoomPlateTexture("← 🏫 1くみへもどる", "歩いて戻る / クリック！", "#fff0f4", "#e08e79"),
    roughness: 0.78
  });
  const backDoorSign = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 1.48), [
    backDoorSignMat, trimMat, trimMat, trimMat, trimMat, trimMat
  ]);
  backDoorSign.position.set(-corrW / 2 + 0.05, 1.95, 0.2);
  backDoorSign.userData = { interactType: "goClassroomFromCorridor" };
  root.add(backDoorSign);
  clickableObjects.push(backDoorSign);

  const backPortalMat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.024, 1.9), mat(0xf5c4d1, 0.85));
  backPortalMat.position.set(-corrW / 2 + 0.65, 0.054, 0.2);
  backPortalMat.userData = { interactType: "goClassroomFromCorridor" };
  root.add(backPortalMat);
  clickableObjects.push(backPortalMat);

  const backPortalHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 2.4, 2.0),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  backPortalHit.position.set(-corrW / 2 + 0.6, 1.2, 0.2);
  backPortalHit.userData = { interactType: "goClassroomFromCorridor" };
  root.add(backPortalHit);
  clickableObjects.push(backPortalHit);

  interactiveProps.push({
    type: "goClassroomFromCorridor",
    id: "corridor_to_class",
    label: "1くみの廊下へもどる",
    position: new THREE.Vector3(-corrW / 2 + 0.8, 0, 0.2)
  });

  // ---- 5. 奥壁にズラリと並ぶ7つの部屋入口（開通済み2部屋 + 追加予定5部屋）----
  const corridorRooms = [
    {
      id: "library",
      x: -6.45,
      icon: "📚",
      name: "としょしつ",
      shortLabel: "📚 としょしつ",
      subText: "歩いて入る / クリック！",
      matColor: 0xaad9be,
      plateBg: "#eef8f2",
      borderColor: "#6fb293",
      open: true,
      interactType: "goLibrary"
    },
    {
      id: "nurse",
      x: -4.3,
      icon: "🩹",
      name: "保健室",
      shortLabel: "🩹 保健室",
      subText: "歩いて入る / クリック！",
      matColor: 0xbfdfd1,
      plateBg: "#eef8f6",
      borderColor: "#6fb293",
      open: true,
      interactType: "goNurse"
    },
    {
      id: "staffroom",
      x: -2.15,
      icon: "📋",
      name: "職員室",
      shortLabel: "📋 職員室",
      subText: "（追加よてい）",
      matColor: 0xf2dfc0,
      plateBg: "#fff8ec",
      borderColor: "#c49059",
      open: false,
      interactType: "futureRoom",
      desc: "先生たちのデスクやプリントが並ぶお部屋です。これから追加予定だよ！"
    },
    {
      id: "principal",
      x: 0.0,
      icon: "🏅",
      name: "校長室",
      shortLabel: "🏅 校長室",
      subText: "（追加よてい）",
      matColor: 0xf0d6a8,
      plateBg: "#fff6e3",
      borderColor: "#c99746",
      open: false,
      interactType: "futureRoom",
      desc: "トロフィーや歴代の写真が飾られた校長室です。これから追加予定だよ！"
    },
    {
      id: "music",
      x: 2.15,
      icon: "🎵",
      name: "音楽室",
      shortLabel: "🎵 音楽室",
      subText: "（追加よてい）",
      matColor: 0xd9cef0,
      plateBg: "#f5f0ff",
      borderColor: "#9a86c9",
      open: false,
      interactType: "futureRoom",
      desc: "グランドピアノやいろんな楽器で遊べる音楽室です。これから追加予定だよ！"
    },
    {
      id: "al_lab",
      x: 4.3,
      icon: "💡",
      name: "アクティブラーニングラボ",
      shortLabel: "💡 ALラボ",
      subText: "（追加よてい）",
      matColor: 0xc4e2f5,
      plateBg: "#edf7ff",
      borderColor: "#6da5cf",
      open: false,
      interactType: "futureRoom",
      desc: "みんなで調べたり発表したりできるアクティブラーニングラボです。これから追加予定だよ！"
    },
    {
      id: "art",
      x: 6.45,
      icon: "🎨",
      name: "美術室",
      shortLabel: "🎨 美術室",
      subText: "（追加よてい）",
      matColor: 0xf7d0c4,
      plateBg: "#fff2ee",
      borderColor: "#d9826c",
      open: false,
      interactType: "futureRoom",
      desc: "イーゼルや絵の具で作品づくりができる美術室です。これから追加予定だよ！"
    }
  ];

  corridorRooms.forEach((rm) => {
    const dg = new THREE.Group();
    dg.position.set(rm.x, 1.18, backZ + 0.06);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 2.38, 0.1), trimMat);
    dg.add(frame);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.24, 0.12), doorWoodMat);
    dg.add(panel);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.82, 0.14), glassMat);
    win.position.y = 0.48;
    dg.add(win);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.06), handleMat);
    handle.position.set(-0.48, -0.05, 0.08);
    dg.add(handle);

    const signMat = new THREE.MeshStandardMaterial({
      map: createRoomPlateTexture(rm.shortLabel, rm.subText, rm.plateBg, rm.borderColor),
      roughness: 0.78
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.48, 0.07), [
      trimMat, trimMat, trimMat, trimMat, signMat, trimMat
    ]);
    sign.position.set(0, 1.54, 0.04);
    dg.add(sign);

    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 2.7, 0.48),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.set(0, 0.2, 0.16);
    hit.userData = rm.open
      ? { interactType: rm.interactType }
      : { interactType: "futureRoom", room: rm };
    dg.add(hit);
    clickableObjects.push(hit);
    root.add(dg);

    const rMat = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.022, 0.82), mat(rm.matColor, 0.88));
    rMat.position.set(rm.x, 0.052, backZ + 0.56);
    rMat.userData = hit.userData;
    root.add(rMat);
    clickableObjects.push(rMat);

    interactiveProps.push({
      type: rm.open ? rm.interactType : "futureRoom",
      id: `corr_room_${rm.id}`,
      label: rm.open ? `${rm.name}に入る` : `${rm.name}の入口を見る`,
      room: rm,
      position: new THREE.Vector3(rm.x, 0, backZ + 0.92)
    });
  });

  // ---- 6. 廊下の可愛い小物（右突き当たりの観葉植物・赤い消火器・時計・ベンチ）----
  const plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.38, 12), mat(0xd8c3a5, 0.85));
  plantPot.position.set(corrW / 2 - 0.48, 0.23, -1.65);
  plantPot.castShadow = true;
  root.add(plantPot);
  const plantLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mat(0x72a86e, 0.82));
  plantLeaf.position.set(corrW / 2 - 0.48, 0.72, -1.65);
  plantLeaf.castShadow = true;
  root.add(plantLeaf);
  staticColliders.push({ minX: corrW / 2 - 0.82, maxX: corrW / 2, minZ: -2.0, maxZ: -1.3 });

  // 廊下の赤いミニ消火器（左奥の壁ぎわ）
  const extBody = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.36, 12), mat(0xd9564a, 0.55));
  extBody.position.set(-7.62, 0.22, backZ + 0.28);
  extBody.castShadow = true;
  root.add(extBody);
  const extTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.12), mat(0x4a4a4a, 0.6));
  extTop.position.set(-7.62, 0.43, backZ + 0.28);
  root.add(extTop);

  // 右壁上部の壁掛け時計
  const clockFaceMat = new THREE.MeshStandardMaterial({
    map: createClockTexture(8, 45),
    roughness: 0.7
  });
  const clockMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.07, 24), [
    trimMat,
    clockFaceMat,
    trimMat
  ]);
  clockMesh.rotation.z = Math.PI / 2;
  clockMesh.position.set(corrW / 2 - 0.04, 3.05, 0);
  root.add(clockMesh);

  // 廊下のひだまり粒子
  const pCount = 42;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * (corrW - 1.0);
    pPos[i * 3 + 1] = 0.6 + Math.random() * 2.4;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * (corrD - 1.0);
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const dustParticles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0xfff3c4, size: 0.075, transparent: true, opacity: 0.6 })
  );
  root.add(dustParticles);

  function update(dt, elapsed) {
    const posAttr = dustParticles.geometry.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      let y = posAttr.getY(i) + Math.sin(elapsed * 0.7 + i) * 0.0012;
      if (y > 3.1) y = 0.6;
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
    corridorRooms,
    backZ,
    corrHalfW: corrW / 2,
    bounds: { minX: -7.85, maxX: 7.75, minZ: -1.85, maxZ: 1.95 },
    getActiveColliders: () => staticColliders,
    update,
    updateClockForTime
  };
}
