import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor, cleanup } from '@testing-library/react';

// Mock lapisan authService agar tidak menyentuh Firebase Auth nyata.
vi.mock('../services/authService.js', () => ({
    signIn: vi.fn(),
    signOutAdmin: vi.fn(),
    onAuthChange: vi.fn(),
}));

import { signIn, signOutAdmin, onAuthChange } from '../services/authService.js';
import { AuthProvider, useAuth } from './AuthContext.jsx';

// Feature: portfolio-website
// Integration test AuthContext: state user/loading via onAuthChange,
// serta delegasi signIn/signOut ke authService.
// Validates: Requirements 9.1, 9.2, 9.4

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

describe('AuthContext', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
    });

    it('berlangganan onAuthChange saat dipasang dan membatalkan langganan saat dilepas (Persyaratan 9.1, 9.4)', () => {
        const unsubscribe = vi.fn();
        onAuthChange.mockReturnValue(unsubscribe);

        const { unmount } = renderHook(() => useAuth(), { wrapper });

        expect(onAuthChange).toHaveBeenCalledTimes(1);

        unmount();
        expect(unsubscribe).toHaveBeenCalledTimes(1);
    });

    it('menetapkan user dan mengakhiri loading saat status autentikasi diketahui (Persyaratan 9.1)', async () => {
        const fakeUser = { uid: 'admin-1', email: 'admin@example.com' };
        let authCallback;
        onAuthChange.mockImplementation((cb) => {
            authCallback = cb;
            return vi.fn();
        });

        const { result } = renderHook(() => useAuth(), { wrapper });

        // Sebelum callback dipanggil, status masih loading.
        expect(result.current.loading).toBe(true);
        expect(result.current.user).toBeNull();

        // Firebase melaporkan pengguna terautentikasi.
        act(() => {
            authCallback(fakeUser);
        });

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });
        expect(result.current.user).toBe(fakeUser);
    });

    it('menetapkan user=null saat tidak ada sesi terautentikasi', async () => {
        let authCallback;
        onAuthChange.mockImplementation((cb) => {
            authCallback = cb;
            return vi.fn();
        });

        const { result } = renderHook(() => useAuth(), { wrapper });

        act(() => {
            authCallback(null);
        });

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });
        expect(result.current.user).toBeNull();
    });

    it('mendelegasikan signIn ke authService dengan email dan kata sandi (Persyaratan 9.1, 9.2)', async () => {
        onAuthChange.mockReturnValue(vi.fn());
        signIn.mockResolvedValue({ user: { uid: 'admin-1' } });

        const { result } = renderHook(() => useAuth(), { wrapper });

        await act(async () => {
            await result.current.signIn('admin@example.com', 'rahasia123');
        });

        expect(signIn).toHaveBeenCalledWith('admin@example.com', 'rahasia123');
    });

    it('membiarkan error signIn merambat ke pemanggil (Persyaratan 9.2)', async () => {
        onAuthChange.mockReturnValue(vi.fn());
        signIn.mockRejectedValue(new Error('auth/invalid-credential'));

        const { result } = renderHook(() => useAuth(), { wrapper });

        await expect(
            result.current.signIn('salah@example.com', 'salah')
        ).rejects.toThrow('auth/invalid-credential');
    });

    it('mendelegasikan signOut ke authService (Persyaratan 9.4)', async () => {
        onAuthChange.mockReturnValue(vi.fn());
        signOutAdmin.mockResolvedValue(undefined);

        const { result } = renderHook(() => useAuth(), { wrapper });

        await act(async () => {
            await result.current.signOut();
        });

        expect(signOutAdmin).toHaveBeenCalledTimes(1);
    });

    it('melempar error bila useAuth digunakan di luar AuthProvider', () => {
        // Tekan log error React yang diharapkan saat hook melempar.
        const spy = vi.spyOn(console, 'error').mockImplementation(() => { });
        expect(() => renderHook(() => useAuth())).toThrow(
            /useAuth harus digunakan di dalam AuthProvider/
        );
        spy.mockRestore();
    });
});
