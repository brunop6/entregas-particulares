import { Routes } from '@angular/router';

export const ACCESS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/access/access.page').then((m) => m.AccessPage) },
];
