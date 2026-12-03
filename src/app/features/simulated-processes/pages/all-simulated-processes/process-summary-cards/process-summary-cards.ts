import { Component, input } from '@angular/core';
import { ProcessEntity } from '../../../entities/process.entity';
import { ProcessState } from '../../../enums';

@Component({
  selector: 'process-summary-cards',
  imports: [],
  templateUrl: './process-summary-cards.html',
})
export class ProcessSummaryCards {
  simulatedProcess = input.required<ProcessEntity[]>();

  protected readonly ProcessState = ProcessState;

  getProcessesCount(state: ProcessState): number {
    return this.simulatedProcess().filter((process) => process.state === state).length;
  }
}
