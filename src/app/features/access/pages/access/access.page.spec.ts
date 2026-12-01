import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../../../core/auth';
import { AuthorizedUsersService } from '../../services/authorized-users.service';
import { AccessPage } from './access.page';

describe('AccessPage', () => {
  it('RF-ACC-4: submitting the form adds the normalized email', () => {
    const added: string[] = [];
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthorizedUsersService,
          useValue: {
            watchEmails: () => () => undefined,
            add: async (email: string) => void added.push(email),
          },
        },
        { provide: AuthService, useValue: { user: () => null } },
      ],
    });
    const fixture = TestBed.createComponent(AccessPage);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const input = element.querySelector('input')!;
    input.value = '  New.User@Example.com ';
    input.dispatchEvent(new Event('input'));

    const submit = new Event('submit', { cancelable: true });
    element.querySelector('form')!.dispatchEvent(submit);

    expect(added).toEqual(['new.user@example.com']);
    // The native submit (which reloads the page) must be cancelled.
    expect(submit.defaultPrevented).toBe(true);
  });
});
