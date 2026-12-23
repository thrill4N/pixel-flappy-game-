/**
 * Shared domain types for Pixel Flap.
 * Keeping these contracts separate avoids circular imports between the
 * React UI layer, persistence service, and Phaser game engine classes.
 */

export type AvatarId = 'red' | 'blue' | 'green' | 'yellow';

export type BackgroundId =
  | 'classic_hills'
  | 'city_night'
  | 'sunset_wild'
  | 'sunset_city';

export type AppScreen = 'REGISTRATION' | 'PLAYING';

export interface AvatarOption {
  id: AvatarId;
  name: string;
  swatchHex: string;
  spriteSheet: string;
  previewIcon: string;
}

export interface BackgroundOption {
  id: BackgroundId;
  name: string;
  subtitle: string;
  assetPath: string;
}

export interface PlayerProfile {
  name: string;
  avatarId: AvatarId;
  backgroundId: BackgroundId;
  bestScore: number;
  lastPlayedAt: number;
}

export interface MedalInfo {
  label: string;
  fill: number;
  hi: number;
  shade: number;
}

export interface GameStartOptions {
  playerName: string;
  avatarFile: string;
  backgroundFile: string;
  bestScore: number;
  onScoreUpdate?: (score: number, bestScore: number) => void;
  onOpenSetup?: () => void;
}
