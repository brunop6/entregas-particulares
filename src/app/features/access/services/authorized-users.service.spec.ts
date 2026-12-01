import { isValidEmail } from './authorized-users.service';

describe('isValidEmail', () => {
  it('RF-ACC-4: requires "algo@algo.algo"', () => {
    expect(isValidEmail('ana@gmail.com')).toBe(true);
    expect(isValidEmail('a.b@c.com.br')).toBe(true);
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('ana@gmail')).toBe(false);
    expect(isValidEmail('ana gmail.com')).toBe(false);
    expect(isValidEmail('ana@ gmail.com')).toBe(false);
  });
});
