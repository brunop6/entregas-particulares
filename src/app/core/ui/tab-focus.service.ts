import { Injectable, signal } from '@angular/core';

/**
 * RF-SHELL-6: the artifact focused the tab's main field only when the tab was tapped (not on first load).
 * The tab bar records the tap; the page consumes it and focuses its field.
 */
@Injectable({ providedIn: 'root' })
export class TabFocusService {
  private readonly requestSignal = signal<{ path: string; seq: number } | null>(null);
  readonly request = this.requestSignal.asReadonly();
  private seq = 0;

  requestFocus(path: string): void {
    this.requestSignal.set({ path, seq: ++this.seq });
  }

  consume(): void {
    this.requestSignal.set(null);
  }
}
