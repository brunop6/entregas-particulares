import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../../core/auth';
import { DeliveriesService, PRICE_PER_PACKAGE } from '../../../../core/deliveries';
import { SIGN_IN_PATH, StatusService } from '../../../../core/ui';
import { formatBrl } from '../../../utils/format';
import { AppHeaderComponent } from '../app-header/app-header.component';
import { StatusBannerComponent } from '../status-banner/status-banner.component';
import { TabBarComponent } from '../tab-bar/tab-bar.component';

/** Frame of the authorized area: header, status banner, current tab and tab bar. Owns the sync lifecycle. */
@Component({
  selector: 'app-authenticated-layout',
  imports: [RouterOutlet, AppHeaderComponent, StatusBannerComponent, TabBarComponent],
  template: `
    <app-header [count]="count()" [summary]="summary()" (signOut)="signOut()" />
    <app-status-banner [message]="status.message()" />
    <router-outlet />
    <app-tab-bar />
  `,
  host: { class: 'wrap' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthenticatedLayoutComponent implements OnInit, OnDestroy {
  private readonly deliveries = inject(DeliveriesService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly status = inject(StatusService);

  /** RF-SHELL-2 */
  protected readonly count = computed(() => (this.deliveries.loaded() ? String(this.deliveries.stockCount()) : '–'));
  protected readonly summary = computed(() => {
    if (!this.deliveries.loaded()) return 'carregando…';
    const stock = this.deliveries.stockCount();
    return `pacotes guardados · ${this.deliveries.groups().length} clientes · ${formatBrl(stock * PRICE_PER_PACKAGE)} a receber`;
  });

  ngOnInit(): void {
    this.deliveries.start();
  }

  ngOnDestroy(): void {
    this.deliveries.stop();
  }

  /** RF-AUTH-8 */
  protected async signOut(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigateByUrl(SIGN_IN_PATH);
  }
}
