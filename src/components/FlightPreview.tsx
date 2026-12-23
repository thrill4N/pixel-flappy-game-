import { ENVIRONMENT_ASSETS } from '../config/gameConfig';
import type { AvatarOption, BackgroundOption } from '../types/game';

interface FlightPreviewProps {
  playerName: string;
  selectedAvatar: AvatarOption;
  selectedBackground: BackgroundOption;
  bestScore: number;
  flapStep: number;
}

/**
 * Live pixel-art preview stage reflecting the currently selected bird sprite,
 * flapping animation frame, pipes, ground strip, and skyline stage.
 */
export function FlightPreview({
  playerName,
  selectedAvatar,
  selectedBackground,
  bestScore,
  flapStep,
}: FlightPreviewProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="font-pixel-title text-xs text-[#ffcd75]">
          FLIGHT PREVIEW
        </h2>
        <span className="font-pixel-num text-xs text-[#cbd5e1]">
          BEST {bestScore}
        </span>
      </div>

      <div className="relative aspect-[4/3] w-full overflow-hidden border-4 border-[#0d0e17] bg-[#141726] shadow-[4px_4px_0_#0d0e17]">
        <img
          src={selectedBackground.assetPath}
          alt={selectedBackground.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover pixelated"
        />
        {/* Pixel-art pipe columns preview */}
        <img
          src={ENVIRONMENT_ASSETS.column}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute right-8 top-0 w-7 h-24 object-cover object-top -scale-y-100 pixelated"
        />
        <img
          src={ENVIRONMENT_ASSETS.column}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute right-8 bottom-6 w-7 h-24 object-cover object-top pixelated"
        />
        <img
          src={ENVIRONMENT_ASSETS.road}
          alt="Ground strip"
          referrerPolicy="no-referrer"
          className="absolute bottom-0 inset-x-0 w-full h-10 object-cover object-top pixelated"
        />
        {/* Animated flapping pixel bird */}
        <div className="absolute inset-0 flex items-center justify-center pb-6 pr-8">
          <div
            role="img"
            aria-label={selectedAvatar.name}
            className="w-[68px] h-[48px] pixelated"
            style={{
              backgroundImage: `url(${selectedAvatar.spriteSheet})`,
              backgroundSize: '204px 48px',
              backgroundPosition: `${-flapStep * 68}px 0px`,
              transform: `translateY(${flapStep === 0 ? -4 : flapStep === 2 ? 3 : 0}px)`,
            }}
          />
        </div>
        <div className="absolute top-0 inset-x-0 px-3 py-2.5 bg-gradient-to-b from-[#0d0e17]/85 to-transparent flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-white truncate">
            {playerName || 'New Player'}
          </span>
          <span className="text-xs text-[#ffcd75] whitespace-nowrap">
            {selectedAvatar.name}
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-sm text-[#94a3b8]">
        <span>{selectedAvatar.name}</span>
        <span aria-hidden="true">·</span>
        <span>{selectedBackground.name}</span>
      </div>
    </div>
  );
}
