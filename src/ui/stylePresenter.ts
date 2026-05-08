import type { StyleState } from "../domain/styleEngine";

export interface StylePresenter {
  show(state: StyleState, enabled?: boolean): void;
  dispose(): void;
}
