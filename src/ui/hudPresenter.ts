import type { StyleState } from "../domain/styleEngine";
import type { StylePresenter } from "./stylePresenter";

export class HudPresenter implements StylePresenter {
  show(_state: StyleState, _enabled?: boolean): void {
    // Reserved for a future Webview-based HUD implementation.
  }

  dispose(): void {
    // Nothing to dispose until the HUD is implemented.
  }
}
