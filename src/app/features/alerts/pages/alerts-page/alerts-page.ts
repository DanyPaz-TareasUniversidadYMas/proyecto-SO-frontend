import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { Subscription, timer, switchMap } from 'rxjs';
import {
  AlertsService,
  Alerta,
} from '../../services/alerts.service';

@Component({
  selector: 'app-alerts-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alerts-page.html',
  styleUrl: './alerts-page.css',
})
export class AlertsPage implements OnInit, OnDestroy {
  private readonly alertsService = inject(AlertsService);
  private actualizacionSubscription?: Subscription;

  alertas: Alerta[] = [];
  cargando = false;
  error = '';
  ultimaActualizacion: Date | null = null;

  ngOnInit(): void {
    this.actualizacionSubscription = timer(0, 10000)
      .pipe(
        switchMap(() => this.alertsService.obtenerAlertas()),
      )
      .subscribe({
        next: (alertas) => {
          this.alertas = alertas;
          this.error = '';
          this.ultimaActualizacion = new Date();
          this.cargando = false;
        },
        error: () => {
          this.error = 'No se pudieron consultar las alertas del sistema.';
          this.cargando = false;
        },
      });
  }

  cargarAlertas(): void {
    if (this.cargando) return;

    this.cargando = true;

    this.alertsService.obtenerAlertas().subscribe({
      next: (alertas) => {
        this.alertas = alertas;
        this.error = '';
        this.ultimaActualizacion = new Date();
        this.cargando = false;
      },
      error: () => {
        this.error = 'No se pudieron consultar las alertas del sistema.';
        this.cargando = false;
      },
    });
  }

  get totalAlertas(): number {
    return this.alertas.length;
  }

  get totalAdvertencias(): number {
    return this.alertas.filter(
      alerta => alerta.severidad === 'WARNING'
    ).length;
  }

  get totalCriticas(): number {
    return this.alertas.filter(
      alerta => alerta.severidad === 'CRITICAL'
    ).length;
  }

  ngOnDestroy(): void {
    this.actualizacionSubscription?.unsubscribe();
  }
}
