import { Routes } from '@angular/router';

export const PICKUP_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/pickup/pickup.page').then((m) => m.PickupPage) },
];
