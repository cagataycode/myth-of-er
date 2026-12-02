// III and IV: the place of the light (616b–620e). The souls walk four days
// across a plain until a column of light stands on the horizon, and one day
// more to reach it. In the middle of the light hang the ends of the bonds of
// heaven; from them hangs the spindle, turning on the knees of Necessity, with
// the three Fates on thrones round about, turning its whorls by hand. On the
// same ground: the prophet's platform, the lots, the patterns of lives, and
// the procession past the Fates and beneath Necessity's throne.
import * as THREE from "three";
import { clayPlaque, figurineGeometry, figurines, glowPoints, glowSprite, seatedFigure, sirenFigure, stone } from "./common.js";
import { clamp, fbm, rand, ramp } from "./util.js";

/*
 * The eight whorls, numbered from the outside in as Plato numbers them.
 * Widths follow 616e: the 1st is broadest, then the 6th, 4th, 8th, 7th, 5th,
 * 3rd, and the 2nd is narrowest. Colours follow 617a. Speeds follow 617a-b:
 * the whole turns one way, the seven inner whorls slowly the other, the 8th
 * fastest, then the 7th, 6th and 5th together, then the 4th, the 3rd, the 2nd.
 * Readers have long taken them as the fixed stars, Saturn, Jupiter, Mars,
 * Mercury, Venus, the Sun and the Moon.
 */
const WIDTH_RANK = [1, 8, 7, 3, 6, 2, 5, 4];          // rank of whorl 1..8 (1 = broadest)
const RANK_WIDTH = [0, 1.6, 1.3, 1.1, 0.95, 0.82, 0.68, 0.55, 0.44];
const WHORLS = [
  { n: 1, color: 0x14161f, light: 1.0, rel: 0 },      // spangled with stars
  { n: 2, color: 0xd6b66a, light: 0.55, rel: 0.09 },  // yellower, like the 5th
  { n: 3, color: 0xf4f2ec, light: 1.1, rel: 0.14 },   // whitest
  { n: 4, color: 0xc4573a, light: 0.75, rel: 0.21 },  // reddish
  { n: 5, color: 0xd6b66a, light: 0.55, rel: 0.3 },
  { n: 6, color: 0xe6e1d4, light: 0.9, rel: 0.3 },    // second in whiteness
  { n: 7, color: 0xffe0a0, light: 1.9, rel: 0.3 },    // brightest
  { n: 8, color: 0xc7cfe0, light: 0.6, rel: 0.45 },   // lit by the 7th
];
const WHOLE = 0.05; // rad/s for the spindle as a whole
const SHAFT_R = 0.3, CORE_R = 0.7;

// Siren notes: open fifths, octaves and a ninth, one per rim.
export const SIREN_NOTES = [110, 165, 220, 247.5, 330, 440, 495, 660];

/* ---------- layout, in metres; the axis of the light is x = z = 0 ---------- */
const S = 0.6;                         // the whorl is built in its own units, then scaled
const BOUNDS = {};                     // [inner, outer] radius of each whorl, own units
let OUTER = CORE_R;
for (let n = 8; n >= 1; n--) {
  const w = RANK_WIDTH[WIDTH_RANK[n - 1]];
  BOUNDS[n] = [OUTER, OUTER + w];
  OUTER += w;
}
const rimR = (n) => S * (BOUNDS[n][0] + BOUNDS[n][1]) / 2; // mid-radius of a rim, metres

const NEC_H = 22, NEC_Z = -6.3;        // Necessity, seated behind the axis
const LAP_Y = 0.585 * NEC_H;           // the top of her knees
export const RIM_Y = LAP_Y + 0.5 * OUTER * S + 0.2; // the whorl rests just above her lap
const HOOK_Y = 31;
const COLUMN_R = 1.2;
const FATE_H = 12, PED_H = 5.5, PED_R = 3, FATE_D = 8.8;

export const BEMA = new THREE.Vector3(4.6, 0, 15.6);
const BEMA_H = 3;
export const LACHESIS = new THREE.Vector3(0, PED_H, FATE_D);
export const SPINDLE = new THREE.Vector3(0, RIM_Y, 0);
export const NECESSITY_KNEES = new THREE.Vector3(0, LAP_Y, NEC_Z + 0.3 * NEC_H);
export const ER_POS = new THREE.Vector3(2.6, 0, 26);
export const PORTAL = new THREE.Vector3(0, 1.4, NEC_Z + 0.375 * NEC_H);
export const WALK = { from: 0.298, to: 0.345, distance: 300 }; // the walk to the light

// Patterns of lives laid on the ground (618a), far more than the few named.
const NAMED = [
  // [text, x, z, role]
  ["A Tyranny", -3, 18.4, "tyranny"],
  ["A Swan", 0, 20.5, 0],             // Orpheus
  ["A Nightingale", -6, 20.5, 1],     // Thamyras
  ["A Lion", 3, 18.4, 2],             // Ajax
  ["An Eagle", 6, 20.5, 3],           // Agamemnon
  ["An Athlete's\nHonours", -9, 18.4, 4], // Atalanta
  ["A Monkey", 9, 22.6, 5],           // Thersites
];
const GENERIC = [
  "A Tyranny\nEnding in Exile", "A Tyranny\nEnding in Beggary", "Beauty", "Strength", "Noble Birth", "Wealth",
  "Poverty", "Sickness", "Health", "Fame in War", "Fame in Games", "Obscurity", "A Horse", "A Bull", "A Wolf",
  "A Dog", "A Craftswoman", "A Physician", "A Farmer", "A Poet", "A Sailor", "A General", "A Merchant",
  "A Beggar", "A Priestess", "A Long Life", "A Short Life",
];
export const TYRANNY_POS = new THREE.Vector3(NAMED[0][1], 0.07, NAMED[0][2]);
export const PRIVATE_POS = new THREE.Vector3(-13.6, 0.05, 24.6); // lying neglected, apart

const UP = new THREE.Vector3(0, 1, 0);

export function createCosmos() {
  const scene = new THREE.Scene();

  // ---------- a luminous sky, not the night; it darkens for the nights of the walk ----------
  const skyUniforms = {
    uDay: { value: 1 },
    uZen: { value: new THREE.Color(0x34406a) }, uHor: { value: new THREE.Color(0xb4a486) },
    uNightZen: { value: new THREE.Color(0x05060c) }, uNightHor: { value: new THREE.Color(0x1a1612) },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(900, 48, 24),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms, side: THREE.BackSide, depthWrite: false,
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uDay; uniform vec3 uZen, uHor, uNightZen, uNightHor; varying vec3 vDir;
        void main(){
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 zen = mix(uNightZen, uZen, uDay), hor = mix(uNightHor, uHor, uDay);
          vec3 col = mix(hor, zen, pow(h, 0.45));
          col *= smoothstep(-0.3, 0.0, vDir.y) * 0.7 + 0.3;
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
  );
  sky.renderOrder = -2;
  scene.add(sky);
  const fog = new THREE.FogExp2(0x9a8a70, 0.0048);
  scene.fog = fog;

  const hemi = new THREE.HemisphereLight(0xd8cdb4, 0x3a3028, 0.8);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d8, 1.5); // the general brightness of the place
  sun.position.set(26, 70, 52);
  sun.target.position.set(0, 0, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 20, far: 160 });
  scene.add(sun, sun.target);
  const glowLight = new THREE.PointLight(0xffe2b0, 22, 34, 1.2); // the column lights the Fates and Necessity
  glowLight.position.set(0, RIM_Y + 1.5, 2.5);
  scene.add(glowLight);

  // ---------- the plain: flat where they walk, rolling far off ----------
  const groundGeo = new THREE.PlaneGeometry(2000, 2000, 220, 220);
  groundGeo.rotateX(-Math.PI / 2);
  const gp = groundGeo.attributes.position;
  const gc = new Float32Array(gp.count * 3);
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), z = gp.getZ(i), r = Math.hypot(x, z);
    const lift = ramp(Math.abs(x), 30, 160) * ramp(r, 70, 160);
    gp.setY(i, fbm(x * 0.008, 4.1, z * 0.008) * 22 * lift + fbm(x * 0.2, 1.3, z * 0.2) * 0.05);
    // a track trodden by many feet, toward the light
    const track = z > 8 ? (1 - ramp(Math.abs(x), 2.5, 14)) * 0.22 : 0;
    const k = 1 - track + fbm(x * 0.05, 9, z * 0.05) * 0.08;
    gc.set([k, k * 0.98, k * 0.95], i * 3);
  }
  groundGeo.setAttribute("color", new THREE.BufferAttribute(gc, 3));
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, new THREE.MeshStandardMaterial({ color: 0x7a705f, roughness: 1, vertexColors: true }));
  ground.receiveShadow = true;
  scene.add(ground);

  // ---------- the column of light, through heaven and earth ----------
  const columnUniforms = { uTime: { value: 0 }, uVis: { value: 1 }, uMid: { value: new THREE.Vector2(LAP_Y - 3, HOOK_Y + 14) } };
  const columnMat = (radiusGlow) => new THREE.ShaderMaterial({
    uniforms: columnUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec3 vN, vV; varying float vY;
      void main(){
        vec4 wp = modelMatrix * vec4(position, 1.0); vY = wp.y;
        vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: radiusGlow
      ? `uniform float uVis; varying vec3 vN, vV; varying float vY;
         void main(){
           float f = pow(abs(dot(vN, vV)), 3.0);
           gl_FragColor = vec4(vec3(1.0, 0.9, 0.75) * f * 0.07 * uVis * smoothstep(-2.0, 30.0, vY), 1.0);
         }`
      : `uniform float uTime, uVis; uniform vec2 uMid; varying vec3 vN, vV; varying float vY;
         vec3 hue(float h){ return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
         void main(){
           float f = abs(dot(vN, vV));
           float edge = 1.0 - f;
           vec3 rainbow = hue(fract(edge * 0.6 + vY * 0.006 - uTime * 0.03));
           // softer where the spindle hangs in it, so shaft and whorls show through
           float mid = smoothstep(uMid.x - 3.0, uMid.x, vY) * (1.0 - smoothstep(uMid.y, uMid.y + 18.0, vY));
           vec3 col = vec3(1.0, 0.98, 0.94) * pow(f, 2.0) * 2.2 + rainbow * pow(edge, 2.0) * 0.28 * (1.0 - 0.85 * mid);
           col *= 1.0 - 0.72 * mid;
           // and when the eye is close to the axis, or it fills the view end-on
           col *= smoothstep(2.5, 14.0, length(cameraPosition.xz));
           gl_FragColor = vec4(col * uVis, 1.0);
         }`,
  });
  const column = new THREE.Mesh(new THREE.CylinderGeometry(COLUMN_R, COLUMN_R, 1800, 48, 1, true), columnMat(false));
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 1800, 48, 1, true), columnMat(true));
  scene.add(column, halo);

  // the bonds of heaven (616c): cables of light running down inside the column,
  // as a ship's undergirding runs along its hull; their ends hang in the middle
  // of the light, and the spindle hangs from them.
  const bonds = new THREE.Group();
  const bondMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.9, 0.9), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  for (let k = 0; k < 6; k++) {
    const pts = [];
    for (let i = 0; i <= 90; i++) {
      const y = HOOK_Y + 0.7 + Math.pow(i / 90, 2.2) * 900;
      const r = 0.82 * COLUMN_R * ramp(y, HOOK_Y + 0.7, HOOK_Y + 26);
      const a = (k / 6) * Math.PI * 2 + y * 0.012;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    bonds.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.06, 5), bondMat));
  }
  scene.add(bonds);

  // ---------- Necessity, enthroned behind the axis ----------
  const necessity = seatedFigure(NEC_H, new THREE.MeshStandardMaterial({ color: 0x30333f, roughness: 0.55, metalness: 0.15 }), {
    polos: true, veil: true, hands: [[-0.17, 0.59, 0.24], [0.17, 0.59, 0.24]], // her hands on her knees, either side of the shaft
    throneMat: new THREE.MeshStandardMaterial({ color: 0x24252c, roughness: 0.5, metalness: 0.3 }),
  });
  necessity.position.set(0, 0, NEC_Z);
  scene.add(necessity);
  // the way beneath her throne (620e): a low dark door at the foot of it
  const portal = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), new THREE.MeshBasicMaterial({ map: archTexture(), alphaTest: 0.5, color: 0x040302 }));
  portal.position.set(0, 1.6, PORTAL.z);
  scene.add(portal);

  // ---------- the spindle on her knees ----------
  const adamant = new THREE.MeshStandardMaterial({ color: 0x9a9ca6, roughness: 0.2, metalness: 0.95 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(SHAFT_R * S, SHAFT_R * S * 0.6, HOOK_Y - LAP_Y, 16), adamant);
  shaft.position.y = (HOOK_Y + LAP_Y) / 2;
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.1, 10, 32, Math.PI * 1.4), adamant);
  hook.position.y = HOOK_Y + 0.45;
  hook.rotation.z = -Math.PI * 0.2;
  shaft.castShadow = hook.castShadow = true;
  scene.add(shaft, hook);

  const spindle = new THREE.Group();
  spindle.position.copy(SPINDLE);
  spindle.scale.setScalar(S);
  scene.add(spindle);

  const whorlGroups = [], sirens = [];
  for (const W of WHORLS) {
    const [rIn, rOut] = BOUNDS[W.n];
    const g = new THREE.Group();

    // rim: an annulus, its brightness rippling with angle so the turning shows
    const ringGeo = new THREE.RingGeometry(rIn, rOut, 192, 2);
    const colors = new Float32Array(ringGeo.attributes.position.count * 3);
    const base = new THREE.Color(W.color);
    for (let i = 0; i < ringGeo.attributes.position.count; i++) {
      const x = ringGeo.attributes.position.getX(i), y = ringGeo.attributes.position.getY(i);
      const a = Math.atan2(y, x);
      const k = W.light * (0.82 + 0.18 * Math.sin(a * (3 + W.n)) * Math.sin(a * 2 + W.n));
      colors.set([base.r * k, base.g * k, base.b * k], i * 3);
    }
    ringGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const rim = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    rim.rotation.x = -Math.PI / 2;
    g.add(rim);

    // the bowl beneath the rim
    const bowlProfile = [];
    for (let i = 0; i <= 14; i++) {
      const th = (i / 14) * (Math.PI / 2);
      bowlProfile.push(new THREE.Vector2(SHAFT_R + (rOut - SHAFT_R) * Math.cos(th), -rOut * 0.5 * Math.sin(th)));
    }
    const bowl = new THREE.Mesh(
      new THREE.LatheGeometry(bowlProfile, 96),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(W.color).multiplyScalar(0.35), roughness: 0.45, metalness: 0.6, side: THREE.DoubleSide }),
    );
    bowl.castShadow = true;
    g.add(bowl);

    // the outermost rim is spangled
    if (W.n === 1) {
      const N = 700;
      const sp = glowPoints(N, { size: 0.06 });
      const pa = sp.geometry.attributes.position.array, ca = sp.geometry.attributes.color.array;
      for (let i = 0; i < N; i++) {
        const a = rand(i) * Math.PI * 2, rr = rIn + 0.05 + rand(i + 0.4) * (rOut - rIn - 0.1);
        pa.set([Math.cos(a) * rr, 0.03, Math.sin(a) * rr], i * 3);
        const b = 0.6 + 1.8 * Math.pow(rand(i + 0.8), 4);
        ca.set([b, b, b * 0.95], i * 3);
      }
      sp.frustumCulled = false;
      g.add(sp);
    }

    // a Siren standing on the rim, carried round with it (617b)
    const sa = W.n * 0.8, sr = (rIn + rOut) / 2;
    const siren = sirenFigure(1.4);
    siren.position.set(Math.cos(sa) * sr, 0.02, Math.sin(sa) * sr);
    siren.rotation.y = -sa + Math.PI; // facing along the rim
    g.add(siren);
    const voice = glowSprite(W.n === 1 ? 0xbfd0ff : W.color, 1.1, W.n === 7 ? 1.4 : 1.1);
    voice.position.set(Math.cos(sa) * sr, 0.75, Math.sin(sa) * sr);
    g.add(voice);
    sirens.push(voice);

    g.userData = W;
    spindle.add(g);
    whorlGroups.push(g);
  }

  // ---------- the three Fates, on thrones round about, turning the whorls (617c) ----------
  const white = new THREE.MeshStandardMaterial({ color: 0xd9d2c4, roughness: 0.7, emissive: 0xfff2dc, emissiveIntensity: 0.03 });
  const pedMat = stone(0xa89f8c);
  const garlandMat = new THREE.MeshStandardMaterial({ color: 0x4a5e2c, roughness: 0.9 });
  const H = FATE_H;
  const fates = [
    // Clotho: the outer rim, with her right hand. Atropos: the inner ones, with her left.
    { name: "Clotho", sings: "what is", angle: (5 * Math.PI) / 6, right: 1, left: 0 },
    { name: "Lachesis", sings: "what was", angle: Math.PI / 2, right: 1, left: 3, alternate: true },
    { name: "Atropos", sings: "what will be", angle: Math.PI / 6, right: 0, left: 3 },
  ].map((f, fi) => {
    const g = new THREE.Group();
    const statue = seatedFigure(H, white, { throneMat: pedMat, plinth: false, backH: 0.7, light: true }); // no arms: hers move
    const garland = new THREE.Mesh(new THREE.TorusGeometry(0.083 * H, 0.011 * H, 6, 24), garlandMat);
    garland.rotation.x = Math.PI / 2;
    garland.position.set(0, 1.07 * H, -0.05 * H);
    statue.add(garland);
    const ped = new THREE.Group(); // a drum with a moulded base and cap
    for (const [r0, r1, hh, y] of [[PED_R * 1.12, PED_R * 1.16, 0.35, 0.175], [PED_R * 1.04, PED_R * 1.12, 0.2, 0.45],
      [PED_R * 0.92, PED_R * 0.96, PED_H - 1.25, 0.55 + (PED_H - 1.25) / 2], [PED_R * 1.06, PED_R * 0.94, 0.2, PED_H - 0.6],
      [PED_R * 1.1, PED_R * 1.1, 0.4, PED_H - 0.2]]) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, hh, 40), pedMat);
      ring.position.y = y - PED_H;
      ring.castShadow = ring.receiveShadow = true;
      ped.add(ring);
    }
    g.add(statue, ped);
    g.position.set(Math.cos(f.angle) * FATE_D, PED_H, Math.sin(f.angle) * FATE_D);
    g.lookAt(0, PED_H, 0);
    scene.add(g);
    g.updateMatrixWorld(true);

    const at = (x, y, z) => g.localToWorld(new THREE.Vector3(x * H, y * H, z * H));
    // her right hand is on her -x side, facing +z toward the spindle
    const arms = [
      { shoulder: at(-0.165, 0.855, -0.05), rest: at(-0.1, 0.6, 0.2), whorl: f.right, side: -1, limb: limb(scene, white, H) },
      { shoulder: at(0.165, 0.855, -0.05), rest: at(0.1, 0.6, 0.2), whorl: f.left, side: 1, limb: limb(scene, white, H) },
    ];
    // elbows bend out to the side and down
    const mid = at(0, 0.855, -0.05);
    for (const arm of arms) arm.pole = arm.shoulder.clone().sub(mid).normalize().add(new THREE.Vector3(0, -0.45, 0)).normalize();
    const label = textSprite(f.name.toUpperCase(), `sings of ${f.sings}`);
    const out = new THREE.Vector3(Math.cos(f.angle), 0, Math.sin(f.angle));
    label.position.copy(g.position).addScaledVector(out, 0.4).setY(PED_H + 1.2 * FATE_H); // just above her head
    scene.add(label);
    return { ...f, g, arms, label, phase: fi * 1.7 };
  });

  // ---------- the prophet's high pulpit (617d) ----------
  const bemaMat = stone(0x8a8070);
  const bema = new THREE.Group();
  const block = (w, h, d, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bemaMat);
    m.position.set(x, y, z);
    bema.add(m);
  };
  block(2.9, 0.3, 2.9, 0, 0.15, 0);                    // footing
  block(2.5, BEMA_H - 0.55, 2.5, 0, 0.3 + (BEMA_H - 0.55) / 2, 0); // die
  block(2.8, 0.25, 2.8, 0, BEMA_H - 0.125, 0);         // cornice, the floor he stands on
  for (let s2 = 0; s2 < 9; s2++) {                     // a flight of steps up the side
    const rise = BEMA_H / 9;
    block(0.9, rise * (s2 + 1), 0.34, 1.85, (rise * (s2 + 1)) / 2, 1.45 - s2 * 0.34);
  }
  bema.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  bema.position.copy(BEMA);
  bema.rotation.y = -0.35;
  scene.add(bema);
  const prophetMat = new THREE.MeshStandardMaterial({ color: 0x9a907e, roughness: 0.85 });
  const prophet = new THREE.Group();
  const body = new THREE.Mesh(figurineGeometry(2.05), prophetMat);
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 2.3, 8), new THREE.MeshStandardMaterial({ color: 0x4a3a28, roughness: 0.8 }));
  staff.position.set(0.36, 1.12, 0.12);
  prophet.add(body, staff);
  prophet.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  prophet.position.set(BEMA.x, BEMA_H, BEMA.z);
  prophet.lookAt(0, BEMA_H, 32);
  scene.add(prophet);

  // ---------- the souls, as small clay idols like those in the meadow ----------
  const SOULS = 420;
  const crowd = figurines(SOULS, 0xffffff, 1.15);
  const crowdBase = [];
  const col = new THREE.Color();
  for (let i = 0; i < SOULS; i++) {
    let x, z;
    if (i === 0) [x, z] = [ER_POS.x, ER_POS.z];          // Er
    else if (i === 1) [x, z] = [-3.4, 25.2];             // the first lot: he will take the tyranny
    else if (i === 2) [x, z] = [6, 38.5];                // the last lot: Odysseus
    else {
      const a = rand(i) * Math.PI * 2, rr = Math.sqrt(rand(i + 0.5));
      x = Math.cos(a) * rr * 13; z = 32 + Math.sin(a) * rr * 7.5;
      if (Math.hypot(x - ER_POS.x, z - ER_POS.z) < 0.9) x += 1.4;
    }
    crowdBase.push(new THREE.Vector3(x, 0, z));
    // clean from the sky, or dusty from under the earth (614d-e)
    crowd.setColorAt(i, i === 0 ? col.set(0xfff4e0) : col.set(rand(i + 0.9) < 0.5 ? 0xf0e6d2 : 0x7a6650).multiplyScalar(0.85 + 0.3 * rand(i + 2)));
  }
  scene.add(crowd);
  const erGlow = glowSprite(0xfff1d8, 0.9, 1.2);
  scene.add(erGlow);

  // the lots, thrown among them; each takes up the one beside it, all but Er (617e)
  const LOTS = 160;
  const lots = glowPoints(LOTS, { size: 0.28 });
  const lotLand = [];
  for (let i = 0; i < LOTS; i++) {
    const b = crowdBase[i === 0 ? 0 : 3 + Math.floor(rand(i + 7.7) * (SOULS - 3))];
    lotLand.push(new THREE.Vector3(b.x + 0.45, 0.08, b.z + 0.25));
  }
  scene.add(lots);

  // the patterns of lives, laid flat on the ground before them (618a)
  const plaques = [];
  const taken = new Set(NAMED.map(([, x, z]) => `${x},${z}`));
  const cells = [];
  for (const z of [16.3, 18.4, 20.5, 22.6]) {
    for (let x = -12; x <= 12; x += 3) {
      if (Math.hypot(x - BEMA.x, z - BEMA.z) < 2.6 || taken.has(`${x},${z}`)) continue;
      cells.push([x, z]);
    }
  }
  const lay = (text, x, z, role, i, res) => {
    const pl = clayPlaque(text, { w: 2, h: 1.25, depth: 0.1, res });
    pl.position.set(x + (rand(i + 0.1) - 0.5) * 0.5, 0.06, z + (rand(i + 0.2) - 0.5) * 0.4);
    pl.rotation.set(-Math.PI / 2, 0, (rand(i + 0.3) - 0.5) * 0.5);
    pl.userData = { ...pl.userData, role, seed: i, y: pl.position.y };
    scene.add(pl);
    plaques.push(pl);
    return pl;
  };
  NAMED.forEach(([text, x, z, role], i) => lay(text, x, z, role, i, 0.75));
  cells.forEach(([x, z], i) => lay(GENERIC[i % GENERIC.length], x, z, null, i + 20, 0.5));
  const privateLife = clayPlaque("The Life of\na Private Man", { w: 2, h: 1.25, depth: 0.1, res: 0.75 });
  privateLife.position.copy(PRIVATE_POS);
  privateLife.rotation.set(-Math.PI / 2 + 0.12, 0.05, 0.9); // lying neglected, askew
  privateLife.userData = { ...privateLife.userData, role: "private", seed: 99, y: PRIVATE_POS.y };
  privateLife.userData.face.color.setScalar(0.62); // dusty
  scene.add(privateLife);
  plaques.push(privateLife);

  // ---------- the procession past the Fates and beneath the throne (620d-e) ----------
  const route = new THREE.CatmullRomCurve3([
    [0.5, 19.6], [-1.6, 13.6], [-4.4, 9.2], [-3.6, 3.4], [0, 3.6], [3.6, 3.4], [1.6, 2.4], [0, 0.2],
  ].map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const PROC = 34;
  const procession = figurines(PROC, 0xffffff, 1.15);
  for (let i = 0; i < PROC; i++) procession.setColorAt(i, col.set(rand(i + 0.4) < 0.5 ? 0xf0e6d2 : 0x7a6650));
  scene.add(procession);
  const daimons = glowPoints(PROC, { size: 0.45 }); // the guardian each chose goes with it
  scene.add(daimons);

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), v = new THREE.Vector3();
  const P = new THREE.Vector3(), T = new THREE.Vector3(), tmp = new THREE.Vector3();
  const tyrantPath = [crowdBase[1], new THREE.Vector3(-3.2, 0, 19.7)];
  const odysseusPath = new THREE.CatmullRomCurve3([
    crowdBase[2], new THREE.Vector3(8.5, 0, 24), new THREE.Vector3(10.5, 0, 19.6), new THREE.Vector3(7.5, 0, 17.6),
    new THREE.Vector3(1.5, 0, 21.6), new THREE.Vector3(-4.5, 0, 23.7), new THREE.Vector3(-10, 0, 23.4), new THREE.Vector3(-12.6, 0, 25.6),
  ]);
  const win = (p, a, b, e = 0.006) => ramp(p, a, a + e) * (1 - ramp(p, b - e, b));

  let time = 0;
  return {
    scene,
    anchors: { tyranny: TYRANNY_POS, privateLife: PRIVATE_POS, er: ER_POS, bema: BEMA, lachesis: LACHESIS, spindle: SPINDLE, portal: PORTAL },
    update(dt, p) {
      time += dt;
      columnUniforms.uTime.value = time;

      // four days on the road: three nights, then on the fourth day the light (616b)
      const u = clamp((p - 0.299) / 0.027);
      const night = u > 0 && u < 1 ? 0.5 - 0.5 * Math.cos(u * Math.PI * 6) : 0;
      const day = 1 - 0.72 * night;
      skyUniforms.uDay.value = day;
      hemi.intensity = 0.8 * (0.25 + 0.75 * day);
      sun.intensity = 1.5 * day;
      fog.color.lerpColors(skyUniforms.uNightHor.value, skyUniforms.uHor.value, day); // haze matches the horizon
      columnUniforms.uVis.value = ramp(p, 0.321, 0.333);
      bondMat.opacity = columnUniforms.uVis.value;

      // the whole one way; the seven inner whorls slowly the other way
      for (const g of whorlGroups) g.rotation.y = WHOLE * time - g.userData.rel * time;
      sirens.forEach((s, i) => (s.material.opacity = 0.6 + 0.4 * Math.sin(time * 2 + i)));
      bonds.rotation.y = time * 0.02;

      // the Fates' hands on the rims; Lachesis uses each hand in turn
      for (const f of fates) {
        const swap = f.alternate ? 0.5 + 0.5 * Math.sin(time * 0.7 + f.phase) : 0;
        f.arms.forEach((arm, ai) => {
          let reach = arm.whorl ? 1 : 0;
          if (f.alternate) reach = ai === 0 ? swap : 1 - swap;
          const a = f.angle + arm.side * 0.36 + 0.05 * Math.sin(time * 1.3 + f.phase + ai); // a gentle push
          const r = arm.whorl ? rimR(arm.whorl) : 0;
          tmp.set(Math.cos(a) * r, RIM_Y + 0.12, Math.sin(a) * r);
          P.lerpVectors(arm.rest, tmp, reach);
          arm.limb.set(arm.shoulder, P, arm.pole);
        });
        f.label.material.opacity = win(p, 0.509, 0.557, 0.008);
      }

      // the souls walk to the light; then they stand before Lachesis
      const off = WALK.distance * (1 - ramp(p, WALK.from, WALK.to));
      const walking = p > WALK.from - 0.002 && p < WALK.to;
      for (let i = 0; i < SOULS; i++) {
        const b = crowdBase[i];
        P.set(b.x, 0, b.z + off);
        let yaw = Math.atan2(-b.x, LACHESIS.z - b.z), bow = 0, s = 1;
        if (walking) {
          P.y = Math.abs(Math.sin(time * 4 + i)) * 0.06;
          yaw = Math.PI;
        }
        if (i === 1) { // the first lot rushes to the tyranny, then laments (619b-c)
          const k = ramp(p, 0.661, 0.668);
          if (k > 0) {
            P.lerpVectors(tyrantPath[0], tyrantPath[1], k);
            yaw = Math.atan2(TYRANNY_POS.x - P.x, TYRANNY_POS.z - P.z);
            bow = 0.5 * win(p, 0.674, 0.72, 0.006);
            if (k < 1) P.y = Math.abs(Math.sin(time * 9)) * 0.08;
          }
        }
        if (i === 2) { // the last lot searches a long time (620c)
          const k = ramp(p, 0.72, 0.744);
          if (k > 0) {
            odysseusPath.getPointAt(k, P);
            odysseusPath.getTangentAt(Math.min(k, 0.999), T);
            yaw = k < 1 ? Math.atan2(T.x, T.z) : Math.atan2(PRIVATE_POS.x - P.x, PRIVATE_POS.z - P.z);
            if (k < 1) P.y = Math.abs(Math.sin(time * 3.5)) * 0.05;
            bow = 0.35 * ramp(p, 0.744, 0.748);
          }
        }
        m.compose(v.copy(P), q.setFromEuler(e.set(bow, yaw, 0, "YXZ")), sc.setScalar(s));
        crowd.setMatrixAt(i, m);
        if (i === 0) erGlow.position.set(P.x, 1.55 + P.y, P.z);
      }
      crowd.instanceMatrix.needsUpdate = true;
      erGlow.material.opacity = 0.35 + 0.65 * win(p, 0.6, 0.66, 0.01);

      // the prophet casts the lots: scroll-driven, so it can be scrubbed
      const lp = lots.geometry.attributes.position.array, lc = lots.geometry.attributes.color.array;
      for (let i = 0; i < LOTS; i++) {
        const t = ramp(p, 0.616 + rand(i + 0.2) * 0.004, 0.624 + rand(i + 0.2) * 0.004);
        const L = lotLand[i];
        const x = BEMA.x + (L.x - BEMA.x) * t, z = BEMA.z + (L.z - BEMA.z) * t;
        const y = (BEMA_H + 1.9) * (1 - t) + L.y * t + Math.sin(t * Math.PI) * 6;
        lp.set([x, y, z], i * 3);
        // taken up, one by one; Er's stays where it fell
        const left = i === 0 ? 1 - ramp(p, 0.76, 0.775) : 1 - ramp(p, 0.627 + rand(i + 0.6) * 0.006, 0.629 + rand(i + 0.6) * 0.006);
        const k = (t > 0 ? 1 : 0) * left * (i === 0 ? 1.4 : 1);
        lc.set([2.2 * k, 1.8 * k, 1.0 * k], i * 3);
      }
      lots.geometry.attributes.position.needsUpdate = true;
      lots.geometry.attributes.color.needsUpdate = true;
      lots.visible = p > 0.615;

      // the patterns of lives come down onto the ground, and light up as they are chosen
      const animals = win(p, 0.692, 0.722);
      for (const pl of plaques) {
        const { role, seed, y } = pl.userData;
        const laid = ramp(p, 0.638 + rand(seed) * 0.008, 0.645 + rand(seed) * 0.008);
        pl.visible = laid > 0.001;
        pl.position.y = y + (1 - laid) * 3;
        let k = 0, tint = 0xffffff;
        if (role === "tyranny") { k = win(p, 0.661, 0.69); tint = 0xff4a2a; }
        else if (role === "private") { k = win(p, 0.738, 0.752); tint = 0xffe2a0; }
        else if (typeof role === "number") k = animals * ramp(p, 0.693 + role * 0.0035, 0.696 + role * 0.0035);
        pl.userData.face.emissive.set(tint);
        pl.userData.face.emissiveIntensity = k * 0.9;
      }

      // past Lachesis, under Clotho's hand, to Atropos, and beneath the throne
      const going = ramp(p, 0.749, 0.756) * (1 - ramp(p, 0.774, 0.776));
      procession.visible = daimons.visible = going > 0;
      const dp = daimons.geometry.attributes.position.array, dc = daimons.geometry.attributes.color.array;
      for (let i = 0; i < PROC; i++) {
        const uu = (rand(i + 3.3) + time * 0.035) % 1;
        route.getPointAt(uu, P);
        route.getTangentAt(uu, T);
        P.y = Math.abs(Math.sin(time * 4 + i)) * 0.05;
        m.compose(v.copy(P), q.setFromEuler(e.set(0, Math.atan2(T.x, T.z), 0)), sc.setScalar(going));
        procession.setMatrixAt(i, m);
        const given = ramp(uu, 0.12, 0.2); // Lachesis gives each its guardian
        dp.set([P.x + 0.35, 1.35 + Math.sin(time * 2 + i) * 0.08, P.z], i * 3);
        dc.set([1.6 * given * going, 1.4 * given * going, 1.0 * given * going], i * 3);
      }
      procession.instanceMatrix.needsUpdate = true;
      daimons.geometry.attributes.position.needsUpdate = true;
      daimons.geometry.attributes.color.needsUpdate = true;
    },
  };
}

/* ---------------- helpers ---------------- */

/**
 * An arm in two parts, re-posed every frame: a rounded shoulder, an upper arm
 * and a forearm of fixed length meeting at an elbow, and a hand. The elbow is
 * found by two-bone IK, bending toward `pole` (out to the side and down).
 */
function limb(scene, mat, h) {
  const L1 = 0.25 * h, L2 = 0.24 * h;
  const part = (geo) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; scene.add(m); return m; };
  const upper = part(new THREE.CapsuleGeometry(0.034 * h, L1, 4, 12).translate(0, L1 / 2, 0));
  const fore = part(new THREE.CapsuleGeometry(0.028 * h, L2, 4, 12).translate(0, L2 / 2, 0));
  const shoulder = part(new THREE.SphereGeometry(0.05 * h, 16, 12));
  const hand = part(new THREE.SphereGeometry(0.034 * h, 12, 10));
  hand.scale.set(1, 0.6, 1.3);
  const dir = new THREE.Vector3(), bend = new THREE.Vector3(), elbow = new THREE.Vector3(), wrist = new THREE.Vector3(), q = new THREE.Quaternion();
  return {
    set(s, target, pole) {
      dir.subVectors(target, s);
      const d = Math.min(Math.max(dir.length(), Math.abs(L1 - L2) + 1e-3), L1 + L2 - 1e-3);
      dir.normalize();
      const along = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
      const out = Math.sqrt(Math.max(L1 * L1 - along * along, 0));
      bend.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize();
      elbow.copy(s).addScaledVector(dir, along).addScaledVector(bend, out);
      wrist.copy(s).addScaledVector(dir, d);
      shoulder.position.copy(s);
      upper.position.copy(s);
      upper.quaternion.setFromUnitVectors(UP, bend.subVectors(elbow, s).normalize());
      fore.position.copy(elbow);
      fore.quaternion.setFromUnitVectors(UP, dir.subVectors(wrist, elbow).normalize());
      hand.position.copy(wrist);
      hand.quaternion.copy(q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir));
    },
  };
}

/** A round-headed doorway, black, for alpha-tested cut-out. */
function archTexture() {
  const c = document.createElement("canvas");
  c.width = 96; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(8, 128); g.lineTo(8, 48); g.arc(48, 48, 40, Math.PI, 0); g.lineTo(88, 128); g.closePath();
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

function textSprite(title, sub) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 160;
  const g = c.getContext("2d");
  g.textAlign = "center";
  g.shadowColor = "rgba(0,0,0,0.9)"; g.shadowBlur = 12;
  g.lineJoin = "round"; g.strokeStyle = "rgba(20,16,12,0.6)"; g.lineWidth = 7; // a soft dark edge, legible on bright sky
  g.font = `400 44px Marcellus, "Cormorant Garamond", Georgia, serif`;
  const name = title.split("").join(" ");
  g.strokeText(name, 256, 70);
  g.fillStyle = "#ece7df";
  g.fillText(name, 256, 70);
  g.font = `italic 34px "Cormorant Garamond", Georgia, serif`;
  g.strokeText(sub, 256, 125);
  g.fillStyle = "#d2c9b8";
  g.fillText(sub, 256, 125);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  s.scale.set(4.6, 1.44, 1);
  return s;
}

