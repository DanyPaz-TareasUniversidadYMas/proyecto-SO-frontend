import { Component, output, signal } from '@angular/core';
import { ProcessState } from '../../../enums';

@Component({
  selector: 'process-table-header',
  imports: [],
  templateUrl: './process-table-header.html',
})
export class ProcessTableHeader {
  // Eventos para comunicar las búsquedas al padre
  searchByPID = output<number>();
  filterByState = output<ProcessState | 'ALL'>();

  // Valores de los controles
  pid = signal('');
  selectedState = signal<ProcessState | 'ALL'>('ALL');

  protected readonly processStates = Object.values(ProcessState);

  // Buscar proceso por PID
  search() {
    const pidValue = this.pid().trim();

    if (!pidValue) return;

    const pid = Number(pidValue);

    if (!Number.isInteger(pid) || pid <= 0) return;

    // Al buscar por PID, restablecer el filtro de estado
    this.selectedState.set('ALL');
    this.filterByState.emit('ALL');

    this.searchByPID.emit(pid);
  }

  // Filtrar procesos por estado
  onStateChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;

    this.selectedState.set(value as ProcessState | 'ALL');

    // Limpiar el buscador por PID
    this.pid.set('');

    this.filterByState.emit(value as ProcessState | 'ALL');
  }
}
