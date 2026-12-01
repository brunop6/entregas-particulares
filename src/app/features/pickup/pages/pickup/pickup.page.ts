import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  CustomerGroup,
  DeliveriesService,
  Delivery,
  DeliveryWriterService,
  PRICE_PER_PACKAGE,
  PaymentMethod,
  toCustomerKey,
} from '../../../../core/deliveries';
import { PICKUP_PATH, StatusService, TabFocusService, ToastService } from '../../../../core/ui';
import { formatBrl } from '../../../../shared/utils/format';
import { PAYMENT_LABELS } from '../../../../shared/utils/payment-labels';
import { CustomerCardComponent } from '../../components/customer-card/customer-card.component';
import { PickupSheetComponent } from '../../components/pickup-sheet/pickup-sheet.component';
import {
  filterAndSortGroups,
  nextSortType,
  sortDirectionLabel,
  sortTypeLabel,
  toggleSortDirection,
} from '../../models/pickup.model';
import { PickupStateService } from '../../services/pickup-state.service';

/** RF-PCK: "Retirar" tab. */
@Component({
  selector: 'app-pickup',
  imports: [CustomerCardComponent, PickupSheetComponent],
  templateUrl: './pickup.page.html',
  host: { class: 'tab-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PickupPage {
  private readonly deliveries = inject(DeliveriesService);
  private readonly writer = inject(DeliveryWriterService);
  private readonly toast = inject(ToastService);
  private readonly status = inject(StatusService);
  private readonly tabFocus = inject(TabFocusService);
  private readonly injector = inject(Injector);
  protected readonly state = inject(PickupStateService);

  private readonly searchInput = viewChild.required<ElementRef<HTMLInputElement>>('searchInput');

  protected readonly loaded = this.deliveries.loaded;
  /** RF-PCK-2: the query is the customer key of the search text. */
  protected readonly query = computed(() => toCustomerKey(this.state.search()));
  /** RF-PCK-2/3 */
  protected readonly visibleGroups = computed(() =>
    filterAndSortGroups(this.deliveries.groups(), this.query(), this.state.sort()),
  );
  /** RF-PCK-11 */
  protected readonly typeLabel = computed(() => sortTypeLabel(this.state.sort()));
  protected readonly directionLabel = computed(() => sortDirectionLabel(this.state.sort()));
  /** RF-PCK-6: group captured when the card was tapped. */
  protected readonly selectedGroup = signal<CustomerGroup | null>(null);

  constructor() {
    // RF-SHELL-6: focus the search when the "Retirar" tab is tapped.
    effect(() => {
      if (this.tabFocus.request()?.path !== PICKUP_PATH) return;
      untracked(() => this.tabFocus.consume());
      afterNextRender(() => this.searchInput().nativeElement.focus(), { injector: this.injector });
    });
  }

  protected onSearch(event: Event): void {
    this.state.search.set((event.target as HTMLInputElement).value);
  }

  /** RF-PCK-11 */
  protected nextType(): void {
    this.state.sort.update(nextSortType);
  }

  /** RF-PCK-11 */
  protected toggleDirection(): void {
    this.state.sort.update(toggleSortDirection);
  }

  protected open(group: CustomerGroup): void {
    this.selectedGroup.set(group);
  }

  protected close(): void {
    this.selectedGroup.set(null);
  }

  /** RF-PCK-8/9/10 */
  protected async pay(method: PaymentMethod): Promise<void> {
    const group = this.selectedGroup();
    if (!group) return;
    this.close();
    try {
      const ids = await this.writer.pickUp(group.items, method);
      this.state.search.set('');
      const amount = formatBrl(group.quantity * PRICE_PER_PACKAGE);
      this.toast.show(`${group.customerName} retirou · ${amount} no ${PAYMENT_LABELS[method].toast}`, async () => {
        await this.writer.undoPickUp(ids);
        this.toast.show('Retirada desfeita');
      });
    } catch (error) {
      this.status.showWriteError(error);
    }
  }

  /** RF-DEL / RF-PCK-7: closes the panel when the delete succeeds. */
  protected async remove(delivery: Delivery): Promise<void> {
    try {
      await this.writer.remove(delivery.id);
      this.toast.show('Lançamento apagado');
      this.close();
    } catch (error) {
      this.status.showWriteError(error);
    }
  }
}
