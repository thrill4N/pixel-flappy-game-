import { AVATARS, BACKGROUNDS } from '../config/gameConfig';
import type { PlayerProfile } from '../types/game';

interface HallOfFameProps {
  players: PlayerProfile[];
  activePlayerName: string;
  onSelectPlayer: (profile: PlayerProfile) => void;
}

/**
 * Local leaderboard listing saved pilots ordered by highest score.
 * Clicking any pilot loads their name and preferred avatar/skyline loadout.
 */
export function HallOfFame({
  players,
  activePlayerName,
  onSelectPlayer,
}: HallOfFameProps) {
  const normalizedActive = activePlayerName.trim().toLowerCase();

  return (
    <div className="pt-5 border-t-4 border-[#0d0e17] flex-1 flex flex-col min-h-0">
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="font-pixel-title text-xs text-[#ffcd75]">
          HALL OF FAME
        </h2>
        <span className="text-xs text-[#94a3b8]">
          {players.length} {players.length === 1 ? 'pilot' : 'pilots'}
        </span>
      </div>

      {players.length === 0 ? (
        <div className="pixel-subpanel flex-1 flex items-center justify-center text-center py-8 px-4 text-sm text-[#94a3b8]">
          No registered scores yet. Enter your name and fly to claim rank #1.
        </div>
      ) : (
        <div className="pixel-subpanel p-2 space-y-1.5 overflow-y-auto max-h-72">
          {players.map((entry, idx) => {
            const entryAvatar =
              AVATARS.find((a) => a.id === entry.avatarId) ?? AVATARS[0];
            const entryBg =
              BACKGROUNDS.find((b) => b.id === entry.backgroundId) ?? BACKGROUNDS[0];
            const isCurrent = entry.name.toLowerCase() === normalizedActive;

            return (
              <button
                key={entry.name}
                type="button"
                onClick={() => onSelectPlayer(entry)}
                className={`w-full min-h-[48px] px-3 py-2 border-2 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-[#363d61] border-[#ffcd75] text-white'
                    : 'bg-[#252a42] border-[#0d0e17] hover:bg-[#2f3654] text-[#e2e8f0]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-pixel-num text-xs text-[#ffcd75] w-6 shrink-0">
                    {idx + 1}.
                  </span>
                  <img
                    src={entryAvatar.previewIcon}
                    alt={entryAvatar.name}
                    referrerPolicy="no-referrer"
                    className="w-7 h-5 pixelated shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">
                      {entry.name}
                    </div>
                    <div className="text-xs text-[#94a3b8] truncate">
                      {entryAvatar.name} · {entryBg.name}
                    </div>
                  </div>
                </div>
                <span className="font-pixel-num text-xs text-[#ffcd75] whitespace-nowrap shrink-0">
                  {entry.bestScore}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
