# Serendipity Experience Engine

A lightweight, data-driven TypeScript engine and visual generator for interactive stories and real-world quests.

## Principles

- Build the engine once; create new experiences as content packages.
- Keep narrative and mechanics in portable JSON, not custom application code.
- No framework, game-engine runtime, account system, GPS, or backend required for the first release.
- Anonymous play and local saves work immediately.
- Real-world actions are optional, safe invitations; they are never location tracking.

## Run it

Requires Node.js 20 or newer.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Use the **Experience editor** link to open the generator.

## Create an experience

The authoring studio supports:

- Start a new package or import an existing JSON package.
- Edit package identity, title, subtitle, description, and version.
- Define campaign/chapter metadata, chapter order, and final campaign artifact.
- Add, edit, and remove scenes and branching choices.
- Add optional real-world actions to scenes.
- Create and edit collectible artifacts.
- Set completion requirements and the artifact awarded on completion.
- Save a local draft and export a portable JSON package.
- Validate packages before export and run validation across the entire experience library.

Packages live in `src/experiences/`. See `docs/EXPERIENCE_FORMAT.md` for the data format.

## Validate and build

```sh
npm run validate
npm run build
```

Validation checks every JSON package in `src/experiences/`, including scene links, action requirements, artifacts, and campaign metadata.

## Current scope

The engine currently provides scene navigation, branching choices, conditions/effects, flags, discoveries, inventory, journal entries, local save/restore, optional real-world actions, completion rewards, and a responsive mobile interface.

Campaign metadata describes chapter relationships for authoring and publishing. Cross-package progress syncing, account registration, cloud saves, QR scanning, community verification, and Genesis redemption are later platform modules.
