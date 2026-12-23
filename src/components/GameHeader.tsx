import type { AvatarOption, BackgroundOption } from '../types/game';

interface GameHeaderProps {
  playerName: string;
  selectedAvatar: AvatarOption;
  selectedBackground: BackgroundOption;
  bestScore: number;
  onOpenSetup: () => void;
}

/**
 * Slim top bar displayed above the Phaser canvas during active play.
 */
export function GameHeader({
  playerName,
  selectedAvatar,
  selectedBackground,
  bestScore,
  onOpenSetup,
}: GameHeaderProps) {
  return (
    <header className="h-14 shrink-0 border-b-4 border-[#0d0e17] bg-[#292d46] px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={selectedAvatar.previewIcon}
          alt={selectedAvatar.name}
          referrerPolicy="no-referrer"
          className="w-8 h-6 pixelated shrink-0"
        />
        <span className="font-pixel-body font-bold text-base sm:text-lg text-[#f4f4f4] truncate">
          {playerName}
        </span>
      </div>

      <div className="flex items-center gap-4 shrink-0 text-sm text-[#cbd5e1]">
        <span className="hidden sm:inline whitespace-nowrap">
          {selectedBackground.name}
        </span>
        <span className="font-pixel-num text-xs sm:text-sm text-[#ffcd75] whitespace-nowrap">
          BEST {bestScore}
        </span>
      </div>

      <button
        type="button"
        onClick={onOpenSetup}
        className="pixel-btn-secondary min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
      >
        Player Setup
      </button>
    </header>
  );
}
