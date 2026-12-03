import { Routes } from '@angular/router';

export const SimulatedProcessesRoutes: Routes = [

  {
    path: 'all',
    loadComponent:()=> import('./pages/all-simulated-processes/all-simulated-processes').then(c=>c.AllSimulatedProcesses)
  },
  {
    path: 'create',
    loadComponent:()=> import('./pages/create-simulated-process/create-simulated-process').then(c=>c.CreateSimulatedProcess)
  },
  {
    path: '**',
    redirectTo: 'all'
  }

];
