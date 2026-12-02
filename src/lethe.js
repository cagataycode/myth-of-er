// V: the Plain of Forgetfulness and the River of Unmindfulness (621a–b). A
// march through terrible, stifling heat across ground where nothing grows; at
// evening a camp by a narrow river; each soul kneels to drink a measure from
// its hands, the water running through its fingers; at midnight thunder, and
// they are carried up to their births like shooting stars.
import * as THREE from "three";
import { figurines, glowPoints, glowSprite, makeSky, makeStars } from "./common.js";
import { fbm, rand, ramp } from "./util.js";

export const RIVER_Z = -14;
export const THUNDER_P = 0.885;
const RIVER_W = 3.4;
const ARRIVE = { from: 0.776, to: 0.822, distance: 70 };
const DRINK = { from: 0.828, to: 0.862 };

/** How hot the plain is at p: full in the march, gone by nightfall. */
export const heatAt = (p) => 1 - ramp(p, 0.812, 0.874);

export function createLethe() {
  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(0x0d0a08, 0.012);
  scene.fog = fog;
  // "dawn" colours are used here for the burning day
  const sky = makeSky({ night: [0x030205, 0x120c08], dawn: [0x6a3c1c, 0xd8954e], radius: 480 });
  scene.add(sky.mesh);
  const stars = makeStars(2400);
  scene.add(stars);
  const hemi = new THREE.HemisphereLight(0x3b3550, 0x120a06, 0.35);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffd2a0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 10, far: 260 });
  scene.add(sun, sun.target);
  const sunDisc = glowSprite(0xfff0d0, 60, 1.6);
  scene.add(sunDisc);
  const flash = new THREE.DirectionalLight(0xdfe6ff, 0);
  flash.position.set(20, 60, -80);
  scene.add(flash);

  // a barren plain: nothing grows here; baked and cracked
  const groundGeo = new THREE.PlaneGeometry(700, 700, 180, 180);
  groundGeo.rotateX(-Math.PI / 2);
  const gp = groundGeo.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), z = gp.getZ(i), d = Math.abs(z - RIVER_Z);
    const bank = ramp(d, RIVER_W / 2 - 0.2, RIVER_W / 2 + 2.6);
    const far = fbm(x * 0.006, 5, z * 0.006) * 18 * ramp(d, 70, 220);
    gp.setY(i, (fbm(x * 0.03, 3.3, z * 0.03) * 0.5 + far) * bank - (1 - bank) * 0.7);
  }
  groundGeo.computeVertexNormals();
  const cracks = crackTexture();
  cracks.wrapS = cracks.wrapT = THREE.RepeatWrapping;
  cracks.repeat.set(90, 90);
  const ground = new THREE.Mesh(groundGeo, new THREE.MeshStandardMaterial({ color: 0x8a6440, map: cracks, roughness: 1 }));
  ground.receiveShadow = true;
  scene.add(ground);

  // dust carried on the hot wind
  const DUST = 1500;
  const dustGeo = new THREE.BufferGeometry();
  const dustBase = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) dustBase.set([(rand(i) - 0.5) * 160, rand(i + 0.3) * 7, (rand(i + 0.6) - 0.5) * 160 + 30], i * 3);
  dustGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(DUST * 3), 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xc89a68, size: 0.09, transparent: true, opacity: 0.55, depthWrite: false }));
  dust.frustumCulled = false;
  scene.add(dust);

  // the river: narrow, quick and dark, catching the sky; it flows, and nothing holds it
  const riverUniforms = { uTime: { value: 0 }, uFlash: { value: 0 }, uSky: { value: new THREE.Color() } };
  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(800, RIVER_W, 400, 1),
    new THREE.ShaderMaterial({
      uniforms: riverUniforms,
      vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
        uniform float uTime, uFlash; uniform vec3 uSky; varying vec3 vW;
        void main(){
          float x = vW.x * 0.9 - uTime * 2.4, z = vW.z * 3.0;
          float r = sin(x + sin(z * 1.3 + uTime * 0.7) * 1.2) * sin(x * 0.61 - z * 0.8 + uTime * 0.5);
          float glint = smoothstep(0.7, 1.0, r);
          float edge = smoothstep(${(RIVER_W / 2).toFixed(2)}, ${(RIVER_W / 2 - 0.5).toFixed(2)}, abs(vW.z - ${RIVER_Z.toFixed(1)}));
          vec3 col = vec3(0.01, 0.013, 0.02) + uSky * (0.35 + 0.9 * glint);
          col += vec3(0.7, 0.75, 0.9) * uFlash * (0.3 + glint);
          gl_FragColor = vec4(mix(col * 0.5, col, edge), 1.0);
        }`,
    }),
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -0.32, RIVER_Z);
  scene.add(river);

  // the souls: clay idols, as in the meadow and before the Fates
  const N = 900;
  const souls = figurines(N, 0xffffff, 1.15);
  const base = new Float32Array(N * 3), tilt = new Float32Array(N * 2), delay = new Float32Array(N), front = new Uint8Array(N);
  const tint = [];
  for (let i = 0; i < N; i++) {
    let x = (rand(i) - 0.5) * 70, z = RIVER_Z + RIVER_W / 2 + 1 + rand(i + 0.4) * 24;
    if (i < 110) { // the front row, at the water's edge
      x = (i / 110 - 0.5) * 66 + (rand(i + 0.1) - 0.5) * 0.4;
      z = RIVER_Z + RIVER_W / 2 + 0.55 + rand(i + 0.2) * 0.25;
      front[i] = 1;
    }
    if (Math.hypot(x - 1.6, z - (RIVER_Z + 9)) < 1.2) x += 2.5; // leave Er room
    base.set([x, 0, z], i * 3);
    tilt.set([(rand(i + 0.6) - 0.5) * 0.9, (rand(i + 0.8) - 0.5) * 0.9], i * 2);
    delay[i] = rand(i + 0.9) * 0.028;
    tint.push(new THREE.Color(rand(i + 0.5) < 0.5 ? 0xf0e6d2 : 0x7a6650).multiplyScalar(0.85 + 0.3 * rand(i + 2)));
  }
  scene.add(souls);

  // water running through their fingers
  const DROPS = 110 * 4;
  const drops = glowPoints(DROPS, { size: 0.07 });
  scene.add(drops);

  // Er, who is not allowed to drink, stands apart and watches
  const erFig = figurines(1, 0xfff4e0, 1.15);
  erFig.setMatrixAt(0, new THREE.Matrix4().compose(new THREE.Vector3(1.6, 0, RIVER_Z + 9), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI * 0.95, 0)), new THREE.Vector3(1, 1, 1)));
  scene.add(erFig);
  const er = glowSprite(0xfff1d8, 0.7, 1.1);
  er.position.set(1.6, 1.55, RIVER_Z + 9);
  scene.add(er);

  // at midnight: the souls as stars, shooting up to their births
  const stars2 = glowPoints(N, { size: 0.3 });
  scene.add(stars2);
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 6), 3));
  trailGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(N * 6), 3));
  const trails = new THREE.LineSegments(trailGeo, new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  trails.frustumCulled = false;
  scene.add(trails);

  const hot = new THREE.Color(0xb98352), night = new THREE.Color(0x0d0a08), dusk = new THREE.Color(0x5a2c18);
  const skyHot = new THREE.Color(0.5, 0.34, 0.2), skyNight = new THREE.Color(0.03, 0.04, 0.07);
  const grey = new THREE.Color(0x4a4540);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Color();
  const sunDir = new THREE.Vector3();

  let time = 0;
  return {
    scene,
    er: er.position,
    update(dt, p) {
      time += dt;
      riverUniforms.uTime.value = time;

      // the day burns down to evening, then night
      const heat = heatAt(p);
      const elev = 0.55 - 0.62 * ramp(p, 0.776, 0.868);
      sunDir.set(0.45, elev, -1).normalize();
      sky.uniforms.uDawn.value = heat;
      sky.uniforms.uSunDir.value.copy(sunDir);
      sun.position.copy(sunDir).multiplyScalar(120).add(new THREE.Vector3(0, 0, 10));
      sun.target.position.set(0, 0, 10);
      sun.intensity = 3.2 * heat;
      sun.color.setHSL(0.08, 0.7, 0.62 + 0.2 * ramp(elev, 0, 0.5));
      sunDisc.position.copy(sunDir).multiplyScalar(440);
      sunDisc.material.opacity = heat;
      hemi.intensity = 0.5 + 0.75 * heat;
      hemi.color.setRGB(0.23 + 0.6 * heat, 0.21 + 0.35 * heat, 0.31 + 0.1 * heat);
      fog.color.copy(night).lerp(dusk, ramp(heat, 0, 0.4)).lerp(hot, ramp(heat, 0.4, 1));
      fog.density = 0.012 + 0.008 * heat;
      stars.material.opacity = ramp(p, 0.862, 0.878);
      riverUniforms.uSky.value.copy(skyNight).lerp(skyHot, heat);

      // dust drifts on the wind while it is hot
      const dpos = dustGeo.attributes.position.array;
      for (let i = 0; i < DUST; i++) {
        const x = ((dustBase[i * 3] + time * (2 + rand(i) * 2) + 80) % 160) - 80;
        dpos.set([x, dustBase[i * 3 + 1] + Math.sin(time * 0.7 + i) * 0.3, dustBase[i * 3 + 2]], i * 3);
      }
      dustGeo.attributes.position.needsUpdate = true;
      dust.material.opacity = 0.55 * heat;
      dust.visible = heat > 0.01;

      // thunder: a double flash around THUNDER_P
      const f1 = ramp(p, THUNDER_P - 0.001, THUNDER_P) * (1 - ramp(p, THUNDER_P + 0.001, THUNDER_P + 0.004));
      const f2 = ramp(p, THUNDER_P + 0.004, THUNDER_P + 0.005) * (1 - ramp(p, THUNDER_P + 0.006, THUNDER_P + 0.01));
      const fl = Math.max(f1, f2 * 0.7);
      flash.intensity = 8 * fl;
      riverUniforms.uFlash.value = fl;

      // the march in, the camp, the drinking, the forgetting
      const off = ARRIVE.distance * (1 - ramp(p, ARRIVE.from, ARRIVE.to));
      const marching = p < ARRIVE.to;
      const forget = ramp(p, DRINK.from + 0.008, DRINK.to);
      const risen = p >= THUNDER_P;
      const dp = drops.geometry.attributes.position.array, dc = drops.geometry.attributes.color.array;
      for (let i = 0; i < N; i++) {
        const x = base[i * 3], z = base[i * 3 + 2] + off;
        let y = 0, yaw = Math.PI, pitch = 0, sy = 1;
        if (marching) y = Math.abs(Math.sin(time * 4 + i)) * 0.06;
        else yaw = Math.PI + (rand(i + 3) - 0.5) * 0.8;
        // each kneels in turn to drink a measure
        const kneel = front[i] ? ramp(p, DRINK.from + rand(i + 4) * 0.008, DRINK.from + 0.004 + rand(i + 4) * 0.008) : 0;
        if (kneel > 0) { yaw = Math.PI; pitch = 0.55 * kneel; sy = 1 - 0.38 * kneel; }
        m.compose(v.set(x, y, z), q.setFromEuler(e.set(pitch, yaw, 0, "YXZ")), sc.set(1, sy, 1));
        souls.setMatrixAt(i, m);
        // those not saved by wisdom drink more; whoever drinks forgets, and goes grey
        c.copy(tint[i]).lerp(grey, forget * (0.55 + 0.4 * rand(i + 5)));
        souls.setColorAt(i, c);
        if (i < 110) {
          for (let k = 0; k < 4; k++) {
            const t = (time * 1.4 + rand(i * 4 + k) ) % 1;
            const pour = kneel * (1 - ramp(p, DRINK.to - 0.004, DRINK.to + 0.004));
            dp.set([x + (rand(i + k) - 0.5) * 0.18, 0.5 - t * 0.85, z - 0.38 - t * 0.12], (i * 4 + k) * 3);
            const b = pour * (1 - t) * 1.4;
            dc.set([b * 0.7, b * 0.85, b * 1.1], (i * 4 + k) * 3);
          }
        }
      }
      souls.instanceMatrix.needsUpdate = true;
      souls.instanceColor.needsUpdate = true;
      souls.visible = !risen;
      drops.geometry.attributes.position.needsUpdate = true;
      drops.geometry.attributes.color.needsUpdate = true;
      drops.visible = p > DRINK.from && p < DRINK.to + 0.006;

      // at midnight they shoot up to their births
      const pos = stars2.geometry.attributes.position.array, col = stars2.geometry.attributes.color.array;
      const tp = trailGeo.attributes.position.array, tc = trailGeo.attributes.color.array;
      for (let i = 0; i < N; i++) {
        const rise = Math.max(0, p - THUNDER_P - 0.004 - delay[i]) * 60; // 0 .. ~2
        const h = rise * rise * 55;
        const x = base[i * 3] + tilt[i * 2] * h * 0.6;
        const y = base[i * 3 + 1] + 0.7 + h;
        const z = base[i * 3 + 2] + tilt[i * 2 + 1] * h * 0.6 - h * 0.35;
        pos.set([x, y, z], i * 3);
        const b = 0.45 * (1 + 1.5 * Math.min(rise * 3, 1));
        const warm = rand(i + 0.1) < 0.5;
        col.set(warm ? [b * 0.9, b * 0.75, b * 0.55] : [b, b, b * 0.95], i * 3);
        const len = Math.min(rise * 6, 6);
        tp.set([x, y, z, x - tilt[i * 2] * len * 0.6, y - len, z - (tilt[i * 2 + 1] * 0.6 - 0.35) * len], i * 6);
        const tb = rise > 0 ? 0.9 : 0;
        tc.set([tb, tb * 0.9, tb * 0.8, 0, 0, 0], i * 6);
      }
      stars2.geometry.attributes.position.needsUpdate = true;
      stars2.geometry.attributes.color.needsUpdate = true;
      trailGeo.attributes.position.needsUpdate = true;
      trailGeo.attributes.color.needsUpdate = true;
      stars2.visible = trails.visible = risen;
      er.material.opacity = 1 - ramp(p, 0.915, 0.93);
    },
    flashLevel(p) {
      return ramp(p, THUNDER_P - 0.001, THUNDER_P) * (1 - ramp(p, THUNDER_P + 0.001, THUNDER_P + 0.004));
    },
  };
}

/** Baked mud: pale plates and dark cracks between them, tileable. */
function crackTexture(size = 256, cells = 34) {
  const pts = [];
  for (let i = 0; i < cells; i++) pts.push([rand(i * 1.7) * size, rand(i * 2.9 + 1) * size]);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let d1 = 1e9, d2 = 1e9;
      for (const [px, py] of pts) {
        let dx = Math.abs(x - px), dy = Math.abs(y - py);
        dx = Math.min(dx, size - dx); dy = Math.min(dy, size - dy); // wrap, so it tiles
        const d = dx * dx + dy * dy;
        if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
      }
      const edge = Math.sqrt(d2) - Math.sqrt(d1);
      const k = edge < 1.4 ? 0.28 : 0.86 + 0.14 * rand(x * 0.37 + y * 1.3);
      const o = (y * size + x) * 4;
      img.data[o] = 255 * k; img.data[o + 1] = 245 * k; img.data[o + 2] = 230 * k; img.data[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
