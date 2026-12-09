import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  AlgoritmoMemoria,
  EstadoMemoria,
  MemoryService,
} from '../../memory.service';

@Component({
  selector: 'app-memory-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './memory-page.html',
})
export class MemoryPage implements OnInit {
  private readonly memoryService = inject(MemoryService);

  algoritmo: AlgoritmoMemoria = 'primer_ajuste';
  estado: EstadoMemoria | null = null;
  cargando = false;
  error = '';

  ngOnInit(): void {
    this.cargarMemoria();
  }

  seleccionarAlgoritmo(event: Event): void {
    const algoritmo = (event.target as HTMLSelectElement).value;
    if (algoritmo !== 'primer_ajuste' && algoritmo !== 'mejor_ajuste') return;

    this.algoritmo = algoritmo;
    this.cargarMemoria();
  }

  cargarMemoria(): void {
    this.cargando = true;
    this.error = '';

    this.memoryService.obtenerEstado(this.algoritmo).subscribe({
      next: (estado) => {
        this.estado = estado;
        this.cargando = false;
      },
      error: () => {
        this.error = 'No se pudo consultar la memoria. Verifica que el backend esté disponible.';
        this.cargando = false;
      },
    });
  }

  porcentajeBloque(tamano: number): number {
    return this.estado ? (tamano / this.estado.total) * 100 : 0;
  }
}
