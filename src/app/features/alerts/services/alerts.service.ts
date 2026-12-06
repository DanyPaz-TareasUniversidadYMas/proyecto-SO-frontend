
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Alerta {
  tipo: string;
  severidad: 'WARNING' | 'CRITICAL' | 'INFO';
  pid?: number;
  mensaje: string;
  tiempoBloqueado?: number;
  detectadoEn: string;
}

@Injectable({
  providedIn: 'root',
})
export class AlertsService {
  private http = inject(HttpClient);
  private baseUrl = environment.BASE_URL;

  obtenerAlertas(): Observable<Alerta[]> {
    return this.http.get<Alerta[]>(`${this.baseUrl}/alertas`);
  }
}
