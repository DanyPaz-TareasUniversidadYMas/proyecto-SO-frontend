import { Component, input, signal, OnInit, OnDestroy, effect, inject } from '@angular/core';

import { ProcessEntity } from '../../../entities/process.entity';
import { ProcessState } from '../../../enums';

import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { rxResource } from '@angular/core/rxjs-interop';
import { UpdateSimulatedProcessDto } from '../../../dtos';
import { SimulatedProcessService } from '../../../services';
import { EMPTY } from 'rxjs';

type EditingField = 'priority' | 'state' | null;
type NotificationType = 'success' | 'error';

interface Notification {
  type: NotificationType;
  message: string;
}

@Component({
  selector: 'process-table',
  imports: [ReactiveFormsModule],
  templateUrl: './process-table.html',
})
export class ProcessTable implements OnInit, OnDestroy {
  simulatedProcess = input.required<ProcessEntity[]>();

  private fb = inject(FormBuilder);
  private simulatedProcessService = inject(SimulatedProcessService);

  // Remaining time por PID
  remainingTimes = signal<Record<number, number>>({});

  // Edición
  editingField = signal<EditingField>(null);
  editingPID = signal<number | null>(null);

  // Actualización HTTP
  updateProcessSimulatedDto = signal<UpdateSimulatedProcessDto | null>(null);
  processPID = signal<number | null>(null);

  // Notificación
  notification = signal<Notification | null>(null);

  // Temporizadores
  intervalId: ReturnType<typeof setInterval> | null = null;
  notificationTimeout: ReturnType<typeof setTimeout> | null = null;

  protected readonly processStates = Object.values(ProcessState);

  // Formulario
  processSimulatedForm: FormGroup = this.fb.group({
    priority: [
      null,
      [Validators.required, Validators.min(1), Validators.max(10), Validators.pattern(/^[0-9]+$/)],
    ],
    state: [null, Validators.required],
  });

  // Recurso HTTP
  processSimulatedRxResource = rxResource({
    params: () => ({
      dto: this.updateProcessSimulatedDto(),
      pid: this.processPID(),
    }),

    stream: ({ params }) => {
      if (params.dto === null || params.pid === null) {
        return EMPTY;
      }

      return this.simulatedProcessService.updateSimulatedProcess(params.dto, params.pid);
    },
  });

  constructor() {
    // Inicializar remaining time de cada proceso
    effect(() => {
      const processes = this.simulatedProcess();

      this.remainingTimes.update((times) => {
        const updatedTimes = { ...times };

        for (const process of processes) {
          if (updatedTimes[process.pid] === undefined) {
            updatedTimes[process.pid] = process.remainingTime;
          }
        }

        return updatedTimes;
      });
    });

    // Detectar resultado de la actualización HTTP
    effect(() => {
      const dto = this.updateProcessSimulatedDto();
      const status = this.processSimulatedRxResource.status();

      if (dto === null) return;

      if (status === 'resolved') {
        this.showNotification('success', 'Process updated successfully.', true);

        this.cancelEdit();
      }

      if (status === 'error') {
        this.showNotification('error', 'An error occurred while updating the process.');
      }
    });
  }

  ngOnInit() {
    // Actualizar remaining time cada segundo
    this.intervalId = setInterval(() => {
      this.remainingTimes.update((times) => {
        const updatedTimes = { ...times };

        for (const process of this.simulatedProcess()) {
          const isRunning =
            String(process.state).trim().toUpperCase() ===
            String(ProcessState.RUNNING).trim().toUpperCase();

          if (!isRunning) continue;

          const currentTime = updatedTimes[process.pid] ?? process.remainingTime;

          if (currentTime > 0) {
            updatedTimes[process.pid] = Math.max(currentTime - 1, 0);
          }
        }

        return updatedTimes;
      });
    }, 1000);
  }

  // Obtener remaining time
  getRemainingTime(pid: number): number {
    return this.remainingTimes()[pid] ?? 0;
  }

  // Calcular porcentaje de remaining time
  getRemainingPercentage(process: ProcessEntity): number {
    if (process.burstTime <= 0) return 0;

    const remaining = this.getRemainingTime(process.pid);

    return Math.min(Math.max((remaining / process.burstTime) * 100, 0), 100);
  }

  // Mostrar notificación y cerrarla automáticamente
  showNotification(type: NotificationType, message: string, reload = false) {
    if (this.notificationTimeout !== null) {
      clearTimeout(this.notificationTimeout);
    }

    this.notification.set({ type, message });

    this.notificationTimeout = setTimeout(() => {
      this.notification.set(null);
      this.notificationTimeout = null;

      // Recargar la página después de cerrar la notificación
      if (reload) {
        window.location.reload();
      }
    }, 4000);
  }

  // Editar prioridad
  editPriorityButton(process: ProcessEntity) {
    this.closeNotification();

    this.editingPID.set(process.pid);
    this.editingField.set('priority');

    this.processSimulatedForm.reset({
      priority: process.priority,
      state: process.state,
    });
  }

  // Editar estado
  editStateButton(process: ProcessEntity) {
    this.closeNotification();

    this.editingPID.set(process.pid);
    this.editingField.set('state');

    this.processSimulatedForm.reset({
      priority: process.priority,
      state: process.state,
    });
  }

  // Confirmar actualización
  updateButton() {
    const field = this.editingField();
    const pid = this.editingPID();

    if (pid === null || field === null) return;

    const control = this.processSimulatedForm.get(field);

    if (!control || control.invalid) {
      control?.markAsTouched();
      return;
    }

    const value = control.value;

    let dto: UpdateSimulatedProcessDto;

    if (field === 'priority') {
      dto = {
        priority: Number(value),
      };
    } else {
      const selectedState = value as ProcessState;

      // Buscar el proceso que se está actualizando
      const currentProcess = this.simulatedProcess().find((process) => process.pid === pid);

      // Determinar blockedAt según el nuevo estado
      let blockedAt: Date | null = null;

      if (selectedState === ProcessState.BLOCKED) {
        if (currentProcess?.state === ProcessState.BLOCKED) {
          // Si ya estaba bloqueado, conservar su fecha original
          blockedAt = currentProcess.blockedAt ? new Date(currentProcess.blockedAt) : new Date();
        } else {
          // Si acaba de entrar a BLOCKED, asignar fecha actual
          blockedAt = new Date();
        }
      }

      // Si el nuevo estado no es BLOCKED, blockedAt será null
      dto = {
        state: selectedState,
        blockedAt,
      };
    }

    this.closeNotification();

    this.processPID.set(pid);
    this.updateProcessSimulatedDto.set(dto);
  }

  // Cancelar edición
  cancelEdit() {
    this.editingField.set(null);
    this.editingPID.set(null);

    this.processSimulatedForm.reset();

    this.updateProcessSimulatedDto.set(null);
    this.processPID.set(null);
  }

  // Cerrar notificación manualmente
  closeNotification() {
    if (this.notificationTimeout !== null) {
      clearTimeout(this.notificationTimeout);
      this.notificationTimeout = null;
    }

    this.notification.set(null);
  }

  ngOnDestroy() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
    }

    if (this.notificationTimeout !== null) {
      clearTimeout(this.notificationTimeout);
    }
  }
}
