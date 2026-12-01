import { Injectable, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/auth';

/** RF-SHELL-7: the search text survives tab switches during the session. */
@Injectable({ providedIn: 'root' })
export class PickupStateService {
  readonly search = signal('');

  constructor() {
    inject(AuthService).onSignOut(() => this.search.set(''));
  }
}
