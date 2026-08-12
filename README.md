# Agora

Agora is a static playground for small web games. It provides one public entry point where
visitors can discover and launch games maintained as independent projects.

The repository owns:

- the playground interface and game catalog;
- validation and build orchestration for registered games;
- assembly of the complete static site;
- the single GitHub Pages deployment.

Agora intentionally has no accounts, backend, shared leaderboard, or cross-game storage.
Each game remains responsible for its own build and browser data.

## Development

```sh
pnpm install
pnpm dev
```

Run the complete project checks before submitting changes:

```sh
pnpm verify
```

To build and preview the complete site from local game checkouts:

```sh
pnpm assemble:local
pnpm preview:site
```
