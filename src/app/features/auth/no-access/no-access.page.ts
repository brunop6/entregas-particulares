import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth';
import { SIGN_IN_PATH } from '../../../core/ui';

/** RF-AUTH-6/8 */
@Component({
  selector: 'app-no-access',
  templateUrl: './no-access.page.html',
  host: { class: 'wrap' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoAccessPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly email = computed(() => this.auth.user()?.email ?? '');

  protected async signOut(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigateByUrl(SIGN_IN_PATH);
  }
}
