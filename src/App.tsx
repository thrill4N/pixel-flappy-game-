import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { FlightPreview } from './components/FlightPreview';
import { GameHeader } from './components/GameHeader';
import { HallOfFame } from './components/HallOfFame';
import { RegistrationForm } from './components/RegistrationForm';
import { AVATARS, BACKGROUNDS, GAME_CONFIG } from './config/gameConfig';
import { FlappyGameEngine } from './game/FlappyGameEngine';
import { PlayerStorageService } from './services/PlayerStorageService';
import type {
  AppScreen,
  AvatarId,
  BackgroundId,
  PlayerProfile,
} from './types/game';

/**
 * Root coordinator connecting the React registration/HUD UI with the
 * object-oriented PlayerStorageService and FlappyGameEngine instances.
 */
export default function App() {
  const storageRef = useRef<PlayerStorageService>(new PlayerStorageService());
  const engineRef = useRef<FlappyGameEngine>(new FlappyGameEngine('game-container'));

  const [players, setPlayers] = useState<PlayerProfile[]>(() =>
    storageRef.current.loadPlayers()
  );
  const [playerName, setPlayerName] = useState<string>(() =>
    storageRef.current.getActivePlayerName()
  );
  const [avatarId, setAvatarId] = useState<AvatarId>('red');
  const [backgroundId, setBackgroundId] = useState<BackgroundId>('classic_hills');
  const [nameError, setNameError] = useState<string>('');
  const [screen, setScreen] = useState<AppScreen>('REGISTRATION');
  const [flapStep, setFlapStep] = useState<number>(1);
  const [muted, setMuted] = useState<boolean>(() => engineRef.current.isMuted());

  // Hydrate the returning pilot's last avatar and skyline selection on first mount.
  useEffect(() => {
    if (!playerName) return;
    const match = storageRef.current.findByName(players, playerName);
    if (match) {
      setAvatarId(match.avatarId);
      setBackgroundId(match.backgroundId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animate the pixel-art bird sprite in the registration screen preview.
  useEffect(() => {
    if (screen !== 'REGISTRATION') return;
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reducedMotion) return;

    const frames = GAME_CONFIG.bird.flapFrames;
    let stepIndex = 0;
    const timer = window.setInterval(() => {
      stepIndex = (stepIndex + 1) % frames.length;
      setFlapStep(frames[stepIndex]);
    }, GAME_CONFIG.ui.previewFlapIntervalMs);

    return () => window.clearInterval(timer);
  }, [screen]);

  const selectedAvatar = useMemo(
    () => AVATARS.find((a) => a.id === avatarId) ?? AVATARS[0],
    [avatarId]
  );

  const selectedBackground = useMemo(
    () => BACKGROUNDS.find((b) => b.id === backgroundId) ?? BACKGROUNDS[0],
    [backgroundId]
  );

  const currentBestForName = useMemo(() => {
    const existing = storageRef.current.findByName(players, playerName);
    return existing?.bestScore ?? 0;
  }, [playerName, players]);

  const sortedPlayers = useMemo(
    () => storageRef.current.sortLeaderboard(players),
    [players]
  );

  // Manage Phaser engine lifecycle strictly on screen transitions.
  useEffect(() => {
    const engine = engineRef.current;
    if (screen !== 'PLAYING') {
      engine.destroy();
      return;
    }

    const trimmedName = playerName.trim();
    const existing = storageRef.current.findByName(players, trimmedName);

    engine.start({
      playerName: trimmedName,
      avatarFile: selectedAvatar.spriteSheet,
      backgroundFile: selectedBackground.assetPath,
      bestScore: existing?.bestScore ?? 0,
      muted,
      onOpenSetup: () => setScreen('REGISTRATION'),
      onScoreUpdate: (_score, newBest) => {
        setPlayers((prev) => {
          const next = storageRef.current.upsertPlayer(prev, {
            name: trimmedName,
            avatarId,
            backgroundId,
            newBest,
          });
          storageRef.current.savePlayers(next);
          return next;
        });
      },
    });

    return () => {
      engine.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  function handleSelectExistingPlayer(profile: PlayerProfile): void {
    setPlayerName(profile.name);
    setAvatarId(profile.avatarId);
    setBackgroundId(profile.backgroundId);
    setNameError('');
  }

  function handleNameChange(value: string): void {
    setPlayerName(value);
    if (nameError) setNameError('');
  }

  function handleToggleMute(): void {
    setMuted((prev) => {
      const next = !prev;
      engineRef.current.setMuted(next);
      return next;
    });
  }

  function handleStartGame(event: React.FormEvent): void {
    event.preventDefault();
    const trimmed = playerName.trim();
    if (!trimmed) {
      setNameError('Enter a player name to register before flying.');
      return;
    }

    setNameError('');
    const nextPlayers = storageRef.current.upsertPlayer(players, {
      name: trimmed,
      avatarId,
      backgroundId,
    });
    setPlayers(nextPlayers);
    storageRef.current.savePlayers(nextPlayers);
    storageRef.current.setActivePlayerName(trimmed);
    setScreen('PLAYING');
  }

  if (screen === 'PLAYING') {
    return (
      <div className="h-[100dvh] w-screen bg-[#1a1c2c] flex flex-col overflow-hidden">
        <GameHeader
          playerName={playerName.trim()}
          selectedAvatar={selectedAvatar}
          selectedBackground={selectedBackground}
          bestScore={currentBestForName}
          muted={muted}
          onToggleMute={handleToggleMute}
          onOpenSetup={() => setScreen('REGISTRATION')}
        />
        <main
          id="game-container"
          className="flex-1 min-h-0 w-full overflow-hidden game-stage-lock"
        />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] pixel-bg-grid text-[#f4f4f4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <header className="mb-8 pb-5 border-b-4 border-[#0d0e17] flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="font-pixel-title text-xl sm:text-3xl leading-snug text-[#ffcd75] [text-shadow:3px_3px_0_#0d0e17]">
              PIXEL FLAP
            </h1>
            <p className="mt-2 text-base sm:text-lg text-[#cbd5e1]">
              Version 1.0 · Register your pilot name, pick an animated bird, and choose a pixel skyline.
            </p>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <span className="text-sm text-[#94a3b8] whitespace-nowrap">
              Desktop Keyboard · Mobile Touch
            </span>
            <button
              type="button"
              aria-pressed={muted}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              onClick={handleToggleMute}
              className="pixel-btn-secondary min-h-[40px] min-w-[40px] px-3 py-1.5 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{muted ? 'Muted' : 'Sound'}</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          <RegistrationForm
            playerName={playerName}
            nameError={nameError}
            avatarId={avatarId}
            backgroundId={backgroundId}
            selectedAvatar={selectedAvatar}
            selectedBackground={selectedBackground}
            flapStep={flapStep}
            onNameChange={handleNameChange}
            onAvatarSelect={setAvatarId}
            onBackgroundSelect={setBackgroundId}
            onSubmit={handleStartGame}
          />

          <aside className="lg:col-span-5 pixel-panel p-5 sm:p-7 flex flex-col gap-6">
            <FlightPreview
              playerName={playerName.trim()}
              selectedAvatar={selectedAvatar}
              selectedBackground={selectedBackground}
              bestScore={currentBestForName}
              flapStep={flapStep}
            />
            <HallOfFame
              players={sortedPlayers}
              activePlayerName={playerName}
              onSelectPlayer={handleSelectExistingPlayer}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
