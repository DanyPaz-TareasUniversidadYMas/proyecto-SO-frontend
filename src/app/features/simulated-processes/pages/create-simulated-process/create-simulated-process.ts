import {
  Component,
  effect,
  inject,
  signal,
  OnDestroy,
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { rxResource } from '@angular/core/rxjs-interop';
import { EMPTY } from 'rxjs';
import { SimulatedProcessService } from '../../services';
import { NavigationService } from '../../../../shared/services';
import { CreateSimulatedProcessDto } from '../../dtos';


type NotificationType = 'success' | 'error';

interface Notification {
  type: NotificationType;
  message: string;
}

@Component({
  selector: 'app-create-simulated-process',
  imports: [ReactiveFormsModule],
  templateUrl: './create-simulated-process.html',
})
export class CreateSimulatedProcess implements OnDestroy {
  private fb = inject(FormBuilder);
  private simulatedProcessService = inject(SimulatedProcessService);
  private navigationService = inject(NavigationService);

  // Estado de la notificación
  notification = signal<Notification | null>(null);

  // DTO que se enviará al backend
  createProcessDto = signal<CreateSimulatedProcessDto | null>(null);

  // Control de envío
  isSubmitting = signal(false);

  // Temporizador de notificaciones
  notificationTimeout: ReturnType<typeof setTimeout> | null = null;

  // Formulario
  createProcessForm = this.fb.group({
    priority: [
      5,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(10),
        Validators.pattern(/^[0-9]+$/),
      ],
    ],

    burstTime: [
      5,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(20),
        Validators.pattern(/^[0-9]+$/),
      ],
    ],
  });

  // Recurso HTTP
  createProcessRxResource = rxResource({
    params: () => this.createProcessDto(),

    stream: ({ params }) => {
      if (params === null) {
        return EMPTY;
      }

      return this.simulatedProcessService.createSimulatedProcess(params);
    },
  });

  constructor() {
    // Detectar el resultado de la creación
    effect(() => {
      const dto = this.createProcessDto();
      const status = this.createProcessRxResource.status();

      if (dto === null) return;

      if (status === 'resolved') {
        this.isSubmitting.set(false);

        this.showNotification(
          'success',
          'Process created successfully!',
          true,
        );

        this.createProcessDto.set(null);
      }

      if (status === 'error') {
        this.isSubmitting.set(false);

        this.showNotification(
          'error',
          'An error occurred while creating the process.',
        );

        this.createProcessDto.set(null);
      }
    });
  }

  // Crear proceso
  createProcess() {
    if (this.createProcessForm.invalid || this.isSubmitting()) {
      this.createProcessForm.markAllAsTouched();
      return;
    }

    const formValue = this.createProcessForm.getRawValue();

    const dto: CreateSimulatedProcessDto = {
      priority: Number(formValue.priority),
      burstTime: Number(formValue.burstTime),
    };

    this.closeNotification();

    this.isSubmitting.set(true);
    this.createProcessDto.set(dto);
  }

  // Mostrar notificación durante 2 segundos
  showNotification(
    type: NotificationType,
    message: string,
    navigateAfter = false,
  ) {
    this.closeNotification();

    this.notification.set({
      type,
      message,
    });

    this.notificationTimeout = setTimeout(() => {
      this.notification.set(null);
      this.notificationTimeout = null;

      if (navigateAfter) {
        this.navigationService.goToAllSimulatedProcess();
      }
    }, 2000);
  }

  // Cerrar notificación
  closeNotification() {
    if (this.notificationTimeout !== null) {
      clearTimeout(this.notificationTimeout);
      this.notificationTimeout = null;
    }

    this.notification.set(null);
  }

  ngOnDestroy() {
    if (this.notificationTimeout !== null) {
      clearTimeout(this.notificationTimeout);
    }
  }
}
