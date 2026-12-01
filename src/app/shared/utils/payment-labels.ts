import { DeliveryStatus, PaymentMethod } from '../../core/deliveries';

/** UI labels of each payment method (02-design §2). */
export const PAYMENT_LABELS: Readonly<
  Record<PaymentMethod, { button: string; table: string; toast: string; spreadsheet: string }>
> = {
  PIX: { button: 'PIX', table: 'Pix', toast: 'PIX', spreadsheet: 'PIX' },
  CASH: { button: 'Dinheiro', table: 'Dinheiro', toast: 'dinheiro', spreadsheet: 'DINHEIRO' },
  CARD: { button: 'Cartão', table: 'Cartão', toast: 'cartão', spreadsheet: 'CARTÃO' },
};

export const SPREADSHEET_STATUS_LABELS: Readonly<Record<DeliveryStatus, string>> = {
  in_stock: 'NO ESTOQUE',
  picked_up: 'JÁ RETIRADO',
};
