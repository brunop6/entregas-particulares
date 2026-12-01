import { Routes } from '@angular/router';
import { authorizedGuard, guestGuard, unauthorizedGuard } from './core/auth/auth.guards';
import { AuthenticatedLayoutComponent } from './shared/components/shell/authenticated-layout/authenticated-layout.component';

/** RF-SHELL-8 */
export const routes: Routes = [
  {
    path: 'sign-in',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/sign-in/sign-in.page').then((m) => m.SignInPage),
  },
  {
    path: 'no-access',
    canActivate: [unauthorizedGuard],
    loadComponent: () => import('./features/auth/no-access/no-access.page').then((m) => m.NoAccessPage),
  },
  {
    path: '',
    component: AuthenticatedLayoutComponent,
    canActivate: [authorizedGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'pickup' },
      { path: 'pickup', loadChildren: () => import('./features/pickup/pickup.routes').then((m) => m.PICKUP_ROUTES) },
      { path: 'arrival', loadChildren: () => import('./features/arrival/arrival.routes').then((m) => m.ARRIVAL_ROUTES) },
      {
        path: 'month',
        loadChildren: () =>
          import('./features/month-summary/month-summary.routes').then((m) => m.MONTH_SUMMARY_ROUTES),
      },
      { path: 'access', loadChildren: () => import('./features/access/access.routes').then((m) => m.ACCESS_ROUTES) },
    ],
  },
  { path: '**', redirectTo: '' },
];
