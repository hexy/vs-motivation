import type { StyleState } from "../domain/styleEngine";

export interface StylePresenter {
  show(state: StyleState): void;
  dispose(): void;
}
