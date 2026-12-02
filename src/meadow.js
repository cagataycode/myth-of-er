// II: the meadow of judgement (614c–615a). Two chasms in the earth; two holes
// in a low ceiling of cloud with daylight falling through; judges of stone
// between them; souls as small clay idols walking, sinking, rising, resting.
import * as THREE from "three";
import { PALETTE, brazier, figurines, glowSprite, makeSky, seatedFigure, stone } from "./common.js";
import { fbm, rand, ramp } from "./util.js";

const Z = -12;
const CEILING = 22;
export const OPENINGS = {
  earthLeft: new THREE.Vector3(-5, 0, Z),        // the unjust go down here
  earthRight: new THREE.Vector3(5, 0, Z),        // souls return from below
  skyLeft: new THREE.Vector3(-5, CEILING, Z),    // souls return from above
  skyRight: new THREE.Vector3(5, CEILING, Z),    // the just go up here
};
export const JUDGES = new THREE.Vector3(0, 0, -8.5);

export function createMeadow() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x2a1f18, 0.02);
  scene.add(makeSky({ night: [0x1d1612, 0x4a3020] }).mesh);
  scene.add(new THREE.HemisphereLight(0x8a7458, 0x1a120c, 0.36));
  // the grey light from the cloud overhead: soft shadows under everything
  const overcast = new THREE.DirectionalLight(0xd9c6a6, 0.85);
  overcast.position.set(-9, 32, 16);
  overcast.target.position.set(0, 0, -3);
  overcast.castShadow = true;
  overcast.shadow.mapSize.set(2048, 2048);
  overcast.shadow.bias = -0.0006;
  overcast.shadow.normalBias = 0.02;
  Object.assign(overcast.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 5, far: 90 });
  scene.add(overcast, overcast.target);

  // ---------- ground, dry grass, stones ----------
  const groundGeo = new THREE.PlaneGeometry(400, 400, 120, 120);
  groundGeo.rotateX(-Math.PI / 2);
  const gp = groundGeo.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), z = gp.getZ(i);
    gp.setY(i, fbm(x * 0.02, 0.7, z * 0.02) * 10 * ramp(Math.hypot(x, z + 6), 26, 120) + fbm(x * 0.4, 1, z * 0.4) * 0.08);
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, stone(0x3b3022));
  ground.receiveShadow = true;
  scene.add(ground);

  const blades = 5000;
  const grass = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.025, 0.4, 3).translate(0, 0.2, 0),
    new THREE.MeshStandardMaterial({ color: 0x6a6238, roughness: 1 }), blades);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), v = new THREE.Vector3();
  let placed = 0;
  for (let i = 0; i < blades; i++) {
    const x = (rand(i) - 0.5) * 54, z = (rand(i + 0.3) - 0.5) * 44 - 2;
    if (Math.hypot(x - OPENINGS.earthLeft.x, z - Z) < 3.6 || Math.hypot(x - OPENINGS.earthRight.x, z - Z) < 3.6) continue;
    e.set((rand(i + 1) - 0.5) * 0.6, rand(i + 2) * 6, (rand(i + 3) - 0.5) * 0.6);
    grass.setMatrixAt(placed++, m.compose(v.set(x, 0, z), q.setFromEuler(e), sc.setScalar(0.5 + rand(i + 4))));
  }
  grass.count = placed;
  scene.add(grass);

  const rockMat = stone(0x5a5044);
  const rock = (x, y, z, s, seed) => {
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat);
    r.position.set(x, y, z);
    r.rotation.set(rand(seed) * 3, rand(seed + 1) * 3, rand(seed + 2) * 3);
    r.scale.y = 0.7;
    r.castShadow = r.receiveShadow = true;
    scene.add(r);
  };
  for (let i = 0; i < 40; i++) {
    const a = rand(i + 50) * Math.PI * 2, rr = 10 + rand(i + 51) * 30;
    rock(Math.cos(a) * rr, 0.1, Math.sin(a) * rr - 4, 0.3 + rand(i + 52) * 0.9, i);
  }

  // ---------- chasms in the earth ----------
  for (const [key, glow] of [["earthLeft", 0x7a2412], ["earthRight", 0x6a5034]]) {
    const o = OPENINGS[key];
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 1.6, 9, 20, 4, true),
      new THREE.MeshStandardMaterial({ color: 0x241c16, roughness: 1, side: THREE.BackSide, flatShading: true }),
    );
    shaft.position.set(o.x, -4.5, o.z);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(1.7, 20), new THREE.MeshBasicMaterial({ color: 0x050302 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(o.x, -8.9, o.z);
    const deep = glowSprite(glow, 5, 0.9);
    deep.position.set(o.x, -7, o.z);
    scene.add(shaft, floor, deep);
    for (let k = 0; k < 14; k++) { // a ring of rough stones round the mouth
      const a = (k / 14) * Math.PI * 2;
      rock(o.x + Math.cos(a) * 2.9, 0.15, o.z + Math.sin(a) * 2.9, 0.5 + rand(k + o.x) * 0.4, k * 7 + o.x);
    }
  }

  // ---------- a low ceiling of cloud with two holes; daylight falls through ----------
  const holes = [OPENINGS.skyLeft, OPENINGS.skyRight];
  const cloud = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500, 1, 1),
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide, transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uHoles: { value: holes.map((h) => new THREE.Vector2(h.x, h.z)) } },
      vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
        uniform float uTime; uniform vec2 uHoles[2]; varying vec3 vW;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
        float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a * n(p); p *= 2.03; a *= 0.5; } return s; }
        void main(){
          vec2 p = vW.xz * 0.045 + vec2(uTime * 0.01, uTime * 0.004);
          float c = fbm(p);
          float d = min(length(vW.xz - uHoles[0]), length(vW.xz - uHoles[1]));
          float hole = smoothstep(2.4 + c * 1.4, 3.6 + c * 1.4, d);
          if (hole < 0.02) discard;
          float lit = exp(-max(d - 2.5, 0.0) * 0.18);
          vec3 col = mix(vec3(0.10, 0.08, 0.07), vec3(0.32, 0.26, 0.2), c) + vec3(0.9, 0.75, 0.55) * lit * 0.6;
          float far = smoothstep(260.0, 120.0, length(vW.xz));
          gl_FragColor = vec4(col, hole * far * 0.97);
        }`,
    }),
  );
  cloud.rotation.x = Math.PI / 2;
  cloud.position.y = CEILING;
  scene.add(cloud);

  for (const o of holes) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 4.4, CEILING, 32, 1, true),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `varying vec3 vN, vV; varying float vY;
          void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vY = position.y; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `varying vec3 vN, vV; varying float vY;
          void main(){ float f = pow(abs(dot(vN, vV)), 2.5); float fall = smoothstep(-11.0, 11.0, vY);
            gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * f * (0.08 + 0.32 * fall), 1.0); }`,
      }),
    );
    beam.position.set(o.x, CEILING / 2, o.z);
    scene.add(beam);
    const sun = new THREE.SpotLight(0xffe1b0, 900, 40, 0.24, 0.6, 1.3);
    sun.position.set(o.x, CEILING + 2, o.z);
    sun.target.position.set(o.x, 0, o.z + 1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(512, 512);
    scene.add(sun, sun.target);
  }

  // ---------- judges of stone ----------
  const daisMat = stone(0x6d6253);
  [[3.2, 0.5], [2.6, 0.95]].forEach(([r, y]) => {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.15, 0.45, 9), daisMat);
    step.position.set(JUDGES.x, y - 0.22, JUDGES.z);
    step.castShadow = step.receiveShadow = true;
    scene.add(step);
  });
  const judgeMat = new THREE.MeshStandardMaterial({ color: 0x9a8f7c, roughness: 0.9 });
  const judgeThrone = stone(0x7a6f5f);
  [-1.75, 0, 1.75].forEach((x, i) => {
    const judge = seatedFigure(i === 1 ? 2.9 : 2.6, judgeMat, {
      polos: i === 1, plinth: false, throneMat: judgeThrone, hands: [[-0.15, 0.59, 0.24], [0.15, 0.59, 0.24]],
    });
    judge.position.set(JUDGES.x + x, 0.95, JUDGES.z - 0.55 + Math.abs(x) * 0.15);
    judge.rotation.y = -x * 0.2;
    scene.add(judge);
  });

  // ---------- souls: four processions of clay idols ----------
  // each way is walked on the ground and then taken straight up or down
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const Q = (a, b, c) => new THREE.QuadraticBezierCurve3(a, b, c);
  const route = (...parts) => { const c = new THREE.CurvePath(); parts.forEach((p) => c.add(p)); return c; };
  const J = JUDGES.clone().add(v3(0, 0, 3.2));
  const streams = [
    // [path, colour, speed, mode]
    // the just: to the right, and lifted up into the sky (614c)
    [route(Q(J, v3(2.6, 0, -4.2), v3(3.4, 0, -7.2)), Q(v3(3.4, 0, -7.2), v3(4.2, 12, -8), v3(5, CEILING + 1, Z))), PALETTE.bone, 0.035, "rise"],
    // the unjust: to the left, and down into the earth
    [route(Q(J, v3(-3.5, 0, -4.6), v3(-5, 0, -9.2)), Q(v3(-5, 0, -9.2), v3(-5, -0.4, Z), v3(-5, -6, Z))), 0x4a2a1c, 0.035, "sink"],
    // from the earth, dusty: up out of the chasm and away to camp
    [route(Q(v3(5, -6, Z), v3(5, 0.2, Z), v3(5.6, 0, -9.2)), Q(v3(5.6, 0, -9.2), v3(8, 0, -3), v3(10, 0, 5))), 0x7a6650, 0.03, "walk"],
    // from the sky, clean: let down out of the light and away to camp
    [route(Q(v3(-5, CEILING + 1, Z), v3(-4.2, 12, -8), v3(-3.4, 0, -7.2)), Q(v3(-3.4, 0, -7.2), v3(-7, 0, -3), v3(-10, 0, 5))), 0xf0e6d2, 0.03, "descend"],
  ];
  const PER = 46;
  const procession = figurines(streams.length * PER, 0xffffff, 1.15);
  const col = new THREE.Color();
  streams.forEach(([, c], k) => {
    for (let i = 0; i < PER; i++) procession.setColorAt(k * PER + i, col.set(c).multiplyScalar(0.85 + 0.3 * rand(k * 100 + i)));
  });
  scene.add(procession);

  // ---------- they camp in the meadow and talk (615a) ----------
  const fires = [[-9, 2], [-3.5, 5], [3, 3.5], [9, 1], [0, 9], [-7, 9]].map(([x, z], i) => {
    const b = brazier({ height: 0.25, power: 9, shadows: i === 2 });
    b.position.set(x, 0, z);
    scene.add(b);
    return b;
  });
  const camp = figurines(fires.length * 16, 0xffffff, 1.15, { pose: "seated" });
  fires.forEach((f, fi) => {
    for (let j = 0; j < 16; j++) {
      const i = fi * 16 + j;
      const a = (j / 16) * Math.PI * 2 + rand(i) * 0.3, rr = 1.5 + rand(i + 0.5) * 0.7;
      const x = f.position.x + Math.cos(a) * rr, z = f.position.z + Math.sin(a) * rr;
      m.compose(v.set(x, 0, z), q.setFromEuler(e.set(0, Math.atan2(f.position.x - x, f.position.z - z), 0)), sc.setScalar(0.9 + rand(i + 1) * 0.25));
      camp.setMatrixAt(i, m);
      camp.setColorAt(i, col.set(rand(i + 2) < 0.5 ? 0xf0e6d2 : 0x7a6650));
    }
  });
  scene.add(camp);

  const P = new THREE.Vector3(), T = new THREE.Vector3();
  let time = 0;
  return {
    scene,
    update(dt) {
      time += dt;
      cloud.material.uniforms.uTime.value = time;
      fires.forEach((f) => f.userData.tick(time));
      streams.forEach(([path, , speed, mode], k) => {
        for (let i = 0; i < PER; i++) {
          const u = (rand(k * 100 + i) + time * speed) % 1;
          path.getPoint(u, P);
          path.getTangent(u, T);
          // face the way they walk; when carried straight up or down, keep the last heading
          const flat = Math.hypot(T.x, T.z);
          const heading = flat > 0.25 ? Math.atan2(T.x, T.z) : mode === "rise" || mode === "sink" ? Math.PI : 0.6 * Math.sign(P.x || 1);
          const lane = (rand(k * 100 + i + 0.5) - 0.5) * 1.6;
          P.x += lane * Math.cos(heading);
          P.z -= lane * Math.sin(heading);
          if (mode === "walk" || mode === "descend") P.y = Math.max(P.y, 0);
          const onGround = P.y < 0.05 && P.y > -0.05;
          const bob = onGround ? Math.abs(Math.sin(time * 4 + i)) * 0.05 : 0;
          const shrink = mode === "sink" ? 1 - ramp(-P.y, 3, 6) : mode === "rise" ? 1 - ramp(P.y, CEILING - 4, CEILING) : 1;
          m.compose(v.set(P.x, P.y + bob, P.z), q.setFromEuler(e.set(0, heading, 0)), sc.setScalar(Math.max(shrink, 0.001)));
          procession.setMatrixAt(k * PER + i, m);
        }
      });
      procession.instanceMatrix.needsUpdate = true;
    },
  };
}
