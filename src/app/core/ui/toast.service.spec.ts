import { TestBed } from '@angular/core/testing';
import { StatusService } from './status.service';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let toast: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    toast = TestBed.inject(ToastService);
  });

  afterEach(() => vi.useRealTimers());

  it('RF-SHELL-5: hides after 3.5 s without undo', () => {
    toast.show('a');
    vi.advanceTimersByTime(3499);
    expect(toast.current()?.message).toBe('a');
    vi.advanceTimersByTime(1);
    expect(toast.current()).toBeNull();
  });

  it('RF-SHELL-5: lasts 9 s with undo, and a new toast replaces the previous one', () => {
    toast.show('a', async () => undefined);
    vi.advanceTimersByTime(8000);
    toast.show('b');
    expect(toast.current()?.message).toBe('b');
    vi.advanceTimersByTime(3500);
    expect(toast.current()).toBeNull();
  });

  it('RF-SHELL-5: runUndo closes the toast and reports failures in the status banner', async () => {
    const status = TestBed.inject(StatusService);
    toast.show('a', () => Promise.reject({ code: 'permission-denied' }));
    toast.runUndo();
    expect(toast.current()).toBeNull();
    await vi.runAllTimersAsync();
    expect(status.message()).toContain('não tem permissão para gravar');
  });
});
