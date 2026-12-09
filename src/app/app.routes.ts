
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
        path: 'scheduler',
        loadChildren: () =>
          import('./features/scheduler/scheduler.routes')
            .then(m => m.SchedulerRoutes),
      },
      {
        path: 'memory',
        loadChildren: () =>
          import('./features/memory/memory.routes')
            .then(m => m.MemoryRoutes),
      },
      {
        path: 'file-system',
        loadChildren: () =>
          import('./features/file-system/file-system.routes')
            .then(m => m.FileSystemRoutes),
      },
      {
        path: 'alerts',
        loadChildren: () =>
          import('./features/alerts/alerts.routes')
            .then(m => m.AlertsRoutes),
      },

      {
        path: '',
        redirectTo: 'simulated-process',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes')
        .then(m => m.AuthRoutes),
  },
  {
    path: '**',
    redirectTo: 'simulated-process',
  },
];
