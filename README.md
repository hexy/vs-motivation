# VS Motivation

VS Code extension that shows Devil May Cry-style typing rank feedback while you edit code. Type to raise your rank, delete to lose points.

## Features

- **Style rank** D → C → B → A → S → SS → SSS, displayed in Status Bar and/or HUD panel
- **Combo counter** — increases on consecutive input, resets on delete
- **Custom rank thresholds** — configure points required per rank
- **HUD overlay** — Webview Panel (ViewColumn.Beside) with CSS animations (pop, glow, progress bar)
- **Editor decoration** — current line highlighted with rank color
- **Decay system** — points and combo gradually decrease while idle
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
| `decay.enabled` | `false` | Enable idle decay |
| `editorDecoration` | `false` | Highlight current line with rank color |
