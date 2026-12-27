const MUTE_KEY = "project-beloved/audio-muted";
const MUSIC_GAIN = 0.28;
/** Seconds into the file where the waltz joins itself: 32 bars of three at 76 BPM. See tools/score.mjs. */
const LOOP = { start: 0.25, length: (32 * 3 * 60) / 76 };

// The score and short synthesized cues share the same playback and mute state.
export class Sound {
  private ctx: AudioContext | null = null;
  private music?: Promise<void>;
  private foreground = true;
  enabled = false;

  start() {
    let muted = false;
    try {
      muted = localStorage.getItem(MUTE_KEY) === "1";
    } catch {
      // A blocked preference store should not prevent playback.
    }
    this.setEnabled(!muted);
  }

  toggle() {
    this.setEnabled(!this.enabled);
    if (!this.ctx) return;
    try {
      localStorage.setItem(MUTE_KEY, this.enabled ? "0" : "1");
    } catch {
      // The toggle still applies for the current session.
    }
  }

  silence() {
    this.foreground = false;
    this.updateContext();
  }

  wake() {
    this.foreground = true;
    this.updateContext();
  }

  private setEnabled(enabled: boolean) {
    if (enabled && !this.ctx) {
      try {
        this.ctx = new AudioContext();
      } catch {
        return;
      }
    }
    this.enabled = enabled;
    this.updateContext();
    if (enabled && this.ctx) {
      this.music ??= this.playMusic(this.ctx).catch(() => {
        this.music = undefined;
      });
    }
  }

  private updateContext() {
    const ctx = this.ctx;
    if (!ctx || ctx.state === "closed") return;
    const update = this.enabled && this.foreground ? ctx.resume() : ctx.suspend();
    void update.catch(() => {});
  }

  private async playMusic(ctx: AudioContext) {
    const response = await fetch("/audio/regression-waltz.mp3");
    if (!response.ok) throw new Error("Could not load the score");
    const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = LOOP.start;
    source.loopEnd = LOOP.start + LOOP.length;
    gain.gain.value = MUSIC_GAIN;
    source.connect(gain).connect(ctx.destination);
    source.start(0, LOOP.start);
  }

  private tone(
    freq: number,
    dur: number,
    level: number,
    at = 0,
    type: OscillatorType = "sine",
    end = freq,
  ) {
    const c = this.ctx;
    if (!this.enabled || !c || c.state !== "running") return;
    const o = c.createOscillator(),
      v = c.createGain(),
      start = c.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    o.frequency.exponentialRampToValueAtTime(end, start + dur);
    v.gain.setValueAtTime(0.0001, start);
    v.gain.exponentialRampToValueAtTime(level, start + 0.006);
    v.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(v);
    v.connect(c.destination);
    o.start(start);
    o.stop(start + dur + 0.01);
    o.onended = () => {
      o.disconnect();
      v.disconnect();
    };
  }
  /** A knock on wood: most things here are, or sound it. */
  private knock(freq: number, level: number, at = 0) {
    this.tone(freq * 1.6, 0.05, level, at, "sine", freq);
    this.tone(freq * 2.7, 0.025, level * 0.4, at, "triangle", freq * 2.4);
  }
  jump() {
    this.tone(294, 0.12, 0.022, 0, "sine", 494);
  }
  land() {
    this.knock(98, 0.045);
  }
  grab() {
    this.knock(330, 0.022);
  }
  throw() {
    this.tone(440, 0.16, 0.02, 0, "sine", 196);
  }
  /** Brass helmet, meet object. */
  bonk() {
    this.tone(1175, 0.34, 0.02, 0, "sine", 1160);
    this.tone(2790, 0.16, 0.008, 0, "sine", 2750);
    this.knock(260, 0.03);
  }
  /** A slide whistle, a thud, and for a new defect the first bar of the waltz. */
  death(isNew: boolean) {
    this.tone(784, 0.5, 0.028, 0, "sine", 131);
    this.knock(70, 0.08, 0.46);
    if (isNew)
      [523, 494, 587].forEach((f, i) => {
        this.tone(f, 0.5, 0.024, 0.74 + [0, 0.26, 0.4][i], "sine");
        this.tone(f * 2.76, 0.12, 0.007, 0.74 + [0, 0.26, 0.4][i], "sine");
      });
  }
  /** One replacement unit, ready. */
  ding() {
    this.tone(988, 0.9, 0.024);
    this.tone(1482, 0.6, 0.01, 0.01);
    this.tone(2965, 0.25, 0.005, 0.01);
  }
  bell() {
    for (const at of [0, 0.34]) {
      this.tone(1175, 0.4, 0.018, at);
      this.tone(3240, 0.14, 0.006, at);
    }
  }
  warn() {
    for (const at of [0, 0.3]) this.tone(392, 0.18, 0.026, at, "triangle", 370);
  }
  slam() {
    this.tone(82, 0.34, 0.075, 0, "triangle", 34);
    this.knock(150, 0.03);
  }
  /** Management. */
  quack() {
    for (const at of [0, 0.21]) this.tone(330, 0.11, 0.007, at, "sawtooth", 215);
  }
  /** A spring letting go. */
  boing() {
    this.tone(165, 0.26, 0.032, 0, "sine", 660);
    this.tone(660, 0.16, 0.014, 0.18, "sine", 440);
  }
  /** A magnetized body snapping onto brass. */
  clank() {
    this.tone(1397, 0.2, 0.016, 0, "sine", 1380);
    this.knock(210, 0.035, 0.01);
  }
  /** A socket waking a machine up, or letting it go. */
  power(on: boolean) {
    if (on) {
      this.tone(110, 0.4, 0.034, 0, "triangle", 220);
      this.tone(988, 0.3, 0.012, 0.3);
    } else this.tone(220, 0.45, 0.03, 0, "triangle", 65);
  }
  /** A new body property, written down. */
  discover() {
    [659, 988, 1480].forEach((f, i) => this.tone(f, 0.4, 0.016, i * 0.1, "sine"));
  }
  /** Two syllables, both tired. */
  speak() {
    this.tone(415, 0.06, 0.014, 0, "triangle", 440);
    this.tone(370, 0.07, 0.014, 0.08, "triangle", 330);
  }
}
