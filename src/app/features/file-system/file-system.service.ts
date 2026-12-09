import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface BloqueFat {
  bloque: number;
  siguiente: number | null;
  estado: 'libre' | 'ocupado';
}

export interface ArchivoSimulado {
  nombre: string;
  inicio: number;
  cadena: number[];
  estado: 'ok' | 'bucle' | 'rota';
}

export interface EstadoSistemaArchivos {
  bloques_totales: number;
  libres: number;
  ocupados: number;
  fat: BloqueFat[];
  archivos: ArchivoSimulado[];
}

@Injectable({ providedIn: 'root' })
export class FileSystemService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.BASE_URL;

  obtenerEstado(): Observable<EstadoSistemaArchivos> {
    return this.http.get<EstadoSistemaArchivos>(`${this.baseUrl}/archivos`);
  }
}
