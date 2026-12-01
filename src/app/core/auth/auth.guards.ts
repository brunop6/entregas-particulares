import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { HOME_PATH, NO_ACCESS_PATH, SIGN_IN_PATH } from '../ui/app-pages';
import { AuthService } from './auth.service';
import { AuthorizationResult, AuthorizationService } from './authorization.service';

type SessionState = 'signed-out' | AuthorizationResult;

/** Resolves the session state and maps it to `true` (stay) or a redirect. */
function guardBy(routes: Record<SessionState, string | true>): CanActivateFn {
  return async (): Promise<true | UrlTree> => {
    const router = inject(Router);
    const authorization = inject(AuthorizationService);
    const user = await inject(AuthService).currentUser();
    const state: SessionState = user ? await authorization.check(user.email) : 'signed-out';
    const target = routes[state];
    return target === true ? true : router.parseUrl(target);
  };
}

/** RF-AUTH-1/4/5: app screens require an authorized user. */
export const authorizedGuard = guardBy({
  'signed-out': SIGN_IN_PATH,
  authorized: true,
  unauthorized: NO_ACCESS_PATH,
  error: SIGN_IN_PATH,
});

/** RF-AUTH-6/7: `/no-access` only for a signed-in user without access. */
export const unauthorizedGuard = guardBy({
  'signed-out': SIGN_IN_PATH,
  authorized: HOME_PATH,
  unauthorized: true,
  error: SIGN_IN_PATH,
});

/** RF-AUTH-1/5/7: `/sign-in` for signed-out users, or when the access check failed. */
export const guestGuard = guardBy({
  'signed-out': true,
  authorized: HOME_PATH,
  unauthorized: NO_ACCESS_PATH,
  error: true,
});
