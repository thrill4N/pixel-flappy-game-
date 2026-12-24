import { Volume2, VolumeX } from 'lucide-react';
import type { AvatarOption, BackgroundOption } from '../types/game';

interface GameHeaderProps {
  playerName: string;
  selectedAvatar: AvatarOption;
  selectedBackground: BackgroundOption;
  bestScore: number;
  muted: boolean;
  onToggleMute: () => void;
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
  muted,
  onToggleMute,
  onOpenSetup,
}: GameHeaderProps) {
  return (
    <header className="h-14 shrink-0 border-b-4 border-[#0d0e17] bg-[#292d46] px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-4">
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

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          aria-pressed={muted}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          onClick={(e) => {
            // Release focus so pressing Space immediately flaps instead of toggling mute.
            e.currentTarget.blur();
            onToggleMute();
          }}
          className="pixel-btn-secondary min-h-[40px] min-w-[40px] px-2.5 py-1.5 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">{muted ? 'Muted' : 'Sound'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenSetup}
          className="pixel-btn-secondary min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Player Setup
        </button>
      </div>
    </header>
  );
}
