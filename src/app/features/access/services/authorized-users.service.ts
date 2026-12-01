import { Injectable, inject } from '@angular/core';
import { Firestore } from '@angular/fire/firestore';
import { Unsubscribe, collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { AUTHORIZED_USERS_COLLECTION, AuthorizedUser } from '../../../core/auth';

/** RF-ACC: reads and writes the `authorizedUsers` list. */
@Injectable({ providedIn: 'root' })
export class AuthorizedUsersService {
  private readonly firestore = inject(Firestore);

  /** RF-ACC-2: realtime list of emails, alphabetical. */
  watchEmails(onChange: (emails: string[]) => void, onError: (error: unknown) => void): Unsubscribe {
    return onSnapshot(
      collection(this.firestore, AUTHORIZED_USERS_COLLECTION),
      (snapshot) => onChange(snapshot.docs.map((d) => d.id).sort()),
      onError,
    );
  }

  /** RF-ACC-4: `email` must already be normalized (trim + lowercase). */
  async add(email: string): Promise<void> {
    const user: AuthorizedUser = { email, createdAt: Date.now() };
    await setDoc(doc(this.firestore, AUTHORIZED_USERS_COLLECTION, email), user);
  }

  /** RF-ACC-5 */
  async remove(email: string): Promise<void> {
    await deleteDoc(doc(this.firestore, AUTHORIZED_USERS_COLLECTION, email));
  }
}

/** RF-ACC-4: "algo@algo.algo". */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
