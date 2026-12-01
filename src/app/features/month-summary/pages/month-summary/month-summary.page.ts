import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ToastService } from '../../../../core/ui';
import { monthLabel, monthName } from '../../../../shared/utils/format';
import { MonthTableComponent } from '../../components/month-table/month-table.component';
import { SummaryTilesComponent } from '../../components/summary-tiles/summary-tiles.component';
import { monthRows, monthTotals } from '../../models/month-summary.model';
import { MonthDataService } from '../../services/month-data.service';
import { SpreadsheetService } from '../../services/spreadsheet.service';

/** RF-MON: "Mês" tab. */
@Component({
  selector: 'app-month-summary',
  imports: [SummaryTilesComponent, MonthTableComponent],
  templateUrl: './month-summary.page.html',
  styleUrl: './month-summary.page.scss',
  host: { class: 'tab-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonthSummaryPage {
  private readonly spreadsheet = inject(SpreadsheetService);
  private readonly toast = inject(ToastService);
  protected readonly data = inject(MonthDataService);

  protected readonly monthOptions = computed(() =>
    this.data.months().map((month) => ({ value: month, label: monthLabel(month) })),
  );
  /** RF-MON-3 */
  protected readonly title = computed(() => `Resumo de ${monthName(this.data.month())}`);
  protected readonly rows = computed(() => monthRows(this.data.deliveries(), this.data.month()));
  protected readonly totals = computed(() => monthTotals(this.data.deliveries(), this.data.month()));

  constructor() {
    void this.data.loadOldestMonth();
  }

  protected onMonthChange(event: Event): void {
    this.data.selectedMonth.set((event.target as HTMLSelectElement).value);
  }

  /** RF-XLS-4 */
  protected async download(): Promise<void> {
    try {
      await this.spreadsheet.download(this.data.month(), this.rows());
    } catch {
      this.toast.show('Não foi possível baixar a planilha agora.');
    }
  }
}
