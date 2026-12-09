import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type AlgoritmoMemoria = 'primer_ajuste' | 'mejor_ajuste';

export interface BloqueMemoria {
  inicio: number;
  tamano: number;
  estado: 'libre' | 'ocupado';
  pid: number | null;
}

export interface EstadoMemoria {
  algoritmo: AlgoritmoMemoria;
  total: number;
  libre_total: number;
  ocupado_total: number;
  mayor_hueco: number;
  numero_huecos: number;
  fragmentacion: number;
  bloques: BloqueMemoria[];
}

@Injectable({ providedIn: 'root' })
export class MemoryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.BASE_URL;

  obtenerEstado(algoritmo: AlgoritmoMemoria): Observable<EstadoMemoria> {
    return this.http.get<EstadoMemoria>(`${this.baseUrl}/memoria`, {
      params: { algoritmo },
    });
  }
}
