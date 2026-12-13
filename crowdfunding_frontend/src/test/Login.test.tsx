/* eslint-disable @typescript-eslint/prefer-as-const */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  loginUser,
  verifyLoginOTP,
  refreshAccessToken,
  logout,
  setAuthTokens,
  clearAuthError,
  loginReducer,
} from '../redux/login_auth';
import { configureStore } from '@reduxjs/toolkit';

const sampleUser = {
  id: 1,
  username: 'testuser',
  email: 'test@example.com',
  first_name: 'Test',
  last_name: 'User',
  date_joined: '2023-01-01',
  profile: {
    phone_number: '1234567890',
    role: 'Farmer' as 'Farmer',
    organization: 'world vision',
    investor_type: null,
  },
};

describe('loginSlice', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('handles login requiring OTP', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        requires_otp: true,
        username: 'otpuser',
        success: true,
      }),
    }));

    const store = configureStore({ reducer: loginReducer });

    const action: any = await store.dispatch(
      loginUser({ email: 'otp@example.com', password: 'pass' }) as any
    );

    expect(action.payload.requires_otp).toBe(true);
    expect(action.payload.username).toBe('otpuser');
    expect(store.getState().user).toBeNull();
    expect(store.getState().loading).toBe(false);
  });

  it('handles successful OTP verification', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        access: 'access-token',
        user: sampleUser,
        success: true,
      }),
    }));

    const store = configureStore({ reducer: loginReducer });

    await store.dispatch(
      verifyLoginOTP({ username: 'testuser', otp_code: '12345' }) as any
    );
    const state = store.getState();

    expect(state.user?.email).toBe('test@example.com');
    expect(state.access).toBe('access-token');
    expect(state.loading).toBe(false);
  });

  it('handles login failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        detail: 'Invalid credentials',
      }),
    }));

    const store = configureStore({ reducer: loginReducer });

    await store.dispatch(
      loginUser({ email: 'fail@example.com', password: 'wrong' }) as any
    );
    const state = store.getState();

    expect(state.error).toBe('Invalid credentials');
    expect(state.user).toBeNull();
  });

  it('handles OTP verification failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        detail: 'Invalid OTP',
      }),
    }));

    const store = configureStore({ reducer: loginReducer });

    await store.dispatch(
      verifyLoginOTP({ username: 'testuser', otp_code: '00000' }) as any
    );
    const state = store.getState();

    expect(state.error).toBe('Invalid OTP');
    expect(state.user).toBeNull();
  });

  it('logout clears user, access token, and error state', () => {
    const nextState = loginReducer(
      {
        user: sampleUser,
        access: 'token',
        loading: false,
        error: 'previous error',
      },
      logout()
    );

    expect(nextState.user).toBeNull();
    expect(nextState.access).toBeNull();
    expect(nextState.error).toBeNull();
  });

  it('setAuthTokens updates user and access token in state', () => {
    const nextState = loginReducer(
      {
        user: null,
        access: null,
        loading: false,
        error: 'stale error',
      },
      setAuthTokens({
        user: sampleUser,
        access: 'token123',
      })
    );

    expect(nextState.user?.username).toBe('testuser');
    expect(nextState.access).toBe('token123');
    expect(nextState.error).toBeNull();
  });

  it('clearAuthError clears error', () => {
    const nextState = loginReducer(
      {
        user: null,
        access: null,
        loading: false,
        error: 'Some error',
      },
      clearAuthError()
    );

    expect(nextState.error).toBeNull();
  });

  it('refreshAccessToken updates access token on success and clears session on failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        access: 'new-access-token',
      }),
    }));

    const store = configureStore({
      reducer: loginReducer,
      preloadedState: {
        user: sampleUser,
        access: 'old-access-token',
        loading: false,
        error: null,
      },
    });

    await store.dispatch(refreshAccessToken() as any);
    expect(store.getState().access).toBe('new-access-token');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        detail: 'Session expired',
      }),
    }));

    await store.dispatch(refreshAccessToken() as any);
    expect(store.getState().user).toBeNull();
    expect(store.getState().access).toBeNull();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });
});
