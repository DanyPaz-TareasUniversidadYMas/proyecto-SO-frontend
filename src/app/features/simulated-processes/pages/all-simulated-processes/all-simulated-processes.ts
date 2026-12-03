
import {
  Component,
  effect,
  inject,
  signal,
} from '@angular/core';

import { rxResource } from '@angular/core/rxjs-interop';
import { EMPTY } from 'rxjs';

import { ProcessSummaryCards } from './process-summary-cards/process-summary-cards';
import { ProcessTable } from './process-table/process-table';
import { ProcessHeader } from './process-header/process-header';
import { ProcessTableHeader } from './process-table-header/process-table-header';

import { SimulatedProcessService } from '../../services';
import { ProcessEntity } from '../../entities/process.entity';
import { ProcessState } from '../../enums';

@Component({
  selector: 'app-all-simulated-processes',
  imports: [
    ProcessSummaryCards,
    ProcessTable,
    ProcessHeader,
    ProcessTableHeader,
  ],
  templateUrl: './all-simulated-processes.html',
})
export class AllSimulatedProcesses {
  private simulatedProcessService = inject(SimulatedProcessService);

  allProcesses = signal<ProcessEntity[]>([]);

  displayedProcesses = signal<ProcessEntity[]>([]);

  searchPID = signal<number | null>(null);

  selectedState = signal<ProcessState | 'ALL'>('ALL');

  allSimulatedProcessRxResource = rxResource({
    stream: () => {
      return this.simulatedProcessService.getAll();
    },
  });

  processByPIDRxResource = rxResource({
    params: () => ({
      pid: this.searchPID(),
    }),

    stream: ({ params }) => {
      if (params.pid === null) {
        return EMPTY;
      }

      return this.simulatedProcessService.getByPID(params.pid);
    },
  });

  constructor() {
    effect(() => {
      if (!this.allSimulatedProcessRxResource.hasValue()) return;

      const processes = this.allSimulatedProcessRxResource.value();

      this.allProcesses.set(processes);
      this.displayedProcesses.set(processes);
    });

    effect(() => {
      const pid = this.searchPID();

      if (pid === null) return;

      if (this.processByPIDRxResource.hasValue()) {
        const process = this.processByPIDRxResource.value();

        this.displayedProcesses.set([process]);
      }

      if (this.processByPIDRxResource.status() === 'error') {
        this.displayedProcesses.set([]);
      }
    });
  }

  onSearchByPID(pid: number) {
    this.selectedState.set('ALL');
    this.searchPID.set(pid);
  }

  onFilterByState(state: ProcessState | 'ALL') {
    // Actualizar estado seleccionado
    this.selectedState.set(state);

    this.searchPID.set(null);

    const processes = this.allProcesses();

    if (state === 'ALL') {
      this.displayedProcesses.set(processes);
      return;
    }

    const filteredProcesses = processes.filter(
      (process) => process.state === state,
    );

    this.displayedProcesses.set(filteredProcesses);
  }
}
