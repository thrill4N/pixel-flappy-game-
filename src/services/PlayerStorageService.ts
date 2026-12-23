import { STORAGE_KEYS } from '../config/gameConfig';
import type { AvatarId, BackgroundId, PlayerProfile } from '../types/game';

/**
 * Encapsulates browser localStorage access for registered pilots and scores.
 * All storage calls are guarded so restricted browsing modes never throw.
 */
export class PlayerStorageService {
  private readonly playersKey: string;
  private readonly activePlayerKey: string;

  constructor(
    playersKey: string = STORAGE_KEYS.players,
    activePlayerKey: string = STORAGE_KEYS.activePlayer
  ) {
    this.playersKey = playersKey;
    this.activePlayerKey = activePlayerKey;
  }

  /** Load all saved player profiles from localStorage. */
  public loadPlayers(): PlayerProfile[] {
    try {
      const raw = localStorage.getItem(this.playersKey);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as PlayerProfile[]) : [];
    } catch {
      return [];
    }
  }

  /** Persist the full list of player profiles to localStorage. */
  public savePlayers(players: PlayerProfile[]): void {
    try {
      localStorage.setItem(this.playersKey, JSON.stringify(players));
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }

  /** Retrieve the last active pilot name used on this device. */
  public getActivePlayerName(): string {
    try {
      return localStorage.getItem(this.activePlayerKey) ?? '';
    } catch {
      return '';
    }
  }

  /** Save the active pilot name for convenience on return visits. */
  public setActivePlayerName(name: string): void {
    try {
      localStorage.setItem(this.activePlayerKey, name);
    } catch {
      // Ignore storage errors
    }
  }

  /** Case-insensitive lookup for an existing pilot profile. */
  public findByName(
    players: PlayerProfile[],
    name: string
  ): PlayerProfile | undefined {
    const normalized = name.trim().toLowerCase();
    if (!normalized) return undefined;
    return players.find((p) => p.name.toLowerCase() === normalized);
  }

  /**
   * Insert or update a player profile with their selected loadout.
   * When `newBest` is omitted, any existing high score is preserved unchanged.
   */
  public upsertPlayer(
    players: PlayerProfile[],
    params: {
      name: string;
      avatarId: AvatarId;
      backgroundId: BackgroundId;
      newBest?: number;
    }
  ): PlayerProfile[] {
    const trimmed = params.name.trim();
    const idx = players.findIndex(
      (p) => p.name.toLowerCase() === trimmed.toLowerCase()
    );
    const next = [...players];
    const now = Date.now();

    if (idx >= 0) {
      const existing = next[idx];
      next[idx] = {
        ...existing,
        name: trimmed,
        avatarId: params.avatarId,
        backgroundId: params.backgroundId,
        bestScore:
          params.newBest !== undefined
            ? Math.max(existing.bestScore, params.newBest)
            : existing.bestScore,
        lastPlayedAt: now,
      };
    } else {
      next.push({
        name: trimmed,
        avatarId: params.avatarId,
        backgroundId: params.backgroundId,
        bestScore: params.newBest ?? 0,
        lastPlayedAt: now,
      });
    }

    return next;
  }

  /** Return players sorted by highest score, breaking ties by most recently played. */
  public sortLeaderboard(players: PlayerProfile[]): PlayerProfile[] {
    return [...players].sort(
      (a, b) => b.bestScore - a.bestScore || b.lastPlayedAt - a.lastPlayedAt
    );
  }
}
