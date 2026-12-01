import { Injectable, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/auth';
import { DEFAULT_PICKUP_SORT, PickupSort } from '../models/pickup.model';

/** RF-SHELL-7 / RF-PCK-12: the search text and the sort order survive tab switches during the session. */
@Injectable({ providedIn: 'root' })
export class PickupStateService {
  readonly search = signal('');
  readonly sort = signal<PickupSort>(DEFAULT_PICKUP_SORT);

  constructor() {
    inject(AuthService).onSignOut(() => {
      this.search.set('');
      this.sort.set(DEFAULT_PICKUP_SORT);
    });
  }
}
