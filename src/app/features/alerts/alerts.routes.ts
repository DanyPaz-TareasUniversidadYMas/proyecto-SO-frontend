import { Routes } from '@angular/router';

export const AlertsRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/alerts-page/alerts-page')
        .then(c => c.AlertsPage),
  },
];
