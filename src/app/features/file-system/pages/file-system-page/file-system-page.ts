import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  EstadoSistemaArchivos,
  FileSystemService,
} from '../../file-system.service';

@Component({
  selector: 'app-file-system-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './file-system-page.html',
})
export class FileSystemPage implements OnInit {
  private readonly fileSystemService = inject(FileSystemService);

  estado: EstadoSistemaArchivos | null = null;
  cargando = false;
  error = '';

  ngOnInit(): void {
    this.cargarArchivos();
  }

  cargarArchivos(): void {
    this.cargando = true;
    this.error = '';

    this.fileSystemService.obtenerEstado().subscribe({
      next: (estado) => {
        this.estado = estado;
        this.cargando = false;
      },
      error: () => {
        this.error = 'No se pudo consultar el sistema de archivos. Verifica que el backend esté disponible.';
        this.cargando = false;
      },
    });
  }

  etiquetaEstado(estado: string): string {
    switch (estado) {
      case 'ok':
        return 'Cadena correcta';
      case 'bucle':
        return 'Bucle detectado';
      default:
        return 'Cadena rota';
    }
  }
}
