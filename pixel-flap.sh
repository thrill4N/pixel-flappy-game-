#!/usr/bin/env bash
set -euo pipefail

APP_NAME="pixel-flap"
APP_VERSION="1.0.0"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$ROOT_DIR"

usage() {
  cat <<EOF
Pixel Flap v${APP_VERSION} — Executable Build & GitHub Pages Wrapper

Usage:
  ./pixel-flap.sh [command]

Commands:
  build     Install deps (if needed), validate, and build GitHub Pages bundle in ./dist (default)
  check     Run TypeScript check and verify modular game files and pixel-art assets
  preview   Build and serve the static GitHub Pages bundle locally on http://localhost:3000
  release   Build and package ./release/${APP_NAME}-v${APP_VERSION}-gh-pages.tar.gz
  help      Show this help message
EOF
}

ensure_deps() {
  if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    if [ -f "package-lock.json" ]; then
      npm ci --legacy-peer-deps
    else
      npm install --legacy-peer-deps
    fi
  fi
}

run_check() {
  ensure_deps
  echo "Checking TypeScript types..."
  npm run lint

  echo "Verifying modular OOP game files and pixel-art assets..."
  local required_files=(
    "src/game/Bird.ts"
    "src/game/PipeManager.ts"
    "src/game/PixelUiRenderer.ts"
    "src/game/ScoreboardOverlay.ts"
    "src/game/FlappyScene.ts"
    "src/game/FlappyGameEngine.ts"
    "src/game/SoundManager.ts"
    "src/services/PlayerStorageService.ts"
    "public/assets/birds/bird_red.png"
    "public/assets/birds/bird_blue.png"
    "public/assets/birds/bird_green.png"
    "public/assets/birds/bird_yellow.png"
    "public/assets/environment/column.png"
    "public/assets/environment/road.png"
    "public/assets/backgrounds/background.png"
    "public/assets/backgrounds/bg_city_night.png"
    "public/assets/backgrounds/bg_sunset_wild.png"
    "public/assets/backgrounds/bg_sunset_city.png"
  )
  for file in "${required_files[@]}"; do
    if [ ! -f "$file" ]; then
      echo "Missing required file: $file" >&2
      exit 1
    fi
  done
  echo "All checks passed."
}

run_build() {
  run_check
  echo "Building Pixel Flap v${APP_VERSION} for GitHub Pages..."
  npm run build
  touch dist/.nojekyll
  cp -f dist/index.html dist/404.html

  if grep -q '/src/main.tsx' dist/index.html; then
    echo "Build verification failed: dist/index.html still references /src/main.tsx." >&2
    exit 1
  fi
  if ! grep -q '\./assets/' dist/index.html; then
    echo "Build verification failed: dist/index.html is missing relative ./assets/ bundle links." >&2
    exit 1
  fi

  echo "Static GitHub Pages bundle ready in ./dist"
}

run_preview() {
  run_build
  echo "Serving ./dist at http://0.0.0.0:3000 ..."
  npm run preview
}

run_release() {
  run_build
  mkdir -p release
  local archive="release/${APP_NAME}-v${APP_VERSION}-gh-pages.tar.gz"
  tar -czf "$archive" -C dist .
  echo "Created release package: $archive"
}

CMD="${1:-build}"
case "$CMD" in
  build)
    run_build
    ;;
  check)
    run_check
    ;;
  preview)
    run_preview
    ;;
  release)
    run_release
    ;;
  help|-h|--help)
    usage
    ;;
  *)
    echo "Unknown command: $CMD" >&2
    usage
    exit 1
    ;;
esac
