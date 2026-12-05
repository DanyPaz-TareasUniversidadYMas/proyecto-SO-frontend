
import { Routes } from '@angular/router';

export const SchedulerRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/scheduler-page/scheduler-page')
        .then(c => c.SchedulerPage),
  },
];
