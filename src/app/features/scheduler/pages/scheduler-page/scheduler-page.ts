
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  SchedulerService,
  Proceso,
  ResultadoPlanificacion,
} from '../../services/scheduler.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-scheduler-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './scheduler-page.html',
  styleUrl: './scheduler-page.css',
})
export class SchedulerPage implements OnInit, OnDestroy {
  private schedulerService = inject(SchedulerService);

  procesos: Proceso[] = [];
  resultado: ResultadoPlanificacion | null = null;

  algoritmo: 'FCFS' | 'RR' = 'FCFS';
  quantum = 2;
  ejecutando = false;

  cargando = false;
  error = '';

  ngOnInit(): void {
    this.cargarProcesos();
  }

  cargarProcesos(): void {
    this.cargando = true;
    this.error = '';

    this.schedulerService.obtenerProcesos().subscribe({
      next: (procesos) => {
        this.procesos = procesos;
        this.cargando = false;
      },
      error: (err) => {
        this.error = 'No se pudieron cargar los procesos.';
        this.cargando = false;
        console.error('Error al consultar procesos:', err);
      },
    });
  }

  ejecutarPlanificacion(): void {
    if (this.ejecutando) return;
    this.reiniciarSimulacion();

    if (this.algoritmo === 'RR' &&
        (!Number.isFinite(this.quantum) || this.quantum <= 0)) {
      this.error = 'El quantum debe ser mayor que cero.';
      return;
    }

    this.ejecutando = true;
    this.error = '';
    this.resultado = null;

    this.schedulerService
      .planificarRegistrados(this.algoritmo, this.quantum)
      .subscribe({
        next: (respuesta) => {
          this.resultado = respuesta;
          this.ejecutando = false;

          console.log('Resultado de planificación:', respuesta);
        },
        error: (err) => {
          this.error = 'No se pudo ejecutar la planificación.';
          this.ejecutando = false;

          console.error('Error al planificar:', err);
        },
      });
  }


get segmentosGantt(): { pid: number; inicio: number; fin: number }[] {
  if (!this.resultado) {
    return [];
  }

  if (this.resultado.algoritmo === 'RR') {
    return this.resultado.ordenEjecucion ?? [];
  }

  return this.resultado.resultados
    .filter(
      (proceso): proceso is typeof proceso & {
        inicio: number;
        fin: number;
      } =>
        proceso.inicio !== undefined &&
        proceso.fin !== undefined
    )
    .map(proceso => ({
      pid: proceso.pid,
      inicio: proceso.inicio,
      fin: proceso.fin,
    }));
}

get tiempoTotal(): number {
  return Math.max(
    0,
    ...this.segmentosGantt.map(segmento => segmento.fin)
  );
}

anchoSegmento(inicio: number, fin: number): number {
  if (this.tiempoTotal === 0) {
    return 0;
  }

  return ((fin - inicio) / this.tiempoTotal) * 100;
}


progresoSegmento(inicio: number, fin: number): number {
  const duracion = fin - inicio;

  if (duracion <= 0) {
    return 0;
  }

  const tiempoEjecutado = Math.max(
    0,
    Math.min(this.tiempoSimulado - inicio, duracion)
  );

  return (tiempoEjecutado / duracion) * 100;
}


colorProceso(pid: number): string {
  const colores = [
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#8b5cf6',
    '#ec4899',
    '#06b6d4',
  ];

  const indice = this.procesos.findIndex(p => p.pid === pid);

  return colores[(indice >= 0 ? indice : Math.abs(pid)) % colores.length];
}


tiempoSimulado = 0;
simulando = false;
private intervaloSimulacion?: ReturnType<typeof setInterval>;

get procesoActual(): number | null {
  const segmento = this.segmentosGantt.find(
    s => this.tiempoSimulado >= s.inicio &&
         this.tiempoSimulado < s.fin
  );

  return segmento?.pid ?? null;
}



get colaProcesos(): number[] {
  if (!this.resultado || this.tiempoSimulado >= this.tiempoTotal) {
    return [];
  }

  const procesosPendientes = new Set<number>();

  for (const segmento of this.segmentosGantt) {
    if (
      segmento.fin > this.tiempoSimulado &&
      segmento.pid !== this.procesoActual
    ) {
      procesosPendientes.add(segmento.pid);
    }
  }

  return [...procesosPendientes];
}


iniciarSimulacion(): void {
  if (!this.resultado || this.simulando || this.tiempoTotal <= 0) {
    return;
  }

  if (this.tiempoSimulado >= this.tiempoTotal) {
    this.tiempoSimulado = 0;
  }

  this.simulando = true;

  this.intervaloSimulacion = setInterval(() => {
    this.tiempoSimulado++;

    if (this.tiempoSimulado >= this.tiempoTotal) {
      this.pausarSimulacion();
    }
  }, 700);
}

pausarSimulacion(): void {
  if (this.intervaloSimulacion !== undefined) {
    clearInterval(this.intervaloSimulacion);
    this.intervaloSimulacion = undefined;
  }

  this.simulando = false;
}

reiniciarSimulacion(): void {
  this.pausarSimulacion();
  this.tiempoSimulado = 0;
}

ngOnDestroy(): void {
  this.pausarSimulacion();
}


}
