import { Routes } from "@angular/router";


export const SimulatedProcessesRoutes: Routes = [
  {
    path: 'all',
    loadComponent: ()=>import('./pages/all-system-processes/all-system-processes').then(c=>c.SystemProcessesPage)
  },
  {
    path: '**',
    redirectTo: 'all'
  }
]
