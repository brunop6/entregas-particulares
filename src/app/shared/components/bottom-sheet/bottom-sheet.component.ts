import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Bottom panel over a dimmed backdrop; tapping the backdrop emits `closed` (RF-PCK-7). */
@Component({
  selector: 'app-bottom-sheet',
  template: `
    <div class="sheet-backdrop" (click)="onBackdropClick($event)">
      <div class="sheet" role="dialog" [attr.aria-label]="label()">
        <ng-content />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomSheetComponent {
  readonly label = input.required<string>();
  readonly closed = output<void>();

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closed.emit();
  }
}
