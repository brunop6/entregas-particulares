import { readFileSync } from 'node:fs';
import { RulesTestEnvironment, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';

export const PROJECT_ID = 'entregas-particulares';
export const AUTHORIZED = 'ana@example.com';
export const OTHER_AUTHORIZED = 'bia@example.com';
export const STRANGER = 'zeca@example.com';

export function createEnv(): Promise<RulesTestEnvironment> {
  return initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
}

/** Firestore of a signed-in Google user. */
export function dbAs(env: RulesTestEnvironment, email: string, emailVerified = true) {
  return env.authenticatedContext(email, { email, email_verified: emailVerified }).firestore();
}

export async function seedAuthorized(env: RulesTestEnvironment, ...emails: string[]): Promise<void> {
  await env.withSecurityRulesDisabled(async (context) => {
    for (const email of emails) {
      await setDoc(doc(context.firestore(), 'authorizedUsers', email), { email, createdAt: 1 });
    }
  });
}

export const newDelivery = (over: Record<string, unknown> = {}) => ({
  customerName: 'JOSÉ',
  customerKey: 'JOSE',
  quantity: 2,
  arrivalDate: '2026-11-30',
  status: 'in_stock',
  pickupDate: null,
  amountPaid: null,
  paymentMethod: null,
  createdDate: '2026-11-30',
  createdAt: 1764500000000,
  ...over,
});
