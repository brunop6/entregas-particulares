export const AUTHORIZED_USERS_COLLECTION = 'authorizedUsers';

/** `authorizedUsers/{email}` (id = lowercase email). */
export interface AuthorizedUser {
  email: string;
  createdAt: number;
}
