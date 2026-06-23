import { create } from 'zustand';

/**
 * Safely parse JSON from localStorage.
 * @param {string} key
 * @returns {any|null}
 */
function safeJsonParse(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const useAuthStore = create((set, get) => ({
  token: localStorage.getItem('slate_token') || null,
  user: safeJsonParse('slate_user'),

  /**
   * Save auth credentials to state and localStorage.
   * @param {string} token
   * @param {import('../types').User} user
   */
  setAuth: (token, user) => {
    localStorage.setItem('slate_token', token);
    localStorage.setItem('slate_user', JSON.stringify(user));
    set({ token, user });
  },

  /** Clear auth credentials from state and localStorage. */
  logout: () => {
    localStorage.removeItem('slate_token');
    localStorage.removeItem('slate_user');
    set({ token: null, user: null });
  },

  /** @returns {boolean} */
  get isAuthenticated() {
    return Boolean(get().token);
  },
}));

export default useAuthStore;
