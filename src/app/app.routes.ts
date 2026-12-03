
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./core/layout/home-layout/home-layout')
        .then(c => c.HomeLayout),

    children: [
      {
        path: 'simulated-process',
        loadChildren: () =>
          import('./features/simulated-processes/simulated-processes.routes')
            .then(m => m.SimulatedProcessesRoutes),
      },
      {
        path: 'system-process',
        loadChildren: () =>
          import('./features/system/system-processes.routes')
            .then(m => m.SimulatedProcessesRoutes),
      },
      {
        path: '',
        redirectTo: 'simulated-process',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'simulated-process',
  },
];
