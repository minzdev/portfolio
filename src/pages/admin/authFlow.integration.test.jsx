import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    render,
    screen,
    fireEvent,
    waitFor,
    cleanup,
} from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

// Mock authService agar tidak menyentuh Firebase Auth nyata. Semua jalur masuk,
// keluar, dan pemantauan status autentikasi dikendalikan melalui mock ini.
vi.mock('../../services/authService.js', () => ({
    signIn: vi.fn(),
    signOutAdmin: vi.fn(),
    onAuthChange: vi.fn(),
}));

import { signIn, signOutAdmin, onAuthChange } from '../../services/authService.js';
import { AuthProvider } from '../../context/AuthContext.jsx';
import { LanguageProvider } from '../../context/LanguageContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { LoginPage } from './LoginPage.jsx';
import { ProtectedRoute } from './ProtectedRoute.jsx';

// Feature: portfolio-website
// Integration test alur autentikasi end-to-end: merangkai AuthProvider,
// LanguageProvider, react-router (LoginPage + ProtectedRoute) dengan authService
// yang dimock. Menguji masuk berhasil/gagal, keluar, dan pengalihan akses
// tanpa autentikasi melalui navigasi router yang sesungguhnya.
// Validates: Requirements 9.1, 9.2, 9.4, 9.5

/**
 * Komponen area CMS minimal untuk integration test. Menampilkan penanda area
 * terlindungi serta tombol keluar yang memanggil `useAuth().signOut`.
 */
function CmsHome() {
    const { signOut } = useAuth();
    return (
        <div>
            <h1>Dasbor CMS</h1>
            <button type="button" onClick={() => signOut()}>
                Keluar
            </button>
        </div>
    );
}

/**
 * Merakit aplikasi uji lengkap dengan provider dan rute sesungguhnya.
 *
 * Rute:
 * - `/` halaman publik (target pengalihan setelah keluar)
 * - `/admin/login` halaman masuk
 * - `/admin` area CMS terlindungi
 *
 * @param {string} initialEntry - Rute awal yang dikunjungi.
 */
function renderApp(initialEntry = '/admin/login') {
    return render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <LanguageProvider>
                <AuthProvider>
                    <Routes>
                        <Route path="/" element={<div>Halaman Publik</div>} />
                        <Route path="/admin/login" element={<LoginPage />} />
                        <Route
                            path="/admin"
                            element={
                                <ProtectedRoute>
                                    <CmsHome />
                                </ProtectedRoute>
                            }
                        />
                    </Routes>
                </AuthProvider>
            </LanguageProvider>
        </MemoryRouter>
    );
}

describe('Alur Autentikasi (integration)', () => {
    /** @type {((user: unknown) => void)|undefined} Callback status auth yang ditangkap dari onAuthChange. */
    let authCallback;

    beforeEach(() => {
        vi.clearAllMocks();
        authCallback = undefined;
        // Tangkap callback agar test dapat mensimulasikan perubahan status auth
        // sebagaimana dilakukan Firebase. Mulai tanpa sesi (user null).
        onAuthChange.mockImplementation((cb) => {
            authCallback = cb;
            cb(null);
            return vi.fn();
        });
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    it('memberikan akses ke area CMS saat kredensial valid (Persyaratan 9.1)', async () => {
        // Masuk berhasil: authService melaporkan sesi Admin baru lewat callback,
        // meniru perilaku Firebase Auth setelah signInWithEmailAndPassword.
        signIn.mockImplementation(async () => {
            authCallback({ uid: 'admin-1', email: 'admin@example.com' });
            return { user: { uid: 'admin-1' } };
        });

        renderApp('/admin/login');

        // Awalnya berada di halaman masuk.
        expect(
            screen.getByRole('heading', { name: /masuk admin/i })
        ).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'admin@example.com' },
        });
        fireEvent.change(screen.getByLabelText(/kata sandi|password/i), {
            target: { value: 'rahasia123' },
        });
        fireEvent.click(screen.getByRole('button', { name: /masuk|sign in/i }));

        // Navigasi sesungguhnya ke /admin merender area CMS terlindungi.
        expect(
            await screen.findByRole('heading', { name: /dasbor cms/i })
        ).toBeInTheDocument();
        expect(signIn).toHaveBeenCalledWith('admin@example.com', 'rahasia123');
    });

    it('menolak akses dan menampilkan pesan umum saat kredensial tidak valid (Persyaratan 9.2)', async () => {
        // Masuk gagal: error Firebase merambat ke LoginPage.
        signIn.mockRejectedValue(new Error('auth/invalid-credential'));

        renderApp('/admin/login');

        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'salah@example.com' },
        });
        fireEvent.change(screen.getByLabelText(/kata sandi|password/i), {
            target: { value: 'salah' },
        });
        fireEvent.click(screen.getByRole('button', { name: /masuk|sign in/i }));

        const alert = await screen.findByRole('alert');
        expect(alert).toHaveTextContent(/email atau kata sandi salah/i);
        // Tidak diberi akses ke area CMS.
        expect(
            screen.queryByRole('heading', { name: /dasbor cms/i })
        ).not.toBeInTheDocument();
        // Pesan tidak membocorkan detail sensitif dari error Firebase.
        expect(alert).not.toHaveTextContent(/auth\/invalid-credential/i);
    });

    it('mengakhiri sesi saat Admin memilih keluar (Persyaratan 9.4)', async () => {
        // Mulai dengan sesi Admin aktif.
        onAuthChange.mockImplementation((cb) => {
            authCallback = cb;
            cb({ uid: 'admin-1', email: 'admin@example.com' });
            return vi.fn();
        });
        // Keluar: authService mengakhiri sesi dan melaporkan user null.
        signOutAdmin.mockImplementation(async () => {
            authCallback(null);
        });

        renderApp('/admin');

        // Terautentikasi: area CMS tampil.
        expect(
            await screen.findByRole('heading', { name: /dasbor cms/i })
        ).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /keluar/i }));

        // Sesi berakhir: ProtectedRoute mengalihkan kembali ke halaman masuk.
        await waitFor(() => {
            expect(
                screen.getByRole('heading', { name: /masuk admin/i })
            ).toBeInTheDocument();
        });
        expect(signOutAdmin).toHaveBeenCalledTimes(1);
        expect(
            screen.queryByRole('heading', { name: /dasbor cms/i })
        ).not.toBeInTheDocument();
    });

    it('mengalihkan akses tanpa autentikasi ke halaman masuk (Persyaratan 9.5)', async () => {
        // Tanpa sesi (user null dari beforeEach), kunjungan langsung ke /admin
        // harus dialihkan ke /admin/login.
        renderApp('/admin');

        await waitFor(() => {
            expect(
                screen.getByRole('heading', { name: /masuk admin/i })
            ).toBeInTheDocument();
        });
        expect(
            screen.queryByRole('heading', { name: /dasbor cms/i })
        ).not.toBeInTheDocument();
    });
});
