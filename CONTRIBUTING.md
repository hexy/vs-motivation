# Contributing

## Branching Model

```
main ──────── v0.1 ─ v0.2 ─ v0.3 ─ v0.4 ─ v0.5 ●  (stable releases)
  \                 /       /       /       /
   develop ────────●───────●───────●───────●───────  (integration)
      \         /       /       /       /
       feat/* ─●───────●───────●───────●
```

### Branches

| Branch | Purpose |
|---|---|
| `main` | Stable releases. Each commit = tagged release. Merge only from `develop`. |
| `develop` | Active development. Feature branches branch from here and merge back. |
| `feat/*` | Short-lived feature branches (e.g. `feat/decay`, `feat/hud`). |

### Workflow

1. Create a feature branch from `develop`:
   ```
   git checkout develop
   git checkout -b feat/my-feature
   ```
2. Implement and commit on `feat/my-feature`.
3. Merge back to `develop`:
   ```
   git checkout develop
   git merge feat/my-feature
   ```
4. When ready for release, create a release PR from `develop` → `main`.
5. Tag the release on `main`:
   ```
   git checkout main
   git tag -a vX.Y -m "vX.Y"
   ```

### Release Tags

- `v0.1` — first packaged MVP
- `v0.2` — customizable rank thresholds
- `v0.3` — Webview Panel HUD with animations
- `v0.4` — decay system + editor decorations
- `v0.5` — progressive decay (rate × rank level)

## Build

```bash
pnpm install
pnpm compile    # TypeScript → out/
pnpm test       # Run 63+ unit tests
pnpm run watch  # Watch mode
```

## Package

```bash
pnpm vsce package   # → vs-motivation-X.Y.Z.vsix
```
