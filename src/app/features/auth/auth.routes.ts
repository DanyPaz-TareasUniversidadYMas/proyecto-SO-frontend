import { Routes } from '@angular/router';

export const AuthRoutes: Routes = [
  {
    path: 'login',
    loadComponent: ()=> import('./pages/login/login').then(c=>c.Login)
  },
  {
    path: 'register',
    loadComponent: ()=> import('./pages/register/register').then(c=>c.Register)
  },

  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./pages/forgot-password/forgot-password').then((c) => c.ForgotPassword),
  },

  {
    path: 'verify-code',
    loadComponent: () =>
      import('./pages/verify-password-reset-code/verify-password-reset-code').then(
        (c) => c.VerifyPasswordResetCode,
      ),
  },

  {
    path: 'reset-password',
    loadComponent: () =>
      import('./pages/reset-password/reset-password').then((c) => c.ResetPassword),
  },

  {
    path: '**',
    redirectTo: 'login'
  }
];
