import { Injectable, computed, inject, signal } from '@angular/core';
import { Firestore } from '@angular/fire/firestore';
import { Unsubscribe, collection, query, where } from 'firebase/firestore';
import { AuthService } from '../auth/auth.service';
import { StatusService } from '../ui/status.service';
import { computeWindowStart, groupByCustomer } from './delivery-domain';
import { DeliveryStore, EMPTY_STORE, storeValues } from './delivery-store';
import { watchDeliveries } from './delivery-watch';
import { DELIVERIES_COLLECTION } from './delivery.interface';

const SLOW_LOAD_MS = 10_000;
const SLOW_LOAD_MESSAGE = 'Ainda não consegui buscar os pacotes. Confira a internet.';
const LOAD_ERROR_MESSAGE = 'Não consegui buscar os pacotes agora. Feche e abra de novo daqui a pouco.';

/** RF-SYNC: realtime set of deliveries shared by every tab and the header. */
@Injectable({ providedIn: 'root' })
export class DeliveriesService {
  private readonly firestore = inject(Firestore);
  private readonly status = inject(StatusService);

  private readonly storeSignal = signal<DeliveryStore>(EMPTY_STORE);
  private readonly loadedSignal = signal(false);
  private readonly windowStartSignal = signal<string | null>(null);

  readonly loaded = this.loadedSignal.asReadonly();
  /** RF-SYNC-2: `YYYY-MM-DD`, computed when the sync starts. */
  readonly windowStart = this.windowStartSignal.asReadonly();
  readonly deliveries = computed(() => storeValues(this.storeSignal()));
  readonly inStock = computed(() => this.deliveries().filter((d) => d.status === 'in_stock'));
  readonly groups = computed(() => groupByCustomer(this.inStock()));
  readonly stockCount = computed(() => this.inStock().reduce((sum, d) => sum + d.quantity, 0));

  private unsubscribe: Unsubscribe | null = null;
  private slowTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(AuthService).onSignOut(() => this.stop());
  }

  /** RF-SYNC-1: starts the three listeners (A, B and C of RF-SYNC-3). */
  start(): void {
    if (this.unsubscribe) return;
    const windowStart = computeWindowStart();
    this.windowStartSignal.set(windowStart);
    const deliveries = collection(this.firestore, DELIVERIES_COLLECTION);

    this.slowTimer = setTimeout(() => {
      if (!this.loadedSignal()) this.status.set(SLOW_LOAD_MESSAGE);
    }, SLOW_LOAD_MS);

    this.unsubscribe = watchDeliveries(
      {
        arrival: query(deliveries, where('arrivalDate', '>=', windowStart)),
        inStock: query(deliveries, where('status', '==', 'in_stock')),
        pickup: query(deliveries, where('pickupDate', '>=', windowStart)), // RN-C1
      },
      {
        onChange: (store) => this.storeSignal.set(store),
        onSynced: () => {
          this.loadedSignal.set(true);
          clearTimeout(this.slowTimer);
          this.status.clear();
        },
        onError: () => {
          clearTimeout(this.slowTimer);
          this.loadedSignal.set(true);
          this.status.set(LOAD_ERROR_MESSAGE);
        },
      },
    );
  }

  /** RF-AUTH-8: stops the listeners and discards the data in memory. */
  stop(): void {
    this.unsubscribe?.();
    this.unsubscribe = null;
    clearTimeout(this.slowTimer);
    this.storeSignal.set(EMPTY_STORE);
    this.loadedSignal.set(false);
    this.windowStartSignal.set(null);
    this.status.clear();
  }
}
