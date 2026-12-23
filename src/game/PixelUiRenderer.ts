import type { MedalInfo } from '../types/game';
import type { PhaserGameObject, PhaserSceneInstance } from './phaserGlobal';

export interface PixelButtonColors {
  fill: number;
  hi: number;
  shade: number;
  text: string;
}

/**
 * Draws crisp 2D pixel-art plaques, medals, and interactive push buttons
 * directly onto Phaser Graphics layers so visuals stay sharp at any scale.
 */
export class PixelUiRenderer {
  /** Draw a stepped pixel-bordered box with beveled highlights and corner rivets. */
  public drawSteppedBox(
    gfx: PhaserGameObject,
    x: number,
    y: number,
    w: number,
    h: number,
    fill: number,
    hi: number,
    shade: number,
    border: number
  ): void {
    // Hard pixel drop-shadow
    gfx.fillStyle(border, 1);
    gfx.fillRect(x + 6, y + 6, w, h);

    // Outer stepped 4px pixel outline
    gfx.fillStyle(border, 1);
    gfx.fillRect(x + 4, y, w - 8, h);
    gfx.fillRect(x, y + 4, w, h - 8);

    // Inner panel body
    gfx.fillStyle(fill, 1);
    gfx.fillRect(x + 4, y + 4, w - 8, h - 8);

    // Top and left highlight bevel
    gfx.fillStyle(hi, 1);
    gfx.fillRect(x + 4, y + 4, w - 8, 4);
    gfx.fillRect(x + 4, y + 4, 4, h - 8);

    // Bottom and right shadow bevel
    gfx.fillStyle(shade, 1);
    gfx.fillRect(x + 8, y + h - 8, w - 12, 4);
    gfx.fillRect(x + w - 8, y + 8, 4, h - 12);

    // Corner pixel rivets
    gfx.fillStyle(shade, 1);
    gfx.fillRect(x + 12, y + 12, 4, 4);
    gfx.fillRect(x + w - 16, y + 12, 4, 4);
    gfx.fillRect(x + 12, y + h - 16, 4, 4);
    gfx.fillRect(x + w - 16, y + h - 16, 4, 4);
  }

  /** Render an 8x8 pixel-grid medal icon (or recessed empty slot if null). */
  public drawMedal(
    gfx: PhaserGameObject,
    cx: number,
    cy: number,
    medal: MedalInfo | null
  ): void {
    const pixelSize = 4;
    const outline = 0x2c1e31;
    const rows = medal
      ? [
          '..OOOO..',
          '.OHHHHO.',
          'OHFFFFFO',
          'OHFFHFFO',
          'OFFFFFSO',
          'OFFFFSSO',
          '.OSSSSO.',
          '..OOOO..',
        ]
      : [
          '..OOOO..',
          '.OSSSSO.',
          'OSFFFFSO',
          'OSFFFFSO',
          'OSFFFFSO',
          'OSFFFFSO',
          '.OSSSSO.',
          '..OOOO..',
        ];

    const startX = cx - (rows[0].length * pixelSize) / 2;
    const startY = cy - (rows.length * pixelSize) / 2;

    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < rows[r].length; c++) {
        const ch = rows[r][c];
        if (ch === '.') continue;

        let color = outline;
        if (medal) {
          if (ch === 'F') color = medal.fill;
          else if (ch === 'H') color = medal.hi;
          else if (ch === 'S') color = medal.shade;
        } else {
          if (ch === 'F') color = 0xc2b874;
          else if (ch === 'S') color = 0xa69b58;
          else if (ch === 'O') color = 0x736939;
        }

        gfx.fillStyle(color, 1);
        gfx.fillRect(startX + c * pixelSize, startY + r * pixelSize, pixelSize, pixelSize);
      }
    }
  }

  /** Create a beveled interactive pixel-art button attached to a Phaser group. */
  public createButton(
    scene: PhaserSceneInstance,
    group: PhaserGameObject,
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    colors: PixelButtonColors,
    onClick: () => void
  ): void {
    const gfx = scene.add.graphics().setDepth(21);

    const drawButton = (pressed: boolean) => {
      gfx.clear();
      const offset = pressed ? 2 : 0;
      const bx = x - w / 2 + offset;
      const by = y - h / 2 + offset;

      if (!pressed) {
        gfx.fillStyle(0x0d0e17, 1);
        gfx.fillRect(bx + 4, by + 4, w, h);
      }
      gfx.fillStyle(0x0d0e17, 1);
      gfx.fillRect(bx, by, w, h);

      gfx.fillStyle(colors.fill, 1);
      gfx.fillRect(bx + 4, by + 4, w - 8, h - 8);

      gfx.fillStyle(colors.hi, 1);
      gfx.fillRect(bx + 4, by + 4, w - 8, 4);
      gfx.fillRect(bx + 4, by + 4, 4, h - 8);

      gfx.fillStyle(colors.shade, 1);
      gfx.fillRect(bx + 8, by + h - 8, w - 12, 4);
      gfx.fillRect(bx + w - 8, by + 8, 4, h - 12);
    };

    drawButton(false);

    const btnText = scene.add
      .text(x, y, label, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '13px',
        color: colors.text,
      })
      .setOrigin(0.5)
      .setDepth(22);

    const hitZone = scene.add
      .zone(x, y, w, h)
      .setInteractive({ useHandCursor: true })
      .setDepth(23);

    hitZone.on('pointerover', () => {
      btnText.setScale(1.04);
    });
    hitZone.on('pointerout', () => {
      btnText.setScale(1);
      drawButton(false);
    });
    hitZone.on(
      'pointerdown',
      (_pointer: unknown, _localX: number, _localY: number, event?: Event) => {
        if (event && typeof event.stopPropagation === 'function') {
          event.stopPropagation();
        }
        drawButton(true);
        btnText.setPosition(x + 2, y + 2);
        onClick();
      }
    );

    group.addMultiple([gfx, btnText, hitZone]);
  }
}
