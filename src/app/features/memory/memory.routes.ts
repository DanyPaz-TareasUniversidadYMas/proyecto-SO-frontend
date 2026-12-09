import { Routes } from '@angular/router';

export const MemoryRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/memory-page/memory-page').then((page) => page.MemoryPage),
  },
];
