# Pixel Flap (Version 1.0)

After months of following tutorials about the **Phaser** game engine, I created and am still improving **Pixel Flap** — a 2D pixel-art Flappy Bird game born out of my game development hobby. Learning how sprite sheets, arcade physics, parallax scrolling, and UI design come together has been genuinely fun, and this Version 1 release is my first playable milestone hosted on GitHub Pages.

There are still many improvements underway, and I plan to keep building on this foundation as I learn more.

---

## Features in v1.0

- **Player Registration & Local Hall of Fame**
  - Register your pilot name and save your personal best score locally in your browser.
  - Switch between registered players or edit your loadout anytime from the `Player Setup` button.
- **4 Animated 2D Pixel-Art Bird Avatars**
  - Choose from **Red Bird**, **Blue Bird**, **Green Bird**, or **Yellow Bird**, each with a 3-frame wing-flap spritesheet and smooth dive/flap pitch tilting.
- **4 Pixel-Art Skyline Stages**
  - **Sunlit Hills** (classic daylight hills)
  - **City Night Skyline** (moonlit glowing towers)
  - **Sunset Wild Skyline** (canyon mesas & pine ridges)
  - **Sunset City Skyline** (twilight skyscrapers & bridges)
- **Endless Gameplay & Stepped Pixel Game Over Plaque**
  - Endless scrolling pipes and ground with crisp pixel-art columns.
  - Crash flash/shake feedback, animated score count-up, `NEW` record badge, and pixel-art medals (**Bronze** `5+`, **Silver** `15+`, **Gold** `30+`, **Platinum** `50+`).
- **Desktop & Mobile Compatible**
  - Scales cleanly across desktop browsers and mobile portrait/landscape screens (`Phaser.Scale.FIT`), supporting Spacebar, Up Arrow, `W`, mouse click, and full-screen touch taps.

---

## Controls

- **Desktop:** `Space`, `Up Arrow`, `W`, or **Left Click** to flap and restart.
- **Mobile:** **Tap anywhere** on the screen to flap and restart.

---

## Executable Wrapper & Local Development

This repository includes an executable wrapper script (`pixel-flap.sh`) for validating, building, previewing, and packaging the GitHub Pages release bundle:

```bash
chmod +x ./pixel-flap.sh
```

| Command | Description |
| --- | --- |
| `./pixel-flap.sh` or `./pixel-flap.sh build` | Runs TypeScript + JS + asset checks and builds the static GitHub Pages bundle in `./dist` |
| `./pixel-flap.sh preview` | Builds and serves the production `./dist` bundle locally on port `3000` |
| `./pixel-flap.sh check` | Validates TypeScript (`tsc --noEmit`), Phaser script syntax, and sprite assets |
| `./pixel-flap.sh release` | Builds `./dist` and packages `./release/pixel-flap-v1.0.0-gh-pages.tar.gz` |

For interactive hot-dev mode:

```bash
<<<<<<< HEAD
npm install
npm run dev
```

=======
npm install --legacy-peer-deps
npm run dev
```

No environment variables or GitHub secrets are required to run, build, or host **Pixel Flap**. `.gitignore` excludes `.env*` (keeping only `.env.example`), `.aistudio/`, keys, credentials, local databases, `dist/`, and `release/`.

>>>>>>> 37ec3ba (initial commit)
---

## Deploying to GitHub Pages (GitHub Actions)

<<<<<<< HEAD
The workflow at `.github/workflows/deploy-pages.yml` automatically builds and deploys **Pixel Flap** to GitHub Pages:

1. Push your code to `main` (or `master`).
=======
The workflow at `.github/workflows/deploy-pages.yml` automatically builds and deploys **Pixel Flap** to GitHub Pages using relative asset paths (`./`), `.nojekyll`, and `404.html`:

1. Push your code (including `package-lock.json`) to `main` (or `master`).
>>>>>>> 37ec3ba (initial commit)
2. In your GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Wait for the **Deploy Pixel Flap to GitHub Pages** workflow to finish — your game will be live at `https://<your-username>.github.io/<repo-name>/`.
4. To publish a tagged **Version 1.0** GitHub Release alongside the bundle, push a version tag:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

---

## Improvements Underway

Because this is an ongoing hobby project, there are still plenty of upgrades planned for future versions:

- Retro 8-bit Web Audio / chiptune sound effects (flap, score chime, crash, medal unlock) and mute toggle
- Gradual speed / difficulty progression as your score climbs
- Moving pipes, weather particles, and animated skyline details (twinkling stars, drifting clouds)
- Extra unlockable bird avatars and power-ups
<<<<<<< HEAD
- Code refactoring into modular TypeScript Phaser scenes as my Phaser skills grow
=======

---

## Project Structure

- `public/assets/` — All game sprites organized into `birds/`, `backgrounds/`, and `environment/`.
- `src/game/` — Object-oriented Phaser engine modules (`Bird`, `PipeManager`, `PixelUiRenderer`, `ScoreboardOverlay`, `FlappyScene`, `FlappyGameEngine`).
- `src/components/` — Modular React UI components for registration, header, preview stage, and leaderboard.
- `src/services/` — `PlayerStorageService` encapsulating `localStorage` persistence.
- `src/config/` & `src/types/` — Shared constants, asset catalogs, medal tiers, and TypeScript interfaces.
>>>>>>> 37ec3ba (initial commit)

---

*Built with Phaser 3, React, Vite, and Tailwind CSS — Version 1.0 Release.*
