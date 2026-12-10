// Zero-copyright, lightweight Web Audio ambient soundtrack synthesizer
// Plays gently when the receiver taps the wax seal (iOS/WeChat autoplay-safe because triggered by tap!)

export type AmbientMusicId = "none" | "music-box" | "warm-piano" | "fireplace";

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private noiseNode: AudioNode | null = null;
  private masterGain: GainNode | null = null;
  private currentTrack: AmbientMusicId = "none";

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.noiseNode) {
      try {
        this.noiseNode.disconnect();
      } catch {
        // ignore
      }
      this.noiseNode = null;
    }
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.exponentialRampToValueAtTime(
          0.0001,
          this.ctx.currentTime + 0.25
        );
      } catch {
        // ignore
      }
    }
    this.currentTrack = "none";
  }

  play(track: AmbientMusicId, initialVolume = 0.16) {
    this.stop();
    if (track === "none" || typeof window === "undefined") return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    const master = this.ctx.createGain();
    master.gain.value = Math.max(0.001, Math.min(0.4, initialVolume));
    master.connect(this.ctx.destination);
    this.masterGain = master;
    this.currentTrack = track;

    if (track === "music-box") {
      // Gentle pentatonic music-box lullaby
      const notes = [523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33];
      let step = 0;
      const playNote = () => {
        if (!this.ctx || !this.masterGain) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(notes[step % notes.length], now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.35, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.4);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 1.45);
        step += 1;
      };
      playNote();
      this.timer = window.setInterval(playNote, 720);
      return;
    }

    if (track === "warm-piano") {
      // Soft ambient piano-like warm chords (C -> Am -> F -> G)
      const chords = [
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 392.0],
      ];
      let idx = 0;
      const playChord = () => {
        if (!this.ctx || !this.masterGain) return;
        const now = this.ctx.currentTime;
        const chord = chords[idx % chords.length];
        chord.forEach((freq, i) => {
          if (!this.ctx || !this.masterGain) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + i * 0.09);
          gain.gain.setValueAtTime(0.001, now + i * 0.09);
          gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.09 + 0.12);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.09 + 2.4);
          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(now + i * 0.09);
          osc.stop(now + i * 0.09 + 2.5);
        });
        idx += 1;
      };
      playChord();
      this.timer = window.setInterval(playChord, 2600);
      return;
    }

    if (track === "fireplace") {
      // Warm filtered brown-ish noise simulating cozy hearth ambiance
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.8;
      }
      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = buffer;
      whiteNoise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 420;

      whiteNoise.connect(filter);
      filter.connect(master);
      whiteNoise.start();
      this.noiseNode = whiteNoise;
    }
  }

  setVolume(level: number) {
    if (!this.masterGain || !this.ctx) return;
    const clamped = Math.max(0.001, Math.min(0.4, level));
    const now = this.ctx.currentTime;
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(clamped, now + 0.35);
    } catch {
      this.masterGain.gain.value = clamped;
    }
  }

  isPlaying() {
    return this.currentTrack !== "none";
  }

  getTrack() {
    return this.currentTrack;
  }
}

export const ambientAudio = new AmbientAudioEngine();
