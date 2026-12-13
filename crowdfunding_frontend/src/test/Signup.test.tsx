/* eslint-disable @typescript-eslint/prefer-as-const */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { signupUser, signupReducer, resetSignupState, logout, clearError, setUserRole } from '../redux/signup_auth';
import type { AuthState } from '../redux/signup_auth';
import { configureStore } from '@reduxjs/toolkit';

const mockLocalStorage = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

const initialState: AuthState = {
  user: null,
  access: null,
  loading: false,
  error: null,
  success: false,
};

describe('signupSlice', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
  });

  it('handles signupUser.fulfilled', async () => {
    const user = {
      id: 1,
      first_name: 'Irene',
      last_name: 'Akawin',
      email: 'agigiba@gmail.com',
      role: 'Investor' as 'Investor',
      phone_number: '123456789',
      organization: 'AgriOrg',
      investor_type: 'Organization',
    };

    const access = 'access';
    const refresh = 'refresh';

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ user, access, refresh }),
    }));

    const store = configureStore({
      reducer: signupReducer,
    });

    await store.dispatch(signupUser({
      first_name: 'Irene',
      last_name: 'Akawin',
      email: 'agigiba@gmail.com',
      password: 'pass123',
      confirm_password: 'pass123',
      role: 'Investor' as 'Investor',
      phone_number: '123456789',
      organization: 'AgriOrg',
      investorType: 'Organization',
    }) as any);

    const state = store.getState();
    expect(state.user?.email).toBe('agigiba@gmail.com');
    expect(state.success).toBe(true);
  });

  it('handles signupUser.rejected', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        email: ['email already exists'],
      }),
    }));

    const store = configureStore({ reducer: signupReducer });

    await store.dispatch(signupUser({
      first_name: 'John',
      last_name: 'Akawin',
      email: 'exists@example.com',
      password: '123456',
      confirm_password: '123456',
      role: 'Farmer' as 'Farmer',
      phone_number: '0000000000',
    }) as any);

    const state = store.getState();
    expect(state.error).toContain('already registered');
    expect(state.success).toBe(false);
  });

  it('handles resetSignupState', () => {
    const nextState = signupReducer({
      ...initialState,
      error: 'Something went wrong',
      success: true,
      loading: true,
    }, resetSignupState());

    expect(nextState.loading).toBe(false);
    expect(nextState.success).toBe(false);
    expect(nextState.error).toBeNull();
  });

  it('handles logout', () => {
    const nextState = signupReducer({
      ...initialState,
      user: {
        id: 1,
        first_name: 'Irene',
        last_name: 'Akawin',
        email: 'agigiba@gmail.com',
        role: 'Farmer' as 'Farmer',
        phone_number: '123',
        organization: null,
        investor_type: null,
      },
      access: 'abc',
      success: true,
    }, logout());

    expect(nextState.user).toBeNull();
    expect(nextState.access).toBeNull();
    expect(nextState.success).toBe(false);
  });

  it('handles clearError', () => {
    const nextState = signupReducer({ ...initialState, error: 'Oops' }, clearError());
    expect(nextState.error).toBeNull();
  });

  it('handles setUserRole', () => {
    const user = {
      id: 1,
      first_name: 'Irene',
      last_name: 'Akawin',
      email: 'agigiba@gmail.com',
      role: 'Farmer' as 'Farmer',
      phone_number: '123',
      organization: null,
      investor_type: null,
    };

    const nextState = signupReducer({ ...initialState, user }, setUserRole('Investor' as 'Investor'));
    expect(nextState.user?.role).toBe('Investor');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });
});
