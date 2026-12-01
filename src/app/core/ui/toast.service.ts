import { Injectable, inject, signal } from '@angular/core';
import { StatusService } from './status.service';

export interface Toast {
  id: number;
  message: string;
  undo?: () => Promise<void>;
}

const TOAST_MS = 3500;
const TOAST_WITH_UNDO_MS = 9000;

/** RF-SHELL-5: a new toast replaces the previous one; 3.5 s, or 9 s when it has "Desfazer". */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly status = inject(StatusService);
  private readonly currentSignal = signal<Toast | null>(null);
  readonly current = this.currentSignal.asReadonly();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private nextId = 1;

  show(message: string, undo?: () => Promise<void>): void {
    clearTimeout(this.timer);
    this.currentSignal.set({ id: this.nextId++, message, undo });
    this.timer = setTimeout(() => this.currentSignal.set(null), undo ? TOAST_WITH_UNDO_MS : TOAST_MS);
  }

  dismiss(): void {
    clearTimeout(this.timer);
    this.currentSignal.set(null);
  }

  /** Closes the toast and runs its undo action; failures go to the status banner (RF-ERR). */
  runUndo(): void {
    const undo = this.currentSignal()?.undo;
    this.dismiss();
    undo?.().catch((error: unknown) => this.status.showWriteError(error));
  }
}
