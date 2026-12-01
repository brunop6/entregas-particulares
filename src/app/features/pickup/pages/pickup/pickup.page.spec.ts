import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../../../core/auth';
import { CustomerGroup, DeliveriesService, DeliveryWriterService } from '../../../../core/deliveries';
import { StatusService, TabFocusService, ToastService } from '../../../../core/ui';
import { PickupStateService } from '../../services/pickup-state.service';
import { PickupPage } from './pickup.page';

const g = (customerKey: string, oldestArrivalDate: string, quantity: number): CustomerGroup => ({
  customerKey,
  customerName: customerKey,
  quantity,
  items: [],
  oldestArrivalDate,
});

describe('PickupPage sort selector', () => {
  function setup(groups: CustomerGroup[]) {
    TestBed.configureTestingModule({
      providers: [
        { provide: DeliveriesService, useValue: { loaded: () => true, groups: () => groups } },
        { provide: DeliveryWriterService, useValue: {} },
        { provide: ToastService, useValue: {} },
        { provide: StatusService, useValue: {} },
        { provide: TabFocusService, useValue: { request: () => null, consume: () => undefined } },
        { provide: AuthService, useValue: { onSignOut: () => undefined } },
      ],
    });
    const fixture = TestBed.createComponent(PickupPage);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    return {
      fixture,
      buttons: () => [...element.querySelectorAll<HTMLButtonElement>('.sort-btn')],
      names: () => [...element.querySelectorAll('.customer strong')].map((el) => el.firstChild?.textContent?.trim()),
      state: TestBed.inject(PickupStateService),
    };
  }

  const groups = [g('BETO', '2026-11-20', 1), g('ANA', '2026-11-25', 5), g('CAIO', '2026-11-01', 3)];

  it('RF-PCK-11/12: starts alphabetical ascending, with the two buttons', () => {
    const { buttons, names } = setup(groups);
    expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Ordem alfabética', 'A → Z']);
    expect(names()).toEqual(['ANA', 'BETO', 'CAIO']);
  });

  it('RF-PCK-11: tapping the direction button flips the order', () => {
    const { fixture, buttons, names } = setup(groups);
    buttons()[1].click();
    fixture.detectChanges();
    expect(buttons()[1].textContent?.trim()).toBe('Z → A');
    expect(names()).toEqual(['CAIO', 'BETO', 'ANA']);
  });

  it('RF-PCK-11: tapping the type button cycles the type and keeps the direction', () => {
    const { fixture, buttons, names } = setup(groups);
    buttons()[1].click();
    buttons()[0].click();
    fixture.detectChanges();
    expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Por data', 'Mais recentes']);
    expect(names()).toEqual(['ANA', 'BETO', 'CAIO']);

    buttons()[0].click();
    fixture.detectChanges();
    expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Por quantidade', 'Mais pacotes']);
    expect(names()).toEqual(['ANA', 'CAIO', 'BETO']);

    buttons()[0].click();
    fixture.detectChanges();
    expect(buttons()[0].textContent?.trim()).toBe('Ordem alfabética');
  });

  it('RF-PCK-11: the selector stays visible while searching', () => {
    const { fixture, buttons, state } = setup(groups);
    state.search.set('an');
    fixture.detectChanges();
    expect(buttons().length).toBe(2);
  });
});
