import client from './client';

/**
 * Register a new user account.
 * @param {{ name: string, email: string, password: string, theme?: string }} data
 * @returns {Promise<{ token: string, user: import('../types').User }>}
 */
export async function register({ name, email, password, theme }) {
  const response = await client.post('/api/auth/register', {
    name,
    email,
    password,
    theme: theme || 'dark',
  });
  return response.data;
}

/**
 * Authenticate and receive a token.
 * @param {{ email: string, password: string }} data
 * @returns {Promise<{ token: string, user: import('../types').User }>}
 */
export async function login({ email, password }) {
  const response = await client.post('/api/auth/login', { email, password });
  return response.data;
}
