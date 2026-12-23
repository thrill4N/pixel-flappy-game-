/**
 * Accessor for the Phaser 3 global loaded in index.html.
 * Keeping the global lookup in one place keeps the OOP game classes decoupled
 * from window-level scripts and gives TypeScript a single typed boundary.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type PhaserNamespace = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type PhaserSceneInstance = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type PhaserGameObject = any;

declare global {
  interface Window {
    Phaser?: PhaserNamespace;
  }
}

export function getPhaser(): PhaserNamespace {
  if (!window.Phaser) {
    throw new Error('Phaser library failed to load before starting Pixel Flap.');
  }
  return window.Phaser;
}
