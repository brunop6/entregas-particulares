import { TestBed } from '@angular/core/testing';
import { ConfirmButtonComponent } from './confirm-button.component';

describe('ConfirmButtonComponent', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('RF-DEL-1: first tap arms for 4 s, second tap confirms', () => {
    const fixture = TestBed.createComponent(ConfirmButtonComponent);
    const confirmed = vi.fn();
    fixture.componentInstance.confirmed.subscribe(confirmed);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.textContent?.trim()).toBe('Apagar');

    button.click();
    fixture.detectChanges();
    expect(button.textContent?.trim()).toBe('Confirmar');
    expect(confirmed).not.toHaveBeenCalled();

    button.click();
    expect(confirmed).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(4000);
    fixture.detectChanges();
    expect(button.textContent?.trim()).toBe('Apagar');
  });

  it('RF-DEL-1: returns to idle after 4 s without a second tap', () => {
    const fixture = TestBed.createComponent(ConfirmButtonComponent);
    fixture.componentRef.setInput('label', 'Remover');
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();
    vi.advanceTimersByTime(4000);
    fixture.detectChanges();
    expect(button.textContent?.trim()).toBe('Remover');
  });
});
