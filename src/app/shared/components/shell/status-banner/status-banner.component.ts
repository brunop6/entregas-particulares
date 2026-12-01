import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** RF-SHELL-4 */
@Component({
  selector: 'app-status-banner',
  template: `@if (message()) {
    <div class="status" role="status">{{ message() }}</div>
  }`,
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBannerComponent {
  readonly message = input('');
}
