import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TABS, TabFocusService } from '../../../../core/ui';

/** RF-SHELL-1: fixed bottom tabs; the active one has `aria-current="page"`. */
@Component({
  selector: 'app-tab-bar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="tab-bar" aria-label="Abas">
      <div class="in">
        @for (tab of tabs; track tab.path) {
          <a [routerLink]="tab.path" routerLinkActive ariaCurrentWhenActive="page" (click)="tabFocus.requestFocus(tab.path)">{{
            tab.label
          }}</a>
        }
      </div>
    </nav>
  `,
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabBarComponent {
  protected readonly tabs = TABS;
  protected readonly tabFocus = inject(TabFocusService);
}
