import * as THREE from "three";

// 2.5頭身デフォルメキャラ用のやさしい顔テクスチャを作成
function createFaceTexture(skinHex, style = "normal") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  const skinColor = new THREE.Color(skinHex);
  ctx.fillStyle = `#${skinColor.getHexString()}`;
  ctx.fillRect(0, 0, 512, 512);

  // 顔の正面は UV の u = 0.5 (x = 256) 付近
  const cx = 256;
  const eyeY = 262;
  const eyeOffset = 52;

  // ほっぺのチーク
  const drawBlush = (x, y) => {
    const g = ctx.createRadialGradient(x, y, 4, x, y, 28);
    g.addColorStop(0, "rgba(244, 156, 146, 0.55)");
    g.addColorStop(1, "rgba(244, 156, 146, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBlush(cx - 72, eyeY + 34);
  drawBlush(cx + 72, eyeY + 34);

  if (style === "teacher") {
    // 先生の優しそうなニッコリ目
    ctx.strokeStyle = "#4b382c";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";

    [-eyeOffset, eyeOffset].forEach((ox) => {
      ctx.beginPath();
      ctx.arc(cx + ox, eyeY + 8, 22, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();

      // やさしい眉
      ctx.beginPath();
      ctx.moveTo(cx + ox - 24, eyeY - 32);
      ctx.quadraticCurveTo(cx + ox, eyeY - 40, cx + ox + 24, eyeY - 30);
      ctx.stroke();
    });

    // にっこり口
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, eyeY + 42, 24, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    const isCool = style === "cool";
    const eyeColor = isCool ? "#3e5478" : "#5a3a28";

    [-eyeOffset, eyeOffset].forEach((ox) => {
      // 白目ベース
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(cx + ox, eyeY, 22, isCool ? 19 : 25, 0, 0, Math.PI * 2);
      ctx.fill();

      // 瞳
      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.ellipse(cx + ox, eyeY + 2, 17, isCool ? 16 : 21, 0, 0, Math.PI * 2);
      ctx.fill();

      // 瞳孔
      ctx.fillStyle = "#2b1d15";
      ctx.beginPath();
      ctx.ellipse(cx + ox, eyeY + 3, 9, isCool ? 9 : 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // キラキラハイライト
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx + ox - 6, eyeY - 7, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + ox + 6, eyeY + 7, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // まつげ・上まぶた
      ctx.strokeStyle = "#3f2c21";
      ctx.lineWidth = isCool ? 7 : 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      if (isCool) {
        ctx.moveTo(cx + ox - 23, eyeY - 12);
        ctx.lineTo(cx + ox + 23, eyeY - 12);
      } else {
        ctx.arc(cx + ox, eyeY, 24, Math.PI * 1.12, Math.PI * 1.88);
      }
      ctx.stroke();

      // まゆげ
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx + ox - 18, eyeY - 38);
      ctx.quadraticCurveTo(cx + ox, eyeY - 43, cx + ox + 18, eyeY - 38);
      ctx.stroke();
    });

    // 表情・口
    const isBright = style === "spiky" || style === "bun" || style === "bright";
    if (isBright) {
      // 元気な笑顔の口
      ctx.fillStyle = "#d97a72";
      ctx.beginPath();
      ctx.arc(cx, eyeY + 46, 15, 0, Math.PI);
      ctx.fill();
    } else {
      // やさしい微笑み
      ctx.strokeStyle = "#6e473b";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, eyeY + 44, 15, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function clayMat(color, roughness = 0.78) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.0
  });
}

// 2.5頭身のかわいい3Dキャラクターを作成
export function createChibiCharacter(appearance, id = "char") {
  const root = new THREE.Group();
  root.name = `character_${id}`;

  const scale = appearance.height || 1.0;
  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(scale);
  root.add(bodyGroup);

  const skinMat = clayMat(appearance.skinColor, 0.76);
  const hairMat = clayMat(appearance.hairColor, 0.82);
  const topMat = clayMat(appearance.topColor, 0.82);
  const shirtMat = clayMat(appearance.shirtColor, 0.85);
  const tieMat = clayMat(appearance.tieColor, 0.75);
  const bottomMat = clayMat(appearance.bottomColor, 0.84);
  const shoeWhiteMat = clayMat(0xf8f6f0, 0.8);
  const shoeAccentMat = clayMat(appearance.shoeColor, 0.75);

  // ---- 足（左右）----
  const makeLeg = (xSign) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xSign * 0.095, 0.34, 0);

    const legMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.048, 0.28, 12),
      appearance.skirt ? skinMat : bottomMat
    );
    legMesh.position.y = -0.14;
    legMesh.castShadow = true;
    legPivot.add(legMesh);

    // 靴下（スカート時）
    if (appearance.skirt) {
      const sock = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.048, 0.13, 12),
        clayMat(appearance.hairStyle === "bun" ? 0x3b4048 : 0xf7f5ef, 0.85)
      );
      sock.position.y = -0.22;
      legPivot.add(sock);
    }

    // 上履き
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.17), shoeWhiteMat);
    shoe.position.set(0, -0.3, 0.03);
    shoe.castShadow = true;
    legPivot.add(shoe);

    const toe = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.042, 0.06), shoeAccentMat);
    toe.position.set(0, -0.295, 0.095);
    legPivot.add(toe);

    return legPivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  bodyGroup.add(leftLeg, rightLeg);

  // ---- 胴体（上着・ベスト・スカート／ズボン）----
  const torso = new THREE.Group();
  torso.position.set(0, 0.34, 0);
  bodyGroup.add(torso);

  if (appearance.skirt) {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.22, 16), bottomMat);
    skirt.position.y = 0.04;
    skirt.castShadow = true;
    torso.add(skirt);
  } else {
    const hip = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.14, 0.19), bottomMat);
    hip.position.y = 0.03;
    hip.castShadow = true;
    torso.add(hip);
  }

  // 上着本体
  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.185, 0.36, 16), topMat);
  jacket.position.y = 0.26;
  jacket.castShadow = true;
  torso.add(jacket);

  // 胸元のシャツ・ベスト部分
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.05), shirtMat);
  chest.position.set(0, 0.29, 0.148);
  torso.add(chest);

  // ネクタイ or リボン
  if (appearance.skirt) {
    // リボン
    const bowL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.03), tieMat);
    bowL.position.set(-0.032, 0.37, 0.175);
    bowL.rotation.z = 0.2;
    const bowR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.03), tieMat);
    bowR.position.set(0.032, 0.37, 0.175);
    bowR.rotation.z = -0.2;
    const bowC = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), tieMat);
    bowC.position.set(0, 0.37, 0.185);
    torso.add(bowL, bowR, bowC);
  } else {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.17, 0.028), tieMat);
    tie.position.set(0, 0.29, 0.175);
    torso.add(tie);
  }

  // 首元のヘッドホン（みお用）
  if (appearance.headphones) {
    const hpMat = clayMat(0x88d4bc, 0.65);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.024, 10, 20, Math.PI * 1.3), hpMat);
    band.rotation.x = Math.PI / 2;
    band.rotation.z = -Math.PI * 0.15;
    band.position.set(0, 0.44, 0.02);
    torso.add(band);

    [-0.12, 0.12].forEach((hx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 12), hpMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(hx, 0.43, 0.08);
      torso.add(cup);
    });
  }

  // ---- 腕（左右）----
  const makeArm = (xSign) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xSign * 0.2, 0.39, 0);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.26, 10), topMat);
    sleeve.position.y = -0.12;
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), skinMat);
    hand.position.y = -0.26;
    hand.castShadow = true;
    armPivot.add(hand);

    return armPivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  leftArm.rotation.z = 0.16;
  rightArm.rotation.z = -0.16;
  torso.add(leftArm, rightArm);

  // 本を持っている場合（あかり・やまもと先生）
  if (appearance.holdingBook) {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.23, 0.045),
      clayMat(appearance.holdingBook, 0.8)
    );
    book.position.set(0.06, -0.2, 0.11);
    book.rotation.set(0.2, -0.35, 0.15);
    book.castShadow = true;
    rightArm.add(book);
    rightArm.rotation.x = -0.55;
  }

  // ---- 頭＆顔（2.5頭身のかわいい丸顔）----
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.72, 0);
  torso.add(headGroup);

  const faceStyle = appearance.eyeStyle || appearance.hairStyle;
  const faceTex = createFaceTexture(appearance.skinColor, faceStyle);
  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 24, 20),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.74, metalness: 0.0 })
  );
  headMesh.scale.set(1.06, 0.98, 0.98);
  // 球体のUV中心(u=0.5)が +Z（正面）に来るように調整
  headMesh.rotation.y = -Math.PI / 2;
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // 耳
  [-0.31, 0.31].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), skinMat);
    ear.position.set(ex, -0.02, 0);
    headGroup.add(ear);
  });

  // ---- 髪型 ----
  const hairGroup = new THREE.Group();
  headGroup.add(hairGroup);

  // 頭頂〜後頭部のベースドーム
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.335, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.scale.set(1.06, 1.0, 1.02);
  hairCap.position.set(0, 0.03, -0.02);
  hairCap.castShadow = true;
  hairGroup.add(hairCap);

  // 後頭部のボリューム
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), hairMat);
  hairBack.scale.set(1.02, 1.02, 0.85);
  hairBack.position.set(0, -0.02, -0.1);
  hairBack.castShadow = true;
  hairGroup.add(hairBack);

  // 前髪パーツ（目がしっかり見える高さに配置）
  const bangCount = appearance.hairStyle === "teacher" ? 3 : 5;
  for (let i = 0; i < bangCount; i++) {
    const t = (i / (bangCount - 1 || 1)) - 0.5;
    const bang = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.14, 8), hairMat);
    bang.rotation.x = Math.PI - 0.35;
    bang.rotation.z = t * 0.45;
    bang.position.set(t * 0.34, 0.215, 0.245 - Math.abs(t) * 0.08);
    hairGroup.add(bang);
  }

  // スタイル別ディテール
  if (appearance.hairStyle === "bob") {
    [-0.27, 0.27].forEach((sx) => {
      const side = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), hairMat);
      side.scale.set(0.75, 1.65, 1.15);
      side.position.set(sx, -0.12, 0.02);
      side.castShadow = true;
      hairGroup.add(side);
    });
  } else if (appearance.hairStyle === "long") {
    // さらさらロングヘア
    [-0.26, 0.26].forEach((sx) => {
      const side = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), hairMat);
      side.scale.set(0.72, 2.25, 1.1);
      side.position.set(sx, -0.22, -0.02);
      side.castShadow = true;
      hairGroup.add(side);
    });
    const backLong = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.22), hairMat);
    backLong.position.set(0, -0.26, -0.22);
    backLong.castShadow = true;
    hairGroup.add(backLong);
  } else if (appearance.hairStyle === "twin") {
    // かわいいツインテール
    [-0.36, 0.36].forEach((tx) => {
      const tail = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), hairMat);
      tail.scale.set(0.82, 2.1, 0.9);
      tail.position.set(tx, -0.12, -0.06);
      tail.rotation.z = tx < 0 ? 0.22 : -0.22;
      tail.castShadow = true;
      hairGroup.add(tail);

      const band = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 8, 14), tieMat);
      band.position.set(tx * 0.86, 0.14, -0.04);
      band.rotation.y = Math.PI / 2;
      hairGroup.add(band);
    });
  } else if (appearance.hairStyle === "bun") {
    // 頭上のお団子
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), hairMat);
    bun.position.set(0, 0.34, -0.06);
    bun.castShadow = true;
    hairGroup.add(bun);

    [-0.25, 0.25].forEach((sx) => {
      const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.26, 8), hairMat);
      lock.position.set(sx, -0.08, 0.12);
      hairGroup.add(lock);
    });
  } else if (appearance.hairStyle === "spiky" || appearance.hairStyle === "cool") {
    // トップのツンツン房
    const tuftPositions = [
      [0, 0.35, 0.06, 0.1],
      [-0.14, 0.31, 0.04, 0.35],
      [0.14, 0.31, 0.04, -0.35]
    ];
    tuftPositions.forEach(([tx, ty, tz, rz]) => {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.17, 8), hairMat);
      tuft.position.set(tx, ty, tz);
      tuft.rotation.z = rz;
      hairGroup.add(tuft);
    });
  }

  // ヘアピン（どの髪型でも付けられる！）
  if (appearance.hairpinColor) {
    const pin = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.026, 0.028),
      clayMat(appearance.hairpinColor, 0.55)
    );
    pin.position.set(0.24, 0.15, 0.24);
    pin.rotation.z = -0.35;
    hairGroup.add(pin);
  }

  // ---- メガネ（みお・やまもと先生）----
  if (appearance.glasses) {
    const glassFrameMat = clayMat(0x524136, 0.5);
    [-0.105, 0.105].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.011, 8, 20), glassFrameMat);
      rim.position.set(gx, -0.01, 0.315);
      headGroup.add(rim);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, 0.014), glassFrameMat);
    bridge.position.set(0, -0.01, 0.315);
    headGroup.add(bridge);
  }

  // 足元のやわらかい接地影リング（深度バッファと競合しない設定）
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 20),
    new THREE.MeshBasicMaterial({
      color: 0x5c4028,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.015;
  root.add(shadowDisc);

  // アニメーション制御
  let walkCycle = 0;
  let hopTimer = 0;
  const idleOffset = Math.random() * Math.PI * 2;

  function triggerHop() {
    hopTimer = 1.0;
  }

  function update(dt, elapsed, isMoving, isSitting = false) {
    if (isSitting) {
      // 椅子にちょこんと腰掛けるポーズ
      leftLeg.rotation.x += (-Math.PI * 0.48 - leftLeg.rotation.x) * Math.min(1, dt * 12);
      rightLeg.rotation.x += (-Math.PI * 0.48 - rightLeg.rotation.x) * Math.min(1, dt * 12);
      leftArm.rotation.x += (-0.52 - leftArm.rotation.x) * Math.min(1, dt * 12);
      if (!appearance.holdingBook) {
        rightArm.rotation.x += (-0.52 - rightArm.rotation.x) * Math.min(1, dt * 12);
      }
      bodyGroup.position.y = Math.sin(elapsed * 2.0 + idleOffset) * 0.01;
      headGroup.rotation.z = Math.sin(elapsed * 1.2 + idleOffset) * 0.025;
      shadowDisc.visible = false;
    } else {
      shadowDisc.visible = true;
      if (isMoving) {
        walkCycle += dt * 11;
        const swing = Math.sin(walkCycle) * 0.65;
        leftLeg.rotation.x = swing;
        rightLeg.rotation.x = -swing;
        leftArm.rotation.x = -swing * 0.7;
        if (!appearance.holdingBook) {
          rightArm.rotation.x = swing * 0.7;
        }
        bodyGroup.position.y = Math.abs(Math.sin(walkCycle)) * 0.06;
      } else {
        leftLeg.rotation.x *= 0.85;
        rightLeg.rotation.x *= 0.85;
        leftArm.rotation.x *= 0.85;
        if (!appearance.holdingBook) {
          rightArm.rotation.x *= 0.85;
        }
        // やさしい呼吸アニメーション
        bodyGroup.position.y = Math.sin(elapsed * 2.2 + idleOffset) * 0.018;
        headGroup.rotation.z = Math.sin(elapsed * 1.4 + idleOffset) * 0.03;
      }
    }

    // 話しかけたときのぴょこん跳ね
    if (hopTimer > 0) {
      hopTimer = Math.max(0, hopTimer - dt * 2.8);
      const jumpY = Math.sin(hopTimer * Math.PI) * 0.22;
      bodyGroup.position.y += jumpY;
    }
  }

  return {
    root,
    update,
    triggerHop,
    labelAnchorHeight: 1.55 * scale
  };
}
