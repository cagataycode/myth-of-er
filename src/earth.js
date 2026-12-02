// I and VI: the battlefield and the pyre, at night and again at dawn.
import * as THREE from "three";
import { GLOW, makeSky, makeStars } from "./common.js";
import { fbm, noise3, rand, ramp } from "./util.js";

const BED = 1.68; // the top of the pyre
export const ER_HEAD = new THREE.Vector3(0.86, BED + 0.11, 0);

export function createEarth() {
  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(0x07080d, 0.016);
  scene.fog = fog;

  const sky = makeSky({ night: [0x020309, 0x0b0d16], dawn: [0x1b2f55, 0xd68a5a] });
  scene.add(sky.mesh);
  const stars = makeStars(2200);
  scene.add(stars);

  const hemi = new THREE.HemisphereLight(0x33405e, 0x0a0806, 0.3);
  const moon = new THREE.DirectionalLight(0x8fa4d8, 1.15);
  moon.position.set(30, 40, 20);
  moon.castShadow = true; // long moon-shadows of the pyre, the spears and the shields
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.bias = -0.0005;
  moon.shadow.normalBias = 0.02;
  Object.assign(moon.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 10, far: 120 });
  scene.add(moon);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffc89a, 0);
  sun.position.set(-20, 6, -60);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 150 });
  scene.add(sun);

  // ground: a trampled plain
  const groundGeo = new THREE.PlaneGeometry(500, 500, 140, 140);
  groundGeo.rotateX(-Math.PI / 2);
  const gp = groundGeo.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), z = gp.getZ(i), r = Math.hypot(x, z);
    gp.setY(i, fbm(x * 0.015, 0.2, z * 0.015) * 14 * ramp(r, 30, 140) + fbm(x * 0.3, 2, z * 0.3) * 0.12);
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, new THREE.MeshStandardMaterial({ color: 0x4a3c2e, roughness: 1, flatShading: true }));
  ground.receiveShadow = true;
  scene.add(ground);

  // the pyre: crossed layers of logs, the shrouded body on top
  const wood = new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 1 });
  const pyre = new THREE.Group();
  for (let layer = 0; layer < 7; layer++) {
    for (let k = 0; k < 5; k++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 2.6, 7), wood);
      log.rotation.z = Math.PI / 2;
      if (layer % 2) log.rotation.y = Math.PI / 2;
      const off = (k - 2) * 0.5;
      log.position.set(layer % 2 ? off : 0, 0.13 + layer * 0.24, layer % 2 ? 0 : off);
      log.rotation.x = (rand(layer * 7 + k) - 0.5) * 0.08;
      pyre.add(log);
    }
  }
  pyre.add(shroudedBody());
  pyre.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  scene.add(pyre);

  // the field: spears in the ground, fallen shields, other pyres far off
  const iron = new THREE.MeshStandardMaterial({ color: 0x4a4540, roughness: 0.6, metalness: 0.6 });
  const bronze = new THREE.MeshStandardMaterial({ color: 0x5a4126, roughness: 0.5, metalness: 0.7 });
  for (let i = 0; i < 46; i++) {
    const a = rand(i) * Math.PI * 2, r = 5 + rand(i + 0.5) * 30;
    if (rand(i + 0.2) < 0.6) {
      const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 5), wood);
      spear.position.set(Math.cos(a) * r, 0.9, Math.sin(a) * r);
      spear.rotation.set((rand(i + 1) - 0.5) * 0.9, 0, (rand(i + 2) - 0.5) * 0.9);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 5), iron);
      tip.position.y = 1.3;
      spear.add(tip);
      spear.castShadow = true;
      scene.add(spear);
    } else {
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 20), bronze);
      shield.position.set(Math.cos(a) * r, 0.08, Math.sin(a) * r);
      shield.rotation.set((rand(i + 3) - 0.5) * 0.5, 0, (rand(i + 4) - 0.5) * 0.5);
      shield.castShadow = shield.receiveShadow = true;
      scene.add(shield);
    }
  }

  // four torches round the pyre
  const torches = [];
  [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]].forEach(([x, z], i) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 6), wood);
    pole.position.set(x, 1.1, z);
    scene.add(pole);
    const light = new THREE.PointLight(0xff8a3d, 22, 22, 1.4);
    light.position.set(x, 2.35, z);
    if (i === 0 || i === 3) { // two opposite torches throw the pyre's shadow both ways
      light.castShadow = true;
      light.shadow.mapSize.set(1024, 1024);
      light.shadow.bias = -0.002;
      light.shadow.camera.near = 0.2;
    }
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({
      map: GLOW, color: new THREE.Color(2.2, 1.05, 0.4), blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    flame.position.set(x, 2.35, z);
    flame.scale.set(0.3, 0.52, 1);
    scene.add(light, flame);
    torches.push({ light, flame, seed: i * 3.1 });
  });

  let t = 0;
  return {
    scene,
    update(dt, { dawn }) {
      t += dt;
      sky.uniforms.uDawn.value = dawn;
      stars.material.opacity = 1 - ramp(dawn, 0.1, 0.8);
      sun.intensity = 2.4 * ramp(dawn, 0.2, 1);
      hemi.intensity = 0.3 + 0.65 * dawn;
      moon.intensity = 1.15 * (1 - dawn);
      fog.color.setRGB(0.03 + 0.25 * dawn, 0.03 + 0.17 * dawn, 0.05 + 0.12 * dawn);
      fog.density = 0.016 - 0.009 * dawn;
      for (const { light, flame, seed } of torches) {
        const f = 0.8 + 0.2 * noise3(t * 3 + seed, seed, 0);
        light.intensity = 22 * f * (1 - 0.7 * dawn);
        flame.scale.set(0.3 * f, 0.52 * f, 1);
      }
    },
  };
}

/**
 * Er laid out on the pyre: a linen shroud over the body from the feet to the
 * neck, showing the shape beneath (toes, knees, hands folded on the chest,
 * shoulders); the face uncovered and crowned, the head on a folded cloth.
 * The body lies along x, head toward +x, face up.
 */
function shroudedBody() {
  const g = new THREE.Group();
  const linen = new THREE.MeshStandardMaterial({ color: 0xb4aa95, roughness: 1, side: THREE.DoubleSide });
  // [x, half-width, height above the bed]
  const K = [
    [-0.92, 0.02, 0.02], [-0.88, 0.08, 0.2], [-0.84, 0.095, 0.23], [-0.78, 0.1, 0.15], [-0.7, 0.11, 0.115],
    [-0.5, 0.14, 0.13], [-0.36, 0.155, 0.175], [-0.26, 0.16, 0.16], [-0.1, 0.19, 0.165], [0.06, 0.215, 0.18], [0.18, 0.195, 0.175],
    [0.3, 0.2, 0.21], [0.42, 0.22, 0.24], [0.52, 0.235, 0.245], [0.6, 0.245, 0.2], [0.67, 0.2, 0.13], [0.73, 0.07, 0.08],
  ];
  const at = (x) => {
    let i = 0;
    while (i < K.length - 2 && x > K[i + 1][0]) i++;
    const [x0, w0, h0] = K[i], [x1, w1, h1] = K[i + 1];
    const t = (1 - Math.cos(Math.PI * Math.min(Math.max((x - x0) / (x1 - x0), 0), 1))) / 2;
    return [w0 + (w1 - w0) * t, h0 + (h1 - h0) * t];
  };
  const N = 64, M = 28, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const x = K[0][0] + (K.at(-1)[0] - K[0][0]) * (i / N);
    const [w, hh] = at(x);
    for (let j = 0; j <= M; j++) {
      const th = Math.PI * (j / M), s = Math.sin(th);
      const flare = 1 + 0.4 * Math.pow(1 - s, 3); // the cloth spreads where it meets the logs
      const across = Math.cos(th);
      let y = hh * Math.pow(s, 0.7);
      y += 0.045 * Math.exp(-Math.pow((x - 0.3) / 0.07, 2)) * Math.exp(-Math.pow(across * 3.5, 2)); // hands folded on the breast
      y += 0.012 * Math.sin(x * 21 + across * 4) * s + 0.006 * Math.sin(x * 57 - across * 9) * s; // folds of the linen
      const z = w * across * flare + 0.012 * Math.sin(x * 17 + th * 5) * (1 - s * 0.5);
      // two legs under the cloth: a soft furrow between them below the hips
      if (x < 0) y -= 0.035 * Math.exp(-Math.pow(across * 6, 2)) * Math.min(1, -x * 4);
      if (x < -0.8) y -= 0.05 * Math.exp(-Math.pow(across * 7, 2)); // the two feet
      pos.push(x, BED + y, z);
    }
  }
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j, b = a + M + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, linen));

  // a folded cloth under the head
  const pillow = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.26, 4, 12), linen);
  pillow.rotation.x = Math.PI / 2;
  pillow.scale.set(1.4, 1, 0.7);
  pillow.position.set(0.86, BED + 0.04, 0);
  g.add(pillow);

  // the face, turned up; the hair beneath; a wreath for the dead
  const skin = new THREE.MeshStandardMaterial({ color: 0xb7a48c, roughness: 0.75 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 18), skin);
  head.scale.set(1.18, 0.88, 0.84);
  head.position.copy(ER_HEAD);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.017, 0.045, 8), skin);
  nose.position.set(ER_HEAD.x - 0.03, ER_HEAD.y + 0.085, 0);
  const brow = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), skin);
  brow.scale.set(0.8, 0.5, 1.3);
  brow.position.set(ER_HEAD.x + 0.02, ER_HEAD.y + 0.06, 0);
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x2a1f17, roughness: 0.9 });
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), hairMat);
  hair.scale.set(1.12, 0.86, 0.88);
  hair.position.set(ER_HEAD.x + 0.03, ER_HEAD.y - 0.018, 0);
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), hairMat);
  beard.scale.set(0.9, 0.7, 1.2);
  beard.position.set(ER_HEAD.x - 0.085, ER_HEAD.y + 0.02, 0);
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.013, 6, 28), new THREE.MeshStandardMaterial({ color: 0x3d4a24, roughness: 0.9 }));
  wreath.rotation.y = Math.PI / 2;
  wreath.rotation.z = 0.35;
  wreath.position.set(ER_HEAD.x + 0.035, ER_HEAD.y + 0.01, 0);
  g.add(head, nose, brow, hair, beard, wreath);
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
