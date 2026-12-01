import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  CustomerGroup,
  Delivery,
  PAYMENT_METHODS,
  PRICE_PER_PACKAGE,
  PaymentMethod,
} from '../../../../core/deliveries';
import { BottomSheetComponent } from '../../../../shared/components/bottom-sheet/bottom-sheet.component';
import { ConfirmButtonComponent } from '../../../../shared/components/confirm-button/confirm-button.component';
import { BrlPipe } from '../../../../shared/pipes/brl.pipe';
import { DayMonthPipe } from '../../../../shared/pipes/day-month.pipe';
import { PackagesPipe } from '../../../../shared/pipes/packages.pipe';
import { PAYMENT_LABELS } from '../../../../shared/utils/payment-labels';

/** RF-PCK-7: pickup panel for the group captured when the card was tapped. */
@Component({
  selector: 'app-pickup-sheet',
  imports: [BottomSheetComponent, ConfirmButtonComponent, BrlPipe, DayMonthPipe, PackagesPipe],
  templateUrl: './pickup-sheet.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PickupSheetComponent {
  readonly group = input.required<CustomerGroup>();
  readonly paid = output<PaymentMethod>();
  readonly removed = output<Delivery>();
  readonly cancelled = output<void>();

  protected readonly methods = PAYMENT_METHODS;
  protected readonly labels = PAYMENT_LABELS;
  protected readonly items = computed(() =>
    [...this.group().items].sort((a, b) => a.arrivalDate.localeCompare(b.arrivalDate)),
  );
  protected readonly total = computed(() => this.group().quantity * PRICE_PER_PACKAGE);
}
