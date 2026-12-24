import { ENVIRONMENT_ASSETS, GAME_CONFIG } from '../config/gameConfig';
import type { GameStartOptions } from '../types/game';
import { Bird } from './Bird';
import { getPhaser, type PhaserGameObject, type PhaserSceneInstance } from './phaserGlobal';
import { PipeManager } from './PipeManager';
import { ScoreboardOverlay } from './ScoreboardOverlay';
import { SoundManager } from './SoundManager';

/**
 * Coordinates the main Phaser gameplay scene: parallax sky/road, Bird entity,
 * PipeManager, HUD counters, keyboard/pointer inputs, collisions, and Game Over.
 */
export class FlappyScene {
  private readonly getOptions: () => GameStartOptions;
  private readonly sound: SoundManager;
  private activeScene: PhaserSceneInstance = null;

  private background: PhaserGameObject = null;
  private roadVisual: PhaserGameObject = null;
  private bird: Bird | null = null;
  private pipes: PipeManager | null = null;
  private scoreboard: ScoreboardOverlay | null = null;

  private keySpace: PhaserGameObject = null;
  private keyUp: PhaserGameObject = null;
  private keyW: PhaserGameObject = null;

  private scoreText: PhaserGameObject = null;
  private bestHudText: PhaserGameObject = null;
  private startText: PhaserGameObject = null;

  private isGameStarted = false;
  private isGameOver = false;
  private hasLanded = false;
  private restartReady = false;
  private setupButtonClicked = false;
  private hasPlayedCollision = false;
  private hasPlayedGameOver = false;
  private hasPlayedHighScore = false;
  private score = 0;
  private bestScore = 0;

  constructor(
    getOptions: () => GameStartOptions,
    sound: SoundManager = new SoundManager()
  ) {
    this.getOptions = getOptions;
    this.sound = sound;
  }

  /** Build the Phaser scene lifecycle object bound to this controller instance. */
  public toPhaserSceneConfig(): {
    preload: () => void;
    create: () => void;
    update: (time: number, delta: number) => void;
  } {
    const controller = this;
    return {
      preload(this: PhaserSceneInstance) {
        controller.preload(this);
      },
      create(this: PhaserSceneInstance) {
        controller.create(this);
      },
      update(this: PhaserSceneInstance, _time: number, delta: number) {
        controller.update(this, delta);
      },
    };
  }

  /** Handle flap/start/retry input from keyboard, canvas, or outer letterbox taps. */
  public handleActionInput(): void {
    if (!this.activeScene || !this.bird || !this.pipes) return;

    if (this.isGameOver) {
      if (this.restartReady) {
        this.activeScene.scene.restart();
      }
      return;
    }

    if (!this.isGameStarted) {
      this.isGameStarted = true;
      this.bird.enableGravity();
      this.startText.setVisible(false);
      this.pipes.spawnPair();
      this.pipes.resetSpawnTimer();
    }

    this.sound.unlock();
    this.bird.flap();
    this.sound.playFlap();
  }

  private preload(scene: PhaserSceneInstance): void {
    const options = this.getOptions();
    scene.load.image('background', options.backgroundFile);
    scene.load.image('road', ENVIRONMENT_ASSETS.road);
    scene.load.image('column', ENVIRONMENT_ASSETS.column);
    scene.load.spritesheet('bird', options.avatarFile, {
      frameWidth: GAME_CONFIG.bird.frameWidth,
      frameHeight: GAME_CONFIG.bird.frameHeight,
    });
  }

  private create(scene: PhaserSceneInstance): void {
    const Phaser = getPhaser();
    const options = this.getOptions();
    const { world } = GAME_CONFIG;

    this.activeScene = scene;
    this.isGameStarted = false;
    this.isGameOver = false;
    this.hasLanded = false;
    this.restartReady = false;
    this.setupButtonClicked = false;
    this.hasPlayedCollision = false;
    this.hasPlayedGameOver = false;
    this.hasPlayedHighScore = false;
    this.score = 0;
    this.bestScore = options.bestScore || 0;

    // Bind Phaser's sound manager and clear any trailing audio from the previous run
    this.sound.attachScene(scene);
    this.sound.stopEndSounds();
    scene.events.once('shutdown', () => {
      this.sound.stopEndSounds();
    });

    // Scrolling sky background
    this.background = scene.add
      .tileSprite(0, 0, world.width, world.bgHeight, 'background')
      .setOrigin(0, 0)
      .setDepth(0);

    // Pipe obstacle manager (rendered behind the foreground road)
    this.pipes = new PipeManager(scene);

    // Foreground scrolling road visual + invisible physics ground collider
    this.roadVisual = scene.add
      .tileSprite(world.width / 2, world.roadY, world.width, world.roadHeight, 'road')
      .setScale(world.roadScale)
      .setDepth(5);
    const ground = scene.add.rectangle(
      world.width / 2,
      world.groundY,
      world.width,
      world.groundHeight
    );
    scene.physics.add.existing(ground, true);

    // Animated bird entity
    this.bird = new Bird(scene, 'bird');

    scene.physics.add.collider(
      this.bird.gameObject,
      ground,
      () => this.onGroundHit(scene),
      null,
      scene
    );
    scene.physics.add.overlap(
      this.bird.gameObject,
      this.pipes.physicsGroup,
      () => this.triggerCrash(scene),
      null,
      scene
    );

    // Keyboard & pointer input bindings
    this.keySpace = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyUp = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    this.keyW = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);

    scene.input.on('pointerdown', () => {
      if (this.setupButtonClicked) {
        this.setupButtonClicked = false;
        return;
      }
      this.handleActionInput();
    });

    this.createHud(scene, options.playerName);
    this.scoreboard = new ScoreboardOverlay(scene);
  }

  private createHud(scene: PhaserSceneInstance, playerName: string): void {
    scene.add
      .text(20, 20, playerName, {
        fontFamily: '"Pixelify Sans", sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0d0e17',
        strokeThickness: 6,
      })
      .setOrigin(0, 0)
      .setDepth(10);

    this.scoreText = scene.add
      .text(400, 52, '0', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '36px',
        color: '#ffffff',
        stroke: '#0d0e17',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.bestHudText = scene.add
      .text(780, 22, `BEST ${this.bestScore}`, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '14px',
        color: '#ffcd75',
        stroke: '#0d0e17',
        strokeThickness: 6,
      })
      .setOrigin(1, 0)
      .setDepth(10);

    this.startText = scene.add
      .text(400, 332, 'TAP, CLICK, OR PRESS SPACE', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '14px',
        color: '#ffcd75',
        backgroundColor: '#1a1c2c',
        stroke: '#0d0e17',
        strokeThickness: 4,
        padding: { x: 16, y: 12 },
      })
      .setOrigin(0.5)
      .setDepth(10);
  }

  private triggerCrash(scene: PhaserSceneInstance): void {
    if (this.isGameOver || !this.bird || !this.pipes || !this.scoreboard) return;
    this.isGameOver = true;

    this.pipes.freezeAll();
    this.bird.onCrash();

    if (!this.hasPlayedCollision) {
      this.hasPlayedCollision = true;
      this.sound.playCollision();
    }

    // Brief white impact flash and subtle screen shake
    scene.cameras.main.flash(160, 255, 255, 255);
    scene.cameras.main.shake(120, 0.008);

    const options = this.getOptions();
    const isNewBest = this.score > this.bestScore;
    if (isNewBest) {
      this.bestScore = this.score;
      options.bestScore = this.bestScore;
      this.bestHudText.setText(`BEST ${this.bestScore}`);
    }

    options.onScoreUpdate?.(this.score, this.bestScore);
    this.scoreText.setVisible(false);

    // Stagger Game Over and New High Score cues so each sound reads clearly
    // and is automatically cancelled by Phaser if the player restarts early.
    scene.time.delayedCall(GAME_CONFIG.audio.gameOverDelayMs, () => {
      if (this.isGameOver && !this.hasPlayedGameOver) {
        this.hasPlayedGameOver = true;
        this.sound.playGameOver();
      }
    });

    if (isNewBest) {
      scene.time.delayedCall(GAME_CONFIG.audio.highScoreDelayMs, () => {
        if (this.isGameOver && !this.hasPlayedHighScore) {
          this.hasPlayedHighScore = true;
          this.sound.playHighScore();
        }
      });
    }

    this.scoreboard.show(
      scene,
      {
        playerName: options.playerName,
        score: this.score,
        bestScore: this.bestScore,
        isNewBest,
      },
      {
        onPlayAgain: () => {
          if (this.restartReady) {
            scene.scene.restart();
          }
        },
        onOpenSetup: () => {
          this.setupButtonClicked = true;
          options.onOpenSetup?.();
        },
      }
    );

    scene.time.delayedCall(GAME_CONFIG.ui.restartDelayMs, () => {
      this.restartReady = true;
    });
  }

  private onGroundHit(scene: PhaserSceneInstance): void {
    if (this.hasLanded || !this.bird) return;
    this.hasLanded = true;

    if (!this.isGameOver) {
      this.triggerCrash(scene);
    }

    this.bird.onGroundHit();
  }

  private update(_scene: PhaserSceneInstance, delta: number): void {
    if (!this.bird || !this.pipes) return;

    const Phaser = getPhaser();
    const dt = delta / 1000;

    if (
      Phaser.Input.Keyboard.JustDown(this.keySpace) ||
      Phaser.Input.Keyboard.JustDown(this.keyUp) ||
      Phaser.Input.Keyboard.JustDown(this.keyW)
    ) {
      this.handleActionInput();
    }

    if (!this.isGameOver) {
      this.roadVisual.tilePositionX += (GAME_CONFIG.physics.pipeSpeed * dt) / 2;
      this.background.tilePositionX += GAME_CONFIG.world.bgScrollSpeed * dt;
    }

    if (!this.isGameStarted) {
      this.bird.updateHover(dt);
      return;
    }

    if (this.isGameOver) {
      if (!this.hasLanded) {
        this.bird.updateCrashTilt(dt);
      }
      return;
    }

    this.bird.updateTilt(dt);
    this.pipes.update(delta, this.bird.x, () => {
      if (this.isGameOver) return;
      this.score += 1;
      this.scoreText.setText(String(this.score));
      this.sound.playScore();
    });
  }
}
