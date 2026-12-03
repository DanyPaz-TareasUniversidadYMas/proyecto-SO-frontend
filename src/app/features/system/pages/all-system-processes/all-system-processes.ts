
import {
  Component,
  computed,
  inject,
  signal,
  OnInit,
  DestroyRef,
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timer } from 'rxjs';

import { SystemProcessesService } from '../../services/system-processes.service';
import { SystemProcessEntity } from '../../entities';
import { UpdateSystemDto } from '../../dtos';

type ProcessStateCategory =
  | 'RUNNING'
  | 'SLEEPING'
  | 'BLOCKED'
  | 'STOPPED'
  | 'ZOMBIE'
  | 'IDLE'
  | 'UNKNOWN';

@Component({
  selector: 'app-system-processes-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './all-system-processes.html',
})
export class SystemProcessesPage implements OnInit {
  private readonly service = inject(SystemProcessesService);
  private readonly destroyRef = inject(DestroyRef);



  processes = signal<SystemProcessEntity[]>([]);
  loading = signal<boolean>(true);
  errorMessage = signal<string | null>(null);



  searchPid = signal<string>('');
  selectedState = signal<ProcessStateCategory | 'ALL'>('ALL');

  readonly availableStates: {
    value: ProcessStateCategory;
    label: string;
  }[] = [
    { value: 'RUNNING', label: 'Running' },
    { value: 'SLEEPING', label: 'Sleeping' },
    { value: 'BLOCKED', label: 'Blocked' },
    { value: 'STOPPED', label: 'Stopped' },
    { value: 'ZOMBIE', label: 'Zombie' },
    { value: 'IDLE', label: 'Idle' },
    { value: 'UNKNOWN', label: 'Unknown' },
  ];


  editingPid = signal<number | null>(null);
  priorityValue = signal<number>(0);
  updating = signal<boolean>(false);
  priorityError = signal<string | null>(null);


  deletingPid = signal<number | null>(null);

  // ==========================================
  // STATE CLASSIFICATION
  // ==========================================

  getStateCategory(state: string): ProcessStateCategory {
    const mainState = state?.charAt(0).toUpperCase();

    const states: Record<string, ProcessStateCategory> = {
      R: 'RUNNING',
      S: 'SLEEPING',
      D: 'BLOCKED',
      T: 'STOPPED',
      X: 'UNKNOWN',
      Z: 'ZOMBIE',
      I: 'IDLE',
    };

    return states[mainState] ?? 'UNKNOWN';
  }

  getStateLabel(state: string): string {
    const labels: Record<ProcessStateCategory, string> = {
      RUNNING: 'Running',
      SLEEPING: 'Sleeping',
      BLOCKED: 'Blocked',
      STOPPED: 'Stopped',
      ZOMBIE: 'Zombie',
      IDLE: 'Idle',
      UNKNOWN: 'Unknown',
    };

    return labels[this.getStateCategory(state)];
  }

  getStateClass(state: string): string {
    const classes: Record<ProcessStateCategory, string> = {
      RUNNING: 'badge-success',
      SLEEPING: 'badge-info',
      BLOCKED: 'badge-warning',
      STOPPED: 'badge-warning',
      ZOMBIE: 'badge-error',
      IDLE: 'badge-ghost',
      UNKNOWN: 'badge-ghost',
    };

    return classes[this.getStateCategory(state)];
  }

  filteredProcesses = computed(() => {
    const processes = this.processes();
    const pid = this.searchPid().trim();
    const state = this.selectedState();

    return processes.filter((process) => {
      const matchesPid =
        pid === '' || String(process.pid).includes(pid);

      const matchesState =
        state === 'ALL' ||
        this.getStateCategory(process.state) === state;

      return matchesPid && matchesState;
    });
  });

  totalProcesses = computed(
    () => this.processes().length,
  );

  runningProcesses = computed(
    () =>
      this.processes().filter(
        (process) =>
          this.getStateCategory(process.state) === 'RUNNING',
      ).length,
  );

  sleepingProcesses = computed(
    () =>
      this.processes().filter(
        (process) =>
          this.getStateCategory(process.state) === 'SLEEPING',
      ).length,
  );

  ngOnInit(): void {
    timer(0, 5000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.loadProcesses());
  }


  loadProcesses(): void {
    // Avoid refreshing while editing or updating priority.
    if (this.editingPid() !== null || this.updating()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.service
      .findAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (processes) => {
          this.processes.set(processes);
          this.loading.set(false);
          this.errorMessage.set(null);
        },

        error: (error) => {
          this.loading.set(false);

          this.errorMessage.set(
            error.error?.message ??
              'Could not load system processes.',
          );
        },
      });
  }


  searchByPID(): void {
    const pid = this.searchPid().trim();

    if (pid && (!/^\d+$/.test(pid) || Number(pid) <= 0)) {
      this.errorMessage.set('Enter a valid PID.');
      return;
    }

    this.errorMessage.set(null);
  }

  clearFilters(): void {
    this.searchPid.set('');
    this.selectedState.set('ALL');
    this.errorMessage.set(null);
  }


  startEditing(process: SystemProcessEntity): void {
    if (this.updating()) return;

    this.editingPid.set(process.pid);
    this.priorityValue.set(process.priority ?? 0);
    this.priorityError.set(null);
  }

  onPriorityChange(value: string | number): void {
    this.priorityValue.set(
      value === '' ? 0 : Number(value),
    );

    this.priorityError.set(null);
  }

  cancelEditing(): void {
    if (this.updating()) return;

    this.editingPid.set(null);
    this.priorityValue.set(0);
    this.priorityError.set(null);
  }

  updatePriority(pid: number): void {
    const priority = this.priorityValue();

    if (!Number.isInteger(priority)) {
      this.priorityError.set(
        'Priority must be an integer.',
      );
      return;
    }

    if (priority < -20 || priority > 19) {
      this.priorityError.set(
        'Priority must be between -20 and 19.',
      );
      return;
    }

    const dto: UpdateSystemDto = {
      priority,
    };

    this.updating.set(true);
    this.priorityError.set(null);

    this.service
      .update(pid, dto)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updatedProcess) => {
          this.processes.update((processes) =>
            processes.map((process) =>
              process.pid === pid
                ? { ...process, ...updatedProcess }
                : process,
            ),
          );

          this.updating.set(false);
          this.editingPid.set(null);
          this.priorityValue.set(0);
          this.priorityError.set(null);
        },

        error: (error) => {
          this.updating.set(false);

          this.priorityError.set(
            error.error?.message ??
              'Could not update process priority.',
          );
        },
      });
  }

  terminateProcess(pid: number): void {
    const confirmed = confirm(
      `Are you sure you want to terminate process ${pid}?`,
    );

    if (!confirmed) return;

    this.deletingPid.set(pid);

    this.service
      .remove(pid)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.deletingPid.set(null);
          this.loadProcesses();
        },

        error: (error) => {
          this.deletingPid.set(null);

          alert(
            error.error?.message ??
              'Could not terminate the process.',
          );
        },
      });
  }

  formatMemory(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    const mb = bytes / (1024 * 1024);

    if (mb < 1024) {
      return `${mb.toFixed(2)} MB`;
    }

    return `${(mb / 1024).toFixed(2)} GB`;
  }
}
