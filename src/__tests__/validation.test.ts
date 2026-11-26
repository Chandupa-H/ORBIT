/// <reference types="jest" />
import { loginSchema, registerSchema } from '@/features/auth/validation';

describe('Authentication validation schemas', () => {
  it('validates a valid login payload', async () => {
    const result = await loginSchema.validate({
      username: 'emilys',
      password: 'emilyspass',
    });
    expect(result.username).toBe('emilys');
  });

  it('rejects short password on login', async () => {
    await expect(
      loginSchema.validate({ username: 'emilys', password: '123' }),
    ).rejects.toThrow('Password must be at least 6 characters');
  });

  it('rejects mismatched passwords on registration', async () => {
    await expect(
      registerSchema.validate({
        firstName: 'Ada',
        lastName: 'Lovelace',
        username: 'ada_orbit',
        email: 'ada@orbit.space',
        password: 'password123',
        confirmPassword: 'password456',
      }),
    ).rejects.toThrow('Passwords do not match');
  });
});
