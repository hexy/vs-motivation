# VS Motivation

> **v0.5** — `main` (stable) · `develop` (integration) · See [CONTRIBUTING.md](CONTRIBUTING.md)

VS Code extension that shows Devil May Cry-style typing rank feedback while you edit code. Type to raise your rank, delete to lose points.

## Features

- **Style rank** D → C → B → A → S → SS → SSS, displayed in Status Bar and/or HUD panel
- **Combo counter** — increases on consecutive input, resets on delete
- **Custom rank thresholds** — configure points required per rank
- **HUD overlay** — Webview Panel (ViewColumn.Beside) with CSS animations (pop, glow, progress bar)
- **Editor decoration** — current line highlighted with rank color
- **Progressive decay** — idle decay rate scales with rank: D=-1/s, C=-2/s, B=-3/s ... SSS=-7/s
- **Smooth HUD updates** — decay ticks every 0.5s for visible progress
- **Configurable** — points per char, delete penalty, max points, and more

## Commands

| Command | Description |
|---|---|
| `VS Motivation: Reset Style` | Reset points and rank to D |
| `VS Motivation: Toggle` | Enable/disable tracking |
| `VS Motivation: Show Stats` | Show current state |

## Configuration

All settings are under `vsMotivation.*`. Key options:

| Setting | Default | Description |
|---|---|---|
| `displayMode` | `statusBar` | `statusBar`, `hud`, `both`, or `full` |
| `deletePenaltyPerChar` | `2` | Points lost per deleted character |
| `maxPoints` | `0` | Point cap (`0` = unlimited) |
| `rankThresholds` | `{D:0, C:50, ...}` | Points required per rank |
| `decay.enabled` | `false` | Progressive idle decay (rate = rank level × ratePerSec) |
| `decay.ratePerSec` | `1` | Base decay pts/s at rank D (×2 at C, ×3 at B … ×7 at SSS) |
| `decay.tickInterval` | `500` | Decay tick interval in ms |
| `editorDecoration` | `false` | Highlight current line with rank color |
