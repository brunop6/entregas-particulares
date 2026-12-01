import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Delivery } from '../../../../core/deliveries';
import { ConfirmButtonComponent } from '../../../../shared/components/confirm-button/confirm-button.component';
import { PackagesPipe } from '../../../../shared/pipes/packages.pipe';

/** RF-ARR-7: "Guardados hoje". */
@Component({
  selector: 'app-today-list',
  imports: [ConfirmButtonComponent, PackagesPipe],
  template: `
    <ul class="plain-list">
      @for (delivery of deliveries(); track delivery.id) {
        <li>
          <span>{{ delivery.customerName }}</span>
          <span class="row">
            <span class="num">{{ delivery.quantity | packages }}</span>
            @if (delivery.status === 'in_stock') {
              <app-confirm-button (confirmed)="removed.emit(delivery)" />
            }
          </span>
        </li>
      } @empty {
        <li class="muted">Nada guardado hoje ainda.</li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodayListComponent {
  readonly deliveries = input.required<Delivery[]>();
  readonly removed = output<Delivery>();
}
