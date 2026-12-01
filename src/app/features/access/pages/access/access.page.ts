import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AuthService, normalizeEmail } from '../../../../core/auth';
import { StatusService, ToastService } from '../../../../core/ui';
import { ConfirmButtonComponent } from '../../../../shared/components/confirm-button/confirm-button.component';
import { AuthorizedUsersService, isValidEmail } from '../../services/authorized-users.service';

const INVALID_EMAIL = 'Digite um e-mail válido.';
const DUPLICATE_EMAIL = 'Esse e-mail já tem acesso.';

/** RF-ACC: "Acessos" screen. */
@Component({
  selector: 'app-access',
  imports: [ReactiveFormsModule, ConfirmButtonComponent],
  templateUrl: './access.page.html',
  host: { class: 'tab-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessPage {
  private readonly users = inject(AuthorizedUsersService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly status = inject(StatusService);

  protected readonly form = new FormGroup({ email: new FormControl('', { nonNullable: true }) });
  protected readonly emails = signal<string[]>([]);
  protected readonly fieldError = signal('');
  /** RF-ACC-5: own email has no "Remover". */
  protected readonly ownEmail = computed(() => normalizeEmail(this.auth.user()?.email));

  constructor() {
    const unsubscribe = this.users.watchEmails(
      (emails) => this.emails.set(emails),
      () => this.emails.set([]),
    );
    inject(DestroyRef).onDestroy(unsubscribe);
  }

  /** RF-ACC-4: the message below the field disappears when the user types again. */
  protected onInput(): void {
    this.fieldError.set('');
  }

  /** RF-ACC-4 */
  protected async add(): Promise<void> {
    const email = normalizeEmail(this.form.controls.email.value);
    if (!isValidEmail(email)) {
      this.fieldError.set(INVALID_EMAIL);
      return;
    }
    if (this.emails().includes(email)) {
      this.fieldError.set(DUPLICATE_EMAIL);
      return;
    }
    try {
      await this.users.add(email);
      this.form.reset();
      this.toast.show(`Acesso liberado para ${email}`);
    } catch (error) {
      this.status.showWriteError(error);
    }
  }

  /** RF-ACC-5 */
  protected async remove(email: string): Promise<void> {
    try {
      await this.users.remove(email);
      this.toast.show(`Acesso removido de ${email}`);
    } catch (error) {
      this.status.showWriteError(error);
    }
  }
}
