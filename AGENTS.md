# Agora

Agora is the single public GitHub Pages entry for games in this workspace. It owns the
catalog, exhibition UI, build orchestration, and final Pages artifact; game source remains in
independent repositories.

## Before changing

- Read `README.md`, `PRODUCT.md`, and `DESIGN.md`.
- Keep the public site static: no account, backend, shared leaderboard, or cross-game save.
- Treat `src/data/games.json` as the source of truth for public game ids and display metadata.
- Keep `src/data/games.json` public-only. Repository names and refs belong exclusively in the
  `GAME_SOURCES_JSON` Actions secret and must never be committed or imported by client code.
  Its schema is `{"<id>":{"repository":"<owner>/<repo>","ref":"<git-ref>"}}`.
- Preserve each game's independent repository, history, build, and storage namespace.

## Publishing contract

- A game must provide `pnpm verify` and `pnpm build`, accept Vite's `--base=<path>` argument,
  and output a static site under `dist/`.
- Do not publish game repositories with their own Pages. Agora assembles every game under
  `site/games/<id>/` and deploys one Pages artifact.
- Never expose repository tokens in source, logs, client bundles, or catalog fields.
- The public workflow suppresses game command output. Diagnose failures in the corresponding
  private game workflow rather than printing its source paths or test output in Agora Actions.

## Verification

- Run `pnpm verify` for Agora.
- When catalog or assembly changes, run `pnpm assemble:local` and test both `/agora/` and the
  affected `/agora/games/<id>/` path.
- If a game repository also changes, run its own `pnpm verify` independently.
