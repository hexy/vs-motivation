import { initialStyleState, applyStyleAction, type StyleState, type StyleEngineConfig } from "../domain/styleEngine";

export class SessionState {
  private state: StyleState = initialStyleState;
  private _enabled = true;

  get(): StyleState {
    return this.state;
  }

  set(nextState: StyleState): void {
    this.state = nextState;
  }

  get enabled(): boolean {
    return this._enabled;
  }

  toggle(): boolean {
    this._enabled = !this._enabled;
    return this._enabled;
  }

  reset(config: StyleEngineConfig): void {
    this.state = applyStyleAction(this.state, { type: "reset" }, config);
  }
}
