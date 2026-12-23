import { GAME_CONFIG } from '../config/gameConfig';
import type { PhaserGameObject, PhaserSceneInstance } from './phaserGlobal';

/**
 * Encapsulates the player's animated Flappy Bird sprite, wing-flap animation,
 * idle hover motion, gravity activation, and pitch tilting.
 */
export class Bird {
  private readonly sprite: PhaserGameObject;
  private hoverTime = 0;

  constructor(scene: PhaserSceneInstance, textureKey: string = 'bird') {
    const cfg = GAME_CONFIG.bird;

    // Recreate the flap animation so switching bird colors updates frames cleanly.
    if (scene.anims.exists('flap')) {
      scene.anims.remove('flap');
    }
    scene.anims.create({
      key: 'flap',
      frames: scene.anims.generateFrameNumbers(textureKey, {
        frames: [...cfg.flapFrames],
      }),
      frameRate: cfg.flapFps,
      repeat: -1,
    });

    this.sprite = scene.physics.add
      .sprite(cfg.startX, cfg.startY, textureKey)
      .setScale(cfg.scale)
      .setDepth(6);

    this.sprite.setCollideWorldBounds(true);
    this.sprite.body.allowGravity = false;
    this.sprite.play('flap');
  }

  /** Underlying Phaser Arcade Sprite used for physics colliders and x/y reads. */
  public get gameObject(): PhaserGameObject {
    return this.sprite;
  }

  public get x(): number {
    return this.sprite.x;
  }

  /** Enable gravity once the player makes their first flap. */
  public enableGravity(): void {
    this.sprite.body.allowGravity = true;
  }

  /** Apply upward flap impulse and tilt nose upward. */
  public flap(): void {
    this.sprite.setVelocityY(GAME_CONFIG.physics.flapVelocity);
    this.sprite.angle = GAME_CONFIG.bird.flapAngle;
  }

  /** Gentle sine-wave bobbing before the run starts. */
  public updateHover(dt: number): void {
    const cfg = GAME_CONFIG.bird;
    this.hoverTime += dt * cfg.hoverSpeed;
    this.sprite.y = cfg.startY + Math.sin(this.hoverTime) * cfg.hoverAmplitude;
  }

  /** Smoothly pitch the bird downward while falling and back upward on lift. */
  public updateTilt(dt: number): void {
    const cfg = GAME_CONFIG.bird;
    if (this.sprite.body.velocity.y > cfg.diveThresholdVelocity) {
      this.sprite.angle = Math.min(
        cfg.maxDiveAngle,
        this.sprite.angle + cfg.diveRotateSpeed * dt
      );
    } else if (this.sprite.angle > cfg.flapAngle) {
      this.sprite.angle = Math.max(
        cfg.flapAngle,
        this.sprite.angle - cfg.recoverRotateSpeed * dt
      );
    }
  }

  /** Pitch downward after a mid-air crash until landing on the ground. */
  public updateCrashTilt(dt: number): void {
    const cfg = GAME_CONFIG.bird;
    if (this.sprite.angle < cfg.crashDiveAngle) {
      this.sprite.angle = Math.min(
        cfg.crashDiveAngle,
        this.sprite.angle + cfg.crashRotateSpeed * dt
      );
    }
  }

  /** Freeze wing animation and stop upward momentum on impact. */
  public onCrash(): void {
    this.sprite.anims.stop();
    this.sprite.setFrame(1);
    if (this.sprite.body.velocity.y < 0) {
      this.sprite.setVelocityY(0);
    }
  }

  /** Halt all physics movement once the bird rests on the ground. */
  public onGroundHit(): void {
    this.sprite.setVelocity(0, 0);
    this.sprite.body.allowGravity = false;
  }
}
