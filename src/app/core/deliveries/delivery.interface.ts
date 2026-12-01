export const DELIVERIES_COLLECTION = 'deliveries';

export const DELIVERY_STATUSES = ['in_stock', 'picked_up'] as const;
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export const PAYMENT_METHODS = ['PIX', 'CASH', 'CARD'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/** One arrival record: N packages for one customer on one day. Dates are local `YYYY-MM-DD` strings. */
export interface Delivery {
  id: string;
  customerName: string;
  customerKey: string;
  quantity: number;
  arrivalDate: string;
  status: DeliveryStatus;
  pickupDate: string | null;
  amountPaid: number | null;
  paymentMethod: PaymentMethod | null;
  createdDate: string;
  createdAt: number;
}

/** Document as written to Firestore (the id is not stored). */
export type NewDelivery = Omit<Delivery, 'id'>;

/** RF-PCK-1: in-stock deliveries of one customer. */
export interface CustomerGroup {
  customerKey: string;
  customerName: string;
  quantity: number;
  items: Delivery[];
  oldestArrivalDate: string;
}

export function toDelivery(id: string, data: Record<string, unknown>): Delivery {
  return {
    id,
    customerName: String(data['customerName'] ?? ''),
    customerKey: String(data['customerKey'] ?? ''),
    quantity: Number(data['quantity'] ?? 0),
    arrivalDate: String(data['arrivalDate'] ?? ''),
    status: data['status'] === 'picked_up' ? 'picked_up' : 'in_stock',
    pickupDate: typeof data['pickupDate'] === 'string' ? data['pickupDate'] : null,
    amountPaid: typeof data['amountPaid'] === 'number' ? data['amountPaid'] : null,
    paymentMethod: (PAYMENT_METHODS as readonly unknown[]).includes(data['paymentMethod'])
      ? (data['paymentMethod'] as PaymentMethod)
      : null,
    createdDate: String(data['createdDate'] ?? ''),
    createdAt: Number(data['createdAt'] ?? 0),
  };
}
