import { GAME_CONFIG } from '../config/gameConfig';
import type { GameStartOptions } from '../types/game';
import { FlappyScene } from './FlappyScene';
import { getPhaser, type PhaserGameObject } from './phaserGlobal';
import { SoundManager } from './SoundManager';

/**
 * High-level facade that owns the Phaser.Game instance lifecycle and binds
 * full-viewport pointer taps (including letterbox areas on mobile portrait screens).
 */
export class FlappyGameEngine {
  private readonly containerId: string;
  private readonly sound: SoundManager;
  private game: PhaserGameObject = null;
  private sceneController: FlappyScene | null = null;
  private containerTapHandler: ((event: PointerEvent) => void) | null = null;
  private activeOptions: GameStartOptions = {
    playerName: 'Player 1',
    avatarFile: 'assets/birds/bird_red.png',
    backgroundFile: 'assets/backgrounds/background.png',
    bestScore: 0,
  };

  constructor(
    containerId: string = 'game-container',
    sound: SoundManager = new SoundManager()
  ) {
    this.containerId = containerId;
    this.sound = sound;
  }

  /** Current mute state synced with localStorage. */
  public isMuted(): boolean {
    return this.sound.isMuted();
  }

  /** Update mute state immediately during gameplay or setup. */
  public setMuted(muted: boolean): void {
    this.sound.setMuted(muted);
  }

  /** Boot a fresh Phaser game instance configured for the active pilot. */
  public start(options: GameStartOptions): void {
    this.destroy();

    this.activeOptions = {
      playerName: options.playerName || 'Player 1',
      avatarFile: options.avatarFile,
      backgroundFile: options.backgroundFile,
      bestScore: options.bestScore || 0,
      onScoreUpdate: options.onScoreUpdate,
      onOpenSetup: options.onOpenSetup,
    };

    if (typeof options.muted === 'boolean') {
      this.sound.setMuted(options.muted);
    }

    const Phaser = getPhaser();
    const { world, physics } = GAME_CONFIG;

    this.sceneController = new FlappyScene(() => this.activeOptions, this.sound);

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      width: world.width,
      height: world.height,
      pixelArt: true,
      audio: {
        disableWebAudio: false,
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        parent: this.containerId,
        width: world.width,
        height: world.height,
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: physics.gravityY },
          debug: false,
        },
      },
      scene: this.sceneController.toPhaserSceneConfig(),
    });

    this.bindContainerTapFallback();
  }

  /** Tear down the running Phaser instance and detach DOM listeners cleanly. */
  public destroy(): void {
    const container = document.getElementById(this.containerId);
    if (container && this.containerTapHandler) {
      container.removeEventListener('pointerdown', this.containerTapHandler);
      this.containerTapHandler = null;
    }

    this.sound.detachPhaserSound();

    if (this.game) {
      this.game.destroy(true);
      this.game = null;
    }

    this.sceneController = null;
  }

  private bindContainerTapFallback(): void {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    // Allow tapping outside the scaled canvas in portrait letterboxing on mobile.
    this.containerTapHandler = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && target.tagName !== 'CANVAS') {
        this.sceneController?.handleActionInput();
      }
    };
    container.addEventListener('pointerdown', this.containerTapHandler);
  }
}
