/** Registry of app screens used by the shell (tab bar and header links). */
export interface AppPage {
  path: string;
  label: string;
}

export const PICKUP_PATH = '/pickup';
export const ARRIVAL_PATH = '/arrival';
export const MONTH_PATH = '/month';
export const ACCESS_PATH = '/access';
export const SIGN_IN_PATH = '/sign-in';
export const NO_ACCESS_PATH = '/no-access';
export const HOME_PATH = PICKUP_PATH;

/** RF-SHELL-1 */
export const TABS: readonly AppPage[] = [
  { path: PICKUP_PATH, label: 'Retirar' },
  { path: ARRIVAL_PATH, label: 'Chegou' },
  { path: MONTH_PATH, label: 'Mês' },
];

/** RF-SHELL-3 / RF-ACC-1 */
export const ACCESS_LINK: AppPage = { path: ACCESS_PATH, label: 'Acessos' };
