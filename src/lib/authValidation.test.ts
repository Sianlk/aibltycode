import { describe, expect, it } from 'vitest';
import { authSchema } from './authValidation';

const credentials = { email: 'learner+test@example.com', password: 'demo42' };

describe('auth form validation', () => {
  it('accepts sign-in without a display name', () => {
    expect(authSchema.safeParse(credentials).success).toBe(true);
  });

  it('accepts sign-up with a valid display name', () => {
    expect(authSchema.safeParse({ ...credentials, displayName: 'Jo' }).success).toBe(true);
  });

  it.each([
    [{ email: 'invalid' }, 'Invalid email address'],
    [{ password: 'short' }, 'Password must be at least 6 characters'],
    [{ displayName: 'J' }, 'Name must be at least 2 characters'],
  ])('rejects invalid fields with a visible message', (change, message) => {
    const result = authSchema.safeParse({ ...credentials, ...change });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0]?.message).toBe(message);
  });
});
