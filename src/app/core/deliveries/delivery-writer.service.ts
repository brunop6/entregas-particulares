import { Injectable, inject } from '@angular/core';
import { Firestore } from '@angular/fire/firestore';
import { addDoc, collection, deleteDoc, doc, writeBatch } from 'firebase/firestore';
import { PRICE_PER_PACKAGE } from './delivery.config';
import { today } from './delivery-domain';
import { DELIVERIES_COLLECTION, Delivery, NewDelivery, PaymentMethod } from './delivery.interface';

/** Writes to `deliveries`. The UI is refreshed by the listeners, never by these calls (RF-SYNC-7). */
@Injectable({ providedIn: 'root' })
export class DeliveryWriterService {
  private readonly firestore = inject(Firestore);

  /** RF-ARR-5 */
  async register(delivery: NewDelivery): Promise<void> {
    await addDoc(collection(this.firestore, DELIVERIES_COLLECTION), delivery);
  }

  /** RF-DEL-1 */
  async remove(id: string): Promise<void> {
    await deleteDoc(doc(this.firestore, DELIVERIES_COLLECTION, id));
  }

  /** RF-PCK-8 / RN-C2: one atomic batch for the whole group. Returns the updated ids for "Desfazer". */
  async pickUp(items: readonly Delivery[], method: PaymentMethod): Promise<string[]> {
    const pickupDate = today();
    const batch = writeBatch(this.firestore);
    for (const item of items) {
      batch.update(doc(this.firestore, DELIVERIES_COLLECTION, item.id), {
        status: 'picked_up',
        pickupDate,
        amountPaid: item.quantity * PRICE_PER_PACKAGE,
        paymentMethod: method,
      });
    }
    await batch.commit();
    return items.map((item) => item.id);
  }

  /** RF-PCK-10 / RN-C2 */
  async undoPickUp(ids: readonly string[]): Promise<void> {
    const batch = writeBatch(this.firestore);
    for (const id of ids) {
      batch.update(doc(this.firestore, DELIVERIES_COLLECTION, id), {
        status: 'in_stock',
        pickupDate: null,
        amountPaid: null,
        paymentMethod: null,
      });
    }
    await batch.commit();
  }
}
