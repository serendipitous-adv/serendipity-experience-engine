# Serendipity Experience Engine

A lightweight, data-driven TypeScript engine for interactive stories and real-world quests.

## Principles

- Build the engine once; create new experiences as content packages.
- Keep narrative and mechanics in JSON, not custom application code.
- No framework, game-engine runtime, account system, GPS, or backend required for the first release.
- Anonymous play and local saves work immediately.
- Real-world actions are optional package mechanics, not assumptions imposed on every experience.

## Run it

Requires Node.js 20 or newer.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

Validate the sample experience:

```sh
npm run validate
```

Create a production build:

```sh
npm run build
```

## Creating an experience

Add a JSON file under `src/experiences/`, then import it in `src/main.ts` and pass it to `startExperience`.

An experience package contains:
- metadata and starting scene
- scenes, narrative text, choices and transitions
- optional conditions and effects
- optional real-world actions
- collectible artifacts and chapter completion

See `src/experiences/first-glitch.json` for the complete example and `docs/EXPERIENCE_FORMAT.md` for the format.

## Current scope

This is the first engine foundation, not the finished Serendipity platform. It supports:
- scene graph navigation
- conditional choices
- flags, discoveries, inventory and journal entries
- local save / restore / reset
- completion and collectible artifacts
- real-world action cards with self-attestation
- keyboard-accessible, responsive interface
- package validation

Not yet included: accounts, cloud sync, QR scanning, GPS, community verification, publishing tools, visual tree editor, or Genesis redemption. These should be separate modules added after the core runtime is proven.
