const { validateLoginPayload } = require('../src/validators/authValidators');

describe('validateLoginPayload', () => {
  test('accepts a valid login payload', () => {
    const result = validateLoginPayload({
      username: 'registry.user',
      password: 'SecurePass123!',
      role: 'registry',
    });

    expect(result.success).toBe(true);
    expect(result.data.role).toBe('registry');
  });

  test('rejects an invalid payload', () => {
    const result = validateLoginPayload({
      username: 'ab',
      password: '123',
      role: 'super-admin',
    });

    expect(result.success).toBe(false);
    expect(result.errors.username).toBeTruthy();
    expect(result.errors.password).toBeTruthy();
    expect(result.errors.role).toBeTruthy();
  });
});

