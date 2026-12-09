/**
 * The house, synthesised live with Web Audio. No audio files.
 *  room     — a low, breathing room tone (louder in the corridor, hollow in the drowned room)
 *  creak    — a floorboard under each step you scroll in the corridor
 *  whoosh   — the rush of air through the keyhole
 *  drip     — water falling somewhere in the drowned room
 *  door     — the doors swinging open
 *  shelf    — the bookcase grinding aside
 *  hum      — the orb, rising as you come near
 *  chime    — touching the light
 *  heartbeat, drone, breath — fear, rising and falling with the house's tension
 *  sting    — the hit after a silence, when something shows itself
 *  music box — out of tune, somewhere in the library
 * In the house (below the film): pen scratches, a clock, the mirror's hum, the planchette's scrape,
 * footsteps on the cellar stairs, knocking, a door creaking and slamming, a whisper.
 */
export class Sound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private noise!: AudioBuffer;
  private roomGain!: GainNode;
  private roomLp!: BiquadFilterNode;
  private humGain!: GainNode;
  private dripTimer = 0;
  private lastT = -1;
  private stepAcc = 0;
  private droneGain!: GainNode;
  private droneLp!: BiquadFilterNode;
  private nextBeat = 0;
  private nextBreath = 0;
  private nextNote = 0;
  private duck!: GainNode;
  private mirrorGain!: GainNode;
  private scrapeGain!: GainNode;
  private listeners = new Set<(on: boolean) => void>();
  on = false;

  /** Every sound toggle on the page stays in step. */
  subscribe(fn: (on: boolean) => void) {
    this.listeners.add(fn);
    fn(this.on);
    return () => void this.listeners.delete(fn);
  }

  async toggle() {
    if (!this.ctx) this.init();
    const ctx = this.ctx!;
    this.on = !this.on;
    if (this.on) await ctx.resume();
    this.master.gain.setTargetAtTime(this.on ? 0.9 : 0, ctx.currentTime, 0.25);
    if (!this.on) { clearTimeout(this.dripTimer); this.dripTimer = 0; }
    this.listeners.forEach((fn) => fn(this.on));
    return this.on;
  }

  private init() {
    const ctx = (this.ctx = new AudioContext());
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    // everything except the stings goes through "duck", so the house can fall silent before a scare
    this.duck = ctx.createGain();
    this.duck.connect(this.master);
    this.master.connect(ctx.destination);
    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    let b = 0;
    for (let i = 0; i < len; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.5 + (Math.random() * 2 - 1) * 0.02; }

    const room = ctx.createBufferSource();
    room.buffer = this.noise; room.loop = true;
    this.roomLp = ctx.createBiquadFilter(); this.roomLp.type = "lowpass"; this.roomLp.frequency.value = 260;
    this.roomGain = ctx.createGain(); this.roomGain.gain.value = 0.25;
    room.connect(this.roomLp).connect(this.roomGain).connect(this.duck);
    room.start();

    // the drone: low detuned saws under a slow filter
    this.droneLp = ctx.createBiquadFilter(); this.droneLp.type = "lowpass"; this.droneLp.frequency.value = 120; this.droneLp.Q.value = 4;
    this.droneGain = ctx.createGain(); this.droneGain.gain.value = 0;
    for (const f of [41.2, 41.7, 61.8]) {
      const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f;
      o.connect(this.droneLp); o.start();
    }
    this.droneLp.connect(this.droneGain).connect(this.duck);

    // the orb: two soft sines a fifth apart, with a slow beat
    this.humGain = ctx.createGain(); this.humGain.gain.value = 0;
    for (const f of [110, 165.4, 220.8]) {
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = f === 110 ? 0.5 : 0.22;
      o.connect(g).connect(this.humGain); o.start();
    }
    this.humGain.connect(this.duck);

    // the mirror: two close sines that beat slowly against each other
    this.mirrorGain = ctx.createGain(); this.mirrorGain.gain.value = 0;
    for (const f of [196, 198.6]) { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(this.mirrorGain); o.start(); }
    this.mirrorGain.connect(this.duck);
    // the planchette scraping over the board
    const sc = ctx.createBufferSource(); sc.buffer = this.noise; sc.loop = true;
    const sbp = ctx.createBiquadFilter(); sbp.type = "bandpass"; sbp.frequency.value = 1400; sbp.Q.value = 2;
    this.scrapeGain = ctx.createGain(); this.scrapeGain.gain.value = 0;
    sc.connect(sbp).connect(this.scrapeGain).connect(this.duck); sc.start();
  }

  // ── the house ──
  /** Below the film: the film's drone, hum and music fall away to a cold room tone. */
  house(level: number) {
    if (!this.on || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.lastT = 30;
    this.humGain.gain.setTargetAtTime(0, now, 0.5);
    this.droneGain.gain.setTargetAtTime(0.02 + level * 0.05, now, 1);
    this.droneLp.frequency.setTargetAtTime(110 + level * 120, now, 1);
    this.roomLp.frequency.setTargetAtTime(300, now, 1);
  }
  scratch() {
    if (!this.on || !this.ctx) return;
    const at = this.ctx.currentTime;
    for (let i = 0; i < 5; i++) this.burst(at + i * 0.045 + Math.random() * 0.02, 0.04, "highpass", 3500, 5000, 0.04, 1);
  }
  tick(loud = 1) {
    if (!this.on || !this.ctx) return;
    this.burst(this.ctx.currentTime, 0.03, "bandpass", 3200, 3000, 0.08 * loud, 8);
  }
  mirror(level: number) {
    if (!this.on || !this.ctx) return;
    this.mirrorGain.gain.setTargetAtTime(level * 0.03, this.ctx.currentTime, 0.4);
  }
  scrape(level: number) {
    if (!this.on || !this.ctx) return;
    this.scrapeGain.gain.setTargetAtTime(level * 0.06, this.ctx.currentTime, 0.05);
  }
  step() {
    if (!this.on || !this.ctx) return;
    this.burst(this.ctx.currentTime, 0.22, "lowpass", 200, 70, 0.35);
    if (Math.random() < 0.5) this.creak(this.ctx.currentTime + 0.05);
  }
  knock(times = 3) {
    if (!this.on || !this.ctx) return;
    const at = this.ctx.currentTime;
    for (let i = 0; i < times; i++) {
      this.burst(at + i * 0.32, 0.16, "lowpass", 380, 120, 0.6, 1, this.master);
      this.tone(90, at + i * 0.32, 0.12, 0.2, "sine", 60);
    }
  }
  creakOpen() {
    if (!this.on || !this.ctx) return;
    this.creak(this.ctx.currentTime);
  }
  slam() {
    if (!this.on || !this.ctx) return;
    const at = this.ctx.currentTime;
    this.burst(at, 0.9, "lowpass", 260, 40, 0.9, 1, this.master);
    this.tone(55, at, 1.2, 0.5, "sine", 30);
    this.burst(at, 0.25, "bandpass", 1800, 600, 0.2, 2, this.master);
    for (let i = 0; i < 4; i++) this.burst(at + 0.9 + i * 0.2, 0.5, "bandpass", 1600 + i * 250, 800, 0.05, 5);
  }

  /** A heartbeat: two soft, low thumps. */
  private beat(at: number, gain: number) {
    for (const [dt, g] of [[0, 1], [0.24, 0.7]] as const) {
      const o = this.ctx!.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(62, at + dt); o.frequency.exponentialRampToValueAtTime(38, at + dt + 0.18);
      const env = this.ctx!.createGain();
      env.gain.setValueAtTime(0.0001, at + dt);
      env.gain.exponentialRampToValueAtTime(gain * g, at + dt + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, at + dt + 0.22);
      o.connect(env).connect(this.master); o.start(at + dt); o.stop(at + dt + 0.25);
    }
  }

  /** Something breathing, close. */
  private breath(at: number, gain: number) {
    this.burst(at, 1.3, "bandpass", 700, 1100, gain, 1.4);
    this.burst(at + 1.5, 1.7, "bandpass", 1000, 600, gain * 0.8, 1.4);
  }

  /** The hit: silence first, then a low drop and a scrape. */
  sting(strength = 1) {
    if (!this.on || !this.ctx) return;
    const ctx = this.ctx, at = ctx.currentTime;
    this.duck.gain.cancelScheduledValues(at);
    this.duck.gain.setValueAtTime(this.duck.gain.value, at);
    this.duck.gain.linearRampToValueAtTime(0.05, at + 0.08);
    this.duck.gain.setValueAtTime(0.05, at + 0.6);
    this.duck.gain.linearRampToValueAtTime(1, at + 2.4);
    const hit = at + 0.55;
    const o = ctx.createOscillator(); o.type = "triangle";
    o.frequency.setValueAtTime(110, hit); o.frequency.exponentialRampToValueAtTime(30, hit + 1.6);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, hit); g.gain.exponentialRampToValueAtTime(0.5 * strength, hit + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, hit + 1.8);
    o.connect(g).connect(this.master); o.start(hit); o.stop(hit + 1.9);
    this.burst(hit, 1.2, "bandpass", 3200, 1800, 0.12 * strength, 6, this.master);
    this.burst(hit, 0.5, "lowpass", 300, 60, 0.5 * strength, 1, this.master);
  }

  private burst(at: number, dur: number, type: BiquadFilterType, f0: number, f1: number, gain: number, q = 1, dest?: AudioNode) {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource(); s.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + Math.min(0.08, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    s.connect(f).connect(g).connect(dest ?? this.duck);
    s.start(at, Math.random()); s.stop(at + dur + 0.05);
  }

  private tone(f: number, at: number, dur: number, gain: number, type: OscillatorType = "sine", f1?: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f, at);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, at + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(this.duck); o.start(at); o.stop(at + dur + 0.05);
  }

  private creak(at: number) {
    // a floorboard: a resonant, wobbling squeak over a soft thud
    const ctx = this.ctx!;
    const o = ctx.createOscillator(); o.type = "sawtooth";
    const base = 180 + Math.random() * 120;
    o.frequency.setValueAtTime(base, at);
    o.frequency.linearRampToValueAtTime(base * (1.3 + Math.random() * 0.4), at + 0.35);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 24 + Math.random() * 14;
    const lg = ctx.createGain(); lg.gain.value = 25; lfo.connect(lg).connect(o.frequency);
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 900; bp.Q.value = 6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.05, at + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.42);
    o.connect(bp).connect(g).connect(this.master);
    o.start(at); lfo.start(at); o.stop(at + 0.45); lfo.stop(at + 0.45);
    this.burst(at, 0.18, "lowpass", 160, 80, 0.25);
  }

  /** Called every frame with the film time, how near the orb you are, and how tense the house is. */
  update(t: number, near: number, tension = 0) {
    if (!this.on || !this.ctx) { this.lastT = t; return; }
    const ctx = this.ctx, now = ctx.currentTime;
    const prev = this.lastT;
    this.lastT = t;
    const crossed = (x: number) => prev >= 0 && ((prev < x && t >= x) || (prev > x && t <= x));

    // room tone: close in the corridor, hollow over the water, warm in the library
    const sea = t > 10.6 && t < 16.8;
    this.roomLp.frequency.setTargetAtTime(sea ? 520 : t > 19.8 ? 340 : 240, now, 0.6);
    this.roomGain.gain.setTargetAtTime(sea ? 0.32 : 0.24, now, 0.6);

    // footsteps on the boards while you walk the corridor
    if (t < 9.2 && prev >= 0) {
      this.stepAcc += Math.abs(t - prev);
      if (this.stepAcc > 0.95) { this.stepAcc = 0; this.creak(now + 0.02); }
    }
    if (crossed(9.6)) this.burst(now, 1.4, "bandpass", 300, 2400, 0.22, 0.8); // through the keyhole

    // fear: the drone swells, the heart speeds up, something breathes nearby
    this.droneGain.gain.setTargetAtTime(0.02 + tension * 0.08, now, 0.8);
    this.droneLp.frequency.setTargetAtTime(90 + tension * 260, now, 0.8);
    if (tension > 0.45 && now >= this.nextBeat) {
      this.beat(now + 0.02, 0.18 + tension * 0.35);
      this.nextBeat = now + 1.25 - tension * 0.65;
    }
    if (t < 7 && now >= this.nextBreath) {
      this.breath(now, 0.05 + tension * 0.05);
      this.nextBreath = now + 6 + Math.random() * 5;
    }
    // a music box with bent notes, somewhere among the shelves
    if (t > 19.8 && t < 29 && now >= this.nextNote) {
      const scale = [659.3, 587.3, 523.3, 493.9, 440, 392, 349.2];
      const f = scale[(Math.random() * scale.length) | 0] * (1 + (Math.random() - 0.5) * 0.03);
      this.tone(f, now, 1.6, 0.03, "sine");
      this.tone(f * 2.01, now, 0.9, 0.008, "triangle");
      this.nextNote = now + 0.45 + Math.random() * 0.9;
    }
    if (crossed(17.0)) {
      // the doors: two long, groaning creaks
      const o = ctx.createOscillator(); o.type = "sawtooth";
      o.frequency.setValueAtTime(95, now); o.frequency.linearRampToValueAtTime(140, now + 1.6);
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 700; bp.Q.value = 9;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.05, now + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);
      o.connect(bp).connect(g).connect(this.master); o.start(now); o.stop(now + 1.8);
    }
    if (crossed(22.4)) this.burst(now, 1.6, "lowpass", 220, 70, 0.4); // the bookcase grinds aside

    // drips in the drowned room
    if (sea && !this.dripTimer) {
      const drip = () => {
        if (!this.on || !this.ctx || !(this.lastT > 10.6 && this.lastT < 16.8)) { this.dripTimer = 0; return; }
        const at = this.ctx.currentTime;
        this.tone(1400 + Math.random() * 500, at, 0.12, 0.05, "sine", 600);
        this.dripTimer = window.setTimeout(drip, 900 + Math.random() * 2200);
      };
      drip();
    }

    // the orb hums louder as you come near it
    this.humGain.gain.setTargetAtTime(t > 24 ? 0.025 + near * 0.05 : 0, now, 0.4);
  }

  /** Touching the light: a chime that goes wrong, and a whisper. */
  chime() {
    if (!this.on || !this.ctx) return;
    const at = this.ctx.currentTime;
    [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => this.tone(f, at + i * 0.07, 3.2 - i * 0.4, 0.06 / (i + 1), "sine", f * 0.94));
    for (let i = 0; i < 4; i++) this.burst(at + 0.4 + i * 0.22, 0.5, "bandpass", 1800 + i * 300, 900, 0.06, 5);
    this.sting(0.8);
  }

  dispose() {
    clearTimeout(this.dripTimer);
    this.ctx?.close();
    this.ctx = null;
  }
}

/** One sound engine for the whole page: the film and every room share it. */
export const sound = new Sound();
