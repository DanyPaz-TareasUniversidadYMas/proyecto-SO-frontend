import { Routes } from '@angular/router';

export const FileSystemRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/file-system-page/file-system-page').then(
        (page) => page.FileSystemPage,
      ),
  },
];
