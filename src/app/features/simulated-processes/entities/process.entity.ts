import { ProcessState } from "../enums";

export interface ProcessEntity {
  pid: number;
  priority: number;
  burstTime: number;
  remainingTime: number;
  state: ProcessState;
  arrivalTime: Date;
  createdAt: Date;
  blockedAt: Date | null;
}
