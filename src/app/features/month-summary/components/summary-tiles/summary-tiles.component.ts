import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { formatBrl } from '../../../../shared/utils/format';
import { PAYMENT_LABELS } from '../../../../shared/utils/payment-labels';
import { MonthTotals } from '../../models/month-summary.model';

const PLACEHOLDER = '–';

/** RF-MON-4 (tiles show "–" while an on-demand month loads, RN-C4.6). */
@Component({
  selector: 'app-summary-tiles',
  template: `
    <div class="tiles">
      @for (tile of tiles(); track tile.label) {
        <div class="tile">
          <span class="muted">{{ tile.label }}</span><b class="num">{{ tile.value }}</b>
        </div>
      }
    </div>
  `,
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryTilesComponent {
  readonly totals = input.required<MonthTotals>();
  readonly loading = input(false);

  protected readonly tiles = computed(() => {
    const t = this.totals();
    const show = (value: string | number) => (this.loading() ? PLACEHOLDER : String(value));
    return [
      { label: 'Pacotes que chegaram', value: show(t.arrived) },
      { label: 'Recebido no mês', value: show(formatBrl(t.received)) },
      { label: PAYMENT_LABELS.PIX.button, value: show(formatBrl(t.receivedBy.PIX)) },
      { label: PAYMENT_LABELS.CASH.button, value: show(formatBrl(t.receivedBy.CASH)) },
      { label: PAYMENT_LABELS.CARD.button, value: show(formatBrl(t.receivedBy.CARD)) },
      { label: 'Ainda guardados', value: show(t.stillStored) },
    ];
  });
}
