import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, output, signal } from '@angular/core';

const ARMED_MS = 4000;

/**
 * RF-DEL-1 / RF-ACC-5: first tap turns the label into "Confirmar" for 4 s; a tap while armed emits `confirmed`.
 * As in the artifact, the label returns to its idle text 4 s after the first tap, even after confirming.
 */
@Component({
  selector: 'app-confirm-button',
  template: `<button type="button" class="danger-link" (click)="tap()">{{ armed() ? confirmLabel() : label() }}</button>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmButtonComponent {
  readonly label = input('Apagar');
  readonly confirmLabel = input('Confirmar');
  readonly confirmed = output<void>();

  protected readonly armed = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected tap(): void {
    if (this.armed()) {
      this.confirmed.emit();
      return;
    }
    this.armed.set(true);
    this.timer = setTimeout(() => this.armed.set(false), ARMED_MS);
  }
}
