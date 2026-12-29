// Procedural Web Audio API sound engine for UDAAN 2027
// Requires zero external audio assets and starts strictly after user interaction.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.initialized = false;
    this.ambienceTimer = null;
    this.engineNodes = null;
    this.currentAmbience = null;
  }

  init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.45;
    this.masterGain.connect(this.ctx.destination);
    this.initialized = true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.45, this.ctx.currentTime, 0.08);
    }
  }

  toggleMute() {
    this.init();
    this.setMuted(!this.muted);
    return this.muted;
  }

  playTone(freq, duration = 0.14, type = 'sine', volume = 0.2, slideTo = null) {
    if (!this.initialized || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playHover() {
    this.playTone(720, 0.07, 'sine', 0.08, 920);
  }

  playClick() {
    this.init();
    this.playTone(520, 0.09, 'triangle', 0.18, 880);
    setTimeout(() => this.playTone(1040, 0.12, 'sine', 0.12, 1320), 45);
  }

  playSelectDestination() {
    this.init();
    this.playTone(360, 0.16, 'triangle', 0.2, 720);
    setTimeout(() => this.playTone(720, 0.22, 'sine', 0.18, 1080), 90);
  }

  startEngine(intensity = 0.5) {
    this.init();
    if (!this.ctx || this.muted) return;
    this.stopEngine();

    const now = this.ctx.currentTime;
    const oscLow = this.ctx.createOscillator();
    const oscMid = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    oscLow.type = 'sawtooth';
    oscLow.frequency.setValueAtTime(58, now);

    oscMid.type = 'triangle';
    oscMid.frequency.setValueAtTime(116, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240 + intensity * 260, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16 * intensity, now + 0.5);

    oscLow.connect(filter);
    oscMid.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    oscLow.start(now);
    oscMid.start(now);

    this.engineNodes = { oscLow, oscMid, filter, gain };
  }

  rampEngine(freqLow, filterFreq, gainVal, duration = 1.2) {
    if (!this.engineNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.engineNodes.oscLow.frequency.linearRampToValueAtTime(freqLow, now + duration);
    this.engineNodes.oscMid.frequency.linearRampToValueAtTime(freqLow * 2.02, now + duration);
    this.engineNodes.filter.frequency.linearRampToValueAtTime(filterFreq, now + duration);
    this.engineNodes.gain.gain.linearRampToValueAtTime(gainVal, now + duration);
  }

  stopEngine() {
    if (!this.engineNodes || !this.ctx) return;
    const { oscLow, oscMid, gain } = this.engineNodes;
    const now = this.ctx.currentTime;
    try {
      gain.gain.setTargetAtTime(0.0001, now, 0.15);
      oscLow.stop(now + 0.5);
      oscMid.stop(now + 0.5);
    } catch {
      // ignore if already stopped
    }
    this.engineNodes = null;
  }

  playLandingThud() {
    if (!this.initialized || this.muted || !this.ctx) return;
    this.playTone(110, 0.38, 'sine', 0.32, 38);
  }

  stopAmbience() {
    if (this.ambienceTimer) {
      clearInterval(this.ambienceTimer);
      this.ambienceTimer = null;
    }
    this.currentAmbience = null;
  }

  startAmbience(sceneId) {
    this.init();
    if (this.currentAmbience === sceneId) return;
    this.stopAmbience();
    this.currentAmbience = sceneId;

    if (sceneId === 'garba') {
      // Gentle 6/8 Garba-inspired dhol & clap pulse
      let step = 0;
      const pattern = [
        { f: 115, t: 'sine', v: 0.22, d: 0.16 }, // Dha
        { f: 0 },
        { f: 290, t: 'triangle', v: 0.08, d: 0.07 }, // Ta
        { f: 135, t: 'sine', v: 0.16, d: 0.12 }, // Dhin
        { f: 0 },
        { f: 420, t: 'triangle', v: 0.09, d: 0.06 }, // Clap/Dandiya click
      ];
      this.ambienceTimer = setInterval(() => {
        if (this.muted || !this.ctx) return;
        const hit = pattern[step % pattern.length];
        if (hit.f > 0) {
          this.playTone(hit.f, hit.d, hit.t, hit.v, hit.f * 0.72);
        }
        step++;
      }, 210);
    } else if (sceneId === 'gslr') {
      // Energetic arena pulse
      let step = 0;
      const notes = [110, 110, 146.8, 130.8, 110, 164.8, 146.8, 130.8];
      this.ambienceTimer = setInterval(() => {
        if (this.muted || !this.ctx) return;
        const freq = notes[step % notes.length];
        this.playTone(freq, 0.18, 'sawtooth', 0.055, freq * 0.96);
        if (step % 2 === 0) {
          this.playTone(65, 0.14, 'sine', 0.14, 40);
        }
        step++;
      }, 260);
    } else {
      // BVM campus peaceful harmonic chime
      let step = 0;
      const chords = [261.63, 329.63, 392.0, 523.25];
      this.ambienceTimer = setInterval(() => {
        if (this.muted || !this.ctx) return;
        const freq = chords[step % chords.length];
        this.playTone(freq, 0.9, 'sine', 0.035);
        step++;
      }, 2400);
    }
  }
}

export const soundEngine = new SoundEngine();
