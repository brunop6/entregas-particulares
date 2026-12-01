import { Routes } from '@angular/router';

export const MONTH_SUMMARY_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/month-summary/month-summary.page').then((m) => m.MonthSummaryPage),
  },
];
