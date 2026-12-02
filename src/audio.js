// Procedural score with Web Audio, mixed by scroll progress. No audio files.
import { SIREN_NOTES } from "./cosmos.js";
import { THUNDER_P } from "./lethe.js";
import { clamp, ramp } from "./util.js";

export function createAudio() {
  let ctx = null, master = null, L = null, on = false, lastP = 0;

  const gain = (v = 0) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const osc = (type, f, detune = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = detune; o.start(); return o; };
  const filt = (type, f, q = 0.7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  function noiseBuf(sec = 3) {
    const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function verbBuf(sec, decay) {
    const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return b;
  }
  const loopNoise = () => { const s = ctx.createBufferSource(); s.buffer = L.noise; s.loop = true; s.start(); return s; };

  function build() {
    ctx = new AudioContext();
    master = gain(0);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3;
    L = {};
    L.duck = gain(1); // lowered while the narrator speaks
    master.connect(L.duck).connect(comp).connect(ctx.destination);
    L.noise = noiseBuf();
    const verb = ctx.createConvolver();
    verb.buffer = verbBuf(7, 3);
    verb.connect(gain(0.8)).connect(master);
    L.verb = verb;
    const send = (node, dry = 1) => { node.connect(verb); if (dry) node.connect(master); };

    // wind over the plains
    L.windBand = filt("bandpass", 350, 1.2);
    L.wind = gain();
    loopNoise().connect(L.windBand).connect(L.wind);
    send(L.wind);

    // earth: a low, mournful drone
    L.earth = gain();
    const ef = filt("lowpass", 240);
    for (const [f, d] of [[49, 0], [73.5, 4], [98, -3]]) osc("sawtooth", f, d).connect(ef);
    ef.connect(L.earth);
    send(L.earth);

    // meadow: a soft open chord that breathes
    L.meadow = gain();
    [[220, 0.09], [330, 0.13], [440, 0.07], [495, 0.11]].forEach(([f, r]) => {
      const g = gain(0.2), lfo = osc("sine", r), d = gain(0.15);
      lfo.connect(d).connect(g.gain);
      osc("sine", f).connect(g).connect(L.meadow);
    });
    send(L.meadow);

    // the column: a high, pure shimmer
    L.column = gain();
    for (const f of [1320, 1980, 2640]) osc("sine", f, (Math.random() - 0.5) * 10).connect(gain(0.3)).connect(L.column);
    send(L.column, 0);

    // the Sirens: eight voices, one note each, gently vibrating; one harmony
    L.sirens = SIREN_NOTES.map((f, i) => {
      const g = gain(0);
      const o = osc(i < 2 ? "triangle" : "sine", f);
      const vib = osc("sine", 4.5 + i * 0.3), depth = gain(f * 0.004);
      vib.connect(depth).connect(o.frequency);
      o.connect(g);
      send(g);
      return g;
    });
    // the turning of the spindle: a deep slow hum
    L.hum = gain();
    const hum = osc("sine", 36);
    const humLfo = osc("sine", 0.08), humDepth = gain(0.5);
    const humAmp = gain(0.5);
    humLfo.connect(humDepth).connect(humAmp.gain);
    hum.connect(humAmp).connect(L.hum);
    L.hum.connect(master);

    // the Fates, singing with the Sirens (617c): three sung vowels on the Sirens' chord
    L.fates = gain();
    for (const [f, a, b] of [[220, 700, 1150], [330, 600, 1000], [165, 750, 1200]]) {
      const v = osc("sawtooth", f, (Math.random() - 0.5) * 6);
      const vib = osc("sine", 5 + Math.random()), depth = gain(f * 0.006);
      vib.connect(depth).connect(v.frequency);
      const f1 = filt("bandpass", a, 9), f2 = filt("bandpass", b, 11), g = gain(0.5);
      v.connect(f1).connect(g); v.connect(f2).connect(g);
      g.connect(L.fates);
    }
    send(L.fates);

    // the choice: a low, grave pedal
    L.choice = gain();
    const cf = filt("lowpass", 300);
    for (const f of [55, 82.5]) osc("triangle", f).connect(cf);
    cf.connect(L.choice);
    send(L.choice);

    // the river: a narrow, quick stream, babbling
    L.river = gain();
    const babble = filt("bandpass", 900, 1.4);
    const bLfo = osc("sine", 0.7), bDepth = gain(380);
    bLfo.connect(bDepth).connect(babble.frequency);
    loopNoise().connect(babble).connect(L.river);
    loopNoise().connect(filt("lowpass", 300)).connect(gain(0.5)).connect(L.river);
    send(L.river);
  }

  function thunder() {
    const t = ctx.currentTime;
    const crack = ctx.createBufferSource(); crack.buffer = L.noise;
    const cg = gain(0); cg.gain.setValueAtTime(0.9, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    crack.connect(filt("highpass", 900)).connect(cg); cg.connect(master); cg.connect(L.verb);
    crack.start(t, 0, 0.5);
    const rumble = ctx.createBufferSource(); rumble.buffer = L.noise; rumble.loop = true;
    const rg = gain(0); rg.gain.setValueAtTime(0, t); rg.gain.linearRampToValueAtTime(1.3, t + 0.15);
    rg.gain.exponentialRampToValueAtTime(0.001, t + 5.5);
    rumble.connect(filt("lowpass", 160)).connect(rg); rg.connect(master); rg.connect(L.verb);
    rumble.start(t); rumble.stop(t + 6);
    // then the souls rising: a few upward sweeps
    for (let k = 0; k < 5; k++) {
      const s = ctx.createBufferSource(); s.buffer = L.noise; s.loop = true;
      const bp = filt("bandpass", 200, 6), g = gain(0);
      const t0 = t + 0.8 + k * 0.45 + Math.random() * 0.3;
      bp.frequency.setValueAtTime(220, t0); bp.frequency.exponentialRampToValueAtTime(4200, t0 + 2.2);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.18, t0 + 0.4); g.gain.linearRampToValueAtTime(0, t0 + 2.3);
      s.connect(bp).connect(g); g.connect(L.verb); g.connect(master);
      s.start(t0); s.stop(t0 + 2.5);
    }
  }

  function lotsFall() {
    const t0 = ctx.currentTime;
    for (let k = 0; k < 26; k++) {
      const t = t0 + 0.25 + Math.random() * 1.4;
      const s = ctx.createBufferSource(); s.buffer = L.noise;
      const bp = filt("bandpass", 1800 + Math.random() * 2200, 8), g = gain(0);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      s.connect(bp).connect(g); g.connect(master); g.connect(L.verb);
      s.start(t, Math.random() * 2, 0.1);
    }
  }

  const set = (param, v, tc = 0.35) => param.setTargetAtTime(v, ctx.currentTime, tc);

  return {
    get on() { return on; },
    duck(down) { if (ctx) set(L.duck.gain, down ? 0.45 : 1, 0.5); },
    async toggle(force) {
      const want = force ?? !on;
      if (want && !ctx) build();
      if (!ctx) return on;
      if (want) await ctx.resume();
      on = want;
      set(master.gain, on ? 0.8 : 0, 0.6);
      return on;
    },
    update(p) {
      if (!ctx || !on) { lastP = p; return; }
      const band = (a, b, c, d) => ramp(p, a, b) * (1 - ramp(p, c, d));

      set(L.earth.gain, 0.09 * (band(0.0, 0.03, 0.11, 0.125) + 0.5 * ramp(p, 0.93, 0.97)));
      // wind on the battlefield, the long walk to the light, the hot plain, and dawn
      set(L.wind.gain, 0.22 * band(0.0, 0.03, 0.11, 0.125) + 0.12 * band(0.3, 0.31, 0.335, 0.345)
        + 0.24 * band(0.775, 0.79, 0.84, 0.865) + 0.12 * ramp(p, 0.94, 0.98));
      set(L.windBand.frequency, p > 0.77 ? 600 - 340 * ramp(p, 0.82, 0.865) : 380);
      set(L.meadow.gain, 0.12 * band(0.125, 0.15, 0.285, 0.3));
      set(L.column.gain, 0.05 * band(0.322, 0.335, 0.375, 0.4));

      // Sirens enter one by one as the rims are described, together by 617b
      L.sirens.forEach((g, i) => {
        const enter = 0.382 + i * 0.011;
        const level = band(enter, enter + 0.02, 0.552, 0.565) + 0.35 * band(0.555, 0.565, 0.765, 0.776);
        set(g.gain, 0.045 * level * (1 + 0.6 * band(0.482, 0.49, 0.53, 0.54)), 0.5);
      });
      set(L.fates.gain, 0.05 * band(0.507, 0.515, 0.55, 0.56), 0.6);
      set(L.hum.gain, 0.25 * band(0.37, 0.4, 0.55, 0.565));
      set(L.choice.gain, 0.08 * band(0.56, 0.59, 0.765, 0.776));
      set(L.river.gain, 0.16 * band(0.815, 0.835, 0.885, 0.9));

      if (lastP < 0.618 && p >= 0.618 && p < 0.64) lotsFall();
      if (lastP < THUNDER_P && p >= THUNDER_P) thunder();
      lastP = p;
    },
  };
}

export { clamp };
