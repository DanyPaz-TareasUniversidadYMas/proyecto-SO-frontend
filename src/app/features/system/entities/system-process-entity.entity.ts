export interface SystemProcessEntity {
  pid:              number;
  parentPid:        number;
  name:             string;
  priority:         number | null;
  cpuPercentage:    number;
  memoryPercentage: number;
  memoryBytes:      number;
  state:            string;
  elapsedTime:      string;
}

