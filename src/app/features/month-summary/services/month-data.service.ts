import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { Firestore } from '@angular/fire/firestore';
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { AuthService } from '../../../core/auth';
import {
  DELIVERIES_COLLECTION,
  DeliveriesService,
  DeliveryStore,
  EMPTY_STORE,
  monthOf,
  storeValues,
  today,
  watchDeliveries,
} from '../../../core/deliveries';
import { StatusService } from '../../../core/ui';
import { addMonths, availableMonths } from '../models/month-summary.model';

const MONTH_LOAD_ERROR = 'Não consegui buscar este mês. Confira a internet e escolha o mês de novo.';

/** RF-MON / RN-C4: selected month and its deliveries (main sync, or on-demand listeners for older months). */
@Injectable({ providedIn: 'root' })
export class MonthDataService {
  private readonly firestore = inject(Firestore);
  private readonly main = inject(DeliveriesService);
  private readonly status = inject(StatusService);

  /** RF-MON-1: starts at the current month; survives tab switches (RF-SHELL-7). */
  readonly selectedMonth = signal(monthOf(today()));
  private readonly oldestMonth = signal<string | null>(null);
  private oldestRequested = false;

  private readonly onDemandStore = signal<DeliveryStore>(EMPTY_STORE);
  private readonly onDemandSettled = signal(false);

  readonly months = computed(() => availableMonths(monthOf(today()), this.main.deliveries(), this.oldestMonth()));
  /** RF-MON-1: falls back to the newest month when the selection is not listed. */
  readonly month = computed(() => {
    const months = this.months();
    return months.includes(this.selectedMonth()) ? this.selectedMonth() : months[0];
  });
  /** RN-C4.4: months before the window are not covered by the main sync. */
  private readonly onDemand = computed(() => {
    const windowStart = this.main.windowStart();
    return windowStart !== null && this.month() < monthOf(windowStart);
  });
  readonly deliveries = computed(() => (this.onDemand() ? storeValues(this.onDemandStore()) : this.main.deliveries()));
  /** RN-C4.6 */
  readonly loading = computed(() => this.onDemand() && !this.onDemandSettled());

  constructor() {
    effect((onCleanup) => {
      if (!this.onDemand()) return;
      const month = this.month();
      untracked(() => {
        this.onDemandStore.set(EMPTY_STORE);
        this.onDemandSettled.set(false);
      });
      const deliveries = collection(this.firestore, DELIVERIES_COLLECTION);
      const start = `${month}-01`;
      const end = `${addMonths(month, 1)}-01`;
      const unsubscribe = watchDeliveries(
        {
          arrival: query(deliveries, where('arrivalDate', '>=', start), where('arrivalDate', '<', end)),
          pickup: query(deliveries, where('pickupDate', '>=', start), where('pickupDate', '<', end)),
        },
        {
          onChange: (store) => this.onDemandStore.set(store),
          onSynced: () => this.onDemandSettled.set(true),
          onError: () => {
            this.onDemandSettled.set(true);
            this.status.set(MONTH_LOAD_ERROR);
          },
        },
      );
      onCleanup(unsubscribe);
    });

    inject(AuthService).onSignOut(() => {
      this.selectedMonth.set(monthOf(today()));
      this.oldestMonth.set(null);
      this.oldestRequested = false;
    });
  }

  /** RN-C4.1: once per session, on the first visit to the tab. On failure the artifact rule stays (RN-C4.3). */
  async loadOldestMonth(): Promise<void> {
    if (this.oldestRequested) return;
    this.oldestRequested = true;
    const deliveries = collection(this.firestore, DELIVERIES_COLLECTION);
    try {
      const [byArrival, byPickup] = await Promise.all([
        getDocs(query(deliveries, orderBy('arrivalDate'), limit(1))),
        getDocs(query(deliveries, where('pickupDate', '>', ''), orderBy('pickupDate'), limit(1))),
      ]);
      const candidates = [
        byArrival.docs[0]?.get('arrivalDate') as string | undefined,
        byPickup.docs[0]?.get('pickupDate') as string | undefined,
      ].filter((date): date is string => typeof date === 'string' && date.length >= 7);
      if (candidates.length) this.oldestMonth.set(monthOf(candidates.sort()[0]));
    } catch {
      // RN-C4.3: keep the artifact rule; the query is not retried in this session.
    }
  }
}
