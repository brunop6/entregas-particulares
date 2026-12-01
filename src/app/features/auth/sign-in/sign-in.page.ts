import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, AuthorizationService } from '../../../core/auth';
import { HOME_PATH } from '../../../core/ui';

const SIGN_IN_ERROR = 'Não consegui entrar agora. Tente de novo.';
const CHECK_ERROR = 'Não consegui verificar seu acesso. Confira a internet e tente de novo.';

/** RF-AUTH-1/2/3/5 */
@Component({
  selector: 'app-sign-in',
  templateUrl: './sign-in.page.html',
  host: { class: 'wrap' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInPage {
  private readonly auth = inject(AuthService);
  private readonly authorization = inject(AuthorizationService);
  private readonly router = inject(Router);

  private readonly signInFailed = signal(false);
  protected readonly error = computed(() =>
    this.signInFailed() ? SIGN_IN_ERROR : this.authorization.lastError() ? CHECK_ERROR : '',
  );

  protected async signIn(): Promise<void> {
    this.signInFailed.set(false);
    try {
      if (await this.auth.signInWithGoogle()) await this.router.navigateByUrl(HOME_PATH);
    } catch {
      this.signInFailed.set(true);
    }
  }
}
