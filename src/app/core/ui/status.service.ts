import { Injectable, signal } from '@angular/core';
import { toWriteErrorMessage } from './write-error';

/** RF-SHELL-4: banner shown below the header; empty string hides it. */
@Injectable({ providedIn: 'root' })
export class StatusService {
  private readonly messageSignal = signal('');
  readonly message = this.messageSignal.asReadonly();

  set(message: string): void {
    this.messageSignal.set(message);
  }

  clear(): void {
    this.messageSignal.set('');
  }

  showWriteError(error: unknown): void {
    this.messageSignal.set(toWriteErrorMessage(error));
  }
}
