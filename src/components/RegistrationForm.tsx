import React from 'react';
import { AVATARS, BACKGROUNDS } from '../config/gameConfig';
import type {
  AvatarId,
  AvatarOption,
  BackgroundId,
  BackgroundOption,
} from '../types/game';

interface RegistrationFormProps {
  playerName: string;
  nameError: string;
  avatarId: AvatarId;
  backgroundId: BackgroundId;
  selectedAvatar: AvatarOption;
  selectedBackground: BackgroundOption;
  flapStep: number;
  onNameChange: (value: string) => void;
  onAvatarSelect: (id: AvatarId) => void;
  onBackgroundSelect: (id: BackgroundId) => void;
  onSubmit: (event: React.FormEvent) => void;
}

/**
 * Player registration panel allowing pilots to set their name, pick an
 * animated 2D bird sprite, and choose a pixel-art skyline background.
 */
export function RegistrationForm({
  playerName,
  nameError,
  avatarId,
  backgroundId,
  selectedAvatar,
  selectedBackground,
  flapStep,
  onNameChange,
  onAvatarSelect,
  onBackgroundSelect,
  onSubmit,
}: RegistrationFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="lg:col-span-7 pixel-panel p-5 sm:p-7 flex flex-col justify-between gap-7"
    >
      <div className="space-y-7">
        {/* Step 1: Player Name */}
        <div>
          <label
            htmlFor="player-name-input"
            className="block font-pixel-title text-xs text-[#ffcd75] mb-3 tracking-wide"
          >
            01. PLAYER NAME
          </label>
          <input
            id="player-name-input"
            type="text"
            maxLength={20}
            value={playerName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Enter pilot name..."
            className="pixel-input w-full min-h-[48px] px-4 py-2.5 text-lg font-medium placeholder:text-[#64748b]"
          />
          {nameError ? (
            <p role="alert" className="mt-2 text-sm text-[#ff7777] font-semibold">
              {nameError}
            </p>
          ) : (
            <p className="mt-2 text-sm text-[#94a3b8]">
              Best score and loadouts save automatically under this name.
            </p>
          )}
        </div>

        {/* Step 2: Animated Bird Avatar Choice */}
        <div>
          <div className="flex items-baseline justify-between mb-3 gap-2">
            <span className="font-pixel-title text-xs text-[#ffcd75]">
              02. BIRD AVATAR
            </span>
            <span className="text-sm font-semibold text-[#cbd5e1]">
              {selectedAvatar.name}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {AVATARS.map((bird) => {
              const active = bird.id === avatarId;
              return (
                <button
                  key={bird.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onAvatarSelect(bird.id)}
                  className={`min-h-[96px] p-3 border-3 text-center flex flex-col items-center justify-center gap-2.5 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffcd75] ${
                    active
                      ? 'bg-[#363d61] border-[#ffcd75] shadow-[3px_3px_0_#0d0e17] -translate-y-0.5 text-white'
                      : 'bg-[#1f2338] border-[#0d0e17] hover:bg-[#2a304d] text-[#cbd5e1]'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="w-[51px] h-[36px] pixelated"
                    style={{
                      backgroundImage: `url(${bird.spriteSheet})`,
                      backgroundSize: '153px 36px',
                      backgroundPosition: active
                        ? `${-flapStep * 51}px 0px`
                        : '-51px 0px',
                    }}
                  />
                  <span className="text-sm font-bold whitespace-nowrap">
                    {bird.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Skyline Background Choice */}
        <div>
          <div className="flex items-baseline justify-between mb-3 gap-2">
            <span className="font-pixel-title text-xs text-[#ffcd75]">
              03. SKYLINE STAGE
            </span>
            <span className="text-sm font-semibold text-[#cbd5e1]">
              {selectedBackground.name}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {BACKGROUNDS.map((bg) => {
              const active = bg.id === backgroundId;
              return (
                <button
                  key={bg.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onBackgroundSelect(bg.id)}
                  className={`relative overflow-hidden border-3 text-left transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffcd75] ${
                    active
                      ? 'border-[#ffcd75] shadow-[4px_4px_0_#0d0e17] -translate-y-0.5'
                      : 'border-[#0d0e17] hover:border-[#5b6899]'
                  }`}
                >
                  <div className="aspect-video w-full bg-[#141726] relative overflow-hidden">
                    <img
                      src={bg.assetPath}
                      alt={bg.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover pixelated"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d0e17]/95 via-[#0d0e17]/25 to-transparent" />
                    <div className="absolute bottom-0 inset-x-0 p-3 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-base font-bold text-white truncate">
                          {bg.name}
                        </div>
                        <div className="text-xs text-[#cbd5e1] truncate">
                          {bg.subtitle}
                        </div>
                      </div>
                      {active && (
                        <span className="font-pixel-title text-[10px] text-[#ffcd75] whitespace-nowrap shrink-0">
                          ACTIVE
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t-4 border-[#0d0e17] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-sm text-[#94a3b8]">
          Tap, Click, Space, Up Arrow, or W to flap
        </div>
        <button
          type="submit"
          className="pixel-btn-primary w-full sm:w-auto min-h-[48px] px-7 py-3 font-pixel-title text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffcd75]"
        >
          START GAME
        </button>
      </div>
    </form>
  );
}
