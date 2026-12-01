import { Injectable, inject, signal } from '@angular/core';
import { Firestore } from '@angular/fire/firestore';
import { doc, getDoc } from 'firebase/firestore';
import { AUTHORIZED_USERS_COLLECTION } from './auth.constants';
import { AuthService, normalizeEmail } from './auth.service';

export type AuthorizationResult = 'authorized' | 'unauthorized' | 'error';

/** RF-AUTH-4/5: checks `authorizedUsers/{email}` once per session and email. */
@Injectable({ providedIn: 'root' })
export class AuthorizationService {
  private readonly firestore = inject(Firestore);
  private readonly auth = inject(AuthService);
  private cached: { email: string; result: AuthorizationResult } | null = null;
  private readonly lastErrorSignal = signal(false);
  /** True when the last check failed for network/server reasons (RF-AUTH-5). */
  readonly lastError = this.lastErrorSignal.asReadonly();

  constructor() {
    this.auth.onSignOut(() => {
      this.cached = null;
      this.lastErrorSignal.set(false);
    });
  }

  async check(rawEmail: string | null): Promise<AuthorizationResult> {
    const email = normalizeEmail(rawEmail);
    if (!email) return 'unauthorized';
    if (this.cached?.email === email && this.cached.result !== 'error') return this.cached.result;
    let result: AuthorizationResult;
    try {
      const snapshot = await getDoc(doc(this.firestore, AUTHORIZED_USERS_COLLECTION, email));
      result = snapshot.exists() ? 'authorized' : 'unauthorized';
    } catch (error) {
      // The rules let a signed-in user read their own doc; a denial (e.g. unverified email) means no access.
      result = (error as { code?: string }).code === 'permission-denied' ? 'unauthorized' : 'error';
    }
    this.cached = { email, result };
    this.lastErrorSignal.set(result === 'error');
    return result;
  }
}
