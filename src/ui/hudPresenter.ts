import * as vscode from "vscode";
import type { StyleState } from "../domain/styleEngine";
import type { StylePresenter } from "./stylePresenter";
import type { StyleRank, RankThreshold } from "../domain/rankTable";
import { computeProgress } from "../domain/rankTable";

interface HudMessage {
  rank: string;
  rankColor: string;
  points: number;
  combo: number;
  progress: number;
  enabled: boolean;
}

const rankColors: Record<StyleRank, string> = {
  D: "#ffffff",
  C: "#44aaff",
  B: "#44dd44",
  A: "#ff8800",
  S: "#cc66ff",
  SS: "#44aaff",
  SSS: "#ff4444",
};

function getHudHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100vh;
    font-family: 'Segoe UI', -apple-system, sans-serif;
    user-select: none;
    overflow: hidden;
  }
  .card {
    background: rgba(20,20,30,0.85);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 8px;
    padding: 12px 20px;
    min-width: 140px;
    text-align: center;
  }
  .rank {
    font-size: 52px;
    font-weight: 900;
    line-height: 1.1;
    transition: color 0.2s;
    text-shadow: 0 0 20px currentColor, 0 0 40px currentColor;
  }
  .rank.pop {
    animation: popIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  @keyframes popIn {
    0% { transform: scale(0.3); opacity: 0; }
    60% { transform: scale(1.15); }
    100% { transform: scale(1); opacity: 1; }
  }
  .points {
    font-size: 16px;
    font-weight: 600;
    color: rgba(255,255,255,0.7);
    margin-top: 2px;
  }
  .combo {
    font-size: 13px;
    font-weight: 500;
    color: rgba(255,255,255,0.4);
    margin-top: 1px;
  }
  .progress-track {
    height: 3px;
    background: rgba(255,255,255,0.1);
    border-radius: 2px;
    margin-top: 6px;
    overflow: hidden;
  }
  .progress-fill {
    height: 100%;
    border-radius: 2px;
    transition: width 0.15s ease, background 0.2s;
  }
  .off-text {
    font-size: 14px;
    color: rgba(255,255,255,0.3);
    padding: 8px 0;
  }
</style>
</head>
<body>
<div class="card">
  <div class="rank" id="rank">D</div>
  <div class="points" id="points">0 pts</div>
  <div class="combo" id="combo">combo x0</div>
  <div class="progress-track"><div class="progress-fill" id="progress"></div></div>
  <div class="off-text" id="offText" style="display:none">DISABLED</div>
</div>
<script>
  (function() {
    const vscode = acquireVsCodeApi();
    let currentRank = '';

    window.addEventListener('message', function(event) {
      const msg = event.data;

      if (!msg.enabled) {
        document.getElementById('rank').style.display = 'none';
        document.getElementById('points').style.display = 'none';
        document.getElementById('combo').style.display = 'none';
        document.getElementById('progress').style.display = 'none';
        document.getElementById('offText').style.display = 'block';
        return;
      }

      document.getElementById('rank').style.display = 'block';
      document.getElementById('points').style.display = 'block';
      document.getElementById('combo').style.display = 'block';
      document.getElementById('progress').style.display = 'block';
      document.getElementById('offText').style.display = 'none';

      const rankEl = document.getElementById('rank');
      if (rankEl.textContent !== msg.rank) {
        rankEl.textContent = msg.rank;
        rankEl.classList.remove('pop');
        void rankEl.offsetWidth;
        rankEl.classList.add('pop');
      }
      rankEl.style.color = msg.rankColor;
      document.getElementById('progress').style.background = msg.rankColor;

      document.getElementById('points').textContent = msg.points + ' pts';
      document.getElementById('combo').textContent = 'combo x' + msg.combo;
      document.getElementById('progress').style.width = msg.progress + '%';
    });
  })();
</script>
</body>
</html>`;
}

export class HudPresenter implements StylePresenter {
  private panel: vscode.WebviewPanel | undefined;
  private lastState: StyleState | undefined;
  private lastEnabled = true;

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly getRankThresholds: () => RankThreshold[],
    private readonly onPanelDispose?: () => void
  ) {
    this.createPanel();
  }

  private createPanel(): void {
    this.panel = vscode.window.createWebviewPanel(
      "vsMotivation.hud",
      "",
      { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
      {
        enableScripts: true,
        retainContextWhenHidden: false,
      }
    );

    this.panel.webview.html = getHudHtml();

    this.panel.onDidChangeViewState(() => {
      if (this.panel?.visible && this.lastState !== undefined) {
        this.postMessage(this.lastState, this.lastEnabled);
      }
    });

    this.panel.onDidDispose(() => {
      this.panel = undefined;
      this.onPanelDispose?.();
    });
  }

  private postMessage(state: StyleState, enabled: boolean): void {
    if (!this.panel) return;

    const progress = computeProgress(state.points, state.rank, this.getRankThresholds());

    const msg: HudMessage = {
      rank: state.rank,
      rankColor: rankColors[state.rank],
      points: state.points,
      combo: state.combo,
      progress,
      enabled,
    };

    void this.panel.webview.postMessage(msg);
  }

  show(state: StyleState, enabled = true): void {
    this.lastState = state;
    this.lastEnabled = enabled;

    if (!this.panel) {
      this.createPanel();
    }

    this.postMessage(state, enabled);
  }

  dispose(): void {
    this.panel?.dispose();
    this.panel = undefined;
  }
}
