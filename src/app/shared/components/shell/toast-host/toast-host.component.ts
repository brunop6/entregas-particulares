import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ToastService } from '../../../../core/ui';

/** RF-SHELL-5: renders the current toast; a new toast is a new element, as in the artifact. */
@Component({
  selector: 'app-toast-host',
  template: `
    @for (toast of toasts(); track toast.id) {
      <div class="toast" role="status">
        <span>{{ toast.message }}</span>
        @if (toast.undo) {
          <button type="button" (click)="toastService.runUndo()">Desfazer</button>
        }
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastHostComponent {
  protected readonly toastService = inject(ToastService);
  protected readonly toasts = computed(() => {
    const toast = this.toastService.current();
    return toast ? [toast] : [];
  });
}
