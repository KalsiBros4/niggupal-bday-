# DOOMSDAY: The Final Gambit

A browser chess game: the player is White; Doctor Doom (Stockfish) is Black. The initial build includes legal chess, a local Stockfish Web Worker, a strength-limit target of approximately 1800 Elo, a comic-book-inspired interface, move log, capture callouts, and win/loss/draw screens.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. `predev` copies the Stockfish lite single-threaded worker and matching WASM binary from the installed `stockfish` package into `public/engine/`.

## Production build

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` directory to Vercel, Netlify, or another static host. The Stockfish worker and WASM file are included in the build output.

## Engine strength

The UCI options `UCI_LimitStrength=true` and `UCI_Elo=1800` request an approximate 1800-Elo playing level. This is not a calibrated guarantee against every rating pool. The `1400 ms` move budget and the lite single-threaded network are practical initial settings; test against representative opponents and adjust before the birthday release.

## Important licensing note

Stockfish is GPL-3.0. If you distribute the deployed game, comply with the engine's GPL obligations: include the corresponding license and source or a valid offer/access to the corresponding source for the exact engine build. The UI code in this starter is separate from Stockfish. Review the current package licence before public distribution.

## First-playable limitations

- Promotion is automatic to a queen.
- The current capture callout is a generic comic-book effect selected by captured piece type, not a licensed Marvel animation.
- No clock, takeback, sound, persistent score, or multiplayer.
- The character portrait and Miles panel are CSS-created original stylizations, not official character artwork.
