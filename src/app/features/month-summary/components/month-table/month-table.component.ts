import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Delivery } from '../../../../core/deliveries';
import { DayMonthPipe } from '../../../../shared/pipes/day-month.pipe';
import { formatAmount } from '../../../../shared/utils/format';
import { PAYMENT_LABELS } from '../../../../shared/utils/payment-labels';

/** RF-MON-6 */
@Component({
  selector: 'app-month-table',
  imports: [DayMonthPipe],
  templateUrl: './month-table.component.html',
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonthTableComponent {
  readonly rows = input.required<Delivery[]>();
  readonly loading = input(false);
  protected readonly labels = PAYMENT_LABELS;
  protected readonly formatAmount = formatAmount;
}
