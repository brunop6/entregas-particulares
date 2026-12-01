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
import { ReactiveFormsModule } from '@angular/forms';
import {
  DeliveriesService,
  Delivery,
  DeliveryWriterService,
  buildNewDelivery,
  today,
} from '../../../../core/deliveries';
import { ARRIVAL_PATH, StatusService, TabFocusService, ToastService } from '../../../../core/ui';
import { packagesLabel } from '../../../../shared/utils/format';
import { TodayListComponent } from '../../components/today-list/today-list.component';
import { ArrivalFormStateService } from '../../services/arrival-form-state.service';

/** RF-ARR: "Chegou" tab. */
@Component({
  selector: 'app-arrival',
  imports: [ReactiveFormsModule, TodayListComponent],
  templateUrl: './arrival.page.html',
  styleUrl: './arrival.page.scss',
  host: { class: 'tab-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArrivalPage {
  private readonly deliveries = inject(DeliveriesService);
  private readonly writer = inject(DeliveryWriterService);
  private readonly toast = inject(ToastService);
  private readonly status = inject(StatusService);
  private readonly tabFocus = inject(TabFocusService);
  private readonly injector = inject(Injector);
  protected readonly state = inject(ArrivalFormStateService);

  private readonly nameInput = viewChild.required<ElementRef<HTMLInputElement>>('nameInput');
  protected readonly saving = signal(false);

  /** RF-ARR-4: distinct names by customer key (first seen), default string sort as in the artifact. */
  protected readonly knownNames = computed(() => {
    const seen = new Map<string, string>();
    for (const d of this.deliveries.deliveries()) if (!seen.has(d.customerKey)) seen.set(d.customerKey, d.customerName);
    return [...seen.values()].sort();
  });

  /** RF-ARR-7 */
  protected readonly todayDeliveries = computed(() => {
    const day = today();
    return this.deliveries
      .deliveries()
      .filter((d) => d.createdDate === day)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  });

  constructor() {
    // RF-SHELL-6: focus the name field when the "Chegou" tab is tapped.
    effect(() => {
      if (this.tabFocus.request()?.path !== ARRIVAL_PATH) return;
      untracked(() => this.tabFocus.consume());
      this.focusName();
    });
  }

  /** RF-ARR-5/6 */
  protected async save(): Promise<void> {
    const { name, arrivalDate } = this.state.form.getRawValue();
    const quantity = this.state.quantity();
    const delivery = buildNewDelivery(name, quantity, arrivalDate);
    if (!delivery) return;
    this.saving.set(true);
    try {
      await this.writer.register(delivery);
      this.toast.show(`${packagesLabel(quantity)} de ${delivery.customerName} guardado${quantity > 1 ? 's' : ''}`);
      this.state.form.controls.name.setValue('');
      this.state.setQuantity(1);
      this.focusName();
    } catch (error) {
      this.status.showWriteError(error);
    }
    this.saving.set(false);
  }

  /** RF-DEL */
  protected async remove(delivery: Delivery): Promise<void> {
    try {
      await this.writer.remove(delivery.id);
      this.toast.show('Lançamento apagado');
    } catch (error) {
      this.status.showWriteError(error);
    }
  }

  private focusName(): void {
    afterNextRender(() => this.nameInput().nativeElement.focus(), { injector: this.injector });
  }
}
