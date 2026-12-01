import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ACCESS_LINK } from '../../../../core/ui';

/** RF-SHELL-2/3: title, stock counter, "Acessos" and "Sair". Receives ready-made texts. */
@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './app-header.component.html',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppHeaderComponent {
  readonly count = input.required<string>();
  readonly summary = input.required<string>();
  readonly signOut = output<void>();
  protected readonly accessLink = ACCESS_LINK;
}
