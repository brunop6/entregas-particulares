import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CustomerGroup, PRICE_PER_PACKAGE, STALE_AFTER_DAYS, daysSince } from '../../../../core/deliveries';
import { BrlPipe } from '../../../../shared/pipes/brl.pipe';
import { DayMonthPipe } from '../../../../shared/pipes/day-month.pipe';
import { daysAgoLabel } from '../../../../shared/utils/format';

/** RF-PCK-5 */
@Component({
  selector: 'app-customer-card',
  imports: [BrlPipe, DayMonthPipe],
  templateUrl: './customer-card.component.html',
  host: { style: 'display: block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerCardComponent {
  readonly group = input.required<CustomerGroup>();
  readonly selected = output<void>();

  private readonly days = computed(() => daysSince(this.group().oldestArrivalDate));
  protected readonly stale = computed(() => this.days() >= STALE_AFTER_DAYS);
  protected readonly daysLabel = computed(() => daysAgoLabel(this.days()));
  protected readonly price = computed(() => this.group().quantity * PRICE_PER_PACKAGE);
}
