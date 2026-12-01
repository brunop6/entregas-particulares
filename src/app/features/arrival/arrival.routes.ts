import { Routes } from '@angular/router';

export const ARRIVAL_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/arrival/arrival.page').then((m) => m.ArrivalPage) },
];
