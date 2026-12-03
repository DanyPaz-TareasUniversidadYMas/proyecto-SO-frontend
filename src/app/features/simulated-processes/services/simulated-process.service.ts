import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Observable } from 'rxjs';
import { ProcessEntity } from '../entities/process.entity';
import { HttpClient } from '@angular/common/http';
import { CreateSimulatedProcessDto, UpdateSimulatedProcessDto } from '../dtos';

@Injectable({providedIn: 'root'})
export class SimulatedProcessService {

  baseUrl = environment.BASE_URL;
  http = inject(HttpClient);

  getAll(): Observable<ProcessEntity[]>{
    return this.http.get<ProcessEntity[]>(`${this.baseUrl}/process`);
  }

  updateSimulatedProcess(updateSimulatedProcessDto: UpdateSimulatedProcessDto, id: number): Observable<ProcessEntity>{
    return this.http.patch<ProcessEntity>(`${this.baseUrl}/process/${id}`, updateSimulatedProcessDto);
  }

  getByPID(pid: number): Observable<ProcessEntity>{
    return this.http.get<ProcessEntity>(`${this.baseUrl}/process/${pid}`);
  }

  createSimulatedProcess(createSimulatedProcessDto: CreateSimulatedProcessDto): Observable<ProcessEntity>{
    return this.http.post<ProcessEntity>(`${this.baseUrl}/process`, createSimulatedProcessDto);
  }
}
