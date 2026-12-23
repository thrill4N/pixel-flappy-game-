import { GAME_CONFIG } from '../config/gameConfig';
import { getPhaser, type PhaserGameObject, type PhaserSceneInstance } from './phaserGlobal';

interface PipePair {
  top: PhaserGameObject;
  bottom: PhaserGameObject;
  scored: boolean;
}

/**
 * Manages endless pipe pair spawning, movement, scoring checks, and cleanup.
 */
export class PipeManager {
  private readonly group: PhaserGameObject;
  private readonly pairs: PipePair[] = [];
  private spawnTimerMs = 0;

  constructor(scene: PhaserSceneInstance) {
    this.group = scene.physics.add.group({
      allowGravity: false,
      immovable: true,
    });
  }

  /** Physics group registered against the Bird for crash overlaps. */
  public get physicsGroup(): PhaserGameObject {
    return this.group;
  }

  /** Reset the spawn clock so the next pipe waits a full interval. */
  public resetSpawnTimer(): void {
    this.spawnTimerMs = 0;
  }

  /** Create a matched top/bottom pipe pair with flipped top rim facing the gap. */
  public spawnPair(): void {
    const Phaser = getPhaser();
    const { pipes, physics } = GAME_CONFIG;
    const gapCenterY = Phaser.Math.Between(pipes.minCenterY, pipes.maxCenterY);

    const topPipe = this.group.create(
      pipes.spawnX,
      gapCenterY - physics.pipeGap / 2 - pipes.halfHeight,
      'column'
    );
    topPipe.setDepth(2);
    topPipe.setFlipY(true);
    topPipe.body.allowGravity = false;
    topPipe.body.immovable = true;
    topPipe.setVelocityX(-physics.pipeSpeed);

    const bottomPipe = this.group.create(
      pipes.spawnX,
      gapCenterY + physics.pipeGap / 2 + pipes.halfHeight,
      'column'
    );
    bottomPipe.setDepth(2);
    bottomPipe.body.allowGravity = false;
    bottomPipe.body.immovable = true;
    bottomPipe.setVelocityX(-physics.pipeSpeed);

    this.pairs.push({
      top: topPipe,
      bottom: bottomPipe,
      scored: false,
    });
  }

  /**
   * Advance pipe spawning, destroy off-screen pipes, and report newly cleared pairs.
   */
  public update(deltaMs: number, birdX: number, onScore: () => void): void {
    this.spawnTimerMs += deltaMs;
    if (this.spawnTimerMs >= GAME_CONFIG.physics.pipeSpawnMs) {
      this.spawnTimerMs -= GAME_CONFIG.physics.pipeSpawnMs;
      this.spawnPair();
    }

    for (let i = this.pairs.length - 1; i >= 0; i--) {
      const pair = this.pairs[i];

      if (!pair.scored && pair.top.x < birdX) {
        pair.scored = true;
        onScore();
      }

      if (pair.top.x < GAME_CONFIG.pipes.despawnX) {
        pair.top.destroy();
        pair.bottom.destroy();
        this.pairs.splice(i, 1);
      }
    }
  }

  /** Stop all pipes immediately when the player crashes. */
  public freezeAll(): void {
    this.group.setVelocityX(0);
  }
}
