// Shared builders: sky dome, stars, glow sprites, robed figures.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { rand } from "./util.js";

export function glowTexture(inner = "rgba(255,255,255,1)", outer = "rgba(255,255,255,0)") {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
export const GLOW = glowTexture();

/** Gradient sky dome; uDawn blends night colours to dawn colours. */
export function makeSky({ night = [0x02030a, 0x0a0f1f], dawn = [0x10203f, 0xc9784a], radius = 500 } = {}) {
  const c = (h) => new THREE.Color(h);
  const uniforms = {
    uDawn: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0, 0.05, -1).normalize() },
    uNightZen: { value: c(night[0]) }, uNightHor: { value: c(night[1]) },
    uDawnZen: { value: c(dawn[0]) }, uDawnHor: { value: c(dawn[1]) },
  };
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 48, 24),
    new THREE.ShaderMaterial({
      uniforms, side: THREE.BackSide, depthWrite: false,
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uDawn; uniform vec3 uSunDir, uNightZen, uNightHor, uDawnZen, uDawnHor;
        varying vec3 vDir;
        void main(){
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 zen = mix(uNightZen, uDawnZen, uDawn), hor = mix(uNightHor, uDawnHor, uDawn);
          vec3 col = mix(hor, zen, pow(h, 0.5));
          float toward = max(dot(normalize(vDir), uSunDir), 0.0);
          col += vec3(1.0, 0.55, 0.3) * pow(toward, 6.0) * 0.7 * uDawn;
          col *= smoothstep(-0.25, 0.02, vDir.y) * 0.8 + 0.2;
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
  );
  mesh.renderOrder = -2;
  return { mesh, uniforms };
}

export function makeStars(count = 2500, radius = 470, minElev = 0.02) {
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const y = minElev + (1 - minElev) * rand(i * 2.1);
    const a = rand(i * 3.7 + 1) * Math.PI * 2, r = Math.sqrt(1 - y * y);
    pos.set([Math.cos(a) * r * radius, y * radius, Math.sin(a) * r * radius], i * 3);
    const b = 0.35 + 1.6 * Math.pow(rand(i * 5.3), 6);
    col.set([b, b * 0.97, b * (0.9 + 0.2 * rand(i))], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, fog: false });
  const pts = new THREE.Points(geo, mat);
  pts.renderOrder = -1;
  return pts;
}

/** A tall robed figure: a turned robe and a head. Height in metres. */
export function robedFigure({ height = 5, color = 0xe8e2d6, glow = 0, opacity = 1, additive = false } = {}) {
  const H = height;
  const profile = [[0, 0], [0.22, 0], [0.21, 0.08], [0.17, 0.32], [0.13, 0.58], [0.1, 0.76], [0.06, 0.85], [0, 0.86]]
    .map(([x, y]) => new THREE.Vector2(x * H, y * H));
  const mat = additive
    ? new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })
    : new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, roughness: 0.85, transparent: opacity < 1, opacity });
  const g = new THREE.Group();
  const robe = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), mat);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.07 * H, 16, 12), mat);
  head.position.y = 0.92 * H;
  g.add(robe, head);
  g.traverse((o) => { if (o.isMesh && !additive) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/** A soft glowing point. */
export function glowSprite(color, size = 1, intensity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: GLOW, color: new THREE.Color(color).multiplyScalar(intensity),
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false,
  }));
  s.scale.setScalar(size);
  return s;
}

/** Points with a round glow, additive. */
export function glowPoints(count, { size = 0.2, attenuate = true, fog = true } = {}) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    size, sizeAttenuation: attenuate, map: GLOW, vertexColors: true, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, fog,
  }));
  pts.frustumCulled = false;
  return pts;
}

/* ---------------- the ancient kit ---------------- */

// Black-figure pottery and earth pigments.
export const PALETTE = {
  terracotta: 0xb4532a, ochre: 0xc8913a, black: 0x1a1410, bone: 0xe6d9c0,
  red: 0x8e2f1c, bronze: 0x8a6233, stone: 0x8a7f6e, clay: 0x6b4a33,
};

export const stone = (color = PALETTE.stone) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0, flatShading: true });

/**
 * A small clay figure of a soul in a long robe, arms at its sides; one merged
 * geometry so thousands can be instanced. `pose: "seated"` sits it on the
 * ground with its knees drawn up, for the camps.
 */
export function figurineGeometry(h = 1, pose = "standing") {
  const V2 = (x, y) => new THREE.Vector2(x * h, y * h);
  const parts = [];
  const lathe = (pts, seg = 14, depth = 0.72) => {
    const g = new THREE.LatheGeometry(pts.map(([x, y]) => V2(x, y)), seg);
    g.scale(1, 1, depth);
    return g;
  };
  const capsule = (a, b, r) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const g = new THREE.CapsuleGeometry(r * h, d.length(), 2, 6);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    return g;
  };
  const P = (x, y, z = 0) => new THREE.Vector3(x * h, y * h, z * h);
  let top;
  if (pose === "seated") {
    // folded legs under the robe, then the body
    const lap = new THREE.SphereGeometry(0.16 * h, 12, 6);
    lap.scale(1, 0.5, 1.15); lap.translate(0, 0.07 * h, 0.06 * h);
    const knees = new THREE.SphereGeometry(0.09 * h, 10, 6);
    knees.scale(1.4, 0.9, 0.9); knees.translate(0, 0.14 * h, 0.17 * h);
    parts.push(lap, knees, lathe([[0, 0.08], [0.11, 0.09], [0.1, 0.2], [0.11, 0.32], [0.125, 0.39], [0.1, 0.44], [0.045, 0.46], [0, 0.47]]));
    parts.push(capsule(P(-0.12, 0.38), P(-0.07, 0.2, 0.14), 0.027), capsule(P(0.12, 0.38), P(0.07, 0.2, 0.14), 0.027));
    top = 0.47;
  } else {
    // a robe falling to the feet, a belted waist, shoulders, and arms at the sides
    parts.push(lathe([[0, 0], [0.13, 0], [0.135, 0.025], [0.118, 0.16], [0.1, 0.36], [0.098, 0.5], [0.09, 0.55], [0.105, 0.63],
      [0.122, 0.7], [0.115, 0.74], [0.07, 0.775], [0.04, 0.785], [0, 0.79]]));
    parts.push(capsule(P(-0.122, 0.69), P(-0.14, 0.45, 0.02), 0.028), capsule(P(0.122, 0.69), P(0.14, 0.45, 0.02), 0.028));
    top = 0.79;
  }
  const neck = new THREE.CylinderGeometry(0.03 * h, 0.035 * h, 0.05 * h, 10);
  neck.translate(0, (top + 0.015) * h, 0);
  const head = new THREE.SphereGeometry(0.06 * h, 12, 8);
  head.scale(0.88, 1.08, 0.96);
  head.translate(0, (top + 0.085) * h, 0.005 * h);
  const hair = new THREE.SphereGeometry(0.064 * h, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.55); // hair, gathered behind
  hair.translate(0, (top + 0.09) * h, -0.01 * h);
  parts.push(neck, head, hair);
  return mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
}

/** A soft dark spot for contact shadows under small figures. */
const BLOB = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(0,0,0,1)"); grad.addColorStop(0.45, "rgba(0,0,0,0.6)"); grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();

/**
 * Instanced clay figures. Each carries a soft contact shadow on the ground
 * beneath it, sharing the figures' matrices, fading as a figure leaves the
 * ground (rising to the sky, sinking into the earth).
 */
export function figurines(count, color, h = 1, { pose = "standing", shadow = 0.6 } = {}) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0 });
  const mesh = new THREE.InstancedMesh(figurineGeometry(h, pose), mat, count);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  if (shadow > 0) {
    const r = (pose === "seated" ? 0.34 : 0.26) * h;
    const geo = new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2).translate(0, 0.02, pose === "seated" ? 0.05 * h : 0);
    const blobMat = new THREE.MeshBasicMaterial({ map: BLOB, color: 0x000000, transparent: true, opacity: shadow, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    blobMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vLift;")
        .replace("#include <project_vertex>", `#include <project_vertex>
          #ifdef USE_INSTANCING
            vLift = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).y;
          #else
            vLift = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).y;
          #endif`);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vLift;")
        .replace("#include <alphamap_fragment>", "#include <alphamap_fragment>\n diffuseColor.a *= 1.0 - smoothstep(0.12, 0.6, abs(vLift));");
    };
    const blobs = new THREE.InstancedMesh(geo, blobMat, count);
    blobs.instanceMatrix = mesh.instanceMatrix; // the same matrices: they move together
    blobs.frustumCulled = false;
    blobs.renderOrder = 1;
    mesh.add(blobs);
  }
  return mesh;
}

/**
 * A seated goddess in a long robe, facing +z, origin on the ground. Heights in
 * units of h: lap top 0.585, knees at z 0.30, the robe falls to z 0.37 in front.
 * Without `hands`, no arms are made (the Fates' arms are moved every frame).
 */
export function seatedFigure(h, mat, { polos = false, veil = false, hands = null, throneMat = mat, plinth = true, backH = 1, light = false } = {}) {
  const g = new THREE.Group();
  const add = (geo, m = mat) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const box = (w, hh, d, x, y, z, m) => { const o = add(new THREE.BoxGeometry(w * h, hh * h, d * h), m); o.position.set(x * h, y * h, z * h); return o; };
  // plinth and throne
  if (plinth) box(0.66, 0.05, 0.66, 0, 0.025, 0.02, throneMat);
  if (light) { // a throne hidden under the robe: the cloth falls in folds all round to the base
    box(0.44, 0.06, 0.4, 0, 0.42, -0.07, throneMat);
    const skirt = add(new THREE.LatheGeometry(
      [[0.0, 0], [0.25, 0], [0.24, 0.04], [0.22, 0.25], [0.2, 0.44], [0.0, 0.46]].map(([x, y]) => new THREE.Vector2(x * h, y * h)), 32));
    skirt.scale.z = 0.95;
    skirt.position.set(0, 0, -0.02 * h);
    const sp = skirt.geometry.attributes.position;
    for (let i = 0; i < sp.count; i++) { // vertical folds
      const x = sp.getX(i), z = sp.getZ(i), k = 1 + 0.035 * Math.sin(Math.atan2(z, x) * 14);
      sp.setX(i, x * k); sp.setZ(i, z * k);
    }
    skirt.geometry.computeVertexNormals();
  } else box(0.58, 0.44, 0.46, 0, 0.27, -0.05, throneMat);
  const bw = light ? 0.22 : 0.3;
  const back = new THREE.Shape();
  back.moveTo(-bw * h, 0); back.lineTo(-bw * h, 0.42 * h);
  back.absarc(0, 0.42 * h, bw * h, Math.PI, 0, true); back.lineTo(bw * h, 0); back.closePath();
  const stele = add(new THREE.ExtrudeGeometry(back, { depth: 0.07 * h, bevelEnabled: false, curveSegments: 20 }), throneMat);
  stele.position.set(0, 0.45 * h, -0.325 * h);
  stele.scale.y = backH;
  if (!light) for (const x of [-0.27, 0.27]) box(0.06, 0.2, 0.42, x, 0.58, -0.04, throneMat); // arm-rests
  // thighs under the robe, and the robe across the lap
  for (const x of [-0.085, 0.085]) {
    const thigh = add(new THREE.CapsuleGeometry(0.085 * h, 0.23 * h, 6, 14));
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(x * h, 0.5 * h, 0.1 * h);
  }
  // the robe falling from the knees to the ground, in folds
  const drape = add(new THREE.LatheGeometry(
    [[0.0, 0], [0.22, 0], [0.205, 0.05], [0.185, 0.3], [0.17, 0.47], [0.0, 0.5]].map(([x, y]) => new THREE.Vector2(x * h, y * h)), 28));
  drape.scale.z = 0.55;
  drape.position.set(0, 0, 0.25 * h);
  const folds = drape.geometry.attributes.position;
  for (let i = 0; i < folds.count; i++) { // vertical pleats
    const x = folds.getX(i), z = folds.getZ(i), a = Math.atan2(z, x);
    const k = 1 + 0.045 * Math.sin(a * 11);
    folds.setX(i, x * k); folds.setZ(i, z * k);
  }
  drape.geometry.computeVertexNormals();
  // body: a turned torso, flattened front to back
  const torso = add(new THREE.LatheGeometry(
    [[0.0, 0.5], [0.17, 0.52], [0.16, 0.6], [0.165, 0.72], [0.185, 0.84], [0.15, 0.9], [0.05, 0.93], [0.0, 0.935]].map(([x, y]) => new THREE.Vector2(x * h, y * h)), 24));
  torso.scale.z = 0.7;
  torso.position.z = -0.06 * h;
  const neck = add(new THREE.CylinderGeometry(0.035 * h, 0.04 * h, 0.08 * h, 12));
  neck.position.set(0, 0.95 * h, -0.05 * h);
  const head = add(new THREE.SphereGeometry(0.085 * h, 20, 16));
  head.scale.set(0.9, 1.12, 0.98);
  head.position.set(0, 1.02 * h, -0.04 * h);
  if (polos) {
    const crown = add(new THREE.CylinderGeometry(0.08 * h, 0.07 * h, 0.1 * h, 20));
    crown.position.set(0, 1.14 * h, -0.05 * h);
  }
  if (veil) { // a mantle from the crown down the back
    const mantle = add(new THREE.CylinderGeometry(0.1 * h, 0.21 * h, 0.62 * h, 20, 1, true, Math.PI * 0.55, Math.PI * 0.9));
    mantle.material = mat.clone();
    mantle.material.side = THREE.DoubleSide;
    mantle.position.set(0, 0.86 * h, -0.08 * h);
  }
  if (hands) {
    for (const [hx, hy, hz] of hands) {
      const sx = Math.sign(hx);
      const shoulder = new THREE.Vector3(0.19 * sx * h, 0.86 * h, -0.06 * h);
      const elbow = new THREE.Vector3(0.22 * sx * h, 0.64 * h, 0.04 * h);
      const hand = new THREE.Vector3(hx * h, hy * h, hz * h);
      for (const [a, b, r] of [[shoulder, elbow, 0.045], [elbow, hand, 0.04]]) {
        const d = b.clone().sub(a);
        const seg = add(new THREE.CapsuleGeometry(r * h, d.length(), 6, 10));
        seg.position.copy(a).add(b).multiplyScalar(0.5);
        seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      }
    }
  }
  return g;
}


/** A bronze tripod brazier with a living flame and its own light. */
export function brazier({ height = 1.6, power = 30, shadows = false } = {}) {
  const g = new THREE.Group();
  const bronze = new THREE.MeshStandardMaterial({ color: PALETTE.bronze, roughness: 0.45, metalness: 0.8 });
  for (let i = 0; i < 3; i++) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, height * 1.05, 6), bronze);
    const a = (i / 3) * Math.PI * 2;
    leg.position.set(Math.cos(a) * 0.28, height / 2, Math.sin(a) * 0.28);
    leg.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18);
    g.add(leg);
  }
  const bowl = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.18, 0.02], [0.42, 0.22], [0.45, 0.28]].map(([x, y]) => new THREE.Vector2(x, y)), 18), bronze);
  bowl.position.y = height;
  g.add(bowl);
  const light = new THREE.PointLight(0xff8a3d, power, 40, 1.5);
  light.position.y = height + 0.7;
  if (shadows) { light.castShadow = true; light.shadow.mapSize.set(512, 512); light.shadow.bias = -0.003; }
  g.add(light);
  const flames = [];
  for (let i = 0; i < 6; i++) {
    const s = glowSprite(0xffb070, 0.8, 2.2);
    s.userData.seed = i * 1.37;
    g.add(s);
    flames.push(s);
  }
  g.userData.tick = (t) => {
    let f = 0;
    for (const s of flames) {
      const k = s.userData.seed, life = (t * 1.1 + k * 0.3) % 1;
      s.position.set(Math.sin(k * 4 + t * 3) * 0.12 * (1 - life), height + 0.3 + life * 0.9, Math.cos(k * 3) * 0.1);
      const sz = (0.9 - life * 0.6);
      s.scale.set(sz * 0.7, sz, 1);
      s.material.opacity = 1 - life;
      f += Math.sin(t * 9 + k * 5);
    }
    light.intensity = power * (0.85 + 0.03 * f);
  };
  return g;
}

/** A small bronze Siren: a bird with a woman's head, as on archaic vases. */
export function sirenFigure(size = 0.5) {
  const bronze = new THREE.MeshStandardMaterial({ color: PALETTE.bronze, roughness: 0.35, metalness: 0.85, side: THREE.DoubleSide });
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22 * size, 10, 8), bronze);
  body.scale.set(0.8, 0.75, 1.35);
  body.position.y = 0.3 * size;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1 * size, 10, 8), bronze);
  head.position.set(0, 0.52 * size, 0.22 * size);
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0); wingShape.lineTo(0.45 * size, 0.28 * size); wingShape.lineTo(0.38 * size, 0.06 * size); wingShape.lineTo(0.12 * size, -0.1 * size);
  const wingGeo = new THREE.ShapeGeometry(wingShape);
  const wl = new THREE.Mesh(wingGeo, bronze), wr = new THREE.Mesh(wingGeo, bronze);
  wl.position.set(0.1 * size, 0.35 * size, -0.05 * size); wl.rotation.set(0, -0.3, 0);
  wr.position.set(-0.1 * size, 0.35 * size, -0.05 * size); wr.rotation.set(0, Math.PI + 0.3, 0);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08 * size, 0.3 * size, 6), bronze);
  tail.rotation.x = -Math.PI / 2 - 0.4; tail.position.set(0, 0.28 * size, -0.35 * size);
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.015 * size, 0.015 * size, 0.2 * size, 4), bronze);
  legs.position.y = 0.1 * size;
  g.add(body, head, wl, wr, tail, legs);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

/** A terracotta plaque painted in black, with a meander border. `res` scales the texture. */
export function clayPlaque(text, { w = 3.2, h = 2, res = 1, depth = 0.12 } = {}) {
  const c = document.createElement("canvas");
  c.width = Math.round(640 * res); c.height = Math.round(400 * res);
  const g = c.getContext("2d");
  g.scale(res, res);
  g.fillStyle = "#b4532a"; g.fillRect(0, 0, 640, 400);
  for (let i = 0; i < 900; i++) { // grain of fired clay
    g.fillStyle = `rgba(${Math.random() < 0.5 ? "60,25,10" : "230,150,100"},${Math.random() * 0.12})`;
    g.fillRect(Math.random() * 640, Math.random() * 400, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
  g.strokeStyle = "#1a1410"; g.lineWidth = 7;
  g.strokeRect(22, 22, 596, 356);
  g.lineWidth = 4;
  for (let x = 40; x < 600; x += 40) { // meander along top and bottom
    for (const y of [40, 340]) {
      g.beginPath();
      g.moveTo(x, y + 14); g.lineTo(x, y); g.lineTo(x + 28, y); g.lineTo(x + 28, y + 20); g.lineTo(x + 12, y + 20); g.lineTo(x + 12, y + 10);
      g.stroke();
    }
  }
  g.fillStyle = "#1a1410"; g.textAlign = "center"; g.textBaseline = "middle";
  const lines = text.toUpperCase().split("\n").map((l) => l.split("").join(" "));
  let size = lines.length > 1 ? 50 : 58;
  const font = (s) => `400 ${s}px Marcellus, "Cormorant Garamond", Georgia, serif`;
  g.font = font(size);
  while (Math.max(...lines.map((l) => g.measureText(l).width)) > 520 && size > 26) g.font = font(size -= 3);
  lines.forEach((l, i) => g.fillText(l, 320, 205 + (i - (lines.length - 1) / 2) * size * 1.25));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.9 });
  const edge = stone(PALETTE.clay);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), [edge, edge, edge, edge, mat, edge]);
  plaque.castShadow = plaque.receiveShadow = true;
  plaque.userData.face = mat;
  return plaque;
}
