import { AppEnvironment } from './environment.model';
import { firebaseConfig } from './firebase.config';

export const environment: AppEnvironment = {
  firebase: { ...firebaseConfig, authDomain: 'entregas-particulares.firebaseapp.com' },
  // Local development never touches production data: Auth (9099) and Firestore (8080) emulators.
  useEmulators: true,
};
