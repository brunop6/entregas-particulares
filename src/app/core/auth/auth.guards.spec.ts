import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { authorizedGuard, guestGuard, unauthorizedGuard } from './auth.guards';
import { AuthService } from './auth.service';
import { AuthorizationResult, AuthorizationService } from './authorization.service';

type State = 'signed-out' | AuthorizationResult;

async function run(guard: CanActivateFn, state: State): Promise<string | true> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: AuthService, useValue: { currentUser: async () => (state === 'signed-out' ? null : { email: 'a@b.com' }) } },
      { provide: AuthorizationService, useValue: { check: async () => state } },
    ],
  });
  const result = await TestBed.runInInjectionContext(() =>
    guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
  );
  return result === true ? true : TestBed.inject(Router).serializeUrl(result as UrlTree);
}

describe('auth guards', () => {
  it('RF-AUTH-1/4/5: authorizedGuard', async () => {
    expect(await run(authorizedGuard, 'signed-out')).toBe('/sign-in');
    expect(await run(authorizedGuard, 'authorized')).toBe(true);
    expect(await run(authorizedGuard, 'unauthorized')).toBe('/no-access');
    expect(await run(authorizedGuard, 'error')).toBe('/sign-in');
  });

  it('RF-AUTH-6/7: unauthorizedGuard', async () => {
    expect(await run(unauthorizedGuard, 'signed-out')).toBe('/sign-in');
    expect(await run(unauthorizedGuard, 'authorized')).toBe('/pickup');
    expect(await run(unauthorizedGuard, 'unauthorized')).toBe(true);
    expect(await run(unauthorizedGuard, 'error')).toBe('/sign-in');
  });

  it('RF-AUTH-1/5/7: guestGuard', async () => {
    expect(await run(guestGuard, 'signed-out')).toBe(true);
    expect(await run(guestGuard, 'authorized')).toBe('/pickup');
    expect(await run(guestGuard, 'unauthorized')).toBe('/no-access');
    expect(await run(guestGuard, 'error')).toBe(true);
  });
});
