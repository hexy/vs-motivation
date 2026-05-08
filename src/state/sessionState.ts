import { initialStyleState, type StyleState } from "../domain/styleEngine";

export class SessionState {
  private state: StyleState = initialStyleState;

  get(): StyleState {
    return this.state;
  }

  set(nextState: StyleState): void {
    this.state = nextState;
  }
}
