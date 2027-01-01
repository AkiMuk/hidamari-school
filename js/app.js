import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildClassroomDiorama } from "./classroom.js";
import { buildSchoolyardDiorama } from "./schoolyard.js";
import { buildLibraryDiorama } from "./library.js";
import { createChibiCharacter } from "./characters3d.js";
import { CUSTOMIZE_OPTIONS, NPC_PROFILES, PLAYER_APPEARANCE, TIME_SETTINGS } from "../data/characters.js";
import { GRADE_LABELS, LESSONS, SUBJECT_LABELS } from "../data/lessons.js";
import { BULLETIN_BOARDS } from "../data/boards.js";
import { BOOK_SHELVES, getAllBooks } from "../data/books.js";

// ============================================================
// 効果音（Web Audio API・外部音声ファイル不要）
// ============================================================
class GentleSound {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration = 0.14, type = "sine", volume = 0.08, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTap() {
    this.tone(523.25, 0.09, "triangle", 0.06);
  }

  playTalk() {
    this.tone(587.33, 0.1, "sine", 0.065, 0);
    this.tone(659.25, 0.12, "sine", 0.06, 0.06);
  }

  playChair() {
    this.tone(240, 0.09, "triangle", 0.07, 0);
    this.tone(310, 0.07, "triangle", 0.05, 0.06);
  }

  playKick() {
    this.tone(160, 0.12, "triangle", 0.12, 0);
    this.tone(110, 0.1, "sine", 0.08, 0.04);
  }

  playWater() {
    [660, 780, 880, 740, 920].forEach((f, i) => {
      this.tone(f, 0.09, "sine", 0.045, i * 0.07);
    });
  }

  playPageTurn() {
    this.tone(720, 0.06, "triangle", 0.045, 0);
    this.tone(920, 0.07, "sine", 0.04, 0.04);
  }

  playEraserSwipe() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    [0, 0.18, 0.36].forEach((offset, idx) => {
      const now = ctx.currentTime + offset;
      const dur = 0.15;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.32;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(idx % 2 === 0 ? 1100 : 900, now);
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + dur + 0.02);
    });
  }

  playDoorSlide(opening) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.28;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.35;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(opening ? 340 : 280, now);
    filter.frequency.linearRampToValueAtTime(opening ? 520 : 210, now + dur);
    filter.Q.value = 2.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur + 0.02);

    this.tone(opening ? 220 : 175, 0.08, "triangle", 0.07, 0.22);
  }

  playCorrect() {
    this.tone(523.25, 0.14, "triangle", 0.08, 0);
    this.tone(659.25, 0.14, "triangle", 0.08, 0.09);
    this.tone(783.99, 0.22, "triangle", 0.09, 0.18);
  }

  playGentleHint() {
    this.tone(440, 0.15, "sine", 0.06, 0);
    this.tone(493.88, 0.18, "sine", 0.055, 0.09);
  }

  playStamp() {
    this.tone(523.25, 0.12, "sine", 0.07, 0);
    this.tone(659.25, 0.12, "sine", 0.07, 0.08);
    this.tone(783.99, 0.14, "sine", 0.07, 0.16);
    this.tone(1046.5, 0.28, "sine", 0.08, 0.24);
  }
}

const sound = new GentleSound();

// ============================================================
// 時間帯別BGMマネージャー（あさ：morning_bgm.mp3 をループ再生）
// ============================================================
const BGM_TRACKS = {
  morning: "./audio/morning_bgm.mp3",
  noon: "./audio/noon_bgm.mp3",
  sunset: "./audio/sunset_bgm.mp3"
};

class BgmManager {
  constructor() {
    this.targetVolume = 0.36;
    this.enabled = true;
    this.activeTimeKey = null;
    this.currentAudio = null;
    this.fadeTimers = new Map();
    this.pendingUnlock = false;
    this.audios = {};

    for (const [key, src] of Object.entries(BGM_TRACKS)) {
      if (!src) continue;
      const audio = new Audio(src);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0;
      this.audios[key] = audio;
    }

    // ブラウザの自動再生制限で止まった場合、最初のクリック／キー操作で自然に再生開始
    const unlock = () => {
      if (this.pendingUnlock && this.enabled) {
        this.pendingUnlock = false;
        this.applyCurrentTrack();
      }
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
  }

  clearFade(audio) {
    if (!audio) return;
    const t = this.fadeTimers.get(audio);
    if (t) {
      clearInterval(t);
      this.fadeTimers.delete(audio);
    }
  }

  setTime(timeKey) {
    if (this.activeTimeKey === timeKey) return;
    this.activeTimeKey = timeKey;
    this.applyCurrentTrack();
  }

  setEnabled(flag) {
    this.enabled = flag;
    if (!flag) {
      this.pendingUnlock = false;
      Object.values(this.audios).forEach((a) => this.fadeOutAndPause(a));
    } else {
      this.applyCurrentTrack();
    }
  }

  applyCurrentTrack() {
    const nextAudio = this.audios[this.activeTimeKey] || null;
    Object.values(this.audios).forEach((a) => {
      if (a !== nextAudio) this.fadeOutAndPause(a);
    });
    this.currentAudio = nextAudio;

    if (!this.enabled || !nextAudio) return;

    const playPromise = nextAudio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          this.pendingUnlock = false;
          this.fadeIn(nextAudio);
        })
        .catch(() => {
          this.pendingUnlock = true;
        });
    } else {
      this.fadeIn(nextAudio);
    }
  }

  fadeIn(audio) {
    this.clearFade(audio);
    const timer = setInterval(() => {
      if (!this.enabled || audio !== this.currentAudio) {
        this.clearFade(audio);
        return;
      }
      audio.volume = Math.min(this.targetVolume, audio.volume + 0.03);
      if (audio.volume >= this.targetVolume) {
        this.clearFade(audio);
      }
    }, 50);
    this.fadeTimers.set(audio, timer);
  }

  fadeOutAndPause(audio) {
    if (!audio) return;
    this.clearFade(audio);
    if (audio.paused && audio.volume === 0) return;
    const timer = setInterval(() => {
      audio.volume = Math.max(0, audio.volume - 0.04);
      if (audio.volume <= 0.005) {
        audio.volume = 0;
        audio.pause();
        this.clearFade(audio);
      }
    }, 45);
    this.fadeTimers.set(audio, timer);
  }
}

const bgm = new BgmManager();

// ============================================================
// セーブデータ（おもいで帳）
// ============================================================
const STORAGE_KEY = "hidamari_school_save_v1";

const SCHOOL_NAME = "せいほう高校 ひだまり校舎";

function loadSaveData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const stamps = (parsed.stamps || [{ id: "welcome", icon: "🌸", label: `${SCHOOL_NAME}へようこそ` }]).map((s) =>
        s.id === "welcome" ? { ...s, label: `${SCHOOL_NAME}へようこそ` } : s
      );
      return {
        stamps,
        diary: parsed.diary || [],
        boardNotes: parsed.boardNotes || [],
        readBooks: parsed.readBooks || [],
        playerAppearance: parsed.playerAppearance ? { ...PLAYER_APPEARANCE, ...parsed.playerAppearance } : { ...PLAYER_APPEARANCE },
        stars: parsed.stars || 2
      };
    }
  } catch (_) {}
  return {
    stamps: [{ id: "welcome", icon: "🌸", label: `${SCHOOL_NAME}へようこそ` }],
    diary: [],
    boardNotes: [],
    readBooks: [],
    playerAppearance: { ...PLAYER_APPEARANCE },
    stars: 2
  };
}

function writeSaveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (_) {}
}

const saveData = loadSaveData();

// ============================================================
// 3Dシーン初期化
// ============================================================
const container = document.getElementById("canvas-container");
const labelLayer = document.getElementById("label-layer");
const areaFadeEl = document.getElementById("area-fade");

const scene = new THREE.Scene();
scene.background = new THREE.Color(TIME_SETTINGS.morning.bgHex);

// 深度バッファ精度を高く保つため near を 0.6 に設定（低性能GPUでのチラつき防止）
const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.6, 120);
camera.position.set(0.6, 8.6, 11.8);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.11;
controls.target.set(0, 1.0, -0.5);
controls.minDistance = 5.5;
controls.maxDistance = 30;
controls.maxPolarAngle = Math.PI / 2.15;
controls.minPolarAngle = 0.25;

// 照明
const ambientLight = new THREE.AmbientLight(0xfff4e4, 0.92);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xfff9ee, 0xd4a97c, 0.45);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffe9c2, 1.55);
sunLight.position.set(-10, 14, -7);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 48;
sunLight.shadow.camera.left = -14;
sunLight.shadow.camera.right = 14;
sunLight.shadow.camera.top = 14;
sunLight.shadow.camera.bottom = -14;
sunLight.shadow.bias = -0.0004;
sunLight.shadow.normalBias = 0.03;
scene.add(sunLight);

// 3つのジオラマエリア（教室・図書室・桜の校庭）を構築
const classroom = buildClassroomDiorama();
scene.add(classroom.root);

const library = buildLibraryDiorama();
library.root.visible = false;
scene.add(library.root);

const schoolyard = buildSchoolyardDiorama();
schoolyard.root.visible = false;
scene.add(schoolyard.root);

for (let i = 2; i < (saveData.stars || 2); i++) {
  classroom.addBlackboardStar();
}
classroom.setPlayerName(saveData.playerAppearance.name || "ハル");

// 共通のクリック移動マーカー
const sharedMarkerGeo = new THREE.RingGeometry(0.16, 0.26, 24);
sharedMarkerGeo.rotateX(-Math.PI / 2);
const sharedMarkerMat = new THREE.MeshBasicMaterial({
  color: 0x6fb293,
  transparent: true,
  opacity: 0,
  side: THREE.DoubleSide,
  depthWrite: false
});
const sharedWalkMarker = new THREE.Mesh(sharedMarkerGeo, sharedMarkerMat);
sharedWalkMarker.position.y = 0.062;
scene.add(sharedWalkMarker);

// 場所ごとのさりげない目印ラベル
const mySeatLabelEl = document.createElement("div");
mySeatLabelEl.className = "char-label";
mySeatLabelEl.innerHTML = `<span>🎒 じぶんの席</span>`;
labelLayer.appendChild(mySeatLabelEl);

const entranceLabelEl = document.createElement("div");
entranceLabelEl.className = "char-label portal-label";
entranceLabelEl.innerHTML = `<span>🏫 昇降口（1くみへ）</span>`;
entranceLabelEl.addEventListener("click", () => switchArea("classroom", { x: -3.0, z: -4.45 }));
labelLayer.appendChild(entranceLabelEl);

const gymLabelEl = document.createElement("div");
gymLabelEl.className = "char-label";
gymLabelEl.innerHTML = `<span>🏀 たいいくかん</span>`;
labelLayer.appendChild(gymLabelEl);

const hallYardLabelEl = document.createElement("div");
hallYardLabelEl.className = "char-label portal-label";
hallYardLabelEl.innerHTML = `<span>← 🌸 校庭へ</span>`;
hallYardLabelEl.addEventListener("click", () => switchArea("schoolyard"));
labelLayer.appendChild(hallYardLabelEl);

const hallLibLabelEl = document.createElement("div");
hallLibLabelEl.className = "char-label portal-label";
hallLibLabelEl.innerHTML = `<span>📚 としょしつへ →</span>`;
hallLibLabelEl.addEventListener("click", () => switchArea("library"));
labelLayer.appendChild(hallLibLabelEl);

const libExitLabelEl = document.createElement("div");
libExitLabelEl.className = "char-label portal-label";
libExitLabelEl.innerHTML = `<span>← 🚪 ろうかへ</span>`;
libExitLabelEl.addEventListener("click", () => switchArea("classroom", { x: 3.0, z: -4.45 }));
labelLayer.appendChild(libExitLabelEl);

const libCounterLabelEl = document.createElement("div");
libCounterLabelEl.className = "char-label interactive";
libCounterLabelEl.innerHTML = `<span>📋 図書カード</span>`;
labelLayer.appendChild(libCounterLabelEl);

const libSofaLabelEl = document.createElement("div");
libSofaLabelEl.className = "char-label";
libSofaLabelEl.innerHTML = `<span>🛋️ 読書ソファ</span>`;
labelLayer.appendChild(libSofaLabelEl);

// ============================================================
// 主人公＆NPCキャラクター配置
// ============================================================
let playerAppearance = { ...PLAYER_APPEARANCE, ...(saveData.playerAppearance || {}) };
let player = createChibiCharacter(playerAppearance, "player");
player.root.position.set(-2.3, 0.04, -0.25);
player.root.rotation.y = Math.PI * 0.2;
scene.add(player.root);

function applyPlayerAppearance(newAppearance) {
  playerAppearance = { ...PLAYER_APPEARANCE, ...newAppearance };
  const prevPos = player.root.position.clone();
  const prevRotY = player.root.rotation.y;
  scene.remove(player.root);

  player = createChibiCharacter(playerAppearance, "player");
  player.root.position.copy(prevPos);
  player.root.rotation.y = prevRotY;
  player.triggerHop();
  scene.add(player.root);

  classroom.setPlayerName(playerAppearance.name || "ハル");
  saveData.playerAppearance = { ...playerAppearance };
  writeSaveData(saveData);
}

const npcs = [];
const npcHitMeshes = [];

NPC_PROFILES.forEach((profile, index) => {
  const char3d = createChibiCharacter(profile.appearance, profile.id);
  char3d.root.position.set(profile.position.x, 0.04, profile.position.z);
  char3d.root.rotation.y = profile.rotationY;
  scene.add(char3d.root);

  const labelEl = document.createElement("div");
  labelEl.className = "char-label interactive";
  labelEl.innerHTML = `<span>${profile.name}</span><span class="label-badge">${profile.badge}</span>`;
  labelLayer.appendChild(labelEl);

  const npcEntry = {
    profile,
    char3d,
    labelEl,
    dialogueIndex: 0,
    targetRotY: profile.rotationY,
    walkPath: [],
    waitTimer: 1.5 + index * 1.4,
    walkSpeed: 1.25 + (index % 2) * 0.2,
    isMoving: false
  };
  npcs.push(npcEntry);

  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 1.65, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 0.85;
  hitMesh.userData = { interactType: "npc", npc: npcEntry };
  char3d.root.add(hitMesh);
  npcHitMeshes.push(hitMesh);
});

// ============================================================
// 状態管理 & エリア切り替え
// ============================================================
let currentArea = "classroom"; // "classroom" | "library" | "schoolyard"
let isTransitioning = false;
let portalCooldown = 0;
let currentTime = "morning";
let walkPath = [];
let pendingAction = null;
let activeDialogueNpc = null;
let nearbyAction = null;
let wasInHallway = false;
let isSitting = false;
let activeSeatInfo = null;
let goalsScored = 0;
const keysPressed = new Set();

function activeEnv() {
  if (currentArea === "library") return library;
  if (currentArea === "schoolyard") return schoolyard;
  return classroom;
}

function getClickableTargets() {
  return [...activeEnv().clickableObjects, ...npcHitMeshes];
}

// UI要素
const badgeTitleEl = document.querySelector(".badge-title");
const timeSubtitleEl = document.getElementById("time-subtitle");
const gentleTipEl = document.getElementById("gentle-tip");
const bottomLeftHudEl = document.querySelector(".bottom-left-hud");
const controlsHintEl = document.querySelector(".controls-hint");
const stampCountEl = document.getElementById("stamp-count");
const nearbyPromptEl = document.getElementById("nearby-prompt");
const interactIconEl = document.getElementById("interact-icon");
const interactLabelEl = document.getElementById("interact-label");

const dialogueBoxEl = document.getElementById("dialogue-box");
const dialogueAvatarEl = document.getElementById("dialogue-avatar");
const dialogueNameEl = document.getElementById("dialogue-name");
const dialogueRoleEl = document.getElementById("dialogue-role");
const dialogueTextEl = document.getElementById("dialogue-text");
const dialogueChoicesEl = document.getElementById("dialogue-choices");

const lessonModalEl = document.getElementById("lesson-modal");
const diaryModalEl = document.getElementById("diary-modal");
const boardModalEl = document.getElementById("board-modal");
const bookModalEl = document.getElementById("book-modal");
const customizeModalEl = document.getElementById("customize-modal");
const helpModalEl = document.getElementById("help-modal");
const toastEl = document.getElementById("toast");

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 3200);
}

function awardStamp(stamp) {
  if (!stamp) return;
  const exists = saveData.stamps.some((s) => s.id === stamp.id);
  if (!exists) {
    saveData.stamps.push(stamp);
    writeSaveData(saveData);
    updateStampBadge();
    sound.playStamp();
    showToast(`${stamp.icon} スタンプ獲得：「${stamp.label}」`);
  }
}

function updateStampBadge() {
  stampCountEl.textContent = String(saveData.stamps.length);
}
updateStampBadge();

// 教室 ⇔ 桜の校庭・体育館 のフェード切り替え
function switchArea(targetArea, customSpawn = null) {
  if (isTransitioning || targetArea === currentArea) return;
  isTransitioning = true;
  closeDialogue();
  closeAllModals();
  walkPath = [];
  pendingAction = null;
  isSitting = false;
  activeSeatInfo = null;
  sound.playDoorSlide(true);

  areaFadeEl.classList.add("visible");

  setTimeout(() => {
    currentArea = targetArea;
    classroom.root.visible = targetArea === "classroom";
    library.root.visible = targetArea === "library";
    schoolyard.root.visible = targetArea === "schoolyard";

    if (targetArea === "schoolyard") {
      // 1枚目のイメージ画像風の美しい箱庭アングル
      camera.position.set(-2.5, 13.8, 17.2);
      controls.target.set(0.1, 1.0, 0.3);
      controls.minDistance = 8.0;
      controls.maxDistance = 30.0;

      const sp = customSpawn || { x: -0.3, z: -0.15 };
      player.root.position.set(sp.x, 0.04, sp.z);
      player.root.rotation.y = 0;

      npcs.forEach((npc, idx) => {
        const yp = npc.profile.yardPosition || { x: -2 + idx * 2, z: 2.2 };
        npc.char3d.root.position.set(yp.x, 0.04, yp.z);
        npc.walkPath = [];
        npc.waitTimer = 1.8 + idx * 1.2;
      });

      badgeTitleEl.textContent = `${SCHOOL_NAME}・桜の校庭`;
      gentleTipEl.textContent = "桜が満開の校庭だよ！サッカーボールを蹴ったり、花だんに水をあげたりしてみよう。";
      controlsHintEl.innerHTML = `
        <span>⚽ ボール：シュート</span>
        <span>🌷 花だん：水やり</span>
        <span>🪑 ベンチ：すわる</span>
        <span>🏫 昇降口：教室へもどる</span>
      `;
      awardStamp({ id: "visit_schoolyard", icon: "🌸", label: "桜の校庭・体育館に出た" });
    } else if (targetArea === "library") {
      camera.position.set(0.4, 8.2, 11.4);
      controls.target.set(0, 1.0, -0.35);
      controls.minDistance = 5.5;
      controls.maxDistance = 21.0;

      // 出口の自動ワープマットから少し内側に入った位置に配置
      const sp = customSpawn || { x: -3.25, z: 1.75 };
      player.root.position.set(sp.x, 0.04, sp.z);
      player.root.rotation.y = Math.PI * 0.5;

      npcs.forEach((npc, idx) => {
        const lp = npc.profile.libraryPosition || { x: -1 + idx * 1.4, z: -1.8 };
        npc.char3d.root.position.set(lp.x, 0.04, lp.z);
        npc.walkPath = [];
        npc.waitTimer = 1.8 + idx * 1.2;
      });

      badgeTitleEl.textContent = `${SCHOOL_NAME}・としょしつ`;
      gentleTipEl.textContent = "しずかな図書室だよ。奥の本棚をクリックすると、物語や図鑑を実際にめくって読めるよ！";
      controlsHintEl.innerHTML = `
        <span>📚 本棚クリック：本を読む</span>
        <span>📋 カウンター：図書カード</span>
        <span>🛋️ ソファ・机：すわる</span>
        <span>🚪 左のドア：廊下へもどる</span>
      `;
      awardStamp({ id: "visit_library", icon: "📚", label: "としょしつに入った" });
    } else {
      camera.position.set(0.6, 8.6, 11.8);
      controls.target.set(0, 1.0, -0.5);
      controls.minDistance = 5.5;
      controls.maxDistance = 21.0;

      const sp = customSpawn || { x: -2.3, z: -0.25 };
      player.root.position.set(sp.x, 0.04, sp.z);
      player.root.rotation.y = sp.z < classroom.hallwayThresholdZ ? Math.PI * 0.5 : Math.PI * 0.2;
      wasInHallway = sp.z < classroom.hallwayThresholdZ;

      npcs.forEach((npc, idx) => {
        const cp = npc.profile.position;
        npc.char3d.root.position.set(cp.x, 0.04, cp.z);
        npc.walkPath = [];
        npc.waitTimer = 1.5 + idx * 1.3;
      });

      badgeTitleEl.textContent = wasInHallway ? `${SCHOOL_NAME}・ろうか` : `${SCHOOL_NAME}・1くみ`;
      gentleTipEl.textContent = TIME_SETTINGS[currentTime].tip;
      controlsHintEl.innerHTML = `
        <span>🖱️ ゆかクリック / WASD：あるく</span>
        <span>🪑 じぶんの席：すわる</span>
        <span>🧽 黒板消し：黒板をけす</span>
        <span>🚪 とびら：開けしめ</span>
      `;
    }

    document.querySelectorAll(".area-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.area === targetArea);
    });

    controls.update();

    setTimeout(() => {
      areaFadeEl.classList.remove("visible");
      isTransitioning = false;
      portalCooldown = 1.4;
    }, 120);
  }, 280);
}

document.querySelectorAll(".area-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    sound.playTap();
    switchArea(btn.dataset.area);
  });
});

// ============================================================
// 時間帯の切り替え（教室・校庭どちらにも反映）
// ============================================================
function setTimeOfDay(timeKey) {
  const cfg = TIME_SETTINGS[timeKey];
  if (!cfg) return;
  currentTime = timeKey;

  scene.background = new THREE.Color(cfg.bgHex);
  ambientLight.color.setHex(cfg.ambientColor);
  ambientLight.intensity = cfg.ambientIntensity;
  sunLight.color.setHex(cfg.sunColor);
  sunLight.intensity = cfg.sunIntensity;
  sunLight.position.set(...cfg.sunPos);

  classroom.updateClockForTime(timeKey);
  library.updateClockForTime(timeKey);
  schoolyard.updateClockForTime(timeKey);
  timeSubtitleEl.textContent = cfg.label;
  if (currentArea === "classroom") {
    gentleTipEl.textContent = cfg.tip;
  }

  document.querySelectorAll(".time-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.time === timeKey);
  });

  bgm.setTime(timeKey);

  if (timeKey === "sunset") {
    awardStamp({ id: "sunset_view", icon: "🌇", label: "夕焼けの学校を見た" });
  }
}

document.querySelectorAll(".time-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    sound.playTap();
    setTimeOfDay(btn.dataset.time);
  });
});

// ============================================================
// 当たり判定 & 経路探索（BFS：教室・校庭どちらも対応）
// ============================================================
const PLAYER_RADIUS = 0.22;

function canStandAt(x, z, options = {}) {
  const { ignoreNpc = null, ignorePlayer = false, includeNpcBlock = true } = options;
  const env = activeEnv();
  const b = env.bounds;
  if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) return false;
  const r = PLAYER_RADIUS;
  const colliders = env.getActiveColliders();
  for (const col of colliders) {
    if (x + r > col.minX && x - r < col.maxX && z + r > col.minZ && z - r < col.maxZ) {
      return false;
    }
  }
  if (includeNpcBlock) {
    for (const npc of npcs) {
      if (npc === ignoreNpc) continue;
      const dx = x - npc.char3d.root.position.x;
      const dz = z - npc.char3d.root.position.z;
      if (Math.hypot(dx, dz) < 0.48) return false;
    }
  }
  if (!ignorePlayer && !isSitting) {
    const dx = x - player.root.position.x;
    const dz = z - player.root.position.z;
    if (Math.hypot(dx, dz) < 0.48) return false;
  }
  return true;
}

function hasLineOfSight(ax, az, bx, bz, options = {}) {
  const dist = Math.hypot(bx - ax, bz - az);
  const steps = Math.max(2, Math.ceil(dist / 0.16));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (!canStandAt(ax + (bx - ax) * t, az + (bz - az) * t, options)) return false;
  }
  return true;
}

function computeWalkPath(startX, startZ, goalX, goalZ, options = {}) {
  const env = activeEnv();
  const clampedGoalX = THREE.MathUtils.clamp(goalX, env.bounds.minX, env.bounds.maxX);
  const clampedGoalZ = THREE.MathUtils.clamp(goalZ, env.bounds.minZ, env.bounds.maxZ);

  if (canStandAt(clampedGoalX, clampedGoalZ, options) && hasLineOfSight(startX, startZ, clampedGoalX, clampedGoalZ, options)) {
    return [new THREE.Vector3(clampedGoalX, 0.04, clampedGoalZ)];
  }

  const step = currentArea === "schoolyard" ? 0.34 : 0.22;
  const minX = env.bounds.minX;
  const minZ = env.bounds.minZ;
  const cols = Math.floor((env.bounds.maxX - minX) / step) + 1;
  const rows = Math.floor((env.bounds.maxZ - minZ) / step) + 1;

  const toCol = (x) => THREE.MathUtils.clamp(Math.round((x - minX) / step), 0, cols - 1);
  const toRow = (z) => THREE.MathUtils.clamp(Math.round((z - minZ) / step), 0, rows - 1);
  const toX = (c) => minX + c * step;
  const toZ = (r) => minZ + r * step;

  const walkable = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    const wz = toZ(r);
    for (let c = 0; c < cols; c++) {
      walkable[r * cols + c] = canStandAt(toX(c), wz, options) ? 1 : 0;
    }
  }

  const sc = toCol(startX);
  const sr = toRow(startZ);
  let gc = toCol(clampedGoalX);
  let gr = toRow(clampedGoalZ);
  walkable[sr * cols + sc] = 1;

  if (!walkable[gr * cols + gc]) {
    let bestDist = Infinity;
    let found = false;
    for (let radius = 1; radius <= 5 && !found; radius++) {
      for (let dr = -radius; dr <= radius; dr++) {
        for (let dc = -radius; dc <= radius; dc++) {
          const nr = gr + dr;
          const nc = gc + dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          if (!walkable[nr * cols + nc]) continue;
          const d = Math.hypot(toX(nc) - clampedGoalX, toZ(nr) - clampedGoalZ);
          if (d < bestDist) {
            bestDist = d;
            gc = nc;
            gr = nr;
            found = true;
          }
        }
      }
    }
    if (!found) return null;
  }

  const total = cols * rows;
  const visited = new Uint8Array(total);
  const parent = new Int32Array(total).fill(-1);
  const startIdx = sr * cols + sc;
  const goalIdx = gr * cols + gc;

  const queue = [startIdx];
  visited[startIdx] = 1;

  const dirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [1, -1], [-1, 1], [-1, -1]
  ];

  let head = 0;
  let reached = false;
  while (head < queue.length) {
    const cur = queue[head++];
    if (cur === goalIdx) {
      reached = true;
      break;
    }
    const cr = Math.floor(cur / cols);
    const cc = cur % cols;

    for (const [dc, dr] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      const nIdx = nr * cols + nc;
      if (visited[nIdx] || !walkable[nIdx]) continue;
      if (dc !== 0 && dr !== 0) {
        if (!walkable[cr * cols + nc] || !walkable[nr * cols + cc]) continue;
      }
      visited[nIdx] = 1;
      parent[nIdx] = cur;
      queue.push(nIdx);
    }
  }

  if (!reached) return null;

  const rawPoints = [];
  let cur = goalIdx;
  while (cur !== -1 && cur !== startIdx) {
    const r = Math.floor(cur / cols);
    const c = cur % cols;
    rawPoints.push(new THREE.Vector3(toX(c), 0.04, toZ(r)));
    cur = parent[cur];
  }
  rawPoints.reverse();

  if (rawPoints.length === 0) return [];
  if (canStandAt(clampedGoalX, clampedGoalZ, options)) {
    rawPoints[rawPoints.length - 1].set(clampedGoalX, 0.04, clampedGoalZ);
  }

  const smooth = [];
  let anchorX = startX;
  let anchorZ = startZ;
  let i = 0;
  while (i < rawPoints.length) {
    let farthest = i;
    for (let j = rawPoints.length - 1; j > i; j--) {
      if (hasLineOfSight(anchorX, anchorZ, rawPoints[j].x, rawPoints[j].z, options)) {
        farthest = j;
        break;
      }
    }
    smooth.push(rawPoints[farthest]);
    anchorX = rawPoints[farthest].x;
    anchorZ = rawPoints[farthest].z;
    i = farthest + 1;
  }

  return smooth;
}

// ============================================================
// 着席・起立（教室の自分の席 ＆ 校庭の桜のベンチ）
// ============================================================
function sitAt(seatInfo, message, stamp) {
  if (!seatInfo) return;
  closeDialogue();
  walkPath = [];
  pendingAction = null;
  isSitting = true;
  activeSeatInfo = seatInfo;
  player.root.position.copy(seatInfo.seatPos);
  player.root.rotation.y = seatInfo.seatRotY;
  sound.playChair();
  showToast(message);
  if (stamp) awardStamp(stamp);
}

function standUpFromSeat() {
  if (!isSitting || !activeSeatInfo) return;
  isSitting = false;
  player.root.position.copy(activeSeatInfo.approachPos);
  activeSeatInfo = null;
  sound.playChair();
}

// ============================================================
// 教室＆校庭の各種ギミックアクション
// ============================================================
function performBlackboardErase() {
  if (isSitting) standUpFromSeat();
  const res = classroom.triggerBlackboardErase();
  if (res.state === "rewritten") {
    sound.playTap();
    showToast("✏️ 黒板にまたチョークで書いたよ！");
  } else if (res.state === "sparkling") {
    sound.playEraserSwipe();
    showToast("✨ 黒板がピカピカになったよ！（もう一度クリックで書き直せるよ）");
    awardStamp({ id: "clean_blackboard", icon: "🧽", label: "黒板をピカピカにした" });
  } else {
    sound.playEraserSwipe();
    showToast(`🧽 シュッシュッ！黒板をけしたよ（あと ${3 - res.cleanLevel} 回でピカピカ！）`);
  }
}

function handleToggleDoor(doorId) {
  const door = classroom.toggleDoor(doorId);
  if (!door) return;
  sound.playDoorSlide(door.isOpen);

  if (!door.isOpen) {
    const nudgeIfOnDoor = (pos) => {
      if (
        pos.x > door.collider.minX - 0.15 &&
        pos.x < door.collider.maxX + 0.15 &&
        Math.abs(pos.z - door.z) < 0.42
      ) {
        pos.z = pos.z >= door.z ? door.z + 0.48 : door.z - 0.48;
      }
    };
    if (!isSitting) nudgeIfOnDoor(player.root.position);
    npcs.forEach((n) => nudgeIfOnDoor(n.char3d.root.position));
  }

  showToast(door.isOpen ? `🚪 ${door.label}を開けたよ！廊下に出られるよ` : `🚪 ${door.label}を閉めたよ`);
  awardStamp({ id: "toggle_door", icon: "🚪", label: "とびらを開けしめした" });
}

function performWaterFlowers() {
  schoolyard.triggerWaterFlowers();
  sound.playWater();
  showToast("🌷 花だんに水をあげたよ！お花がうれしそうに揺れているよ");
  awardStamp({ id: "water_flowers", icon: "🌷", label: "花だんに水やりした" });
}

function performGymShoot() {
  sound.playKick();
  setTimeout(() => sound.playCorrect(), 240);
  showToast("🏀 体育館でフリースロー練習！スパッとリングに入ったよ！");
  awardStamp({ id: "gym_shoot", icon: "🏀", label: "体育館でシュート練習" });
}

function handleGoalScored() {
  goalsScored += 1;
  sound.playStamp();
  showToast(`⚽ ナイスゴール！！（通算 ${goalsScored} ゴール目！）`);
  awardStamp({ id: "soccer_goal", icon: "⚽", label: "校庭でゴールを決めた" });
}

// 掲示板モーダル
const boardModalTitleEl = document.getElementById("board-modal-title");
const boardModalSubEl = document.getElementById("board-modal-sub");
const boardCardsEl = document.getElementById("board-cards");
const boardPostSectionEl = document.getElementById("board-post-section");
const boardNoteInputEl = document.getElementById("board-note-input");
let activeBoardId = "main";

function openBoardModal(boardId = "main") {
  const board = BULLETIN_BOARDS[boardId] || BULLETIN_BOARDS.main;
  activeBoardId = board.id;
  closeDialogue();
  sound.playTalk();

  boardModalTitleEl.textContent = board.title;
  boardModalSubEl.textContent = board.subtitle;
  boardPostSectionEl.classList.toggle("hidden", !board.canPostNote);

  renderBoardCards(board);
  boardModalEl.classList.remove("hidden");
  awardStamp({ id: "read_board", icon: "📌", label: "けいじばんを見た" });
}

function renderBoardCards(board) {
  boardCardsEl.innerHTML = "";
  board.cards.forEach((card) => {
    const el = document.createElement("article");
    el.className = `pin-note ${card.color}`;
    const itemsHtml = card.items.map((txt) => `<li>${escapeHtml(txt)}</li>`).join("");
    el.innerHTML = `
      <span class="pin-badge">${escapeHtml(card.badge)}</span>
      <h4 class="pin-title">${escapeHtml(card.title)}</h4>
      <ul class="pin-items">${itemsHtml}</ul>
    `;
    boardCardsEl.appendChild(el);
  });

  if (board.canPostNote && saveData.boardNotes.length > 0) {
    const myCard = document.createElement("article");
    myCard.className = "pin-note player";
    const itemsHtml = saveData.boardNotes
      .slice(0, 6)
      .map((n) => `<li>「${escapeHtml(n.text)}」 <small>(${escapeHtml(n.date)})</small></li>`)
      .join("");
    myCard.innerHTML = `
      <span class="pin-badge">✨ じぶんのメモ</span>
      <h4 class="pin-title">わたしが貼ったメモ</h4>
      <ul class="pin-items">${itemsHtml}</ul>
    `;
    boardCardsEl.appendChild(myCard);
  }
}

function postBoardNote() {
  const text = boardNoteInputEl.value.trim();
  if (!text) return;
  const now = new Date();
  const dateStr = `${now.getMonth() + 1}/${now.getDate()}`;
  saveData.boardNotes.unshift({ text, date: dateStr });
  writeSaveData(saveData);
  boardNoteInputEl.value = "";
  renderBoardCards(BULLETIN_BOARDS[activeBoardId]);
  sound.playCorrect();
  awardStamp({ id: "post_board_note", icon: "📝", label: "けいじばんにメモを貼った" });
}

document.getElementById("btn-board-close").addEventListener("click", () => boardModalEl.classList.add("hidden"));
document.getElementById("btn-board-post").addEventListener("click", postBoardNote);
boardNoteInputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") postBoardNote();
});

// ============================================================
// 図書室の本棚・読書モーダル & 図書カード
// ============================================================
const bookModalTitleEl = document.getElementById("book-modal-title");
const bookModalSubEl = document.getElementById("book-modal-sub");
const bookListViewEl = document.getElementById("book-list-view");
const bookReaderViewEl = document.getElementById("book-reader-view");
const bookListGridEl = document.getElementById("book-list-grid");
const libraryCardSummaryEl = document.getElementById("library-card-summary");
const readerBookIconEl = document.getElementById("reader-book-icon");
const readerBookTitleEl = document.getElementById("reader-book-title");
const readerBookAuthorEl = document.getElementById("reader-book-author");
const readerPageNumEl = document.getElementById("reader-page-num");
const readerPageTextEl = document.getElementById("reader-page-text");
const btnBookPrev = document.getElementById("btn-book-prev");
const btnBookNext = document.getElementById("btn-book-next");

let activeShelfMode = "story"; // "story" | "science" | "world" | "all"
let activeBook = null;
let activePageIdx = 0;

function openBookshelfModal(shelfMode = "story") {
  activeShelfMode = shelfMode;
  activeBook = null;
  closeDialogue();
  sound.playPageTurn();

  bookListViewEl.classList.remove("hidden");
  bookReaderViewEl.classList.add("hidden");

  if (shelfMode === "all") {
    bookModalTitleEl.textContent = `📋 ${SCHOOL_NAME} 図書カード（全ジャンル）`;
    bookModalSubEl.textContent = "これまで読んだ本の記録と、図書室にあるすべての本が見られます。";
  } else {
    const shelf = BOOK_SHELVES[shelfMode] || BOOK_SHELVES.story;
    bookModalTitleEl.textContent = shelf.title;
    bookModalSubEl.textContent = shelf.subtitle;
  }

  renderBookList();
  bookModalEl.classList.remove("hidden");
}

function renderBookList() {
  const books =
    activeShelfMode === "all"
      ? getAllBooks()
      : (BOOK_SHELVES[activeShelfMode] || BOOK_SHELVES.story).books;

  const allCount = getAllBooks().length;
  const readSet = new Set(saveData.readBooks || []);

  bookListGridEl.innerHTML = "";
  books.forEach((book) => {
    const isRead = readSet.has(book.id);
    const btn = document.createElement("button");
    btn.className = `book-item-btn${isRead ? " read" : ""}`;
    btn.innerHTML = `
      <div class="book-item-top">
        <span class="book-item-icon">${book.icon}</span>
        ${isRead ? '<span class="book-read-badge">✓ よんだよ</span>' : ""}
      </div>
      <div class="book-item-title">${escapeHtml(book.title)}</div>
      <div class="book-item-author">${escapeHtml(book.author)}（全${book.pages.length}ページ）</div>
    `;
    btn.addEventListener("click", () => openBookReader(book));
    bookListGridEl.appendChild(btn);
  });

  libraryCardSummaryEl.textContent = `📋 図書カード：これまでに ${readSet.size} / ${allCount} 冊よんだよ！`;
}

function openBookReader(book) {
  activeBook = book;
  activePageIdx = 0;
  sound.playPageTurn();
  bookListViewEl.classList.add("hidden");
  bookReaderViewEl.classList.remove("hidden");
  renderBookPage();
}

function renderBookPage() {
  if (!activeBook) return;
  const total = activeBook.pages.length;
  readerBookIconEl.textContent = activeBook.icon;
  readerBookTitleEl.textContent = activeBook.title;
  readerBookAuthorEl.textContent = activeBook.author;
  readerPageNumEl.textContent = `${activePageIdx + 1} / ${total} ページ`;
  readerPageTextEl.textContent = activeBook.pages[activePageIdx];

  btnBookPrev.disabled = activePageIdx === 0;
  btnBookPrev.style.opacity = activePageIdx === 0 ? "0.45" : "1";
  btnBookNext.textContent = activePageIdx < total - 1 ? "つぎのページ ▶" : "読みおわった！ 🌸";
}

btnBookPrev.addEventListener("click", () => {
  if (!activeBook || activePageIdx <= 0) return;
  activePageIdx -= 1;
  sound.playPageTurn();
  renderBookPage();
});

btnBookNext.addEventListener("click", () => {
  if (!activeBook) return;
  if (activePageIdx < activeBook.pages.length - 1) {
    activePageIdx += 1;
    sound.playPageTurn();
    renderBookPage();
  } else {
    // 読了記録＆図書カードハンコ！
    if (!saveData.readBooks) saveData.readBooks = [];
    if (!saveData.readBooks.includes(activeBook.id)) {
      saveData.readBooks.push(activeBook.id);
      writeSaveData(saveData);
    }
    sound.playCorrect();
    showToast(`📖 『${activeBook.title}』を読みおわったよ！図書カードに記録しました`);
    awardStamp({ id: "read_first_book", icon: "📖", label: "図書室で本を1冊よんだ" });
    if (saveData.readBooks.length >= 3) {
      awardStamp({ id: "book_master", icon: "🏆", label: "本を3冊よんだ読書博士" });
    }
    bookReaderViewEl.classList.add("hidden");
    bookListViewEl.classList.remove("hidden");
    renderBookList();
  }
});

document.getElementById("btn-book-back-list").addEventListener("click", () => {
  sound.playPageTurn();
  bookReaderViewEl.classList.add("hidden");
  bookListViewEl.classList.remove("hidden");
  renderBookList();
});

document.getElementById("btn-book-close").addEventListener("click", () => {
  bookModalEl.classList.add("hidden");
});

// ============================================================
// プレイヤーキャラ きせかえモーダル（リアルタイム3Dプレビュー付き）
// ============================================================
const previewStageEl = document.getElementById("customize-preview-stage");
const customNameInputEl = document.getElementById("custom-name-input");
const customHairStylesEl = document.getElementById("custom-hair-styles");
const customHairColorsEl = document.getElementById("custom-hair-colors");
const customEyeStylesEl = document.getElementById("custom-eye-styles");
const customUniformsEl = document.getElementById("custom-uniforms");
const customTieColorsEl = document.getElementById("custom-tie-colors");
const btnStylePants = document.getElementById("btn-style-pants");
const btnStyleSkirt = document.getElementById("btn-style-skirt");
const btnAccGlasses = document.getElementById("btn-acc-glasses");
const btnAccHeadphones = document.getElementById("btn-acc-headphones");
const btnAccHairpin = document.getElementById("btn-acc-hairpin");

let draftAppearance = { ...playerAppearance };
let previewScene = null;
let previewCamera = null;
let previewRenderer = null;
let previewChar = null;
let previewYaw = 0.25;
let previewDragging = false;
let previewDragStartX = 0;

function ensurePreviewRenderer() {
  if (previewRenderer) return;
  previewScene = new THREE.Scene();
  previewCamera = new THREE.PerspectiveCamera(34, 250 / 290, 0.2, 20);
  previewCamera.position.set(0, 1.05, 3.15);
  previewCamera.lookAt(0, 0.72, 0);

  previewRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  previewRenderer.setSize(250, 290);
  previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  previewRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  previewRenderer.toneMappingExposure = 1.06;
  previewStageEl.innerHTML = "";
  previewStageEl.appendChild(previewRenderer.domElement);

  previewScene.add(new THREE.AmbientLight(0xfff6e8, 1.1));
  previewScene.add(new THREE.HemisphereLight(0xfffaf2, 0xd8b48c, 0.55));
  const keyLight = new THREE.DirectionalLight(0xfff0d4, 1.35);
  keyLight.position.set(2.5, 4.5, 3.5);
  previewScene.add(keyLight);

  // 足元の可愛い木製丸台座
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.6, 0.1, 24),
    new THREE.MeshStandardMaterial({ color: 0xd9ad7c, roughness: 0.78 })
  );
  pedestal.position.y = -0.04;
  previewScene.add(pedestal);

  previewStageEl.addEventListener("pointerdown", (e) => {
    previewDragging = true;
    previewDragStartX = e.clientX;
  });
  window.addEventListener("pointermove", (e) => {
    if (!previewDragging) return;
    previewYaw += (e.clientX - previewDragStartX) * 0.015;
    previewDragStartX = e.clientX;
  });
  window.addEventListener("pointerup", () => {
    previewDragging = false;
  });
}

function rebuildPreviewChar(hop = true) {
  ensurePreviewRenderer();
  if (previewChar) {
    previewScene.remove(previewChar.root);
  }
  previewChar = createChibiCharacter(draftAppearance, "preview");
  previewChar.root.position.set(0, 0.02, 0);
  previewChar.root.rotation.y = previewYaw;
  if (hop) previewChar.triggerHop();
  previewScene.add(previewChar.root);
}

function renderCustomizeControls() {
  customNameInputEl.value = draftAppearance.name || "ハル";

  // 髪型
  customHairStylesEl.innerHTML = "";
  CUSTOMIZE_OPTIONS.hairStyles.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `custom-chip${draftAppearance.hairStyle === opt.id ? " active" : ""}`;
    btn.textContent = opt.label;
    btn.addEventListener("click", () => {
      sound.playTap();
      draftAppearance.hairStyle = opt.id;
      renderCustomizeControls();
      rebuildPreviewChar(true);
    });
    customHairStylesEl.appendChild(btn);
  });

  // 髪の色
  customHairColorsEl.innerHTML = "";
  CUSTOMIZE_OPTIONS.hairColors.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `color-swatch${draftAppearance.hairColor === opt.hex ? " active" : ""}`;
    btn.style.backgroundColor = `#${opt.hex.toString(16).padStart(6, "0")}`;
    btn.title = opt.label;
    btn.setAttribute("aria-label", opt.label);
    btn.addEventListener("click", () => {
      sound.playTap();
      draftAppearance.hairColor = opt.hex;
      renderCustomizeControls();
      rebuildPreviewChar(true);
    });
    customHairColorsEl.appendChild(btn);
  });

  // 表情
  customEyeStylesEl.innerHTML = "";
  CUSTOMIZE_OPTIONS.eyeStyles.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `custom-chip${(draftAppearance.eyeStyle || "bright") === opt.id ? " active" : ""}`;
    btn.textContent = opt.label;
    btn.addEventListener("click", () => {
      sound.playTap();
      draftAppearance.eyeStyle = opt.id;
      renderCustomizeControls();
      rebuildPreviewChar(true);
    });
    customEyeStylesEl.appendChild(btn);
  });

  // ズボン / スカート
  btnStylePants.classList.toggle("active", !draftAppearance.skirt);
  btnStyleSkirt.classList.toggle("active", Boolean(draftAppearance.skirt));

  // 制服上着カラー
  customUniformsEl.innerHTML = "";
  CUSTOMIZE_OPTIONS.uniforms.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `custom-chip${draftAppearance.topColor === opt.topColor ? " active" : ""}`;
    btn.textContent = opt.label;
    btn.addEventListener("click", () => {
      sound.playTap();
      draftAppearance.topColor = opt.topColor;
      draftAppearance.shirtColor = opt.shirtColor;
      draftAppearance.bottomColor = opt.bottomColor;
      renderCustomizeControls();
      rebuildPreviewChar(true);
    });
    customUniformsEl.appendChild(btn);
  });

  // ネクタイ・リボンの色
  customTieColorsEl.innerHTML = "";
  CUSTOMIZE_OPTIONS.tieColors.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `color-swatch${draftAppearance.tieColor === opt.hex ? " active" : ""}`;
    btn.style.backgroundColor = `#${opt.hex.toString(16).padStart(6, "0")}`;
    btn.title = opt.label;
    btn.setAttribute("aria-label", opt.label);
    btn.addEventListener("click", () => {
      sound.playTap();
      draftAppearance.tieColor = opt.hex;
      renderCustomizeControls();
      rebuildPreviewChar(true);
    });
    customTieColorsEl.appendChild(btn);
  });

  // アクセサリー
  btnAccGlasses.classList.toggle("active", Boolean(draftAppearance.glasses));
  btnAccHeadphones.classList.toggle("active", Boolean(draftAppearance.headphones));
  btnAccHairpin.classList.toggle("active", Boolean(draftAppearance.hairpinColor));
}

function openCustomizeModal() {
  closeDialogue();
  sound.playTalk();
  draftAppearance = { ...playerAppearance };
  previewYaw = 0.25;
  customizeModalEl.classList.remove("hidden");
  renderCustomizeControls();
  rebuildPreviewChar(false);
}

function closeCustomizeModal() {
  customizeModalEl.classList.add("hidden");
}

btnStylePants.addEventListener("click", () => {
  sound.playTap();
  draftAppearance.skirt = false;
  renderCustomizeControls();
  rebuildPreviewChar(true);
});

btnStyleSkirt.addEventListener("click", () => {
  sound.playTap();
  draftAppearance.skirt = true;
  renderCustomizeControls();
  rebuildPreviewChar(true);
});

btnAccGlasses.addEventListener("click", () => {
  sound.playTap();
  draftAppearance.glasses = !draftAppearance.glasses;
  renderCustomizeControls();
  rebuildPreviewChar(true);
});

btnAccHeadphones.addEventListener("click", () => {
  sound.playTap();
  draftAppearance.headphones = !draftAppearance.headphones;
  renderCustomizeControls();
  rebuildPreviewChar(true);
});

btnAccHairpin.addEventListener("click", () => {
  sound.playTap();
  draftAppearance.hairpinColor = draftAppearance.hairpinColor ? null : 0xf6d365;
  renderCustomizeControls();
  rebuildPreviewChar(true);
});

customNameInputEl.addEventListener("input", () => {
  draftAppearance.name = customNameInputEl.value;
});

document.getElementById("btn-custom-random").addEventListener("click", () => {
  sound.playTalk();
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const uni = pick(CUSTOMIZE_OPTIONS.uniforms);
  draftAppearance = {
    ...draftAppearance,
    hairStyle: pick(CUSTOMIZE_OPTIONS.hairStyles).id,
    hairColor: pick(CUSTOMIZE_OPTIONS.hairColors).hex,
    eyeStyle: pick(CUSTOMIZE_OPTIONS.eyeStyles).id,
    skirt: Math.random() < 0.5,
    topColor: uni.topColor,
    shirtColor: uni.shirtColor,
    bottomColor: uni.bottomColor,
    tieColor: pick(CUSTOMIZE_OPTIONS.tieColors).hex,
    glasses: Math.random() < 0.35,
    headphones: Math.random() < 0.35,
    hairpinColor: Math.random() < 0.35 ? 0xf6d365 : null
  };
  renderCustomizeControls();
  rebuildPreviewChar(true);
});

document.getElementById("btn-custom-reset").addEventListener("click", () => {
  sound.playTap();
  draftAppearance = { ...PLAYER_APPEARANCE };
  renderCustomizeControls();
  rebuildPreviewChar(true);
});

document.getElementById("btn-customize").addEventListener("click", openCustomizeModal);
document.getElementById("btn-customize-close").addEventListener("click", closeCustomizeModal);
document.getElementById("btn-customize-cancel").addEventListener("click", closeCustomizeModal);

document.getElementById("btn-customize-save").addEventListener("click", () => {
  draftAppearance.name = (customNameInputEl.value || "").trim() || "ハル";
  applyPlayerAppearance(draftAppearance);
  closeCustomizeModal();
  sound.playCorrect();
  showToast(`👕 ${draftAppearance.name} の新しいコーデにきせかえたよ！`);
  awardStamp({ id: "customize_player", icon: "👕", label: "お気に入りのコーデにきせかえ" });
});

// ============================================================
// クリック／タップ操作
// ============================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener("pointerdown", (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener("pointerup", (e) => {
  if (isAnyModalOpen() || isTransitioning) return;
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 8) return;

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getClickableTargets(), false);
  if (hits.length === 0) return;

  // 廊下側にいるときは教室側の掲示板・黒板・黒板消しに壁越しクリックが吸われないように除外
  const inHallwayNow = currentArea === "classroom" && player.root.position.z < classroom.hallwayThresholdZ;
  const first = hits.find((h) => {
    if (!inHallwayNow) return true;
    const t = h.object.userData && h.object.userData.interactType;
    if (t === "board" || t === "eraser" || t === "myDesk" || t === "mirrorCustomize") return false;
    if (h.object.name === "blackboard_interactive") return false;
    return true;
  });
  if (!first) return;
  const ud = first.object.userData || {};

  // 廊下から桜の校庭へ！
  if (ud.interactType === "goSchoolyard") {
    switchArea("schoolyard");
    return;
  }

  // 廊下右端から図書室へ！
  if (ud.interactType === "goLibrary") {
    switchArea("library");
    return;
  }

  // 図書室から1くみの廊下右端へ戻る！
  if (ud.interactType === "goClassroomFromLibrary") {
    switchArea("classroom", { x: 3.0, z: -4.45 });
    return;
  }

  // 図書室の本棚・図書カウンター
  if (ud.interactType === "bookshelf") {
    openBookshelfModal(ud.shelfId);
    return;
  }

  if (ud.interactType === "libraryCounter") {
    openBookshelfModal("all");
    return;
  }

  // 図書室の読書テーブル席／読書ソファに座る
  if (ud.interactType === "libraryDeskSeat" || ud.interactType === "librarySofa") {
    if (isSitting) {
      standUpFromSeat();
      return;
    }
    const isSofa = ud.interactType === "librarySofa";
    const seat = isSofa ? library.sofaSeat : library.deskSeat;
    const msg = isSofa
      ? "🛋️ ふかふかの読書ソファにすわったよ！（歩くか Space で立てます）"
      : "📖 読書テーブルにすわったよ！（歩くか Space で立てます）";
    const stamp = isSofa
      ? { id: "sit_lib_sofa", icon: "🛋️", label: "図書室のソファでくつろいだ" }
      : { id: "sit_lib_desk", icon: "📖", label: "図書室の机で読書した" };
    if (player.root.position.distanceTo(seat.approachPos) <= 1.5) {
      sitAt(seat, msg, stamp);
    } else {
      const path = computeWalkPath(player.root.position.x, player.root.position.z, seat.approachPos.x, seat.approachPos.z, { ignorePlayer: true });
      if (path && path.length > 0) {
        walkPath = path;
        pendingAction = { type: ud.interactType };
        showWalkMarker(seat.approachPos.x, seat.approachPos.z);
        sound.playTap();
      } else {
        sitAt(seat, msg, stamp);
      }
    }
    return;
  }

  // 校庭の昇降口から1くみの廊下へ戻る！
  if (ud.interactType === "goClassroom") {
    switchArea("classroom", { x: -3.0, z: -4.45 });
    return;
  }

  // 体育館
  if (ud.interactType === "gym") {
    performGymShoot();
    return;
  }

  // 花壇の水やり
  if (ud.interactType === "flowerBed") {
    performWaterFlowers();
    return;
  }

  // サッカーボールを蹴る
  if (ud.interactType === "soccerBall") {
    if (isSitting) standUpFromSeat();
    sound.playKick();
    schoolyard.kickBall(player.root.position.x, player.root.position.z, 6.2);
    return;
  }

  // 校庭のベンチに座る
  if (ud.interactType === "yardBench") {
    if (isSitting) {
      standUpFromSeat();
      return;
    }
    const ap = schoolyard.yardSeat.approachPos;
    if (player.root.position.distanceTo(ap) <= 1.6) {
      sitAt(schoolyard.yardSeat, "🌸 桜のベンチにすわったよ！（歩くか Space で立てます）", {
        id: "sit_yard_bench",
        icon: "🌸",
        label: "桜のベンチにすわった"
      });
    } else {
      const path = computeWalkPath(player.root.position.x, player.root.position.z, ap.x, ap.z, { ignorePlayer: true });
      if (path && path.length > 0) {
        walkPath = path;
        pendingAction = { type: "yardBench" };
        showWalkMarker(ap.x, ap.z);
        sound.playTap();
      } else {
        sitAt(schoolyard.yardSeat, "🌸 桜のベンチにすわったよ！", {
          id: "sit_yard_bench",
          icon: "🌸",
          label: "桜のベンチにすわった"
        });
      }
    }
    return;
  }

  // 教室の自分の席に座る
  if (ud.interactType === "myDesk") {
    if (isSitting) {
      standUpFromSeat();
      return;
    }
    const ap = classroom.mySeat.approachPos;
    if (player.root.position.distanceTo(ap) <= 1.25) {
      sitAt(classroom.mySeat, "🪑 じぶんの席にすわったよ！（歩くか Space で立てます）", {
        id: "sit_my_desk",
        icon: "🪑",
        label: "じぶんの席にすわった"
      });
    } else {
      const path = computeWalkPath(player.root.position.x, player.root.position.z, ap.x, ap.z, { ignorePlayer: true });
      if (path && path.length > 0) {
        walkPath = path;
        pendingAction = { type: "myDesk" };
        showWalkMarker(ap.x, ap.z);
        sound.playTap();
      } else {
        sitAt(classroom.mySeat, "🪑 じぶんの席にすわったよ！", {
          id: "sit_my_desk",
          icon: "🪑",
          label: "じぶんの席にすわった"
        });
      }
    }
    return;
  }

  // 黒板消し
  if (ud.interactType === "eraser") {
    if (isSitting) standUpFromSeat();
    const targetX = -4.05;
    const targetZ = -1.1;
    const d = Math.hypot(player.root.position.x - targetX, player.root.position.z - targetZ);
    if (d <= 1.6) {
      player.root.rotation.y = -Math.PI / 2;
      performBlackboardErase();
    } else {
      const path = computeWalkPath(player.root.position.x, player.root.position.z, targetX, targetZ, { ignorePlayer: true });
      if (path && path.length > 0) {
        walkPath = path;
        pendingAction = { type: "eraser" };
        showWalkMarker(targetX, targetZ);
        sound.playTap();
      } else {
        performBlackboardErase();
      }
    }
    return;
  }

  // NPCクリック
  if (ud.interactType === "npc") {
    const npc = ud.npc;
    if (isSitting) standUpFromSeat();
    sound.playTap();
    const d = player.root.position.distanceTo(npc.char3d.root.position);
    if (d <= 2.4) {
      openDialogue(npc);
    } else {
      const dir = new THREE.Vector3()
        .subVectors(player.root.position, npc.char3d.root.position)
        .setY(0)
        .normalize();
      const targetPos = npc.char3d.root.position.clone().addScaledVector(dir, 1.1);
      const path = computeWalkPath(player.root.position.x, player.root.position.z, targetPos.x, targetPos.z, { ignorePlayer: true });
      if (path && path.length > 0) {
        walkPath = path;
        pendingAction = { type: "npc", npc };
        showWalkMarker(path[path.length - 1].x, path[path.length - 1].z);
      } else {
        openDialogue(npc);
      }
    }
    return;
  }

  if (ud.interactType === "door") {
    handleToggleDoor(ud.doorId);
    return;
  }

  if (ud.interactType === "board") {
    if (currentArea === "classroom" && player.root.position.z < classroom.hallwayThresholdZ) {
      return;
    }
    openBoardModal(ud.boardId);
    return;
  }

  if (ud.interactType === "mirrorCustomize") {
    openCustomizeModal();
    return;
  }

  if (ud.interactType === "hallSign") {
    sound.playTalk();
    showToast(`${ud.title}：${ud.message}`);
    return;
  }

  if (first.object.name === "blackboard_interactive") {
    sound.playTalk();
    openLessonModal();
    return;
  }

  // 床／グラウンドクリック移動
  if (first.object.name === "walkable_floor") {
    closeDialogue();
    if (isSitting) standUpFromSeat();
    const p = first.point;
    const path = computeWalkPath(player.root.position.x, player.root.position.z, p.x, p.z, { ignorePlayer: true });
    if (path && path.length > 0) {
      walkPath = path;
      pendingAction = null;
      const last = path[path.length - 1];
      showWalkMarker(last.x, last.z);
      sound.playTap();
    } else if (
      currentArea === "classroom" &&
      ((p.z < classroom.hallwayThresholdZ && player.root.position.z > classroom.hallwayThresholdZ) ||
        (p.z > classroom.hallwayThresholdZ && player.root.position.z < classroom.hallwayThresholdZ))
    ) {
      sound.playGentleHint();
      showToast("🚪 とびらが閉まっているよ！奥の引き戸をクリックして開けてみよう");
    }
  }
});

let markerOpacity = 0;
function showWalkMarker(x, z) {
  sharedWalkMarker.position.set(x, 0.055, z);
  markerOpacity = 0.9;
}

// ============================================================
// キーボード操作（WASD / 矢印 / Space）
// ============================================================
window.addEventListener("keydown", (e) => {
  if (document.activeElement && document.activeElement.tagName === "INPUT") return;
  if (e.code === "Escape") {
    closeAllModals();
    closeDialogue();
    return;
  }
  if (isAnyModalOpen() || isTransitioning) return;

  if (e.code === "Space" || e.code === "Enter") {
    if (activeDialogueNpc) {
      e.preventDefault();
      advanceDialogue();
    } else if (isSitting) {
      e.preventDefault();
      standUpFromSeat();
    } else if (nearbyAction) {
      e.preventDefault();
      executeNearbyAction(nearbyAction);
    }
    return;
  }
  keysPressed.add(e.code);
});

window.addEventListener("keyup", (e) => {
  keysPressed.delete(e.code);
});

function executeNearbyAction(action) {
  if (!action) return;
  if (action.type === "standUp") {
    standUpFromSeat();
  } else if (action.type === "myDesk") {
    sitAt(classroom.mySeat, "🪑 じぶんの席にすわったよ！（歩くか Space で立てます）", {
      id: "sit_my_desk",
      icon: "🪑",
      label: "じぶんの席にすわった"
    });
  } else if (action.type === "yardBench") {
    sitAt(schoolyard.yardSeat, "🌸 桜のベンチにすわったよ！（歩くか Space で立てます）", {
      id: "sit_yard_bench",
      icon: "🌸",
      label: "桜のベンチにすわった"
    });
  } else if (action.type === "goSchoolyard") {
    switchArea("schoolyard");
  } else if (action.type === "goLibrary") {
    switchArea("library");
  } else if (action.type === "goClassroomFromLibrary") {
    switchArea("classroom", { x: 3.0, z: -4.45 });
  } else if (action.type === "goClassroom") {
    switchArea("classroom", { x: -3.0, z: -4.45 });
  } else if (action.type === "bookshelf") {
    openBookshelfModal(action.id);
  } else if (action.type === "libraryCounter") {
    openBookshelfModal("all");
  } else if (action.type === "libraryDeskSeat") {
    sitAt(library.deskSeat, "📖 読書テーブルにすわったよ！（歩くか Space で立てます）", {
      id: "sit_lib_desk",
      icon: "📖",
      label: "図書室の机で読書した"
    });
  } else if (action.type === "librarySofa") {
    sitAt(library.sofaSeat, "🛋️ ふかふかの読書ソファにすわったよ！（歩くか Space で立てます）", {
      id: "sit_lib_sofa",
      icon: "🛋️",
      label: "図書室のソファでくつろいだ"
    });
  } else if (action.type === "flowerBed") {
    performWaterFlowers();
  } else if (action.type === "gym") {
    performGymShoot();
  } else if (action.type === "soccerBall") {
    sound.playKick();
    schoolyard.kickBall(player.root.position.x, player.root.position.z, 6.2);
  } else if (action.type === "eraser") {
    player.root.rotation.y = -Math.PI / 2;
    performBlackboardErase();
  } else if (action.type === "npc") {
    openDialogue(action.npc);
  } else if (action.type === "door") {
    handleToggleDoor(action.door.id);
  } else if (action.type === "board") {
    openBoardModal(action.id);
  } else if (action.type === "mirrorCustomize") {
    openCustomizeModal();
  } else if (action.type === "hallSign") {
    sound.playTalk();
    showToast(`${action.data.title}：${action.data.message}`);
  }
}

document.getElementById("btn-interact").addEventListener("click", () => {
  executeNearbyAction(nearbyAction);
});

// ============================================================
// 会話システム（教室用＆校庭用を自動切替）
// ============================================================
function openDialogue(npc) {
  activeDialogueNpc = npc;
  walkPath = [];
  pendingAction = null;
  npc.walkPath = [];
  npc.waitTimer = 5.0;

  const dx = player.root.position.x - npc.char3d.root.position.x;
  const dz = player.root.position.z - npc.char3d.root.position.z;
  npc.targetRotY = Math.atan2(dx, dz);
  player.root.rotation.y = Math.atan2(-dx, -dz);
  npc.char3d.triggerHop();
  sound.playTalk();

  const lines =
    currentArea === "schoolyard" && npc.profile.yardDialogues
      ? npc.profile.yardDialogues
      : currentArea === "library" && npc.profile.libraryDialogues
      ? npc.profile.libraryDialogues
      : npc.profile.dialogues[currentTime] || npc.profile.dialogues.morning;
  const line = lines[npc.dialogueIndex % lines.length];
  npc.dialogueIndex = (npc.dialogueIndex + 1) % lines.length;

  dialogueAvatarEl.textContent = npc.profile.avatar;
  dialogueNameEl.textContent = npc.profile.name;
  dialogueRoleEl.textContent = npc.profile.role;
  dialogueTextEl.textContent = line;

  dialogueChoicesEl.innerHTML = "";
  if (npc.profile.canStartLesson) {
    const lessonBtn = document.createElement("button");
    lessonBtn.className = "choice-btn highlight";
    lessonBtn.textContent = "📖 じゅぎょうを受ける";
    lessonBtn.addEventListener("click", () => {
      closeDialogue();
      openLessonModal();
    });
    dialogueChoicesEl.appendChild(lessonBtn);
  }

  const moreBtn = document.createElement("button");
  moreBtn.className = "choice-btn";
  moreBtn.textContent = "💬 もっとはなす";
  moreBtn.addEventListener("click", () => openDialogue(npc));
  dialogueChoicesEl.appendChild(moreBtn);

  const byeBtn = document.createElement("button");
  byeBtn.className = "choice-btn";
  byeBtn.textContent = "またあとでね";
  byeBtn.addEventListener("click", closeDialogue);
  dialogueChoicesEl.appendChild(byeBtn);

  dialogueBoxEl.classList.remove("hidden");
  nearbyPromptEl.classList.add("hidden");
  if (bottomLeftHudEl) bottomLeftHudEl.classList.add("hidden");

  if (npc.profile.stamp) {
    awardStamp(npc.profile.stamp);
  }
}

function advanceDialogue() {
  if (activeDialogueNpc) openDialogue(activeDialogueNpc);
}

function closeDialogue() {
  activeDialogueNpc = null;
  dialogueBoxEl.classList.add("hidden");
  if (bottomLeftHudEl) bottomLeftHudEl.classList.remove("hidden");
}

document.getElementById("btn-dialogue-close").addEventListener("click", closeDialogue);

// ============================================================
// 授業モーダル（小1〜中学生対応）
// ============================================================
const lessonSelectView = document.getElementById("lesson-select-view");
const lessonQuizView = document.getElementById("lesson-quiz-view");
const lessonDoneView = document.getElementById("lesson-done-view");

const quizBadgeEl = document.getElementById("quiz-badge");
const quizStepEl = document.getElementById("quiz-step");
const chalkboardStarsEl = document.getElementById("chalkboard-stars");
const quizQuestionEl = document.getElementById("quiz-question");
const quizHintBoxEl = document.getElementById("quiz-hint-box");
const quizOptionsEl = document.getElementById("quiz-options");
const quizFeedbackEl = document.getElementById("quiz-feedback");
const feedbackTitleEl = document.getElementById("feedback-title");
const feedbackBodyEl = document.getElementById("feedback-body");
const btnHint = document.getElementById("btn-hint");
const btnNextQuestion = document.getElementById("btn-next-question");

let selectedGrade = "elem_low";
let selectedSubject = "math";
let activeQuiz = [];
let currentQIdx = 0;
let solvedInSession = 0;
let currentQResolved = false;

function updateSubjectLabelsForGrade() {
  const map = SUBJECT_LABELS[selectedGrade];
  document.querySelectorAll(".subject-card").forEach((card) => {
    const subj = card.dataset.subject;
    const nameEl = card.querySelector(".subj-name");
    if (nameEl && map[subj]) nameEl.textContent = map[subj];
  });
}

document.querySelectorAll("#grade-chips .select-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    sound.playTap();
    selectedGrade = chip.dataset.grade;
    document.querySelectorAll("#grade-chips .select-chip").forEach((c) => {
      c.classList.toggle("active", c === chip);
    });
    updateSubjectLabelsForGrade();
  });
});

document.querySelectorAll("#subject-grid .subject-card").forEach((card) => {
  card.addEventListener("click", () => {
    sound.playTap();
    selectedSubject = card.dataset.subject;
    document.querySelectorAll("#subject-grid .subject-card").forEach((c) => {
      c.classList.toggle("active", c === card);
    });
  });
});

function openLessonModal() {
  closeDialogue();
  lessonSelectView.classList.remove("hidden");
  lessonQuizView.classList.add("hidden");
  lessonDoneView.classList.add("hidden");
  lessonModalEl.classList.remove("hidden");
  updateSubjectLabelsForGrade();
}

function closeLessonModal() {
  lessonModalEl.classList.add("hidden");
}

function startLessonSession() {
  sound.playTalk();
  activeQuiz = LESSONS[selectedGrade][selectedSubject] || [];
  currentQIdx = 0;
  solvedInSession = 0;

  lessonSelectView.classList.add("hidden");
  lessonDoneView.classList.add("hidden");
  lessonQuizView.classList.remove("hidden");
  renderQuestion();
}

function renderQuestion() {
  const item = activeQuiz[currentQIdx];
  currentQResolved = false;

  const gradeName = GRADE_LABELS[selectedGrade];
  const subjName = SUBJECT_LABELS[selectedGrade][selectedSubject];
  quizBadgeEl.textContent = `${gradeName}・${subjName}`;
  quizStepEl.textContent = `だい ${currentQIdx + 1} もん / ${activeQuiz.length}`;

  chalkboardStarsEl.textContent = activeQuiz.map((_, i) => (i < solvedInSession ? "★" : "☆")).join(" ");
  quizQuestionEl.innerHTML = item.q.replace(/\n/g, "<br>");
  quizHintBoxEl.classList.add("hidden");
  quizHintBoxEl.textContent = "";
  quizFeedbackEl.classList.add("hidden");
  quizFeedbackEl.className = "quiz-feedback hidden";
  btnNextQuestion.classList.add("hidden");
  btnHint.classList.remove("hidden");

  quizOptionsEl.innerHTML = "";
  item.options.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = `${idx + 1}. ${optText}`;
    btn.addEventListener("click", () => handleAnswer(idx, btn, item));
    quizOptionsEl.appendChild(btn);
  });
}

function handleAnswer(chosenIdx, btnEl, item) {
  if (currentQResolved) return;

  if (chosenIdx === item.answer) {
    currentQResolved = true;
    solvedInSession += 1;
    btnEl.classList.add("correct");
    Array.from(quizOptionsEl.children).forEach((b) => (b.disabled = true));

    sound.playCorrect();
    classroom.addBlackboardStar();
    saveData.stars = (saveData.stars || 2) + 1;
    writeSaveData(saveData);

    chalkboardStarsEl.textContent = activeQuiz.map((_, i) => (i < solvedInSession ? "★" : "☆")).join(" ");
    quizFeedbackEl.className = "quiz-feedback good";
    feedbackTitleEl.textContent = "🌸 せいかい！バッチリだね！";
    feedbackBodyEl.textContent = item.explain;

    btnNextQuestion.textContent =
      currentQIdx < activeQuiz.length - 1 ? "つぎのもんだいへ →" : "まとめを見る ✨";
    btnNextQuestion.classList.remove("hidden");
    btnHint.classList.add("hidden");
  } else {
    btnEl.classList.add("retry");
    btnEl.disabled = true;
    sound.playGentleHint();

    quizFeedbackEl.className = "quiz-feedback gentle";
    feedbackTitleEl.textContent = "💡 おしい！もう一回えらんでみよう";
    feedbackBodyEl.textContent = `やまもと先生：「${item.hint}」`;
  }
}

btnHint.addEventListener("click", () => {
  const item = activeQuiz[currentQIdx];
  if (!item) return;
  sound.playGentleHint();
  quizHintBoxEl.textContent = `💡 先生のヒント：${item.hint}`;
  quizHintBoxEl.classList.remove("hidden");
});

btnNextQuestion.addEventListener("click", () => {
  if (currentQIdx < activeQuiz.length - 1) {
    currentQIdx += 1;
    renderQuestion();
  } else {
    finishLesson();
  }
});

document.getElementById("btn-quit-lesson").addEventListener("click", closeLessonModal);

function finishLesson() {
  lessonQuizView.classList.add("hidden");
  lessonDoneView.classList.remove("hidden");

  const gradeName = GRADE_LABELS[selectedGrade];
  const subjName = SUBJECT_LABELS[selectedGrade][selectedSubject];

  document.getElementById("done-title").textContent = "じゅぎょう おつかれさま！";
  document.getElementById("done-message").textContent =
    `やまもと先生：「${gradeName}の『${subjName}』を全問クリアしたな！黒板の星もふえたぞ！」`;
  const stampId = `lesson_${selectedGrade}_${selectedSubject}`;
  const stampLabel = `${gradeName}・${subjName}`;
  document.getElementById("done-stamp").textContent = `🌟 スタンプ「${stampLabel}」をゲット！`;
  awardStamp({ id: stampId, icon: "🌟", label: stampLabel });
}

document.getElementById("btn-lesson-quick").addEventListener("click", () => {
  sound.playTap();
  openLessonModal();
});
document.getElementById("btn-start-lesson").addEventListener("click", startLessonSession);
document.getElementById("btn-lesson-close").addEventListener("click", closeLessonModal);
document.getElementById("btn-another-lesson").addEventListener("click", openLessonModal);
document.getElementById("btn-back-classroom").addEventListener("click", closeLessonModal);

// ============================================================
// おもいで帳
// ============================================================
const stampListEl = document.getElementById("stamp-list");
const diaryInputEl = document.getElementById("diary-input");
const diaryEntriesEl = document.getElementById("diary-entries");

function renderDiaryModal() {
  stampListEl.innerHTML = "";
  saveData.stamps.forEach((s) => {
    const pill = document.createElement("div");
    pill.className = "stamp-pill";
    pill.textContent = `${s.icon} ${s.label}`;
    stampListEl.appendChild(pill);
  });

  diaryEntriesEl.innerHTML = "";
  if (saveData.diary.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "まだ日記はありません。今日の授業や校庭で遊んだことなどを書いてみよう！";
    diaryEntriesEl.appendChild(empty);
  } else {
    saveData.diary.forEach((entry) => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${escapeHtml(entry.text)}</span><span class="diary-date">${entry.date}</span>`;
      diaryEntriesEl.appendChild(li);
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

document.getElementById("btn-diary").addEventListener("click", () => {
  sound.playTap();
  renderDiaryModal();
  diaryModalEl.classList.remove("hidden");
});
document.getElementById("btn-diary-close").addEventListener("click", () => diaryModalEl.classList.add("hidden"));
document.getElementById("btn-save-diary").addEventListener("click", saveDiaryNote);
diaryInputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") saveDiaryNote();
});

function saveDiaryNote() {
  const text = diaryInputEl.value.trim();
  if (!text) return;
  const now = new Date();
  const dateStr = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  saveData.diary.unshift({ text, date: dateStr });
  writeSaveData(saveData);
  diaryInputEl.value = "";
  awardStamp({ id: "first_diary", icon: "📝", label: "ひとこと日記を書いた" });
  renderDiaryModal();
  sound.playCorrect();
}

const btnSound = document.getElementById("btn-sound");
btnSound.addEventListener("click", () => {
  sound.enabled = !sound.enabled;
  bgm.setEnabled(sound.enabled);
  btnSound.textContent = sound.enabled ? "🔊" : "🔇";
  if (sound.enabled) sound.playTap();
});

document.getElementById("btn-help").addEventListener("click", () => {
  sound.playTap();
  helpModalEl.classList.remove("hidden");
});
document.getElementById("btn-help-close").addEventListener("click", () => helpModalEl.classList.add("hidden"));
document.getElementById("btn-help-ok").addEventListener("click", () => helpModalEl.classList.add("hidden"));

function isAnyModalOpen() {
  return (
    !lessonModalEl.classList.contains("hidden") ||
    !diaryModalEl.classList.contains("hidden") ||
    !boardModalEl.classList.contains("hidden") ||
    !bookModalEl.classList.contains("hidden") ||
    !customizeModalEl.classList.contains("hidden") ||
    !helpModalEl.classList.contains("hidden")
  );
}

function closeAllModals() {
  lessonModalEl.classList.add("hidden");
  diaryModalEl.classList.add("hidden");
  boardModalEl.classList.add("hidden");
  bookModalEl.classList.add("hidden");
  customizeModalEl.classList.add("hidden");
  helpModalEl.classList.add("hidden");
}

// ============================================================
// NPCの自律移動ロジック（教室＆校庭どちらでも動く！）
// ============================================================
function updateNpcsAI(dt, elapsed) {
  for (const npc of npcs) {
    const pos = npc.char3d.root.position;
    const isTalking = activeDialogueNpc === npc;

    if (isTalking || isAnyModalOpen() || isTransitioning) {
      npc.isMoving = false;
      npc.char3d.root.rotation.y = lerpAngle(npc.char3d.root.rotation.y, npc.targetRotY, dt * 6);
      npc.char3d.update(dt, elapsed, false, false);
      continue;
    }

    const distToPlayer = pos.distanceTo(player.root.position);
    if (!isSitting && distToPlayer < 1.2) {
      npc.isMoving = false;
      const dx = player.root.position.x - pos.x;
      const dz = player.root.position.z - pos.z;
      npc.targetRotY = Math.atan2(dx, dz);
      npc.char3d.root.rotation.y = lerpAngle(npc.char3d.root.rotation.y, npc.targetRotY, dt * 5);
      npc.char3d.update(dt, elapsed, false, false);
      continue;
    }

    if (npc.walkPath.length > 0) {
      const target = npc.walkPath[0];
      const dx = target.x - pos.x;
      const dz = target.z - pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.14) {
        const stepDist = Math.min(dist, npc.walkSpeed * dt);
        const nx = pos.x + (dx / dist) * stepDist;
        const nz = pos.z + (dz / dist) * stepDist;
        const checkOpts = { ignoreNpc: npc, ignorePlayer: false, includeNpcBlock: true };

        if (canStandAt(nx, nz, checkOpts)) {
          pos.x = nx;
          pos.z = nz;
          npc.targetRotY = Math.atan2(dx, dz);
          npc.isMoving = true;
        } else {
          npc.walkPath = [];
          npc.waitTimer = 2.0 + Math.random() * 2.5;
          npc.isMoving = false;
        }
      } else {
        npc.walkPath.shift();
        if (npc.walkPath.length === 0) {
          npc.waitTimer = 3.5 + Math.random() * 4.5;
          npc.isMoving = false;
          npc.targetRotY = (Math.random() - 0.5) * Math.PI * 1.4;
        }
      }
    } else {
      npc.isMoving = false;
      npc.waitTimer -= dt;
      if (npc.waitTimer <= 0) {
        const spots =
          currentArea === "schoolyard"
            ? npc.profile.yardWanderSpots || [npc.profile.yardPosition]
            : currentArea === "library"
            ? npc.profile.libraryWanderSpots || [npc.profile.libraryPosition]
            : npc.profile.wanderSpots || [npc.profile.position];
        const spot = spots[Math.floor(Math.random() * spots.length)];
        const gx = spot.x + (Math.random() - 0.5) * 0.5;
        const gz = spot.z + (Math.random() - 0.5) * 0.5;
        const path = computeWalkPath(pos.x, pos.z, gx, gz, {
          ignoreNpc: npc,
          ignorePlayer: false,
          includeNpcBlock: true
        });
        if (path && path.length > 0) {
          npc.walkPath = path;
        } else {
          npc.waitTimer = 2.5 + Math.random() * 2.0;
        }
      }
    }

    npc.char3d.root.rotation.y = lerpAngle(npc.char3d.root.rotation.y, npc.targetRotY, dt * 6);
    npc.char3d.update(dt, elapsed, npc.isMoving, false);
  }
}

// ============================================================
// メインループ
// ============================================================
const clock = new THREE.Clock();
const tempVec = new THREE.Vector3();

function projectToScreen(worldPos, el, visible) {
  tempVec.copy(worldPos);
  tempVec.project(camera);
  if (!visible || tempVec.z >= 1) {
    el.style.opacity = "0";
    return;
  }
  const sx = (tempVec.x * 0.5 + 0.5) * window.innerWidth;
  const sy = (-tempVec.y * 0.5 + 0.5) * window.innerHeight;
  el.style.left = `${sx}px`;
  el.style.top = `${sy}px`;
  el.style.opacity = "1";
}

function updateLabels() {
  const show = !isAnyModalOpen() && !isTransitioning;
  npcs.forEach((npc) => {
    const p = npc.char3d.root.position.clone();
    p.y += npc.char3d.labelAnchorHeight;
    projectToScreen(p, npc.labelEl, show);
  });

  if (classroom.mySeat) {
    projectToScreen(classroom.mySeat.labelPos, mySeatLabelEl, show && currentArea === "classroom" && !isSitting);
  }
  projectToScreen(new THREE.Vector3(-0.3, 2.3, -1.2), entranceLabelEl, show && currentArea === "schoolyard");
  projectToScreen(new THREE.Vector3(6.65, 3.6, -0.5), gymLabelEl, show && currentArea === "schoolyard");
  projectToScreen(new THREE.Vector3(-4.2, 2.15, -4.45), hallYardLabelEl, show && currentArea === "classroom");
  projectToScreen(new THREE.Vector3(4.2, 2.15, -4.45), hallLibLabelEl, show && currentArea === "classroom");
  projectToScreen(new THREE.Vector3(-4.5, 2.35, 1.75), libExitLabelEl, show && currentArea === "library");
  projectToScreen(new THREE.Vector3(-4.15, 1.75, -1.25), libCounterLabelEl, show && currentArea === "library");
  projectToScreen(library.sofaSeat.labelPos, libSofaLabelEl, show && currentArea === "library" && !isSitting);
}

function detectNearbyAction() {
  if (isSitting) {
    return { type: "standUp", icon: "🚶", label: "席をたつ" };
  }

  let best = null;
  let bestDist = 1.75;

  const playerInHallway =
    currentArea === "classroom" && player.root.position.z < classroom.hallwayThresholdZ;

  for (const npc of npcs) {
    if (currentArea === "classroom") {
      const npcInHallway = npc.char3d.root.position.z < classroom.hallwayThresholdZ;
      if (playerInHallway !== npcInHallway) continue;
    }
    const d = player.root.position.distanceTo(npc.char3d.root.position);
    if (d < bestDist) {
      bestDist = d;
      best = {
        type: "npc",
        npc,
        icon: npc.profile.canStartLesson ? "📖" : "💬",
        label: `${npc.profile.name}とはなす`
      };
    }
  }

  // 校庭のサッカーボール近接
  if (currentArea === "schoolyard") {
    const db = Math.hypot(
      player.root.position.x - schoolyard.ballMesh.position.x,
      player.root.position.z - schoolyard.ballMesh.position.z
    );
    if (db < 1.35 && db < bestDist) {
      bestDist = db;
      best = { type: "soccerBall", icon: "⚽", label: "ボールを蹴る！" };
    }
  }

  for (const prop of activeEnv().interactiveProps) {
    // 廊下側からは教室内の掲示板・黒板消し・机・鏡に壁越しで反応しないようにする
    if (
      playerInHallway &&
      (prop.type === "board" || prop.type === "eraser" || prop.type === "myDesk" || prop.type === "mirrorCustomize")
    ) {
      continue;
    }
    const d = Math.hypot(
      player.root.position.x - prop.position.x,
      player.root.position.z - prop.position.z
    );
    const threshold =
      prop.type === "goClassroom" || prop.type === "gym" ? 2.1 : prop.type === "door" ? 1.5 : 1.85;
    if (d < threshold && d < bestDist) {
      bestDist = d;
      if (prop.type === "door") {
        best = {
          type: "door",
          door: prop.door,
          icon: "🚪",
          label: prop.door.isOpen ? `${prop.door.label}をしめる` : `${prop.door.label}をあける`
        };
      } else if (prop.type === "board") {
        best = { type: "board", id: prop.id, icon: "📌", label: prop.label };
      } else if (prop.type === "mirrorCustomize") {
        best = { type: "mirrorCustomize", icon: "🪞", label: prop.label };
      } else if (prop.type === "eraser") {
        const clean = classroom.getBlackboardCleanLevel() >= 3;
        best = {
          type: "eraser",
          icon: clean ? "✏️" : "🧽",
          label: clean ? "黒板にチョークで書く" : "黒板をけす"
        };
      } else if (prop.type === "myDesk") {
        best = { type: "myDesk", icon: "🪑", label: prop.label };
      } else if (prop.type === "goSchoolyard") {
        best = { type: "goSchoolyard", icon: "🌸", label: prop.label };
      } else if (prop.type === "goLibrary") {
        best = { type: "goLibrary", icon: "📚", label: prop.label };
      } else if (prop.type === "goClassroomFromLibrary") {
        best = { type: "goClassroomFromLibrary", icon: "🚪", label: prop.label };
      } else if (prop.type === "goClassroom") {
        best = { type: "goClassroom", icon: "🏫", label: prop.label };
      } else if (prop.type === "bookshelf") {
        best = { type: "bookshelf", id: prop.id, icon: "📖", label: prop.label };
      } else if (prop.type === "libraryCounter") {
        best = { type: "libraryCounter", icon: "📋", label: prop.label };
      } else if (prop.type === "libraryDeskSeat") {
        best = { type: "libraryDeskSeat", icon: "📖", label: prop.label };
      } else if (prop.type === "librarySofa") {
        best = { type: "librarySofa", icon: "🛋️", label: prop.label };
      } else if (prop.type === "flowerBed") {
        best = { type: "flowerBed", icon: "🌷", label: prop.label };
      } else if (prop.type === "yardBench") {
        best = { type: "yardBench", icon: "🪑", label: prop.label };
      } else if (prop.type === "gym") {
        best = { type: "gym", icon: "🏀", label: prop.label };
      } else if (prop.type === "hallSign") {
        best = { type: "hallSign", data: prop.data, icon: "🗺️", label: prop.label };
      }
    }
  }

  return best;
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  let isMoving = false;
  const speed = currentArea === "schoolyard" ? 3.5 : 2.85;

  if (!isAnyModalOpen() && !activeDialogueNpc && !isTransitioning) {
    let moveX = 0;
    let moveZ = 0;
    if (keysPressed.has("KeyW") || keysPressed.has("ArrowUp")) moveZ -= 1;
    if (keysPressed.has("KeyS") || keysPressed.has("ArrowDown")) moveZ += 1;
    if (keysPressed.has("KeyA") || keysPressed.has("ArrowLeft")) moveX -= 1;
    if (keysPressed.has("KeyD") || keysPressed.has("ArrowRight")) moveX += 1;

    if (moveX !== 0 || moveZ !== 0) {
      if (isSitting) standUpFromSeat();
      walkPath = [];
      pendingAction = null;
      const camForward = new THREE.Vector3();
      camera.getWorldDirection(camForward);
      camForward.y = 0;
      camForward.normalize();
      const camRight = new THREE.Vector3().crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();

      const moveDir = new THREE.Vector3()
        .addScaledVector(camForward, -moveZ)
        .addScaledVector(camRight, moveX)
        .normalize();

      const nextX = player.root.position.x + moveDir.x * speed * dt;
      const nextZ = player.root.position.z + moveDir.z * speed * dt;
      if (canStandAt(nextX, player.root.position.z, { ignorePlayer: true })) player.root.position.x = nextX;
      if (canStandAt(player.root.position.x, nextZ, { ignorePlayer: true })) player.root.position.z = nextZ;

      const targetAngle = Math.atan2(moveDir.x, moveDir.z);
      player.root.rotation.y = lerpAngle(player.root.rotation.y, targetAngle, dt * 10);
      isMoving = true;
    } else if (walkPath.length > 0 && !isSitting) {
      const target = walkPath[0];
      const dx = target.x - player.root.position.x;
      const dz = target.z - player.root.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.14) {
        const stepDist = Math.min(dist, speed * dt);
        const vx = (dx / dist) * stepDist;
        const vz = (dz / dist) * stepDist;
        const nextX = player.root.position.x + vx;
        const nextZ = player.root.position.z + vz;

        let moved = false;
        if (canStandAt(nextX, player.root.position.z, { ignorePlayer: true })) {
          player.root.position.x = nextX;
          moved = true;
        }
        if (canStandAt(player.root.position.x, nextZ, { ignorePlayer: true })) {
          player.root.position.z = nextZ;
          moved = true;
        }

        if (moved) {
          const targetAngle = Math.atan2(dx, dz);
          player.root.rotation.y = lerpAngle(player.root.rotation.y, targetAngle, dt * 12);
          isMoving = true;
        } else {
          walkPath = [];
          pendingAction = null;
        }
      } else {
        walkPath.shift();
        if (walkPath.length === 0 && pendingAction) {
          const act = pendingAction;
          pendingAction = null;
          executeNearbyAction(act);
        }
      }
    }
  }

  // エリア固有の更新 & ポータル自動移動（歩いて端のマットに乗ると自動で部屋を移動！）
  if (portalCooldown > 0) portalCooldown = Math.max(0, portalCooldown - dt);

  if (currentArea === "classroom") {
    const inHallway = player.root.position.z < classroom.hallwayThresholdZ;
    if (inHallway !== wasInHallway) {
      wasInHallway = inHallway;
      if (inHallway) {
        badgeTitleEl.textContent = `${SCHOOL_NAME}・ろうか`;
        awardStamp({ id: "walk_hallway", icon: "🌸", label: "ろうかをおさんぽ" });
      } else {
        badgeTitleEl.textContent = `${SCHOOL_NAME}・1くみ`;
      }
    }
    const desiredTargetZ = inHallway ? -2.2 : -0.4;
    controls.target.z = THREE.MathUtils.lerp(controls.target.z, desiredTargetZ, dt * 2.2);

    // 廊下の右端・左端に歩いて入ったら自動で図書室／校庭へ移動！
    if (inHallway && portalCooldown <= 0 && !isTransitioning && !isAnyModalOpen()) {
      if (player.root.position.x > 3.75) {
        switchArea("library");
      } else if (player.root.position.x < -3.75) {
        switchArea("schoolyard");
      }
    }

    classroom.updateDoors(dt);
    classroom.updateEraser(dt);

    const posAttr = classroom.dustParticles.geometry.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      let y = posAttr.getY(i) + Math.sin(elapsed * 0.7 + i) * 0.0012;
      if (y > 3.2) y = 0.6;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;
  } else if (currentArea === "library") {
    // 図書室の左ドアマットに歩いて乗ったら自動で廊下へ戻る
    if (
      portalCooldown <= 0 &&
      !isTransitioning &&
      !isAnyModalOpen() &&
      !isSitting &&
      player.root.position.x < -3.9 &&
      Math.abs(player.root.position.z - 1.75) < 0.85
    ) {
      switchArea("classroom", { x: 3.0, z: -4.45 });
    }

    const posAttr = library.dustParticles.geometry.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      let y = posAttr.getY(i) + Math.sin(elapsed * 0.7 + i) * 0.0012;
      if (y > 3.1) y = 0.6;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;
  } else {
    // 校庭の昇降口に歩いて入ったら自動で廊下へ戻る
    if (
      portalCooldown <= 0 &&
      !isTransitioning &&
      !isAnyModalOpen() &&
      !isSitting &&
      Math.abs(player.root.position.x - -0.3) < 0.9 &&
      player.root.position.z < -0.78
    ) {
      switchArea("classroom", { x: -3.0, z: -4.45 });
    }

    schoolyard.update(dt, elapsed, isSitting ? null : player.root.position, handleGoalScored);
  }

  nearbyAction = detectNearbyAction();
  if (nearbyAction && !activeDialogueNpc && !isAnyModalOpen() && !isTransitioning) {
    interactIconEl.textContent = nearbyAction.icon;
    interactLabelEl.textContent = nearbyAction.label;
    nearbyPromptEl.classList.remove("hidden");
  } else {
    nearbyPromptEl.classList.add("hidden");
  }

  player.update(dt, elapsed, isMoving, isSitting);
  updateNpcsAI(dt, elapsed);

  if (markerOpacity > 0) {
    markerOpacity = Math.max(0, markerOpacity - dt * 1.4);
    sharedMarkerMat.opacity = markerOpacity;
    const s = 1 + (1 - markerOpacity) * 0.45;
    sharedWalkMarker.scale.set(s, s, 1);
  }

  controls.update();
  renderer.render(scene, camera);
  updateLabels();

  // きせかえモーダル表示中のみ3Dプレビューを更新＆描画
  if (!customizeModalEl.classList.contains("hidden") && previewRenderer && previewChar) {
    if (!previewDragging) {
      previewYaw += dt * 0.45;
    }
    previewChar.root.rotation.y = previewYaw;
    previewChar.update(dt, elapsed, false, false);
    previewRenderer.render(previewScene, previewCamera);
  }
}

function lerpAngle(current, target, t) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * Math.min(1, t);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

setTimeOfDay("morning");
animate();

const loadingEl = document.getElementById("loading-overlay");
setTimeout(() => {
  loadingEl.classList.add("fade-out");
  setTimeout(() => loadingEl.classList.add("hidden"), 550);
}, 350);
