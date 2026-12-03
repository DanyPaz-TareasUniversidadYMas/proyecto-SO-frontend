import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { SystemProcessEntity } from '../entities';
import { UpdateSystemDto } from '../dtos';


@Injectable({
  providedIn: 'root',
})
export class SystemProcessesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.BASE_URL}/system`;

  findAll(): Observable<SystemProcessEntity[]> {
    return this.http.get<SystemProcessEntity[]>(this.apiUrl);
  }

  findOne(pid: number): Observable<SystemProcessEntity> {
    return this.http.get<SystemProcessEntity>(`${this.apiUrl}/${pid}`);
  }

  update(pid: number, dto: UpdateSystemDto): Observable<SystemProcessEntity> {
    return this.http.patch<SystemProcessEntity>(`${this.apiUrl}/${pid}`, dto);
  }

  remove(pid: number): Observable<{ message: string; pid: number }> {
    return this.http.delete<{ message: string; pid: number }>(
      `${this.apiUrl}/${pid}`,
    );
  }
}
