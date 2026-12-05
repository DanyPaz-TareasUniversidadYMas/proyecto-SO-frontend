
import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { StorageService } from '../../../shared/services/storage.service';

export interface Proceso {
  pid: number;
  priority: number;
  burstTime: number;
  remainingTime: number;
  state: string;
}

export interface ResultadoProceso {
  pid: number;
  inicio?: number;
  fin?: number;
  espera: number;
  retorno: number;
}

export interface SegmentoEjecucion {
  pid: number;
  inicio: number;
  fin: number;
}

export interface ResultadoPlanificacion {
  algoritmo: 'FCFS' | 'RR';
  quantum?: number;
  resultados: ResultadoProceso[];
  ordenEjecucion?: SegmentoEjecucion[];
  promedioEspera: number;
  promedioRetorno: number;
}

@Injectable({
  providedIn: 'root',
})
export class SchedulerService {
  private http = inject(HttpClient);
  private storageService = inject(StorageService);
  private baseUrl = environment.BASE_URL;

  private obtenerHeaders(): HttpHeaders {
    const token =
      this.storageService.getItemFromLocalStorage('token') ??
      this.storageService.getItemFromSessionStorage('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token ?? ''}`,
    });
  }

  obtenerProcesos(): Observable<Proceso[]> {
    return this.http.get<Proceso[]>(
      `${this.baseUrl}/planificar/procesos`,
      { headers: this.obtenerHeaders() },
    );
  }

  planificarRegistrados(
    algoritmo: 'FCFS' | 'RR',
    quantum?: number,
  ): Observable<ResultadoPlanificacion> {
    return this.http.post<ResultadoPlanificacion>(
      `${this.baseUrl}/planificar/registrados`,
      {
        algoritmo,
        ...(algoritmo === 'RR' ? { quantum } : {}),
      },
      { headers: this.obtenerHeaders() },
    );
  }
}
