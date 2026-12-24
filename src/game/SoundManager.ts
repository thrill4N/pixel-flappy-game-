import { GAME_CONFIG, SOUND_KEYS, STORAGE_KEYS } from '../config/gameConfig';
import type { PhaserGameObject, PhaserSceneInstance } from './phaserGlobal';

type SoundEffectName = keyof typeof SOUND_KEYS;

/**
 * Manages all Pixel Flap sound effects through Phaser's built-in audio system.
 *
 * Retro 8-bit waveforms are synthesized into Web Audio buffers and registered
 * directly into Phaser's `cache.audio`, then played through `scene.sound` so
 * they respect Phaser's master volume, mute state, pause-on-blur behavior, and
 * desktop/mobile unlock lifecycle—with zero external audio files required.
 */
export class SoundManager {
  private readonly storageKey: string;
  private phaserSound: PhaserGameObject = null;
  private phaserAudioCache: PhaserGameObject = null;
  private muted: boolean;

  private readonly lastPlayedAt: Record<SoundEffectName, number> = {
    flap: 0,
    score: 0,
    collision: 0,
    gameOver: 0,
    highScore: 0,
  };

  /** End-of-run sounds tracked so instant restarts can silence them cleanly. */
  private readonly activeEndSounds = new Set<PhaserGameObject>();

  constructor(storageKey: string = STORAGE_KEYS.muted) {
    this.storageKey = storageKey;
    this.muted = this.loadMutedPreference();
  }

  /** Whether sound effects are currently muted. */
  public isMuted(): boolean {
    return this.muted;
  }

  /** Update mute state, sync with Phaser's sound manager, and persist it. */
  public setMuted(muted: boolean): void {
    this.muted = muted;

    if (this.phaserSound) {
      this.phaserSound.mute = muted;
      if (muted) {
        this.stopEndSounds();
      }
    }

    try {
      localStorage.setItem(this.storageKey, muted ? '1' : '0');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }

  /** Toggle mute state and return the new value. */
  public toggleMuted(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  /**
   * Bind the active Phaser scene's sound manager and audio cache, sync the
   * persisted mute flag, and register all synthesized SFX buffers once.
   */
  public attachScene(scene: PhaserSceneInstance): void {
    const soundManager = scene?.sound ?? null;
    const audioCache = scene?.cache?.audio ?? null;

    this.phaserSound = soundManager;
    this.phaserAudioCache = audioCache;

    if (!soundManager) return;

    soundManager.mute = this.muted;
    this.registerSynthesizedBuffers();
  }

  /** Release references before Phaser destroys its sound manager. */
  public detachPhaserSound(): void {
    this.stopEndSounds();
    this.phaserSound = null;
    this.phaserAudioCache = null;
  }

  /**
   * Unlock Phaser's Web Audio context on a user gesture so desktop and mobile
   * browsers allow immediate sound playback.
   */
  public unlock(): void {
    if (!this.phaserSound) return;

    try {
      const ctx = this.getPhaserContext();
      const needsUnlock = Boolean(this.phaserSound.locked);
      const isSuspended = Boolean(ctx && ctx.state === 'suspended');
      if (!needsUnlock && !isSuspended) return;

      if (needsUnlock && typeof this.phaserSound.unlock === 'function') {
        this.phaserSound.unlock();
      }
      if (isSuspended && ctx) {
        void ctx.resume().catch(() => {
          // Ignore resume rejections on restricted autoplay environments
        });
      }
    } catch {
      // Never block gameplay if unlocking fails
    }
  }

  /** Stop any in-progress Game Over / High Score audio (e.g., on quick restart). */
  public stopEndSounds(): void {
    for (const instance of this.activeEndSounds) {
      try {
        instance.stop?.();
        instance.destroy?.();
      } catch {
        // Ignore already-destroyed Phaser sound instances
      }
    }
    this.activeEndSounds.clear();
  }

  /** Short upward retro chirp triggered on every flap/jump. */
  public playFlap(): void {
    this.playEffect('flap', 0.55, false);
  }

  /** Classic bright two-tone arcade chime triggered when clearing a pipe pair. */
  public playScore(): void {
    this.playEffect('score', 0.5, false);
  }

  /** Crisp impact crunch triggered immediately on pipe or ground collision. */
  public playCollision(): void {
    this.playEffect('collision', 0.65, true);
  }

  /** Descending arcade sting played when the game ends. */
  public playGameOver(): void {
    this.playEffect('gameOver', 0.52, true);
  }

  /** Ascending celebratory fanfare played when a personal best is achieved. */
  public playHighScore(): void {
    this.playEffect('highScore', 0.6, true);
  }

  private playEffect(
    name: SoundEffectName,
    volume: number,
    trackAsEndSound: boolean
  ): void {
    if (this.muted || !this.phaserSound || !this.phaserAudioCache) return;

    // Prevent duplicate triggers from dual-fired input events or same-frame overlaps.
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const cooldown = GAME_CONFIG.audio.cooldownsMs[name];
    if (now - this.lastPlayedAt[name] < cooldown) return;

    // Ensure synthesized buffers exist if context became ready after attachScene.
    this.registerSynthesizedBuffers();

    const key = SOUND_KEYS[name];
    if (!this.phaserAudioCache.exists(key)) return;

    // Avoid queuing unintended delayed bursts while Phaser's manager is still locked.
    if (this.phaserSound.locked) return;

    const ctx = this.getPhaserContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    try {
      this.lastPlayedAt[name] = now;

      if (typeof this.phaserSound.add === 'function') {
        const instance = this.phaserSound.add(key, { volume });
        if (!instance) return;

        if (trackAsEndSound) {
          this.activeEndSounds.add(instance);
        }

        const cleanup = () => {
          this.activeEndSounds.delete(instance);
          try {
            instance.destroy?.();
          } catch {
            // Ignore double-destroy during scene teardown
          }
        };

        if (typeof instance.once === 'function') {
          instance.once('complete', cleanup);
          instance.once('stop', cleanup);
        }

        instance.play();
        return;
      }

      this.phaserSound.play(key, { volume });
    } catch {
      // Never interrupt gameplay if Phaser audio playback fails
    }
  }

  private getPhaserContext(): AudioContext | null {
    const ctx = this.phaserSound?.context as AudioContext | undefined;
    return ctx && typeof ctx.createBuffer === 'function' ? ctx : null;
  }

  /**
   * Populate Phaser's audio cache with offline-synthesized AudioBuffers so all
   * effects play through Phaser's native WebAudioSound pipeline.
   */
  private registerSynthesizedBuffers(): void {
    const ctx = this.getPhaserContext();
    if (!ctx || !this.phaserAudioCache) return;

    const builders: Record<SoundEffectName, () => AudioBuffer> = {
      flap: () => this.buildFlapBuffer(ctx),
      score: () => this.buildScoreBuffer(ctx),
      collision: () => this.buildCollisionBuffer(ctx),
      gameOver: () => this.buildGameOverBuffer(ctx),
      highScore: () => this.buildHighScoreBuffer(ctx),
    };

    (Object.keys(SOUND_KEYS) as SoundEffectName[]).forEach((name) => {
      const key = SOUND_KEYS[name];
      if (!this.phaserAudioCache.exists(key)) {
        try {
          this.phaserAudioCache.add(key, builders[name]());
        } catch {
          // Skip registration cleanly if the browser denies buffer creation
        }
      }
    });
  }

  private buildFlapBuffer(ctx: AudioContext): AudioBuffer {
    const duration = 0.115;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let phase = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const freq = 240 * Math.pow(520 / 240, Math.min(1, t / 0.085));
      phase += freq / ctx.sampleRate;
      const sample = this.triangleWave(phase);
      const env = t < 0.01 ? t / 0.01 : Math.pow(1 - (t - 0.01) / (duration - 0.01), 2.2);
      data[i] = sample * env * 0.42;
    }

    return buffer;
  }

  private buildScoreBuffer(ctx: AudioContext): AudioBuffer {
    const duration = 0.21;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);

    this.mixSquareTone(data, ctx.sampleRate, 659.25, 0, 0.075, 0.2); // E5
    this.mixSquareTone(data, ctx.sampleRate, 987.77, 0.065, 0.135, 0.22); // B5

    return buffer;
  }

  private buildCollisionBuffer(ctx: AudioContext): AudioBuffer {
    const duration = 0.23;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let phase = 0;
    let filteredNoise = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const progress = Math.min(1, t / duration);

      // Descending sawtooth impact thud
      const freq = 190 * Math.pow(52 / 190, progress);
      phase += freq / ctx.sampleRate;
      const saw = (phase % 1) * 2 - 1;
      const thudEnv = Math.pow(1 - progress, 1.8);

      // Low-pass filtered white-noise crunch burst
      const white = Math.random() * 2 - 1;
      const alpha = Math.max(0.08, 0.45 * (1 - progress));
      filteredNoise += alpha * (white - filteredNoise);
      const noiseEnv = t < 0.18 ? Math.pow(1 - t / 0.18, 1.5) : 0;

      data[i] = Math.max(-1, Math.min(1, saw * thudEnv * 0.28 + filteredNoise * noiseEnv * 0.45));
    }

    return buffer;
  }

  private buildGameOverBuffer(ctx: AudioContext): AudioBuffer {
    const duration = 0.5;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Classic descending four-note arcade sting (D4 -> C4 -> A3 -> F3)
    this.mixSquareTone(data, ctx.sampleRate, 293.66, 0.0, 0.1, 0.19);
    this.mixSquareTone(data, ctx.sampleRate, 261.63, 0.1, 0.1, 0.19);
    this.mixSquareTone(data, ctx.sampleRate, 220.0, 0.2, 0.1, 0.19);
    this.mixSquareTone(data, ctx.sampleRate, 174.61, 0.3, 0.19, 0.21);

    return buffer;
  }

  private buildHighScoreBuffer(ctx: AudioContext): AudioBuffer {
    const duration = 0.58;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Bright ascending fanfare arpeggio (C5 -> E5 -> G5 -> C6)
    this.mixSquareTone(data, ctx.sampleRate, 523.25, 0.0, 0.11, 0.18);
    this.mixSquareTone(data, ctx.sampleRate, 659.25, 0.095, 0.11, 0.18);
    this.mixSquareTone(data, ctx.sampleRate, 783.99, 0.19, 0.11, 0.19);
    this.mixSquareTone(data, ctx.sampleRate, 1046.5, 0.285, 0.28, 0.22);

    return buffer;
  }

  private mixSquareTone(
    target: Float32Array,
    sampleRate: number,
    frequency: number,
    startSec: number,
    durationSec: number,
    peakAmplitude: number
  ): void {
    const startIdx = Math.max(0, Math.floor(startSec * sampleRate));
    const endIdx = Math.min(target.length, Math.ceil((startSec + durationSec) * sampleRate));
    const length = Math.max(1, endIdx - startIdx);

    let phase = 0;
    for (let i = startIdx; i < endIdx; i++) {
      const localT = (i - startIdx) / sampleRate;
      const norm = (i - startIdx) / length;
      phase += frequency / sampleRate;

      const wave = (phase % 1) < 0.5 ? 1 : -1;
      const attack = localT < 0.006 ? localT / 0.006 : 1;
      const decay = Math.pow(1 - norm, 1.45);
      const next = target[i] + wave * attack * decay * peakAmplitude;
      target[i] = Math.max(-1, Math.min(1, next));
    }
  }

  private triangleWave(phase: number): number {
    const frac = phase % 1;
    return frac < 0.5 ? frac * 4 - 1 : 3 - frac * 4;
  }

  private loadMutedPreference(): boolean {
    try {
      return localStorage.getItem(this.storageKey) === '1';
    } catch {
      return false;
    }
  }
}
