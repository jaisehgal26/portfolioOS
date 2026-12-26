import type { AmbienceTrackId } from "@/data/ambience";

/**
 * Each file repeats a little of its loop at both ends, so looping between these points stays
 * seamless even though MP3 decoders pad the start and end differently.
 */
const LOOP_START = 0.3;
const LOOP_END = 40.3;
const LOOP_BLEND = 0.05;

/** Fade speeds are time constants: a fade is about 95% done after three of them. */
const FADE_IN = 0.6;
const FADE_OUT = 0.25;
const FADE_OUT_DONE_MS = 1500;
const QUICK_FADE_OUT = 0.03;
const QUICK_FADE_OUT_DONE_MS = 250;

interface Playing {
  source: AudioBufferSourceNode;
  fade: GainNode;
}

function createContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  return Ctor ? new Ctor() : null;
}

/**
 * MP3 compression leaves both copies of the join slightly different, which can click. Fading the
 * end of the loop into the audio just before its start makes the jump continuous.
 */
function smoothLoop(buffer: AudioBuffer) {
  const start = Math.round(LOOP_START * buffer.sampleRate);
  const end = Math.round(LOOP_END * buffer.sampleRate);
  const length = Math.round(LOOP_BLEND * buffer.sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 1; i <= length; i++) {
      const mix = i / length;
      const at = end - length + i - 1;
      data[at] = data[at] * (1 - mix) + data[start - length + i - 1] * mix;
    }
  }
}

/** Continuous ambience from looped field recordings — separate from short UI blips in sounds.ts */
class AmbienceEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private playing: Playing | null = null;
  private loading: AbortController | null = null;
  private track: AmbienceTrackId = "off";
  private volume = 0.38;
  private muted = false;

  setVolume(v: number) {
    this.volume = Math.min(1, Math.max(0, v));
    if (!this.muted) this.fadeMaster(this.volume, 0.05);
  }

  setMuted(muted: boolean) {
    if (muted === this.muted) return;
    this.muted = muted;
    this.fadeMaster(muted ? 0 : this.volume, FADE_OUT);
    if (!muted) void this.start();
  }

  getTrack(): AmbienceTrackId {
    return this.track;
  }

  async setTrack(track: AmbienceTrackId) {
    if (track === this.track) return;
    this.track = track;
    this.stop();
    await this.start();
  }

  private fadeMaster(level: number, timeConstant: number) {
    if (!this.ctx || !this.master) return;
    this.master.gain.setTargetAtTime(level, this.ctx.currentTime, timeConstant);
  }

  private ensureCtx() {
    if (this.ctx) return;
    const ctx = createContext();
    if (!ctx) return;
    this.ctx = ctx;
    this.master = new GainNode(ctx, { gain: this.volume });
    this.master.connect(ctx.destination);

    // Browsers hold audio back until the first interaction, e.g. when a saved track restores on load.
    const resume = () => {
      if (ctx.state === "suspended") void ctx.resume();
    };
    resume();
    window.addEventListener("click", resume, true);
    window.addEventListener("keydown", resume, true);
  }

  private async start() {
    if (this.playing || this.loading || this.muted || this.track === "off") return;
    this.ensureCtx();
    const { ctx, master } = this;
    if (!ctx || !master) return;

    const request = new AbortController();
    this.loading = request;
    try {
      const response = await fetch(`/audio/ambience/${this.track}.mp3`, { signal: request.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (request.signal.aborted) return;
      smoothLoop(buffer);
      this.playing = this.play(ctx, master, buffer);
    } catch (error) {
      if (!request.signal.aborted) console.warn("Could not load ambience track", error);
    } finally {
      if (this.loading === request) this.loading = null;
    }
  }

  private play(ctx: AudioContext, master: GainNode, buffer: AudioBuffer): Playing {
    const source = new AudioBufferSourceNode(ctx, {
      buffer,
      loop: true,
      loopStart: LOOP_START,
      loopEnd: LOOP_END,
    });
    const fade = new GainNode(ctx, { gain: 0 });
    source.connect(fade).connect(master);
    fade.gain.setTargetAtTime(1, ctx.currentTime, FADE_IN);
    source.start(0, LOOP_START);
    return { source, fade };
  }

  private stop() {
    this.loading?.abort();
    this.loading = null;
    if (!this.playing || !this.ctx) return;
    const { source, fade } = this.playing;
    this.playing = null;

    // While muted, drop the old track quickly so an unmute does not catch its tail.
    fade.gain.setTargetAtTime(0, this.ctx.currentTime, this.muted ? QUICK_FADE_OUT : FADE_OUT);
    setTimeout(
      () => {
        source.stop();
        fade.disconnect();
      },
      this.muted ? QUICK_FADE_OUT_DONE_MS : FADE_OUT_DONE_MS,
    );
  }
}

export const ambience = new AmbienceEngine();
