import type { Language, MusicMood, SfxPreset } from "../types/studio";

class CartoonAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private exportDest: MediaStreamAudioDestinationNode | null = null;
  private musicTimer: number | null = null;
  private stepIdx = 0;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new window.AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.7;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.28;
      this.musicGain.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
      this.exportDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.exportDest);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getExportAudioStream(): MediaStream | null {
    this.ensureContext();
    return this.exportDest ? this.exportDest.stream : null;
  }

  public playSfx(sfx: SfxPreset) {
    if (sfx === "none") return;
    const ctx = this.ensureContext();
    if (!this.masterGain) return;
    const now = ctx.currentTime;

    if (sfx === "boing") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.38);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.42);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.44);
    } else if (sfx === "pop") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.08);
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.11);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (sfx === "chime" || sfx === "sparkle") {
      const notes = sfx === "sparkle" ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        if (!this.masterGain) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.24, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.005, now + i * 0.08 + 0.4);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.42);
      });
    } else if (sfx === "horn") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(293.66, now + 0.16);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.58);
    } else if (sfx === "drumroll") {
      for (let i = 0; i < 8; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(110 + (i % 2) * 20, now + i * 0.06);
        gain.gain.setValueAtTime(0.28, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.06 + 0.055);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.06);
      }
    }
  }

  public startMusic(mood: MusicMood) {
    this.stopMusic();
    if (mood === "none") return;
    this.ensureContext();
    this.stepIdx = 0;

    const scales: Record<Exclude<MusicMood, "none">, number[]> = {
      comedy_bounce: [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 392.0],
      kids_playful: [523.25, 587.33, 659.25, 523.25, 659.25, 783.99, 659.25, 587.33],
      epic_history: [146.83, 146.83, 220.0, 196.0, 174.61, 164.81, 146.83, 220.0],
      story_warm: [261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66],
      song_beat: [329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66],
    };

    const intervalMs =
      mood === "song_beat" ? 260 : mood === "comedy_bounce" ? 280 : mood === "epic_history" ? 420 : 340;
    const wave: OscillatorType =
      mood === "epic_history" ? "sawtooth" : mood === "comedy_bounce" ? "triangle" : "sine";

    const tick = () => {
      if (!this.ctx || !this.musicGain) return;
      const notes = scales[mood];
      const freq = notes[this.stepIdx % notes.length];
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.linearRampToValueAtTime(mood === "epic_history" ? 0.16 : 0.22, now + 0.03);
      noteGain.gain.exponentialRampToValueAtTime(0.005, now + intervalMs / 1000);

      osc.connect(noteGain);
      noteGain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + intervalMs / 1000 + 0.02);

      // Add subtle beat pulse on song_beat / comedy_bounce
      if ((mood === "song_beat" || mood === "comedy_bounce") && this.stepIdx % 2 === 0) {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.type = "sine";
        kick.frequency.setValueAtTime(125, now);
        kick.frequency.exponentialRampToValueAtTime(48, now + 0.09);
        kGain.gain.setValueAtTime(0.28, now);
        kGain.gain.exponentialRampToValueAtTime(0.005, now + 0.11);
        kick.connect(kGain);
        kGain.connect(this.musicGain);
        kick.start(now);
        kick.stop(now + 0.12);
      }

      this.stepIdx += 1;
    };

    tick();
    this.musicTimer = window.setInterval(tick, intervalMs);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public speakText(text: string, language: Language, pitch: number, rate: number) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    if (!text.trim()) return;

    const utterance = new SpeechSynthesisUtterance(text);
    const langCode =
      language === "marathi" ? "mr-IN" : language === "hindi" ? "hi-IN" : "en-IN";
    utterance.lang = langCode;
    utterance.pitch = pitch;
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const matched =
      voices.find((v) => v.lang.toLowerCase().startsWith(langCode.slice(0, 2))) ||
      voices.find((v) => v.lang.toLowerCase().includes("in"));
    if (matched) utterance.voice = matched;

    window.speechSynthesis.speak(utterance);
  }

  public stopSpeech() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const audioEngine = new CartoonAudioEngine();
