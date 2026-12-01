import { Injectable, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../core/auth';
import { APP_OPENED_DATE } from '../../../core/ui';

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 50;

/** RF-ARR-2/3, RF-SHELL-7: form state that survives tab switches during the session. */
@Injectable({ providedIn: 'root' })
export class ArrivalFormStateService {
  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    arrivalDate: new FormControl(APP_OPENED_DATE, { nonNullable: true }),
  });
  readonly quantity = signal(MIN_QUANTITY);

  constructor() {
    inject(AuthService).onSignOut(() => {
      this.form.reset();
      this.quantity.set(MIN_QUANTITY);
    });
  }

  /** RF-ARR-2 */
  setQuantity(value: number): void {
    this.quantity.set(Math.max(MIN_QUANTITY, Math.min(MAX_QUANTITY, value)));
  }
}
