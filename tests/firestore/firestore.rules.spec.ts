import { RulesTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { AUTHORIZED, OTHER_AUTHORIZED, STRANGER, createEnv, dbAs, newDelivery, seedAuthorized } from './setup';

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await createEnv();
});
afterAll(async () => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await seedAuthorized(env, AUTHORIZED, OTHER_AUTHORIZED);
});

async function seedDelivery(id: string, data = newDelivery()): Promise<void> {
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'deliveries', id), data);
  });
}

describe('authorizedUsers (RNF-SEC-3)', () => {
  it('RF-AUTH-4: a signed-in user reads only their own doc, even without access', async () => {
    await assertSucceeds(getDoc(doc(dbAs(env, STRANGER), 'authorizedUsers', STRANGER)));
    await assertFails(getDoc(doc(dbAs(env, STRANGER), 'authorizedUsers', AUTHORIZED)));
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'authorizedUsers', AUTHORIZED)));
  });

  it('RF-ACC-2: only authorized users list the collection', async () => {
    await assertSucceeds(getDocs(collection(dbAs(env, AUTHORIZED), 'authorizedUsers')));
    await assertFails(getDocs(collection(dbAs(env, STRANGER), 'authorizedUsers')));
  });

  it('RNF-SEC-1: an unverified email is not authorized', async () => {
    await assertFails(getDocs(collection(dbAs(env, AUTHORIZED, false), 'authorizedUsers')));
  });

  it('RF-ACC-4: authorized users add a lowercase email with exactly email + createdAt', async () => {
    const db = dbAs(env, AUTHORIZED);
    await assertSucceeds(setDoc(doc(db, 'authorizedUsers', 'novo@example.com'), { email: 'novo@example.com', createdAt: 2 }));
    await assertFails(setDoc(doc(db, 'authorizedUsers', 'Maiusc@example.com'), { email: 'Maiusc@example.com', createdAt: 2 }));
    await assertFails(setDoc(doc(db, 'authorizedUsers', 'x@example.com'), { email: 'y@example.com', createdAt: 2 }));
    await assertFails(setDoc(doc(db, 'authorizedUsers', 'x@example.com'), { email: 'x@example.com', createdAt: 2, role: 'admin' }));
    await assertFails(setDoc(doc(db, 'authorizedUsers', 'x@example.com'), { email: 'x@example.com', createdAt: '2' }));
    await assertFails(setDoc(doc(db, 'authorizedUsers', 'sem-arroba'), { email: 'sem-arroba', createdAt: 2 }));
  });

  it('RF-ACC-4: users without access cannot add themselves', async () => {
    await assertFails(setDoc(doc(dbAs(env, STRANGER), 'authorizedUsers', STRANGER), { email: STRANGER, createdAt: 2 }));
  });

  it('RF-ACC-5/6: removes others but never the own email; no updates', async () => {
    const db = dbAs(env, AUTHORIZED);
    await assertFails(deleteDoc(doc(db, 'authorizedUsers', AUTHORIZED)));
    await assertSucceeds(deleteDoc(doc(db, 'authorizedUsers', OTHER_AUTHORIZED)));
    await assertFails(updateDoc(doc(db, 'authorizedUsers', AUTHORIZED), { createdAt: 3 }));
  });
});

describe('deliveries (RNF-SEC-1/2)', () => {
  it('RNF-SEC-1: only authorized users read', async () => {
    await seedDelivery('d1');
    await assertSucceeds(getDoc(doc(dbAs(env, AUTHORIZED), 'deliveries', 'd1')));
    await assertFails(getDoc(doc(dbAs(env, STRANGER), 'deliveries', 'd1')));
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'deliveries', 'd1')));
  });

  it('allows every query the app runs (RF-SYNC-3, RN-C4)', async () => {
    const deliveries = collection(dbAs(env, AUTHORIZED), 'deliveries');
    await assertSucceeds(getDocs(query(deliveries, where('arrivalDate', '>=', '2026-09-01'))));
    await assertSucceeds(getDocs(query(deliveries, where('status', '==', 'in_stock'))));
    await assertSucceeds(getDocs(query(deliveries, where('pickupDate', '>=', '2026-09-01'))));
    await assertSucceeds(
      getDocs(query(deliveries, where('arrivalDate', '>=', '2026-01-01'), where('arrivalDate', '<', '2026-02-01'))),
    );
    await assertSucceeds(getDocs(query(deliveries, orderBy('arrivalDate'), limit(1))));
    await assertSucceeds(getDocs(query(deliveries, where('pickupDate', '>', ''), orderBy('pickupDate'), limit(1))));
  });

  it('RF-ARR-5: creates only a valid in-stock delivery', async () => {
    const deliveries = collection(dbAs(env, AUTHORIZED), 'deliveries');
    await assertSucceeds(setDoc(doc(deliveries, 'ok'), newDelivery()));
    await assertFails(setDoc(doc(deliveries, 'a'), newDelivery({ status: 'picked_up' })));
    await assertFails(setDoc(doc(deliveries, 'b'), newDelivery({ quantity: 0 })));
    await assertFails(setDoc(doc(deliveries, 'c'), newDelivery({ quantity: 51 })));
    await assertFails(setDoc(doc(deliveries, 'd'), newDelivery({ quantity: 1.5 })));
    await assertFails(setDoc(doc(deliveries, 'e'), newDelivery({ arrivalDate: '30/11/2026' })));
    await assertFails(setDoc(doc(deliveries, 'f'), newDelivery({ customerName: '' })));
    await assertFails(setDoc(doc(deliveries, 'g'), newDelivery({ customerName: 'X'.repeat(201) })));
    await assertFails(setDoc(doc(deliveries, 'h'), newDelivery({ extra: true })));
    await assertFails(setDoc(doc(deliveries, 'i'), newDelivery({ amountPaid: 2 })));
    const { createdAt: _omitted, ...missing } = newDelivery();
    await assertFails(setDoc(doc(deliveries, 'j'), missing));
    await assertFails(setDoc(doc(collection(dbAs(env, STRANGER), 'deliveries'), 'k'), newDelivery()));
  });

  it('RNF-SEC-2: arrivalDate and createdDate must exist in the calendar', async () => {
    const deliveries = collection(dbAs(env, AUTHORIZED), 'deliveries');
    const valid = [
      '2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30', '2026-05-31', '2026-06-30', '2026-07-31',
      '2026-08-31', '2026-09-30', '2026-10-31', '2026-11-30', '2026-12-31',
      '2024-02-29', '2028-02-29', '2000-02-29', '1999-01-01', '2099-12-31',
    ];
    const invalid = [
      '2026-02-29', '2026-02-30', '2026-02-31', '1900-02-29', '2100-02-29',
      '2026-04-31', '2026-06-31', '2026-09-31', '2026-11-31',
      '2026-01-32', '2026-00-10', '2026-13-01', '2026-01-00', '2026-1-05', '2026-01-05x', '',
    ];
    for (const date of valid) {
      await assertSucceeds(setDoc(doc(deliveries, `ok-${date}`), newDelivery({ arrivalDate: date, createdDate: date })));
    }
    for (const [index, date] of invalid.entries()) {
      await assertFails(setDoc(doc(deliveries, `a-${index}`), newDelivery({ arrivalDate: date })));
      await assertFails(setDoc(doc(deliveries, `c-${index}`), newDelivery({ createdDate: date })));
    }
  });

  it('RNF-SEC-2: pickupDate must exist in the calendar', async () => {
    await seedDelivery('d1');
    const ref = doc(dbAs(env, AUTHORIZED), 'deliveries', 'd1');
    const pickup = { status: 'picked_up', amountPaid: 4, paymentMethod: 'PIX' };
    await assertFails(updateDoc(ref, { ...pickup, pickupDate: '2026-02-31' }));
    await assertFails(updateDoc(ref, { ...pickup, pickupDate: '2026-11-31' }));
    await assertSucceeds(updateDoc(ref, { ...pickup, pickupDate: '2028-02-29' }));
  });

  it('RF-PCK-8: pick up changes only the four pickup fields', async () => {
    await seedDelivery('d1');
    const ref = doc(dbAs(env, AUTHORIZED), 'deliveries', 'd1');
    const pickup = { status: 'picked_up', pickupDate: '2026-11-30', amountPaid: 4, paymentMethod: 'PIX' };
    await assertFails(updateDoc(ref, { ...pickup, paymentMethod: 'CHEQUE' }));
    await assertFails(updateDoc(ref, { ...pickup, amountPaid: -1 }));
    await assertFails(updateDoc(ref, { ...pickup, pickupDate: null }));
    await assertFails(updateDoc(ref, { ...pickup, quantity: 9 }));
    await assertFails(updateDoc(ref, { ...pickup, customerName: 'OUTRO' }));
    await assertSucceeds(updateDoc(ref, pickup));
  });

  it('RF-PCK-10: undo clears the pickup fields; no other transition is allowed', async () => {
    await seedDelivery('d1', newDelivery({ status: 'picked_up', pickupDate: '2026-11-30', amountPaid: 4, paymentMethod: 'CASH' }));
    const ref = doc(dbAs(env, AUTHORIZED), 'deliveries', 'd1');
    await assertFails(updateDoc(ref, { amountPaid: 100 }));
    await assertFails(updateDoc(ref, { status: 'in_stock', pickupDate: null, amountPaid: 4, paymentMethod: null }));
    await assertSucceeds(updateDoc(ref, { status: 'in_stock', pickupDate: null, amountPaid: null, paymentMethod: null }));
    await assertFails(updateDoc(ref, { quantity: 3 }));
  });

  it('RN-C2: a batch with one invalid update writes nothing', async () => {
    await seedDelivery('d1');
    await seedDelivery('d2', newDelivery({ status: 'picked_up', pickupDate: '2026-11-29', amountPaid: 4, paymentMethod: 'PIX' }));
    const db = dbAs(env, AUTHORIZED);
    const batch = writeBatch(db);
    const pickup = { status: 'picked_up', pickupDate: '2026-11-30', amountPaid: 4, paymentMethod: 'CARD' };
    batch.update(doc(db, 'deliveries', 'd1'), pickup);
    batch.update(doc(db, 'deliveries', 'd2'), pickup);
    await assertFails(batch.commit());
    const d1 = await getDoc(doc(db, 'deliveries', 'd1'));
    expect(d1.get('status')).toBe('in_stock');
  });

  it('RF-DEL-1: deletes only in-stock deliveries', async () => {
    await seedDelivery('d1');
    await seedDelivery('d2', newDelivery({ status: 'picked_up', pickupDate: '2026-11-30', amountPaid: 4, paymentMethod: 'PIX' }));
    const db = dbAs(env, AUTHORIZED);
    await assertSucceeds(deleteDoc(doc(db, 'deliveries', 'd1')));
    await assertFails(deleteDoc(doc(db, 'deliveries', 'd2')));
    await seedDelivery('d3');
    await assertFails(deleteDoc(doc(dbAs(env, STRANGER), 'deliveries', 'd3')));
  });

  it('denies every other path', async () => {
    await assertFails(setDoc(doc(dbAs(env, AUTHORIZED), 'other', 'x'), { a: 1 }));
  });
});
