import { resolveMedal } from '../config/gameConfig';
import type { PhaserGameObject, PhaserSceneInstance } from './phaserGlobal';
import { PixelUiRenderer } from './PixelUiRenderer';

export interface ScoreboardCallbacks {
  onPlayAgain: () => void;
  onOpenSetup: () => void;
}

/**
 * Renders the 2D pixel-art Game Over overlay, medal plaque, animated score
 * count-up, NEW badge, and Play Again / Setup push buttons.
 */
export class ScoreboardOverlay {
  private readonly uiRenderer: PixelUiRenderer;
  private readonly group: PhaserGameObject;

  constructor(
    scene: PhaserSceneInstance,
    uiRenderer: PixelUiRenderer = new PixelUiRenderer()
  ) {
    this.uiRenderer = uiRenderer;
    this.group = scene.add.group();
  }

  public show(
    scene: PhaserSceneInstance,
    params: {
      playerName: string;
      score: number;
      bestScore: number;
      isNewBest: boolean;
    },
    callbacks: ScoreboardCallbacks
  ): void {
    const { playerName, score, bestScore, isNewBest } = params;
    const cx = 400;
    const cy = 280;

    // Dim scrim over the frozen world
    const overlay = scene.add
      .rectangle(400, 300, 800, 600, 0x0d0e17, 0.48)
      .setDepth(19);
    this.group.add(overlay);

    // Hard pixel drop shadow + Game Over title
    const gameOverShadow = scene.add
      .text(cx + 4, cy - 144, 'GAME OVER', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '34px',
        color: '#0d0e17',
      })
      .setOrigin(0.5)
      .setDepth(20);

    const gameOverTitle = scene.add
      .text(cx, cy - 148, 'GAME OVER', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '34px',
        color: '#ef7d57',
        stroke: '#0d0e17',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(20);

    const pilotLabel = scene.add
      .text(cx, cy - 108, playerName.toUpperCase(), {
        fontFamily: '"Pixelify Sans", sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffcd75',
        stroke: '#0d0e17',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.group.addMultiple([gameOverShadow, gameOverTitle, pilotLabel]);

    // Stepped parchment plaque (380x192)
    const plaqueW = 380;
    const plaqueH = 192;
    const plaqueX = cx - plaqueW / 2;
    const plaqueY = cy - 86;

    const panelGfx = scene.add.graphics().setDepth(20);
    this.uiRenderer.drawSteppedBox(
      panelGfx,
      plaqueX,
      plaqueY,
      plaqueW,
      plaqueH,
      0xded895,
      0xf8f4c4,
      0xb5a65e,
      0x2c1e31
    );

    // Vertical divider separating medal and score columns
    panelGfx.fillStyle(0xb5a65e, 1);
    panelGfx.fillRect(cx - 12, plaqueY + 22, 4, plaqueH - 44);
    this.group.add(panelGfx);

    // Medal column (left)
    const medalCenterX = cx - 98;
    const medalHeader = scene.add
      .text(medalCenterX, plaqueY + 30, 'MEDAL', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        color: '#a35d2d',
      })
      .setOrigin(0.5)
      .setDepth(21);
    this.group.add(medalHeader);

    const medal = resolveMedal(score);
    const medalGfx = scene.add.graphics().setDepth(21);
    this.uiRenderer.drawMedal(medalGfx, medalCenterX, plaqueY + 94, medal);
    this.group.add(medalGfx);

    const medalFooter = scene.add
      .text(medalCenterX, plaqueY + 148, medal ? medal.label : 'NONE', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '10px',
        color: medal ? '#543847' : '#8f8650',
      })
      .setOrigin(0.5)
      .setDepth(21);
    this.group.add(medalFooter);

    // Score & Best column (right)
    const rightX = plaqueX + plaqueW - 26;

    const scoreLabel = scene.add
      .text(rightX, plaqueY + 30, 'SCORE', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        color: '#a35d2d',
      })
      .setOrigin(1, 0.5)
      .setDepth(21);

    const scoreVal = scene.add
      .text(rightX, plaqueY + 64, '0', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '24px',
        color: '#ffffff',
        stroke: '#2c1e31',
        strokeThickness: 6,
      })
      .setOrigin(1, 0.5)
      .setDepth(21);

    const bestLabel = scene.add
      .text(rightX, plaqueY + 106, 'BEST', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        color: '#a35d2d',
      })
      .setOrigin(1, 0.5)
      .setDepth(21);

    const bestVal = scene.add
      .text(rightX, plaqueY + 140, String(bestScore), {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '24px',
        color: '#ffcd75',
        stroke: '#2c1e31',
        strokeThickness: 6,
      })
      .setOrigin(1, 0.5)
      .setDepth(21);

    this.group.addMultiple([scoreLabel, scoreVal, bestLabel, bestVal]);

    if (isNewBest) {
      const newGfx = scene.add.graphics().setDepth(21);
      newGfx.fillStyle(0x2c1e31, 1);
      newGfx.fillRect(rightX - 108, plaqueY + 95, 44, 20);
      newGfx.fillStyle(0xe43b44, 1);
      newGfx.fillRect(rightX - 106, plaqueY + 97, 40, 16);

      const newText = scene.add
        .text(rightX - 86, plaqueY + 105, 'NEW', {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '9px',
          color: '#ffffff',
        })
        .setOrigin(0.5)
        .setDepth(22);

      this.group.addMultiple([newGfx, newText]);
    }

    // Smooth retro score count-up tween
    if (score > 0) {
      const counter = { val: 0 };
      scene.tweens.add({
        targets: counter,
        val: score,
        duration: Math.min(550, Math.max(200, score * 35)),
        ease: 'Linear',
        onUpdate: () => {
          scoreVal.setText(String(Math.floor(counter.val)));
        },
        onComplete: () => {
          scoreVal.setText(String(score));
        },
      });
    }

    // Action buttons beneath the plaque
    this.uiRenderer.createButton(
      scene,
      this.group,
      cx - 96,
      cy + 148,
      176,
      46,
      'PLAY AGAIN',
      { fill: 0x38b764, hi: 0x73cd4b, shade: 0x257179, text: '#0d1b12' },
      callbacks.onPlayAgain
    );

    this.uiRenderer.createButton(
      scene,
      this.group,
      cx + 96,
      cy + 148,
      176,
      46,
      'SETUP',
      { fill: 0x3e476b, hi: 0x5b6899, shade: 0x282e47, text: '#f4f4f4' },
      callbacks.onOpenSetup
    );

    const hintText = scene.add
      .text(cx, cy + 194, 'PRESS SPACE TO RETRY', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '10px',
        color: '#ffffff',
        stroke: '#0d0e17',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(21);
    this.group.add(hintText);
  }
}
