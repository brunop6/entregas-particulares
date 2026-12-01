import { Injectable, inject, signal } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { AuthError, GoogleAuthProvider, User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';

/** Popup closed or replaced by the user: RF-AUTH-3 shows nothing in these cases. */
const USER_CANCELLED_CODES = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly userSignal = signal<User | null>(null);
  readonly user = this.userSignal.asReadonly();
  private readonly signOutCleanups = new Set<() => void>();

  constructor() {
    onAuthStateChanged(this.auth, (user) => this.userSignal.set(user));
  }

  /** Resolves with the restored session (RF-AUTH-9) once Firebase Auth has initialized. */
  async currentUser(): Promise<User | null> {
    await this.auth.authStateReady();
    return this.auth.currentUser;
  }

  /** RF-AUTH-2. Resolves `false` when the user closed the popup. */
  async signInWithGoogle(): Promise<boolean> {
    try {
      await signInWithPopup(this.auth, new GoogleAuthProvider());
      return true;
    } catch (error) {
      if (USER_CANCELLED_CODES.includes((error as AuthError).code)) return false;
      throw error;
    }
  }

  /** Registers state that must be discarded on "Sair" (RF-AUTH-8). Returns an unregister function. */
  onSignOut(cleanup: () => void): () => void {
    this.signOutCleanups.add(cleanup);
    return () => this.signOutCleanups.delete(cleanup);
  }

  /** RF-AUTH-8: stops listeners and clears in-memory state before ending the session. */
  async signOut(): Promise<void> {
    this.signOutCleanups.forEach((cleanup) => cleanup());
    await signOut(this.auth);
  }
}

export function normalizeEmail(email: string | null | undefined): string {
  return (email ?? '').trim().toLowerCase();
}
