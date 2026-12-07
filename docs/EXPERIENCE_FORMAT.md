# Experience package format

Experience packages are plain JSON. The engine interprets them; content authors do not write application code.

## Top-level fields

- `id`: permanent package identifier
- `version`: content version
- `title`, `subtitle`, `description`
- `startScene`: first scene ID
- `scenes`: dictionary of scene definitions
- `artifacts`: collectible definitions
- `campaign`: optional campaign/chapter metadata (`id`, `title`, `chapterNumber`, `totalChapters`, optional `previousPackageId` and `finalArtifactId`)\n- `completion`: optional completion rules and reward

## Scene

A scene has `id`, optional `eyebrow` and `title`, `text` (paragraph array), optional `image`, optional `actions`, and `choices`.

A choice has a `label`, `next` scene ID, optional `when` conditions and `effects`.

## Conditions

Supported condition operators:
- `flag`: flag must equal `value` (default true)
- `hasItem`: item must be in inventory
- `discovered`: discovery must exist
- `completedAction`: real-world action must be marked complete

## Effects

Supported effects:
- `{ "type": "setFlag", "key": "...", "value": true }`
- `{ "type": "addItem", "id": "..." }`
- `{ "type": "discover", "id": "..." }`
- `{ "type": "journal", "text": "..." }`

## Real-world actions

Actions are invitations, not location tracking. Supported types:
- `reflection`: think or write privately
- `observe`: notice something in your surroundings
- `create`: make or do something
- `connect`: invite voluntary interaction with another person
- `contribute`: offer something useful to a shared space or community

The first release uses self-attestation. Never require a player to approach a stranger, trespass, disclose private information, or travel to an unsafe location. Packages should explain safe alternatives.

## Completion

A completion rule can require a list of scene IDs and/or action IDs. When met, the engine awards the configured artifact once and records the experience as complete.
