import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock modul Firebase Auth SDK agar tidak ada panggilan jaringan nyata.
vi.mock('firebase/auth', () => ({
    signInWithEmailAndPassword: vi.fn(),
    signOut: vi.fn(),
    onAuthStateChanged: vi.fn(),
}));

// Mock modul ../firebase.js secara penuh agar inisialisasi Firebase nyata
// (initializeApp, import.meta.env, dst.) tidak dijalankan saat pengujian.
vi.mock('../firebase.js', () => ({
    db: { __type: 'mock-firestore' },
    auth: { __type: 'mock-auth' },
    app: { __type: 'mock-app' },
}));

import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '../firebase.js';
import { signIn, signOutAdmin, onAuthChange } from './authService.js';

describe('authService - integrasi dengan Firebase Auth (mock SDK)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('signIn', () => {
        it('dengan kredensial valid memanggil signInWithEmailAndPassword dan mengembalikan kredensial pengguna (Persyaratan 9.1, 9.2)', async () => {
            const credential = { user: { uid: 'admin-1', email: 'admin@example.com' } };
            signInWithEmailAndPassword.mockResolvedValue(credential);

            const result = await signIn('admin@example.com', 'rahasia123');

            expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
                auth,
                'admin@example.com',
                'rahasia123'
            );
            expect(result).toBe(credential);
        });

        it('dengan kredensial tidak valid menolak/melempar error (Persyaratan 9.2)', async () => {
            const error = new Error('auth/invalid-credential');
            signInWithEmailAndPassword.mockRejectedValue(error);

            await expect(signIn('salah@example.com', 'salah')).rejects.toThrow(
                'auth/invalid-credential'
            );
            expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
                auth,
                'salah@example.com',
                'salah'
            );
        });
    });

    describe('signOutAdmin', () => {
        it('memanggil signOut dengan instans auth (Persyaratan 9.4)', async () => {
            signOut.mockResolvedValue(undefined);

            await signOutAdmin();

            expect(signOut).toHaveBeenCalledWith(auth);
        });
    });

    describe('onAuthChange', () => {
        it('mendaftarkan callback melalui onAuthStateChanged dan mengembalikan fungsi unsubscribe (Persyaratan 9.1, 9.4)', () => {
            const unsubscribe = vi.fn();
            const callback = vi.fn();
            onAuthStateChanged.mockReturnValue(unsubscribe);

            const result = onAuthChange(callback);

            expect(onAuthStateChanged).toHaveBeenCalledWith(auth, callback);
            expect(result).toBe(unsubscribe);
        });
    });
});
