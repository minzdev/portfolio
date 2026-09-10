import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    render,
    screen,
    fireEvent,
    waitFor,
    cleanup,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Mock authService agar tidak menyentuh Firebase Auth nyata.
vi.mock('../../services/authService.js', () => ({
    signIn: vi.fn(),
    signOutAdmin: vi.fn(),
    onAuthChange: vi.fn(() => vi.fn()),
}));

// Tangkap navigasi melalui useNavigate tanpa router nyata yang berpindah.
const navigateSpy = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();
    return { ...actual, useNavigate: () => navigateSpy };
});

import { signIn } from '../../services/authService.js';
import { AuthProvider } from '../../context/AuthContext.jsx';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { LoginPage } from './LoginPage.jsx';

// Feature: portfolio-website
// Integration test LoginPage: masuk berhasil menavigasi ke /admin,
// masuk gagal menampilkan pesan kesalahan umum.
// Validates: Requirements 9.1, 9.2

function renderLoginPage() {
    return render(
        <MemoryRouter>
            <LanguageProvider>
                <AuthProvider>
                    <LoginPage />
                </AuthProvider>
            </LanguageProvider>
        </MemoryRouter>
    );
}

describe('LoginPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    it('mengarahkan ke /admin saat kredensial valid (Persyaratan 9.1)', async () => {
        signIn.mockResolvedValue({ user: { uid: 'admin-1' } });

        renderLoginPage();

        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'admin@example.com' },
        });
        fireEvent.change(screen.getByLabelText(/kata sandi|password/i), {
            target: { value: 'rahasia123' },
        });
        fireEvent.click(screen.getByRole('button', { name: /masuk|sign in/i }));

        await waitFor(() => {
            expect(navigateSpy).toHaveBeenCalledWith('/admin');
        });
        expect(signIn).toHaveBeenCalledWith('admin@example.com', 'rahasia123');
    });

    it('menampilkan pesan kesalahan umum saat kredensial tidak valid (Persyaratan 9.2)', async () => {
        signIn.mockRejectedValue(new Error('auth/invalid-credential'));

        renderLoginPage();

        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'salah@example.com' },
        });
        fireEvent.change(screen.getByLabelText(/kata sandi|password/i), {
            target: { value: 'salah' },
        });
        fireEvent.click(screen.getByRole('button', { name: /masuk|sign in/i }));

        const alert = await screen.findByRole('alert');
        expect(alert).toHaveTextContent(/email atau kata sandi salah/i);
        // Tidak mengarahkan saat gagal.
        expect(navigateSpy).not.toHaveBeenCalled();
        // Pesan tidak membocorkan detail sensitif dari error Firebase.
        expect(alert).not.toHaveTextContent(/auth\/invalid-credential/i);
    });
});
