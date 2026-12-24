import type { AvatarOption, BackgroundOption, MedalInfo } from '../types/game';

/**
 * Centralized gameplay constants, asset paths, and visual catalogs.
 * All physics and layout values mirror the original tuning exactly.
 */
export const GAME_CONFIG = {
  world: {
    width: 800,
    height: 600,
    bgHeight: 504,
    bgScrollSpeed: 20,
    roadY: 568,
    roadHeight: 66,
    roadScale: 2,
    groundY: 576,
    groundHeight: 116,
  },
  physics: {
    gravityY: 600,
    flapVelocity: -240,
    pipeSpeed: 175,
    pipeGap: 148,
    pipeSpawnMs: 1450,
  },
  bird: {
    startX: 180,
    startY: 240,
    scale: 2,
    frameWidth: 17,
    frameHeight: 12,
    flapFrames: [0, 1, 2, 1] as number[],
    flapFps: 10,
    flapAngle: -22,
    maxDiveAngle: 70,
    crashDiveAngle: 75,
    diveThresholdVelocity: 40,
    diveRotateSpeed: 180,
    recoverRotateSpeed: 220,
    crashRotateSpeed: 260,
    hoverSpeed: 4,
    hoverAmplitude: 8,
  },
  pipes: {
    minCenterY: 135,
    maxCenterY: 365,
    spawnX: 840,
    halfHeight: 250,
    despawnX: -50,
  },
  ui: {
    restartDelayMs: 350,
    previewFlapIntervalMs: 130,
  },
  audio: {
    gameOverDelayMs: 220,
    highScoreDelayMs: 720,
    cooldownsMs: {
      flap: 60,
      score: 80,
      collision: 200,
      gameOver: 400,
      highScore: 400,
    },
  },
} as const;

export const STORAGE_KEYS = {
  players: 'flappy_registered_players_v1',
  activePlayer: 'flappy_active_player_v1',
  muted: 'flappy_sound_muted_v1',
} as const;

/** Audio cache keys registered directly inside Phaser's audio system. */
export const SOUND_KEYS = {
  flap: 'sfx_flap',
  score: 'sfx_score',
  collision: 'sfx_collision',
  gameOver: 'sfx_gameover',
  highScore: 'sfx_highscore',
} as const;

export const ENVIRONMENT_ASSETS = {
  column: 'assets/environment/column.png',
  road: 'assets/environment/road.png',
} as const;

export const AVATARS: AvatarOption[] = [
  {
    id: 'red',
    name: 'Red Bird',
    swatchHex: '#f93a1c',
    spriteSheet: 'assets/birds/bird_red.png',
    previewIcon: 'assets/birds/bird_red_icon.png',
  },
  {
    id: 'blue',
    name: 'Blue Bird',
    swatchHex: '#2d9cf0',
    spriteSheet: 'assets/birds/bird_blue.png',
    previewIcon: 'assets/birds/bird_blue_icon.png',
  },
  {
    id: 'green',
    name: 'Green Bird',
    swatchHex: '#3ebc44',
    spriteSheet: 'assets/birds/bird_green.png',
    previewIcon: 'assets/birds/bird_green_icon.png',
  },
  {
    id: 'yellow',
    name: 'Yellow Bird',
    swatchHex: '#f8ca24',
    spriteSheet: 'assets/birds/bird_yellow.png',
    previewIcon: 'assets/birds/bird_yellow_icon.png',
  },
];

export const BACKGROUNDS: BackgroundOption[] = [
  {
    id: 'classic_hills',
    name: 'Sunlit Hills',
    subtitle: 'Existing daylight sky',
    assetPath: 'assets/backgrounds/background.png',
  },
  {
    id: 'city_night',
    name: 'City Night Skyline',
    subtitle: 'Moonlit glowing towers',
    assetPath: 'assets/backgrounds/bg_city_night.png',
  },
  {
    id: 'sunset_wild',
    name: 'Sunset Wild Skyline',
    subtitle: 'Canyon mesas & pines',
    assetPath: 'assets/backgrounds/bg_sunset_wild.png',
  },
  {
    id: 'sunset_city',
    name: 'Sunset City Skyline',
    subtitle: 'Twilight city & bridges',
    assetPath: 'assets/backgrounds/bg_sunset_city.png',
  },
];

export const MEDAL_TIERS: Array<{ minScore: number; medal: MedalInfo }> = [
  {
    minScore: 50,
    medal: { label: 'PLATINUM', fill: 0x73eff7, hi: 0xffffff, shade: 0x3b9dc9 },
  },
  {
    minScore: 30,
    medal: { label: 'GOLD', fill: 0xffcd75, hi: 0xfff3b8, shade: 0xd48e2a },
  },
  {
    minScore: 15,
    medal: { label: 'SILVER', fill: 0xcfd8e3, hi: 0xffffff, shade: 0x8b9bb4 },
  },
  {
    minScore: 5,
    medal: { label: 'BRONZE', fill: 0xd98245, hi: 0xf7b97e, shade: 0x94481d },
  },
];

/**
 * Returns the highest medal tier earned for a given score, or null if none.
 */
export function resolveMedal(score: number): MedalInfo | null {
  for (const tier of MEDAL_TIERS) {
    if (score >= tier.minScore) {
      return tier.medal;
    }
  }
  return null;
}
