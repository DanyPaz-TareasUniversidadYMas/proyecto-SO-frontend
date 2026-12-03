import { ProcessState } from "../enums";

export interface UpdateSimulatedProcessDto {
  priority?: number;

  state?: ProcessState;

  blockedAt?: Date | null;
}
