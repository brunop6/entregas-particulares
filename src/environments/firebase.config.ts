import { AppEnvironment } from './environment.model';

/**
 * Web SDK config shared by both environments. It lives outside `environment.ts` because that file is
 * replaced by `environment.development.ts` in development, so the latter cannot import from it.
 */
export const firebaseConfig: AppEnvironment['firebase'] = {
  apiKey: 'AIzaSyDfu8n-l6y_W_JIICJFoTsWouKxXon2MKk',
  // Hosting domain that serves the app, so the Google sign-in handler is same-origin (Safari/iOS storage partitioning).
  authDomain: 'entregas-particulares.web.app',
  projectId: 'entregas-particulares',
  storageBucket: 'entregas-particulares.firebasestorage.app',
  messagingSenderId: '591477770069',
  appId: '1:591477770069:web:ce0fb401ec275a672c11dc',
};
