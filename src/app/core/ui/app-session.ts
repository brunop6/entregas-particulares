import { today } from '../deliveries/delivery-domain';

/** RF-ARR-3: date of the moment the app was opened (evaluated once, with the initial bundle). */
export const APP_OPENED_DATE = today();
