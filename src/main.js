import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { createAudio } from "./audio.js";
import { BEMA, ER_POS, PORTAL, PRIVATE_POS, RIM_Y, TYRANNY_POS, WALK, createCosmos } from "./cosmos.js";
import { ER_HEAD, createEarth } from "./earth.js";
import { RIVER_Z, THUNDER_P, createLethe, heatAt } from "./lethe.js";
import { JUDGES, OPENINGS, createMeadow } from "./meadow.js";
import { BEATS, CHAPTERS, SOURCE, chapterAt } from "./story.js";
import { clamp, lerp, ramp, smooth } from "./util.js";

const $ = (id) => document.getElementById(id);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- renderer and worlds ---------- */
const canvas = $("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 2500);
const earth = createEarth();
const meadow = createMeadow();
const cosmos = createCosmos();
const lethe = createLethe();

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(earth.scene, camera);
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.8, 0.6, 0.8);
composer.addPass(renderPass);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const grain = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uGrain: { value: 0.045 }, uVignette: { value: 0.9 }, uHeat: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uGrain, uVignette, uHeat; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      // heat shimmer over the hot ground, strongest low in the frame
      vec2 uv = vUv;
      float low = smoothstep(0.7, 0.15, vUv.y) * uHeat;
      uv.x += sin(vUv.y * 140.0 + uTime * 6.0) * 0.0018 * low;
      uv.y += sin(vUv.x * 90.0 + uTime * 4.3) * 0.0012 * low;
      vec4 c = texture2D(tDiffuse, uv);
      c.rgb += (hash(floor(vUv * vec2(1600.0, 1000.0)) + fract(uTime * 7.0) * 91.0) - 0.5) * uGrain;
      vec2 d = vUv - 0.5;
      c.rgb *= 1.0 - uVignette * dot(d, d) * 1.4;
      gl_FragColor = c;
    }`,
});
composer.addPass(grain);

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = w / h < 0.8 ? 70 : 55;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

/* ---------- where each world is shown ---------- */
const SPAN = {
  earth: (p) => p < 0.122 || p >= 0.935,
  meadow: (p) => p >= 0.122 && p < 0.298,
  cosmos: (p) => p >= 0.298 && p < 0.775,
  lethe: (p) => p >= 0.775 && p < 0.935,
};

/* ---------- camera paths: [p, position, look target] ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const PATHS = {
  earth: [
    [0.0, V(0, 34, 44), V(0, 0, 0)],
    [0.04, V(0, 30, 40), V(0, 0, 0)],
    [0.08, V(9, 8, 14), V(0, 1.4, 0)],
    [0.122, V(2.4, 3.1, 3.0), V(0.4, 1.8, 0)],
  ],
  dawn: [
    [0.935, ER_HEAD.clone().add(V(0, 0.18, 0)), V(1.5, 40, -12)],
    [0.97, ER_HEAD.clone().add(V(0, 0.2, 0)), V(-2, 22, -40)],
    [1.0, ER_HEAD.clone().add(V(0, 0.22, 0)), V(-14, 8, -50)],
  ],
  meadow: [
    [0.122, V(0, 42, 34), V(0, 4, -10)],
    [0.15, V(0, 16, 22), V(0, 7, -12)],
    [0.18, V(0, 3.4, 6), JUDGES.clone().add(V(0, 2.4, 0))],
    [0.21, V(-2.5, 2.6, 2), V(2.5, 10, -12)],
    [0.25, V(2.5, 2.4, 3), OPENINGS.skyLeft.clone().add(V(-2, -8, 2))],
    [0.298, V(0, 2.2, 12), V(0, 2.5, -4)],
  ],
  cosmos: [
    // 616b: at eye level behind the walking souls; the light appears on the fourth day
    [WALK.from, V(0, 2.6, 62 + WALK.distance), V(0, 9, 0)],
    [WALK.to, V(0, 3.4, 62), V(0, 15, 0)],
    // 616b-c: up the column to the ends of the bonds and the hook
    [0.378, V(6, 24, 17), V(0, 33, 0)],
    // 616d-617a: the whorls from above, rims as one surface
    [0.41, V(0, RIM_Y + 11.5, 4.6), V(0, RIM_Y, 0.2)],
    [0.445, V(0, RIM_Y + 10, 3.8), V(0, RIM_Y, 0.2)],
    // 617a-b: from the side, the nested bowls turning on her knees
    [0.478, V(9, RIM_Y + 2.5, 15.6), V(0, RIM_Y - 1.5, 0)],
    [0.505, V(7.5, RIM_Y + 3, 17.5), V(0, RIM_Y - 3.5, -2)],
    // 617c: the Fates round about, their hands on the rims
    [0.53, V(8, RIM_Y + 8, 29), V(0, RIM_Y - 3, 0)],
    [0.553, V(-12, RIM_Y + 3, 15), V(-3, RIM_Y - 1, 2)],
    // 617d-e: the prophet on his platform before Lachesis; the lots
    [0.583, V(11, 2.6, 25.5), V(3.6, 4.6, 13)],
    [0.612, V(-1, 6.5, 44), BEMA.clone().add(V(0, 3.5, 0))],
    [0.634, ER_POS.clone().add(V(-3, 5.5, 8)), ER_POS.clone().add(V(0, 0, -1.5))],
    // 618a-620d: the patterns of lives on the ground
    [0.656, V(0, 12, 31), V(0, 0, 19.5)],
    [0.687, TYRANNY_POS.clone().add(V(-1.4, 3.6, 4.6)), TYRANNY_POS],
    [0.716, V(0, 13, 28), V(0, 0, 19.5)],
    [0.748, PRIVATE_POS.clone().add(V(1.6, 3.4, 4.2)), PRIVATE_POS],
    // 620d-e: the procession, and down to the door beneath the throne
    [0.766, V(7, 3.2, 12.5), V(0, 2.2, 1.5)],
    [0.775, PORTAL.clone().add(V(1.2, 0.4, 4.5)), PORTAL.clone().add(V(0, 1.5, 0))],
  ],
  lethe: [
    // 621a: high over the burning plain, the souls marching in
    [0.775, V(-12, 10, 108), V(0, 1.5, 62)],
    [0.822, V(-7, 5, 28), V(0, 0.8, RIVER_Z)],
    // drinking from their hands at the water's edge
    [0.848, V(4.5, 1.5, RIVER_Z + 6.5), V(-2.5, 0.3, RIVER_Z + 0.8)],
    [0.862, V(3.4, 1.25, RIVER_Z + 5.2), V(-3, 0.35, RIVER_Z + 0.6)],
    [THUNDER_P, V(0, 1.9, RIVER_Z + 20), V(0, 5, RIVER_Z)],
    [0.935, V(0, 1.4, RIVER_Z + 24), V(0, 80, RIVER_Z - 30)],
  ],
};

const tmpPos = new THREE.Vector3(), tmpLook = new THREE.Vector3();
function follow(path, p) {
  if (p <= path[0][0]) return [path[0][1], path[0][2]];
  for (let i = 0; i < path.length - 1; i++) {
    const [p0, a0, l0] = path[i], [p1, a1, l1] = path[i + 1];
    if (p <= p1) {
      const t = smooth((p - p0) / (p1 - p0));
      return [tmpPos.lerpVectors(a0, a1, t), tmpLook.lerpVectors(l0, l1, t)];
    }
  }
  const last = path.at(-1);
  return [last[1], last[2]];
}

/* ---------- text and chapter navigation ---------- */
const beatsEl = $("beats");
const titleEl = beatsEl.querySelector(".title-card");
const beatEls = BEATS.map((b) => {
  if (b.kind === "title") return titleEl;
  const el = document.createElement("section");
  el.className = b.text?.length > 220 ? "beat long" : "beat";
  if (b.kind === "credits") { // the closing reference, as in the Allegory
    el.classList.add("credits");
    for (const [cls, line] of [["work", SOURCE.work], ["translation", SOURCE.translation], ["text-source", SOURCE.text]]) {
      const t = document.createElement("p");
      t.className = cls;
      t.textContent = line;
      el.append(t);
    }
    beatsEl.append(el);
    return el;
  }
  const t = document.createElement("p");
  t.className = "text";
  t.textContent = b.text;
  const c = document.createElement("span");
  c.className = "cite";
  c.textContent = `Republic · ${b.cite}`;
  el.append(t, c);
  beatsEl.append(el);
  return el;
});

const tickButtons = CHAPTERS.map((c) => {
  const li = document.createElement("li");
  const b = document.createElement("button");
  b.type = "button";
  b.innerHTML = `<span class="label"></span><span class="n"></span>`;
  b.querySelector(".label").textContent = c.title;
  b.querySelector(".n").textContent = c.id;
  b.setAttribute("aria-label", `Chapter ${c.id}: ${c.title}`);
  b.addEventListener("click", () => { stopAuto(); scrollToP(c.from + 0.01); });
  li.append(b);
  $("ticks").append(li);
  return b;
});

const scrollMax = () => document.documentElement.scrollHeight - innerHeight;
const scrollToP = (p) => scrollTo({ top: p * scrollMax(), behavior: reduceMotion ? "auto" : "smooth" });

/* ---------- scroll state ---------- */
history.scrollRestoration = "manual";
const params = new URLSearchParams(location.search);
let target = params.has("p") ? clamp(parseFloat(params.get("p")) || 0) : 0; // ?p=0.5 jumps to a moment
let p = target;
scrollTo(0, target * scrollMax());
addEventListener("scroll", () => { target = clamp(scrollY / Math.max(scrollMax(), 1)); }, { passive: true });

/* ---------- sound and auto-play ---------- */
const audio = createAudio();
const btnSound = $("btn-sound"), btnAuto = $("btn-auto");
/* ---------- narration: one recorded clip per passage, if they have been rendered ---------- */
const narration = { clips: {}, playing: null, beat: -1 };
fetch("audio/narration/manifest.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).then((m) => {
  if (!m) return;
  for (const [i, file] of Object.entries(m.beats)) {
    // the version busts the cache whenever the narration is re-recorded
    const el = new Audio(`audio/narration/${file}${m.version ? `?v=${encodeURIComponent(m.version)}` : ""}`);
    el.preload = "auto";
    const release = () => { if (narration.playing === el) { narration.playing = null; audio.duck(false); } };
    el.addEventListener("ended", release);
    el.addEventListener("error", release);
    el.addEventListener("timeupdate", () => { narration.moved = performance.now(); });
    narration.clips[i] = el;
  }
}).catch(() => {});
function stopNarration() {
  if (!narration.playing) return;
  narration.playing.pause();
  narration.playing = null;
  audio.duck(false);
}
function updateNarration() {
  const i = BEATS.findIndex((b) => b.text && p >= b.from + 0.002 && p <= b.to);
  if (i < 0 || i === narration.beat) return;
  narration.beat = i; // a new passage is on screen: its voice replaces the last
  stopNarration();
  const el = narration.clips[i];
  if (!el || !audio.on) return;
  el.currentTime = 0;
  el.play().then(() => { narration.playing = el; narration.moved = performance.now(); audio.duck(true); }).catch(() => {});
}

async function setSound(want) {
  const isOn = await audio.toggle(want);
  if (!isOn) stopNarration();
  narration.beat = -1; // so the passage on screen is spoken when sound comes on
  btnSound.setAttribute("aria-pressed", String(isOn));
  btnSound.querySelector(".lbl").textContent = isOn ? "Sound on" : "Sound off";
}
btnSound.addEventListener("click", () => setSound());

const AUTO_BASE = 1 / 290;   // progress per second between passages
const AUTO_READING = 0.62;   // slower while a passage is on screen
let auto = false, autoP = 0;
function setAuto(want) {
  auto = want;
  if (auto) autoP = target >= 0.995 ? 0 : target;
  btnAuto.setAttribute("aria-pressed", String(auto));
  btnAuto.querySelector(".lbl").textContent = auto ? "Pause" : "Auto-play";
}
function stopAuto() { if (auto) setAuto(false); }
btnAuto.addEventListener("click", () => setAuto(!auto));
$("begin").addEventListener("click", () => { setSound(true); setAuto(true); });
addEventListener("wheel", stopAuto, { passive: true });
addEventListener("touchstart", stopAuto, { passive: true });
addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", " ", "Home", "End"].includes(e.key)) stopAuto();
});
function stepAuto(dt) {
  // hold before a passage fades while its narration is still being spoken
  // a clip that has stopped advancing (a broken or stalled file) no longer holds the page
  if (narration.playing && performance.now() - narration.moved > 4000) stopNarration();
  const cur = narration.playing ? BEATS[narration.beat] : null;
  if (cur && autoP > cur.to - 0.009 && autoP < cur.to + 0.02) {
    autoP = cur.to - 0.009; // wait for the voice (even if it started late), with the text still showing
    scrollTo(0, autoP * scrollMax());
    target = autoP;
    return;
  }
  const reading = BEATS.some((b) => b.kind !== "title" && autoP >= b.from && autoP <= b.to);
  autoP = clamp(autoP + AUTO_BASE * (reading ? AUTO_READING : 1.4) * dt);
  scrollTo(0, autoP * scrollMax());
  target = autoP;
  if (autoP >= 1) setAuto(false);
}

/* ---------- frame ---------- */
const glare = $("glare"), veil = $("veil");
const chapterEl = document.querySelector(".chapter");
let last = performance.now(), currentChapter = null;
const bump = (a, b, c, d) => ramp(p, a, b) * (1 - ramp(p, c, d));

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (auto) stepAuto(dt);
  p += (target - p) * (reduceMotion ? 1 : Math.min(1, dt * 3.2));

  // which world, which path
  let world = "earth", path = PATHS.earth;
  if (SPAN.meadow(p)) { world = "meadow"; path = PATHS.meadow; }
  else if (SPAN.cosmos(p)) { world = "cosmos"; path = PATHS.cosmos; }
  else if (SPAN.lethe(p)) { world = "lethe"; path = PATHS.lethe; }
  else if (p >= 0.935) path = PATHS.dawn;
  renderPass.scene = { earth, meadow, cosmos, lethe }[world].scene;

  const [pos, look] = follow(path, p);
  camera.position.copy(pos);
  const quake = bump(THUNDER_P, THUNDER_P + 0.001, THUNDER_P + 0.006, THUNDER_P + 0.02);
  if (quake > 0 && !reduceMotion) camera.position.add(new THREE.Vector3((Math.random() - 0.5), (Math.random() - 0.5), 0).multiplyScalar(0.25 * quake));
  camera.lookAt(look);

  // only the visible world is animated
  if (world === "earth") earth.update(dt, { dawn: ramp(p, 0.94, 1.0) });
  if (world === "meadow") meadow.update(dt);
  if (world === "cosmos") cosmos.update(dt, p);
  if (world === "lethe") lethe.update(dt, p);
  grain.uniforms.uHeat.value = world === "lethe" && !reduceMotion ? heatAt(p) : 0;
  audio.update(p);
  updateNarration();

  renderer.toneMappingExposure = world === "meadow" ? 1.1 : 1.0;
  bloom.strength = world === "cosmos" ? 0.55 : 0.75;
  bloom.threshold = world === "cosmos" ? 0.92 : 0.8;

  // fades between worlds; white for the thunder and for waking
  const black = Math.max(
    1 - ramp(p, 0.012, 0.045),
    bump(0.108, 0.121, 0.123, 0.14),
    bump(0.284, 0.297, 0.299, 0.314),
    bump(0.767, 0.775, 0.776, 0.792),
  );
  veil.style.opacity = black.toFixed(3);
  const white = Math.max(lethe.flashLevel(p) * 0.85, bump(0.915, 0.933, 0.937, 0.958));
  glare.style.opacity = white.toFixed(3);

  // text
  BEATS.forEach((b, i) => {
    const edge = b.kind === "title" ? 0.01 : 0.006;
    const fadeIn = b.kind === "title" ? 1 : ramp(p, b.from, b.from + edge);
    const o = fadeIn * (1 - ramp(p, b.to - edge, b.to));
    const el = beatEls[i];
    el.style.opacity = o.toFixed(3);
    el.style.visibility = o > 0.001 ? "visible" : "hidden";
    const rise = ((1 - o) * 10).toFixed(1);
    if (b.kind === "credits") el.style.transform = `translate(-50%, calc(-50% + ${rise}px))`;
    else if (b.kind !== "title") el.style.transform = `translate(-50%, ${rise}px)`;
  });
  const ch = chapterAt(p);
  if (ch !== currentChapter) {
    currentChapter = ch;
    $("chapter-id").textContent = ch.id;
    $("chapter-title").textContent = ch.title;
    tickButtons.forEach((b, i) => b.setAttribute("aria-current", String(CHAPTERS[i] === ch)));
  }
  chapterEl.style.opacity = p < 0.035 ? "0" : "1";

  grain.uniforms.uTime.value = now / 1000;
  composer.render(dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.er = { earth, meadow, cosmos, lethe, camera, audio, narration };
